// Turns a kit drawing into plain fills and strokes for Blender, once per motion frame.
import { reset } from '../kit.js'

type P = [number, number]
type Mark = { k: 'f' | 's', p: P[], w?: number, c: string, o: number, m: string | null }
type Matrix = [number, number, number, number, number, number]
const FPS = 10

function flat(d: string) {
  const t = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g)!, out: { p: P[], z: boolean }[] = []
  let i = 0, c = '', x = 0, y = 0, sx = 0, sy = 0, qx = 0, qy = 0, cur: any
  const n = () => +t[i++]
  while (i < t.length) {
    if (/[a-zA-Z]/.test(t[i])) c = t[i++]
    const rel = c >= 'a', C = c.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0
    if (C === 'M') { x = ox + n(); y = oy + n(); sx = x; sy = y; cur = { p: [[x, y]], z: false }; out.push(cur); c = rel ? 'l' : 'L' }
    else if (C === 'L') { x = ox + n(); y = oy + n(); cur.p.push([x, y]) }
    else if (C === 'H') { x = ox + n(); cur.p.push([x, y]) }
    else if (C === 'V') { y = oy + n(); cur.p.push([x, y]) }
    else if (C === 'C' || C === 'Q' || C === 'T') {
      const a = C === 'T' ? [2 * x - qx, 2 * y - qy] : [ox + n(), oy + n()], b = C === 'C' ? [ox + n(), oy + n()] : null, e = [ox + n(), oy + n()], s = [x, y]
      for (let k = 1; k <= 16; k++) { const u = k / 16, v = 1 - u; cur.p.push([0, 1].map(j => b ? v * v * v * s[j] + 3 * v * v * u * a[j] + 3 * v * u * u * b[j] + u * u * u * e[j] : v * v * s[j] + 2 * v * u * a[j] + u * u * e[j])) }
      ;[x, y] = e;[qx, qy] = a
    }
    else if (C === 'Z') { cur.z = true; x = sx; y = sy }
    else throw Error(`Path command ${c} is not supported: use M L H V C Q T Z`)
  }
  return out
}

const mul = (a: Matrix, b: Matrix): Matrix => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]
const ID: Matrix = [1, 0, 0, 1, 0, 0]
type Pose = { x: number, y: number, r: number, sx: number, sy: number, o: number }

/** The `.t:hover .name{animation:...}` rules and their keyframes: translate, rotate, scale and opacity. */
function rules(css: string) {
  const frames: Record<string, [number, Pose][]> = {}, out: Record<string, { s: number, keys: [number, Pose][] }> = {}
  for (const [, name, body] of css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)) {
    const keys: [number, Pose][] = []
    for (const [, at, rule] of body.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const pose: Pose = { x: 0, y: 0, r: 0, sx: 1, sy: 1, o: +(rule.match(/opacity:\s*([\d.]+)/)?.[1] ?? 1) }
      for (const [, f, v] of rule.matchAll(/(translate[XY]?|rotate|scale[XY]?)\(([^)]*)\)/g)) {
        const [a, b] = v.split(',').map(parseFloat)
        if (f === 'translate') { pose.x = a; pose.y = b ?? 0 } else if (f === 'translateX') pose.x = a; else if (f === 'translateY') pose.y = a
        else if (f === 'rotate') pose.r = a; else if (f === 'scale') { pose.sx = a; pose.sy = b ?? a } else if (f === 'scaleX') pose.sx = a; else pose.sy = a
      }
      for (const s of at.split(',')) keys.push([s.trim() === 'from' ? 0 : s.trim() === 'to' ? 1 : parseFloat(s) / 100, pose])
    }
    if (!keys.some(k => k[0] === 0)) keys.push([0, { x: 0, y: 0, r: 0, sx: 1, sy: 1, o: 1 }])
    frames[name] = keys.sort((a, b) => a[0] - b[0])
  }
  for (const [, cls, name, s] of css.matchAll(/\.t:hover \.([\w-]+)\{animation:\s*([\w-]+)\s+([\d.]+)s/g)) if (frames[name]) out[cls] = { s: +s, keys: frames[name] }
  return out
}
function pose(keys: [number, Pose][], t: number): Pose {
  let i = 0; while (i < keys.length - 2 && keys[i + 1][0] <= t) i++
  const [a, A] = keys[i], [b, B] = keys[i + 1] ?? keys[i], u = b > a ? Math.min(1, (t - a) / (b - a)) : 0
  return Object.fromEntries(Object.keys(A).map(k => [k, (A as any)[k] + ((B as any)[k] - (A as any)[k]) * u])) as Pose
}

