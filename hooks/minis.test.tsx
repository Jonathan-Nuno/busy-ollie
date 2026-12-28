import { expect } from 'claude-code/testing'

import type { Look } from '../types'
import { ACCESSORIES, CLOTHES, HATS } from './costumes'
import { CREWS } from './crews'
import { DOG } from './dog'
import { fliesFor, landsAt, thrownFrom } from './mail'
import type { Show } from './mail'
import { test } from './patient'
import { COATS, fitting, GOLD, GRAY, INK, isCoat, MOST_PARTS, PALE, UNDER } from './pixels'
import { computerAt, COMPUTERS, frame, HEIGHT, HELPER_WIDTH, MOST_HELPERS, WIDTH } from './scenes'
import type { Helper, Part } from './scenes'

const SLOTS = { hat: [...Object.keys(HATS), 'santa'], clothes: Object.keys(CLOTHES), accessory: Object.keys(ACCESSORIES) }
const ITEMS: readonly (readonly [string, Look])[] = Object.entries(SLOTS).flatMap(([slot, keys]) => keys.map(key => [`${slot} ${key}`, { [slot]: key }] as const))
const CREW_LOOKS = Object.entries(CREWS).flatMap(([key, { minis }]) => minis.map((look, i) => [`${key} ${i + 1}`, look] as const))
const ALL = [...ITEMS, ...CREW_LOOKS]
const FIVE = [0, 1, 2, 3, 4]

/** Everything a mini does: it types, hops, gives up, reads a message, sees him, blinks, walks, and comes up or goes down. */
const UP: readonly Partial<Helper>[] = [
  ...[0, 1, 2, 3, 20].map(age => ({ age })),
  ...Array.from({ length: 14 }, (_, leaving) => ({ leaving })),
  ...[0, 1, 4, 6, 9, 12, 15, 17, 20, 25].map(leaving => ({ leaving, cut: 'failed' as const })),
  ...[0, 1, 3, 7.5, 10, 12].map(t => ({ reads: { how: 'page' as const, age: t, t } })),
  ...[1, 7, 13].map(t => ({ reads: { how: 'face' as const, age: t, t } })),
  { stride: 1, isBlinking: true },
]
const DOES = [...UP, ...[0.5, 3, 7.5, 12, 15.5].map(drop => ({ drop }))]
/** All that one mini is drawn with, without him. */
const HIS = frame('idle', 0, 0).length
const mini = (look: Look | undefined, does: Partial<Helper>): Part[] =>
  frame('idle', 0, 0, undefined, { helpers: [{ id: 0, age: 0, place: 0, ...(look !== undefined && { wears: look }), ...does }], room: 1 }).slice(0, -HIS)
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b)
const isSharp = (parts: readonly Part[]): boolean => parts.every(([x, y, w, h]) => [x, y, w, h].every(n => Number.isInteger(n * 2)) && w > 0 && h > 0)
const isIn = (parts: readonly Part[], right: number): boolean => parts.every(([x, y, w, h]) => x >= 0 && x + w <= right && y >= 0 && y + h <= HEIGHT)
const isBody = ([, , w, , color]: Part): boolean => w === 12 && isCoat(color)
const lidOf = (parts: readonly Part[]): string | undefined => parts.find(([, , w, h]) => w === 16 && h === 13)?.[4]
/** Its own collar, which has the color of its bar, the first of them for the first number, and the tag on it. Clothes go over both. */
const isOwnCollar = ([, , w, h, color]: Part): boolean => (color === GOLD && w === 12 && h <= 1.5) || (color === DOG.tag && w === 1 && h <= 1)
/** What `parts` has besides that collar that a mini with nothing on hasn't, or nothing at all if anything of that is missing. */
const added = (parts: readonly Part[], does: Partial<Helper>): Part[] | undefined => {
  const bare = mini(undefined, does).filter(part => !isOwnCollar(part))
  let next = 0
  const rest = parts.filter(part => !isOwnCollar(part)).filter(part => {
    const wanted = bare[next]
    const isIt = wanted !== undefined && (same(part, wanted) || (part[4] === GOLD && wanted[4] === GRAY && same(part.slice(0, 4), wanted.slice(0, 4))))
    if (isIt) next += 1
    return !isIt
  })

  return next === bare.length ? rest : undefined
}

