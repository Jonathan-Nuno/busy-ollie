import { expect } from 'claude-code/testing'

import type { Doing, Look as Outfit } from '../types'
import { greet, press, step, typing } from './clicks'
import { CREWS } from './crews'
import { DOG } from './dog'
import { IDLES } from './idles'
import { begin, betweenOf, dropOf, hear, idleOf, move, tick, timeOf } from './motion'
import type { Live } from './motion'
import { test } from './patient'
import { deliver } from './post'
import { frame, HEIGHT, HELPER_WIDTH, PER_COLUMN, PER_ROW, WIDTH } from './scenes'
import type { Part, Scene } from './scenes'
import { SILLIES } from './thoughts'
import { everyoneFrom, THERE_IS, WARDROBE } from './wardrobe'

const [INK, PALE, PAPER, LINE] = ['#1f1e1d', '#c9d6ce', '#f4f1ea', '#9aa8a0'] as const
/** All that his fur is drawn in. */
const FUR: readonly (string | undefined)[] = Object.values(DOG.coat)
const COLLAR = 10

// Whatever there is to wear is right on him wherever he is, and whatever he is doing. Each of these runs over all of it.

const outfitFrom = (him: object): Outfit => everyoneFrom({ him }).him
const only = (slot: string, name: string): Outfit => outfitFrom({ [slot]: name })
type Wears = readonly [name: string, outfit: Outfit]
const SLOTS: [string, readonly string[]][] = Object.entries(THERE_IS)
const [HATS, CLOTHES, ACCESSORIES] = (['hat', 'clothes', 'accessory'] as const).map(slot => THERE_IS[slot].map((name): Wears => [name, only(slot, name)])) as [Wears[], Wears[], Wears[]]
/** Every single thing, then as many as it takes to have had everything on with something in every slot, and him in every crew. */
const ONES = SLOTS.flatMap(([slot, names]) => names.map((name): Wears => [`${slot} ${name}`, only(slot, name)]))
const MIXED = Array.from({ length: Math.max(...SLOTS.map(([, names]) => names.length)) }, (_, i): Wears => {
  const picked = SLOTS.map(([slot, names]) => [slot, names[i % names.length]] as const)
  return [picked.map(([, name]) => name).join(' and '), outfitFrom(Object.fromEntries(picked))]
})
const ALL: readonly Wears[] = [...ONES, ...MIXED, ...Object.entries(CREWS).map(([name, { him }]): Wears => [`crew ${name}`, him])]
/**
 * There is too much to wear to have it all on in every story, so each story gets one in so many, and the next story the
 * next: everything is worn, and every story has something of everything. With each `TURN` from 0 up to `SHARE` in its place
 * it has all been on in all of them, which takes a minute or two.
 */
const SHARE = 5
const TURN = 0
const shared = <T,>(all: readonly T[], story: number, share = SHARE): T[] => all.filter((_, i) => (i + story + TURN) % share === 0)

// ---- Played by hand, the way `ollie.tsx` does it ----

