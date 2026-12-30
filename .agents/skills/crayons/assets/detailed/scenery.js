// Pieces for places: ground, water, sky, plants, small town, small life, and things that run into the distance.
// Each one already went through a round of corrections. Use these before drawing your own, and vary size, height and spacing.
import { part, ink, st, fill, box, rr, ell, poly, cloud, range, R, move } from './kit.js'
import { leaf, foliage, LEAVES } from './props.js'
const n1 = n => +n.toFixed(1)
export const path = p => 'M' + p.map(q => q.map(n1).join(' ')).join('L'), shape = p => path(p) + 'Z'
export const steps = (a, b, n = 80) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n)

// ---- what a scene stands on, and what is behind it ----
/** The one pale strip everything stands on: low, wide, with rounded, uneven ends. y is its top; it is about 26 tall. */
export const strip = (y = 350, { x0 = 15, x1 = 385, c = '#efe3cd', wax = '#e4d4b8' } = {}) => { const w = x1 - x0, X = u => n1(x0 + w * u); return part(`M${X(.04)} ${y}Q${X(0)} ${y + 3} ${X(.003)} ${y + 11}Q${X(.01)} ${y + 20} ${X(.07)} ${y + 21}Q${X(.31)} ${y + 27} ${X(.55)} ${y + 24}Q${X(.82)} ${y + 27} ${X(.95)} ${y + 22}Q${X(1.005)} ${y + 20} ${X(1)} ${y + 11}Q${X(.99)} ${y + 1} ${X(.93)} ${y}Q${X(.5)} ${y - 5} ${X(.04)} ${y}Z`, c, { ink: 0, wax }) }
/** A body of water with soft, uneven sides and small ripples that grow toward the viewer. Let the strip cover its lower edge. */
export const water = (x0, y0, x1, y1, { c = '#86c0c8', wax = '#9bcfd3', ripple = ['#b7dfe0', '#6fb0bc', '#cdeae7', '#74b4bf'], n = 74 } = {}) => { const w = x1 - x0, h = y1 - y0, p = (u, v) => `${n1(x0 + w * u)} ${n1(y0 + h * v)}`; return part(`M${p(.08, .04)}Q${p(.28, 0)} ${p(.53, .01)}Q${p(.74, -.01)} ${p(.88, .02)}Q${p(.95, .04)} ${p(.98, .15)}Q${p(1.005, .26)} ${p(.985, .39)}Q${p(1.01, .54)} ${p(.99, .68)}Q${p(1, .87)} ${p(.95, 1)}L${p(.065, 1)}Q${p(.01, .85)} ${p(.03, .68)}Q${p(-.005, .52)} ${p(.025, .39)}Q${p(0, .24)} ${p(.04, .13)}Q${p(.05, .05)} ${p(.08, .04)}Z`, c, { ink: 0, wax }) + range(n, i => { const u = (i + .5) / n, y = y0 + h * (.04 + .92 * u ** 1.25), k = .35 + u, x = x0 + w * R(.05, .92), l = R(5, 12) * k; return st(`M${n1(x)} ${n1(y)}q${n1(l * .3)} ${n1(-1.6 * k)} ${n1(l * .55)} 0t${n1(l * .45)} ${n1(.3 * k)}`, ripple[i % ripple.length], n1(.7 + .7 * u)) }) }
/** Water that a whole scene stands on, with no strip: a pale shallow rim, then the deeper colour inside it, so the edge fades. Ripples stay level and round-ended. */
export const lake = (x0, y0, x1, y1, { rim = '#b9dfda', c = '#8cc7c4', ripple = ['#c0e4df', '#74b5b3', '#d6efe8', '#7dbcb8'] } = {}) => { const w = x1 - x0, h = y1 - y0, p = (u, v) => `${n1(x0 + w * u)} ${n1(y0 + h * v)}`
  return part(`M${p(.07, .05)}Q${p(.5, 0)} ${p(.93, .05)}Q${p(.98, .1)} ${p(.99, .25)}Q${p(1.01, .38)} ${p(1, .53)}Q${p(1.005, .7)} ${p(.97, .82)}Q${p(.905, .94)} ${p(.755, .97)}Q${p(.59, 1.03)} ${p(.415, .99)}Q${p(.23, 1)} ${p(.1, .93)}Q${p(.02, .86)} ${p(.005, .66)}Q${p(-.01, .5)} ${p(.005, .35)}Q${p(.005, .15)} ${p(.07, .05)}Z`, rim, { ink: 0, wax: '#c9e8e2' })
    + part(`M${p(.08, .045)}Q${p(.5, 0)} ${p(.92, .045)}Q${p(.955, .11)} ${p(.96, .25)}Q${p(.98, .34)} ${p(.97, .45)}Q${p(.98, .6)} ${p(.963, .7)}Q${p(.94, .85)} ${p(.845, .88)}Q${p(.78, .945)} ${p(.65, .94)}Q${p(.54, .985)} ${p(.42, .95)}Q${p(.28, .97)} ${p(.19, .9)}Q${p(.08, .89)} ${p(.04, .73)}Q${p(.017, .63)} ${p(.03, .52)}Q${p(.012, .4)} ${p(.033, .28)}Q${p(.035, .12)} ${p(.08, .045)}Z`, c, { ink: 0, wax: '#a0d3cd' })
    + [[.13, .94, 22], [.31, .985, 26], [.54, .99, 30], [.76, .94, 26]].map(([u, v, l]) => st(`M${n1(x0 + w * u - l)} ${n1(y0 + h * v)}q${l * .5} -1.5 ${l} 0t${l} 0`, '#e3f4f0', 1.5)).join('')
    + range(60, i => { const u = (i + .5) / 60, y = y0 + h * (.1 + .76 * u ** 1.1), l = R(6, 14) * (.4 + u * .8), x = x0 + w * R(.09, .84); return st(`M${n1(x)} ${n1(y)}q${n1(l * .3)} ${n1(-1.4 * (.4 + u))} ${n1(l * .55)} 0t${n1(l * .45)} .3`, ripple[i % 4], n1(.8 + .7 * u)) }) }
