import { DOG } from './dog'

/** One flat rectangle: x, y, width, height, color, in his own small pixels. */
export type Part = readonly [number, number, number, number, string]

/**
 * How many of those pixels make a column and a row, which sets how big everyone is drawn. These two come out square,
 * and at 150% scaling exactly two screen pixels each, so every edge is sharp.
 */
export const PER_COLUMN = 16 / 3
export const PER_ROW = 12
/** Ollie's own space, and what each helper beside him adds. */
export const WIDTH = 96
export const HELPER_WIDTH = 38
/** Where a helper's own art begins in that, with room to its left for wings or a wide brim. */
export const INSET = 2
/** The most who stand beside him. Every agent still has its bar on his screen. */
export const MOST_HELPERS = 5
export const HEIGHT = 48

/** For what is set off on a screen, on his things or in the window, and is nobody's fur: the blue of his collar. */
export const ACCENT: string = DOG.collar
export const INK = '#1f1e1d'
export const PAPER = '#f4f1ea'
export const LINE = '#9aa8a0'
export const GREEN = '#2f8560'
export const MINT = '#8fd0b1'
export const GOLD = '#f2bd4b'
export const RED = '#c8323c'
export const BLUE = '#6aabf1'
export const PALE = '#c9d6ce'
export const GRAY = '#7f958a'

/** A tuft on top of a head: how far from its left side, how far up, and how wide. */
type Tuft = readonly [across: number, up: number, wide: number]
/**
 * A coat: its fur, the shade of that on ears and paws, the thin rim around it, and the lighter fur round a pup's eyes and
 * nose, or those would be lost on a dark one. `ears` is how long a pup's ears are, and `top` the tufts on its head.
 */
type Coat = { fur: string; shade: string; rim: string; muzzle: string; ears: number; top: readonly Tuft[] }
/**
 * The coats there are, by the look of whoever wears it. The first is his own, from `dog.ts`, and the pup that has it is a
 * small one of him. They are read again for every piece.
 */
export const COATS: [Coat, ...Coat[]] = [
  { ...DOG.coat, ears: 5, top: [[1.5, 1, 9], [3, 1.5, 2.5], [6.5, 1.5, 2.5]] },
  { fur: '#efbd86', shade: '#d99a5b', rim: '#9a6233', muzzle: '#fae0bf', ears: 6.5, top: [[1.5, 1, 9]] },
  { fur: '#a9724e', shade: '#80502f', rim: '#54331d', muzzle: '#d9ab85', ears: 5, top: [[1, 1, 2.5], [4.5, 1.5, 3], [8.5, 1, 2.5]] },
  { fur: '#c3c8ce', shade: '#979fa9', rim: '#6a717a', muzzle: '#eef0f2', ears: 4, top: [[1.5, 1, 9], [5, 2.5, 2]] },
  { fur: '#5d5856', shade: '#3d3937', rim: '#8b8480', muzzle: '#d8d0c8', ears: 5.5, top: [[1.5, 1, 9], [2.5, 1.5, 7]] },
]
/** Whether it is the color of someone's fur. */
export const isCoat = (color: string | undefined): boolean => COATS.some(({ fur }) => fur === color)

/** Room to the left of the art, for the sparks when he hops. */
export const LEFT = 12

/** All that shows of what is being drawn, for a page under the edges of its screen. */
type Window = { left: number; top: number; right: number; bottom: number }
/**
 * The drawing under way. `origin` is where the art's own left edge is: Ollie's, or a helper's. `drop` is how far down
 * it has slipped behind the message box, which hides what is below its edge. `isBlinking` shuts eyes that are open.
 * `window` is all that shows of it for now, if not everything. `into` is how much he is still in the middle of
 * passing the time: 1 while he is, falling to 0 as he puts it away. `lean` is how far he leans toward his screen, off his
 * feet, `shrug` how far his arms are up, `raised` how much further each of them is, `dip` how far his head has gone down, and
 * `turned` how far his front has gone round to one side. `head` is where the top
 * left of him was last drawn, and `lid` the top of a laptop he sits behind. `fit` is there while something of his is drawn
 * on a mini, half as big: where on it his own left side and the top of his head come. `isCoarse` is for a drawing
 * with no room for anything finer than two of his pixels, and `isCoarsest` for one with no room for anything lower than four.
 * `wider` is how much wider he is than he stands, as he lies there: his clothes are cut for 24 pixels, and go along.
 * `coat` is whose of the `COATS` is being laid: 0 for him, and a helper's `look` while it is drawn. `bar` is the color of
 * a pup's collar while it is dressed, which what is tied round its neck has as well.
 *
 * The rest is what has been laid of whom, as it is among the `parts`: every piece of `fur`, his `torso`, which is the main box
 * of his body, the body of the last `pup`, which is anyone half his size, the letters of his `snores`, and the `tool` in his hand
 * that he puts away before he has a moment for anyone. There is none of what is out of sight.
 */