/** A story: how it starts, what comes when, and when he is clicked. */
type Story = { from?: Partial<Doing>; news?: [number, Partial<Doing>][]; click?: number; room?: number; frames: number; idle?: number; free?: number; set?: Partial<Live>; wears?: Outfit }
/** The same moment of a story in anything, or with nothing on. */
type Moment = (outfit?: Outfit) => Part[]
const play = ({ from = {}, news = [], click, room = 0, frames, idle, free = 0, set = {}, wears }: Story, see: (at: Moment, live: Live, i: number) => void): void => {
  let doing: Doing = { act: 'idle', task: 'code', computer: 0, helpers: [], born: 9, ...from }
  const live = Object.assign(begin(doing), set)
  live.untilIdle = Number.POSITIVE_INFINITY
  if (idle !== undefined) live.idle = { which: idle, t: 0, free }
  const at: Moment = outfit => {
    const helpers = typing(live)
    greet(live, false)
    return frame(live.scene, timeOf(live), live.computer, live.shown, { helpers, room }, dropOf(live), idleOf(live), false, { ...betweenOf(live), outfit })
  }
  for (let i = 0; i < frames; i++) {
    news.filter(([when]) => when === i).forEach(([, what]) => hear(live, (doing = { ...doing, ...what })))
    if (i % 3 === 0) tick(live, false)
    deliver(live, room, false)
    move(live, room, false)
    step(live, false)
    if (i === click) press(live, room, { type: 'down', button: 'left', x: 0, y: 0, fine: { x: (room * HELPER_WIDTH + 28) / PER_COLUMN, y: 38 / PER_ROW } } as never, () => at(wears))
    see(at, live, i)
  }
}
const COMPUTERS = [0, 1, 2, 3, 4]
/** Every scene and everything that can come up in one, at every computer. */
const STORIES: [string, Story][] = [
  ...COMPUTERS.flatMap(computer => [
    ...(['command', 'stuck', 'think'] as const).map((act): [string, Story] => [`${act} at ${computer}`, { from: { act, computer }, frames: act === 'stuck' ? 220 : 70 }]),
    ...[0, 1].flatMap(turn => [
      ...(['in', 'out'] as const).map((way): [string, Story] => [`a letter ${way} at ${computer}`, { from: { act: 'code', computer, mail: [{ id: 2 + turn, way: 'out' }] }, news: [[20, { mail: [{ id: 9, way }] }]], frames: 130 }]),
      [`a ${turn === 0 ? 'plane' : 'call'} at ${computer}`, { from: { act: 'code', computer, helpers: [0], mail: [{ id: 2 + turn, way: 'out' }] }, news: [[20, { mail: [{ id: 9, way: 'out', to: 0 }] }]], room: 1, frames: 90 }] as [string, Story],
    ]),
  ]),
  ['a message comes in, and it is done', { news: [[3, { act: 'ponder' }], [50, { act: 'reply', computer: 3 }], [120, { act: 'done' }], [260, { act: 'idle' }]], frames: 300 }],
  ['he goes to another computer', { from: { act: 'read', computer: 1 }, news: [[4, { act: 'web', computer: 4 }], [70, { act: 'reply', computer: 2 }]], frames: 130 }],
  ['an agent fails', { from: { act: 'reply', computer: 2, helpers: [0, 1] }, news: [[10, { helpers: [0], cut: [{ id: 1, how: 'failed' }] }]], room: 2, frames: 100 }],
  ['he is clicked', { click: 3, frames: 70 }],
  ['he is clicked at work', { from: { act: 'reply', computer: 4 }, click: 20, frames: 70 }],
  ['asleep', { set: { scene: 'sleep', wanted: 'sleep', since: 60, aloft: 6 }, frames: 100 }],
  ['compacting', { from: { act: 'compact' }, frames: 280 }],
  ['a laptop comes up under him, and goes', { news: [[5, { act: 'compact' }], [150, { act: 'idle', isCompacted: true }]], frames: 330 }],
  ['out of usage, and back', { news: [[5, { act: 'spent' }], [90, { act: 'idle' }]], frames: 140 }],
  ['a command still runs', { from: { shell: 'running' }, frames: 40 }],
  ...COMPUTERS.map((computer): [string, Story] => [`he won't do it at ${computer}`, { from: { act: 'reply', computer }, news: [[10, { act: 'pause', refusals: 1 }]], frames: 90 }]),
  ...SILLIES.flatMap(({ name, lasts, isAtDesk }, which) => {
    const silly = (act: 'think' | 'ponder', computer = 0): Story => ({ from: { act, computer, silly: which }, frames: lasts * 3 + 6, set: { silly: { which, t: 0 } } })
    return [...COMPUTERS.map((computer): [string, Story] => [`${name} at ${computer}`, silly('think', computer)]), ...(isAtDesk === true ? [] : [[`${name} on his feet`, silly('ponder')] as [string, Story]])]
  }),
  ["he won't do it on his feet", { from: { act: 'ponder' }, news: [[30, { act: 'idle', refusals: 1 }]], frames: 100 }],
]
const PASTIMES = IDLES.map(({ name, lasts }, idle): [string, Story] => [name, { idle, frames: lasts * 3 }])
/** In these there is something in front of him, whatever he has on. */
const IN_FRONT = ['Hums a tune', 'Has a coffee', 'Sneezes', 'Sweeps up', 'Moonwalks']
/** What is there with him goes by what he has on: headphones, a fedora, or what comes down on him, and how far he ducks. */
const GOES_BY_IT = ['Listens to music', 'Meets a butterfly', 'Catches a leaf on his head', 'Hides, then peeks', 'Blows a bubble', 'Moonwalks', ...[...COMPUTERS.map(computer => `at ${computer}`), 'on his feet'].map(where => `Gets rained on ${where}`)]

// ---- What there is to see ----

// There are millions of parts to look at, and taking one apart by name is slow where these run. So the busiest of these go by its places: x, y, width, height, color.

