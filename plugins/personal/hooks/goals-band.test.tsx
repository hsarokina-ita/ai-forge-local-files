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
    { title: 'V1 Autonomous Work', status: 'waiting', note: 'ок на сообщение команде' },
    { title: 'Скилл personal-assistant', status: 'background', note: 'пробуем панель целей' },
  ],
}

test('parse keeps at most five goals and fixes unknown status', async () => {
  const many = { goals: Array.from({ length: 7 }, (_, i) => ({ title: `g${i}`, status: 'x' })) }
  const out = parseGoals(JSON.stringify(many))
  expect(out.goals.length).toBe(5)
  expect(out.goals[0].status).toBe('in_progress')
  expect(parseGoals('{').error).toBe('goals.json: не читается как JSON')
})

test('the band shows the goals from the file, on every surface', async ($, on) => {
  on('env.get', () => ({ value: '/home/test' }))
  on('fs.stat', () => ({ value: { version: 1, size: 10 } }))
  on('fs.read', () => ({ value: JSON.stringify(SEED) }))
  on('clock.every', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect((await ui.find({ type: 'Text', text: /V1 Autonomous/ }))?.text).toBe('V1 Autonomous Work')
    expect((await ui.find({ type: 'Text', text: /ждёт/ }))?.text).toBe('ждёт тебя')
    expect((await ui.find({ type: 'Text', text: /панель/ }))?.text).toBe('— пробуем панель целей')
    await ui.unmount()
  }
})
