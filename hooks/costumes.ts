import { BLUE, coat, drawnBy, edge, GOLD, GRAY, GREEN, INK, isBack, LINE, MINT, paint, PALE, PAPER, put, r, RED, thin, times, within } from './pixels'
import type { View } from './pixels'

/**
 * Costumes for him to pick from, in the three slots of his wardrobe: H1, C1 and A1 are the first in each. Everything is
 * made of a few flat colors and is told by its outline, since one of his pixels is hardly more than one on the screen.
 */

/** Every color there is, by the letter it has in a picture, but for `x`: there the coat of whoever wears it shows through. */
const INKS: Readonly<Record<string, string>> = {
  r: RED,
  R: '#9c2430',
  a: '#f58a2c',
  A: '#d96a1c',
  o: GOLD,
  O: '#d9982b',
  Y: '#f9d74c',
  h: '#efd291',
  t: '#cfa468',
  T: '#8f5d3b',
  d: '#6b4430',
  g: GREEN,
  G: '#62b96c',
  m: MINT,
  q: '#2f9c9c',
  b: BLUE,
  u: '#3f70b8',
  n: '#3f4c6b',
  N: '#56658a',
  v: '#8763c4',
  V: '#6a48a3',
  c: '#ee8fb4',
  C: '#c9527f',
  k: '#4d5162',
  K: '#6d7286',
  i: INK,
  w: PAPER,
  W: PAPER,
  p: PALE,
  l: LINE,
  y: GRAY,
  L: '#c3dc35',
  e: '#e8505a',
  f: '#45b4e0',
}
const ink = (letter: string): string => (letter === 'x' ? coat().fur : (INKS[letter] ?? INK))

type Picture = (x: number, y: number) => void
/**
 * A little picture spelled out in rows, a letter for each of his pixels and `.` for none. The same run in one row after
 * another is one piece, and whatever is white (`w`) gets its thin edge first, which the rest then covers.
 */
export const picture = (...rows: readonly string[]): Picture => {
  const pieces: { x: number; y: number; w: number; h: number; letter: string }[] = []
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/([^.])\1*/g)) {
      const [{ length: w }, letter = 'i'] = run
      const above = pieces.find(one => one.x === run.index && one.w === w && one.letter === letter && one.y + one.h === y)
      if (above === undefined) pieces.push({ x: run.index, y, w, h: 1, letter })
      else above.h += 1
    }
  })

  return (left, top) => {
    const x = Math.round(left)
    const y = Math.round(top)
    pieces.forEach(one => one.letter === 'w' && edge(x + one.x, y + one.y, one.w, one.h))
    pieces.forEach(one => put(x + one.x, y + one.y, one.w, one.h, ink(one.letter)))
  }
}
/** A picture for his wardrobe, at most 10 by 7 and in the middle of that. */
const small = (rows: readonly string[]): Picture => {
  const draw = picture(...rows)

  return (x, y) => draw(x + Math.floor((10 - (rows[0]?.length ?? 0)) / 2), y + Math.floor((7 - rows.length) / 2))
}

// ---- Hats ----

const isRows = (back: object): back is readonly string[] => Array.isArray(back)
/** `view` is what it leaves of his face for his eyes to go about in, as in `pixels.ts`, and `isSealed` if nothing gets out of it. */
type Hat = { name: string; draw: (x: number, y: number, away: number) => void; icon: Picture; view?: View; isSealed?: boolean }
type Fit = {
  /** The same from behind, or which letters in it are another one there. */
  back?: readonly string[] | Readonly<Record<string, string>>
  view?: View
  isSealed?: boolean
}
/**
 * A hat, `left` pixels in from his side. Its last `low` rows are on his forehead or down his sides, and are gone first as
 * it goes down behind his head.
 */
const hat = (name: string, left: number, low: number, rows: readonly string[], icon: readonly string[], { back, ...fit }: Fit = {}): Hat => {
  const front = picture(...rows)
  const behind = back === undefined ? front : picture(...(isRows(back) ? back : rows.map(row => [...row].map(letter => back[letter] ?? letter).join(''))))

  return {
    name,
    icon: small(icon),
    ...fit,
    draw: (x, y, away) =>
      within(x - 20, -100, x + 44, y + 1 + Math.round((low - 1) * Math.max(0, 1 - away * 3)), () =>
        (isBack() ? behind : front)(x + left, y + low - rows.length + Math.round(rows.length * away)),
      ),
  }
}

