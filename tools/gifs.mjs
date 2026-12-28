// gifs.mjs <out.json> [name,name]: plays him as the app does, event by event and frame by frame, and writes down what is drawn. gifs.py makes the
// GIFs of the readme from that. Both at once: bash tools/gifs.sh. It needs Node 22.18 or later.
import { register } from 'node:module'; import { writeFileSync } from 'node:fs'
register(new URL('./hook.mjs', import.meta.url))
const [,, out, only] = process.argv
const u = f => import(new URL('../hooks/' + f, import.meta.url))
const s = await u('scenes.ts'), m = await u('motion.ts'), c = await u('clicks.ts'), cells = await u('cells.ts'), { ACCENT, paint } = await u('pixels.ts')
const { deliver } = await u('post.ts'), { IDLES } = await u('idles.ts'), { ARRIVALS } = await u('arrivals.ts'), { SILLIES } = await u('thoughts.ts'), { CREWS } = await u('crews.ts')

const FPS = 30, TENTH = 3, EDGE = 4
const HOUR = 3600e3, TWO = new Date(2026, 0, 5, 14, 0).getTime()
/** He only passes the time where that is what is to be seen. */
const NO_IDLES = { 'idle/*': false }
const films = []
const wants = name => only === undefined || only.split(',').includes(name)
/** The same every time it is run: who blinks when, and what he picks. */
const seed = n => { Math.random = () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const place = (list, id) => { const at = list.findIndex(one => one.id === id); if (at < 0) throw new Error('No ' + id); return at }
const SEAT = { laptop: 0, giant: 1, big: 2, small: 3, behind: 4 }

/**
 * Plays him. `start` is what he is doing at first, and `then` is a list of [tenths of a second, what changes, how he is put out]: each is told
 * to him as the app does. `lasts` and `skip` are in tenths of a second too: what is skipped is played but not shown.
 */
const play = ({ start = {}, then = [], lasts, skip = 0, room = 0, everyone, arrives, every = 1, chosen = {}, random = 7, style, status, rate = 100, before }) => {
  seed(random)
  let doing = { act: 'idle', task: null, computer: 0, helpers: [], born: 0, ...start }
  let now = TWO
  const live = m.begin(doing, everyone, arrives, undefined, { ...NO_IDLES, ...chosen }, now)
  live.isTwelve = false
  before?.(live)
  const left = [...then]
  const draw = () => {
    paint.isCoarse = style !== undefined; paint.isCoarsest = style === 'quarters'
    const helpers = c.typing(live)
    c.greet(live, false)
    return s.frame(live.scene, m.timeOf(live), live.computer, live.shown, { helpers, room, most: live.most, tiny: live.tiny }, m.dropOf(live), m.idleOf(live), live.lids.shut > 0, m.betweenOf(live))
  }
  const frames = []
  let said = status
  for (let i = 0; i < (skip + lasts) * TENTH; i++) {
    while (left.length > 0 && left[0][0] * TENTH <= i) {
      const [, what, extra = {}] = left.shift()
      if (what !== undefined) { doing = { ...doing, ...what }; m.hear(live, doing) }
      if (extra.everyone !== undefined) live.wants = extra.everyone
      if (extra.status !== undefined) said = extra.status
      if (extra.click !== undefined) c.press(live, room, { type: 'down', x: 0, y: 0, fine: { x: extra.click / s.PER_COLUMN, y: 34 / s.PER_ROW }, button: 'left' }, draw)
    }
    now += rate / TENTH
    live.now = now
    if (i % TENTH === 0) m.tick(live, true, room)
    deliver(live, room, false); m.move(live, room, false); c.step(live, false)
    if (i >= skip * TENTH && (i - skip * TENTH) % every === 0) frames.push({ parts: draw(), status: said, at: i - skip * TENTH })
  }
  paint.isCoarse = paint.isCoarsest = false

  return frames
}
/** In a terminal he is made of characters: the same picture, as the small blocks he has there. */
const inBlocks = (parts, room, style) => {
  const dots = []
  cells.cells(parts, room, style).forEach((runs, j) => {
    let col = 0
    for (const run of runs.map(cells.inked)) for (const ch of run.text) {
      const mask = Math.max(0, cells.BLOCKS.indexOf(ch))
      for (let i = 0; i < 8; i++) { const color = (mask >> i) & 1 ? run.color : run.backgroundColor; if (color) dots.push([col * 4 + (i & 1) * 2, j * 8 + (i >> 1) * 2, 2, 2, color]) }
      col++
    }
  })
  return dots
}
const add = (name, what) => {
  if (!wants(name)) return
  const { room = 0, every = 1, frames = play(what), look = 'tile', edge = EDGE, wide = s.WIDTH + room * s.HELPER_WIDTH, labels = [], high = s.HEIGHT, floor = true, scale = 4 } = what
  films.push({ name, look, accent: ACCENT, from: -edge, wide: wide + 2 * edge, high, labels, floor, scale, fps: FPS / every, frames })
}
/** A page of small ones, each with its name under him. `one` draws the one at this place at this time. */
const sheet = (name, names, across, lasts, one, { wide = 72, left = 0, every = 2 } = {}) => {
  if (!wants(name)) return
  const HIGH = s.HEIGHT + 14, frames = []
  for (let i = 0; i < lasts * TENTH; i += every) {
    const parts = names.flatMap((_, n) => {
      const [x0, y0] = [(n % across) * wide, Math.floor(n / across) * HIGH]
      // Nobody reaches into the one next to him.
      return one(n, i / TENTH).flatMap(([x, y, w, h, color]) => {
        const [a, b] = [Math.max(0, x - left), Math.min(wide, x + w - left)]
        return b > a ? [[x0 + a, y0 + y, b - a, h, color]] : []
      })
    })
    frames.push({ parts, at: i })
  }
  add(name, { frames, every, edge: 0, wide: wide * across, high: HIGH * Math.ceil(names.length / across), floor: false, labels: names.map((text, n) => [(n % across) * wide + 36 - left, Math.floor(n / across) * HIGH + s.HEIGHT + 5, text]) })
}

// ---- What he does while Claude works ----

const at = (act, computer, more = {}) => ({ start: { act, task: act, computer }, ...more })
add('thinking', { start: { act: 'ponder' }, lasts: 60, skip: 10 })
add('command', at('command', SEAT.giant, { lasts: 120 }))
add('edit', at('code', SEAT.laptop, { lasts: 112 }))
add('read', at('read', SEAT.small, { lasts: 84 }))
add('web', at('web', SEAT.behind, { lasts: 120 }))
add('reply', at('reply', SEAT.big, { lasts: 120 }))
add('thinking-again', { start: { act: 'think', task: 'code', computer: SEAT.laptop }, lasts: 60, skip: 10 })
add('compact', { start: { act: 'compact' }, lasts: 120, skip: 20 })
add('done', { start: { act: 'reply', task: 'reply', computer: SEAT.laptop }, then: [[20, { act: 'done' }]], lasts: 75 })
add('refused', { start: { act: 'command', task: 'command', computer: SEAT.laptop, refusals: 0 }, then: [[20, { act: 'pause', refusals: 1 }]], lasts: 60 })
add('offline', { start: { act: 'stuck', task: 'command', computer: SEAT.big }, lasts: 120 })
add('background', { start: { act: 'idle', shell: 'running' }, then: [[60, { shell: 'completed' }]], lasts: 100 })

// ---- His pups ----

const team = (n, more = {}) => ({ act: 'team', task: null, computer: SEAT.laptop, helpers: Array.from({ length: n }, (_, i) => i + 1), born: n, ...more })
add('agents', { room: 3, start: { act: 'think', task: 'command', computer: SEAT.laptop }, then: [[10, team(1)], [16, team(2)], [22, team(3)], [80, { helpers: [1, 3] }], [95, { helpers: [3] }], [108, { helpers: [], act: 'done' }]], lasts: 150, every: 2 })
add('failed', { room: 2, start: team(2), then: [[25, { helpers: [1], cut: [{ id: 2, how: 'failed' }] }]], lasts: 80, every: 2 })
add('tiny', { room: 1, start: team(1), then: [[10, { tiny: [{ id: 8, of: 1 }] }], [20, { tiny: [{ id: 8, of: 1 }, { id: 9, of: 1 }] }], [85, { tiny: [{ id: 9, of: 1 }] }], [95, { tiny: [] }]], lasts: 120, every: 2 })
const just = (kind, id) => ({ [kind + '/*']: false, [kind + '/' + id]: true })
add('plane', { room: 3, start: team(3), chosen: just('message', 'plane'), then: [[15, { mail: [{ id: 1, way: 'out', to: 3 }] }]], lasts: 80, every: 2 })
add('call', { room: 1, start: team(1), chosen: just('message', 'call'), then: [[15, { mail: [{ id: 1, way: 'out', to: 1 }] }]], lasts: 80, every: 2 })
add('letter-out', { start: { act: 'command', task: 'command', computer: SEAT.laptop }, chosen: just('letter', 'jelly'), then: [[15, { mail: [{ id: 1, way: 'out' }] }]], lasts: 110 })
add('letter-in', { start: { act: 'think', task: 'reply', computer: SEAT.laptop }, chosen: just('letter', 'walk'), then: [[15, { mail: [{ id: 1, way: 'in' }] }], [75, { act: 'reply' }]], lasts: 130 })

// ---- While nothing goes on ----

const pastime = id => ({ start: {}, chosen: just('idle', id), lasts: IDLES[place(IDLES, id)].lasts + 16, before: live => { live.untilIdle = 6 } })
add('idle', pastime('butterfly'))
add('moonwalk', { ...pastime('moonwalk'), room: 2, every: 2 })
add('trip', { ...pastime('trip'), room: 2, every: 2 })
add('asleep', { start: {}, lasts: 60, skip: 20, before: live => { live.wanted = live.scene = 'sleep' } })
add('click', { start: {}, then: [[8, undefined, { click: 36 }]], lasts: 45 })
// Two hours go by in the time it is shown, and then his clock rings.
const spent = how => ({ act: 'spent', spent: { how, isAtDesk: how === 'slump', from: TWO, until: TWO + 2 * HOUR } })
add('usage', { start: { act: 'think', task: 'command', computer: SEAT.laptop }, then: [[10, spent('slump')], [130, { act: 'idle' }]], lasts: 200, every: 2, rate: 2 * HOUR / 130 })
add('nightcap', { start: {}, then: [[6, spent('nightcap')], [90, { act: 'idle' }]], lasts: 130, every: 2, rate: 2 * HOUR / 90 })

// ---- All of a kind ----

const alone = { helpers: [], room: 0 }
const STAY = ['moonwalk', 'trip'], small = IDLES.map((one, which) => ({ ...one, which })).filter(({ id }) => !STAY.includes(id))
sheet('idles', small.map(({ name }) => name), 5, 100, (n, t) => {
  const { which, lasts } = small[n], round = lasts + 12, into = t % round
  // One that would be cut off at the end waits for the next time round.
  const isOn = into < lasts && Math.floor(t / round) * round + lasts <= 100
  return s.frame('idle', t, 0, undefined, alone, 0, isOn ? { which, t: into, into: 1, free: 0 } : undefined)
})
sheet('arrivals', ARRIVALS.map(({ name }) => name), 3, 45, (n, t) => {
  const arriving = t < 6 ? undefined : { which: n, t: Math.floor((t - 6) * TENTH) }
  return t < 6 ? [] : s.frame('idle', 0, 0, undefined, alone, 0, undefined, false, arriving.t < ARRIVALS[n].lasts ? { arriving } : {})
}, { wide: 84, left: -6 })
sheet('silly', SILLIES.map(({ name }) => name), 3, 110, (n, t) => {
  const { lasts, isAtDesk } = SILLIES[n], into = t - 6, isOn = into >= 0 && into < lasts
  return s.frame(isAtDesk ? 'think' : 'ponder', t, 0, isAtDesk ? { act: 'code', t: 100 } : undefined, alone, 0, undefined, false, { isResting: true, aloft: 1, ...(isOn && { silly: { which: n, t: into, into: 1 } }) })
}, { wide: 108, left: -8 })

// ---- What everyone wears ----

const sets = Object.values(CREWS).map(({ him, minis }) => ({ him, minis }))
add('wardrobe', { room: 5, every: 2, start: { ...team(5), act: 'code', task: 'code' }, everyone: sets.at(-1), then: sets.map((everyone, i) => [i * 30 + 1, undefined, { everyone }]), lasts: 180, skip: 30 })

// ---- A whole answer, in the app and in a terminal ----

const says = status => ({ status })
const answer = [
  [18, { act: 'ponder' }, says('Thinking')],
  [50, { act: 'read', task: 'read', computer: SEAT.big }, says('Reading 3 files')],
  [85, { act: 'code', task: 'code' }, says('Editing')],
  [125, { act: 'team', helpers: [1], born: 1 }, says('1 subagent working')],
  [131, { helpers: [1, 2], born: 2 }, says('2 subagents working')],
  [137, { helpers: [1, 2, 3], born: 3 }, says('3 subagents working')],
  [175, { mail: [{ id: 1, way: 'out', to: 3 }] }],
  [225, { act: 'command', task: 'command', helpers: [1, 3] }, says('Running tests')],
  [236, { helpers: [3] }], [247, { helpers: [] }],
  [265, { act: 'reply', task: 'reply' }, says('Writing')],
  [310, { act: 'done' }, says('')],
]
add('response', { look: 'app', edge: 0, room: 3, every: 2, chosen: just('message', 'plane'), start: { computer: SEAT.big }, then: answer, status: '', lasts: 375 })
if (wants('terminal')) {
  const room = 1, frames = play({ room, every: 2, style: 'blocks', chosen: just('message', 'plane'), start: { computer: SEAT.big }, status: '', lasts: 270, then: [
    [15, { act: 'ponder' }, says('Thinking…')], [45, { act: 'command', task: 'command' }, says('Running…')], [90, { act: 'code', task: 'code' }, says('Editing…')],
    [115, { helpers: [1], born: 1 }], [150, { mail: [{ id: 1, way: 'out', to: 1 }] }], [185, { helpers: [] }], [200, { act: 'reply', task: 'reply' }, says('Writing…')], [235, { act: 'done' }, says('')]] })
  add('terminal', { look: 'terminal', edge: 0, room, every: 2, frames: frames.map(one => ({ ...one, parts: inBlocks(one.parts, room, 'blocks') })), wide: cells.columnsFor(room) * 4 })
}
writeFileSync(out, JSON.stringify(films))
console.log(films.map(({ name, frames }) => `${name} ${frames.length}`).join(', '))
