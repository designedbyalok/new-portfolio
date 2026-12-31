// The app's look for this course's drawings: strong colour, no outlines, a shaded side that follows the form, thick marks.
// It wraps the crayon kit, so the drawing files keep their shapes and only the way they are coloured changes.
import * as K from '/Users/alokkumar/Dev Projects/Portfolio/.claude/skills/crayons/assets/detailed/kit.js'
export const { INK, range, R, box, rr, ell, poly, move, grain, reset, setDetail } = K
export const raw = K
/** Trees, bushes and clouds are named by this outline, so the rich style can draw real ones: see `leafy`. */
const lumps = new Map()
export const cloud = (x, y, a, b, n) => { const d = K.cloud(x, y, a, b, n); lumps.set(d, [x, y, a, b]); return d }
const n1 = n => +n.toFixed(2)
// ---- where everything is drawn: [scale, dx, dy]. `big` uses it to draw a small thing at full size ----
let T = [1, 0, 0], seen = null
const map = d => { const t = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g); let i = 0, c = '', s = '', first = true; const [k, a, b] = T
  while (i < t.length) { if (/[a-zA-Z]/.test(t[i])) { c = t[i++]; s += c; if (/z/i.test(c)) continue } else s += ' '
    const C = c.toUpperCase(), rel = c !== C && !(first && C === 'M'), m = C === 'H' || C === 'V' ? 1 : { M: 2, L: 2, T: 2, Q: 4, C: 6 }[C]
    s += Array.from({ length: m }, (_, j) => { const v = +t[i++], y = C === 'V' || C !== 'H' && j % 2; return n1(v * k + (rel ? 0 : y ? b : a)) }).join(' '); first = false }
  return s }
/** The box round a path, near enough: every point it names. */
const edge = d => { const t = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g); let i = 0, c = '', x = 0, y = 0, b = [1e9, 1e9, -1e9, -1e9]
  while (i < t.length) { if (/[a-zA-Z]/.test(t[i])) c = t[i++]; const C = c.toUpperCase(), r = c !== C, ox = r ? x : 0, oy = r ? y : 0; if (C === 'Z') continue
    if (C === 'H') x = ox + +t[i++]; else if (C === 'V') y = oy + +t[i++]; else { const m = { M: 2, L: 2, T: 2, Q: 4, C: 6 }[C]; for (let j = 0; j < m; j += 2) { x = ox + +t[i++]; y = oy + +t[i++]; if (j < m - 2) { b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)] } } }
    b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)] }
  return b }
const note = (d, w = 0) => { if (!seen) return; const b = edge(d); seen = [Math.min(seen[0], b[0] - w / 2), Math.min(seen[1], b[1] - w / 2), Math.max(seen[2], b[2] + w / 2), Math.max(seen[3], b[3] + w / 2)] }
/** Where a small thing stands in its scene, as [x, y, w, h] in canvas units. */
export const spot = f => { const old = T; T = [1, 0, 0]; seen = [1e9, 1e9, -1e9, -1e9]; f(); const s = seen; seen = null; T = old; return [s[0], s[1], s[2] - s[0], s[3] - s[1]].map(n1) }
/** The same thing drawn to fill the canvas, so it stays sharp when it is shown large. */
export const big = (f, room = 352) => () => { const [x, y, w, h] = spot(f), k = Math.min(room / w, room / h); T = [k, 200 - (x + w / 2) * k, 200 - (y + h / 2) * k]; try { return f() } finally { T = [1, 0, 0] } }

// ---- colour ----
const hsl = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [0, 0, l]
  return [(M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60, d / (1 - Math.abs(2 * l - 1)), l] }