/**
 * The pieces of its sleeves: what is laid right after a leg it has off the ground, piece by piece on the fur of that leg. Such
 * a leg is as many pieces of fur in a row, and ends in a paw with a tip in the other color of its coat.
 */
const sleevesIn = (parts: readonly Part[]): Part[] =>
  parts.flatMap((paw, n) => {
    const tip = parts[n + 1]
    const its = COATS.find(({ fur }) => fur === paw[4])
    if (its === undefined || tip === undefined || tip[4] !== its.shade || tip[3] > 2 || tip[0] < paw[0] || tip[0] + tip[2] > paw[0] + paw[2] || tip[1] < paw[1] || tip[1] + tip[3] > paw[1] + paw[3]) return []
    let first = n
    while (parts[first - 1]?.[4] === its.fur) first--
    const leg = parts.slice(first, n + 1)
    const isOnIt = ([x, y, w, h]: Part): boolean => leg.some(([left, top, wide, high]) => x >= left && y >= top && x + w <= left + wide && y + h <= top + high)
    const end = parts.findIndex((part, i) => i > n + 1 && ([its.fur, its.shade, its.rim, its.muzzle].includes(part[4]) || !isOnIt(part)))
    return parts.slice(n + 2, end < 0 ? parts.length : end)
  })

test('crews only wear what there is', () => {
  const keys = (look: Look): string[] => Object.entries(look).map(([slot, key]) => `${slot} ${key}`)
  const there = new Set(ITEMS.map(([name]) => name))
  for (const [key, { name, him, minis }] of Object.entries(CREWS)) {
    const everyone = [him, ...minis].map(keys)
    expect([key, name.length > 0, everyone.flat().filter(one => !there.has(one))]).toEqual([key, true, []])
    expect([key, everyone.every(look => look.length > 0)]).toEqual([key, true])
  }
})

test('whatever a mini wears stays in its own space and sharp, whatever it does', () => {
  const wrong = ALL.flatMap(([name, look]) => DOES.filter(does => (parts => !isIn(parts, HELPER_WIDTH) || !isSharp(parts))(mini(look, does))).map(does => [name, does]))
  expect(wrong).toEqual([])
})

test('what they have on goes with them onto his screen and to the bar', () => {
  /** In a call, as there is no room beside him, and as one of the two he has a drink with. */
  const places = {
    call: (wears: Look) => frame('team', 0, 0, undefined, { helpers: [{ id: 0, age: 0, place: 0, isHidden: true, wears }], room: 0 }),
    bar: (wears: Look) => frame('bar', 100, 0, undefined, undefined, 0, undefined, false, { guests: [wears, {}] }),
  }
  for (const [where, draw] of Object.entries(places)) expect([where, ITEMS.filter(([, look]) => same(draw(look), draw({}))).map(([name]) => name)]).toEqual([where, []])
  // It types there, with sleeves on both its legs.
  expect(SLOTS.clothes.filter(clothes => sleevesIn(places.call({ clothes })).length < 2)).toEqual([])
})

test('clothes are only added to a mini, which does everything as it did', () => {
  const wrong = ALL.flatMap(([name, look]) => DOES.filter(does => added(mini(look, does), does) === undefined).map(does => [name, does]))
  expect(wrong).toEqual([])
  expect(ALL.filter(([, look]) => added(mini(look, {}), {})?.length === 0)).toEqual([])
})

test('with nothing on it has its own collar, and dressed its laptop has the color of its bar instead', () => {
  for (const does of DOES) expect(same(mini({}, does), mini(undefined, does))).toBe(true)
  // Nor does a thing count that isn't there, or no longer.
  expect(same(mini({ hat: 'gone', clothes: 'toString' }, {}), mini(undefined, {}))).toBe(true)
  expect(mini(undefined, {}).filter(isOwnCollar).length).toBe(2)
  expect([undefined, {}, { hat: 'straw' }, { accessory: 'scarf' }].map(look => lidOf(mini(look, {})))).toEqual([GRAY, GRAY, GOLD, GOLD])
  for (const { minis } of Object.values(CREWS)) {
    const parts = frame('team', 30, 2, undefined, { helpers: FIVE.map(id => ({ id, age: 400, place: id, wears: minis[id] ?? {} })), room: MOST_HELPERS })
    const lids = parts.filter(([, , w, h]) => w === 16 && h === 13).map(([, , , , color]) => color)
    const bars = parts.filter(([x, , w, h]) => x > MOST_HELPERS * HELPER_WIDTH + 48 && w === 3 && h === 2).map(([, , , , color]) => color)
    expect([new Set(lids).size, lids]).toEqual([MOST_HELPERS, bars])
  }
})