/** His nightcap, on a head whose top left is there: the one he puts on by himself, out of usage, and the one in his wardrobe. */
export const nightcapOn = (x: number, y: number): void => {
  if (paint.isCoarse) {
    // Its white rim comes right down to his eyes, so that no character of it has more than two colors.
    r(x + 2, y - 10, 12, 2, BLUE)
    r(x, y - 8, 18, 2, BLUE)
    r(x - 2, y - 6, 24, 4, BLUE)
    r(x - 4, y - 6, 4, 8, BLUE)
    r(x - 6, y + 2, 4, 4, PAPER)
    return r(x - 2, y - 2, 28, 6, PAPER)
  }
  r(x, y - 5, 22, 3, BLUE)
  r(x - 1, y - 8, 19, 3, BLUE)
  r(x + 1, y - 10, 12, 2, BLUE)
  r(x - 4, y - 6, 4, 7, BLUE)
  edge(x - 6, Math.round(y) + 1, 5, 5)
  r(x - 6, y + 1, 5, 5, PAPER)
  r(x - 1, y - 2, 26, 3, PAPER)
}
const withCoarse = (one: Hat, coarse: Hat['draw']): Hat => ({ ...one, draw: orCoarse(one.draw, coarse) })
/** Has something drawn in a simpler way where there is no room for the finer one. */
const orCoarse =
  <A extends readonly number[]>(draw: (...at: A) => void, coarse: (...at: A) => void) =>
  (...at: A): void =>
    (paint.isCoarse ? coarse : draw)(...at)

export const HATS: Record<string, Hat> = {
  straw: hat(
    'Sun hat',
    -1,
    1,
    [
      '........hhhhhhhhhh........',
      '.......hhhhhhhhhhhh.......',
      '.......hhhhhhhhhhhh.......',
      '.......rrrrrrrrrrrr.......',
      '.......rrrrrrrrrrrr.......',
      'hhhhhhhhhhhhhhhhhhhhhhhhhh',
      '.tttttttttttttttttttttttt.',
    ],
    ['...hhhh...', '..hhhhhh..', '..rrrrrr..', 'hhhhhhhhhh', '.tttttttt.'],
  ),
  antlers: hat(
    'Reindeer antlers',
    1,
    1,
    [
      '.TT...TT......TT...TT.',
      '.TT...TT......TT...TT.',
      '.TT..TTT......TTT..TT.',
      '.TTTTTT........TTTTTT.',
      '..TTTT..........TTTT..',
      '....TT..........TT....',
      '....TTT........TTT....',
      '...rrrrrrrrrrrrrrrr...',
    ],
    ['T..T..T..T', 'TT.T..T.TT', '.TTT..TTT.', '..TT..TT..', '..T....T..', '.rrrrrrrr.'],
  ),
  beanie: hat(
    'Bobble hat',
    4,
    1,
    [
      '.......ww.......',
      '......wwww......',
      '......wwww......',
      '...mmmmmmmmmm...',
      '..mmmmmmmmmmmm..',
      '.mmmmmmmmmmmmmm.',
      '.mmmmmmmmmmmmmm.',
      'gggggggggggggggg',
      'gggggggggggggggg',
    ],
    ['....ww....', '....ww....', '..mmmmmm..', '.mmmmmmmm.', '.mmmmmmmm.', '.gggggggg.'],
  ),
  party: hat(
    'Party hat',
    7,
    1,
    ['....bb....', '....bb....', '....cc....', '...cccc...', '...oooo...', '..cccccc..', '..cccccc..', '.oooooooo.', '.cccccccc.', 'cccccccccc'],
    ['....bb....', '....cc....', '...cccc...', '...oooo...', '..cccccc..', '..oooooo..', '.cccccccc.'],
  ),
  umbrella: hat(
    'Umbrella hat',
    -2,
    1,
    [
      '..........rwwrrwwr..........',
      '.......rrrwwwrrwwwrrr.......',
      '.....rrrrwwwwrrwwwwrrrr.....',
      '...rrrrrwwwwrrrrwwwwrrrrr...',
      '..rrrrrrwwwwrrrrwwwwrrrrrr..',
      '..rr..rr.ww.rrrr.ww.rr..rr..',
      '.............KK.............',
      '.............KK.............',
      '..........KKKKKKKK..........',
    ],
    ['...rwwr...', '.rrwwwwrr.', 'rrwwrrwwrr', 'rrwwrrwwrr', '....KK....', '....KK....'],
  ),
  nightcap: { name: 'Nightcap', icon: small(['..bbbbb...', '.bbbbbbbb.', 'bbbbbbbbb.', 'bWWWWWWWWW', 'WW........', 'WW........']), draw: nightcapOn },
}

