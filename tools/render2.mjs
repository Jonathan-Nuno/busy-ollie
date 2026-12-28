import { register } from 'node:module'; import { pathToFileURL } from 'node:url'; import { writeFileSync } from 'node:fs'
register(new URL('./hook.mjs', import.meta.url))
const [,, mod, out] = process.argv
const s = await import(pathToFileURL(mod + '/hooks/scenes.ts'))
const C = i => i
const helpers = n => Array.from({length:n},(_,i)=>({id:i,age:63+i*9,place:n-1-i,look:i}))
const shots = []
const add = (name, room, ...a) => { const crew = a[4] ?? {helpers:[],room}; shots.push({name, w: s.WIDTH+room*s.HELPER_WIDTH, h: s.HEIGHT, parts: s.frame(a[0],a[1],a[2]??0,a[3],crew,0,a[5],false,a[6]??{})}) }
add('idle',0,'idle',0); add('done',0,'done',5); add('ponder',0,'ponder',12); add('sleep',0,'sleep',40)
add('command laptop',0,'command',40,0); add('code giant',0,'code',50,1); add('reply big',0,'reply',30,2); add('read small',0,'read',30,3); add('web behind',0,'web',40,4)
add('nap',0,'nap',60,0); add('flop',0,'flop',60,0); add('bar',0,'bar',60,0); add('compact',0,'compact',20,0)
add('laptop key down',0,'command',45,0);add('small key down',0,'reply',45,3);add('small key up',0,'reply',44,3);add('laptop key up',0,'command',44,0);add('team',5,'team',63,0,undefined,{helpers:helpers(5),room:5})
// Part 4: what his two front paws do, how he lies, and the other Ollie on the glass. An idle is told by its place in IDLES.
const { IDLES } = await import(pathToFileURL(mod + '/hooks/idles.ts'))
const idle = (id, t) => add(id + ' ' + t, 0, 'idle', t, 0, undefined, undefined, { which: IDLES.findIndex(one => one.id === id), t, into: 1, free: 0 })
idle('wave', 15); idle('stretch', 14); idle('scratch', 14); idle('coffee', 24); idle('book', 30); idle('sweep', 40); idle('ball', 22); idle('yawn', 12); idle('moonwalk', 33); idle('trip', 33); idle('turn', 30)
for (const a of [0.5, 1]) add('sleep curled ' + a, 0, 'sleep', 40, 0, undefined, undefined, undefined, { aloft: a })
add('spent', 0, 'spent', 30); add('nap big', 0, 'nap', 60, 2); add('nap behind', 0, 'nap', 60, 4); add('bar sip', 0, 'bar', 40); add('bar toast', 0, 'bar', 100, 0, undefined, undefined, undefined, { rung: 14 })
const letter = (name, way, isGetting, t, computer = 0) => add(name, 0, 'command', 40, computer, undefined, undefined, undefined, { show: { way, isGetting, age: t, t, over: 1 } })
letter('letter pushed in', 'jelly', false, 6); letter('letter came through', 'jelly', true, 21); letter('letter handed over', 'walk', false, 9); letter('letter taken', 'walk', true, 21); letter('letter behind the lid', 'walk', true, 21, 4)
const one = { helpers: [{ id: 0, age: 63, place: 0, look: 1 }], room: 1 }
add('call', 1, 'team', 63, 0, undefined, one, undefined, { show: { way: 'call', isGetting: false, age: 9, t: 9, over: 1, to: 0, isSeen: true } })
add('plane', 1, 'team', 63, 0, undefined, one, undefined, { show: { way: 'plane', isGetting: false, age: 4, t: 4, over: 1, to: 0 } })
add('arrives', 0, 'idle', 0, 0, undefined, undefined, undefined, { arriving: { which: 0, t: 36 } }); add('pops up', 0, 'idle', 0, 0, undefined, undefined, undefined, { arriving: { which: 4, t: 22 } })
writeFileSync(out, JSON.stringify(shots))