test('what is on its head, its face and its body goes with it, and never jumps against it', () => {
  const wrong: unknown[] = []
  for (const [name, look] of ITEMS) {
    /** What it wears, dot by dot and by where that is on its body. Clothes begin under its collar and are longer the higher it is, and sleeves go with its arms. */
    const [from, to, low] = look.clothes === undefined ? [-20, 40, 40] : [1, 11, 9]
    const worn = (does: Partial<Helper>): string[] => {
      const parts = mini(look, does)
      const [left = 0, top = 0] = parts.find(isBody) ?? []
      const sleeves = sleevesIn(parts)
      const dots = new Map<string, string>()
      for (const [x, y, w, h, color] of (added(parts, does) ?? []).filter(part => !sleeves.includes(part))) {
        for (let i = Math.max(from, x - left); i < Math.min(to, x - left + w); i += 0.5) for (let j = y - top; j < Math.min(low, y - top + h); j += 0.5) dots.set(`${i} ${j}`, color)
      }
      return [...dots].map(([at, color]) => `${at} ${color}`).sort()
    }
    // Its eyes, and with them what is on its face, look at its laptop as that gives out, or else straight out.
    const [away, out] = [worn({ leaving: 4, cut: 'failed' }), worn({})]
    if (away.length === 0) wrong.push([name, 'nothing'])
    for (const does of UP) if (!('reads' in does) && ![away, out].some(one => same(one, worn(does)))) wrong.push([name, does])
  }
  expect(wrong).toEqual([])
})

test('its clothes go all the way down, and a sleeve up its raised arm, whatever it does', () => {
  const wrong: unknown[] = []
  const NONE: Part = [0, 0, 0, 0, '']
  const at = (parts: readonly Part[], x: number, y: number): Part | undefined => parts.findLast(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h)
  const furs = COATS.flatMap(({ fur, shade, rim, muzzle }) => [fur, shade, rim, muzzle])
  for (const key of SLOTS.clothes) {
    // Not everything has sleeves.
    const isSleeved = CLOTHES[key]?.arm !== undefined
    for (const does of UP) {
      const parts = mini({ clothes: key }, does)
      const [left = 0, top = 0, wide = 0, high = 0] = parts.find(isBody) ?? []
      // Its body goes on to the ground under them, as far as his does under his. A leg that is up is in front of them.
      const hem = top + high - UNDER / 2
      if ([0.5, 5.5, 11.5].some(x => isBody(at(parts, left + x, hem - 1) ?? NONE))) wrong.push([key, does, 'too short'])
      // Both its front legs are up as it shrugs, out to either side of its body.
      if (!isSleeved || does.cut === undefined || does.leaving !== 15) continue
      for (const from of [left - 1, left + wide]) {
        const seen = [0, 0.5].flatMap(x => [4, 4.5, 5, 5.5, 6].map(y => at(parts, from + x, top + y)?.[4]))
        if (!seen.some(color => color !== undefined && !furs.includes(color))) wrong.push([key, does, 'its arm is bare'])
      }
    }
  }
  expect(wrong).toEqual([])
})

test('a crew stays inside its space on his screen as well, in a call and in a narrow window', () => {
  const wrong: unknown[] = []
  for (const [key, { minis: looks }] of Object.entries(CREWS)) {
    for (let computer = 0; computer < COMPUTERS; computer++) {
      for (const id of FIVE) {
        for (const t of [0.5, 2, 7, 11, 14]) {
          const show: Show = { way: 'call', isGetting: false, age: t, t, over: 1, to: id, isSeen: false, ...(t < 7 && { was: (id + 1) % 5 }) }
          const parts = frame('reply', 30, computer, { act: 'reply', t: 30 }, { helpers: FIVE.map(one => ({ id: one, age: 40, place: one, wears: looks[one] ?? {} })), room: 0 }, 0, undefined, false, { show })
          if (!isIn(parts, WIDTH) || !isSharp(parts)) wrong.push([key, computer, id, t])
        }
        const helpers = [id, id + 1].map((one, place) => ({ id: one, age: 40 + id * 7, place, wears: looks[one % 5] ?? {} }))
        if (!isIn(frame('team', 30, computer, undefined, { helpers, room: 0 }), WIDTH)) wrong.push([key, computer, id])
      }
    }
  }
  expect(wrong).toEqual([])
})