/** His body, or first his head where he leans off his feet. Lying down he is wider. */
const isBody = (part: Part): boolean => part[2] >= 24 && part[4] === DOG.coat.fur
const bodyOf = (parts: readonly Part[]): Part | undefined => parts.find(isBody)
/** Where what is on his head goes by: the top left of it, in the middle of him where he lies and is wider. */
const headOf = (parts: readonly Part[]): readonly [left: number, top: number] | undefined => (body => body && [body[0] + Math.round((body[2] - 24) / 2), body[1]])(bodyOf(parts))
/** The end of a leg of his that is off the ground: its paw has another color at the tip, right after the rest of it. */
const isPaw = (part: Part, next: Part | undefined): boolean => part[4] === DOG.coat.fur && next?.[4] === DOG.coat.shade && next[3] <= 4 && next[0] >= part[0] && next[0] + next[2] <= part[0] + part[2] && next[1] >= part[1] && next[1] + next[3] <= part[1] + part[3]
const isSame = (a: Part, b: Part | undefined): boolean => b !== undefined && a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3] && a[4] === b[4]
const areSame = (some: readonly Part[], others: readonly Part[]): boolean => some.length === others.length && some.every((part, i) => isSame(part, others[i]))
/** The color of the last of them at a place, up to a certain one. */
const colorAt = (parts: readonly Part[], x: number, y: number, before = parts.length): string | undefined => {
  for (let i = before - 1; i >= 0; i--) {
    const part = parts[i]
    if (part !== undefined && x >= part[0] && x < part[0] + part[2] && y >= part[1] && y < part[1] + part[3]) return part[4]
  }
  return undefined
}
/** The lighter fur round his eyes and nose, if he has any: it goes wherever they go. */
const isPatch = ([, , , , color]: Part): boolean => DOG.coat.muzzle !== DOG.coat.fur && color === DOG.coat.muzzle
/** The dots under a thought make way for a hat, his eyes stay out of a hood, and his mouth is above a collar, with his tongue. */
const isDot = (part: Part): boolean => part[4] === PALE && part[2] === part[3] && part[2] <= 3
const isEye = (part: Part): boolean => part[4] === INK && (part[2] === 2 || part[2] === 4) && part[3] <= 4 && !isSnout(part)
const isSnout = (part: Part): boolean => part[4] === INK && [DOG.nose, DOG.mouth].some(([, , w, h]) => part[2] === w && part[3] === h)
const isTongue = (part: Part): boolean => part[4] === DOG.tongue && part[2] <= 4 && part[3] <= 4
const makesWay = (part: Part): boolean => isDot(part) || isEye(part) || isPatch(part) || isTongue(part) || isSnout(part) || (part[4] === INK && part[2] <= 6 && part[3] <= 6)
/** Whether one piece lies all on another. */
const isOn = (a: Part, b: Part): boolean => a[0] >= b[0] && a[1] >= b[1] && a[0] + a[2] <= b[0] + b[2] && a[1] + a[3] <= b[1] + b[3]
/** The fur of the leg whose paw is at `n`: as many pieces of it in a row, from his shoulder to that paw. */
const legAt = (parts: readonly Part[], n: number): Part[] => {
  let from = n
  while (parts[from - 1]?.[4] === DOG.coat.fur) from--
  return parts.slice(from, n + 1)
}
/** The sleeve of the leg whose paw is at `n`: what is laid right after it, piece by piece on that leg. A boot on its paw comes last. */
const sleeveAt = (parts: readonly Part[], n: number): Part[] => {
  if (!isPaw(parts[n] ?? [0, 0, 0, 0, ''], parts[n + 1])) return []
  const leg = legAt(parts, n)
  const end = parts.findIndex((part, i) => i > n + 1 && (FUR.includes(part[4]) || !leg.some(piece => isOn(part, piece))))
  return parts.slice(n + 2, end < 0 ? parts.length : end)
}
/** The pieces of his sleeves, which go with his arms. */
const sleevesIn = (parts: readonly Part[]): Part[] => parts.flatMap((_, n) => sleeveAt(parts, n))
/** Without the legs he has off the ground, which are in front of all of him: each is as many pieces of fur in a row, up to its paw. */
const withoutLegs = (parts: readonly Part[]): Part[] => {
  const legs = new Set<number>()
  parts.forEach((part, i) => {
    if (isPaw(part, parts[i + 1])) for (let n = i + 1; FUR.includes(parts[n]?.[4]); n--) legs.add(n)
  })
  return parts.filter((_, i) => !legs.has(i))
}
const overlaps = (a: Part, b: Part, by = 0): boolean => a[0] < b[0] + b[2] - by && a[0] + a[2] > b[0] + by && a[1] < b[1] + b[3] - by && a[1] + a[3] > b[1] + by
/** What he wears, out of all that is drawn: the rest is what there is without it, in the same order. */
const wornIn = (dressed: readonly Part[], bare: readonly Part[]): { worn: Part[]; isAllThere: boolean } => {
  const rest = bare.filter(part => !makesWay(part))
  const worn: Part[] = []
  let i = 0
  dressed.forEach(part => void (makesWay(part) || (isSame(part, rest[i]) ? i++ : worn.push(part))))
  return { worn, isAllThere: i === rest.length }
}
/** One picture, and one of him just standing there. */
const still = (scene: Scene, outfit: Outfit | undefined, { t = 0, computer = 0, cap = 0 } = {}): Part[] => frame(scene, t, computer, { act: 'code', t: 60 }, undefined, 0, undefined, false, { outfit, cap, cocoa: 0 })
const standing = (outfit?: Outfit): Part[] => still('idle', outfit)
const mini = (wears: Outfit): Part[] => frame('idle', 0, 0, undefined, { helpers: [{ id: 0, age: 0, place: 0, wears }], room: 1 })
const passing = (name: string, t: number, outfit: Outfit): Part[] => frame('idle', 0, 0, undefined, undefined, 0, { which: IDLES.findIndex(one => one.name === name), t }, false, { outfit, cap: 0 })
/** What something is made of on a head whose top left is at 0, as he stands there, looking straight ahead. */
const piecesOf = (outfit: Outfit): Part[] => {
  const bare = standing()
  const [left = 0, top = 0] = bodyOf(bare) ?? []
  let i = 0
  return standing(outfit).filter(part => !isSame(part, bare[i]) || i++ < 0).map(([x, y, w, h, color]) => [x - left, y - top, w, h, color])
}
const topOf = (parts: readonly Part[]): number => parts.reduce((least, part) => Math.min(least, part[1]), Infinity)
const lowOf = (parts: readonly Part[]): number => parts.reduce((most, part) => Math.max(most, part[1] + part[3]), -Infinity)
const leftOf = (parts: readonly Part[]): number => parts.reduce((least, part) => Math.min(least, part[0]), Infinity)
const rightOf = (parts: readonly Part[]): number => parts.reduce((most, part) => Math.max(most, part[0] + part[2]), -Infinity)
/** What of him shows in the end, half a pixel at a time, as numbers of the parts, from `left` to `right` and `top` to `low`. */
const shows = (parts: readonly Part[], left: number, top: number, right: number, low: number): number[] => {
  const wide = (right - left) * 2
  const grid = Array<number>(wide * (low - top) * 2).fill(-1)
  parts.forEach((part, i) => {
    const from = Math.max(0, (part[0] - left) * 2)
    const to = Math.min(wide, (part[0] + part[2] - left) * 2)
    const until = Math.min(low - top, part[1] + part[3] - top) * 2
    if (from < to) for (let j = Math.max(0, (part[1] - top) * 2); j < until; j++) grid.fill(i, j * wide + from, j * wide + to)
  })
  return grid
}