/** A broken reflection under something: x its middle, y its waterline, w half its width, h how far down. tones: darkest first, the last is a hint of the thing's own colour. */
export const mirror = (x, y, w, h = 20, tones = ['#55908f', '#6aa7a4', '#b99f74']) => range(30, i => { const u = i / 30, q = x + R(-1, 1) * w * (1 - u * .35), l = Math.min(w * .5, R(8, 24)) * (1 - u * .4); return st(`M${n1(q - l)} ${n1(y + u * h)}q${n1(l * .5)} -1.3 ${n1(l)} 0t${n1(l)} 0`, u < .35 ? tones[0] : i % 3 ? tones[1] : tones[2], n1(2 - u * .7)) })
/** A low sun. With `lake`, its broken light on water from its foot down to that y. */
export const sun = (x, y, r, lake, c = '#ffbf97', wax = '#ffd2b0') => part(ell(x, y, r), c, { ink: 0, wax }) + (lake ? glow(x, y + r - 3, lake) : '')
export const glow = (x, y0, y1) => range(Math.round((y1 - y0) / 5.6), i => { const y = y0 + i * 5.6, l = R(5, 11) * (.7 + i * .035), q = x + R(-1, 1) * (8 + i * .7); return st(`M${n1(q - l)} ${n1(y)}q${n1(l)} -1.2 ${n1(l * 2)} 0`, i % 3 ? '#ffd3b4' : '#ffe6cf', n1(1 + i * .03)) })
/** A soft flat-bottomed cloud. a is half its width. Two of different tones overlapping look best. */
export const drift = (x, y, a, c = '#dfeaee') => fill(`M${x - a} ${y + 2}Q${x - a - 3} ${y - 2} ${x - a * .6} ${y - 2}Q${x - a * .3} ${y - 7} ${x} ${y - 4}Q${x + a * .4} ${y - 7} ${x + a * .6} ${y - 1}Q${x + a + 3} ${y - 1} ${x + a} ${y + 2}Q${x} ${y + 4} ${x - a} ${y + 2}Z`, c)
/** A pale, far city. x: left end, y: its ground, heights: one number per building. */
export const skyline = (x, y, heights) => { const C = [['#d9c0d0', '#c6a9bf'], ['#bccbdc', '#a5b8ce'], ['#f0cfc3', '#dfb5ac'], ['#c9c2da', '#b3abc9']]; return heights.map((h, i) => { const w = [8, 7, 9, 7, 8, 6][i % 6], t = y - h, [c, d] = C[i % 4], s = part(i % 5 === 3 ? shape([[x, y + 1], [x, t + 3], [x + w * .5, t], [x + w, t + 3], [x + w, y + 1]]) : box(x, t, w, h + 1), c, { ink: .65, lc: '#9a8aa3', on: fill(box(n1(x + w * .64), t, w, h + 2), d) + range(Math.floor(h / 4.5) - 1, r => [.16, .42].map(u => R(0, 1) < .75 ? fill(box(n1(x + w * u), n1(t + 4 + r * 4.4), 1.2, 1.7), R(0, 1) < .65 ? '#fff0c0' : '#9fb0c6') : '').join('')) }); x += w + (i % 3 ? .6 : 2); return s }).join('') }
/** A small far house. x, y: its left foot. */
export const house = (x, y, w, h, roof) => part(box(x, y - h, w, h), '#fdf0d6', { ink: .8, on: fill(box(x + w * .2, y - h * .65, w * .2, h * .32), '#fbd57c') + fill(box(x + w * .6, y - h * .65, w * .2, h * .32), '#fbd57c') }) + part(poly([x - 1.500, y - h], [x + w * .22, y - h - 4.500], [x + w * .78, y - h - 4.500], [x + w + 1.500, y - h]), roof, { ink: .8 })

