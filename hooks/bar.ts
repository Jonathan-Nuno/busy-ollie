import type { Look } from '../types'
import { during, him, isIn } from './idles'
import { collarWith, worn } from './minis'
import { BLUE, ease, edge, GOLD, GREEN, inCoat, INK, LINE, MINT, paint, PALE, PAPER, pup, pupFace, put, r, times } from './pixels'
import type { Paw } from './pixels'
import { DIM, TIME_WIDE, timeAt } from './spent'
import type { Clock, Moment } from './spent'

/** Out of usage, he takes two minis to the bar, and what the clock says is on a board beside it. */

const WOOD = '#8f5d3b'
const LIGHT_WOOD = '#cfa468'
/** The top of the bar, and how wide it is. */
const BAR = 40
const BAR_WIDE = 71
/** Draws something `down` pixels further down, so that it slides up from behind the message box. */
const lowered = (down: number, draw: () => void): void => {
  const { drop } = paint
  paint.drop += down
  draw()
  paint.drop = drop
}
/** Up with a touch too much, and settled, as he and his minis come up themselves. */
const popUp = (p: number): number => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2
/** When it has all come up, and when he and the two put it away once there is usage again. */
const ALL_THERE = 24
const LEAVES_BAR = 34
export const LEAVES_IN = 44
/** After one last toast they stay if there is still none. */
export const TOASTED = 25
/** How far something has come up that comes at `from`, and goes again. */
const upBy = ({ t, rung = 0, leaving = 0 }: Moment, from: number, goes = LEAVES_BAR): number =>
  t < from ? 0 : popUp(Math.min(1, (t - from) / 5)) * (1 - ease(rung, goes, goes + 6)) * (1 - ease(leaving, 0, 0.7))

type Glass = (x: number, y: number) => void
/** A glass with a stem, by the middle of its foot. */
const cocktail = (drink: string, wide: number): Glass => (x, y) => {
  const deep = (wide - 1) / 2
  times(deep, j => {
    r(x - deep + j, y - deep - 3 + j, wide - j * 2, 1, PALE)
    r(x - deep + j + 1, y - deep - 3 + j, wide - j * 2 - 2, 1, drink)
  })
  r(x, y - 3, 1, 2, PALE)
  r(x - 1, y - 1, 3, 1, PALE)
}
const umbrella = (x: number, y: number, color: string): void => {
  put(x + 2, y - 9, 0.5, 3, WOOD)
  r(x, y - 9, 5, 1, color)
  r(x + 1, y - 10, 3, 1, color)
}
const beer: Glass = (x, y) => {
  edge(x - 2, y - 6, 4, 2)
  r(x + 2, y - 4, 1, 3, LINE)
  r(x - 2, y - 4, 4, 4, GOLD)
  r(x - 2, y - 6, 4, 2, PAPER)
}
type Guest = { x: number; look: Look; hat: string; ex: number; isShut: boolean; isHappy: boolean; paw: Paw }
/** Where each of them stands, and the top of its head. */
const CRATE = 44
const GUEST_TOP = 33
/** A pup on its feet, with nothing in front of it. Its right paw is wherever its glass is, once it has taken that up. */
const guest = ({ x, look, hat, ex, isShut, isHappy, paw }: Guest): void => {
  const on = worn(look)
  const top = GUEST_TOP
  pup(x + 1, top, CRATE, {
    collar: collarWith(on, hat),
    paws: ['down', paw],
    looks: ex,
    clothes: on && (() => on.body(x + 1, top, CRATE - 2)),
    sleeve: on && ((px, py, isRight) => {
      on.arm(px, py, isRight)
      on.side(px, py + 2, top + 5, isRight)
    }),
    front: () => {
      pupFace(x + 1, top, isHappy ? 'happy' : isShut ? 'shut' : 'open', ex, 0, () => on?.face(x + 3 + ex, top + 2))
    },
  })
}
/**
 * Where a paw is that takes up a glass: on its way from where it stood to the glass at first, and then beside its stem, to
 * the right of it, all the way to the mouth. `stood` and `glass` are where the paw would be on the ground and at the glass.
 */
