// Small things that fill a scene. Each is built from several marks, never one blob. Reuse and vary them.
import { part, ink, st, fill, box, rr, ell, poly, cloud, range, R, INK } from './kit.js'
const pick = a => a[Math.floor(R(0, a.length))]
const at = (x, y, a, r) => [x + Math.cos(a) * r, y + Math.sin(a) * r].map(n => +n.toFixed(1))

/** A leaf from its base, pointing at angle a (radians), with a lit half and a vein. */
export const leaf = (x, y, a, l, w = l * .32, c = '#2f8f4e', c2 = '#57ad5c', line = .8) => {
  const t = at(x, y, a, l), m = at(x, y, a, l * .45), p = at(...m, a + 1.57, w), q = at(...m, a - 1.57, w), d = `M${x} ${y}Q${p[0]} ${p[1]} ${t[0]} ${t[1]}Q${q[0]} ${q[1]} ${x} ${y}Z`
  return part(d, c, { ink: line, on: fill(`M${x} ${y}Q${q[0]} ${q[1]} ${t[0]} ${t[1]}Z`, c2) }) + ink(`M${x} ${y}L${at(x, y, a, l * .8).join(' ')}`, .6, { twice: false })
}
/** A pot with a plant. kind: 'spiky', 'bush' or 'flowers'. x, y is the middle of the pot's foot. */
export const plant = (x, y, s = 1, pot = '#e0714a', kind = 'spiky', bloom = '#ec5b8f') => {
  const top = y - 13 * s, green = [['#2f8f4e', '#57ad5c'], ['#23784a', '#3f9a58'], ['#4e9a3b', '#83bd55']]
  const leaves = kind === 'spiky' ? range(7, i => { const g = green[i % 3]; return leaf(x + (i - 3) * 1.2 * s, top, -1.57 + (i - 3) * .36, (19 - Math.abs(i - 3) * 1.6) * s, 3.6 * s, ...g) })
    : range(11, i => { const g = green[i % 3]; return leaf(x + R(-6, 6) * s, top - R(0, 8) * s, -1.57 + R(-1.3, 1.3), R(8, 13) * s, 3.4 * s, ...g, .6) })
  const blooms = kind === 'flowers' ? range(5, i => flower(x + [-8, 0, 8, -4, 5][i] * s, top - [10, 15, 11, 6, 5][i] * s, 4.6 * s, bloom)) : ''
  return leaves + blooms + part(`M${x - 8 * s} ${top}L${x + 8 * s} ${top}L${x + 6 * s} ${y}L${x - 6 * s} ${y}Z`, pot, { ink: 1.2, hatch: 'r', on: st(`M${x - 5 * s} ${top + 5 * s}L${x - 4 * s} ${y - 3 * s}`, '#ffffff', 1.3) }) + part(rr(x - 9.5 * s, top - 2.5 * s, 19 * s, 4.5 * s, 1.5), pot, { ink: 1.1 })
}
/** An open flower: two rings of petals and an eye. No ink outline; soft things are drawn by colour. */
export const flower = (x, y, r, c, c2 = '#ffd9e4', eye = '#f5c234') => { const o = R(0, 1); return range(7, i => fill(ell(...at(x, y, i * .898 + o, r * .55), r * .5, r * .46), c)) + range(6, i => st(`M${at(x, y, i * 1.047 + o, r * .3).join(' ')}L${at(x, y, i * 1.047 + o, r * .78).join(' ')}`, c2, r * .16)) + fill(ell(x, y, r * .27), eye) + ink(`M${at(x, y, o, r * .95).join(' ')}Q${at(x, y, o + .5, r * 1.15).join(' ')} ${at(x, y, o + .9, r * .9).join(' ')}`, .6, { twice: false }) }
/** A marigold: a ball of short dabs. */
export const marigold = (x, y, r, c = '#f58a1f', c2 = '#ffb93b', d = '#d9641a') => fill(ell(x, y, r), d) + range(9, i => fill(ell(...at(x, y, i * .7, r * .68), r * .36, r * .32), c)) + range(5, i => fill(ell(...at(x, y, i * 1.26 + .4, r * .3), r * .3, r * .27), c2))
/** A hanging string of marigolds and leaves between two points, sagging by s. */
export const garland = (x0, y0, x1, y1, s, n = 12, r = 4) => range(n + 1, i => { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + s * 4 * t * (1 - t); return i % 3 === 2 ? leaf(x, y - 1, 1.57 + R(-.5, .5), r * 2.1, r * .7, '#2f8f4e', '#57ad5c', .5) : i % 2 ? marigold(x, y, r) : marigold(x, y, r, '#f5c234', '#ffe07a', '#d99a1c') })
/** A jar: glass, what is in it, a lid, a label, a shine. x, y is the middle of its foot. */
export const jar = (x, y, w, h, c, lid = '#d9343a', bits) => part(rr(x - w / 2, y - h, w, h, 2.5), '#e4f1ee', { ink: 1.1, on: fill(box(x - w / 2, y - h * .74, w, h), c) + (bits ? range(9, () => fill(ell(R(x - w * .4, x + w * .4), R(y - h * .68, y - 2), 1.1), bits)) : '') + st(`M${x - w * .28} ${y - h * .85}L${x - w * .28} ${y - h * .2}`, '#ffffff', 1.3) }) + part(rr(x - w * .56, y - h - 3.4, w * 1.12, 4.4, 1.2), lid, { ink: 1 })
/** Wall tiles: every one a slightly different shade, with pale joints. */
export const tiles = (x, y, w, h, s, shades, joint = '#8fd0c0') => range(Math.ceil(h / s), j => range(Math.ceil(w / s), i => fill(box(+(x + i * s + .5).toFixed(1), +(y + j * s + .5).toFixed(1), s - 1, s - 1), pick(shades)))) + st(range(Math.ceil(w / s) - 1, i => `M${x + (i + 1) * s} ${y}v${h}`) + range(Math.ceil(h / s) - 1, j => `M${x} ${y + (j + 1) * s}h${w}`), joint, .7)
/** Wood grain and a knot, for `on`. */
export const wood = (x, y, w, h, c = '#8f5531') => range(Math.max(2, Math.round(h / 4)), i => { const v = y + (i + .6) * h / Math.max(2, Math.round(h / 4)); return st(`M${n1(x + R(0, w * .2))} ${n1(v)}Q${n1(x + w * .5)} ${n1(v + R(-1.5, 1.5))} ${n1(x + w * R(.7, 1))} ${n1(v)}`, c, .8) })
/** A sparrow, side on, facing right (f = 1) or left (f = -1). x, y is where its feet stand. */
export const sparrow = (x, y, s = 1, f = 1) => { const X = n => +(x + n * s * f).toFixed(1), Y = n => +(y + n * s).toFixed(1)
  return ink(`M${X(-1)} ${Y(-4)}L${X(-1)} ${Y(0)}M${X(2)} ${Y(-4)}L${X(2)} ${Y(0)}`, .9, { twice: false }) + part(`M${X(-8)} ${Y(-8)}L${X(-19)} ${Y(-6)}L${X(-18)} ${Y(-3.5)}L${X(-6)} ${Y(-4)}Z`, '#5b3423', { ink: .8 })
    + part(`M${X(-10)} ${Y(-6)}Q${X(-6)} ${Y(-14)} ${X(2)} ${Y(-14)}Q${X(4)} ${Y(-20)} ${X(9)} ${Y(-18)}Q${X(13)} ${Y(-16)} ${X(11)} ${Y(-11)}Q${X(8)} ${Y(-3)} ${X(0)} ${Y(-3)}Q${X(-7)} ${Y(-3)} ${X(-10)} ${Y(-6)}Z`, '#f3e2c4', { ink: 1.1, on: fill(`M${X(-12)} ${Y(-5)}Q${X(-5)} ${Y(-16)} ${X(2)} ${Y(-15)}L${X(4)} ${Y(-22)}L${X(14)} ${Y(-20)}L${X(12)} ${Y(-15)}Q${X(6)} ${Y(-15)} ${X(3)} ${Y(-11)}Q${X(-2)} ${Y(-5)} ${X(-12)} ${Y(-5)}Z`, '#8a5432') })
    + ink(`M${X(-9)} ${Y(-6.5)}Q${X(-3)} ${Y(-6)} ${X(1)} ${Y(-10.5)}M${X(-7)} ${Y(-8)}Q${X(-3)} ${Y(-8)} ${X(0)} ${Y(-11.5)}`, .7, { twice: false }) + part(`M${X(11.5)} ${Y(-15.5)}L${X(16)} ${Y(-14)}L${X(11.5)} ${Y(-12.8)}Z`, '#f5b32b', { ink: .7 }) + fill(ell(X(8.6), Y(-15.2), .9), INK) }