test('every single thing shows on him and on a mini, and nothing reaches more than ten pixels over his head', () => {
  expect(SLOTS.filter(([, names]) => names.length === 0)).toEqual([])
  expect(ALL.filter(([, outfit]) => Object.keys(outfit).length === 0)).toEqual([])
  expect(ONES.filter(([, outfit]) => piecesOf(outfit).length === 0).map(([name]) => name)).toEqual([])
  expect(ONES.filter(([, outfit]) => mini(outfit).length <= mini({}).length - 2).map(([name]) => name)).toEqual([])
  expect(ALL.filter(([, outfit]) => topOf(piecesOf(outfit)) < -10.5).map(([name]) => name)).toEqual([])
})

test('with nothing on, he is drawn as he always was', () => {
  const wrong: unknown[] = []
  for (const [name, story] of [...STORIES, ...PASTIMES]) play(story, (moment, _, i) => areSame(moment(), moment({})) || wrong.push([name, i]))
  expect(wrong).toEqual([])
})

/** What goes along with his eyes as he looks up. */
const ON_HIS_FACE = new Set(
  ACCESSORIES.filter(([, outfit]) => {
    const [ahead, up] = [wornIn(standing(outfit), standing()).worn, wornIn(passing('Scratches his head', 14, outfit), passing('Scratches his head', 14, {})).worn]
    return ahead.some((part, i) => !isSame(part, up[i]))
  }).map(([name]) => name),
)
/** Whether his eyes are on his face, and not on what is around it. */
const hasClearEyes = (parts: readonly Part[]): boolean => {
  const body = parts.findIndex(isBody)
  const left = parts[body]?.[0] ?? 0
  const top = parts[body]?.[1] ?? 0
  const isClear = (x: number, y: number, i: number): boolean => (color => FUR.includes(color) || color === INK)(colorAt(parts, x, y, i))

  return (
    body < 0 ||
    parts.every((eye, i) => {
      if (i < body || !isEye(eye) || eye[0] < left || eye[0] + eye[2] > left + 24 || eye[1] < top + 2 || eye[1] > top + 8) return true
      const right = eye[0] + eye[2] - 0.75
      const low = eye[1] + eye[3] - 1
      return isClear(eye[0] + 0.75, eye[1], i) && isClear(right, eye[1], i) && isClear(eye[0] + 0.75, low, i) && isClear(right, low, i)
    })
  )
}
/** What the next few tests look at, all of it found in one go: everything he can wear, in every frame of its stories. */
const KINDS = ['changed', 'blurred', 'sticksOut', 'overHelpers', 'jumps', 'slipsOff', 'hidesEyes'] as const
type Found = Record<(typeof KINDS)[number], Set<string>>
let found: Found | undefined
const look = (): Found => {
  if (found !== undefined) return found
  found = Object.fromEntries(KINDS.map(kind => [kind, new Set<string>()])) as Found
  const { changed, blurred, sticksOut, overHelpers, jumps, slipsOff, hidesEyes } = found
  /** How far each accessory goes past his sides as he stands there. */
  const past = new Map(ACCESSORIES.map(([name, outfit]) => [name, [Math.max(0, -leftOf(piecesOf(outfit))), Math.max(0, rightOf(piecesOf(outfit)) - 24)] as const]))
  for (const [index, [name, story]] of [...STORIES, ...PASTIMES].entries()) {
    const his = (story.room ?? 0) * HELPER_WIDTH
    const was = new Map<string, number[]>()
    const wears = shared(ALL, index)
    let last: Part[] = []
    play(story, (moment, { swap, cap }) => {
      const bare = moment()
      // While nothing moves, nothing he wears does.
      if (areSame(bare, last)) return
      last = bare
      const body = bodyOf(bare)
      for (const { 0: what, 1: outfit } of wears) {
        const parts = moment(outfit)
        const say = `${what}: ${name}`
        if (parts.some(part => part[0] < 0 || part[1] < 0 || part[2] <= 0 || part[3] <= 0 || part[0] + part[2] > his + WIDTH || part[1] + part[3] > HEIGHT)) sticksOut.add(say)
        // Glasses are around them.
        if (!ON_HIS_FACE.has(outfit.accessory ?? '') && !hasClearEyes(parts)) hidesEyes.add(say)
        // With the nightcap from his wardrobe on he puts on no other, which has a test of its own.
        if (GOES_BY_IT.includes(name) || (cap > 0 && outfit.hat === 'nightcap')) continue
        const { worn, isAllThere } = wornIn(parts, bare)
        if (!isAllThere) changed.add(say)
        if (worn.some(part => part[0] < his)) overHelpers.add(say)
        if (worn.some(part => (part[0] * 2) % 1 !== 0 || (part[1] * 2) % 1 !== 0 || (part[2] * 2) % 1 !== 0 || (part[3] * 2) % 1 !== 0)) blurred.add(say)
        if (body === undefined) continue
        const { accessory } = outfit
        if (accessory !== undefined && outfit.hat === undefined && outfit.clothes === undefined) {
          const [before = 0, after = 0] = past.get(accessory) ?? []
          if (leftOf(worn) < body[0] - before || rightOf(worn) > body[0] + body[2] + after) slipsOff.add(say)
        }
        // Sleeves go with his arms, and what is on his face with his eyes. Behind the message box, and as his nightcap comes, there is less and less of the rest.
        if (Object.keys(outfit).length > 1 || ON_HIS_FACE.has(accessory ?? '')) continue
        const sleeves = sleevesIn(parts)
        const rest = worn.filter(part => !sleeves.includes(part))
        // As he falls over, the bottom of his clothes goes out of sight as well.
        const isDown = name === 'Trips over nothing' && body[1] > 32
        const isWhole = swap === undefined && cap === 0 && name !== 'Turns round' && !isDown && rest.length > 0
        if (!isWhole) {
          was.delete(what)
          continue
        }
        const now = [leftOf(rest) - body[0], rightOf(rest) - body[0] - body[2], (outfit.hat === undefined ? topOf(rest) : lowOf(rest)) - body[1]]
        const then = was.get(what)
        if (then !== undefined && now.some((n, i) => Math.abs(n - (then[i] ?? n)) > 1)) jumps.add(`${say} ${then} ${now}`)
        was.set(what, now)
      }
    })
  }
  return found
}
const none = (kind: (typeof KINDS)[number]) => (): void => expect([...look()[kind]]).toEqual([])