export const paint: { parts: Part[]; origin: number; drop: number; isBlinking: boolean; window?: Window | undefined; into: number; lean: number; shrug: number; raised: readonly [left: number, right: number]; dip: number; turned: number; head: readonly [number, number]; lid?: number | undefined; fit?: readonly [number, number] | undefined; isCoarse: boolean; isCoarsest: boolean; wider: number; coat: number; bar?: string | undefined; fur: Part[]; torso?: Part | undefined; pup?: Part | undefined; snores: Part[]; tool?: Part | undefined } = {
  parts: [],
  origin: LEFT,
  drop: 0,
  isBlinking: false,
  into: 1,
  lean: 0,
  shrug: 0,
  raised: [0, 0],
  dip: 0,
  turned: 0,
  head: [0, 0],
  isCoarse: false,
  isCoarsest: false,
  wider: 0,
  coat: 0,
  fur: [],
  snores: [],
}
/** For `paint`, as a new picture begins: nothing is there yet, and nothing is known of anyone. */
export const anew = (): Pick<typeof paint, 'parts' | 'fur' | 'torso' | 'pup' | 'snores' | 'tool'> => ({ parts: [], fur: [], torso: undefined, pup: undefined, snores: [], tool: undefined })
/** Whether he has his back to us, and nothing on his front shows. */
export const isBack = (): boolean => Math.abs(paint.turned) > 12
/**
 * Set by `clicks.ts` before a frame in which someone answers a click: `him` and `mini` each draw a face their own way, his or a
 * helper's, and answer whether they did. `wave` is how far up his right arm is for it. A helper sets the others as it is drawn:
 * `lift` raises the arm it would wave with, sleeve and all, and `face` draws what is on its face, by its left eye.
 */
export const clicked: { him?: (left: number, y: number, gap: number) => boolean; wave?: number; mini?: (id: number) => boolean; lift?: (by: number) => void; face?: ((eye: number, y: number) => void) | undefined } = {}
/** On the move, art may stop halfway between two of his pixels: still a whole one on a sharp screen. */
export const half = (n: number): number => Math.round(n * 2) / 2

/** Draws a rectangle where the art now is, leaving off whatever the message box hides. */
const lay = (x: number, y: number, width: number, h: number, color: string): void => {
  const left = x + half(paint.origin)
  const from = y + half(paint.drop)
  const top = Math.max(0, from)
  const height = Math.min(HEIGHT, from + h) - top

  if (width > 0 && height > 0) paint.parts.push([left, top, width, height, color])
}
/** The left, top, right and bottom of something. On a mini they are half as far apart, and on halves of a pixel, or it blurs. */
const fitted = (left: number, top: number, right: number, bottom: number): Window => {
  const { fit } = paint
  if (fit === undefined) return { left, top, right, bottom }
  const [x, y] = fit

  return { left: x + half(left / 2), top: y + half(top / 2), right: x + half(right / 2), bottom: y + half(bottom / 2) }
}
export const put = (x: number, y: number, w: number, h: number, color: string): void => {
  const { window, fit } = paint
  if (window === undefined && fit === undefined) return lay(x, y, w, h, color)
  const { left, top, right, bottom } = fitted(x, y, x + w, y + h)
  if (window === undefined) return lay(left, top, right - left, bottom - top, color)
  const from = Math.max(left, window.left)
  const high = Math.max(top, window.top)
  lay(from, high, Math.min(right, window.right) - from, Math.min(bottom, window.bottom) - high, color)
}
/** Draws only what falls inside a window, such as a page scrolling under the edges of its screen. */
export const within = (x: number, y: number, x2: number, y2: number, draw: () => void): void => {
  const { window: outer } = paint
  const { left, top, right, bottom } = fitted(x, y, x2, y2)
  paint.window =
    outer === undefined
      ? { left, top, right, bottom }
      : { left: Math.max(left, outer.left), top: Math.max(top, outer.top), right: Math.min(right, outer.right), bottom: Math.min(bottom, outer.bottom) }
  if (paint.window.left < paint.window.right && paint.window.top < paint.window.bottom) draw()
  paint.window = outer
}
export const r = (x: number, y: number, w: number, h: number, color: string): void =>
  put(Math.round(x), Math.round(y), Math.round(w), Math.round(h), color)
/** The most there may be to a drawing: the app takes up to 100,000 characters, which is a little more than these, and has him go if there are more. */
export const MOST_PARTS = 750
/**
 * What is drawn of a picture there is too much of, such as five minis in the finest of clothes with a letter coming in. First
 * all that is hidden behind the rest goes, which nobody can tell, and then the smallest pieces, if there still are too many.
 */
