import { coat, drawnBy, edge, GOLD, GREEN, INK, isBack, LINE, paint, PAPER, put, r, RED, thin, times, within } from './pixels'
import type { Part, View } from './pixels'

/**
 * Costumes for him to pick from, in the three slots of his wardrobe. Everything is made of a few flat colors and is told by
 * its outline, since one of his pixels is hardly more than one on the screen. A pup wears the same, drawn half as big.
 */

/** The blue of his nightcap, which goes with his pyjamas. */
export const NIGHTCAP = '#6f8fe0'
/** Every color there is, by the letter it has in a picture, but for `x`: there the coat of whoever wears it shows through. */
const INKS: Readonly<Record<string, string>> = {
  r: RED,
  o: GOLD,
  O: '#d9982b',
  Y: '#f9d74c',
  B: '#f2b705',
  h: '#efd291',
  t: '#cfa468',
  T: '#8f5d3b',
  g: GREEN,
  s: '#3f7fd0',
  j: '#b7e0ec',
  J: '#8fd0e6',
  q: '#3fa9c4',
  Q: '#2f8ea8',
  b: NIGHTCAP,
  u: '#3f70b8',
  U: '#5b8be0',
  a: '#8fa8ea',
  A: '#dfe7fb',
  v: '#7a4fc0',
  V: '#5b379a',
  c: '#ee8fb4',
  k: '#4d5162',
  K: '#8b91a6',
  i: INK,
  w: PAPER,
  W: PAPER,
  l: LINE,
}
const ink = (letter: string): string => (letter === 'x' ? coat().fur : (INKS[letter] ?? INK))

type Picture = (x: number, y: number) => void
type Piece = { x: number; y: number; w: number; h: number; letter: string }
/** The runs of one letter in each row, a letter for each of his pixels and `.` for none. The same run in one row after another is one piece. */
const piecesIn = (rows: readonly string[]): Piece[] => {
  const pieces: Piece[] = []
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/([^.])\1*/g)) {
      const [{ length: w }, letter = 'i'] = run
      const above = pieces.find(one => one.x === run.index && one.w === w && one.letter === letter && one.y + one.h === y)
      if (above === undefined) pieces.push({ x: run.index, y, w, h: 1, letter })
      else above.h += 1
    }
  })

  return pieces
}
/** A little picture spelled out in rows. Whatever is white (`w`) gets its thin edge first, which the rest then covers. */
export const picture = (...rows: readonly string[]): Picture => {
  const pieces = piecesIn(rows)

  return (left, top) => {
    const x = Math.round(left)
    const y = Math.round(top)
    pieces.forEach(one => one.letter === 'w' && edge(x + one.x, y + one.y, one.w, one.h))
    pieces.forEach(one => put(x + one.x, y + one.y, one.w, one.h, ink(one.letter)))
  }
}
/**
 * A picture with a thin line of one color around all of it, or it is lost on a coat as light as it is. The line is the
 * shape of the whole picture a little larger, laid first in as few pieces as that takes. Drawn coarsely nothing is that thin.
 */
export const outlined = (line: string, ...rows: readonly string[]): Picture => {
  const draw = picture(...rows)
  const shape = piecesIn(rows.map(row => row.replace(/[^.]/g, '#')))

  return (left, top) => {
    const [x, y, by] = [Math.round(left), Math.round(top), thin()]
    if (!paint.isCoarse) shape.forEach(one => put(x + one.x - by, y + one.y - by, one.w + by * 2, one.h + by * 2, line))
    draw(x, y)
  }
}
/** A picture for his wardrobe, at most 10 by 7 and in the middle of that. */
const small = (rows: readonly string[]): Picture => {
  const draw = picture(...rows)

  return (x, y) => draw(x + Math.floor((10 - (rows[0]?.length ?? 0)) / 2), y + Math.floor((7 - rows.length) / 2))
}

// ---- Hats ----

/** `view` is what it leaves of his face for his eyes to go about in, as in `pixels.ts`, and `isSealed` if nothing gets out of it. */
type Hat = { name: string; draw: (x: number, y: number) => void; icon: Picture; view?: View; isSealed?: boolean }
/**
 * A hat with a `line` around it, `left` pixels in from his side. Its last `low` rows are on his forehead or down his sides,
 * and the rest of it is over his head.
 */