test('what he wears only goes over him: everything else is drawn as it is without, in the same order', none('changed'))
test('nothing he wears sticks out of his own space', none('sticksOut'))
test('nor over his helpers', none('overHelpers'))
test('and it is as sharp as he is', none('blurred'))
test('what he wears moves with him, and never jumps from one frame to the next', none('jumps'))
test('an accessory stays on him: it goes no further past his sides than when he just stands there', none('slipsOff'))
test('his eyes stay on his face, clear of a hood, a brim and a collar', none('hidesEyes'))

test('nothing is drawn over a hat while he thinks or passes the time, and nothing of it is missing', () => {
  const wrong = new Set<string>()
  const stories = [...STORIES.filter(([name]) => name.startsWith('think')), ['ponder', { from: { act: 'ponder' }, frames: 60 }] as [string, Story], ...PASTIMES]
  // On his way home from a trip he whistles right beside a ribbon, so that has every hat on, also with somewhere to go.
  const TRIP = 'Trips over nothing'
  stories.push(...PASTIMES.filter(([name]) => name === TRIP).map(([name, story]): [string, Story] => [name, { ...story, room: 5, free: 5 * HELPER_WIDTH }]))
  for (const [index, [name, story]] of stories.entries()) {
    const worn = shared(HATS, index, name === TRIP ? 1 : 3).map(([hat, outfit]) => ({ hat, outfit, pieces: piecesOf(outfit) }))
    play(story, (moment, { idle }) => {
      // A leaf and a butterfly come past it on their way, but lie on top of it. From behind some of them are another picture.
      const t = idle?.t ?? 0
      if (((name.startsWith('Catches') || name.startsWith('Meets')) && (t < 36 || t >= 52)) || (name === 'Turns round' && t > 6 && t < 48)) return
      for (const { hat, outfit, pieces } of worn) {
        const parts = moment(outfit)
        const [left = 0, top = 0] = headOf(parts) ?? []
        if (headOf(parts) === undefined || top + lowOf(pieces) >= HEIGHT) continue
        const its = pieces.map(([x, y, w, h, color]): Part => [x + left, y + top, w, h, color])
        const at = parts.findLastIndex((_, i) => its.every((piece, n) => isSame(piece, parts[i + n])))
        // What he holds or gives off is in front of him.
        const after = IN_FRONT.includes(name) ? [] : withoutLegs(parts.slice(at + its.length))
        if (at < 0 || after.some(part => its.some(piece => overlaps(part, piece, 0.5)))) wrong.add(`${hat}: ${name}`)
      }
    })
  }
  expect([...wrong]).toEqual([])
})

test('his thought rises past whatever is on his head: both its dots show', () => {
  const wrong: unknown[] = []
  for (const [what, outfit] of ALL) {
    for (const computer of [...COMPUTERS, -1]) {
      const parts = still(computer < 0 ? 'ponder' : 'think', outfit, { computer: Math.max(0, computer) })
      const [, top = 0] = bodyOf(parts) ?? []
      const dots = parts.filter(part => isDot(part) && part[1] < top)
      const isClear = dots.every(([x, y, w, h]) => [0, w - 0.5].every(dx => [0, h - 0.5].every(dy => colorAt(parts, x + dx, y + dy) === PALE)))
      // They may come out of his hair.
      const others = parts.filter(part => !isDot(part) && part[4] !== PALE && !FUR.includes(part[4]))
      const isOver = dots.some(dot => others.some(part => overlaps(dot, part, 0.5)))
      if (dots.length !== 2 || !isClear || isOver) wrong.push([what, computer, dots.length])
    }
  }
  expect(wrong).toEqual([])
})

test('right under the top of the screen a hat is squashed, not cut off', () => {
  const wrong = new Set<string>()
  const worn = HATS.map(([hat, outfit]) => ({ hat, outfit, whole: piecesOf(outfit) }))
  let last: Part[] = []
  play({ from: { act: 'compact' }, frames: 280 }, (moment, _, i) => {
    const bare = moment()
    if (areSame(bare, last)) return
    last = bare
    for (const { hat, outfit, whole } of shared(worn, i, 4)) {
      const parts = moment(outfit)
      const { worn: now } = wornIn(parts, bare)
      const tall = lowOf(now) - topOf(now)
      if (parts.length !== bare.length + whole.length || tall < Math.min(4, lowOf(whole) - topOf(whole)) - 1.5) wrong.add(`${hat} ${now.length} ${tall}`)
    }
  })
  expect([...wrong]).toEqual([])
})