// ---- Clothes ----

/** `view` is there if his eyes have more room above it, or less, than above a collar. */
type Clothes = { name: string; body: (x: number, y: number, h: number) => void; arm?: (x: number, y: number, isRight: boolean) => void; icon: Picture; view?: View }
/** How far under the top of his head clothes begin. His eyes stay clear of them. */
const COLLAR = 10
/**
 * Clothes in one color, with whatever `front` draws on them. It gets where his left side is, which goes round with him as
 * he turns, and out of sight as he has his back to us, and where the collar is.
 */
const clothes = (
  name: string,
  icon: readonly string[],
  letter: string,
  front: (at: number, top: number, hem: number) => void,
  arm?: Clothes['arm'],
): Clothes => ({
  name,
  icon: small(icon),
  ...(arm && { arm }),
  body: (x, y, h) =>
    within(x, y + COLLAR, x + 24, y + h, () => {
      if (letter === 'w') r(x, y + COLLAR, 24, 20, LINE)
      if (letter === 'w') put(x + thin(), y + COLLAR, 24 - 2 * thin(), h - COLLAR - thin(), PAPER)
      else if (letter !== '') r(x, y + COLLAR, 24, 20, ink(letter))
      front(x + paint.turned, y + COLLAR, y + h)
    }),
})
/** What is all around something goes round with him, and comes in from the other side. */
const allRound = (at: number, spots: readonly (readonly [number, number])[], draw: (x: number, down: number, i: number) => void): void =>
  [-24, 0, 24].forEach(by => spots.forEach(([x, down], i) => draw(at + by + x, down, i)))
/** A whole sleeve, up to his hand, with a cuff of another color if it has one. */
const sleeve =
  (letter: string, cuff = letter): Clothes['arm'] =>
  (x, y, isRight) => {
    const from = isRight ? x : x + 2
    if (letter === 'w') r(from, y, 3, 4, LINE)
    put(from, letter === 'w' ? y + thin() : y, 3, letter === 'w' ? 4 - 2 * thin() : 4, ink(letter))
    if (cuff !== letter) r(x + 2, y, 1, 4, ink(cuff))
  }
/** The opening at the neck: `rows` rows, the first `wide` wide and each two less, in the middle of him. */
const vee = (at: number, top: number, wide: number, rows: number, letter: string, lapel = ''): void =>
  times(rows, i => {
    const [x, w] = [at + 12 - wide / 2 + i, wide - i * 2]
    if (lapel !== '') r(x - 2, top + i, w + 4, 1, ink(lapel))
    if (w > 0) r(x, top + i, w, 1, ink(letter))
  })

const TEN = picture('W.WWW', 'W.W.W', 'W.W.W', 'W.WWW')

/** Something he is inside of: wider than he is, from `left` pixels out to each side. */
const around = (x: number, y: number, h: number, out: number, draw: (hem: number) => void): void =>
  within(x - out, y + COLLAR, x + 24 + out, y + h + 1, () => draw(y + h))