const hat = (name: string, left: number, low: number, line: string, rows: readonly string[], icon: readonly string[]): Hat => {
  const draw = outlined(line, ...rows)

  // Under a band that comes down his forehead his eyes stay below it and its line, wherever he looks.
  return { name, icon: small(icon), ...(low > 1 && { view: [0, 24, Infinity, low + 1] as const }), draw: (x, y) => draw(x + left, y + low - rows.length) }
}

/** The line around the white of his nightcap. */
const NIGHTCAP_LINE = '#3f5796'
/**
 * His nightcap, on a head whose top left is there: the one he puts on by himself, out of usage, and the one in his wardrobe.
 * It lies over to one side, where its end hangs down beside his ear with the bobble on it. Its rim and its bobble are white,
 * and would be lost on a coat as light as his: each has a thin line along its own edge, inside it, so the cap is no larger.
 */
export const nightcapOn = (x: number, y: number): void => {
  if (paint.isCoarse) {
    // Its white rim comes right down to his eyes, so that no character of it has more than two colors.
    r(x + 2, y - 10, 12, 2, NIGHTCAP)
    r(x, y - 8, 18, 2, NIGHTCAP)
    r(x - 2, y - 6, 24, 4, NIGHTCAP)
    r(x - 4, y - 6, 4, 8, NIGHTCAP)
    r(x - 6, y + 2, 4, 4, PAPER)
    return r(x - 2, y - 2, 28, 6, PAPER)
  }
  const [left, top, by] = [Math.round(x), Math.round(y), thin()]
  ;[[3, -6, 9, 1], [1, -5, 14, 1], [-2, -4, 22, 2]].forEach(([q = 0, down = 0, w = 0, h = 0]) => put(left + q, top + down, w, h, NIGHTCAP))
  put(left - 1, top - 2, 26, 3, PAPER)
  // Under the rim, down its right end, and along the top of that where the cap doesn't cover it.
  put(left - 1, top + 1 - by, 26, by, NIGHTCAP_LINE)
  put(left + 25 - by, top - 2, by, 3, NIGHTCAP_LINE)
  put(left + 20, top - 2, 5, by, NIGHTCAP_LINE)
  put(left - 3, top - 3, 3, 4, NIGHTCAP)
  put(left - 3, top + 1, 4, 3, NIGHTCAP_LINE)
  put(left - 3 + by, top + 1, 4 - by * 2, 3 - by, PAPER)
}

