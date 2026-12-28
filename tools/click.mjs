// click.mjs <mod> <hook.mjs> [original]: clicks him (standing, asleep, in every idle) and each of five pups under plain node.
// Each must answer, smile on its own face, wave its right paw where that can be seen, and be done in good time. Exit 1 and a line per failure otherwise.
// First every coat in COATS of pixels.ts gets colours of its own, so nobody can be found by a colour. Without five coats it fails,
// unless the word original is given, for the mod as it was before it had any.
import { register } from "node:module"; import { pathToFileURL } from "node:url"
register(pathToFileURL(process.argv[3]))
const mod = process.argv[2]
const u = f => import(pathToFileURL(mod + "/hooks/" + f))
const c = await u("clicks.ts"), m = await u("motion.ts"), s = await u("scenes.ts"), { IDLES } = await u("idles.ts")
const INK = "#1f1e1d", MOST = 600
const { COATS = [] } = await u("pixels.ts")
COATS.forEach((coat, i) => Object.keys(coat).filter(key => /^#[0-9a-f]{6}$/i.test(coat[key])).forEach((key, j) => (coat[key] = "#" + ((i + 2) * 0x111111 + j * 3).toString(16).padStart(6, "0"))))
console.log("coats recoloured:", COATS.length)
const doing = (act, helpers = []) => ({ act, task: "reply", computer: 1, helpers, born: 9 })
/** Plays `live` on, clicks at x and y, and says whether someone answered, whether ink the size of a smile came up inside the box, and when it was over. */
const run = (live, room, x, y, box, dot, warm = 90, arm = [0, 0, 0, 0]) => {
  let frames = 0
  const now = () => { c.greet(live, false); return s.frame(live.scene, m.timeOf(live), live.computer, live.shown, { helpers: c.typing(live), room }, m.dropOf(live), m.idleOf(live), live.lids.shut > 0, m.betweenOf(live)) }
  const skip = () => { frames = (frames + 1) % m.FRAMES_PER_TICK; if (frames === 0) m.tick(live, true); m.move(live, room, false); c.step(live, false) }
  for (let i = 0; i < warm; i++) skip()
  const fine = { x: x / s.PER_COLUMN, y: y / s.PER_ROW }
  c.press(live, room, { type: "down", x: Math.floor(fine.x), y: Math.floor(fine.y), fine, button: "left" }, now)
  const answered = c.isGreeting(live)
  let n = 0, smiled = false
  const moves = new Set()
  while (c.isGreeting(live) && n < MOST) {
    skip()
    const parts = now()
    // What there is where a raised right paw would be, but for eyes: it has to change as the paw goes up, swings and comes down.
    moves.add(JSON.stringify(parts.filter(([px, py, w, , color]) => color !== INK && px + w > arm[0] && px < arm[2] && py >= arm[1] && py < arm[3])))
    const dots = parts.filter(([px, py, w, h, color]) => color === INK && w === dot && h === dot && px >= box[0] && px < box[2] && py >= box[1] && py < box[3])
    smiled ||= dots.length === 6
    n++
  }
  return { answered, smiled, waved: moves.size > 2, frames: n, over: !c.isGreeting(live) }
}
const bad = COATS.length === 5 || process.argv[4] === "original" ? [] : ["five coats"]
const say = (who, r, needsSmile = true) => { const ok = r.answered && r.over && ((r.smiled && r.waved) || !needsSmile); if (!ok) bad.push(who); console.log(ok ? "ok  " : "FAIL", who, JSON.stringify(r)) }
const t0 = Date.now()
const HIS = [20, 24, 52, 44], HIS_ARM = [44, 14, 53, 40]
const calm = live => { for (const { lids } of [live, ...live.helpers]) Object.assign(lids, { shut: 0, next: 1e9 }); live.untilIdle = 1e9; return live }
say("him standing", run(calm(m.begin(doing("idle"))), 0, 12 + 24, 34, HIS, 2, 90, HIS_ARM))
say("him asleep", run(Object.assign(calm(m.begin(doing("idle"))), { scene: "sleep", wanted: "sleep", since: 60, aloft: 6 }), 0, 12 + 24, 34, HIS, 2, 0, HIS_ARM))
// Each of the five pups alone, so that none is found by way of another, and then all five side by side.
for (let look = 0; look < 5; look++) {
  const live = calm(m.begin(doing("team", [7])))
  live.helpers.forEach(h => (h.look = look))
  say("pup " + look + " alone", run(live, 1, 2 + 6, 40, [0, 30, 17, 46], 1, 90, [11, 26, 16, 44]))
}
for (let id = 0; id < 5; id++) {
  const live = calm(m.begin(doing("team", [0, 1, 2, 3, 4])))
  const place = live.helpers.find(h => h.id === id)?.place ?? id
  const left = (5 - 1 - place) * s.HELPER_WIDTH
  say("pup " + id + " of five", run(live, 5, left + 2 + 6, 40, [left, 30, left + 17, 46], 1, 90, [left + 11, 26, left + 16, 44]))
}
// In the middle of every idle: whatever he is at, a click is answered or left alone, and never goes on for ever.
let idles = 0
IDLES.forEach((idle, which) => { for (const t of [3, Math.floor(idle.lasts / 2)]) {
  const live = Object.assign(calm(m.begin(doing("idle"))), { idle: { which, t } })
  const r = run(live, 0, 12 + 24, 34, [0, 0, 96, 48], 2, 0)
  idles++
  if (!r.over) say("idle " + which + " at " + t, r)
} })
console.log(idles, "clicks in idles,", Date.now() - t0, "ms")
if (bad.length) console.log("FAILED:", bad.join(", "))
process.exit(bad.length ? 1 : 0)
