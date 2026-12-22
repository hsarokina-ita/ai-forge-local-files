import { expect, test } from 'claude-code/testing'

import { parseGoals } from './goals-band'

const BAND = {
  plugin: 'personal',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 9 },
    view: {},
  },
} as const

const SEED = {
  goals: [
    { title: 'V1 Autonomous Work', status: 'hanna', note: 'ок на сообщение команде' },
    { title: 'Скилл personal-assistant', status: 'blocked', note: 'пробуем панель целей' },
  ],
}

test('parse keeps at most five goals and fixes unknown status', async () => {
  const many = { goals: Array.from({ length: 7 }, (_, i) => ({ title: `g${i}`, status: 'x' })) }
  const out = parseGoals(JSON.stringify(many))
  expect(out.goals.length).toBe(5)
  expect(out.goals[0].status).toBe('agent')
  const old = parseGoals(JSON.stringify({ goals: [
    { title: 'a', status: 'waiting' }, { title: 'b', status: 'in_progress' },
    { title: 'c', status: 'background' }, { title: 'd', status: 'done' },
  ] }))
  expect(old.goals.map(g => g.status).join()).toBe('hanna,agent,blocked,hanna')
  expect(parseGoals('{').error).toBe('goals.json: не читается как JSON')
})

test('the band shows the goals from the file, on every surface', async ($, on) => {
  on('env.get', () => ({ value: '/home/test' }))
  on('session.id', () => ({ value: 'assistant' }))
  on('fs.exists', () => ({ value: true }))
  on('fs.stat', () => ({ value: { version: 1, size: 10 } }))
  on('fs.read', () => ({ value: JSON.stringify(SEED) }))
  on('clock.every', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect((await ui.find({ type: 'Text', text: /V1 Autonomous/ }))?.text).toBe('V1 Autonomous Work')
    expect((await ui.find({ type: 'Text', text: /ждёт вас/ }))?.text).toBe('ждёт вас')
    expect((await ui.find({ type: 'Text', text: /панель/ }))?.text).toBe('— пробуем панель целей')
    expect((await ui.find({ type: 'Text', text: /другую/ }))?.text).toBe('ждёт другую цель')
    await ui.unmount()
  }
})

test('a long note wraps alone; status and title stay on one line', async ($, on) => {
  const note = 'нужен ок на слоты от команды, потом сообщение в канал и ответ на вопросы по срокам '.repeat(3)
  on('env.get', () => ({ value: '/home/test' }))
  on('session.id', () => ({ value: 'assistant' }))
  on('fs.exists', () => ({ value: true }))
  on('fs.stat', () => ({ value: { version: 2, size: 10 } }))
  on('fs.read', () => ({
    value: JSON.stringify({ goals: [{ title: 'V1: слоты', status: 'hanna', note }] }),
  }))
  on('clock.every', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface, props: { ...BAND.props, bodyColumns: 40 } })
    const status = await ui.find({ key: 'status' })
    const title = await ui.find({ key: 'title' })
    const rest = await ui.find({ key: 'note' })
    expect(status?.props.flexShrink).toBe(0)
    expect(title?.props.flexShrink).toBe(0)
    expect(rest?.props.flexShrink).toBe(1)
    expect(rest?.props.flexGrow).toBe(1)
    expect((await ui.find({ type: 'Text', text: /ждёт вас/ }))?.props.wrap).toBe('clip')
    expect((await ui.find({ type: 'Text', text: /^V1: слоты$/ }))?.props.wrap).toBe('clip')
    expect((await ui.find({ type: 'Text', text: /сроки|срокам/ }))?.props.wrap).toBe('wrap')
    await ui.unmount()
  }
})

const TYPED = {
  args: '',
  origin: { kind: 'composer' },
  presentation: { isFullscreen: false, columns: 80 },
} as const

test('only a session that ran the assistant skill shows the band', async ($, on) => {
  const files = new Set<string>()
  let session = 'first'
  on('env.get', () => ({ value: '/home/test' }))
  on('session.id', () => ({ value: session }))
  on('fs.exists', (_, e) => ({ value: files.has(e.path) }))
  on('fs.write', (_, e) => {
    files.add(e.path)
    return { value: undefined }
  })
  on('fs.stat', () => ({ value: { version: 3, size: 10 } }))
  on('fs.read', () => ({ value: JSON.stringify(SEED) }))
  on('clock.every', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.run', () => ({ text: '' }))
  on('tool.call', { tool: 'Skill' }, (_, e) => ({
    result: { success: true, commandName: e.skill },
  }))

  const start = () => $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const isShown = async (view = {}) => {
    const ui = await $.ui.mount({ ...BAND, surface: 'desktop', props: { ...BAND.props, view } })
    const title = await ui.find({ type: 'Text', text: /V1 Autonomous/ })
    await ui.unmount()
    return title !== undefined && title !== null
  }

  await start()
  expect(await isShown()).toBe(false)

  await $.command.run({ ...TYPED, command: 'commit' })
  await $.tool.call({ tool: 'Skill', skill: 'commit' })
  expect(await isShown()).toBe(false)

  await $.command.run({ ...TYPED, command: 'personal:personal-assistant' })
  expect([...files].join()).toBe('/home/test/.claude/personal-assistant/sessions/first')
  expect(await isShown()).toBe(true)
  expect(await isShown({ agentId: 'child' })).toBe(false)

  session = 'second'
  await start()
  expect(await isShown()).toBe(false)

  await $.tool.call({ tool: 'Skill', skill: 'personal:personal-assistant' })
  expect(files.size).toBe(2)
  expect(await isShown()).toBe(true)

  session = 'first'
  await start()
  expect(await isShown()).toBe(true)
})