export const HATS: Record<string, Hat> = {
  straw: hat(
    'Sun hat',
    -2,
    0,
    '#a87b3f',
    [
      '.........hhhhhhhhhh.........',
      '........hhhhhhhhhhhh........',
      '.......hhhhhhhhhhhhhh.......',
      '.......rrrrrrrrrrrrrr.......',
      '.......rrrrrrrrrrrrrr.......',
      'hhhhhhhhhhhhhhhhhhhhhhhhhhhh',
      '.tttttttttttttttttttttttttt.',
    ],
    ['...hhhh...', '..hhhhhh..', '..rrrrrr..', 'hhhhhhhhhh', '.tttttttt.'],
  ),
  antlers: hat(
    'Reindeer antlers',
    1,
    -1,
    '#5f3f26',
    ['.TT...TT......TT...TT.', '.TT...TT......TT...TT.', '.TT..TTT......TTT..TT.', '.TTTTTT........TTTTTT.', '..TTTT..........TTTT..', '....TT..........TT....', '....TTT........TTT....'],
    ['T..T..T..T', 'TT.T..T.TT', '.TTT..TTT.', '..TT..TT..', '..T....T..'],
  ),
  beanie: hat(
    'Bobble hat',
    2,
    2,
    '#2a7488',
    [
      '.........qq.........',
      '........qqqq........',
      '........qqqq........',
      '.........qq.........',
      '.....JJJJJJJJJJ.....',
      '...JJJJJJJJJJJJJJ...',
      '..WWWWWWWWWWWWWWWW..',
      '..JJJJJJJJJJJJJJJJ..',
      '..WWWWWWWWWWWWWWWW..',
      'qqqqqqqqqqqqqqqqqqqq',
      'qqqqqqqqqqqqqqqqqqqq',
    ],
    ['....qq....', '....qq....', '..JJJJJJ..', '.wwwwwwww.', '.JJJJJJJJ.', 'qqqqqqqqqq'],
  ),
  party: hat(
    'Party hat',
    7,
    0,
    '#a83f73',
    ['....oo....', '....oo....', '....cc....', '...cccc...', '...oooo...', '..cccccc..', '..cccccc..', '.oooooooo.', '.cccccccc.', 'cccccccccc'],
    ['....oo....', '....cc....', '...cccc...', '...oooo...', '..cccccc..', '..oooooo..', '.cccccccc.'],
  ),
  umbrella: hat(
    'Umbrella hat',
    -2,
    1,
    '#2b4f86',
    [
      '..........sWWssWWs..........',
      '.......sssWWWssWWWsss.......',
      '.....ssssWWWWssWWWWssss.....',
      '...sssssWWWWssssWWWWsssss...',
      '..ssssssWWWWssssWWWWssssss..',
      '..ss..ss.WW.ssss.WW.ss..ss..',
      '.............kk.............',
      '.............kk.............',
      '..........kkkkkkkk..........',
    ],
    ['...swws...', '.sswwwwss.', 'sswwsswwss', 'sswwsswwss', '....kk....', '....kk....'],
  ),
  nightcap: { name: 'Nightcap', icon: small(['..bbbbb...', '.bbbbbbbb.', 'bbbbbbbbb.', 'bWWWWWWWWW', 'WW........', 'WW........']), draw: nightcapOn },
}

// ---- Clothes ----

/**
 * `body` draws them on him from `neck` under the top of his head down to `h` under it, `arm` a piece of the same cloth
 * around a paw, far larger than his leg, which takes its sleeve from that, and `boot` is the color of what is on his paws
 * with them. `view` is there if his eyes have more room above them, or less, than above a collar.
 */
type Clothes = { name: string; body: (x: number, y: number, h: number, neck: number) => void; arm?: (x: number, y: number, isRight: boolean) => void; boot?: string; icon: Picture; view?: View }
/** No leg of his reaches further than this from its paw. Every pattern begins anew that often, so a sleeve has it as his body does. */
const REACH = 24
/**
 * Clothes in one color. `weave` draws the pattern that is all over them, on that much cloth from its top left, and `front`
 * what is only on his front: it gets where his left side is, which goes round with him as he turns, and the top of them.
 */
const clothes = (
  name: string,
  icon: readonly string[],
  letter: string,
  { weave, front, boot }: { weave?: (x: number, y: number, w: number, h: number) => void; front?: (at: number, top: number) => void; boot?: string } = {},
): Clothes => ({
  name,
  icon: small(icon),
  ...(boot !== undefined && { boot: ink(boot) }),
  body: (x, y, h, neck) =>
    within(x, y + neck, x + 24, y + h, () => {
      r(x, y + neck, 24, h - neck, ink(letter))
      weave?.(x + paint.turned - 24, y + neck, 72, h - neck)
      front?.(x + paint.turned, y + neck)
    }),
  arm: (x, y) => {
    r(x - REACH, y - REACH, REACH * 2, REACH * 2, ink(letter))
    weave?.(x - REACH, y - REACH, REACH * 2, REACH * 2)
  },
})