export const fitting = (parts: readonly Part[]): readonly Part[] => {
  if (parts.length <= MOST_PARTS) return parts
  const across = Math.ceil(Math.max(...parts.map(([x, , w]) => x + w)) * 2)
  const taken = new Uint8Array(across * HEIGHT * 2)
  // From the front to the back, by halves of his pixels. One that is only partly covered still lets something through.
  const seen = [...parts].reverse().filter(([x, y, w, h]) => {
    let shows = false
    for (let row = Math.floor(y * 2); row < (y + h) * 2; row++) {
      for (let at = Math.floor(x * 2); at < (x + w) * 2; at++) shows ||= taken[row * across + at] === 0
      if (row >= y * 2 && row + 1 <= (y + h) * 2) taken.fill(1, row * across + Math.ceil(x * 2), row * across + Math.max(Math.ceil(x * 2), Math.floor((x + w) * 2)))
    }
    return shows
  })
  const kept = new Set([...seen].sort((one, other) => other[2] * other[3] - one[2] * one[3]).slice(0, MOST_PARTS))

  return seen.reverse().filter(part => kept.has(part))
}
/** Draws something, and answers the pieces it has in the picture: none if all of it is out of sight. */
export const laid = (draw: () => void): Part[] => {
  const { length } = paint.parts
  draw()

  return paint.parts.slice(length)
}
/** What something draws, on its own and where it stands before it is moved. Nobody is known to be there by it. */
export const drawnBy = (draw: () => void): Part[] => {
  const { parts, fur: known, torso, pup, snores, tool, origin, drop, window, fit } = paint
  Object.assign(paint, { ...anew(), origin: 0, drop: 0, window: undefined, fit: undefined })
  draw()
  const drawn = paint.parts
  Object.assign(paint, { parts, fur: known, torso, pup, snores, tool, origin, drop, window, fit })

  return drawn
}
/** Where something that far from his left side is once he is wider: his two sides stay as they are, and his middle gives. */
export const widened = (q: number): number => (q < 8 ? q : q > 16 ? q + paint.wider : q + Math.round(paint.wider / 2))
/** Draws something of his that is cut for how he stands, by his left side at `x`, as wide as he is now. */
export const cutFor = (x: number, draw: () => void): void => {
  if (paint.wider === 0) return draw()
  drawnBy(draw).forEach(([left, y, w, h, color]) => put(x + widened(left - x), y, widened(left + w - x) - widened(left - x), h, color))
}
/** The thinnest line there is: half a pixel, on a mini as well, where that is a whole one of his. */
export const thin = (): number => (paint.fit === undefined ? 0.5 : 1)
/** A thin edge around something white, or it is lost on a white background. There is none before the thing itself comes up. */
export const edge = (x: number, y: number, w: number, h: number): void => {
  if (paint.isCoarse) return
  const by = thin()
  if (fitted(x, y, x, y).top + half(paint.drop) < HEIGHT) put(x - by, y - by, w + by * 2, h + by * 2, LINE)
}
/** Draws something of his half as big, with his own left side at `x` and the top of his head at `y`. */
export const onMini = (x: number, y: number, draw: () => void): void => {
  const { fit, turned } = paint
  Object.assign(paint, { fit: [x, y], turned: 0 })
  draw()
  Object.assign(paint, { fit, turned })
}
export const times = (n: number, fn: (i: number) => void): void => {
  for (let i = 0; i < n; i++) fn(i)
}
/** How far `t` has got from one moment to the next, eased, from 0 to 1. */
export const ease = (t: number, from: number, to: number): number => {
  const p = Math.max(0, Math.min(1, (t - from) / (to - from)))

  return (1 - Math.cos(p * Math.PI)) / 2
}
export const pick = <T,>(list: readonly [T, ...T[]], i: number): T => list[i % list.length] ?? list[0]

/**
 * A tiny picture spelled out in rows, a letter for each dot's color and `.` for none, drawn a run at a time. Its dots
 * are half the size of his pixels, which is still a whole one on a sharp screen.
 */
export const stamp = (x: number, y: number, rows: readonly string[], inks: Readonly<Record<string, string>>): void =>
  rows.forEach((row, j) => {
    for (const run of row.matchAll(/([^.])\1*/g)) put(x + run.index / 2, y + j / 2, run[0].length / 2, 0.5, inks[run[1] ?? ''] ?? INK)
  })

/** Where a helper's eyes are, from its own left edge. It always faces us, so they stay there for whoever clicks it. */
export const miniEyes = (): readonly [number, number] => (paint.isCoarse ? [3, 9] : [4, 9])

// ---- Fur ----

/** The coat that is being laid. */
export const coat = (): Coat => pick(COATS, paint.coat)
/** Draws someone in that coat, and has the one before go on after it. */
export const inCoat = (which: number, draw: () => void): void => {
  const { coat: before } = paint
  paint.coat = which
  draw()
  paint.coat = before
}
/** What a piece of someone is laid in: fur, the shade of it, the rim around it, or the lighter fur round a pup's nose. */
type Tone = 0 | 1 | 2 | 3
const toneOf = (tone: Tone): string => {
  const { fur: plain, shade, rim, muzzle } = coat()

  return tone === 1 ? shade : tone === 2 ? rim : tone === 3 ? muzzle : plain
}
/** Lays one piece of anyone, on whole pixels, or on halves of them for someone drawn half as big: fur, or with a `tone` of 1 the shade of it. */
export const fur = (x: number, y: number, w: number, h: number, tone: 0 | 1 = 0): void => {
  paint.fur.push(...laid(() => r(x, y, w, h, toneOf(tone))))
}
/** The same for the finer pieces of anyone, which are on halves of a pixel. Drawn coarsely there are none, and they are on whole ones. */
const soft = (x: number, y: number, w: number, h: number, tone: Tone = 0): void => {
  const { length } = paint.parts
  if (paint.isCoarse) r(x, y, w, h, toneOf(tone))
  else put(x, y, w, h, toneOf(tone))
  const part = paint.parts[length]
  if (part !== undefined) paint.fur.push(part)
}
/** A piece of someone: its left, its top, and how wide and high it is. */
type Box = readonly [x: number, y: number, w: number, h: number]
/** The thin rim under a piece, or it is lost on a background as light as it is. Drawn coarsely nothing is that thin. */
const rim = ([x, y, w, h]: Box): void => {
  if (!paint.isCoarse) soft(x - thin(), y - thin(), w + thin() * 2, h + thin() * 2, 2)
}
/** Something made of several pieces: one rim under all of them and then the pieces, so that there is no line inside it. */
const shape = (pieces: readonly Box[], tone: Tone = 0): void => {
  pieces.forEach(rim)
  pieces.forEach(piece => soft(...piece, tone))
}

// ---- Front legs ----

/** Where a front paw is: `down` on the ground, or lifted to a place, which is the top left of the paw itself. */
export type Paw = 'down' | readonly [x: number, y: number]
export type Paws = readonly [left: Paw, right: Paw]
const ON_THE_GROUND: Paws = ['down', 'down']
type Spot = readonly [x: number, y: number]
/**
 * How a front leg is built: how wide and high a piece of it is, how much of its end is paw, lengthways (`tip`) or across
 * (`pad`), how far a raised one reaches out to the side before it goes up (`reach`), how long it is from there (`long`),
 * and how wide a paw is on the ground with the line that sets it off (`foot`, `toe`, `shin`).
 */