/** seed must match the picture's place in its art file, so Blender draws the same lines as the preview. */
export function strokes(draw: () => string, seed: number, motion = '', moving = false) {
  reset(seed, 'b')
  const svg = draw(), css = rules(motion), used = new Set([...svg.matchAll(/<g class="([\w-]+)"/g)].map(m => m[1]).filter(c => css[c]))
  const loop = moving ? Math.max(0, ...[...used].map(c => css[c].s)) : 0, count = Math.max(1, Math.round(loop * FPS))
  // Every motion must fit the loop a whole number of times, or the end would not meet the start.
  const speed = (c: string) => loop / Math.max(1, Math.round(loop / css[c].s))
  return {
    fps: FPS, frames: Array.from({ length: count }, (_, f) => {
      const ops: Mark[] = [], clips: Record<string, P[]> = {}, stack: any[] = []
      let clip: string | null = null, defining: string | null = null, mx = ID, fade = 1
      const put = (p: P[]) => p.map(([x, y]) => [mx[0] * x + mx[2] * y + mx[4], mx[1] * x + mx[3] * y + mx[5]] as P)
      for (const [, close, tag, at, self] of svg.matchAll(/<(\/?)(\w+)([^>]*?)(\/?)>/g)) {
        const a = (k: string) => at.match(new RegExp(`(?:^|\\s)${k}="([^"]*)"`))?.[1]
        if (tag === 'clipPath') { defining = close ? null : a('id')!; continue }
        if (tag === 'g') {
          if (close) [clip, mx, fade] = stack.pop()
          else if (!self) {
            stack.push([clip, mx, fade])
            const c = a('clip-path'), cls = a('class')
            if (c) clip = (clip ? clip + '+' : '') + c.slice(5, -1)
            // Added to the skill's copy: a picture placed inside the medal.
            const at2 = a('transform')?.match(/^translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)\)$/)?.slice(1).map(Number)
            if (at2) mx = mul(mx, [at2[2], 0, 0, at2[2], at2[0], at2[1]])
            if (cls && css[cls] && loop) {
              const [ox, oy] = a('style')!.match(/transform-origin:([-\d.]+)px ([-\d.]+)px/)!.slice(1).map(Number), late = +(a('style')!.match(/animation-delay:([-\d.]+)s/)?.[1] ?? 0), s = speed(cls)
              const q = pose(css[cls].keys, (((f / FPS - late) / s) % 1 + 1) % 1), r = q.r * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r)
              mx = mul(mx, mul([1, 0, 0, 1, ox + q.x, oy + q.y], mul([cs * q.sx, sn * q.sx, -sn * q.sy, cs * q.sy, 0, 0], [1, 0, 0, 1, -ox, -oy]))); fade *= q.o
            }
          }
          continue
        }
        if (tag !== 'path' || !a('d')) continue
        if (defining) { clips[defining] = put(flat(a('d')!)[0].p); continue }
        const w = +(a('stroke-width') ?? 0), paint = (w ? a('stroke') : a('fill'))!, c = paint.slice(0, 7)
        if (!/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(paint)) throw Error(`Colour ${paint} is not supported: use #rrggbb or #rrggbbaa`)
        const o = +(a('opacity') ?? 1) * fade * (paint.length > 7 ? parseInt(paint.slice(7), 16) / 255 : 1)
        if (o < .01) continue
        for (const s of flat(a('d')!)) if (s.p.length > 1) ops.push(w ? { k: 's', p: put(s.z ? [...s.p, s.p[0]] : s.p), w, c, o, m: clip } : { k: 'f', p: put(s.p), c, o, m: clip })
      }
      return { ops, clips }
    })
  }
}