const hex = (h, s, l) => { const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0') }; return '#' + f(0) + f(8) + f(4) }
/** Pastel to full crayon colour. Whites, creams and greys stay as they are. */
export const strong = c => { if (!/^#[0-9a-f]{6}$/i.test(c)) return c; const [h, s, l] = hsl(c); if (s < .14 || l > .93) return c
  const chroma = s * (1 - Math.abs(2 * l - 1)); if (chroma < .13) return c
  const wood = h > 14 && h < 40 && l < .72 && s < .66
  return hex(h, Math.min(.94, s * (wood ? 1.18 : 1.3)), l > .55 ? l - (l - .5) * (h > 38 && h < 62 ? .3 : .52) : l * .97) }
/** Walls, sky and ground: a little richer, still calm. */
const calm = c => { if (!/^#[0-9a-f]{6}$/i.test(c)) return c; const [h, s, l] = hsl(c); return s < .14 || l > .95 ? c : (h > 12 && h < 48 ? hex(h, s * .95, l - (l - .5) * .08) : hex(h, Math.min(.9, s * 1.12), l - (l - .5) * .2)) }
const lift = c => { const [h, s, l] = hsl(c); return hex(h, s, Math.min(.97, l + .09)) }
const darker = c => { const [h, s, l] = hsl(c); return l > .9 ? hex(h, s * .55, l * .86) : hex(h > 40 && h < 70 ? h - 9 : h, Math.min(1, s * 1.02), l * .77) }

// ---- the kit's own tools, coloured the app's way ----
// Two styles. Small, separate things are soft: colour only. Big scenes are rich: ink line, wax streaks and hatching too (rich.js turns it on).
let RICH = false
export const setRich = on => { RICH = on }
let SWAP = {}
/** A scene's own bold colours, by the pastel each replaces. Used as they are. */
export const setSwap = m => { SWAP = m }
/** Rich scenes are bold: deep, clean colour in place of pastel. Creams, whites and greys stay. */
const vivid = c => { if (SWAP[c]) return SWAP[c]; if (!/^#[0-9a-f]{6}$/i.test(c)) return c; const [h, s, l] = hsl(c), chroma = s * (1 - Math.abs(2 * l - 1)); if (s < .14 || l > .94 || chroma < .1) return c
  const wood = h > 14 && h < 36 && l < .72 && s < .7, sun = h > 36 && h < 62, cool = h > 150 && h < 260
  return hex(h, Math.min(.95, s * (wood ? 1.25 : 1.5)), wood ? l * .88 : sun ? l - Math.max(0, l - .56) * .55 : l > .46 ? .46 + (l - .46) * (cool ? .28 : .36) : l) }
const wash = c => { if (SWAP[c]) return SWAP[c]; if (!/^#[0-9a-f]{6}$/i.test(c)) return c; const [h, s, l] = hsl(c); return s < .14 || l > .96 ? c : h > 150 && h < 230 ? hex(h, Math.min(.85, s * 1.5), l - (l - .5) * .38) : hex(h, Math.min(.95, s * 1.2), l - (l - .5) * .22) }
const GREENS = ['#1d6b40', '#2c8a4b', '#46a653', '#74c055', '#a5d85e']
const petal = (x, y, a, l, w) => { const c = Math.cos(a), t = Math.sin(a), q = k => n1(x + c * l * .5 - t * w * k) + ' ' + n1(y + t * l * .5 + c * w * k); return `M${n1(x)} ${n1(y)}Q${q(1)} ${n1(x + c * l)} ${n1(y + t * l)}Q${q(-1)} ${n1(x)} ${n1(y)}Z` }
/** One leaf with its vein. `k` picks the green, dark to light. */
export const sprig = (x, y, a, l, k = 2) => K.fill(petal(x, y, a, l, l * .42), GREENS[k]) + K.st(`M${n1(x)} ${n1(y)}L${n1(x + Math.cos(a) * l * .8)} ${n1(y + Math.sin(a) * l * .8)}`, GREENS[Math.max(0, k - 2)], .9)
export const BLOOMS = [['#e0307a', '#ff7fb2', '#ffd447'], ['#ff8a1f', '#ffc24d', '#c7461a'], ['#fff6ea', '#f7c9d9', '#ffb81f'], ['#7d4fd0', '#b894f0', '#ffd447'], ['#e2362f', '#ff7a5c', '#5a1420'], ['#ffc928', '#ffe68a', '#d9641a'], ['#3f74e0', '#8fb2f8', '#fff3bf']]
/** A flower: petals in two tones round an eye. */
export const bloom = (x, y, r, k = 0) => { const [c, hi, eye] = BLOOMS[k % BLOOMS.length], o = K.R(0, 1), n = 6
  return K.range(n, i => { const a = o + i / n * 6.283; return K.fill(K.ell(n1(x + Math.cos(a) * r * .58), n1(y + Math.sin(a) * r * .58), n1(r * .5)), c) }) + K.range(n, i => { const a = o + i / n * 6.283; return K.st(`M${n1(x + Math.cos(a) * r * .35)} ${n1(y + Math.sin(a) * r * .35)}L${n1(x + Math.cos(a) * r * .8)} ${n1(y + Math.sin(a) * r * .8)}`, hi, n1(Math.max(1.2, r * .2))) }) + K.fill(K.ell(x, y, n1(r * .3)), eye) }
/** A tree crown or bush made of leaves, dark below and light where the sun falls, with a few flowers. */
const leafy = (d, [x, y, a, b]) => { const n = Math.round(Math.min(150, a * b / 15)), spots = Array.from({ length: n }, () => { const t = K.R(0, 6.283), q = Math.sqrt(K.R(0, 1)); return [x + Math.cos(t) * a * 1.12 * q, y + Math.sin(t) * b * 1.12 * q] }).sort((p, q) => q[1] - p[1])
  return K.fill(d, GREENS[0]) + spots.map(([X, Y]) => { const up = (y + b - Y) / (2 * b), k = Math.max(0, Math.min(4, Math.round(up * 3.4 + K.R(-.7, .9)))); return sprig(X, Y, K.R(-2.8, -.3), K.R(10, 15), k) }).join('') + K.range(Math.round(a / 11), () => { const t = K.R(0, 6.283), q = K.R(.2, .95); return bloom(n1(x + Math.cos(t) * a * q), n1(y + Math.sin(t) * b * q), K.R(4, 6), Math.floor(K.R(0, 7))) }) }
const puff = (d, [x, y, a, b]) => K.fill(d, '#ffffff') + K.ink(d, 1.3, { c: '#4c87a8', twice: false }) + K.st(`M${n1(x - a * .5)} ${n1(y + b * .45)}q${n1(a * .3)} ${n1(b * .3)} ${n1(a * .6)} 0M${n1(x + a * .3)} ${n1(y + b * .2)}q${n1(a * .15)} ${n1(b * .2)} ${n1(a * .3)} 0`, '#bfe3f2', 3)
const thick = w => w < 2 ? w * 1.7 : w < 4 ? w * 1.4 : w * 1.1
export const st = (d, c, w = 3) => { note(d, thick(w)); if (RICH) return K.st(map(d), vivid(c), n1((w < 2 ? w * 1.3 : w) * T[0])); return K.st(map(d), strong(c), n1(thick(w) * T[0])) }
export const fill = (d, c, o = 1) => { const b = edge(d); if (RICH && lumps.has(d)) { const [h, s] = hsl(c); if (h > 80 && h < 170 && s > .1) return leafy(d, lumps.get(d)); if (o > .8 && s < .2) return puff(d, lumps.get(d)) } if (RICH) return note(d), K.fill(map(d), b[2] - b[0] > 300 ? wash(c) : vivid(c), o); if (!(b[2] - b[0] > 400)) note(d); return K.fill(map(d), b[2] - b[0] > 300 || o < .7 ? calm(c) : strong(c), o) }
export const ink = (d, w = 2, o = {}) => st(d, o.c ?? '#7a4a3a', w)
const shift = (d, x, y) => { const old = T; T = [T[0], T[1] + x, T[2] + y]; const s = map(d); T = old; return s }
export const part = (d, c, o = {}) => { note(d); const b = edge(d), w = b[2] - b[0], h = b[3] - b[1], wide = o.ink === 0 && w > 250, col = wide ? calm(c) : strong(c), m = Math.min(w, h)
  if (RICH) { const tone = wide ? wash(c) : vivid(c); return K.part(map(d), tone, { ink: o.ink === 0 ? 0 : (o.ink ?? 2) * 1.3, lc: '#33232b', hc: '#33232b', hatch: o.hatch ?? (m > 30 && o.ink !== 0 ? 'r' : undefined),
    wax: o.wax && !SWAP[c] ? (wide ? wash(o.wax) : vivid(o.wax)) : m > 40 ? lift(tone) : undefined, on: (!wide && m > 14 && o.ink !== 0 ? K.fill(map(d), darker(tone), .7) + K.fill(shift(d, -Math.min(8, m * .09), -Math.min(6, m * .07)), tone) : '') + (o.on ?? '') }) }
  if (wide) return K.part(map(d), col, { ink: 0, on: o.on })
  // The lit shape is the part itself, moved up and to the left over a darker one: the shade follows the outline.
  const deep = m > 7 && o.ink !== 0 ? Math.min(13, m * .13) : 0
  return K.part(map(d), deep ? darker(col) : col, { ink: 0, on: (deep ? K.fill(shift(d, -deep * T[0], -deep * .8 * T[0]), col) : '') + (o.on ?? '') }) }