type Leg = { wide: number; high: number; tip: number; pad: number; reach: number; long: number; foot: number; toe: number; shin: number }
const HIS: Leg = { wide: 5.5, high: 4, tip: 2.5, pad: 2, reach: 8.5, long: 9, foot: 5.5, toe: 2, shin: 5 }
const A_PUPS: Leg = { wide: 3, high: 2, tip: 1.5, pad: 1, reach: 4.5, long: 4.5, foot: 3, toe: 1, shin: 2.5 }
/** How little a leg is raised before it leaves the ground at all. */
const LEAST = 0.5
/** Further than anything is from anything else in a picture. */
const FAR = 1000
/**
 * The way of a leg that is raised by `up`, from the chest at `from`: out from where it stood to the side first, and from
 * there up beside the head, clear of the ear, where it swings in and out again.
 */
const raisedBy = (up: number, [x, y]: Spot, ground: number, isRight: boolean, { high, reach, long }: Leg): readonly Spot[] => {
  const side = isRight ? 1 : -1
  const stood = ground - high
  if (up <= 3) return [[x, y], [x + (side * reach * up) / 3, stood + ((y - stood) * up) / 3]]
  const far = long * Math.min(1, (up - 3) / 2)
  // Straight up in the middle of a wave, and a little to either side of that as it swings.
  const tilt = ((up < 5 ? -10 * (up - 3) : -20 + 10 * (up - 5)) * Math.PI) / 180

  return [[x, y], [x + side * reach, y], [x + side * (reach + far * Math.sin(tilt)), y - far * Math.cos(tilt)]]
}
/** Where a leg goes that is not on the ground, if it isn't: from the chest to the place its paw is at, or raised by `up`. */
const wayOf = (paw: Paw, up: number, chest: Spot, ground: number, isRight: boolean, leg: Leg): readonly Spot[] | undefined => {
  if (paw === 'down') return up < LEAST ? undefined : raisedBy(up, chest, ground, isRight, leg)
  const [x, y] = paw

  // One that would be in the ground is on it.
  return y - up > ground - leg.high ? undefined : [chest, [x, y - up]]
}
/** What goes on a paw, such as a boot: all of the paw, by its left, its top, and how wide and high it is. */
type Shoe = (x: number, y: number, w: number, h: number) => void
/**
 * A leg that is off the ground, in front of all the rest: from the chest by way of each of these to the paw, which is the
 * last. It has its own rim all round but at the shoulder, where it runs on into the chest. `cloth` draws its sleeve, as a
 * piece of cloth around the paw that is far larger than the leg: of that it has what lies on it, from the shoulder up to
 * where its paw begins. The paw stays bare, or has its `shoe` on.
 */
const lifted = (way: readonly Spot[], { wide, high, tip, pad }: Leg, cloth?: (x: number, y: number) => void, shoe?: Shoe): void => {
  const [from = [0, 0]] = way
  const pieces: Box[] = []
  let [dx, dy, x, y] = [0, 1, ...from]
  way.slice(1).forEach(([toX, toY], i) => {
    const [fx, fy] = way[i] ?? from
    if (toX === fx && toY === fy) return
    ;[dx, dy, x, y] = [toX - fx, toY - fy, half(toX), half(toY)]
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx) / (wide - (wide > 4 ? 1.5 : 1)), Math.abs(dy) / (high - (high > 3 ? 1 : 0.5)))))
    const at = (k: number): Spot => [half(fx + (dx * k) / steps), half(fy + (dy * k) / steps)]
    const [nx, ny] = at(1)
    // Straight along or straight up it is one piece.
    if (dx === 0 || dy === 0) pieces.push([Math.min(nx, x), Math.min(ny, y), Math.abs(x - nx) + wide, Math.abs(y - ny) + high])
    else times(steps, k => pieces.push([...at(k + 1), wide, high]))
  })
  pieces.forEach(rim)
  const [first] = pieces
  // Without a rim there is nothing between his shoulder and a leg that goes straight along from it: the two are one piece.
  if (paint.isCoarse && first !== undefined && first[1] === half(from[1]) && first[3] === high) {
    const ends = [[half(from[0]), wide], [first[0], first[2]]].flatMap(([at = 0, w = 0]) => [Math.round(at), Math.round(at) + Math.round(w)])
    pieces[0] = [Math.min(...ends), first[1], Math.max(...ends) - Math.min(...ends), high]
  } else soft(half(from[0]), half(from[1]), wide, high)
  pieces.forEach(piece => soft(...piece))
  // Its paw is the end of it, whichever way that points. Drawn coarsely it is all one color, or it would not fit a character.
  const isAlong = Math.abs(dx) > Math.abs(dy)
  const paw: Box = isAlong ? [dx > 0 ? x + wide - tip : x, y, tip, high] : [x, dy < 0 ? y : y + high - pad, wide, pad]
  if (!paint.isCoarse) soft(...paw, 1)
  if (cloth !== undefined) {
    const sheet = drawnBy(() => cloth(x, y))
    // Drawn coarsely everything is on whole pixels, and so is where its sleeve ends.
    const whole = (n: number): number => (paint.isCoarse ? Math.round(n) : n)
    // All of the leg but its paw: up to where that begins, and where the leg bends just before it, what there is beside it too.
    const [left, top, right, bottom] = [whole(paw[0]), whole(paw[1]), whole(paw[0] + paw[2]), whole(paw[1] + paw[3])]
    const around: readonly (readonly [number, number, number, number])[] = isAlong
      ? [dx > 0 ? [-FAR, -FAR, left, FAR] : [right, -FAR, FAR, FAR], [left, -FAR, right, top], [left, bottom, right, FAR]]
      : [dy < 0 ? [-FAR, bottom, FAR, FAR] : [-FAR, -FAR, FAR, top], [-FAR, top, left, bottom], [right, top, FAR, bottom]]
    const all: readonly Box[] = pieces[0] === first ? [[half(from[0]), half(from[1]), wide, high], ...pieces] : pieces
    // What is left of a piece inside a window, by the left, top, right and bottom of that.
    const cut = ([px, py, w, h]: Box, [x1, y1, x2, y2]: readonly [number, number, number, number]): Box => [Math.max(px, x1), Math.max(py, y1), Math.min(px + w, x2) - Math.max(px, x1), Math.min(py + h, y2) - Math.max(py, y1)]
    const legs = around.flatMap(beside => all.map(([px, py, w, h]) => cut([whole(px), whole(py), whole(w), whole(h)], beside))).filter(([, , w, h]) => w > 0 && h > 0)
    // Each bit of the cloth goes on every piece of the leg it lies on. Those overlap where it bends, and there it is laid once.
    sheet.forEach(([sx, sy, sw, sh, color]) => {
      const laid: Box[] = []
      legs.forEach(([lx, ly, lw, lh]) => {
        const bit = cut([sx, sy, sw, sh], [lx, ly, lx + lw, ly + lh])
        if (bit[2] <= 0 || bit[3] <= 0 || laid.some(([ox, oy, ow, oh]) => bit[0] >= ox && bit[1] >= oy && bit[0] + bit[2] <= ox + ow && bit[1] + bit[3] <= oy + oh)) return
        laid.push(bit)
        put(...bit, color)
      })
    })
  }
  if (!paint.isCoarse) shoe?.(...paw)
}
/** A paw on the ground, `up` off it as it takes a step: the paw itself, and a thin line up its inner side that sets the leg off. */
const standing = (x: number, ground: number, isRight: boolean, up: number, { foot, toe, shin }: Leg, most = shin, shoe?: Shoe): void => {
  const line = thin()
  const long = Math.max(toe, Math.min(shin, most))
  if (!paint.isCoarse) soft(isRight ? x - line : x + foot, ground - long, line, long, 2)
  if (up > 0 && !paint.isCoarse) soft(x, ground - up, foot, line, 2)
  soft(x, ground - toe - up, foot, toe, 1)
  shoe?.(x, ground - toe - up, foot, toe)
}

