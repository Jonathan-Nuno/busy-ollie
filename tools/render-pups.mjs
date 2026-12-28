import { register } from 'node:module'; import { pathToFileURL } from 'node:url'; import { writeFileSync } from 'node:fs'
register(new URL('./hook.mjs', import.meta.url))
const [,, mod, out] = process.argv
const s = await import(pathToFileURL(mod + '/hooks/scenes.ts')); const shots = []
const five = f => Array.from({ length: 5 }, (_, i) => ({ id: i, place: 4 - i, look: i, ...f(i) }))
const add = (name, scene, helpers) => shots.push({ name, w: s.WIDTH + 5 * s.HELPER_WIDTH, h: s.HEIGHT, parts: s.frame(scene, 63, 0, undefined, { helpers, room: 5 }, 0, undefined, false, {}) })
add('working', 'team', five(i => ({ age: 63 + i * 9 }))); add('finished', 'team', five(i => ({ age: 200, leaving: 4 + (i % 2) * 6 }))); add('blinking', 'idle', five(i => ({ age: 60, isBlinking: true })))
// Part 4: with a message, given out, in clothes, with tiny ones on their laptops, and on a call.
const { HATS } = await import(pathToFileURL(mod + '/hooks/costumes.ts')), { CLOTHES, ACCESSORIES } = await import(pathToFileURL(mod + '/hooks/costumes.ts'))
const of = (all, i) => Object.keys(all)[i % Object.keys(all).length]
add('reading', 'team', five(i => ({ age: 63 + i * 9, reads: { how: ['page', 'page', 'face', 'face', 'nod'][i], age: 5, t: [2, 6, 3, 8, 3][i] } })))
add('given out', 'team', five(i => ({ age: 63, cut: i % 2 ? 'failed' : 'stopped', leaving: 3 + i * 4 })))
add('dressed', 'team', five(i => ({ age: 63 + i * 9, wears: { hat: of(HATS, i), clothes: of(CLOTHES, i), accessory: of(ACCESSORIES, i) } })))
add('hats only', 'team', five(i => ({ age: 63 + i * 9, wears: { hat: of(HATS, i + 1) } })))
add('stepping aside', 'team', five(i => ({ age: 63 + i * 9, stride: 1 + (i % 2), drop: i === 4 ? 5 : 0 })))
shots.push({ name: 'tiny ones', w: s.WIDTH + 5 * s.HELPER_WIDTH, h: s.HEIGHT, parts: s.frame('team', 63, 0, undefined, { ...{ helpers: five(i => ({ age: 63 + i * 9 })), room: 5 }, tiny: [{ id: 7, of: 0, age: 20, seat: 0 }, { id: 8, of: 0, age: 31, seat: 1 }, { id: 9, of: 2, age: 12, seat: 0, leaving: 3 }, { id: 10, of: 3, age: 12, seat: 1, leaving: 3, cut: 'failed' }] }, 0, undefined, false, {}) })
writeFileSync(out, JSON.stringify(shots)); console.log('pieces', shots.map(x => x.name + ' ' + x.parts.length).join(', '))