const takes = (stood: readonly [number, number], glass: readonly [number, number], sips: number): Paw => {
  if (sips <= 0) return 'down'
  const got = Math.min(1, sips * 3)

  return [stood[0] + (glass[0] - stood[0]) * got, stood[1] + (glass[1] - stood[1]) * got]
}
/** Who sips when, and never two at once. After that they all have a long quiet while, in which nothing needs to be drawn. */
const ROUND = 240
const SIPS = [[8, 22], [32, 44], [54, 66]] as const
const SIPS_END = 72
const inRound = (t: number): number => (t < ALL_THERE ? -1 : (t - ALL_THERE) % ROUND)
/** Whether anyone moves there. */
export const isAtDrinks = (t: number): boolean => t < ALL_THERE || inRound(t) < SIPS_END
/** A moment at which nobody does, for a picture that never moves. */
export const STILL_BAR = ALL_THERE + SIPS_END + 20
/** He and two pups, the first two looks there are, with a tiny drink each. When there is usage again they have one last toast to it. */
export const atTheBar = (moment: Moment, [first, second]: readonly [Look, Look], shown?: Clock): void => {
  const { t, rung = 0, leaving = 0 } = moment
  const p = inRound(t)
  const w = 1 - ease(leaving, 0, 1)
  /** How far each has a glass at its mouth. Whoever has one there when the time comes puts it down first. */
  const sip = (i: number): number => during(p, SIPS[i]?.[0] ?? 0, SIPS[i]?.[1] ?? 1) * w * (1 - ease(rung, 0, 5))
  const cheers = during(rung, 6, 24, 4) * w
  const [his, its, other] = [sip(0), sip(1), sip(2)]
  const isHappy = cheers > 0.3
  /** Where a glass is that rests at one place on the bar and is drunk from at another. */
  const glassAt = (rests: number, mouth: number, sips: number, high: number): readonly [number, number] => [Math.round(rests + (mouth - rests) * sips), Math.round(BAR - high * sips - 4 * cheers)]
  const [mine, first1, second1] = [glassAt(39, 25, his, 1), glassAt(5, -1, its, 0), glassAt(56, 50, other, 0)]
  paint.into = w
  him({
    look: his > 0.6 ? 'shut' : isHappy ? 'happy' : 'open',
    ex: isIn(p, 34, 46) ? -2 : isIn(p, 56, 68) ? 2 : 0,
    holds: ['down', takes([30.5, 44], [mine[0] + 0.5, mine[1] - 4.5], Math.max(his, cheers))],
  })
  paint.into = 1
  // The right one is a little away from its glass, or that would be over one of its eyes all evening.
  ;([[-9, first, GOLD, its, 10, first1], [43, second, GREEN, other, 14, second1]] as const).forEach(([x, look, hat, sips, from, [gx, gy]], i) => {
    const up = upBy(moment, from, LEAVES_BAR + 2 + i * 2)
    if (up <= 0) return
    lowered(26 * (1 - up), () => {
      // On a little crate, or it could not see over it.
      r(x + 1, CRATE, 12, 4, LIGHT_WOOD)
      r(x + 1, CRATE + 1, 12, 1, WOOD)
      const paw = takes([x + 10, CRATE - 2], [gx + 0.5, gy - 3], Math.max(sips, cheers))
      inCoat(i, () => guest({ x, look, hat, paw, isShut: sips > 0.6 || isIn(p, 20 + i * 27, 22 + i * 27), isHappy, ex: isIn(p, 10, 30) ? (i === 0 ? 1 : -1) : 0 }))
    })
  })
  const up = upBy(moment, 2)
  if (up <= 0) return
  lowered(26 * (1 - up), () => {
    r(-12, BAR, BAR_WIDE, 1, LIGHT_WOOD)
    r(-12, BAR + 1, BAR_WIDE, 2, WOOD)
    ;[-10, 55].forEach(x => r(x, BAR + 3, 2, 5, WOOD))
    cocktail('#ee8fb4', 9)(...mine)
    umbrella(...mine, MINT)
    beer(...first1)
    cocktail(BLUE, 5)(...second1)
  })
  if (shown !== undefined) board(shown, rung)
}
/** What the clock says is on a board at the end of the bar. */
const board = ({ text, gone, up }: Clock, rung: number): void => {
  const high = Math.min(up, 1 - ease(rung, LEAVES_BAR, LEAVES_BAR + 6))
  if (high <= 0) return
  lowered(20 * (1 - high), () => {
    ;[61, 80].forEach(x => r(x, 45, 2, 3, WOOD))
    r(59, 33, 25, 13, WOOD)
    r(60, 34, 23, 11, INK)
    timeAt(61, 35, text, PAPER)
    r(61, 43, TIME_WIDE, 1, DIM)
    if (gone > 0) r(61, 43, TIME_WIDE * gone, 1, GOLD)
  })
}