// ---- Ollie's own pieces ----

/** With `peek` only his right eye is open, and with `stir` it is on its way there. */
export type Look = 'open' | 'shut' | 'happy' | 'peek' | 'stir'
/**
 * Set by `wardrobe.ts` before a frame in which he has something on. `body` goes over his body as soon as that is drawn, from
 * `neck` under the top of his head down, which is under his collar where that shows. `tied` is what is round his neck, over
 * his collar, and out of sight with it. `arm` is the cloth for the sleeve of a leg that is off the ground, drawn around its
 * paw, and `shoe` is what is on each paw. `top` is his hat, which goes over his ears as well, and `face` comes just before
 * his eyes, with where they really are, so that they are always in front of it.
 * `over` is what goes in front of everything on his head as well. `view` is where his eyes stay: how far from his left side
 * to either side, and how far under the top of his head at the lowest and the highest. The rest is a hood, a collar or a
 * brim. `mouth` is how far down there his mouth reaches, if not as far as it does with nothing on. It is `isCovered` if it
 * doesn't show even when it is open, and `isSealed` if nothing gets out of it.
 * With `hasNightcap` the hat he picked is his nightcap already, and `beard` is how far what is on his face reaches down from
 * the top of his eyes.
 */
export const dressed: {
  body?: (x: number, y: number, h: number, neck: number) => void
  tied?: (x: number, y: number, h: number) => void
  top?: () => void
  arm?: (x: number, y: number, isRight: boolean) => void
  shoe?: Shoe
  face?: (left: number, y: number, gap: number) => void
  over?: () => void
  view?: View
  mouth?: number
  isCovered?: boolean
  isSealed?: boolean
  beard?: number
  hasNightcap?: boolean
  hat?: Worn
} = {}
export type View = readonly [left: number, right: number, low: number, high?: number]
/**
 * What he has on his head, for whatever comes near it. It reaches `tall` above it, or `over` some of it as far as it does
 * there, counted from the left of his head. `x` and `y` are where his head was last drawn, and `draw` is his hat alone.
 * `isOnEars` is one that is where his headphones would go.
 */
export type Worn = { x: number; y: number; draw: (x: number, y: number) => void; tall: number; over: (from: number, to: number) => number; isOnEars: boolean }
/** How far under the top of his head his collar ends, and his chest begins. */
const NECK = 13
/** How high he is at the least for his collar to show. */
const COLLARED = 16
/** How much lower than that he still has it on his feet: any lower and it would be over his nose. */
const MOST_SQUASHED = 3
/** How high a character is in a terminal, in his pixels, when he is drawn coarsely. */
const COARSE_ROW = 8
/**
 * The top of his collar, under the top of his head at `top`. Drawn coarsely a character has two colors at most, so there
 * it is the top of the first row of them under his eyes, where his ears end as well, and he has none if that is too far down.
 */