// ---- trees, blossom and roofs ----
const n1 = n => +n.toFixed(1)
/** A branch or trunk from x0,y0 to x1,y1, bending toward qx,qy, tapering from width w0 to w1. */
export const limb = (x0, y0, qx, qy, x1, y1, w0, w1) => {
  const a = [], b = []
  for (let i = 0; i <= 10; i++) { const u = i / 10, v = 1 - u, x = v * v * x0 + 2 * v * u * qx + u * u * x1, y = v * v * y0 + 2 * v * u * qy + u * u * y1, dx = 2 * v * (qx - x0) + 2 * u * (x1 - qx), dy = 2 * v * (qy - y0) + 2 * u * (y1 - qy), l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * u) / 2
    a.push([n1(x - dy / l * w), n1(y + dx / l * w)]); b.unshift([n1(x + dy / l * w), n1(y - dx / l * w)]) }
  return part(poly(...a, ...b), '#6b3f35', { ink: w0 > 5 ? 1.3 : .8, on: w0 > 5 ? st(`M${x0 - w0 * .2} ${y0}Q${qx - w0 * .2} ${qy} ${x1} ${y1}`, '#93604c', w0 * .22) : '' })
}
/** A cherry blossom: five notched petals round a deep pink eye. */
export const sakura = (x, y, r, c = '#ffdbe7', d = '#f08fb3') => { const o = R(0, 1.2)
  return range(5, i => { const a = o + i * 1.257, p = (q, s) => `${n1(x + Math.cos(a + s) * r * q)} ${n1(y + Math.sin(a + s) * r * q)}`; return part(`M${x} ${y}Q${p(.8, -.75)} ${p(1.05, -.22)}L${p(.88, 0)}L${p(1.05, .22)}Q${p(.8, .75)} ${x} ${y}Z`, c, { ink: r > 5 ? .5 : 0, lc: '#b84a78' }) + st(`M${p(.2, 0)}L${p(.52, 0)}`, d, r * .13) }) + fill(ell(x, y, r * .2), '#c93a6c') + range(5, i => fill(ell(n1(x + Math.cos(o + .63 + i * 1.257) * r * .4), n1(y + Math.sin(o + .63 + i * 1.257) * r * .4), r * .08), '#f2b63c')) }
