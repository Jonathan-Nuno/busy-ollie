import { isIn } from './idles'
import { body, clicked, dressed, ease, eyes, GRAY, HEIGHT, INK, laid, paint, PALE, PAPER, put, r, tail, times, WIDTH, within } from './pixels'
import type { Look, Part, Paws } from './pixels'
import { clock, QUIET } from './spent'
import type { Clock, Moment } from './spent'

/**
 * Out of usage he falls asleep on his keyboard, and his face holds a key down. Without a computer he falls asleep on the
 * message box in the same way, and after a long quiet while he curls up where he stood.
 */

const mix = (from: number, to: number, p: number): number => from + (to - from) * p
/** Halfway to `to` and on past it, in whole pixels. */
const at = (from: number, to: number, p: number): number => Math.round(mix(from, to, p))
/** A small bump, up and back down, between two moments. */
const bump = (t: number, from: number, to: number): number => (t <= from || t >= to ? 0 : Math.sin(((t - from) / (to - from)) * Math.PI))

// ---- His face holds down a key ----

/** Letters in a tenth of a second, as fast as Windows repeats a key, and how long it waits before it does. */
const REPEATS = 3
const WAITS = 5
/** A page never holds more than this, on any of his screens. */
const MOST_ON_PAGE = 30
/** How long a page takes to make way for the next, to fill, and to fill if the key was only just pressed. */
const TURNS = 3.5
const FILLS = (MOST_ON_PAGE - 1) / REPEATS
const FIRST_FILLS = WAITS + FILLS
/** How many pages he fills at a time, and how long the last of them stands still then, over and over. */
const SPELLS = [[2, 130], [3, 180], [2, 110], [3, 150]] as const
const typesFor = (pages: number): number => TURNS + FIRST_FILLS + (pages - 1) * (TURNS + FILLS)
const ALL_SPELLS = SPELLS.reduce((sum, [pages, rests]) => sum + typesFor(pages) + rests, 0)
/** `letters` are on the page he is at, which has come `turned` of the way up under the last one, from 0 to 1. */
type Typed = { letters: number; turned: number; isBusy: boolean }
/** What there is on the page `t` after his face came down on the key. Before that it is empty. */
const typedAt = (t: number): Typed => {
  if (t < 0) return { letters: 0, turned: 1, isBusy: false }
  // The first page of all has none before it.
  let p = (t + TURNS) % ALL_SPELLS
  for (const [pages, rests] of SPELLS) {
    const types = typesFor(pages)
    if (p >= types + rests) {
      p -= types + rests
      continue
    }
    if (p >= types) return { letters: MOST_ON_PAGE, turned: 1, isBusy: false }
    const isFirst = p < TURNS + FIRST_FILLS
    const u = isFirst ? p : (p - TURNS - FIRST_FILLS) % (TURNS + FILLS)
    if (u < TURNS) return { letters: 0, turned: u / TURNS, isBusy: true }
    // One letter at once, then half a second of nothing, and then a stream: just like holding a key.
    const since = u - TURNS - (isFirst ? WAITS : 0)
    return { letters: since < 0 ? 1 : 1 + Math.floor(since * REPEATS + 0.001), turned: 1, isBusy: true }
  }
  return { letters: MOST_ON_PAGE, turned: 1, isBusy: false }
}
/** Whether there is something new on that page all the time. */
export const isTyping = (t: number): boolean => typedAt(t).isBusy
/** Before he is down on the key, the first time a page stands still, and a moment for a picture that never moves. */
export const BEFORE_KEY = -25
export const FULL_PAGE = typesFor(SPELLS[0][0]) - TURNS + 1
export const STILL_PAGE = 8

/** How far one letter is from the next, both ways. */
const PITCH = 5
/**
 * So many letters z in lines of `across`, from `x` and `y`. Drawn one by one each takes four pieces, and a whole page more than
 * the app draws in good time. So what they have in common is drawn in one go: the first stroke of all that are above each
 * other, the bars of a whole line, and the gaps between them. Only one dot in each is its own.
 */
