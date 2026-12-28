import { register } from 'node:module'; import { pathToFileURL } from 'node:url'; import { writeFileSync } from 'node:fs'
register(new URL('./hook.mjs', import.meta.url))
const [,, mod, out] = process.argv
const s = await import(pathToFileURL(mod + '/hooks/scenes.ts')); const shots = []
const five = f => Array.from({ length: 5 }, (_, i) => ({ id: i, place: 4 - i, look: i, ...f(i) }))
const add = (name, scene, helpers) => shots.push({ name, w: s.WIDTH + 5 * s.HELPER_WIDTH, h: s.HEIGHT, parts: s.frame(scene, 63, 0, undefined, { helpers, room: 5 }, 0, undefined, false, {}) })
add('working', 'team', five(i => ({ age: 63 + i * 9 }))); add('finished', 'team', five(i => ({ age: 200, leaving: 4 + (i % 2) * 6 }))); add('blinking', 'idle', five(i => ({ age: 60, isBlinking: true })))
writeFileSync(out, JSON.stringify(shots)); console.log('pieces', shots.map(x => x.name + ' ' + x.parts.length).join(', '))