// ---- plants ----
/** A pointed leaf for `foliage`: use it for every green bush and tree, so it reads as leaves and not as blobs. */
export const blade = (x, y, r, c) => { const a = -1.57 + R(-1.1, 1.1), p = (u, v) => `${n1(x + r * (u * Math.cos(a) - v * Math.sin(a)))} ${n1(y + r * (u * Math.sin(a) + v * Math.cos(a)))}`; return fill(`M${p(-1.2, 0)}Q${p(-.1, -.95)} ${p(1.4, 0)}Q${p(-.1, .95)} ${p(-1.2, 0)}Z`, c) }
/** A leafy bush. t: 0 dark, 1 middle, 2 light. Build a clump from three or four that overlap, darkest at the back and top. */
export const bush = (x, y, a, b, t = 1) => foliage(x, y, a, b, LEAVES[t], '', false, blade)
/** A tiny far bush: a soft body and a few dabs. */
export const shrub = (x, y, a, b, t) => { const [c, lo, hi, top] = LEAVES[t]; return fill(cloud(x, y, a * .8, b * .8, 8), c) + range(5, i => st(`M${n1(x - a * .7 + i * a * .35)} ${n1(y + b * R(.1, .7))}l1.200 -1.800`, lo, 1.300)) + range(6, i => st(`M${n1(x - a * .65 + i * a * .24)} ${n1(y - b * R(.1, .75))}l1.200 -1.500`, i % 2 ? hi : top, 1.300)) }
/** A tuft of grass, for softening an edge. */
export const tuft = (x, y, k = 0) => range(5, i => leaf(x + i * 2 - 4, y, -1.57 + (i - 2) * .32, R(6, 9), 1.5, k ? '#6fae72' : '#5a9d66', '#93c587', 0))
const G = [['#3f8a5a', '#5dA36a'], ['#5aa066', '#86bf78'], ['#2f7a55', '#4c9764']]
const trunk = (x, y, X, Y, w) => { const L = steps(0, 1, 10).map(u => { const v = 1 - u, q = x + (X - x) * .1; return [v * v * x + 2 * v * u * q + u * u * X, y + (Y - y) * u, w * (1 - .35 * u) / 2 * (u < .05 ? 1.35 : 1)] })
  return part(shape([...L.map(([a, b, c]) => [a - c, b]), ...L.reverse().map(([a, b, c]) => [a + c, b])]), '#b08263', { ink: .9, lc: '#6a4a40', on: range(9, i => { const [a, b, c] = L[i + 1]; return st(`M${n1(a - c)} ${n1(b)}q${n1(c)} 1 ${n1(2 * c)} 0`, '#936a50', .8) }) }) }
const frond = (x, y, a, l, [c, hi]) => { const q = steps(.04, 1, 13).map(u => [x + Math.cos(a) * l * u, y + Math.sin(a) * l * u * .8 + l * .62 * u * u]); let up = '', lo = ''
  q.slice(1).forEach((p, i) => { const b = q[i], h = Math.atan2(p[1] - b[1], p[0] - b[0]), m = l * .3 * Math.sin(Math.PI * Math.min(1, (i + 2.5) / 15)) + 1.2; [-1, 1].forEach(s => { const g = h + s * .85, d = `M${n1(p[0])} ${n1(p[1])}Q${n1(p[0] + m * .6 * Math.cos(g))} ${n1(p[1] + m * .6 * Math.sin(g))} ${n1(p[0] + m * Math.cos(g))} ${n1(p[1] + m * Math.sin(g) + m * .18)}`; if (s * Math.cos(h) < 0) up += d; else lo += d }) })
  return st(lo, c, 1.5) + st(up, hi, 1.4) + st(path(q), c, 1.1) }