const letters = (x: number, y: number, across: number, many: number): void => {
  const lines = Math.ceil(many / across)
  const inLine = (j: number): number => Math.min(across, many - j * across)
  const deep = (i: number): number => Math.ceil((many - i) / across) * PITCH - 1
  times(Math.min(across, many), i => put(x + i * PITCH + 1, y, 1, deep(i), INK))
  times(lines, j => {
    const top = y + j * PITCH
    put(x, top - (j === 0 ? -1 : 2), across * PITCH - 1, j === 0 ? 1 : 4, PAPER)
    if (j > 0) put(x, top - 2, inLine(j - 1) * PITCH - 1, 1, INK)
    put(x, top, inLine(j) * PITCH - 1, 1, INK)
    if (j === lines - 1) put(x, top + 3, inLine(j) * PITCH - 1, 1, INK)
  })
  times(Math.min(across, many) - 1, i => put(x + i * PITCH + 4, y, 1, deep(i + 1), PAPER))
  times(many, i => put(x + (i % across) * PITCH + 2, y + Math.floor(i / across) * PITCH + 1, 1, 1, INK))
}
/** The same where there is no room for any that small: a few large ones, or, with even less, only lines that get longer. */
const COARSE = ['####', '..#.', '.#..', '####'] as const
const coarseLetters = (x: number, y: number, many: number): void => {
  if (paint.isCoarsest) return times(Math.ceil(many / 10), j => r(x, y + j * 8, Math.min(28, (many - j * 10) * 3), 4, INK))
  times(Math.ceil(many / 5), i => COARSE.forEach((row, j) => r(x + (i % 3) * 10 + row.indexOf('#') * 2, y + Math.floor(i / 3) * 10 + j * 2, (row.lastIndexOf('#') - row.indexOf('#') + 1) * 2, 2, INK)))
}
/** The page on his screen, which fills with the letter his face is on. Once it is full it slides up, and an empty one follows. */
export const zeds = (x: number, y: number, w: number, h: number, t: number): void => {
  const { letters: many, turned } = typedAt(t)
  const [across, down] = [Math.floor((w - 2) / PITCH), Math.floor((h - 2) / PITCH)]
  const most = across * down
  r(x, y, w, h, PAPER)
  if (paint.isCoarse) return coarseLetters(x + 2, y + (paint.isCoarsest ? 4 : 2), turned < 1 ? 0 : many)
  // Two pixels of desk between one page and the next.
  const gone = Math.round((h + 2) * ease(turned, 0, 1))
  within(x, y, x + w, y + h, () => {
    if (turned < 1) {
      within(x, 0, x + w, y + h - gone, () => letters(x + 2, y + 2 - gone, across, most))
      r(x, y + h - gone, w, 2, PALE)
    }
    const top = turned < 1 ? y + h + 2 - gone : y
    const typed = Math.min(most, many)
    if (typed > 0) letters(x + 2, top + 2, across, typed)
    // The cursor blinks until there is something to do.
    if (typed < most && (t >= 0 || Math.floor((t - BEFORE_KEY) / 5) % 2 === 0)) r(x + 2 + (typed % across) * PITCH, top + 2 + Math.floor(typed / across) * PITCH, 1, 4, INK)
  })
}

// ---- Asleep ----

/** He nods, jerks awake, breathes in, lets go, hits the keys, and has settled. */
const [NODS, JERKS, IS_AWAKE, BREATHES, DROPS, HITS, SETTLES] = [6, 12, 13.6, 20, 21.4, 24.2, 26.3] as const
/** He is fast asleep from here on, and the clock comes up a moment later. For a picture that never moves he has just breathed out. */
export const LIES = 28
export const CLOCK_COMES = 30
const BREATH = 34
export const STILL_ASLEEP = LIES + BREATH
/** When he lifts his head once it rings, and is up, when the key drops off his cheek, when he looks at his page and clears it, and when he is done. */
const [LIFTS, IS_UP, DROPS_KEY, LOOKS, LOOKED] = [QUIET + 1, QUIET + 9, QUIET + 14, QUIET + 18, QUIET + 32] as const
export const CLEARS = QUIET + 26
/** How long he is about getting up from his keyboard, and from the message box, once it rings. */
export const WAKES = QUIET + 34
export const WAKES_ON_BOX = QUIET + 20
/** If there is still none, he is only up for as long as it takes to look at the clock, and lies down again. */
export const LOOKS_AGAIN = QUIET + 18