export const CLOTHES: Record<string, Clothes> = {
  raincoat: clothes(
    'Raincoat',
    ['YOOxxxxOOY', 'YYOOOOOOYY', 'YYYYOOYYYY', 'YYYYOOYYYY', 'YOOYOOYOOY', 'YYYYOOYYYY'],
    'Y',
    (at, top) => {
      r(at + 4, top, 16, 2, ink('O'))
      r(at + 9, top, 6, 1, ink('x'))
      r(at + 11, top + 2, 2, 14, ink('O'))
      r(at + 2, top + 5, 6, 1, ink('O'))
      r(at + 16, top + 5, 6, 1, ink('O'))
    },
    sleeve('Y', 'O'),
  ),
  breton: clothes(
    'Striped tee',
    ['wwwwwwwwww', 'nnnnnnnnnn', 'wwwwwwwwww', 'nnnnnnnnnn', 'wwwwwwwwww', 'nnnnnnnnnn', 'wwwwwwwwww'],
    'w',
    (at, top) => times(5, i => r(at - 24, top + 1 + i * 2, 72, 1, ink('n'))),
    (x, y, isRight) => {
      sleeve('w')?.(x, y, isRight)
      r(isRight ? x : x + 2, y + 1, 3, 1, ink('n'))
      r(isRight ? x : x + 2, y + 3, 3, 1, ink('n'))
    },
  ),
  christmas: clothes(
    'Christmas jumper',
    ['rrrrrrrrrr', 'WWrrrWWrrr', 'rrWWWrrWWW', 'rrrrrrrrrr', 'gggggggggg', 'rWWrrrWWrr'],
    'r',
    (at, top) => {
      times(12, i => r(at - 24 + i * 6, top + 2, 3, 1, PAPER))
      times(12, i => r(at - 21 + i * 6, top + 3, 3, 1, PAPER))
      r(at - 24, top + 5, 72, 2, GREEN)
      times(12, i => r(at - 23 + i * 6, top + 8, 2, 1, PAPER))
    },
    sleeve('r', 'g'),
  ),
  football: clothes(
    'Blue shirt',
    ['uuWxxxxWuu', 'uuuuuuuuuu', 'uuWuWWWuuu', 'uuWuWuWuuu', 'uuWuWuWuuu', 'uuWuWWWuuu', 'uuuuuuuuuu'],
    'u',
    (at, top) => {
      r(at + 7, top, 10, 1, PAPER)
      r(at + 9, top, 6, 1, ink('x'))
      TEN(at + 9, top + 2)
    },
    sleeve('u', 'w'),
  ),
  pyjamas: clothes(
    'Pyjamas',
    ['bWbWxxWbWb', 'bWbbuubbWb', 'bWbbbbbbWb', 'bWbbuubbWb', 'bWbbbbbbWb', 'bWbbuubbWb'],
    'b',
    (at, top) => {
      times(24, i => put(at - 24 + i * 3, top, 1, 20, ink('p')))
      vee(at, top, 6, 2, 'x', 'w')
      r(at + 11, top + 3, 2, 1, PAPER)
      r(at + 11, top + 5, 2, 1, PAPER)
    },
    sleeve('b', 'w'),
  ),
  fleece: {
    name: 'Snow jumper',
    icon: small(['.www..www.', 'wwwwwwwwww', 'wwlwwwwlww', 'wwwwlwwwww', 'wwwwwwwlww', 'wwwwwwwwww', '.www..www.']),
    body: (x, y, h) =>
      around(x, y, h, 3, hem => {
        const tall = hem - y - 10
        const puffs = [
          [-2, 0, 28, tall - 2],
          [-3, 2, 30, tall - 5],
          [0, 2, 6, tall - 2],
          [9, 2, 6, tall - 2],
          [18, 2, 6, tall - 2],
        ] as const
        puffs.forEach(([left, top, w, high]) => edge(x + left, y + 10 + top, w, high))
        puffs.forEach(([left, top, w, high]) => put(x + left, y + 10 + top, w, high, PAPER))
        ;[[3, 2], [15, 1], [9, 4], [20, 4]].forEach(([left = 0, top = 0]) => r(x + left + paint.turned, y + 10 + top, 3, 1, LINE))
      }),
  },
}

// ---- Accessories ----

/**
 * `over` goes in front of his hat as well. `floor` is the top of what it can stand on: his arm, or his laptop. `mouth` is how
 * far under the top of his head his mouth is with it, if that isn't up above it, and `isOnMouth` for what is right where it is.
 * `isTied` is something around his neck.
 */
type Accessory = {
  name: string
  body?: (x: number, y: number, h: number) => void
  face?: (left: number, y: number, gap: number) => void
  over?: (x: number, y: number, floor: number) => void
  icon: Picture
  view?: View
  mouth?: number
  isOnMouth?: boolean
  isSealed?: boolean
  isTied?: boolean
}
/** Around his neck, just above where his clothes begin. */
const NECK = { view: [0, 24, 9], isTied: true } as const
/** What hangs down his front goes round one side of him as he turns. */
const onFront = (x: number, draw: (x: number) => void): void => {
  if (isBack()) return
  if (paint.turned === 0) draw(x)
  else within(x, -100, x + 24, 100, () => draw(x + paint.turned))
}

/** The middle of his face. */
const nose = (left: number, gap: number): number => Math.round(left) + gap / 2 + 1

