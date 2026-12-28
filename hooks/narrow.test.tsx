import type { On } from 'claude-code'
import { expect, mock } from 'claude-code/testing'

import type { Doing, Mail, Tiny } from '../types'
import { test } from './patient'
import { HEIGHT, HELPER_WIDTH, PER_COLUMN, PER_ROW } from './scenes'
import type { Part } from './scenes'

// In the app, beside a chat that is only so wide: how many pups stand there, and what stays clear of the words over them.

const GUTTER = 12
/** A chat with this many columns for the message box, and what is left free on either side of it. */
const beside = (columns: number) =>
  ({ plugin: 'busy-ollie', component: 'BesidePrompt', requestId: 'site:beside-prompt', props: { maxColumns: GUTTER, floatRows: 14, floatColumns: columns + 2 * GUTTER, isWorking: false, view: {} }, surface: 'desktop' }) as const
/**
 * The words `5 subagents working` are a row over the message box: 34 of his pixels up, as measured in the app. Nothing gets
 * nearer to them than this.
 */
const UNDER_THE_WORDS = 30

type Added = { mail?: readonly Mail[]; tiny?: readonly Tiny[] }
/** Stands in for the rest of the engine. What is in `added` he is told of as well. */
const engine = (on: On, added: { now?: (helpers: readonly number[]) => Added } = {}): void => {
  mock.clock(on, { now: 1_000_000 })
  on('agent.list', () => ({ value: [] }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('state.set', { key: 'crew' }, (_, e, next) => {
    const value = e.value as Doing
    return next({ ...e, value: { ...value, ...added.now?.(value.helpers) } } as never)
  })
}
const partsOf = (boxes: readonly { props: Record<string, unknown> }[]): Part[] =>
  boxes
    .filter(({ props }) => typeof props.backgroundColor === 'string')
    .map(({ props }) => {
      const round = (n: unknown, per: number): number => Math.round(Number(n) * per * 2) / 2
      return [round(props.left, PER_COLUMN), round(props.top, PER_ROW), round(props.width, PER_COLUMN), round(props.height, PER_ROW), String(props.backgroundColor)]
    })
/** Every pup has a laptop of this size, and nothing else does. */
const pupsIn = (parts: readonly Part[]): number => parts.filter(([, , w, h]) => w === 16 && h === 13).length
/** How high anything reaches that is further left than he stands. */
const reach = (parts: readonly Part[], pups: number): number => HEIGHT - Math.min(HEIGHT, ...parts.filter(([x]) => x < pups * HELPER_WIDTH).map(([, y]) => y))
const ENDS = { answer: '', reason: 'answer', isAborted: false, toolUses: [], usage: { inputTokens: 0, outputTokens: 0 } }

test('beside a narrow chat stand as many pups as fit on the message box, and never more than there are agents', async ($, on) => {
  engine(on)
  const ui = await $.ui.mount(beside(120))
  await $.turn.start({ text: 'hi', turnId: 't' })
  for (const id of ['a', 'b', 'c', 'd', 'e']) await $.turn.start({ text: '', turnId: id, agentId: id })
  const seen: unknown[] = []
  // He takes 18 columns and a pup a little over 7, with 5 kept free at the ends.
  for (const columns of [120, 60, 55, 50, 40, 32, 28]) {
    await ui.redraw(beside(columns).props as never)
    await ui.advance(4000)
    seen.push([columns, pupsIn(partsOf(await ui.findAll({ type: 'Box', in: 'ollie-0' })))])
  }
  expect(seen).toEqual([[120, 5], [60, 5], [55, 4], [50, 3], [40, 2], [32, 1], [28, 0]])
  // Where three fit and only one agent is left, there is one.
  for (const id of ['a', 'b', 'c', 'd']) await $.turn.complete({ ...ENDS, turnId: id, agentId: id } as never)
  await ui.redraw(beside(50).props as never)
  await ui.advance(6000)
  expect(pupsIn(partsOf(await ui.findAll({ type: 'Box', in: 'ollie-0' })))).toBe(1)
  await ui.unmount()
})

test('coming, working, getting messages and leaving, pups beside a narrow chat stay under the words', async ($, on) => {
  let mail: Mail[] = []
  let ids: readonly number[] = []
  let hasTiny = false
  engine(on, { now: helpers => ((ids = helpers), { mail, ...(hasTiny && helpers[0] !== undefined && { tiny: [{ id: 91, of: helpers[0] }, { id: 92, of: helpers[0] }] }) }) })
  const [columns, pups] = [50, 3]
  const ui = await $.ui.mount(beside(columns))
  let [highest, most] = [0, 0]
  const watch = async (ms: number): Promise<void> => {
    for (let i = 0; i < ms / 33; i++) {
      await ui.advance(33)
      const parts = partsOf(await ui.findAll({ type: 'Box', in: 'ollie-0' }))
      highest = Math.max(highest, reach(parts, pups))
      most = Math.max(most, pupsIn(parts))
    }
  }
  await watch(3000)
  await $.turn.start({ text: 'hi', turnId: 't' })
  for (const one of ['a', 'b', 'c']) await $.turn.start({ text: '', turnId: one, agentId: one })
  await watch(3000)
  hasTiny = true
  // Planes take turns with calls, so among this many there is at least one of each.
  for (let round = 0; round < 4; round++) {
    await $.turn.start({ text: '', turnId: `r${round}`, agentId: `r${round}` })
    await watch(300)
    mail = [...mail, { id: 40 + round, way: 'out', to: ids[round % 3] ?? 0 }]
    await $.turn.complete({ ...ENDS, turnId: `r${round}`, agentId: `r${round}` } as never)
    await watch(4000)
  }
  hasTiny = false
  for (const one of ['a', 'b', 'c']) await $.turn.complete({ ...ENDS, turnId: one, agentId: one } as never)
  await watch(3000)
  expect([most, highest > 15, highest <= UNDER_THE_WORDS, highest]).toEqual([pups, true, true, expect.any(Number)])
  await ui.unmount()
})

test('beside a narrow chat he doesn’t go where only the pups may be, as he is taller than they are', async ($, on) => {
  engine(on)
  const [columns, pups] = [50, 3]
  // He turns up first, once in a session.
  const first = await $.ui.mount(beside(columns))
  await first.advance(3000)
  await first.unmount()
  let highest = 0
  // What he passes the time with is up to chance, so he gets the time for a few of them, more than once.
  for (let round = 0; round < 6; round++) {
    const ui = await $.ui.mount(beside(columns))
    for (let i = 0; i < 1500; i++) {
      await ui.advance(100)
      highest = Math.max(highest, reach(partsOf(await ui.findAll({ type: 'Box', in: 'ollie-0' })), pups))
    }
    await ui.unmount()
  }
  expect(highest).toBe(0)
})
