// rest.mjs <mod> <hook.mjs>: the rules of his shape, seen from the front. Exit 1 and a FAIL line for each one broken.
// 1. Standing at rest nothing of him reaches past his ears: his body box is 24 wide, an ear and its rim hang at most 3.5 over
//    each side, and both sides reach equally far.
// 2. His body goes down to the ground at its full width, with no gap under his belly, and his two front paws are drawn in
//    front of it. Standing, two paws are on the ground. With a paw on the keys of the laptop or the small keyboard, or up in
//    a wave, one is: where the other stood there is his body. Never more than two.
// 3. A pup the same, half the size: at its laptop its body reaches the ground and one paw at most is on it.
// 4. Pondering, at the bar and in every idle, a few times each: wherever his fur meets the ground there is no gap in it, and
//    two paws at most. What stands in front of him may cover it. In the air he has no fur there, and that is fine.
// 5. As each idle begins, pondering and at the bar both paws are on the ground. While one of them waves, holds a mug or a
//    broom, scratches or stretches, one is: the other is the one he uses. Lying flat his ears are on the ground too, in the
//    colour of his paws, so there only the gap counts.
// Read off the bottom line as the picture shows it: the widest stretch of one colour is his belly, and every other stretch
// of one colour that is wide enough is a paw.
import { register } from "node:module"; import { pathToFileURL } from "node:url"
register(pathToFileURL(process.argv[3]))
const u = f => import(pathToFileURL(process.argv[2] + "/hooks/" + f))
const s = await u("scenes.ts"), c = await u("clicks.ts"), m = await u("motion.ts")
const BOX = [24, 48], OVER = 3.5
let bad = 0
const say = (ok, text) => { if (!ok) bad++; console.log(ok ? "ok  " : "FAIL", text) }
for (const [name, scene, t, blink] of [["idle", "idle", 0, false], ["idle blinking", "idle", 7, true], ["done, after the hops", "done", 20, false]]) {
  const parts = s.frame(scene, t, 0, undefined, { helpers: [], room: 0 }, 0, undefined, blink)
  const left = BOX[0] - Math.min(...parts.map(([x]) => x)), right = Math.max(...parts.map(([x, , w]) => x + w)) - BOX[1]
  say(left <= OVER && right <= OVER && left === right, name + ": reaches " + left + " past his left side and " + right + " past his right")
}
/** What stands on the ground from one place to another: how much of that width is bare, and how many paws, `least` wide or more. */
const ground = (parts, from, to, least) => {
  const widths = []
  let colour, width = 0, bare = 0
  const close = () => { if (colour !== undefined && width >= least) widths.push(width); width = 0 }
  for (let x = from; x < to; x += 0.25) {
    let top
    for (let i = parts.length - 1; i >= 0 && top === undefined; i--) {
      const [px, py, w, h, ink] = parts[i]
      if (x + 0.125 >= px && x + 0.125 < px + w && 47.25 >= py && 47.25 < py + h) top = ink
    }
    if (top !== colour) { close(); colour = top }
    if (top === undefined) bare += 0.25
    else width += 0.25
  }
  close()
  return { bare, paws: Math.max(0, widths.length - 1) }
}
const told = ({ bare, paws }) => paws + " paws on the ground, " + bare + " of his width bare"
const standing = ground(s.frame("idle", 0, 0), 24, 48, 2)
say(standing.bare === 0 && standing.paws === 2, "standing: " + told(standing) + "; 2 and 0 wanted")
for (const [name, scene, computer, from] of [["laptop", "command", 0, 24], ["small keyboard", "reply", 3, 22]]) for (const t of [44, 45]) {
  const n = ground(s.frame(scene, t, computer), from, from + 24, 2)
  say(n.bare === 0 && n.paws === 1, "a paw on the " + name + " at " + t + ": " + told(n) + "; 1 and 0 wanted")
}
// A click while he stands: as his paw comes up to wave, it is gone from the ground and his body shows there.
const live = m.begin({ act: "idle", task: "reply", computer: 1, helpers: [], born: 9 })
Object.assign(live.lids, { shut: 0, next: 1e9 }); live.untilIdle = 1e9
const now = () => { c.greet(live, false); return s.frame(live.scene, m.timeOf(live), live.computer, live.shown, { helpers: [], room: 0 }, m.dropOf(live), m.idleOf(live), false, m.betweenOf(live)) }
c.press(live, 0, { type: "down", x: 6, y: 2, fine: { x: 36 / s.PER_COLUMN, y: 34 / s.PER_ROW }, button: "left" }, now)
let least = { bare: 0, paws: 9 }, most = 0
for (let i = 0; i < 200 && c.isGreeting(live); i++) { m.move(live, 0, false); c.step(live, false); const n = ground(now(), 24, 48, 2); most = Math.max(most, n.bare); if (n.paws < least.paws) least = n }
say(least.paws === 1 && most === 0, "waving at a click, paw up: " + told({ bare: most, paws: least.paws }) + "; 1 and 0 wanted")
// One pup beside him, at its laptop: its body is 12 wide from 3 across.
let pup = { bare: 0, paws: 0 }
for (const t of [63, 64, 65, 66]) { const n = ground(s.frame("team", t, 0, undefined, { helpers: [{ id: 0, age: t, place: 0, look: 2 }], room: 1 }), 3, 15, 1); pup = { bare: Math.max(pup.bare, n.bare), paws: Math.max(pup.paws, n.paws) } }
say(pup.bare === 0 && pup.paws <= 1, "a pup at its laptop: " + told(pup) + "; 1 at most and 0 wanted")
/** The fur on one line across the picture: how wide the gaps in it are, and how many paws. Only what lies bare counts as a gap. */
const inkAt = (parts, x, y) => { for (let i = parts.length - 1; i >= 0; i--) { const [px, py, w, h, ink] = parts[i]; if (x >= px && x < px + w && y >= py && y < py + h) return ink } }
const still = s.frame("idle", 0, 0), PAW = inkAt(still, 27.125, 47.25), FUR = new Set([PAW, inkAt(still, 36.125, 47.25)])
const line = (parts, y, from = -40, to = s.WIDTH) => {
  const inks = []
  for (let x = from + 0.125; x < to; x += 0.25) inks.push(inkAt(parts, x, y))
  const first = inks.findIndex(ink => FUR.has(ink)), last = inks.findLastIndex(ink => FUR.has(ink))
  let bare = 0, paws = 0, run = 0
  for (let i = first; first >= 0 && i <= last + 1; i++) {
    if (i <= last && inks[i] === undefined) bare += 0.25
    if (inks[i] === PAW) run += 0.25
    else { if (run >= 2) paws++; run = 0 }
  }
  return { bare, paws }
}
const { IDLES } = await u("idles.ts")
const none = { helpers: [], room: 0 }
const poses = [
  ["ponder", [0, 12, 30].map(t => [s.frame("ponder", t, 0, undefined, none, 0), 47.25])],
  // The bar's guests sit beside him: only the width he has himself.
  ["at the bar", [30, 60, 90].map(t => [s.frame("bar", t, 0, undefined, none, 0), 46.5, 24, 48])],
  ...IDLES.map(({ id, lasts }, which) => ["idle " + id, Array.from({ length: Math.ceil(lasts / 4) }, (_, i) => [s.frame("idle", i * 4, 0, undefined, none, 0, { which, t: i * 4, into: 1, free: 0 }), 47.25])]),
]
const wrong = poses.flatMap(([name, shots]) => {
  const all = shots.map(shot => line(...shot)), bare = Math.max(...all.map(n => n.bare))
  const paws = Math.max(...all.filter((_, i) => name !== "idle trip" || i * 4 < 32 || i * 4 > 45).map(n => n.paws))
  return bare > 0 || paws > 2 ? [name + " (" + bare + " bare, " + paws + " paws)"] : []
})
say(wrong.length === 0, poses.length + " poses with no gap under him and two paws at most" + (wrong.length ? "; not: " + wrong.join(", ") : ""))
const idleAt = (id, t) => line(s.frame("idle", t, 0, undefined, none, 0, { which: IDLES.findIndex(one => one.id === id), t, into: 1, free: 0 }), 47.25).paws
const down = [["ponder", line(s.frame("ponder", 12, 0, undefined, none, 0), 47.25).paws], ["at the bar", line(s.frame("bar", 60, 0, undefined, none, 0), 46.5, 24, 48).paws], ...IDLES.map(({ id }) => ["idle " + id, idleAt(id, 0)])].filter(([, n]) => n !== 2)
say(down.length === 0, "both paws on the ground pondering, at the bar and as each idle begins" + (down.length ? "; not: " + down.map(([name, n]) => name + " (" + n + ")").join(", ") : ""))
const up = [["wave", 12], ["coffee", 40], ["scratch", 16], ["sweep", 40], ["stretch", 16]].map(([id, t]) => [id, idleAt(id, t)]).filter(([, n]) => n > 1)
say(up.length === 0, "one paw on the ground at most while the other is in use" + (up.length ? "; not: " + up.map(([name, n]) => name + " (" + n + ")").join(", ") : ""))
process.exit(bad ? 1 : 0)