/** A coconut palm. x, y: foot. X, Y: crown. r: length of a frond. */
export const coconut = (x, y, X, Y, r) => trunk(x, y, X, Y, r * .13) + [-2.75, -.4, -3.3, .15, -2.2, -.95, -1.55].map((a, i) => frond(X, Y, a + R(-.08, .08), r * R(.9, 1.05), G[i % 3])).join('') + [[-2.4, 1.6], [2.1, 1.2], [.3, 3.2]].map(([a, b]) => fill(ell(n1(X + a), n1(Y + b), 1.5, 1.7), '#a9743c')).join('')
const fan = (x, y, a, r, [c, hi]) => fill(shape([[x, y], ...steps(-1.25, 1.25, 12).map((e, i) => [x + r * (i % 2 ? .72 : 1) * Math.cos(a + e), y + r * (i % 2 ? .72 : 1) * Math.sin(a + e)])]), c) + st(steps(-.95, .95, 5).map(e => path([[x + r * .2 * Math.cos(a + e), y + r * .2 * Math.sin(a + e)], [x + r * .78 * Math.cos(a + e), y + r * .78 * Math.sin(a + e)]])).join(''), hi, .8)
/** A palmyra (toddy) palm with a round head of fans. */
export const toddy = (x, y, X, Y, r) => trunk(x, y, X, Y, r * .3) + [2.7, .45, 1.9, 1.2, 3.3, -.1, -2.6, -.55, -2, -1.1, -1.55].map((a, i) => fan(n1(X + r * .16 * Math.cos(a)), n1(Y + r * .16 * Math.sin(a)), a, r * R(.84, 1), G[i % 3])).join('') + [[-2.5, 1], [-.7, 0], [-1.6, 1]].map(([a, g]) => fan(X, n1(Y + r * .2), a, r * .66, [g ? '#6fae6a' : '#5aa066', '#a5d088'])).join('')
/** A tall coconut palm, for r from about 24 to 45: slim fronds with gaps, uneven nuts. far: pale, with no line, for the row behind. For small ones up to 20 use `coconut`. */
const NEAR = [['#2f7f4f', '#5fae5c'], ['#3f9354', '#84c266'], ['#27704a', '#4c9c58']], FAR = [['#8fbf9d', '#abd2ab'], ['#9cc9a4', '#bcdcb2'], ['#85b698', '#a2cba6']]
const plume = (x, y, a, l, [c, hi], w) => {
  const N = Math.round(6 + l * .29), q = steps(.03, 1, N).map(u => [x + Math.cos(a) * l * u, y + Math.sin(a) * l * u * .85 + l * .6 * u * u]); let up = '', lo = ''
  q.slice(1).forEach((p, i) => { const b = q[i], h = Math.atan2(p[1] - b[1], p[0] - b[0]), m = l * .25 * Math.sin(Math.PI * Math.min(1, (i + 2.5) / (N + 3))) + 1.5
    for (const s of [-1, 1]) { const g = h + s * .8, d = `M${n1(p[0])} ${n1(p[1])}Q${n1(p[0] + m * .6 * Math.cos(g))} ${n1(p[1] + m * .6 * Math.sin(g))} ${n1(p[0] + m * Math.cos(g))} ${n1(p[1] + m * Math.sin(g) + m * .3)}`; if (s * Math.cos(h) < 0) up += d; else lo += d } })
  return st(lo, c, w) + st(up, hi, w * .92) + st(path(q), hi, w * .8) }
export const palm = (x, y, X, Y, r, far) => {
  const w = r * (far ? .1 : .125), L = steps(0, 1, 14).map(u => { const v = 1 - u, q = x + (X - x) * .15; return [v * v * x + 2 * v * u * q + u * u * X, y + (Y - y) * u, w * (1 - .4 * u) / 2 * (u < .04 ? 1.5 : 1)] })
  const trunk = part(shape([...L.map(([a, b, c]) => [a - c, b]), ...[...L].reverse().map(([a, b, c]) => [a + c, b])]), far ? '#c9b8a0' : '#b58a68', { ink: far ? 0 : 1, lc: '#7a5a4a', on: far ? '' : range(18, i => { const y1 = y + (Y - y) * (i + .5) / 18, k = L[Math.min(14, Math.round((i + .5) / 18 * 14))]; return st(`M${n1(k[0] - k[2])} ${n1(y1)}q${n1(k[2])} 1.2 ${n1(2 * k[2])} 0`, '#97704f', .8) }) + st(path(L.map(([a, b, c]) => [a - c * .45, b])), '#d0a884', 1.1) })
  const G = far ? FAR : NEAR, A = far ? [-3.4, .3, -2.75, -.4, -2.2, -.95, -1.55] : [-3.65, .5, -3.2, .05, -2.75, -.42, -2.3, -.86, -1.85, -1.3]
  return trunk + A.map((a, i) => plume(X, Y, a + R(-.13, .13), r * R(.82, 1.12), G[i % 3], far ? 1.2 : 1.4)).join('')
    + (far ? '' : [[-4, 2.4], [3.8, 1.8], [-1.2, 4.6], [2.6, 6], [-5.4, 6]].slice(0, r > 41 ? 5 : r > 30 ? 4 : 3).map(([a, b], i) => part(ell(n1(X + a * (Math.round(X) % 4 ? 1 : -1) + R(-.7, .7)), n1(Y + b + R(-.8, .8)), 2.3, 2.7), R(0, 1) < .45 ? '#d99a3c' : '#c3b04a', { ink: .6, lc: '#7a5a3a' })).join('')) }
