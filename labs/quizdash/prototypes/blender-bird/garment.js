// Cloth, strings and feathers. Everything is simulated as points in the world, so it swings,
// drags and settles from the bird's real movement instead of a drawn animation.
import * as THREE from 'three'
import {normals} from './normals.js'
export const STEP = 1 / 120
const V = () => new THREE.Vector3(), clamp = THREE.MathUtils.clamp, a_ = V(), b_ = V(), c_ = V(), d_ = V(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), Q3 = new THREE.Quaternion(), M1 = new THREE.Matrix4()
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const bump = (x, w) => Math.exp(-((x / w) ** 2))

/** A grid of cloth points, wrapped into a tube. Subclasses say where the cloth wants to rest. */
class Grid {
  constructor(cols, rows, o) { Object.assign(this, {cols, rows, damp: .955, give: 1.05, max: .2, fall: .0006}, o); const n = cols * rows; this.p = new Float32Array(n * 3); this.o = new Float32Array(n * 3); this.q = new Float32Array(n * 3); this.lh = new Float32Array(n); this.lv = new Float32Array(n); this.fresh = true }
  settle() { this.p.set(this.q); this.o.set(this.q); this.fresh = false }
  measure() { const {cols: C, rows: R, q} = this; const L = (i, j) => Math.hypot(q[i] - q[j], q[i + 1] - q[j + 1], q[i + 2] - q[j + 2]); for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const i = r * C + c; this.lh[i] = L(i * 3, (r * C + (c + 1) % C) * 3); this.lv[i] = r < R - 1 ? L(i * 3, (i + C) * 3) : 0 } }
  step(pull, wind) {
    if (this.fresh) this.settle(); const {cols: C, rows: R, p, o, q} = this
    for (let r = 0; r < R; r++) { const k = pull(r / (R - 1)); for (let c = 0; c < C; c++) { const i = (r * C + c) * 3; for (let x = 0; x < 3; x++) { const v = (p[i + x] - o[i + x]) * this.damp; o[i + x] = p[i + x]; p[i + x] += v + (q[i + x] - p[i + x]) * k } p[i + 1] -= this.fall * (1 - k); p[i] += wind * (1 - k) } }
    const pullIn = (i, j, L, wi, wj) => { const dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], dz = p[j + 2] - p[i + 2], d = Math.hypot(dx, dy, dz) || 1e-6, m = d > L * this.give ? L * this.give : d < L * .62 ? L * .62 : d; if (m === d) return; const s = (d - m) / d; p[i] += dx * s * wi; p[i + 1] += dy * s * wi; p[i + 2] += dz * s * wi; p[j] -= dx * s * wj; p[j + 1] -= dy * s * wj; p[j + 2] -= dz * s * wj }
    for (let n = 0; n < 2; n++) for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const i = r * C + c; pullIn(i * 3, (r * C + (c + 1) % C) * 3, this.lh[i], .5, .5); if (r < R - 1) pullIn(i * 3, (i + C) * 3, this.lv[i], r ? .5 : 0, r ? .5 : 1) }
    for (let i = 0; i < p.length; i += 3) { const dx = p[i] - q[i], dy = p[i + 1] - q[i + 1], dz = p[i + 2] - q[i + 2], d = Math.hypot(dx, dy, dz); if (d > this.max) { const s = this.max / d; p[i] = q[i] + dx * s; p[i + 1] = q[i + 1] + dy * s; p[i + 2] = q[i + 2] + dz * s } }
  }
}
/** The body of the hoodie. The detailed model follows this cage and gathers where the cage is squeezed. */
export class Torso extends Grid {
  constructor() { super(40, 11, {max: .09}); this.drift = [V(), V()]; this.rest = new Float32Array(this.p.length); this.half = new Uint16Array(40 * 11 * 4)
    for (let r = 0; r < 11; r++) for (let c = 0; c < 40; c++) { const y = 2.12 - r / 10 * 1.06, t = (c / 40 - .5) * Math.PI * 2, k = .86 * Math.sqrt(Math.max(.35, 1 - ((y - 1.55) / .75) ** 2)); this.rest.set([Math.sin(t) * k, y, Math.cos(t) * k * .93], (r * 40 + c) * 3) }
    this.map = new THREE.DataTexture(this.half, 40, 11, THREE.RGBAFormat, THREE.HalfFloatType); this.map.wrapS = THREE.RepeatWrapping; this.map.magFilter = this.map.minFilter = THREE.LinearFilter; this.map.needsUpdate = true }
  aim(spine, base, raise) { const q = this.q, first = !this.base0; if (first) { this.q.set(this.rest); this.measure(); this.base0 = true }
    for (let i = 0; i < q.length; i += 3) { const r = this.rest, x = r[i], y = r[i + 1], z = r[i + 2], low = smooth(1.75, 1.1, y)
      a_.set(x, y, z); a_.y += Math.max(0, raise[x > 0 ? 0 : 1]) * .13 * smooth(.15, .8, Math.abs(x)) * (1 - .35 * low)     // lifted arms pull the side of the hoodie up
      b_.copy(a_).applyMatrix4(base); a_.applyMatrix4(spine).lerp(b_, low * .55); q[i] = a_.x; q[i + 1] = a_.y; q[i + 2] = a_.z } }   // the hem holds on to the shorts
  share(spine) { M1.copy(spine).invert(); const {p, rest, half, cols: C, rows: R} = this, H = THREE.DataUtils.toHalfFloat
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const i = r * C + c, k = i * 3; a_.set(p[k], p[k + 1], p[k + 2]).applyMatrix4(M1); const dx = a_.x - rest[k], dy = a_.y - rest[k + 1], dz = a_.z - rest[k + 2], n = Math.hypot(rest[k], rest[k + 2]), out = (dx * rest[k] + dz * rest[k + 2]) / n, fix = Math.max(0, -.03 - out)
      const u = r ? i - C : i, d = r < R - 1 ? i + C : i, L = this.lv[u] + (r && r < R - 1 ? this.lv[i] : 0), now = Math.hypot(p[u * 3] - p[d * 3], p[u * 3 + 1] - p[d * 3 + 1], p[u * 3 + 2] - p[d * 3 + 2])
      if (r === 6 && (c === 17 || c === 23)) this.drift[c === 23 ? 0 : 1].set(dx + rest[k] / n * fix, dy, dz + rest[k + 2] / n * fix)   // where the cloth at each pocket has moved
      half[i * 4] = H(dx + rest[k] / n * fix); half[i * 4 + 1] = H(dy); half[i * 4 + 2] = H(dz + rest[k + 2] / n * fix); half[i * 4 + 3] = H(clamp((1 - now / (r && r < R - 1 ? L : this.lv[r ? u : i])) * 3.2, 0, 1)) }
    this.map.needsUpdate = true }
}
/** The hood: a sheet from the neck seam to its rim, which slides up over the head and back down. */
const TC = 144, VR = 40, CEN = [0, 2.70, 0], RAD = [.86, .90, .84]
function neck(t) { const f = bump(t, .5), b = smooth(1.3, 2.8, Math.abs(t)); return [2.20 + .20 * b - .34 * f, .70 + .03 * b + .03 * f, .150 + .075 * b - .055 * f, b] }
/** The two front edges of the hood overlap: how far each point is lifted, along a slanted line. */
function cross(t, v, soft = 1) { const edge = -.20 + .30 * v, over = smooth(edge - .035 * soft, edge + .02 * soft, t) * smooth(.85, .15, t), under = smooth(edge + .05 * soft, edge - .05 * soft, t) * smooth(-.75, -.15, t); return [over * .040 - under * .016, over * -.024 + under * .012] }
function down(t, v, o) { const [zc, R, r, bk] = neck(t), th = -2.55 + v * 5.15, c = r * Math.cos(th), s = 1.42 * r * Math.sin(th), bag = bk * bump(th + .55, .95)
  const w = .016 * Math.sin(t * 8 + th * 1.6) * smooth(.5, 1.4, Math.abs(t)) + .009 * Math.sin(t * 17 - th * 2.2) * smooth(.4, 1.1, Math.abs(t)); const [lap, dip] = cross(t, v), out = R + (c + w + lap) * .92 + s * .38 + bag * .10, up = zc + s * .92 - (c + w) * .38 - bag * .26 + dip
  return o.set(Math.sin(t) * out, up, Math.cos(t) * out * .96) }
