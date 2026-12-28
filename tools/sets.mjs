// sets.mjs <mod> <hook.mjs> <out.json>: every outfit set on him and his five pups, for png.py: standing, at work with the pups, everyone waving, at each of his computers, asleep and out of usage at his computer.
import { register } from "node:module"; import { pathToFileURL } from "node:url"; import { writeFileSync } from "node:fs"
register(pathToFileURL(process.argv[3]))
const [,, mod, , out] = process.argv
const u = f => import(pathToFileURL(mod + "/hooks/" + f))
const s = await u("scenes.ts"), { CREWS } = await u("crews.ts"), { clicked } = await u("pixels.ts"), { COMPUTERS } = await u("scenes.ts")
const shots = []
const none = { name: "Nothing on", him: {}, minis: [{}, {}, {}, {}, {}] }
const alone = { helpers: [], room: 0 }
const sets = [["none", none], ...Object.entries(CREWS)]
for (const [id, set] of sets) {
  const helpers = set.minis.map((wears, i) => ({ id: i, age: 63 + i * 9, place: 4 - i, look: i, wears }))
  const shot = (name, room, scene, t, crew, computer = 0) => shots.push({ name: id + " " + name, w: s.WIDTH + room * s.HELPER_WIDTH, h: s.HEIGHT, parts: s.frame(scene, t, computer, undefined, crew, 0, undefined, false, { outfit: set.him }) })
  shot("stands", 0, "idle", 0, alone)
  shot("team", 5, "team", 63, { helpers, room: 5 })
  // As after a click: his right leg up, and each pup's.
  Object.assign(clicked, { wave: 7, mini: () => { clicked.lift?.(3.5); return false } })
  shot("waves", 5, "idle", 0, { helpers, room: 5 })
  Object.assign(clicked, { wave: 0, mini: undefined })
  for (let computer = 0; computer < COMPUTERS; computer++) shot("types " + computer, 0, "command", 44, alone, computer)
  shot("asleep", 0, "sleep", 40, alone)
  shot("nap", 0, "nap", 60, alone)
}
writeFileSync(out, JSON.stringify(shots))
console.log(shots.length, "pictures of", sets.length, "sets")