const broad = (x, y, a, l, w, c, hi) => { const q = steps(0, 1, 12).map(u => [x + Math.cos(a) * l * u, y + Math.sin(a) * l * u + l * .5 * u * u]), side = k => q.map(([X, Y], i) => { const b = q[Math.max(0, i - 1)], e = q[Math.min(12, i + 1)], h = Math.atan2(e[1] - b[1], e[0] - b[0]) + k * 1.57, m = w * Math.sin(Math.PI * Math.min(1, (i + 1) / 13)) * (i % 4 === 3 ? .72 : 1); return [X + Math.cos(h) * m, Y + Math.sin(h) * m] }); return fill(shape([...side(1), ...side(-1).reverse()]), c) + fill(shape([...side(-1), ...[...q].reverse()]), hi) + st(path(q), '#cfe49a', .9) }
/** A banana plant. s: size (1 is about 35 tall). */
export const banana = (x, y, s) => part(poly([x - 2 * s, y], [x - 1.3 * s, y - 14 * s], [x + 1.3 * s, y - 14 * s], [x + 2 * s, y]), '#a9b871', { ink: .7, lc: '#5d7d45' }) + [-2.75, -.45, -2.2, -1, -1.75, -1.35].map((a, i) => broad(x, y - 13 * s, a, R(18, 23) * s, 3 * s, i % 2 ? '#58a74f' : '#469848', i % 2 ? '#86c65e' : '#6fb858')).join('')
/** A loose cherry petal at angle a. */
export const petal = (x, y, a, c = '#f9bcd1') => { const p = (u, v) => `${n1(x + u * Math.cos(a) - v * Math.sin(a))} ${n1(y + u * Math.sin(a) + v * Math.cos(a))}`; return fill(`M${p(-3, 0)}Q${p(-.5, -2.600)} ${p(2.900, -1)}L${p(2, 0)}L${p(2.900, 1)}Q${p(-.5, 2.200)} ${p(-3, 0)}Z`, c) }

// ---- small life ----
/** A fishing boat. x, y: its waterline. k: size. */
export const boat = (x, y, k, c) => st(`M${n1(x - 7 * k)} ${n1(y + 2.6 * k)}h${n1(15 * k)}M${n1(x - 4 * k)} ${n1(y + 4.6 * k)}h${n1(9 * k)}`, '#66a8b5', .9) + ink(`M${x} ${n1(y - 3 * k)}V${n1(y - 14 * k)}`, .8, { twice: false }) + fill(shape([[x + .4, y - 14 * k], [x + 6 * k, y - 12.4 * k], [x + .4, y - 10.8 * k]]), '#f29a4a') + part(box(n1(x - 6 * k), n1(y - 6.4 * k), 5 * k, 4.6 * k), '#fff1d6', { ink: .7 }) + part(shape([[x - 9 * k, y - 2.6 * k], [x + 10.5 * k, y - 4 * k], [x + 7 * k, y + 2 * k], [x - 7 * k, y + 2 * k]]), c, { ink: .8, on: st(`M${n1(x - 9 * k)} ${n1(y - 1.2 * k)}L${n1(x + 10 * k)} ${n1(y - 2.4 * k)}`, '#fbe3b4', 1.1 * k) })
/** A large bird gliding, seen from below. k: size (1 is 54 wide), a: tilt. */
export const raptor = (x, y, k, a) => { const p = ([u, v]) => [x + k * (u * Math.cos(a) - v * Math.sin(a)), y + k * (u * Math.sin(a) + v * Math.cos(a))], half = [[1.6, -6], [6, -8.5], [12, -10], [19, -8], [27, -3], [23.5, -3], [26, .6], [21.5, -.4], [23, 3.4], [18.5, 1.6], [18.5, 4.8], [13, 2.6], [7, 3.2], [2.6, 3]], m = half.map(([u, v]) => [-u, v]), sm = (h, q) => h.map(([u, v]) => [u * q, v * q - 1])
  return part(shape([...half, [2, 8], [5.4, 14.5], [0, 12.6], [-5.4, 14.5], [-2, 8], ...m.reverse()].map(p)), '#8a5b45', { ink: .9, on: [1, -1].map(s => fill(shape([[s * 3, -5], [s * 12, -7.6], [s * 18, -5.6], [s * 10, -3], [s * 3, -1.6]].map(p)), '#a97a5b') + st([[15, 1], [18.5, 0], [11, 1.4], [7, 1.6]].map(([u, v]) => path([p([s * u, v - 3]), p([s * (u + .8), v + 1.2])])).join(''), '#6b4335', .7)).join('') })
    + part(shape([[-1.9, -5], [-1.5, -9], [0, -10.6], [1.5, -9], [1.9, -5]].map(p)), '#b98a66', { ink: .8 }) + fill(shape([[-.8, -10], [0, -12.4], [.8, -10]].map(p)), '#f1b24a') }