/** How far down he is, from 0 to 1, and a little further as he lands. */
const downAt = (t: number): number => {
  if (t < NODS) return 0
  if (t < JERKS) return 0.22 * ease(t, NODS, JERKS)
  if (t < IS_AWAKE) return 0.22 * (1 - ease(t, JERKS, IS_AWAKE))
  if (t < DROPS) return -0.06 * bump(t, BREATHES, DROPS)
  if (t < HITS) return ((t - DROPS) / (HITS - DROPS)) ** 2

  return 1 + 0.12 * bump(t, HITS, SETTLES)
}
const isShutAt = (t: number): boolean => isIn(t, 9, JERKS) || t >= DROPS
/** How much of that is left as he gets up again. */
const stillDown = ({ rung = 0, leaving = 0 }: Moment): number => (1 - ease(rung, LIFTS, IS_UP)) * (1 - ease(leaving, 0, 1))

type Box = readonly [x: number, y: number, w: number, h: number]
/**
 * Where he falls asleep: his head as he sits or stands there, `up`, and as he lies, `down`, which is always the same box; how
 * far his left eye is from its left side at first, and how far apart they are; the top of what he lies on; how far his eyes
 * slip over toward the keys. `ground` is what he stands on there, down to which his body goes, and `paws` where his two
 * front paws are as he goes down, the left one first. They lie over what is in front of him, the keys for instance, but for
 * as long as he is no further down than `under`. A `lid` hides whatever of him is below its top, and `perch` is where his
 * leg lies once that is in front, for whatever stands on it.
 */
export type Bed = {
  up: Box
  down: Box
  face: readonly [across: number, gap: number]
  line: number
  /** Where the clock stands: beside him, or on his other side if there is only room there. */
  clock: number
  /** How far something falls that drops off his face. */
  floor?: number
  side?: number
  lid?: number
  perch?: number
  ground: number
  paws: (p: number, box: Box) => Paws
  under?: number
}
/** How far through his fall his legs come to lie over what is in front of him. */
const FLOPS = 0.7
/** Both paws slip out from under him to either side as he comes down, and lie there on what he stands on. */
const sprawls = (ground: number) => (p: number, [x, , w]: Box): Paws => {
  const out = 5 * Math.max(0, Math.min(1, p))

  return out < 0.5 ? ['down', 'down'] : [[x - out, ground - 4], [x + w - 5.5 + out, ground - 4]]
}
export const ON_LAPTOP: Bed = {
  up: [12, 27, 24, 17],
  down: [17, 30, 27, 14],
  face: [7, 12],
  line: 41,
  clock: -12,
  floor: 48,
  side: 3,
  ground: 48,
  // The right one flops out over the keys.
  paws: (p, [x, , w]) => ['down', [mix(37.5, x + w + 1.5, Math.max(0, p)), mix(38, 39, Math.max(0, p))]],
}
/** He hops between two keys on this one, and lies the other way round if he is on the right one. */
export const onGiant = (isRight: boolean): Bed => ({
  up: [isRight ? 14 : 6, 20, 24, 16],
  down: [isRight ? 11 : 5, 26, 27, 14],
  face: [7, 12],
  line: 40,
  clock: 58,
  ground: 40,
  paws: sprawls(40),
})
export const ON_BIG: Bed = {
  up: [12, 23, 24, 20],
  down: [14, 28, 28, 14],
  face: [7, 12],
  line: 42,
  clock: 58,
  perch: 40,
  ground: 48,
  // Both are on the keys to either side of him, and slip a little further out as he comes down.
  paws: (p, [x, , w]) => {
    const out = 2 * Math.max(0, Math.min(1, (p - FLOPS / 2) / (FLOPS / 2)))
    const y = at(38, 40, Math.max(0, p))

    return [[x - 5 - out, y], [x + w - 0.5 + out, y]]
  },
}
export const ON_SMALL: Bed = {
  up: [10, 28, 24, 18],
  down: [17, 33, 27, 14],
  face: [7, 12],
  line: 44,
  clock: 58,
  floor: 48,
  side: 3,
  ground: 48,
  paws: (p, [x, , w]) => ['down', [mix(35.5, x + w + 1, Math.max(0, p)), mix(40, 41.5, Math.max(0, p))]],
}
/** Here the lid is between him and us, so he hangs over it. */
const LID = 32
export const OVER_LID: Bed = {
  up: [10, 20, 24, 14],
  down: [11, 21, 27, 14],
  face: [5, 12],
  line: 30,
  clock: 54,
  floor: LID,
  lid: LID,
  ground: 48,
  // His paws go down behind the lid, and then hang over it in front.
  paws: (p, [x, , w]) => {
    if (p < FLOPS) return [[0.5, 41 + 14 * Math.max(0, p / FLOPS)], [38, 41 + 14 * Math.max(0, p / FLOPS)]]
    const long = Math.round(6 * Math.min(1, p))

    return [[x + 1, LID + long - 4], [x + w - 6.5, LID + long - 4]]
  },
  under: FLOPS,
}
/** The message box, for when he had no computer. */
const BOX: Bed = {
  up: [12, 28, 24, 16],
  down: [11, 34, 27, 14],
  face: [4, 14],
  line: 48,
  clock: 58,
  ground: 48,
  paws: sprawls(48),
}