const slerp = (a, b, k, o) => { const d = clamp(a.dot(b), -1, 1), w = Math.acos(d); if (w < 1e-3) return o.copy(a); const s = Math.sin(w), x = Math.sin((1 - k) * w) / s, y = Math.sin(k * w) / s; return o.set(a.x * x + b.x * y, a.y * x + b.y * y, a.z * x + b.z * y) }
const db = V(), dr = V(), dp = V(), bs = V()
function up(t, v, s, o) { bs.set(Math.sin(t) * .79, 1.96 + .05 * smooth(1, 2.6, Math.abs(t)), Math.cos(t) * .77); db.set((bs.x - CEN[0]) / RAD[0], (bs.y - CEN[1]) / RAD[1], (bs.z - CEN[2]) / RAD[2]); const base = db.length(); db.normalize()
  const f = Math.abs(t), th = 1.10; dr.set(Math.sin(th) * Math.sin(t), -Math.cos(f) * Math.sin(th), Math.cos(th)); dr.y += Math.max(0, -.40 - dr.y) * .92; dr.lerp(c_.set(Math.sin(t) * .88, -.47 - .10 * bump(t, .42), Math.cos(t) * .88), 1 - smooth(.55, 1.4, f)).normalize(); slerp(db, dr, .26 + .74 * s, dp); slerp(db, dp, v, o)
  const slack = 1 - s, k = 1 + (base - 1) * (1 - smooth(0, .3, v)) + .10 * bump(o.y - .35, .5) * smooth(.2, -.7, o.z) + .21 * smooth(-.15, -.5, o.y) * smooth(.1, .5, v) + .020 * Math.sin(v * 34 + 1.8 * Math.sin(t * 2)) * bump(v - .22, .14) * smooth(.6, 1.6, f) + slack * .085 * Math.sin(v * 17 + 1.5 * Math.sin(t * 2)) * smooth(0, .2, v) * smooth(.4, 1.2, f) + .020 * Math.sin(t * 7 + v * 6) * smooth(.3, 1, f) * (1 - .6 * v) + .010 * Math.sin(t * 13 - v * 9) * smooth(.3, 1, f)
  const [lap] = cross(t, v, 2.6), kk = lap * .8 * smooth(0, .3, v)
  return o.set(CEN[0] + o.x * RAD[0] * (k + kk), CEN[1] + o.y * RAD[1] * k, CEN[2] + o.z * RAD[2] * (k + kk)) }