const collarAt = (top: number): number | undefined => {
  if (!paint.isCoarse) return top + NECK - 2
  const moved = half(paint.drop)
  const row = Math.ceil((top + moved + 8) / COARSE_ROW) * COARSE_ROW - moved

  return row - top <= NECK + 1 ? row : undefined
}
/** How much of him shows under what he has on as he stands: his paws, which are that high. */
export const UNDER = HIS.toe
/** How far under the top of his head his clothes begin where his collar doesn't show: lying down his chin is on them. */
const CHIN = 10
/** How high all of him is as he stands, from the top of his head to the ground. */
export const TALL = 20
/**
 * All of him but his face, in one go. `x` and `y` are the top left of his head and `h` is how high he is from there to
 * the ground he stands on: his body goes all the way down to it at its full width. `paws` says where each front leg is,
 * the left one first, and no pose can add a third. It lays his body, his clothes under his collar, the legs that are
 * down and his ears, then runs `front`, which is whatever is in front of him but behind a lifted leg, his face and his
 * keys for instance, and then each lifted leg from his chest to its paw, with its sleeve. A shrug, a raised arm and a wave lift a leg that
 * is down, and take one that is up further up.
 */
export const body = (x: number, y: number, h = TALL, paws: Paws = ON_THE_GROUND, front?: () => void): void => {
  const dip = Math.round(paint.dip)
  const [feet, left, top, ground] = [Math.round(x), Math.round(x + paint.lean), Math.round(y + dip), Math.round(y + h)]
  const wide = 24 + paint.wider
  const neck = Math.min(ground, top + NECK)
  const { fluff, ear, collar, tag } = DOG
  // His head, his chest under it where he leans off his feet, and the tufts on top of it.
  const head: Box = left === feet ? [left, top, wide, ground - top] : [left, top, wide, neck - top]
  const chest: Box[] = left === feet || ground <= neck ? [] : [[feet, neck, wide, ground - neck]]
  const tufts = fluff.map(([q, up, w]): Box => [left + widened(q), top - up, widened(q + w) - widened(q), 2])
  ;[head, ...chest, ...tufts].forEach(rim)
  ;[paint.torso] = laid(() => soft(...head))
  ;[...chest, ...tufts].forEach(piece => soft(...piece))
  paint.head = [left, top]
  // Lying down his chin is on it. As he lands he is as low for a moment, and then all that is round his neck goes up by that much.
  const low = paint.isCoarse || paint.wider > 0 ? 0 : Math.max(0, COLLARED - (ground - top))
  const band = ground - top + low >= COLLARED && low <= MOST_SQUASHED ? collarAt(top - low) : undefined
  if (band !== undefined) {
    r(left, band, wide, 2, collar)
    const hangs = left + widened(11) + paint.turned
    if (!paint.isCoarse && !isBack() && hangs >= left && hangs <= left + wide - 2) r(hangs, band + 1, 2, 2, tag)
  }
  const ups = [0, 1].map(i => paint.shrug + (paint.raised[i] ?? 0) + (i === 1 ? (clicked.wave ?? 0) : 0))
  const shoulder = Math.min(neck, ground - HIS.high)
  const ways = paws.map((paw, i) => wayOf(paw, ups[i] ?? 0, [feet + (i === 1 ? wide - HIS.wide : 0), shoulder], ground, i === 1, HIS))
  // His collar shows over his clothes, and his paws under them. Drawn coarsely there is no room for both, and they go over it.
  const hem = ground - top - (paint.wider > 0 ? 0 : UNDER)
  dressed.body?.(left, top, hem, band === undefined ? CHIN : band - top + (paint.isCoarse ? 0 : 2))
  if (band !== undefined) dressed.tied?.(left, top - low, hem + low)
  if (ground - top > 6 && !paint.isCoarse) ways.forEach((way, i) => (way === undefined ? standing(feet + (i === 1 ? wide - HIS.foot : 0), ground, i === 1, 0, HIS, ground - neck, dressed.shoe) : undefined))
  // His ears hang over his cheeks and over his clothes, but a hat goes over them.
  const lobe = paint.isCoarse ? (band ?? ground) - top : HEIGHT
  ;[false, true].forEach(isRight => shape(ear.pieces.flatMap(([e, down, w, v]): Box[] => (down >= lobe ? [] : [[isRight ? left + wide + ear.out - e - w : left - ear.out + e, top + down, w, Math.min(v, lobe - down)]])), 1))
  dressed.top?.()
  front?.()
  ways.forEach((way, i) => {
    if (way !== undefined) lifted(way, HIS, dressed.arm && ((px, py) => dressed.arm?.(Math.round(i === 1 ? px + HIS.wide - 5 : px), Math.round(py), i === 1)), dressed.shoe)
  })
}
/** His tail, which shows behind him while he lies down: over his back, by his right side and the top of it. */
export const tail = (x: number, y: number): void => shape(DOG.tail.map(([back, up, w, h]): Box => [x - back, y - up, w, h]))
export const keys = (x: number, y: number, n: number, gap: number): void => times(n, i => r(x + i * gap, y, gap > 3 ? 2 : 1, 1, GRAY))
/**
 * The lighter fur round his eyes and his nose, wherever they are now. It is part of his coat, so it goes right over his head,
 * under his collar and whatever he has on. In a coat that is as light there as everywhere, there is nothing to draw, and
 * drawn coarsely there is no room for it.
 */
