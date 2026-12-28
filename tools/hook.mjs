import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
export async function resolve(spec, ctx, next) {
  if (spec === 'claude-code') return { url: 'data:text/javascript,export const atom=(r,i)=>({r,i});export const read=async(_,a)=>a.i;export const update=async()=>{}', shortCircuit: true }
  if (spec.startsWith('.') && !/\.\w+$/.test(spec)) for (const ext of ['.ts', '.tsx']) { const u = new URL(spec + ext, ctx.parentURL); if (existsSync(fileURLToPath(u))) return { url: u.href, shortCircuit: true } }
  return next(spec, ctx)
}
