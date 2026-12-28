import type { Cut } from '../types'
import { fur, INK, onMini, put, times, within } from './pixels'

/**
 * The agents of an agent of his: a tiny Ollie each, a quarter of his size, who sits on the laptop of the mini it belongs to
 * and swings its feet over the edge. There is room for two at a time. The others wait until one has left, but they all have
 * their bar on his screen.
 */
export const SEATS = 2
/**
 * One of them: its number, the number of its mini, how long it has been at work, and how long ago it finished, or how it was
 * `cut` short instead. `seat` is where it sits, if it does, and `drop` how far down it is behind the laptop.
 */
export type Tiny = { id: number; of: number; age: number; seat?: number; drop?: number; leaving?: number; cut?: Cut; isBlinking?: boolean }

/** The edge of the laptop it sits on, the left side of each seat, and how much of it hides behind that edge. */
const EDGE = 32
const SEAT = [18, 26] as const
export const TINY_HEIGHT = 9
/** How long one whose work came to nothing holds up its arms before it goes, in tenths of a second, and one that finished hops. */
export const TINY_SHRUGS = 6
export const TINY_HOPS = 7

/** Draws one on its mini's laptop, from that mini's own left edge. Its little hat has the color of its bar. */
export const tinyAt = ({ id, age, seat, drop = 0, leaving, cut, isBlinking }: Tiny, color: string): void => {
  if (seat === undefined || drop >= TINY_HEIGHT) return
  // Each keeps its own rhythm, and never quite that of its mini.
  const t = age + id * 7
  const isBusy = leaving === undefined
  const isCut = cut !== undefined && leaving !== undefined
  const hop = leaving === undefined || isCut || leaving >= TINY_HOPS ? 0 : 3 * Math.sin((leaving / TINY_HOPS) * Math.PI)
  const x = SEAT[seat] ?? SEAT[0]
  const top = EDGE - 5 - Math.round(hop * 2) / 2 + Math.round(drop * 2) / 2 + (isBusy && t % 31 < 22 && Math.floor(t / 2) % 2 === 1 ? 0.5 : 0)
  within(x - 1, 0, x + 7, EDGE, () => {
    put(x + 2, top - 2, 2, 1, color)
    put(x + 1, top - 1, 4, 1, color)
    onMini(x, top, () => {
      fur(0, 0, 12, 10)
      const arm = isCut ? 2 : 5
      // Only half a pixel of each shows, or two next to each other would hold hands.
      fur(-1, arm, 1, 2)
      fur(12, arm, 1, 2)
    })
    ;[1, 4].forEach(q => (isBlinking === true || !isBusy ? put(x + q - 0.5, top + 2, 1.5, 0.5, INK) : put(x + q, top + 1.5, 1, 1.5, INK)))
  })
  // Its feet are in front of the laptop, one a little further up than the other as they swing.
  if (drop > 0) return
  const swings = isBusy ? Math.floor(t / 9) % 3 : 0
  onMini(x, Math.min(top + 5, EDGE), () => times(2, i => fur(2 + i * 6, 0, 2, swings === i + 1 ? 2 : 3)))
}