/**
 * All of him as he lies there, by his head, down to the `ground`: as wide as he is by now, and his clothes go along. His tail
 * shows behind him once he `isDown`.
 */
const lying = ([x, y, w]: Box, ground: number, isDown: boolean, paws?: Paws, front?: () => void): void => {
  paint.wider = w - 24
  if (isDown) tail(x + w, y)
  body(x, y, ground - y, paws, front)
}
/** The key his face was on, which sticks to his cheek until it drops off. Below the top of the keys it is out of sight. */
const stuckKey = (x: number, y: number, rung: number, floor: number): void => {
  const u = Math.max(0, rung - DROPS_KEY)
  if (rung < LIFTS + 2 || paint.isCoarse) return
  within(0, 0, 60, floor, () => {
    r(x, y + 1.6 * u * u, 4, 3, PALE)
    r(x + 1, y + 1 + 1.6 * u * u, 2, 1, GRAY)
  })
}
/** What is behind him: a screen from `edge` on, for instance, and in front of him, such as the keys. */
type Around = { behind: () => void; front: () => void; edge: number }
/**
 * Him asleep there, or on his way down or up again. What he wears goes behind the screen, if it reaches that far, and never
 * over it.
 */
const sleeps = ({ up, down, face: [across, gap], line, floor = line, side = 0, lid, perch, ground, paws, under = 0 }: Bed, around: Around, moment: Moment, hasKey: boolean): void => {
  const { t, rung, leaving = 0 } = moment
  const isWaking = rung !== undefined
  const p = downAt(t) * stillDown(moment)
  // His eyes are a little behind the rest of him.
  const q = Math.max(0, downAt(t - 0.7) * stillDown({ ...moment, rung: Math.max(0, (rung ?? 0) - 0.7) }))
  const breath = t > LIES && !isWaking && leaving === 0 ? Math.round((1 - Math.cos(((t - LIES) / BREATH) * Math.PI * 2)) / 2) : 0
  const [x, y, w, h] = [0, 1, 2, 3].map(i => at(up[i] ?? 0, down[i] ?? 0, p)) as unknown as Box
  const box: Box = [x, y - breath, w, h + breath]
  const { window } = paint
  const him = (from: number, to: number, legs?: Paws, front?: () => void): void =>
    within(from, -HEIGHT, to, lid ?? HEIGHT, () =>
      lying(box, ground, p > FLOPS, legs, () => {
        // Nothing in front of him is cut off where he is, nor his legs.
        paint.window = window
        front?.()
      }))
  const known = paint.fur.length
  him(Math.max(x + w, around.edge), 2 * WIDTH)
  const beyond = paint.fur.slice(known)
  const screen = laid(around.behind)
  // Whatever of his fur is altogether behind it is left out.
  const isOut = (part: Part): boolean => beyond.includes(part) && screen.some(([left, top, wide, high]) => left <= part[0] && top <= part[1] && left + wide >= part[0] + part[2] && top + high >= part[1] + part[3])
  paint.parts = paint.parts.filter(part => !isOut(part))
  paint.fur = paint.fur.filter(part => !isOut(part))
  paint.lid = p >= FLOPS ? (perch ?? lid) : lid
  // Awake again he looks at what he wrote, and blinks at it.
  const isAwake = (rung ?? 0) >= IS_UP - 2
  const look: Look = leaving > 0.6 ? 'open' : isAwake ? (isIn(rung ?? 0, LOOKS + 5, LOOKS + 7) ? 'shut' : 'open') : isShutAt(t) ? 'shut' : 'open'
  // They come to lie right over the keys, unless there is something on his face that has to fit in between, and his nose
  // stays clear of his collar. Drawn coarsely they stay out of the characters that the keys are in, which have two colors already.
  const rests = Math.min(ground - down[1] >= 16 ? down[1] + 7 : HEIGHT, Math.max(down[1] + 1, line - Math.max(5, dressed.beard ?? 0)))
  const [from, to] = [up[1] + 4, hasKey && paint.isCoarse ? Math.min(35, rests) : rests]
  const eye = x + Math.floor((w - 24) / 2) + at(across, gap === 12 ? 7 : across + 1, q) + Math.round((paint.isCoarse ? Math.min(1, side) : side) * q) + (hasKey && isIn(rung ?? 0, LOOKS, LOOKED) ? 2 : 0)
  const isUnder = p < under
  const face = (): void => {
    paint.head = [x, y]
    eyes(eye, at(from, to, q), look, gap)
    if (hasKey && isWaking && leaving === 0) stuckKey(eye + gap - 3, at(from, to, q) + 5, rung, floor)
    if (!isUnder) around.front()
  }
  him(-WIDTH, around.edge, paws(p, [x, y, w, h]), face)
  delete paint.lid
  paint.wider = 0
  if (isUnder) around.front()
}