const patches = (left: number, mid: number, y: number, gap: number, look: Look): void => {
  const { parts, torso } = paint
  if (paint.isCoarse || torso === undefined || !parts.includes(torso) || coat().muzzle === coat().fur) return
  const { length } = parts
  // A smiling eye is wider than an open one.
  const by = look === 'happy' ? 2 : 1
  const top = Math.round(y)
  ;[left, left + gap].forEach(eye => soft(Math.round(eye) - by, top - 1, 2 + by * 2, 6, 3))
  soft(mid - 5, top + 1, 10, 6, 3)
  parts.splice(parts.indexOf(torso) + 1, 0, ...parts.splice(length))
}
/** His nose, the line of his mouth and his tongue, between his eyes. Drawn coarsely it is only his nose, on whole dots, or it would be a smear. */
export const snout = (left: number, y: number, gap: number, look: Look): void => {
  const mid = Math.round(left + gap / 2) + 1
  patches(left, mid, y, gap, look)
  const piece = ([across, down, w, h]: readonly [number, number, number, number], color: string): void => r(mid + across, y + down, w, h, color)
  if (paint.isCoarse) {
    // Where the dots are four pixels high it would land on his collar from some places. There it is level with his eyes.
    const [moved, band] = [half(paint.drop), collarAt(paint.head[1])]
    const low = Math.round(y) + DOG.nose[1]
    const isOnCollar = paint.isCoarsest && band !== undefined && Math.round((low + moved) / 4) * 4 - moved >= band

    // And while he smiles it is left out there: beside the ends of his eyes, which come down to it, it made a row of teeth.
    if (paint.isCoarsest && look === 'happy') return

    // There anything two pixels high near another is taken for a line of writing, and every other line is left out. A pixel
    // higher it is the same dot, and stays.
    const high = paint.isCoarsest ? DOG.nose[3] + 1 : DOG.nose[3]

    return r(Math.round((mid + DOG.nose[0]) / 2) * 2, isOnCollar ? Math.round(y) : low, DOG.nose[2], high, INK)
  }
  if ((look === 'open' || look === 'happy') && dressed.isCovered !== true) piece(DOG.tongueOut[look === 'happy' ? 'smiling' : 'resting'], DOG.tongue)
  if (look !== 'shut') piece(DOG.mouth, INK)
  piece(DOG.nose, INK)
}
/** How far each eye reaches from where it is counted from, to its left and its right. */
const REACH = { open: [0, 2], shut: [1, 3], happy: [2, 4], peek: [1, 3], stir: [1, 3] } as const
/** Where his eyes are, in as much of a view as he has. */
const inView = (left: number, y: number, look: Look, gap: number): readonly [number, number, number] => {
  const { view } = dressed
  if (view === undefined) return [left, y, gap]
  const [x, top] = paint.head
  const [before, after] = REACH[look]
  const [from, to] = [x + widened(view[0]) + before, x + widened(view[1]) - after]
  const wide = Math.min(gap, to - from)

  return [Math.max(from, Math.min(to - wide, left)), Math.max(top + (view[3] ?? 0), Math.min(y, top + view[2] - 4)), wide]
}
export const eyes = (ahead: number, high: number, look: Look, apart = 12): void => {
  // Whoever smiles at a click comes back here with where his eyes are then, and has everything drawn there instead.
  if (clicked.him?.(ahead, high, apart) === true) return
  // What is on his face stays where it is as he smiles or blinks, and is over his nose.
  snout(...inView(ahead, high, 'open', apart), look)
  dressed.face?.(...inView(ahead, high, 'open', apart))
  const [left, y, gap] = inView(ahead, high, look === 'open' && paint.isBlinking ? 'shut' : look, apart)
  ;[left, left + gap].forEach((x, i) => {
    if ((look === 'open' && !paint.isBlinking) || (look === 'peek' && i === 1)) return r(x, y, 2, 4, INK)
    if (look === 'stir' && i === 1) return r(x, y + 2, 2, 2, INK)
    if (look !== 'happy') return r(x - 1, y + 2, 4, 1, INK)
    r(x - 2, y + 2, 2, 2, INK)
    r(x, y, 2, 2, INK)
    r(x + 2, y + 2, 2, 2, INK)
  })
}

// ---- The pups ----

/** How a pup's eyes are: `ex` and `ey` further along and down than straight ahead while they are open. */
export type PupLook = 'open' | 'shut' | 'happy'
/** Where a pup's eyes are, from its left side. */
const PUP_EYES = [3, 8] as const
/**
 * The lighter fur round a pup's eyes and nose, by its left side and the top of its head. It is part of its coat, so whatever
 * it has on goes over it. With `ex` it looks that far to one side, and stays between its ears. In a coat that is as light
 * there as everywhere, there is nothing to draw.
 */
const muzzle = (x: number, top: number, ex: number): void => {
  if (paint.isCoarse || coat().muzzle === coat().fur) return
  const patch = (from: number, y: number, w: number, h: number): void => {
    const [left, right] = [Math.max(x + 2, from + ex), Math.min(x + 10, from + ex + w)]
    soft(left, y, right - left, h, 3)
  }
  PUP_EYES.forEach(q => patch(x + q - 0.5, top + 1.5, 2, 3))
  patch(x + 4, top + 3, 4, 2.5)
}
/** A pup's nose and its tongue, by its left side and the top of its head, as far to one side as it looks. */
export const pupSnout = (x: number, top: number, hasTongue = true, ex = 0): void => {
  if (paint.isCoarse) return
  put(x + ex + 5, top + 3.5, 2, 1, INK)
  if (hasTongue) put(x + ex + 5.5, top + 4.5, 1, 1, DOG.tongue)
}
/**
 * A pup's face, but for the lighter fur there, which comes with its body: `ex` and `ey` are how far to one side and down
 * it looks, and `wears` draws what it has on its face, which its eyes are in front of. Drawn coarsely it is two eyes, a little nearer to its left side, or one would be on the
 * very edge of it.
 */