/** Water hyacinth or lily mat. n: leaves across. blooms: [offset, height] for each flower. */
export const hyacinth = (x, y, s, n, blooms) => fill(cloud(x, y, n * 3.3 * s, 4 * s, 10), '#3a8455') + range(n * 2, i => { const u = (i % n + .5) / n - .5, X = x + u * n * 6 * s + R(-2, 2), Y = y + (i < n ? -1 : 2.5) * s; return leaf(n1(X), n1(Y), -1.57 + u * 1.5 + R(-.35, .35), R(7, 10.5) * s, 4.6 * s, i < n ? '#3f9455' : '#5cab58', i < n ? '#62b062' : '#93cf74', 0) })
  + blooms.map(([a, h]) => st(`M${x + a} ${y - 2}V${y - h}`, '#6aa85a', 1.2) + range(7, i => fill(ell(n1(x + a + (i % 2 ? 1.9 : -1.9) * (1 - i * .08)), n1(y - h + 5 - i * 1.5), 2, 1.7), i % 3 ? '#b79be6' : '#d3c0f4')) + fill(ell(x + a, y - h + 1, .8), '#f5c234')).join('')
/** A white egret standing. x, y: its feet. f: 1 looks right, -1 left. 39 tall. */
export const egret = (x, y, k = 1, f = 1) => { const X = n => n1(x + n * k * f), Y = n => n1(y + n * k); return ink(`M${X(-1)} ${Y(-12)}L${X(-1.5)} ${Y(0)}M${X(2)} ${Y(-12)}L${X(2.5)} ${Y(0)}`, 1.1, { twice: false }) + part(`M${X(-13)} ${Y(-11)}Q${X(-6)} ${Y(-22)} ${X(3)} ${Y(-21)}Q${X(8)} ${Y(-24)} ${X(5)} ${Y(-29)}Q${X(1)} ${Y(-35)} ${X(6)} ${Y(-38)}Q${X(11)} ${Y(-39)} ${X(11)} ${Y(-35)}Q${X(5)} ${Y(-35)} ${X(8)} ${Y(-30)}Q${X(12)} ${Y(-22)} ${X(5)} ${Y(-14)}Q${X(-2)} ${Y(-9)} ${X(-13)} ${Y(-11)}Z`, '#fffdf6', { ink: 1, lc: '#7d8a94', on: st(`M${X(-10)} ${Y(-12)}Q${X(-3)} ${Y(-13)} ${X(2)} ${Y(-18)}`, '#d3dde2', 1.6) }) + part(`M${X(10.6)} ${Y(-37)}L${X(18)} ${Y(-34.600)}L${X(10.600)} ${Y(-34.800)}Z`, '#f2b233', { ink: .6 }) + fill(ell(X(8.600), Y(-36.600), .7), '#3b2b30') }
/** A kingfisher looking left. x, y: its feet. */
export const kingfisher = (x, y) => part(`M${x + 5} ${y - 4}L${x + 11} ${y + 1}L${x + 7} ${y + 2}Z`, '#2374b0', { ink: .6 }) + part(`M${x - 4} ${y - 14}Q${x + 3} ${y - 16} ${x + 4} ${y - 10}Q${x + 9} ${y - 6} ${x + 6} ${y - 1}Q${x} ${y + 1} ${x - 3} ${y - 3}Q${x - 6} ${y - 8} ${x - 4} ${y - 14}Z`, '#a8553a', { ink: .8, on: fill(`M${x} ${y - 9}Q${x + 10} ${y - 9} ${x + 9} ${y + 2}H${x + 3}Q${x + 4} ${y - 5} ${x} ${y - 9}Z`, '#2f9ad0') + fill(ell(x - 3.500, y - 7, 2.600, 3.400), '#fffaf0') }) + part(`M${x - 4} ${y - 13}L${x - 13} ${y - 11}L${x - 4} ${y - 10}Z`, '#e2482f', { ink: .6 }) + fill(ell(x - 1.500, y - 12.500, .8), '#3b2b30')
/** A small car from the side. x, y: on the road. a: the road's slope in radians. k: size (1 is 10 long). */
export const car = (x, y, k, c, a = 0) => { const p = (u, v) => [x + k * (u * Math.cos(a) + v * Math.sin(a)), y + k * (u * Math.sin(a) - v * Math.cos(a))]
  return part(shape([p(-3, 2.6), p(-2, 5), p(1.6, 5), p(3, 2.6)]), '#cfe3ea', { ink: .7 }) + part(shape([p(-5, .6), p(-5, 2.6), p(-3.4, 3), p(3.4, 3), p(5.2, 2.2), p(5.2, .6)]), c, { ink: .8 }) + [-3, 3].map(u => fill(ell(...p(u, .5).map(n1), n1(k * 1.05)), '#4b4350') + fill(ell(...p(u, .5).map(n1), n1(k * .4)), '#d8d3cc')).join('') }