test('his nightcap takes the place of any other hat, which goes bit by bit and is gone by the time it is on', () => {
  const wrong: unknown[] = []
  const high = new Map<string, readonly [number, number]>()
  play({ news: [[5, { act: 'spent' }], [90, { act: 'idle' }]], frames: 140 }, (moment, { cap }, i) => {
    const bare = moment()
    const [, top = 0] = bodyOf(bare) ?? []
    const brim = bare.find(([, , w, h]) => w === 26 && h === 3)
    // The one from his wardrobe stays where it is, which is for the next test.
    for (const [hat, outfit] of HATS.filter(([name]) => name !== 'nightcap')) {
      const { worn } = wornIn(moment(outfit), bare)
      const now = worn.length === 0 ? ([0, 0] as const) : ([Math.max(0, top - topOf(worn)), Math.max(0, lowOf(worn) - top)] as const)
      const then = high.get(hat)
      if (then !== undefined && now.some((n, side) => Math.abs(n - (then[side] ?? n)) > 2)) wrong.push([hat, i, 'jumps', then, now])
      high.set(hat, now)
      if (cap === 1 && worn.length > 0) wrong.push([hat, i, 'under his nightcap'])
      if (cap === 0 && worn.length === 0) wrong.push([hat, i, 'not there'])
      // On its way the nightcap is above it, and never through it.
      if (cap > 0 && worn.length > 0 && brim !== undefined && brim[1] + brim[3] > topOf(worn) + 1) wrong.push([hat, i, 'through his nightcap'])
    }
  })
  expect(wrong).toEqual([])
})

test('with the nightcap from his wardrobe on he never has two, and it stays put as he runs out of usage, dozes off and wakes', () => {
  const outfit = only('hat', 'nightcap')
  const its = piecesOf(outfit)
  const brim = its.find(([, , w, h, color]) => w === 26 && h === 3 && color === PAPER)
  const wrong: unknown[] = []
  const caps = new Set<number>()
  const see = (moment: Moment, { cap, swap, scene }: Live, i: number): void => {
    const parts = moment(outfit)
    const [left, top = 0] = headOf(parts) ?? []
    // Down behind the message box there is less of it.
    if (swap !== undefined || left === undefined) return
    caps.add(cap)
    const there = its.map(([x, y, w, h, color]): Part => [x + left, y + top, w, h, color])
    const isAllThere = there.every(piece => parts.some(part => isSame(part, piece)))
    const brims = parts.filter(([, , w, h, color]) => w === brim?.[2] && h === brim[3] && color === PAPER).length
    if (!isAllThere || brims !== 1) wrong.push([scene, i, cap, isAllThere, brims])
  }
  // Each goes on until he has done smiling at the click.
  play({ news: [[5, { act: 'spent' }], [90, { act: 'idle' }]], frames: 140 }, see)
  play({ from: { act: 'spent' }, click: 60, frames: 160, wears: outfit }, see)
  // Nor when his clock wakes him, and he has a stretch.
  play({ news: [[5, { act: 'spent', spent: { how: 'nightcap', isAtDesk: false, from: 0, until: 5000 } }], [180, { act: 'idle' }]], frames: 420, wears: outfit }, see)
  for (const cap of [0, 1]) play({ set: { scene: 'sleep', wanted: 'sleep', since: 60, aloft: 6, cap }, click: 60, frames: 160, wears: outfit }, see)
  expect([wrong, caps.size > 10, caps.has(0), caps.has(1)]).toEqual([[], true, true, true])
  // It is the very same one that he puts on by himself.
  const all = (parts: readonly Part[]): string => shows(parts, 0, 0, WIDTH, HEIGHT).map(i => parts[i]?.[4]).join()
  for (const scene of ['spent', 'sleep'] as const) expect([scene, all(still(scene, outfit, { t: 60, cap: 1 })) === all(still(scene, {}, { t: 60, cap: 1 }))]).toEqual([scene, true])
})

test('in the sleepover they wear one nightcap each at most, whichever way he sleeps out of usage, and at the bar', () => {
  const { bedtime } = CREWS
  if (bedtime === undefined) throw new Error('there are no pyjamas')
  const { him: outfit, minis } = bedtime
  const his = piecesOf(only('hat', 'nightcap'))
  const clock = { text: '16:05', gone: 0.5, up: 1 }
  const looks: [string, Part[]][] = [
    ...COMPUTERS.map((computer): [string, Part[]] => [`nap ${computer}`, frame('nap', 62, computer, undefined, undefined, 0, undefined, false, { outfit, clock })]),
    ...(['flop', 'spent', 'sleep', 'bar'] as const).map((scene): [string, Part[]] => [scene, frame(scene, 62, 0, undefined, undefined, 0, undefined, false, { outfit, clock, guests: [minis[0], minis[1]] })]),
  ]
  for (const [scene, parts] of looks) {
    const brims = parts.filter(([, , w, h, color]) => w === 26 && h === 3 && color === PAPER)
    const [left = 0, top = 0] = brims[0] ?? []
    // All of it is there, on his head.
    const isWhole = his.every(([x, y, w, h, color]) => parts.some(part => isSame(part, [left + 1 + x, top + 2 + y, w, h, color])))
    expect([scene, brims.length, isWhole]).toEqual([scene, 1, true])
    // And so are his pyjamas, by their pale stripes.
    expect([scene, parts.some(([, , w, , color]) => color === '#dfe7fb' && w <= 5)]).toEqual([scene, true])
  }
})

test('he puts on headphones unless there is something on his ears, and then only nods along', () => {
  const cups = (outfit: Outfit, t: number): number => passing('Listens to music', t, outfit).filter(([, , w, h, color]) => w === 4 && h === 6 && color === PALE).length
  const without = HATS.filter(([, outfit]) => cups(outfit, 30) === 0).map(([hat]) => hat)
  // The bobble of his nightcap hangs down beside one of them.
  expect(without.sort()).toEqual(['nightcap'])
  for (const hat of without) for (let t = 0; t < 84; t++) expect([hat, t, cups(only('hat', hat), t)]).toEqual([hat, t, 0])
  // They go over whatever clothes he has on.
  expect(CLOTHES.filter(([, outfit]) => cups(outfit, 30) !== 2)).toEqual([])
})