export const CLOTHES: Record<string, Clothes> = {
  raincoat: clothes('Raincoat', ['YYYYOYYYYY', 'YYYYOYWYYY', 'YYYYOYYYYY', 'YYYYOYWYYY', 'YYYYOYYYYY', 'BBB....BBB'], 'Y', {
    // Buttoned down the middle, under his tag.
    front: (at, top) => {
      put(at + 11.5, top, 1, 20, ink('O'))
      ;[1, 4].forEach(down => put(at + 13.5, top + down, 1.5, 1, PAPER))
    },
    boot: 'B',
  }),
  breton: clothes('Striped tee', ['rrrrrrrrrr', 'wwwwwwwwww', 'rrrrrrrrrr', 'wwwwwwwwww', 'rrrrrrrrrr', 'wwwwwwwwww', 'rrrrrrrrrr'], 'W', {
    // It begins and ends with a stripe: its white would be lost on a coat as light as his.
    weave: (x, y, w, h) => {
      times(Math.ceil(h / 2), i => r(x, y + i * 2, w, 1, RED))
      r(x, y + h - 1, w, 1, RED)
    },
  }),
  christmas: clothes('Christmas jumper', ['rrrrrrrrrr', 'WWrrWWrrWW', 'rrWWrrWWrr', 'rrrrrrrrrr', 'gggggggggg', 'rrrrrrrrrr'], 'r', {
    weave: (x, y, w, h) => {
      // A zigzag of white, and a green line under it. On a mini its stitches are twice as long, or they are too many and too
      // small. Drawn coarsely there are none: a character has two colors, and theirs would be white for all of his front.
      const long = paint.fit === undefined ? 2 : 4
      times(Math.ceil(h / 8), j => {
        if (!paint.isCoarse) {
          times(Math.ceil(w / long / 2), i => {
            r(x + i * long * 2, y + j * 8 + 1, long, 1, PAPER)
            r(x + i * long * 2 + long, y + j * 8 + 2, long, 1, PAPER)
          })
        }
        r(x, y + j * 8 + 4, w, 1, GREEN)
      })
    },
  }),
  football: clothes('Blue shirt', ['UUUUUUUUUU', 'uuuuuuuuuu', 'uuuuuuuuuu', 'uuuuuuuuuu', 'uuuuuuuuuu', 'uuuuuuuuuu'], 'u', {
    // A lighter line across his shoulders, all the way round.
    front: (at, top) => r(at - 24, top, 72, 1, ink('U')),
  }),
  pyjamas: clothes('Pyjamas', ['aAaaAaaAaa', 'aAaaAaaAaa', 'aAaaAaaAaa', 'aAaaAaaAaa', 'aAaaAaaAaa', 'aAaaAaaAaa'], 'a', {
    weave: (x, y, w, h) => times(Math.ceil(w / 3), i => r(x + 1 + i * 3, y, 1, h, ink('A'))),
  }),
  fleece: clothes('Snow jumper', ['jjjjjjjjjj', 'jWjjjjWjjj', 'jjjjjjjjjj', 'jjjjWjjjjW', 'jjjjjjjjjj', 'jWjjjjWjjj'], 'j', {
    // Snowflakes, a few and far between. On a mini each would be half a pixel of white on pale blue, which nobody can make out.
    weave: (x, y, w, h) => {
      if (paint.fit !== undefined) return
      times(Math.ceil(h / 4), j =>
        times(Math.ceil(w / 6), i => {
          r(x + i * 6 + 1, y + j * 4 + 1, 1, 1, PAPER)
          r(x + i * 6 + 4, y + j * 4 + 3, 1, 1, PAPER)
        }))
    },
  }),
}

// ---- Accessories ----

/**
 * `mouth` is how far under the top of his head his mouth is with it, if that isn't up above it, and `isOnMouth` for what is
 * right where it is. `isTied` is something around his neck.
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
/** Around his neck, over his collar, which is that far under the top of his head. */
const NECK = { view: [0, 24, 9], isTied: true } as const
const COLLAR = 11
/** What is tied round a pup's neck has the color of its collar, which is that of its bar, with white on it. On him it has colors of its own. */
const tied = (own: string, marks: string): readonly [string, string] => (paint.bar === undefined ? [ink(own), ink(marks)] : [paint.bar, PAPER])
/** What hangs down his front goes round one side of him as he turns. */
const onFront = (x: number, draw: (x: number) => void): void => {
  if (isBack()) return
  if (paint.turned === 0) draw(x)
  else within(x, -100, x + 24, 100, () => draw(x + paint.turned))
}

/** The middle of his face. */
const nose = (left: number, gap: number): number => Math.round(left) + gap / 2 + 1

const NOSE = picture('.rr.', 'rrrr', 'rrrr', '.rr.')