const STONE = '#d3ccbf', PALE = '#e4decf'
/** A lit stone garden lantern. x: middle, y: foot. 55 tall. */
export const lantern = (x, y) => part(rr(x - 10, y - 5, 20, 5.500, 1.500), STONE, { ink: 1, hatch: 'r' }) + part(`M${x - 4} ${y - 5}Q${x - 2.600} ${y - 14} ${x - 3.600} ${y - 23}H${x + 3.600}Q${x + 2.600} ${y - 14} ${x + 4} ${y - 5}Z`, PALE, { ink: 1, hatch: 'r' })
  + part(`M${x - 9} ${y - 27}H${x + 9}L${x + 5} ${y - 22}H${x - 5}Z`, STONE, { ink: 1 }) + fill(ell(x, y - 33.500, 13, 10), '#ffe7a3', .28)
  + part(box(x - 6, y - 39, 12, 12), PALE, { ink: 1 }) + part(rr(x - 3.600, y - 37, 7.200, 8.500, 1.500), '#ffd36b', { ink: .8, on: st(`M${x} ${y - 38}v10`, '#fff3cf', 1) })
  + part(`M${x - 14} ${y - 38}Q${x - 6} ${y - 41} ${x - 3.500} ${y - 48}H${x + 3.500}Q${x + 6} ${y - 41} ${x + 14} ${y - 38}Q${x + 15} ${y - 36.500} ${x + 12} ${y - 36.500}H${x - 12}Q${x - 15} ${y - 36.500} ${x - 14} ${y - 38}Z`, STONE, { ink: 1.200, hatch: 'r', on: st(`M${x - 9} ${y - 39}Q${x - 5} ${y - 41.500} ${x - 3} ${y - 46}`, '#eeeadf', 1.500) }) + part(`M${x} ${y - 55}Q${x + 4} ${y - 51} ${x + 2.500} ${y - 47.500}H${x - 2.500}Q${x - 4} ${y - 51} ${x} ${y - 55}Z`, PALE, { ink: .9 })
  + st(`M${x - 9} ${y - 2}h4M${x - 2.500} ${y - 8}h2`, '#9fb68a', 1.400)
/** A wooden bench with a cup of tea. x, y: left foot, w: length. */
export const bench = (x, y, w) => [x + 6, x + w - 11].map(q => part(poly([q, y - 13], [q + 5, y - 13], [q + 5.500, y], [q - .5, y]), '#8f5a3c', { ink: .9 })).join('') + st(`M${x + 10} ${y - 6}H${x + w - 10}`, '#9d6644', 2)
  + part(rr(x, y - 17.500, w, 5, 1.500), '#b9805a', { ink: 1.100, on: st(`M${x + 4} ${y - 15.800}H${x + w * .6}M${x + w * .5} ${y - 14}H${x + w - 5}`, '#cc9871', 1) })
  + part(`M${x + 8} ${y - 23}h7l-1 5.500h-5Z`, '#8fb0a0', { ink: .8 }) + st(`M${x + 10} ${y - 26}q-1.500 -2 0 -4t0 -4`, '#d9d5cd', 1)

// ---- roads, bridges, rivers and rails that run into the distance ----
/**
 * Flat bands that narrow as they go away. plan: points [x, depth] from near to far; depth 100 is close, 1200 is the horizon. Heights are above the ground or water.
 * spot(t, off, z): the place on the page of point t of the plan (0 is its first point), `off` to the right, z high. size(t): how large one unit is drawn there.
 * band(a, b, o0, z0, o1, z1): the outline of a surface from t = a to b. edge(a, b, off, z): one long line for `ink`.
 * eye: how high the viewer is. Raise it if the surface looks too thin. off may be a function of t, for roads that part around something.
 * Draw the far part first. Past about size 1.2 leave out lane marks and draw one line per side: many lines closing in turn dark.
 */
export const away = (plan, { eye = 60, horizon = 200, f = 330 } = {}) => {
  const last = plan.length - 1, val = (o, t) => typeof o === 'function' ? o(t) : o
  const at = t => { t = Math.max(0, Math.min(last, t)); const i = Math.min(last - 1, Math.floor(t)), u = t - i, g = k => plan[Math.max(0, Math.min(last, k))], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]
    return [0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u ** 3)) }
  const right = t => { const a = at(t - .02), b = at(t + .02), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] }
  const spot = (t, off = 0, z = 0) => { const p = at(t), r = right(t), o = val(off, t), y = p[1] + r[1] * o; return [200 + f * (p[0] + r[0] * o) / y, horizon + f * (eye - z) / y] }
  return { spot, size: t => f / at(t)[1], band: (a, b, o0, z0, o1, z1) => shape([...steps(a, b).map(t => spot(t, o0, z0)), ...steps(b, a).map(t => spot(t, o1, z1))]), edge: (a, b, off, z) => path(steps(a, b).map(t => spot(t, off, z))) }
}

