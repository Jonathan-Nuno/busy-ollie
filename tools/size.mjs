// size.mjs <mod> <hook.mjs> [limit]: the most pieces any look takes with him and five pups at work and a plane in the air.
// Over the limit the app would have to leave pieces out, so exit 1 and a line for each look that is.
import { register } from "node:module"; import { pathToFileURL } from "node:url"
register(pathToFileURL(process.argv[3]))
const mod = process.argv[2]
const u = f => import(pathToFileURL(mod + "/hooks/" + f))
const s = await u("scenes.ts"), p = await u("pixels.ts"), { CREWS } = await u("crews.ts")
const { THERE_IS } = await u("wardrobe.ts")
const all = (look) => ({ him: look, minis: [look, look, look, look, look] })
const sets = [["nothing on", all({})], ...Object.entries(CREWS).map(([k, v]) => ["set " + k, v])]
// Everything mixed: each hat with each of the clothes and each accessory, on all six. If that is too many, every so-manyth.
const mixes = []
for (const hat of [undefined, ...THERE_IS.hat]) for (const clothes of [undefined, ...THERE_IS.clothes]) for (const accessory of [undefined, ...THERE_IS.accessory]) mixes.push(["mix " + [hat, clothes, accessory].join("+"), all({ ...(hat && { hat }), ...(clothes && { clothes }), ...(accessory && { accessory }) })])
const every = Math.ceil(mixes.length / 1200)
sets.push(...mixes.filter((_, i) => i % every === 0))
const LIMIT = Number(process.argv[4] ?? p.MOST_PARTS)
let worst = 0, bad = 0
for (const [name, set] of sets) {
  let most = 0
  for (const scene of ["team", "command", "reply"]) for (let t = 60; t < 90; t += 6) {
    const helpers = Array.from({ length: 5 }, (_, i) => ({ id: i, age: t + i * 9, place: 4 - i, look: i, wears: set.minis[i] }))
    const parts = s.frame(scene, t, 0, undefined, { helpers, room: 5 }, 0, undefined, false, { outfit: set.him, planes: [{ to: 2, t: 6, flies: 12, from: [10, 30], isDiving: false }] })
    most = Math.max(most, parts.length)
  }
  worst = Math.max(worst, most); if (most > LIMIT) bad++
  if (most > LIMIT || name.startsWith("set ") || name === "nothing on") console.log(String(most).padStart(5), most > LIMIT ? "OVER" : "ok  ", name)
}
console.log(sets.length, "looks tried" + (every > 1 ? " (every " + every + ". mix of " + mixes.length + ")" : "") + ", worst", worst, "limit", LIMIT, "over", bad)
process.exit(bad ? 1 : 0)