function shape(t, v, s, o) { const m = smooth(0, .34, s); down(t, v, o); if (m > 0) { up(t, v, s, d_); o.lerp(d_, m) } return o }
export class Hood extends Grid {
  constructor(material) { super(48, 12, {max: .16, fall: .0004, give: 1.12}); this.s = 0; this.last = -1; const n = TC * VR
    this.rest = new Float32Array(n * 3); this.mid = new Float32Array(n * 3); this.hw = new Float32Array(n); const g = this.g = new THREE.BufferGeometry(), idx = []; this.pos = new Float32Array(n * 6)
    const col = new Float32Array(n * 6), fix = new Float32Array(n * 6)
    for (let r = 0; r < VR; r++) for (let c = 0; c < TC; c++) { const i = r * TC + c, v = r / (VR - 1), t = (c / TC - .5) * Math.PI * 2; down(t, v, a_); fix.set([a_.x, a_.y, a_.z], i * 3); fix.set([a_.x, a_.y, a_.z], (n + i) * 3)
      const seam = 1 - .42 * bump(v - .885, .014), root = .55 + .45 * smooth(0, .22, v); col.fill(seam * root, i * 3, i * 3 + 3); col.fill(.62 + .3 * smooth(.8, 1, v), (n + i) * 3, (n + i) * 3 + 3) }
    const quad = (a, b, c, d) => idx.push(a, b, c, b, d, c)
    for (let r = 0; r < VR - 1; r++) for (let c = 0; c < TC; c++) { const e = (c + 1) % TC, a = r * TC + c, b = r * TC + e; quad(a, b, a + TC, b + TC); quad(n + b, n + a, n + b + TC, n + a + TC) }
    for (let c = 0; c < TC; c++) { const e = (c + 1) % TC, r = (VR - 1) * TC; quad(r + c, r + e, n + r + c, n + r + e) }
    g.setIndex(idx); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aRest', new THREE.BufferAttribute(fix, 3))
    this.mesh = new THREE.Mesh(g, material); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true }
  weight(v, s) { return smooth(.05, .75, v) * (.24 + .76 * smooth(.15, .8, s)) }
  place(v, s, spine, head, o) { const w = this.weight(v, s); b_.copy(o).applyMatrix4(head); return o.applyMatrix4(spine).lerp(b_, w) }
  aim(spine, head) { this.max = .06 + .10 * this.s; const q = this.q; for (let r = 0; r < 12; r++) for (let c = 0; c < 48; c++) { shape((c / 48 - .5) * Math.PI * 2, r / 11, this.s, a_); this.place(r / 11, this.s, spine, head, a_); const k = (r * 48 + c) * 3; q[k] = a_.x; q[k + 1] = a_.y; q[k + 2] = a_.z } this.measure() }
  rim(t, spine, head, o) { shape(t, 1, this.s, o); return this.place(1, this.s, spine, head, o) }
  draw(spine, head, inv) { const n = TC * VR, {rest, mid, pos, p, q} = this
    if (Math.abs(this.s - this.last) > 1e-4) { this.last = this.s; for (let r = 0; r < VR; r++) for (let c = 0; c < TC; c++) { shape((c / TC - .5) * Math.PI * 2, r / (VR - 1), this.s, a_); const k = (r * TC + c) * 3; rest[k] = a_.x; rest[k + 1] = a_.y; rest[k + 2] = a_.z } }
    for (let r = 0; r < VR; r++) { const v = r / (VR - 1), gr = Math.min(10.999, v * 11), r0 = gr | 0, fr = gr - r0; for (let c = 0; c < TC; c++) { const k = (r * TC + c) * 3; a_.set(rest[k], rest[k + 1], rest[k + 2]); this.place(v, this.s, spine, head, a_)
      const gc = c / 3, c0 = gc | 0, fc = gc - c0, c1 = (c0 + 1) % 48, i0 = (r0 * 48 + c0) * 3, i1 = (r0 * 48 + c1) * 3, i2 = i0 + 144, i3 = i1 + 144, w0 = (1 - fr) * (1 - fc), w1 = (1 - fr) * fc, w2 = fr * (1 - fc), w3 = fr * fc, D = x => (p[i0 + x] - q[i0 + x]) * w0 + (p[i1 + x] - q[i1 + x]) * w1 + (p[i2 + x] - q[i2 + x]) * w2 + (p[i3 + x] - q[i3 + x]) * w3
      a_.x += D(0); a_.y += D(1); a_.z += D(2); a_.applyMatrix4(inv); mid[k] = a_.x; mid[k + 1] = a_.y; mid[k + 2] = a_.z } }
    for (let r = 0; r < VR; r++) { const v = r / (VR - 1), h = .024 * (1 - .15 * v) + .012 * smooth(.88, .94, v), dent = .010 * bump(v - .885, .016), ru = Math.min(VR - 1, r + 1) * TC, rd = Math.max(0, r - 1) * TC; for (let c = 0; c < TC; c++) { const k = (r * TC + c) * 3, e = (c + 1) % TC, w = (c + TC - 1) % TC, A = (r * TC + e) * 3, B = (r * TC + w) * 3, U = (ru + c) * 3, W = (rd + c) * 3
      a_.set(mid[A] - mid[B], mid[A + 1] - mid[B + 1], mid[A + 2] - mid[B + 2]); b_.set(mid[U] - mid[W], mid[U + 1] - mid[W + 1], mid[U + 2] - mid[W + 2]); c_.crossVectors(a_, b_).normalize(); const o = h - dent, j = k + n * 3
      pos[k] = mid[k] + c_.x * o; pos[k + 1] = mid[k + 1] + c_.y * o; pos[k + 2] = mid[k + 2] + c_.z * o; pos[j] = mid[k] - c_.x * h; pos[j + 1] = mid[k + 1] - c_.y * h; pos[j + 2] = mid[k + 2] - c_.z * h } }
    this.g.attributes.position.needsUpdate = true; normals(this.g) }
}
/** A drawstring: a rope that hangs from its eyelet and lies on the chest. */
export class String_ {
  constructor(side, front, cord, tip) { this.side = side; this.front = front; this.n = 10; this.L = .047; this.p = []; for (let i = 0; i < 10; i++) this.p.push({p: V(), o: V()}); this.fresh = true
    this.curve = new THREE.CatmullRomCurve3(this.p.map(x => x.p)); const S = this.S = 36, K = this.K = 8, idx = []; this.pos = new Float32Array((S + 1) * K * 3); for (let i = 0; i < S; i++) for (let j = 0; j < K; j++) { const a = i * K + j, b = i * K + (j + 1) % K; idx.push(a, a + K, b, b, a + K, b + K) }
    const g = this.g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); this.group = new THREE.Group(); const m = new THREE.Mesh(g, cord); this.tip = new THREE.Mesh(new THREE.CapsuleGeometry(.021, .045, 4, 12), tip); for (const x of [m, this.tip]) { x.castShadow = x.receiveShadow = true; x.frustumCulled = false; this.group.add(x) } }
  depth(x, y) { return this.flat(x, y) + (this.bulge ? this.bulge(x, y) : 0) }
  flat(x, y) { const u = clamp((x + .4) / .05, 0, 15.999), w = clamp((y - 1) / .025, 0, 47.999), i = u | 0, j = w | 0, f = u - i, g = w - j, F = this.front; return (F[i][j] * (1 - f) + F[i + 1][j] * f) * (1 - g) + (F[i][j + 1] * (1 - f) + F[i + 1][j + 1] * f) * g }
  step(spine, inv, wind) { const P = this.p; a_.set(this.side * .125, 1.955, 0); a_.z = this.depth(a_.x, a_.y) + .030; const top = a_.applyMatrix4(spine)
    if (this.fresh) { P.forEach((x, i) => { x.p.copy(top); x.p.y -= i * this.L; x.o.copy(x.p) }); this.fresh = false }
    c_.copy(top).sub(P[0].p).multiplyScalar(.80); P.forEach((x, i) => { if (!i) return; x.p.add(c_); x.o.add(c_); b_.copy(x.p).sub(x.o).multiplyScalar(i > 7 ? .982 : .974); x.o.copy(x.p); x.p.add(b_); x.p.y -= 9.8 * STEP * STEP * 1.0; x.p.x += wind * .5 }); P[0].p.copy(top)
    for (let k = 0; k < 7; k++) { for (let i = 1; i < this.n; i++) { b_.copy(P[i].p).sub(P[i - 1].p); const d = b_.length() || 1e-6, s = (d - this.L) / d; if (i === 1) P[i].p.addScaledVector(b_, -s); else { const w = i === 9 ? .25 : .5; P[i].p.addScaledVector(b_, -s * w); P[i - 1].p.addScaledVector(b_, s * (1 - w)) } }
      for (let i = 1; i < this.n; i++) { a_.copy(P[i].p).applyMatrix4(inv); const z = this.depth(a_.x, a_.y) + .024; if (a_.z < z) { a_.z = z; P[i].p.copy(a_.applyMatrix4(spine)); P[i].o.lerp(P[i].p, .22) } }   // rubs on the fabric
      P[0].p.copy(top.set(this.side * .125, 1.955, this.depth(this.side * .125, 1.955) + .030).applyMatrix4(spine)) } }
  draw(inv) { const {S, K, pos, curve} = this; a_.set(0, 0, 1); for (let i = 0; i <= S; i++) { curve.getPoint(i / S, b_); curve.getTangent(i / S, c_); d_.set(0, 0, 1).cross(c_).normalize(); const e = V().crossVectors(c_, d_); for (let j = 0; j < K; j++) { const t = j / K * 6.2832, r = .0165 * (1 + .08 * Math.sin(i * 2.2 + t * 2)); a_.copy(b_).addScaledVector(d_, Math.cos(t) * r).addScaledVector(e, Math.sin(t) * r).applyMatrix4(inv); pos.set([a_.x, a_.y, a_.z], (i * K + j) * 3) } }
    this.g.attributes.position.needsUpdate = true; normals(this.g); const e = this.p[9].p, f = this.p[8].p; this.tip.quaternion.setFromUnitVectors(d_.set(0, -1, 0), a_.copy(e).sub(f).transformDirection(inv).normalize()); this.tip.position.copy(e).applyMatrix4(inv).addScaledVector(a_, .025) }
}
/** One feather with three joints. Its base is held firmly and its tip whips behind. */
export class Plume {
  constructor(bones, pts, k, limp = 1) { this.limp = limp; this.bones = bones; this.k = k; this.rest = pts.map(p => V().fromArray(p)); this.len = this.rest.slice(1).map((p, i) => p.distanceTo(this.rest[i])); this.p = this.rest.map(() => ({p: V(), o: V()})); this.q = this.rest.map(V); this.phase = pts[3][0] * 9; this.fresh = true }
  measure() { for (let i = 0; i < 3; i++) this.len[i] = this.rest[i].distanceTo(this.rest[i + 1]) }
  step(M, time, stir) { this.rest.forEach((r, i) => this.q[i].copy(r).applyMatrix4(M)); const P = this.p, q = this.q; if (this.fresh) { P.forEach((x, i) => { x.p.copy(q[i]); x.o.copy(q[i]) }); this.fresh = false }
    c_.copy(q[0]).sub(P[0].p).multiplyScalar(.62); for (let i = 1; i < 4; i++) { P[i].p.add(c_); P[i].o.add(c_) }   // mostly carried along, so it trails without whipping
    P[0].p.copy(q[0]); for (let i = 1; i < 4; i++) { const x = P[i]; b_.copy(x.p).sub(x.o).multiplyScalar(.955); x.o.copy(x.p); x.p.add(b_)
      a_.copy(q[i]).sub(q[i - 1]).normalize().lerp(b_.copy(q[i - 1]).sub(i > 1 ? q[i - 2] : q[0]).normalize(), 0); if (i > 1) { b_.copy(P[i - 1].p).sub(P[i - 2].p).normalize(); c_.copy(q[i - 1]).sub(q[i - 2]).normalize(); Q1.setFromUnitVectors(c_, b_); a_.applyQuaternion(Q1) }   // each joint wants to continue the one before it
      a_.multiplyScalar(this.len[i - 1]).add(P[i - 1].p); x.p.addScaledVector(a_.sub(x.p), this.k[i - 1]); const f = stir * i * .00006; x.p.x += Math.sin(time * 2.3 + this.phase + i * .8) * f; x.p.y += Math.sin(time * 1.7 + this.phase * 1.3) * f
      b_.copy(x.p).sub(q[i]); const far = [0, .07, .17, .30][i] * this.limp; if (b_.length() > far) { b_.setLength(far); x.p.copy(q[i]).add(b_); x.o.lerp(x.p, .3) }   // a quill bends, it doesn't fold
      b_.copy(x.p).sub(P[i - 1].p); x.p.copy(P[i - 1].p).addScaledVector(b_, this.len[i - 1] / (b_.length() || 1e-6)) } }
  draw(parent) { parent.getWorldQuaternion(Q1); const base = Q3.copy(Q1), up = Q2.copy(Q1), P = this.p; for (let i = 0; i < 3; i++) { a_.copy(this.rest[i + 1]).sub(this.rest[i]).normalize().applyQuaternion(base); b_.copy(P[i + 1].p).sub(P[i].p).normalize(); const w = new THREE.Quaternion().setFromUnitVectors(a_, b_).multiply(base); this.bones[i].quaternion.copy(up.invert()).multiply(w); up.copy(w) } }
}