/** Colours for `foliage`: far, middle and near masses, each as [body, shade, light, brightest]. */
export const BLOSSOM = [['#e07fa6', '#c2588a', '#ef9dbd', '#f8bfd3'], ['#f09abb', '#d56d9a', '#f9bcd1', '#ffd9e5'], ['#f7b3cb', '#e588ad', '#fdd3e0', '#fff1f5']]
export const LEAVES = [['#2f7a4f', '#1f5c3d', '#479560', '#69ad68'], ['#3f9455', '#2c7446', '#5fae62', '#8cc774'], ['#5cab5c', '#3d8a4c', '#86c56c', '#b4dc85']]
export const AUTUMN = [['#b9482f', '#8f3226', '#d4673a', '#e88a45'], ['#d9682f', '#b14a28', '#eb8b3d', '#f7b04f'], ['#ee9038', '#cc6a2c', '#f8b24b', '#ffd476']]
/** Shapes for `foliage`. petals: small whole cherry flowers with notched petals, and loose single petals between them. */
export const petals = (x, y, r, c) => { const o = R(0, 6.28), f = (a, q) => `${n1(x + Math.cos(a) * r * q)} ${n1(y + Math.sin(a) * r * q)}`
  if (R(0, 1) < .3) { const a = o, p = (q, s) => f(a + s, q); return fill(`M${p(.9, 3.14)}Q${p(.95, 1.9)} ${p(1.05, .38)}L${p(.72, 0)}L${p(1.05, -.38)}Q${p(.95, -1.9)} ${p(.9, 3.14)}Z`, c) }
  return fill(`M${f(o - .63, .34)}` + range(5, i => { const a = o + i * 1.257; return `Q${f(a - .62, 1.12)} ${f(a - .2, 1.3)}L${f(a, 1.06)}L${f(a + .2, 1.3)}Q${f(a + .62, 1.12)} ${f(a + .63, .34)}` }) + 'Z', c) }