export const ACCESSORIES: Record<string, Accessory> = {
  shades: {
    name: 'Sunglasses',
    icon: small(['kkkkkkkkkk', 'kKik..kKik', 'kiik..kiik', '.kk....kk.']),
    face: (left, y, gap) => {
      r(left - 4, y - 1, gap + 10, 1, ink('k'))
      ;[left, left + gap].forEach(x => {
        r(x - 3, y - 1, 8, 5, ink('k'))
        r(x - 2, y + 4, 6, 1, ink('k'))
        // Its glass is as dark as his eyes, which are behind it: shut or open, nothing of them shows through.
        r(x - 2, y, 6, 4, INK)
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
    icon: small(['qQqqQqqQqq', 'qQqqQqqQqq', 'qQqqQqqQqq', '..qqqq....', '..qqqq....', '..WWWW....', '..qqqq....']),
    ...NECK,
    body: (x, y) => {
      const [color, marks] = tied('q', 'Q')
      // A little thicker than his collar, with one end of it hanging down his front.
      put(x - 0.5, y + COLLAR - 0.5, 25, 3, color)
      ;[3, 9, 15, 21].forEach(q => put(x + q, y + COLLAR - 0.5, 1, 3, marks))
      onFront(x, at => {
        r(at + 7, y + COLLAR + 2, 4, 5, color)
        r(at + 7, y + COLLAR + 5, 4, 1, PAPER)
      })
    },
  },
  bowTie: {
    name: 'Bow tie',
    icon: small(['vvv....vvv', 'vvvvVVvvvv', 'vvvvVVvvvv', 'vvv....vvv']),
    ...NECK,
    body: (x, y) =>
      onFront(x, at => {
        const [color, knot] = tied('v', 'V')
        ;[7, 13].forEach(q => r(at + q, y + COLLAR, 4, 4, color))
        put(at + 10.5, y + COLLAR + 1, 3, 2, knot)
      }),
  },
  bandana: {
    name: 'Bandana',
    icon: small(['rrrrrrrrrr', 'rrrrrrrrrr', '.rrWrrWrr.', '..rrrrrr..', '...rWrr...', '....rr....']),
    ...NECK,
    body: (x, y) => {
      const [color] = tied('r', 'W')
      r(x, y + COLLAR, 24, 2, color)
      // Its corner hangs down his front, with a few dots on it.
      onFront(x, at => {
        times(4, i => r(at + 4 + i * 2, y + COLLAR + 2 + i, 16 - i * 4, 1, color))
        ;[[8, 2], [14, 2], [11, 4]].forEach(([q = 0, down = 0]) => r(at + q, y + COLLAR + down, 1, 1, PAPER))
      })
    },
  },
}

// ---- One thing on another ----

const DARK_RED = '#7a1a26'
/** What melts into which clothes, and under which hats, and the color of the thin line around it then. */
const LINED: Readonly<Record<string, readonly (readonly [color: string, on: readonly string[], under?: readonly string[]])[]>> = {
  bandana: [[DARK_RED, ['christmas', 'breton']]],
}
/** The color of the line around an accessory, if it needs one with these clothes and this hat. */
export const lineAround = (accessory = '', clothes = '', hat = ''): string | undefined =>
  (Object.hasOwn(LINED, accessory) ? LINED[accessory] : undefined)?.find(([, on, under = []]) => on.includes(clothes) || under.includes(hat))?.[0]
/** Draws something with a thin line around it, or without. The line is each piece a little larger, laid first, but for a piece that is all on another. */
export const lined = (draw: () => void, color: string | undefined): void => {
  if (color === undefined) return draw()
  const pieces = drawnBy(draw)
  const by = thin()
  const isOn = ([x, y, w, h]: Part, [left, top, wide, high]: Part): boolean => x >= left && y >= top && x + w <= left + wide && y + h <= top + high
  pieces.filter(one => !pieces.some(other => other !== one && isOn(one, other))).forEach(([x, y, w, h]) => put(x - by, y - by, w + by * 2, h + by * 2, color))
  pieces.forEach(([x, y, w, h, its]) => put(x, y, w, h, its))
}
