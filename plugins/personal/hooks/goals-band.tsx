import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Goal, Goals, GoalStatus } from '../types'

// The assistant session writes this file; the band shows it above the prompt.
const FILE = '.claude/personal-assistant/goals.json'
const SESSIONS = '.claude/personal-assistant/sessions'
const SKILL = 'personal:personal-assistant'
const POLL_MS = 2000
const MAX_GOALS = 5

const goals = atom(
  { plugin: 'personal', key: 'goals' } as const,
  { goals: [], error: null },
  { shape: 'goals-2' },
)

const LABEL: Record<GoalStatus, string> = {
  hanna: 'ждёт вас',
  agent: 'у агента',
  blocked: 'ждёт другую цель',
}

const COLOR: Record<GoalStatus, string> = {
  hanna: 'warning',
  agent: 'suggestion',
  blocked: 'inactive',
}

// Old keys from earlier versions of the file. A finished goal waits for
// Hanna's yes to remove it.
const OLD: Record<string, GoalStatus> = {
  waiting: 'hanna',
  in_progress: 'agent',
  background: 'blocked',
  done: 'hanna',
}

const toStatus = (value: unknown): GoalStatus => {
  if (typeof value !== 'string') return 'agent'
  if (Object.hasOwn(LABEL, value)) return value as GoalStatus
  return Object.hasOwn(OLD, value) ? OLD[value] : 'agent'
}

export const parseGoals = (text: string): Goals => {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return { goals: [], error: 'goals.json: не читается как JSON' }
  }
  const list = Array.isArray(data)
    ? data
    : (data as { goals?: unknown } | null)?.goals
  if (!Array.isArray(list)) {
    return { goals: [], error: 'goals.json: нет списка goals' }
  }
  const parsed: Goal[] = []
  for (const item of list) {
    const one = item as { title?: unknown; status?: unknown; note?: unknown }
    if (typeof one?.title !== 'string' || one.title.trim() === '') continue
    parsed.push({
      title: one.title.trim(),
      status: toStatus(one.status),
      ...(typeof one.note === 'string' && one.note.trim() !== ''
        ? { note: one.note.trim() }
        : {}),
    })
  }

  return { goals: parsed.slice(0, MAX_GOALS), error: null }
}

async function sessionMarker($: EngineInterface) {
  const home = await $.env.get('HOME')
  return home ? `${home}/${SESSIONS}/${await $.session.id()}` : null
}

async function markAssistantSession($: EngineInterface) {
  const marker = await sessionMarker($)
  if (marker) await $.fs.write(marker, '')
}

async function isAssistantSession($: EngineInterface) {
  const marker = await sessionMarker($)
  return marker !== null && (await $.fs.exists(marker))
}

async function refresh($: EngineInterface, seen: { stamp: string | null }) {
  const home = await $.env.get('HOME')
  if (!home) return
  const path = `${home}/${FILE}`
  let stamp = 'missing'
  if (await isAssistantSession($)) {
    try {
      const info = await $.fs.stat(path)
      stamp = String(info.version)
    } catch {
      stamp = 'missing'
    }
  }
  if (stamp === seen.stamp) return
  let next: Goals = { goals: [], error: null }
  if (stamp !== 'missing') {
    try {
      next = parseGoals(await $.fs.read(path))
    } catch {
      return
    }
  }
  seen.stamp = stamp
  await update($, goals, () => next)
}

async function startAssistant($: EngineInterface, seen: { stamp: string | null }) {
  await markAssistantSession($)
  await refresh($, seen)
}

export const register: Register = on => {
  const seen = { stamp: null as string | null }

  on('session.start', async ($, e, next) => {
    await refresh($, seen).catch(() => {})
    $.clock.every(POLL_MS, () => refresh($, seen).catch(() => {}))

    return next(e)
  })

  on('command.run', { command: SKILL }, async ($, e, next) => {
    await startAssistant($, seen).catch(() => {})

    return next(e)
  })

  on('tool.call', { tool: 'Skill' }, async ($, e, next) => {
    const result = await next(e)
    const isLoaded = result.deny === undefined && result.isError !== true
    if (e.skill === SKILL && e.agentId === undefined && isLoaded) {
      await startAssistant($, seen).catch(() => {})
    }

    return result
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || e.props.view.agentId !== undefined) return next(e)
    const state = await read($, goals)
    if (state.goals.length === 0 && state.error === null) return next(e)

    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="column">
        {state.error !== null && <Text color="error">{state.error}</Text>}
        {state.goals.map(goal => (
          // Status and title keep their natural width on one line; only the
          // note takes the rest of the row and wraps.
          <Box flexDirection="row" alignItems="flex-start" gap="sm">
            <Box key="status" flexShrink={0}>
              <Text color={COLOR[goal.status]} bold wrap="clip">
                {LABEL[goal.status]}
              </Text>
            </Box>
            <Box key="title" flexShrink={0}>
              <Text bold wrap="clip">
                {goal.title}
              </Text>
            </Box>
            {goal.note !== undefined && (
              <Box key="note" flexGrow={1} flexShrink={1} minWidth={0}>
                <Text dimColor wrap="wrap">
                  — {goal.note}
                </Text>
              </Box>
            )}
          </Box>
        ))}
      </Box>
    )
  })
}