/** One mass of blossom or leaves, made of hundreds of tiny lobed dabs: shade low and behind, light on top. a, b are half its width and height. Overlap many. speck: colour of the dots between, or ''. airy: no solid body, so the sky shows between the dabs; use it for a tree standing on its own. shape: what each dab is, such as `petals`; it uses fewer, larger dabs so the shape can be seen. */
export const foliage = (x, y, a, b, [c, lo, hi, top] = BLOSSOM[1], speck = '#b53a6d', airy = false, shape) => {
  const N = a * b, f = n => +n.toFixed(1), spot = q => { const g = R(0, 6.28), k = Math.sqrt(q); return [Math.cos(g) * a * k, Math.sin(g) * b * k] }
  const put = (q0, q1, up, cols, n, r0, r1) => range(shape ? Math.ceil(n * .62) : n, () => { const [u, v] = spot(R(q0, q1)); if (shape) return shape(f(x + u), f(y + v + up * b), R(r0, r1) * 1.22, pick(cols)); return fill(cloud(f(x + u), f(y + v + up * b), R(r0, r1), R(r0, r1) * .9, 5), pick(cols)) })
  return (airy ? '' : fill(cloud(x, y, a * .74, b * .74, 11), c)) + put(.45, 1.05, .1, [lo, c], Math.round(N / 14), 2, 3.4) + put(0, .95, 0, [c, hi, c], Math.round(N / 12), 1.9, 3.2) + put(0, .7, -.22, [hi, top, hi], Math.round(N / 14), 1.7, 2.9) + put(0, .8, -.3, [top], Math.round(N / 34), 1.2, 2)
    + (speck ? range(Math.round(N / 22), () => { const [u, v] = spot(R(0, 1)); return fill(ell(f(x + u), f(y + v), .7), speck) }) : '')
}
/** A conifer in ragged tiers. x, y is the foot, h the height, w half the width. */
export const pine = (x, y, h, w) => range(6, i => { const u = i / 5, yy = y - h + u * h * .82, ww = w * (.25 + u * .75); return part(`M${x} ${n1(yy - h * .14)}Q${n1(x + ww * .5)} ${n1(yy + h * .06)} ${n1(x + ww)} ${n1(yy + h * .14)}Q${n1(x + ww * .5)} ${n1(yy + h * .22)} ${x} ${n1(yy + h * .15)}Q${n1(x - ww * .5)} ${n1(yy + h * .22)} ${n1(x - ww)} ${n1(yy + h * .14)}Q${n1(x - ww * .5)} ${n1(yy + h * .06)} ${x} ${n1(yy - h * .14)}Z`, i % 2 ? '#2f7a4f' : '#266a45', { ink: .9, hatch: 'r', on: range(7, j => st(`M${n1(x - ww + (j + .6) * ww * .28)} ${n1(yy + h * .06)}l-2 ${n1(h * .07)}`, '#5fa869', 1.1)) }) })

/** A curved, tiled roof seen from the front, as on temples and pagodas. x: its middle, y: the eave line, w: half its width there, t: half its top, h: its height. Corners sweep up by `lift`. Its ribs are close to its own colour, so it stays calm. */
export const tiledRoof = (x, y, w, t, h, { c = '#5d7f98', light = '#7e9db3', dark = '#4b6b84', lift = 8, ink: line = 1.5 } = {}) => {
  const f = n => +n.toFixed(1), e = y + 4 - lift, d = `M${x - t} ${y - h}H${x + t}C${f(x + t + w * .2)} ${f(y - h * .42)} ${f(x + w * .72)} ${f(y - h * .24)} ${x + w} ${e - 4}Q${x + w + 2} ${e - 2} ${x + w} ${e}Q${f(x + w * .6)} ${y + 4} ${x} ${y + 4}Q${f(x - w * .6)} ${y + 4} ${x - w} ${e}Q${x - w - 2} ${e - 2} ${x - w} ${e - 4}C${f(x - w * .72)} ${f(y - h * .24)} ${f(x - t - w * .2)} ${f(y - h * .42)} ${x - t} ${y - h}Z`, n = Math.round(w / 3.4)
  return part(d, c, { ink: line, hatch: [.7, .1, 1, 1], on: range(n * 2 + 1, i => { const u = i / n - 1; return st(`M${f(x + u * t)} ${y - h}Q${f(x + u * (t + w * .3))} ${f(y - h * .4)} ${f(x + u * w)} ${y + 3}`, i % 2 ? light : dark, 1.5) }) })
}
