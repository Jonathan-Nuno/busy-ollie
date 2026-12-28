import type { Look } from '../types'
import { ACCESSORIES, CLOTHES, lineAround, lined, NIGHTCAP } from './costumes'
import { drawnBy, onMini, paint, PAPER, put, r, RED } from './pixels'
import { WARDROBE } from './wardrobe'

/**
 * How a mini wears his things. It is half his size, so they are drawn half as big, and what would be too fine to make out
 * then has a simpler picture here.
 */

/** How far under the top of its head its collar ends, and its clothes begin. Drawn coarsely it has none, and they begin higher. */
const COLLAR = 7.5
const COARSE_COLLAR = 5
/** What it is wearing, a piece at a time, each right after the part of it that goes under. */
export type Worn = {
  /** The cloth for the sleeve of a leg that is off the ground, around its paw: the leg takes what lies on it. */
  arm: (x: number, y: number, isRight: boolean) => void
  /**
   * All that is on its body, by its left side, the top of its head and its hem. Drawn coarsely its hat comes with it.
   * Answers what is on each of its paws with that, if anything: a boot.
   */
  body: (x: number, top: number, hem: number) => ((x: number, y: number, w: number, h: number) => void) | undefined
  /** What is on its head, by its left side and the top of that. It goes over its ears. */
  hat: (x: number, top: number) => void
  /** What is on its face, by the left one of its eyes, just before they go over it. */
  face: (eye: number, y: number) => void
}
/** The color of the collar that shows on someone in that. Its clothes begin under it, so it is always the one it has. */
export const collarWith = (_on: Worn | undefined, color: string): string | undefined => color

// ---- Its own pictures ----

type Small = (x: number, y: number) => void
const ANTLER = '#8f5d3b'
/** Drawn coarsely it is three characters wide, and those with more to them than that have a picture of their own. */
const COARSE_HATS: Readonly<Record<string, Small>> = {
  nightcap: (x, top) => {
    r(x + 2, top - 9, 8, 4, NIGHTCAP)
    r(x, top - 5, 12, 4, NIGHTCAP)
    r(x - 2, top - 5, 2, 8, NIGHTCAP)
    r(x - 2, top + 3, 2, 4, PAPER)
    r(x, top - 1, 12, 4, PAPER)
  },
  // One prong over each ear, with a tine on it: at half their size the real ones are thinner than a character.
  antlers: (x, top) =>
    [0, 8].forEach(q => {
      r(x + q, top - 4, 4, 2, ANTLER)
      r(x + (q === 0 ? 0 : 10), top - 6, 2, 2, ANTLER)
    }),
}
type SmallThing = { body?: Small; face?: Small }
const SMALL_ACCESSORIES: Readonly<Record<string, SmallThing>> = {
  // On its own nose, by its left eye, and a little larger than that.
  redNose: { face: (eye, y) => put(eye + 1.5, y + 1, 3, 2, RED) },
}

/** A darker shade of a color. */
const darker = (color: string): string => `#${[1, 3, 5].map(i => Math.round(Number.parseInt(color.slice(i, i + 2), 16) * 0.6).toString(16).padStart(2, '0')).join('')}`
/** The color there is most of in something. */
const gistOf = (draw: () => void): string => {
  const areas = new Map<string, number>()
  drawnBy(() => onMini(0, 24, draw)).forEach(([, , w, h, color]) => areas.set(color, (areas.get(color) ?? 0) + w * h))

  return [...areas].sort(([, a], [, b]) => b - a)[0]?.[0] ?? PAPER
}

// ---- Wearing it ----

/** Something of this name, if there is any: what was kept or sent may come from another version. */
const find = <T,>(list: Readonly<Record<string, T>>, key: string | undefined): T | undefined => (key !== undefined && Object.hasOwn(list, key) ? list[key] : undefined)
/** What a mini wears for a look, or nothing at all if there is nothing in it. */
export const worn = (look: Look = {}): Worn | undefined => {
  const hatOf = find(WARDROBE.hat, look.hat)
  const clothesOf = find(CLOTHES, look.clothes)
  const [thing, smallThing] = [find(ACCESSORIES, look.accessory), find(SMALL_ACCESSORIES, look.accessory)]
  if ([hatOf, clothesOf, thing, smallThing].every(one => one === undefined)) return undefined
  const { arm, boot } = clothesOf ?? {}
  const line = lineAround(look.accessory, look.clothes, look.hat)

  return {
    arm: (x, y, isRight) => onMini(isRight ? x - 0.5 : x - 1, y, () => arm?.(0, 0, isRight)),
    body: (x, top, hem) => {
      const tall = (hem - top) * 2
      if (paint.isCoarse) {
        // Between its eyes and its feet there is only room for the color of its clothes, all the way down its front.
        const gist = clothesOf && gistOf(() => clothesOf.body(0, 0, 18, COARSE_COLLAR * 2))
        if (gist !== undefined) r(x + 4, top + COARSE_COLLAR, 4, 48 - top - COARSE_COLLAR, gist)
        smallThing?.body?.(x, top)
        const coarseHat = find(COARSE_HATS, look.hat)
        if (coarseHat !== undefined) coarseHat(x, top)
        else onMini(x, top, () => hatOf?.draw(0, 0))
        return undefined
      }
      onMini(x, top, () => clothesOf?.body(0, 0, tall, COLLAR * 2))
      // On its clothes, what is tied round its neck has a thin line around it, in a darker shade: it may well be the color they are.
      if (smallThing !== undefined) smallThing.body?.(x, top)
      else onMini(x, top, () => lined(() => thing?.body?.(0, 0, tall), clothesOf !== undefined && paint.bar !== undefined ? darker(paint.bar) : line))

      return boot === undefined ? undefined : (left, y, w, h) => put(left, y, w, h, boot)
    },
    hat: (x, top) => {
      if (paint.isCoarse) return
      onMini(x, top, () => hatOf?.draw(0, 0))
      onMini(x, top, () => thing?.over?.(0, 0, 8))
    },
    face: (eye, y) => {
      // Its eyes are all there is room for on a face that small.
      if (paint.isCoarse) return
      if (smallThing !== undefined) smallThing.face?.(eye, y)
      else onMini(eye, y, () => lined(() => thing?.face?.(0, 0, 14), line))
    },
  }
}