/** The colors that are only ever on the front of something. */
const FRONTS: Readonly<Record<string, readonly string[]>> = {
  raincoat: ['#d9982b'], football: [PAPER],
}
test('from behind nothing shows of the front of his clothes, his accessories and his hat', () => {
  const wrong: unknown[] = []
  /** What shows between his arms, from the top of him down to his hem. */
  const behind = (outfit: Outfit, t: number, from: number): Set<string | undefined> => {
    const parts = passing('Turns round', t, outfit)
    const [left = 0, top = 0] = bodyOf(parts) ?? []
    return new Set(shows(parts, left + 0.5, top + from, left + 23.5, top + 15.5).map(i => parts[i]?.[4]))
  }
  for (const t of [9, 20, 33, 45]) {
    for (const [name, outfit] of CLOTHES) for (const color of FRONTS[name] ?? []) if (behind(outfit, t, COLLAR + 1).has(color)) wrong.push([name, t, color])
    for (const [name, outfit] of ACCESSORIES) {
      const parts = passing('Turns round', t, outfit)
      const [left = 0] = bodyOf(parts) ?? []
      const { worn } = wornIn(parts, passing('Turns round', t, {}))
      // A band goes all the way round him: whatever else there was is on his front.
      const goesRound = ['scarf', 'bandana'].includes(name)
      const [many, few] = [piecesOf(outfit).length, worn.length]
      if (goesRound ? few === 0 || few >= many : few > 0) wrong.push([name, t, few, many])
      if (goesRound && name !== 'scarf' && (leftOf(worn) < left || rightOf(worn) > left + 24)) wrong.push([name, t, 'beside him'])
    }
  }
  expect(wrong).toEqual([])
})

/** How different two colors look, as the eye has it: about 2 is only just to be seen, and 100 is black on white. */
const labOf = (color: string): readonly [number, number, number] => {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map(i => Number.parseInt(color.slice(i, i + 2), 16) / 255).map(c => (c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92))
  const [x = 0, y = 0, z = 0] = [(red * 0.4124 + green * 0.3576 + blue * 0.1805) / 0.95047, red * 0.2126 + green * 0.7152 + blue * 0.0722, (red * 0.0193 + green * 0.1192 + blue * 0.9505) / 1.08883].map(c => (c > 0.008856 ? Math.cbrt(c) : 7.787 * c + 16 / 116))
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
}
const differences = new Map<string, number>()
const differs = (a: string, b: string): number => {
  const known = differences.get(a + b)
  if (known !== undefined) return known
  const other = labOf(b)
  const by = Math.hypot(...labOf(a).map((n, i) => n - (other[i] ?? 0)))
  differences.set(a + b, by)
  return by
}
/** How much of its edge may be close in color to what is beside it. On a dark coat that is more: the frame of his sunglasses is dark as well. */
const MOST_LOST = differs(DOG.coat.fur, INK) < 40 ? 0.6 : 0.45
test('an accessory stands out from whatever else he has on, and so does that of a mini', () => {
  const wrong: unknown[] = []
  type Look = readonly [slot: string, others: readonly Wears[], left: number, right: number, top: number, picture: (outfit: Outfit) => Part[]]
  const looks: Look[] = [['clothes', CLOTHES, 18, 54, 22, standing], ['hat', HATS, 18, 54, 22, standing], ['clothes', CLOTHES, 0, 20, 34, mini]]
  for (const [slot, others, left, right, top, look] of looks) {
    const wide = (right - left) * 2
    const picture = (outfit: Outfit): string[] => (parts => shows(parts, left, top, right, HEIGHT).map(i => parts[i]?.[4] ?? INK))(look(outfit))
    for (const [other, under] of others) {
      const without = picture(under)
      for (const [name] of ACCESSORIES) {
        const parts = picture(outfitFrom({ [slot]: other, accessory: name }))
        let [edge, lost] = [0, 0]
        const beside = (i: number, next: number): void => {
          if (parts[next] !== without[next]) return
          edge++
          if (differs(parts[i] ?? INK, parts[next] ?? INK) < 15) lost++
        }
        for (let i = wide; i < parts.length - wide; i++) {
          if (parts[i] === without[i]) continue
          beside(i, i - 1)
          beside(i, i + 1)
          beside(i, i - wide)
          beside(i, i + wide)
        }
        if (lost > edge * MOST_LOST) wrong.push([slot, other, name, Math.round((lost / edge) * 100)])
      }
    }
  }
  expect(wrong).toEqual([])
})