const f = n => +n.toFixed(1)
/** An Indian paper kite on its string. x, y: its middle; r: half its height; a: its tilt; X, Y: where the string is tied. It moves as `wind`, turning round the knot; `WIND` is its motion. */
export const paperKite = (x, y, r, a, c, c2, X, Y, delay = 0) => { const p = (u, v) => [f(x + r * (u * Math.cos(a) - v * Math.sin(a))), f(y + r * (u * Math.sin(a) + v * Math.cos(a)))], j = (...q) => p(...q).join(' ')
  return move('wind', st(`M${j(0, .1)}Q${f((x + X) / 2 - (X - x) * .3)} ${f((y + Y) / 2 + 14)} ${X} ${Y}`, '#fffaf0', 1.1) + ink(`M${j(0, .1)}Q${f((x + X) / 2 - (X - x) * .3)} ${f((y + Y) / 2 + 14)} ${X} ${Y}`, .9, { twice: false, c: '#a4604e' })
    + part(poly(p(0, .8), p(.3, 1.28), p(-.3, 1.28)), c2, { ink: .9 })
    + part(`M${j(0, -1)}L${j(.95, -.05)}L${j(0, 1)}L${j(-.95, -.05)}Z`, c, { ink: 1.3, on: fill(poly(p(0, -1), p(.95, -.05), p(0, 1)), c2) + fill(ell(...p(0, -.1), f(r * .26)), '#fff3e4') }) + ink(`M${j(0, -1)}L${j(0, 1)}M${j(-.95, -.05)}Q${j(0, -.75)} ${j(.95, -.05)}`, .9, { twice: false }), X, Y, delay) }
export const WIND = `
.t:hover .wind{animation:wind 4s steps(5) infinite}
@keyframes wind{0%,100%{transform:none}14%{transform:rotate(5deg)}32%{transform:rotate(-4deg)}50%{transform:rotate(3deg)}66%{transform:rotate(-1.5deg)}80%{transform:none}}
`
/** A striped shop awning. x, y: its top left; w: width at the top. */
export const awning = (x, y, w, c, wax, { n = 5, h = 15, flare = 5, c2 = '#fff3e4' } = {}) => range(n, i => { const a = x + i * w / n, b = w / n, A = x - flare + i * (w + 2 * flare) / n, B = (w + 2 * flare) / n; return part(`M${f(a)} ${y}H${f(a + b)}L${f(A + B)} ${y + h}q${f(-B / 2)} ${f(h * .5)} ${f(-B)} 0Z`, i % 2 ? c2 : c, { ink: 1, wax: i % 2 ? '#f6dfc4' : wax }) })
/** A pottery jug with a painted band. x, y: its foot; k: size, 14 tall at 1. */
export const jug = (x, y, k, c, c2) => { const q = (u, v) => `${f(x + u * k)} ${f(y - v * k)}`; return part(`M${q(-3, 0)}Q${q(-8, 6)} ${q(-2, 10)}L${q(-3.5, 14)}L${q(3.5, 14)}L${q(2, 10)}Q${q(8, 6)} ${q(3, 0)}Z`, c, { ink: .8, on: st(`M${q(-6, 5)}Q${q(0, 3.500)} ${q(6, 5)}`, c2, f(2 * k)) }) }
/** A pigeon. x, y: its feet; s: size, negative to look left. */
export const pigeon = (x, y, s) => { const X = n => f(x + n * s), Y = n => f(y + n * Math.abs(s)); return st(`M${X(0)} ${Y(-2)}V${Y(1)}M${X(2)} ${Y(-2)}V${Y(1)}`, '#d9637a', 1) + part(`M${X(-9)} ${Y(-3)}Q${X(-2)} ${Y(-10)} ${X(4)} ${Y(-9)}Q${X(5)} ${Y(-14)} ${X(8)} ${Y(-13.5)}Q${X(11)} ${Y(-13)} ${X(9.5)} ${Y(-9)}Q${X(8)} ${Y(-2)} ${X(1)} ${Y(-1.5)}Q${X(-3)} ${Y(-1.5)} ${X(-9)} ${Y(-3)}Z`, '#8f9bb0', { ink: .9, on: fill(ell(X(7), Y(-9), 2.6 * Math.abs(s)), '#5e9a94') + st(`M${X(-5)} ${Y(-4)}Q${X(0)} ${Y(-4)} ${X(3)} ${Y(-7)}`, '#66718a', 1.3) }) + st(`M${X(10)} ${Y(-11.5)}l${f(2 * s)} .6`, '#f5c234', 1.2) }