const NOSE = picture('.rr.', 'rrrr', 'rrrr', '.rr.')
const BOW_TIE = picture('uuu......uuu', 'uuuuunnuuuuu', 'uuuuunnuuuuu', 'uuuuunnuuuuu', 'uuu......uuu')
const KNOT = picture('....rrrr....', '...rrRRrr...', '..rrrRRrrr..', '.rrrr..rrrr.', '.rrr....rrr.', '..r......r..')
/** The same on either side of him, spelled out as it is on the left, `across` wide and from `up` rows under the top of his head. */
const pair = (across: number, up: number, ...rows: readonly string[]): ((x: number, y: number) => void) => {
  const [left, right] = [picture(...rows), picture(...rows.map(row => [...row].reverse().join('')))]

  return (x, y) => {
    left(x - across, y + up)
    right(x + 24, y + up)
  }
}

export const ACCESSORIES: Record<string, Accessory> = {
  shades: {
    name: 'Sunglasses',
    icon: small(['kkkkkkkkkk', 'kKkk..kKkk', 'kkkk..kkkk', '.kk....kk.']),
    face: (left, y, gap) => {
      r(left - 4, y - 1, gap + 10, 1, ink('k'))
      ;[left, left + gap].forEach(x => {
        r(x - 3, y - 1, 8, 5, ink('k'))
        r(x - 2, y + 4, 6, 1, ink('k'))
        r(x - 2, y, 1, 2, ink('K'))
      })
    },
  },
  redNose: {
    name: 'Red nose',
    icon: small(['.rrrr.', 'rccrrr', 'rcrrrr', 'rrrrrr', 'rrrrrr', '.rrrr.']),
    isOnMouth: true,
    face: (left, y, gap) => {
      NOSE(nose(left, gap) - 2, y + 3)
      put(nose(left, gap) - 1, y + 4, 1, 1, ink('c'))
    },
  },
  scarf: {
    name: 'Scarf',
    icon: small(['rrhhrrhhrr', 'rrhhrrhhrr', 'rrhhrrhhrr', '.....rrr..', '.....hhh..', '.....rrr..', '.....hhh..']),
    ...NECK,
    body: (x, y) => {
      onFront(x, at => times(3, i => r(at + 15, y + 12 + i * 2, 5, 2, i % 2 === 0 ? RED : ink('h'))))
      times(5, i => r(x - 1 + i * 6, y + 9, i === 4 ? 2 : 6, 3, i % 2 === 0 ? RED : ink('h')))
    },
  },
  bowTie: {
    name: 'Bow tie',
    icon: small(['uu......uu', 'uuuunnuuuu', 'uuuunnuuuu', 'uuuunnuuuu', 'uu......uu']),
    ...NECK,
    body: (x, y) => onFront(x, at => BOW_TIE(at + 6, y + 9)),
  },
  bandana: {
    name: 'Bandana',
    icon: small(['rrrrrrrrrr', 'rrrrrrrrrr', '...rRRr...', '..rrRRrr..', '.rrr..rrr.', '.rr....rr.']),
    ...NECK,
    body: (x, y) => {
      r(x, y + 9, 24, 2, RED)
      onFront(x, at => KNOT(at + 6, y + 10))
    },
  },
}

// ---- One thing on another ----

const [DARK_RED, DARK_BLUE] = ['#7a1a26', '#26344f'] as const
/** What melts into which clothes, and under which hats, and the color of the thin line around it then. */
const LINED: Readonly<Record<string, readonly (readonly [color: string, on: readonly string[], under?: readonly string[]])[]>> = {
  bandana: [[DARK_RED, ['christmas']]],
  scarf: [[DARK_RED, ['christmas']]],
  bowTie: [[DARK_BLUE, ['football']]],
}
/** The color of the line around an accessory, if it needs one with these clothes and this hat. */
export const lineAround = (accessory = '', clothes = '', hat = ''): string | undefined =>
  (Object.hasOwn(LINED, accessory) ? LINED[accessory] : undefined)?.find(([, on, under = []]) => on.includes(clothes) || under.includes(hat))?.[0]
/** Draws something with a thin line around it, or without. */
export const lined = (draw: () => void, color: string | undefined): void => {
  if (color === undefined) return draw()
  const pieces = drawnBy(draw)
  const by = thin()
  pieces.forEach(([x, y, w, h]) => put(x - by, y - by, w + by * 2, h + by * 2, color))
  pieces.forEach(([x, y, w, h, its]) => put(x, y, w, h, its))
}