test('a crew at work is little enough to draw, and stays inside its space', () => {
  for (const [key, { minis: looks }] of Object.entries(CREWS)) {
    const helpers = FIVE.map(id => ({ id, age: 40, place: id, wears: looks[id] ?? {} }))
    const parts = frame('team', 30, 2, undefined, { helpers, room: MOST_HELPERS })
    expect([key, isIn(parts, MOST_HELPERS * HELPER_WIDTH + WIDTH), parts.length < 500, JSON.stringify(parts).length < 20000]).toEqual([key, true, true, true])
  }
})

test('a paper plane flies over whatever they wear', () => {
  /** How high up anything of any mini comes, in each half of a pixel across it. Its laptop is where the plane lands. */
  const heights = Array<number>(HELPER_WIDTH * 2).fill(HEIGHT)
  for (const [, look] of ALL) {
    for (const [x, y, w] of added(mini(look, {}), {}) ?? []) for (let i = x * 2; i < (x + w) * 2; i++) heights[i] = Math.min(heights[i] ?? HEIGHT, y)
  }
  expect(Math.min(...heights) > 30).toBe(true)
  const crew = { helpers: FIVE.map(id => ({ id, age: 40, place: id })), room: MOST_HELPERS }
  const wrong: unknown[] = []
  for (let computer = 0; computer < COMPUTERS; computer++) {
    const bare = frame('idle', 0, computer, undefined, crew).length
    for (const to of FIVE) {
      const one = { to, flies: fliesFor(to), from: thrownFrom(computerAt(computer).place, false), isDiving: false }
      for (let t = 0; t <= landsAt({ ...one, t }); t += 0.5) {
        for (const [x, y, w, h] of frame('idle', 0, computer, undefined, crew, 0, undefined, false, { planes: [{ ...one, t }] }).slice(bare)) {
          for (let i = x * 2; i < Math.min(x + w, MOST_HELPERS * HELPER_WIDTH) * 2; i++) if (y + h > (heights[i % heights.length] ?? 0)) wrong.push([computer, to, t])
        }
      }
    }
  }
  expect(wrong).toEqual([])
})

test('of a picture there is too much of, first what is hidden goes, then the smallest pieces, and the rest stays in order', () => {
  const small = Array.from({ length: MOST_PARTS }, (_, i): Part => [i % 90, Math.floor(i / 90), 1, 1, `#${String(i).padStart(6, '0')}`])
  expect(fitting(small)).toBe(small)
  // One is under another, a second only half, and neither is told apart by its size.
  const [under, half]: [Part, Part] = [[0, 20, 1, 1, PALE], [1.5, 20, 1, 1, PALE]]
  const over: Part = [0, 20, 2, 1, GRAY]
  expect(fitting([under, half, over, ...small.slice(2)])).toEqual([half, over, ...small.slice(2)])
  const dots = [0, 1, 2].map((i): Part => [i, 30, 0.5, 0.5, GOLD])
  expect(fitting([...small.slice(0, 5), ...dots, ...small.slice(5)])).toEqual(small)

  // In the finest of clothes, with tiny ones and two planes about, it still is one the app takes, and nobody's face is gone.
  const wears = { hat: 'umbrella', clothes: 'christmas', accessory: 'bandana' }
  const crew = { helpers: FIVE.map(id => ({ id, age: 40, place: id, wears })), room: MOST_HELPERS, tiny: FIVE.flatMap(of => [0, 1].map(seat => ({ id: 10 + of * 2 + seat, of, age: 40, seat }))) }
  const planes = [0, 1].map(to => ({ to, t: 6, flies: fliesFor(to), from: thrownFrom(computerAt(0).place, false), isDiving: false }))
  for (let computer = 0; computer < COMPUTERS; computer++) {
    const all = frame('think', 30, computer, { act: 'command', t: 60 }, crew, 0, undefined, false, { outfit: wears, planes })
    const kept = fitting(all)
    const eyes = (parts: readonly Part[]): number => parts.filter(([, , w, h, color]) => color === INK && w * h >= 1.5).length
    expect([all.length > MOST_PARTS, kept.length <= MOST_PARTS, eyes(kept)]).toEqual([true, true, eyes(all)])
  }
})
