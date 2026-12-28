// sets.mjs <mod> <hook.mjs> <out.json>: every outfit set on him and his five pups, for png.py: at work, asleep and out of usage at his computer.
import { register } from "node:module"; import { pathToFileURL } from "node:url"; import { writeFileSync } from "node:fs"
register(pathToFileURL(process.argv[3]))
const [,, mod, , out] = process.argv
const u = f => import(pathToFileURL(mod + "/hooks/" + f))
const s = await u("scenes.ts"), { CREWS } = await u("crews.ts")
const shots = []
const none = { name: "Nothing on", him: {}, minis: [{}, {}, {}, {}, {}] }
for (const [id, set] of [["none", none], ...Object.entries(CREWS)]) {
  const helpers = set.minis.map((wears, i) => ({ id: i, age: 63 + i * 9, place: 4 - i, look: i, wears }))
  const shot = (name, room, scene, t, crew) => shots.push({ name: id + " " + name, w: s.WIDTH + room * s.HELPER_WIDTH, h: s.HEIGHT, parts: s.frame(scene, t, 0, undefined, crew, 0, undefined, false, { outfit: set.him }) })
  shot("team", 5, "team", 63, { helpers, room: 5 })
  shot("asleep", 0, "sleep", 40, { helpers: [], room: 0 })
  shot("nap", 0, "nap", 60, { helpers: [], room: 0 })
}
writeFileSync(out, JSON.stringify(shots))
console.log(shots.length, "pictures of", shots.length / 3, "sets")