test('when he yawns his mouth is open under his nose, above a collar, and never through what he has on', () => {
  const wrong: unknown[] = []
  for (const [what, outfit] of ALL) {
    for (let t = 6; t < 26; t += 2) {
      const parts = passing('Yawns', t, outfit)
      const [left = 0, top = 0] = bodyOf(parts) ?? []
      const at = parts.findIndex(([x, , w, h, color]) => color === INK && w === h && w > 1 && x > left + 6 && x < left + 16)
      const [x = 0, y = 0, w = 0, h = 0] = parts[at] ?? []
      if (at < 0) continue
      if (y < top + 4 || y + h > HEIGHT) wrong.push([what, t, 'out of his face'])
      const isOver = [[x, y], [x + w - 0.5, y], [x, y + h - 1], [x + w - 0.5, y + h - 1]].some(([a = 0, b = 0]) => ![...FUR, INK].includes(colorAt(parts, a, b, at)))
      if (isOver) wrong.push([what, t])
    }
  }
  expect(wrong).toEqual([])
  // Nothing gets out of a mask or a helmet. There is neither to pick, so each is only there for this.
  const bubbles = (outfit: Outfit): number => passing('Blows a bubble', 35, outfit).filter(([, , w, h, color]) => color === '#ee8fb4' && w === h && w > 4).length
  expect(ONES.filter(([, outfit]) => bubbles(outfit) === 0).map(([name]) => name)).toEqual([])
  const shelves = WARDROBE as unknown as Record<string, Record<string, unknown>>
  for (const slot of ['hat', 'accessory']) {
    const shelf = shelves[slot] ?? {}
    const through = [false, true].map(isSealed => {
      shelf.sealed = { name: 'Sealed', draw: () => undefined, isSealed }
      try {
        return bubbles({ [slot]: 'sealed' })
      } finally {
        delete shelf.sealed
      }
    })
    expect([slot, through]).toEqual([slot, [1, 0]])
  }
})

test('a sleeve goes up with his leg, also when he waves at a click', () => {
  const wrong: unknown[] = []
  let raised = 0
  // A leg on the ground has none, and is where it always is.
  expect(CLOTHES.filter(([, outfit]) => sleevesIn(standing(outfit)).length > 0)).toEqual([])
  const sleeved = CLOTHES.filter(([, outfit]) => sleevesIn(passing('Waves', 16, outfit)).length > 0)
  // All he has to put on has them.
  expect(sleeved.map(([name]) => name).sort()).toEqual(CLOTHES.map(([name]) => name).sort())
  const stories: [string, Story][] = [['a click', { click: 3, frames: 60 }], ...PASTIMES.filter(([name]) => ['Waves', 'Stretches', 'Scratches his head'].includes(name))]
  for (const [index, [name, story]] of stories.entries()) {
    play(story, (moment, _, i) => {
      for (const [what, outfit] of shared(sleeved, index + i, 3)) {
        const parts = moment(outfit)
        // Each leg that is up has its own, all along it from his shoulder: its fur shows nowhere but at the end where its paw is.
        parts.forEach((paw, n) => {
          const tip = parts[n + 1]
          if (tip === undefined || !isPaw(paw, tip)) return
          raised++
          const sleeve = sleeveAt(parts, n)
          if (sleeve.length === 0) return void wrong.push([what, name, i, 'no sleeve'])
          // The tip of its paw is bare, or all of it is in a boot.
          if (sleeve.some(piece => overlaps(piece, tip) && !isSame([...piece.slice(0, 4), tip[4]] as unknown as Part, tip))) wrong.push([what, name, i, 'over its paw'])
          // The end of it is as far along it as the tip of its paw is long, or as far up it as that is high.
          const isAtTheEnd = (x: number, y: number): boolean => (tip[2] === paw[2] ? y >= tip[1] && y < tip[1] + tip[3] : x >= tip[0] && x < tip[0] + tip[2])
          const isBare = legAt(parts, n).some(([left, top, w, h]) => {
            for (let y = top + 0.25; y < top + h; y += 0.5) for (let x = left + 0.25; x < left + w; x += 0.5) if (!isAtTheEnd(x, y) && !sleeve.some(piece => overlaps(piece, [x, y, 0, 0, '']))) return true
            return false
          })
          if (isBare) wrong.push([what, name, i, 'left behind'])
        })
      }
    })
  }
  expect(wrong).toEqual([])
  expect(raised > 50).toBe(true)
})

test('a leaf and a butterfly come to rest on top of whatever is on his head, and he hides with all of it', () => {
  for (const [, outfit] of [['nothing', {}] as const, ...HATS, ...CLOTHES]) {
    const its = standing(outfit)
    for (const [name, t, wide] of [['Catches a leaf on his head', 45, 4], ['Meets a butterfly', 50, 1]] as const) {
      const it = passing(name, t, outfit).findLast(([, , w]) => w === wide)
      const [x = 0, y = 0, w = 0, h = 0] = it ?? []
      // It touches whatever is highest right there, or for the butterfly within reach of its wings.
      const under = Math.min(...its.filter(([a, , b]) => a < x + w + (wide === 1 ? 2 : 0) && a + b > x - (wide === 1 ? 2 : 0)).map(([, top]) => top))
      expect([name, Math.abs(under - (y + h)) <= 1]).toEqual([name, true])
    }
    // Only the very tip of him is left to see, or of his hat with its edge.
    expect(topOf(passing('Hides, then peeks', 11, outfit)) >= HEIGHT - 1.5).toBe(true)
  }
})

test('woken by a click, he keeps what is on his head and his nightcap as they are while his snores go', () => {
  const wrong: unknown[] = []
  for (const [what, outfit, cap] of [...shared(ALL, 0, 4).map(([name, one]) => [name, one, 0] as const), ['his nightcap', {}, 1] as const]) {
    let was: string | undefined
    play({ set: { scene: 'sleep', wanted: 'sleep', since: 60, aloft: 6, cap }, click: 10, frames: 30, wears: outfit }, (moment, _, i) => {
      // All there is on his head from the top down to his eyes, which open. He gets up, and it comes up with him.
      const parts = moment(outfit)
      const [left = 0, top = 0] = headOf(parts) ?? []
      const now = shows(parts, left, top - 14, left + 24, top + 3).map(n => (FUR.includes(parts[n]?.[4]) ? undefined : parts[n]?.[4])).join()
      if (i > 0 && now !== was) wrong.push([what, i])
      was ??= now
    })
  }
  expect(wrong).toEqual([])
})
