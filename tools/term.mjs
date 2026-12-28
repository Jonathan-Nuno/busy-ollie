import { register } from 'node:module'; import { pathToFileURL } from 'node:url'; import { writeFileSync } from 'node:fs'
register(new URL('./hook.mjs', import.meta.url))
const [,, mod, out] = process.argv
const u = f => import(pathToFileURL(mod + '/hooks/' + f))
const s = await u('scenes.ts'), c = await u('cells.ts'), p = await u('pixels.ts')
const shots = []
for (const style of ['blocks','quarters']) for (const [name, scene, t, comp, room] of [['idle','idle',0,0,0],['done','done',20,0,0],['command','command',40,0,1],['reply','reply',30,2,0],['sleep','sleep',40,0,0]]) {
  p.paint.isCoarse = true; p.paint.isCoarsest = style === 'quarters'
  const parts = s.frame(scene, t, comp, undefined, { helpers: room ? [{id:1,age:63,place:0,look:1}] : [], room })
  const rows = c.cells(parts, room, style)
  const px = []; rows.forEach((runs, j) => { let col = 0; for (const run of runs.map(c.inked)) for (const ch of run.text) { const mask = Math.max(0, c.BLOCKS.indexOf(ch)); for (let i = 0; i < 8; i++) { const color = (mask >> i) & 1 ? run.color : run.backgroundColor; if (color) px.push([col*4+(i&1)*2, j*8+(i>>1)*2, 2, 2, color]) } col++ } })
  shots.push({ name: style+' '+name, w: c.columnsFor(room)*4, h: 48, parts: px })
}
writeFileSync(out, JSON.stringify(shots))