/** How far down he is once he lies curled up, how much wider, and how far in under his chin each front paw is. */
const CURLED = { down: 6, wider: 6, under: 4 } as const
/**
 * Asleep where he stood, after a long quiet while: curled up, lower and wider, his front legs flat on the ground under his
 * chin and his tail over his back. `down` is how far he has got with it, from 0 to 1, and he is up again the same way.
 * Answers where the top of his head is, and his left side.
 */
export const curled = (t: number, down: number, isWoken: boolean): readonly [top: number, left: number] => {
  const p = ease(down, 0, 1)
  const breath = t % 30 < 15 ? 0 : 1
  const wider = at(0, CURLED.wider, p)
  const [x, y] = [12 - Math.round(wider / 2), at(28, 28 + CURLED.down, p) + breath]
  const wide = 24 + wider
  const tucked = CURLED.under * p
  // The one that waves at a click comes out from under there first.
  const isWaving = (clicked.wave ?? 0) > 0
  paint.wider = wider
  if (p > 0.5) tail(x + wide, y)
  // Drawn coarsely his face stays a little higher, more so where a dot is four pixels high, or his shut eyes would be on the
  // row of his paws as he breathes, and under them.
  const low = paint.isCoarsest ? 0 : paint.isCoarse ? 1 : 2
  body(x, y, 48 - y, tucked < 0.5 ? undefined : [[x + tucked, 44], isWaving ? 'down' : [x + wide - 5.5 - tucked, 44]], () => eyes(x + 4 + Math.round(wider / 2), y + 4 + at(0, low, p), isWoken ? 'open' : 'shut', 14))
  paint.wider = 0

  return [y, x]
}

/** A computer without him: what is behind him, with whatever is on its screen, and the keys or the lid that he sits at, or sleeps on. */
export type Desk = { behind: (screen: (x: number, y: number, w: number, h: number) => void) => void; keys: () => void }
/** Asleep on the keyboard of the computer he was at. What is lit of its screen begins at `glass`, with a frame around that. */
export const napping = (bed: Bed, desk: Desk, glass: number, screen: (x: number, y: number, w: number, h: number) => void, moment: Moment, shown?: Clock): void => {
  const behind = (): void => {
    desk.behind(screen)
    if (shown !== undefined) clock(shown, bed.clock)
  }
  sleeps(bed, { behind, front: desk.keys, edge: glass - 2 }, moment, true)
}
/** Asleep on the message box. */
export const flopped = (moment: Moment): void => sleeps(BOX, { behind: () => undefined, front: () => undefined, edge: WIDTH }, moment, false)
