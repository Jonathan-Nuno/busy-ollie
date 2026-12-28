// draw-icon.mjs: draws him anew, as `hooks/dog.ts` has him, into `.claude-plugin/icon.png`: 1024 by 1024, standing on the message box. It needs Node 22.18 or later and nothing else.
import { register } from 'node:module'; import { writeFileSync } from 'node:fs'; import { crc32, deflateSync } from 'node:zlib'
register(new URL('./hook.mjs', import.meta.url))
const { frame } = await import(new URL('../hooks/scenes.ts', import.meta.url)), { ACCENT, HEIGHT } = await import(new URL('../hooks/pixels.ts', import.meta.url))
const SIZE = 1024, SCALE = 24, FLOOR = 704
const rows = Array.from({ length: SIZE }, () => Buffer.alloc(1 + SIZE * 3))
const paint = (isIn, color) => { const ink = Buffer.from(color.slice(1), 'hex'); rows.forEach((row, y) => { for (let x = 0; x < SIZE; x++) if (isIn(x, y)) ink.copy(row, 1 + x * 3) }) }
paint(() => true, '#22302a')
// The middle of him is 36 of his pixels from the left as he stands, and he stands on the lowest of them.
for (const [x, y, w, h, color] of frame('idle', 0, 0)) {
  const [left, top] = [SIZE / 2 + (x - 36) * SCALE, FLOOR + (y - HEIGHT) * SCALE]
  paint((a, b) => a >= left && a < left + w * SCALE && b >= top && b < top + h * SCALE, color)
}
// The message box: its edge, a line of writing, and the button to send it with.
paint((_, y) => y >= FLOOR, '#2c3d36'); paint((_, y) => y >= FLOOR && y < FLOOR + 8, '#456056')
paint((x, y) => Math.hypot(x - Math.max(130, Math.min(454, x)), y - 818) < 18.45, '#456056')
paint((x, y) => Math.hypot(x - 880, y - 820) < 52.47, ACCENT)
const chunk = (type, data) => { const body = Buffer.concat([Buffer.from(type), data]), ends = Buffer.alloc(8); ends.writeUInt32BE(data.length, 0); ends.writeUInt32BE(crc32(body), 4); return Buffer.concat([ends.subarray(0, 4), body, ends.subarray(4)]) }
const head = Buffer.alloc(13); head.writeUInt32BE(SIZE, 0); head.writeUInt32BE(SIZE, 4); head.set([8, 2], 8)
writeFileSync(new URL('../.claude-plugin/icon.png', import.meta.url), Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', head), chunk('IDAT', deflateSync(Buffer.concat(rows), { level: 9 })), chunk('IEND', Buffer.alloc(0))]))
