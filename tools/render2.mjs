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
writeFileSync(out, JSON.stringify(shots))