export const pupFace = (x: number, top: number, how: PupLook = 'open', ex = 0, ey = 0, wears?: () => void): void => {
  if (paint.isCoarse) {
    wears?.()
    return [2, 8].forEach(q => (how === 'shut' ? r(x + q, top + 3, 2, 1, INK) : r(x + q, top + 2, 1, 2, INK)))
  }
  pupSnout(x, top, how !== 'shut', ex)
  wears?.()
  PUP_EYES.forEach(q => {
    const eye = x + q + ex
    if (how === 'open') return put(eye, top + 2 + ey, 1, 2, INK)
    if (how === 'shut') return put(eye - 0.5, top + 3, 2, 0.5, INK)
    put(eye - 0.5, top + 2.5, 0.5, 1, INK)
    put(eye, top + 2, 1, 0.5, INK)
    put(eye + 1, top + 2.5, 0.5, 1, INK)
  })
}
/**
 * What there is to a pup besides its coat: the color of its `collar`, where its front `paws` are, how far each is `raised`
 * as his are, which of them is up as it takes a `step` (1 the left, 2 the right), how far to one side it `looks`, its
 * `clothes`, which go on right over its body and answer what is on each of its paws with them, if anything, the `hat`,
 * which goes over its ears, the cloth for the `sleeve` of a lifted leg, as his is, and what is in `front` of it but behind
 * such a leg.
 */
export type Pup = { collar?: string | undefined; paws?: Paws; raised?: readonly [number, number]; step?: number; looks?: number; clothes?: (() => Shoe | undefined | void) | undefined; hat?: (() => void) | undefined; sleeve?: ((x: number, y: number, isRight: boolean) => void) | undefined; front?: (() => void) | undefined }
/**
 * A pup, half his size and built like him, in the coat that is being laid: by its left side, the top of its head and the
 * ground it stands on, down to which its body goes. Its ears, the tufts on its head and its two front legs are its own.
 * Drawn coarsely it is its body and its ears, with a paw wherever one is lifted to.
 */
export const pup = (x: number, top: number, ground: number, { collar, paws = ON_THE_GROUND, raised = [0, 0], step = 0, looks = 0, clothes, hat, sleeve, front }: Pup = {}): void => {
  const { ears, top: tufts } = coat()
  const all: Box = [x, top, 12, ground - top]
  const leg = A_PUPS
  const ways = paws.map((paw, i) => wayOf(paw, raised[i] ?? 0, [x + (i === 1 ? 12 - leg.wide : 0), Math.min(top + 7.5, ground - leg.high)], ground, i === 1, leg))
  if (paint.isCoarse) {
    ;[paint.pup] = laid(() => soft(...all))
    ;[-2, 12].forEach(q => soft(x + q, top + 2, 2, 6, 1))
    clothes?.()
    front?.()
    return ways.forEach(way => {
      const [px, py] = way?.at(-1) ?? [0, ground]
      if (way !== undefined) soft(px + 1, py, 2, 2, 1)
    })
  }
  const hair = tufts.map(([q, up, w]): Box => [x + q, top - up, w, up + 0.5])
  ;[all, ...hair].forEach(rim)
  ;[paint.pup] = laid(() => soft(...all))
  hair.forEach(piece => soft(...piece))
  muzzle(x, top, looks)
  if (collar !== undefined && ground - top > 7.5) {
    put(x, top + 6, 12, 1.5, collar)
    put(x + 5.5, top + 7, 1, 1, DOG.tag)
  }
  // What is tied round its neck has the color of its collar, which shows over its clothes as his does.
  paint.bar = collar
  const shoe = clothes?.() ?? undefined
  paint.bar = undefined
  if (ground - top > 4) ways.forEach((way, i) => (way === undefined ? standing(x + (i === 1 ? 12 - leg.foot : 0), ground, i === 1, step === i + 1 ? 1 : 0, leg, leg.shin, shoe) : undefined))
  ;[-1.5, 10.5].forEach(q => {
    soft(x + q - 0.5, top + 0.5, 4, ears, 2)
    soft(x + q, top, 3, ears + 1, 2)
    soft(x + q, top + 0.5, 3, ears, 1)
  })
  hat?.()
  front?.()
  ways.forEach((way, i) => {
    if (way !== undefined) lifted(way, leg, sleeve && ((px, py) => sleeve(px + (i === 1 ? 0.5 : 1.5), py, i === 1)), shoe)
  })
}
/**
 * One front leg of such a pup again, by itself, from its chest to where its paw is: for one who reaches out of a picture,
 * past where the rest of him is cut off. It is the leg he has there, drawn where it shows.
 */
export const pupReach = (x: number, top: number, ground: number, paw: readonly [number, number], isRight = false): void => {
  const leg = A_PUPS
  const way = wayOf(paw, 0, [x + (isRight ? 12 - leg.wide : 0), Math.min(top + 7.5, ground - leg.high)], ground, isRight, leg)
  if (way !== undefined) lifted(way, leg)
}
/**
 * One a quarter of his size, who sits on a pup's laptop: its body with its ears and a collar, by its left side and the top
 * of its head. Its two paws hang down in front, from `edge`, each as far as `feet` says, if they show.
 */
export const tinyPup = (x: number, top: number, collar: string, edge?: number, feet: readonly [number, number] = [1.5, 1.5]): void => {
  if (edge !== undefined) return feet.forEach((long, i) => {
    soft(x + 0.5 + i * 3, edge, 2, long + 0.5, 2)
    soft(x + 1 + i * 3, edge, 1, long, 1)
  })
  shape([[x, top, 6, 5]])
  ;[-0.5, 5].forEach(q => soft(x + q, top + 0.5, 1.5, 3, 1))
  put(x + 1, top + 4, 4, 0.5, collar)
}
