// Finds the faults that a drawing can be measured for. Runs by itself inside preview.ts and blender/render.ts.
// `fix` lines must be cleared, or explained. `look` lines point at places to judge by eye. A clean list does not mean a good picture.
import { strokes } from './blender/strokes.ts'
type P = [number, number]
const N = 400, lum = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).reduce((s, v, i) => s + v * [.3, .59, .11][i], 0)
const box = (p: P[]) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of p) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y) } return [a, b, c, d] }
function cells(p: P[], put: (i: number) => void) {
  const [, t, , b] = box(p)
  for (let y = Math.max(0, Math.floor(t)); y <= Math.min(N - 1, b); y++) {
    const X: number[] = [], Y = y + .5
    for (let i = 0; i < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length]; if ((y0 <= Y) !== (y1 <= Y)) X.push(x0 + (Y - y0) / (y1 - y0) * (x1 - x0)) }
    X.sort((m, n) => m - n)
    for (let i = 0; i + 1 < X.length; i += 2) for (let x = Math.max(0, Math.ceil(X[i] - .5)); x <= Math.min(N - 1, X[i + 1] - .5); x++) put(y * N + x)
  }
}
export function check(draw: () => string, seed: number, detail: number) {
  const { ops, clips } = strokes(draw, seed).frames[0], fix: string[] = [], look: string[] = []
  const masks: Record<string, Uint8Array> = {}, mask = (id: string) => masks[id] ??= (() => { const m = new Uint8Array(N * N); cells(clips[id], i => { m[i] = 1 }); return m })()
  const top = new Int32Array(N * N).fill(-1), pen = new Uint8Array(N * N), load = new Float32Array(1600), out: Record<string, number[]> = {}
  ops.forEach((o, n) => {
    const m = o.m?.split('+').map(mask), put = (i: number) => { if (!m || m.every(q => q[i])) { top[i] = n; if (o.k === 's' && o.pencil) pen[i] = 1; else pen[i] = 0 } }
    if (!m) for (const [x, y] of o.p) { const side = x < 3 ? 'left' : x > N - 3 ? 'right' : y < 3 ? 'top' : y > N - 3 ? 'bottom' : ''; if (side) (out[side] ??= []).push(side === 'left' || side === 'right' ? y : x) }
    if (o.k === 'f') return cells(o.p, put)
    const r = Math.max(.5, o.w! / 2)
    for (let i = 1; i < o.p.length; i++) {
      const [x0, y0] = o.p[i - 1], [x1, y1] = o.p[i], L = Math.hypot(x1 - x0, y1 - y0), k = Math.max(1, Math.ceil(L / .7))
      for (let j = 0; j <= k; j++) { const x = x0 + (x1 - x0) * j / k, y = y0 + (y1 - y0) * j / k; for (let v = Math.floor(y - r); v <= y + r; v++) for (let u = Math.floor(x - r); u <= x + r; u++) if (u >= 0 && v >= 0 && u < N && v < N) put(v * N + u)
        if (o.pencil && x >= 0 && y >= 0 && x < N && y < N) load[Math.floor(y / 10) * 40 + Math.floor(x / 10)] += L / k * o.w! * o.o * (1 - lum(o.c)) }
    }
  })
  const seen = new Map<number, number>(); for (const n of top) if (n >= 0) seen.set(n, (seen.get(n) ?? 0) + 1)
  const at = (x: number, y: number) => `${Math.round(x)},${Math.round(y)}`
  // 1. cut off by the canvas
  for (const [side, v] of Object.entries(out)) fix.push(`cut off at the ${side} edge, around ${side === 'left' || side === 'right' ? 'y' : 'x'} ${Math.round(Math.min(...v))} to ${Math.round(Math.max(...v))}: end it inside the canvas, or tuck the end behind something`)
  // 2. too small on the canvas
  let l = N, t = N, r = 0, b = 0; top.forEach((n, i) => { if (n >= 0) { const x = i % N, y = Math.floor(i / N); l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y) } })
  if (Math.max(r - l, b - t) < 300) fix.push(`small: it spans only ${r - l} x ${b - t} of 400; aim for about 340 on the longer side`)
  // 3. a soft shape (no line) that stops in a hard corner with nothing beyond it
  const corners: string[] = []
  ops.forEach((o, n) => {
    if (o.k !== 'f' || o.m || (seen.get(n) ?? 0) < 500) return
    const p = o.p, len = p.length, step = (i: number, d: number): P => { let j = i, L = 0; while (L < 7 && Math.abs(j - i) < len) { const a = p[(j % len + len) % len], q = p[((j + d) % len + len) % len]; L += Math.hypot(q[0] - a[0], q[1] - a[1]); j += d } return p[(j % len + len) % len] }
    for (let i = 0; i < len; i++) {
      const a = step(i, -1), c = step(i, 1), q = p[i]; let turn = Math.abs(Math.atan2(c[1] - q[1], c[0] - q[0]) - Math.atan2(q[1] - a[1], q[0] - a[0])); if (turn > Math.PI) turn = 2 * Math.PI - turn
      if (turn < 1.2) continue
      let empty = 0, all = 0, ink = 0; for (let v = -8; v <= 8; v++) for (let u = -8; u <= 8; u++) { const x = Math.round(q[0] + u), y = Math.round(q[1] + v); if (u * u + v * v > 64 || x < 0 || y < 0 || x >= N || y >= N) continue; all++; const k = y * N + x; if (top[k] < 0) empty++; if (pen[k]) ink++ }
      if (empty / all > .55 && ink < 4 && !corners.some(s => { const [x, y] = s.split(',').map(Number); return Math.hypot(x - q[0], y - q[1]) < 12 })) corners.push(at(q[0], q[1]))
    }
  })
  if (detail > 1 && corners.length) fix.push(`stops suddenly in a hard corner at ${corners.slice(0, 5).join('  ')}: round it, thin it out, or cover it with a bush, a tuft or the strip`)
  // 4. lines
  const thick = ops.filter(o => o.pencil && o.w! > 1.62); if (detail > 1 && thick.length) fix.push(`${thick.length} heavy lines, the first near ${at(...thick[0].p[0])}: ask \`ink\` for 2 or less, so it stays crayon and not marker`)
  const busy = [...load].map((v, i) => [v / 100, (i % 40) * 10 + 5, Math.floor(i / 40) * 10 + 5]).filter(v => v[0] > LOAD).sort((a, c) => c[0] - a[0])
  if (detail > 1 && busy.length > 2) (busy.length > 70 ? fix : look).push(`lines crowd together at ${busy.slice(0, 4).map(v => at(v[1], v[2])).join('  ')}${busy.length > 4 ? ` and ${busy.length - 4} more places` : ''}: drop the line on the smallest pieces or draw it once (\`twice: false\`)`)
  // 5. flat or black surfaces
  const painted = new Set(ops.filter(o => o.m).flatMap(o => o.m!.split('+')).map(id => clips[id].slice(0, 3).join()))
  const flat = ops.map((o, n) => [o, seen.get(n) ?? 0] as const).filter(([o, a]) => o.k === 'f' && !o.m && o.o > .9 && detail > 1 && a > 2600 && !painted.has(o.p.slice(0, 3).join()))
  for (const [o, a] of flat.slice(0, 4)) { const q = box(o.p); (a > 5200 ? fix : look).push(`one flat colour ${o.c} over a large surface near ${at((q[0] + q[2]) / 2, (q[1] + q[3]) / 2)}: give it wax streaks and some shade with \`part\``) }
  let black = 0; for (const [n, a] of seen) if (ops[n].k === 'f' && lum(ops[n].c) < .1) black += a
  if (black > 1600) fix.push(`near-black fills cover ${(black / 1600).toFixed(0)}% of the square: lift them to a deep tone of the object's own colour`)
  // 6. enough parts for the level
  const parts = ops.filter(o => o.k === 'f' && !o.m).length, inside = ops.length, need = [0, 14, 25, 110][detail]
  const have = detail === 1 ? inside : parts
  if (have < need) fix.push(`only ${have} shapes for detail ${detail}: about ${need} or more are expected. Add what the real thing has, not decoration`)
  // 7. pieces that touch nothing
  const mark = new Int32Array(N * N), groups: number[][] = []; for (let i = 0; i < N * N; i++) if (top[i] >= 0 && !mark[i]) { const g = [i], id = groups.length + 1; mark[i] = id; for (let k = 0; k < g.length; k++) { const x = g[k] % N, y = Math.floor(g[k] / N); for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const X = x + u, Y = y + v, j = Y * N + X; if (X >= 0 && Y >= 0 && X < N && Y < N && top[j] >= 0 && !mark[j]) { mark[j] = id; g.push(j) } } } groups.push(g) }
  const loose = groups.sort((a, c) => c.length - a.length).slice(1).filter(g => g.length > 12)
  if (loose.length) look.push(`${loose.length} separate piece${loose.length > 1 ? 's' : ''} at ${loose.slice(0, 6).map(g => at(g.reduce((s, i) => s + i % N, 0) / g.length, g.reduce((s, i) => s + Math.floor(i / N), 0) / g.length)).join('  ')}: right for things in the air (clouds, birds, petals), wrong for anything that should stand or be held`)
  const plan = new Int32Array(N * N).fill(-1); top.forEach((n, i) => { if (n >= 0 && ops[n].k === 'f' && ops[n].o > .9) plan[i] = parseInt(ops[n].c.slice(1), 16) })
  return { fix, look, plan, note: `${parts} shapes, ${inside} marks, ${r - l} x ${b - t}` }
}
/** Compares the finished picture (400 x 400 rgba) with the plan. Blender can fill a thin or self-crossing outline wrongly, and nothing else would notice. */
export function compare(c: ReturnType<typeof check>, px: Uint8Array) {
  const cell = new Float32Array(400), inner = (i: number) => c.plan[i] >= 0 && [-2, 2, -800, 800].every(d => c.plan[i + d] === c.plan[i]); let all = 0
  for (let i = 0; i < N * N; i++) if (inner(i)) { const a = px[i * 4 + 3] / 255, p = c.plan[i], d = a < .5 ? 999 : [16, 8, 0].reduce((s, k, j) => s + Math.abs((p >> k & 255) - px[i * 4 + j]), 0); if (d > 130) { all++; cell[Math.floor(i / N / 20) * 20 + Math.floor(i % N / 20)]++ } }
  const bad = [...cell].map((v, i) => [v, i % 20 * 20 + 10, Math.floor(i / 20) * 20 + 10]).filter(v => v[0] > 110).sort((a, b) => b[0] - a[0])
  if (bad.length) c.fix.push(`Blender did not draw what the plan says near ${bad.slice(0, 4).map(v => `${v[1]},${v[2]}`).join('  ')}: an outline there probably crosses itself. Simplify it or split it into shorter pieces`)
}
const LOAD = .45
export const report = (name: string, c: ReturnType<typeof check>) => { console.log(`\ncheck  ${name}: ${c.note}`); for (const f of c.fix) console.log('  fix   ' + f); for (const f of c.look) console.log('  look  ' + f); if (!c.fix.length) console.log('  Nothing measurable to fix. Now judge the review sheets by eye.') }
if (import.meta.main) { const { resolve } = await import('path'), { setDetail } = await import('./kit.js'), { art, detail = 2 } = await import(resolve(process.argv[2])); setDetail(detail); Object.keys(art).forEach((n, i) => report(n, check(art[n], 7 + i, detail))) }
