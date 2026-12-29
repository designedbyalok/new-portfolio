// Arms that reach: shoulder and elbow are solved from where the hand should be, and four feathers
// act as fingers. Poses are for the bird's left hand; the right one mirrors them.
import * as THREE from 'three'
import {smooth} from './garment.js'
const n = Math.hypot(.35, 1), DOWN = new THREE.Vector3(.35 / n, -1 / n, 0), OUT = new THREE.Vector3(1 / n, .35 / n, 0), U = .52, F = .54, V = a => new THREE.Vector3(...a)
// w wrist, d where the fingers point, p where the palm faces, e where the elbow goes, c curl, s spread, t thumb, g shoulder brought forward
export const POSE = {
  pocket: {w: [.635, 1.45, .705], d: [-.90, -.02, .40], p: [-.1, 0, -1], e: [1, -.05, -.25], c: .16, s: -.10, t: .05, g: 0},
  exit: {w: [1.14, 1.46, .47], d: [-.90, -.02, .43], p: [-.1, 0, -1], e: [1, -.05, -.35], c: .02, s: -.06, t: .05, g: 0},   // fingertips just outside the opening
  hang: {w: [1.12, 1.17, .20], d: [.16, -1, .10], p: [-.45, 0, -.9], e: [.8, .1, -1], c: .12, s: .12, t: .15, g: 0},
  up: {w: [1.20, 2.42, .42], d: [.12, 1, .08], p: [0, -.05, 1], e: [.9, -.7, -.1], c: .02, s: .30, t: -.1, g: 0},
  clap: {w: [.42, 1.66, 1.02], d: [-.10, .62, .72], p: [-1, .05, .1], e: [1, -.5, .1], c: .06, s: .10, t: 0, g: 1},
  reach: {w: [1.02, 2.32, .30], d: [-.35, .85, -.25], p: [-.8, 0, -.4], e: [1, .1, .2], c: .0, s: .2, t: -.2, g: 0},
  chin: {w: [.36, 2.08, 1.10], d: [-.20, .95, -.10], p: [-.35, 0, -1], e: [1, -.7, .1], c: .55, s: -.05, t: -.2, g: .5},
  across: {w: [.62, 1.62, 1.02], d: [-1, .05, .20], p: [0, -.2, -1], e: [1, -.3, .1], c: .10, s: -.05, t: .1, g: .5},
  belly: {w: [.60, 1.50, 1.04], d: [-.95, -.15, .18], p: [0, 0, -1], e: [1, .1, .1], c: .12, s: .10, t: .1, g: .4},
  cheeks: {w: [.92, 2.12, .84], d: [-.12, 1, .06], p: [-.85, 0, .5], e: [1, -.7, .1], c: .06, s: .16, t: -.1, g: .3},
  cheer: {w: [1.26, 2.28, .46], d: [.42, .95, .10], p: [0, -.05, 1], e: [1, -.6, -.1], c: .02, s: .26, t: -.1, g: 0},
  hips: {w: [1.06, 1.36, .40], d: [-.75, -.45, .45], p: [-.3, -.3, -1], e: [1, .15, -.5], c: .55, s: -.05, t: .1, g: 0},
  droop: {w: [1.02, 1.10, .42], d: [.02, -1, .16], p: [-.5, 0, -.85], e: [.8, .1, -1], c: .25, s: .0, t: .2, g: .3},
  dance: {w: [1.08, 1.62, .62], d: [.25, .45, .80], p: [-.4, -.8, .2], e: [.9, -.6, -.3], c: .35, s: .2, t: .1, g: 0},
}
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion()
function frame(d, p, m) { A.copy(d).normalize(); B.copy(p).addScaledVector(A, -p.dot(A)); if (B.lengthSq() < 1e-5) B.set(A.y, -A.x, .01); B.normalize(); C.crossVectors(A, B); return m.makeBasis(A, B, C) }
export class Arm {
  constructor(bones, side, home) { this.k = side === 'L' ? 1 : -1; const g = x => bones[x]; this.sh = g('sh' + side); this.el = g('el' + side); this.ha = g('ha' + side); this.f = [0, 1, 2, 3].map(i => [g(`f${side}${i}a`), g(`f${side}${i}b`)]); this.now = {}; this.vel = {}; this.lag = 0; this.lv = 0
    this.d0 = DOWN.clone(); this.o0 = OUT.clone(); this.d0.x *= this.k; this.o0.x *= this.k; this.p0 = this.o0.clone().negate(); this.curl = new THREE.Vector3().crossVectors(this.d0, this.p0).normalize(); this.fan = new THREE.Vector3().crossVectors(this.d0, new THREE.Vector3(0, 0, 1)).normalize()
    this.shHome = this.sh.position.clone(); this.elHome = this.el.position.clone(); this.haHome = this.ha.position.clone(); this.set(POSE[home]) }
  set(p) { for (const k in p) { this.now[k] = Array.isArray(p[k]) ? [...p[k]] : p[k]; this.vel[k] = Array.isArray(p[k]) ? p[k].map(() => 0) : 0 } }
  /** Springs toward a pose, so hands ease in arcs and overshoot a touch. */
  go(to, dt, speed = 1) { const k = 130 * speed * speed, c = 19.5 * speed, f = (x, v, t) => { v += ((t - x) * k - v * c) * dt; return [x + v * dt, v] }
    for (const key in to) { if (Array.isArray(to[key])) for (let i = 0; i < 3; i++) [this.now[key][i], this.vel[key][i]] = f(this.now[key][i], this.vel[key][i], to[key][i]); else [this.now[key], this.vel[key]] = f(this.now[key], this.vel[key], to[key]) }
    if (this.stop) for (const [key, min] of this.stop) if (this.now[key][0] < min) { if (key === 'w') this.lv -= this.vel.w[0] * .8; this.now[key][0] = min; this.vel[key][0] = 0 }   // palms meet and stop
    const push = -(this.vel.w[1] * .10 + this.vel.w[2] * .08); this.lv += ((push - this.lag) * 210 - this.lv * 13) * dt; this.lag += this.lv * dt }
  /** How far the hand is on the path in and out of the pocket: 1 inside, 0 elsewhere. */
  inside() { const a = POSE.exit.w, b = POSE.pocket.w, w = this.now.w, ab = b.map((v, i) => v - a[i]), t = THREE.MathUtils.clamp(ab.reduce((s, v, i) => s + v * (w[i] - a[i]), 0) / ab.reduce((s, v) => s + v * v, 0), 0, 1); return this.tuck = smooth(.26, .10, Math.hypot(...ab.map((v, i) => a[i] + v * t - w[i]))) }
  solve(root, worn, drift) { const tuck = this.inside(); this.sh.position.copy(this.shHome); this.sh.position.x += this.k * .10 * this.now.g; this.sh.position.z += .20 * this.now.g; this.sh.updateWorldMatrix(false, false); const k = this.k, P = this.now, inv = m1.copy(root.matrixWorld).invert(), S = new THREE.Vector3().setFromMatrixPosition(this.sh.matrixWorld).applyMatrix4(inv), W0 = V([P.w[0] * k, P.w[1], P.w[2]]), W = W0.clone(); W.y += this.lift ?? 0
    const D = V([P.d[0] * k, P.d[1], P.d[2]]); if (tuck) { W.lerp(A.copy(W0).add(drift).applyMatrix4(worn), tuck); D.normalize().lerp(A.copy(D).transformDirection(worn), tuck) }   // a tucked hand rides along with the hoodie
    const v = W.clone().sub(S), far = v.length(), st = THREE.MathUtils.clamp(far / (U + F) * 1.002, 1 + .15 * this.now.g, 1.2), u = U * st, f = F * st, L = Math.min(far, (u + f) * .999), hat = v.normalize(), pole = V([P.e[0] * k, P.e[1], P.e[2]]); pole.addScaledVector(hat, -pole.dot(hat)).normalize()
    const ca = THREE.MathUtils.clamp((u * u + L * L - f * f) / (2 * u * L), -1, 1), E = S.clone().addScaledVector(hat, u * ca).addScaledVector(pole, u * Math.sqrt(1 - ca * ca)), end = S.clone().addScaledVector(hat, L)
    this.bend = 1 - THREE.MathUtils.clamp((u * u + f * f - L * L) / (2 * u * f), -1, 1) * -1; this.bend = THREE.MathUtils.clamp(this.bend / 1.6, 0, 1)
    this.el.position.copy(this.elHome).multiplyScalar(st); this.ha.position.copy(this.haHome).multiplyScalar(st)
    const rest = m2.copy(frame(this.d0, this.o0, new THREE.Matrix4())).invert(), turn = (d, p, r) => new THREE.Quaternion().setFromRotationMatrix(frame(d, p, new THREE.Matrix4()).multiply(r)); this.sh.parent.getWorldQuaternion(q1).premultiply(q2.setFromRotationMatrix(m1))
    const qs = turn(E.clone().sub(S), pole, rest), qe = turn(end.clone().sub(E), pole, rest), hr = frame(this.d0, this.p0, new THREE.Matrix4()).invert(), qh = turn(D, V([P.p[0] * k, P.p[1], P.p[2]]), hr)
    this.sh.quaternion.copy(q1.invert()).multiply(qs); this.el.quaternion.copy(qs).invert().multiply(qe); this.ha.quaternion.copy(qe).invert().multiply(qh); this.qs = qs; this.qe = qe
    this.f.forEach(([a, b], i) => { const thumb = i === 3, c = (thumb ? P.t : P.c * (1 + .10 * i)) + this.lag * (thumb ? .4 : 1); a.quaternion.setFromAxisAngle(this.curl, c * 1.0).multiply(q2.setFromAxisAngle(this.fan, thumb ? -.95 * tuck : (i - 1) * P.s)); b.quaternion.setFromAxisAngle(this.curl, c * 1.35) }) }
}
/** Which pose each hand wants at a moment: a list of [until, pose or function]. */
export const at = (list, u) => { for (const [t, p] of list) if (u < t) return p; return list[list.length - 1][1] }
export const mix = (a, b, k) => { const o = {}; for (const x in a) o[x] = Array.isArray(a[x]) ? a[x].map((v, i) => v + (b[x][i] - v) * k) : a[x] + (b[x] - a[x]) * k; return o }
export {smooth}
