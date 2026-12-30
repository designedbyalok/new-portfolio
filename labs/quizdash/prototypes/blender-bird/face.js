// The face: eyes that look around, lids that take any shape, feathered brows, cheeks and a beak that opens.
// Everything here is measured on the bird at rest (y up, facing +z) and then carried by the head.
import * as THREE from 'three'
import {Quills} from './feathers.js'
import {smooth} from './garment.js'
import {normals} from './normals.js'
const R = .205, WIDE = 1.45, COLS = 30, ROWS = 11, clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp

/** Moves brows and cheeks; shared by the skin, the coat and the fine down. uFace: raise, slant, cheek for each side. */
export const ACT = `uniform vec3 uFace[2]; uniform float uPuff, uJaw;
  float mouth(vec3 p) { vec3 q = (p - vec3(0., 2.425, .62)) / vec3(.128, .105, .20); return smoothstep(1.12, .92, length(q)) * smoothstep(.02, .14, uJaw); }   // 1 inside the open beak
  vec3 act(vec3 p) { vec3 f = mix(uFace[1], uFace[0], smoothstep(-.07, .07, p.x)); float ax = abs(p.x), front = smoothstep(.15, .42, p.z);
    float g = smoothstep(.26, .02, abs(p.y - 2.88)) * front * smoothstep(.64, .44, ax); vec3 q = (vec3(ax, p.y, p.z) - vec3(.33, 2.39, .54)) / vec3(.22, .17, .28); float c = exp(-dot(q, q));
    vec3 h = (p - vec3(0., 2.36, .64)) / vec3(.17, .13, .22); p += vec3(0., -.13, -.05) * exp(-dot(h, h)) * uJaw;   // the chin gives way to the beak
    p.y += g * (f.x * .065 + f.y * (ax - .24) * .26); return p + vec3(sign(p.x) * .25, .75, .6) * c * f.z * .075; }`
export const faceUniforms = () => ({uFace: {value: [new THREE.Vector3(), new THREE.Vector3()]}, uPuff: {value: 0}, uJaw: {value: 0}})

// up/low: lid edges (angle above the eye's middle), tilt: outer corner up, raise/slant: brow, then beak, pupil and feathers.
const REST = {up: .17, low: -.52, tilt: 0, raise: 0, slant: 0, cheek: 0, jaw: 0, smile: 0, pupil: 1, puff: 0, crest: 0}
export const MOODS = {
  cool: {}, neutral: {up:.32,low:-.54,raise:.08},
  proud: {up:.37,low:-.14,raise:.24,slant:.44,cheek:.85,smile:1,jaw:.18,pupil:.95,crest:.83,look:[.12,.19]},
  oops: {L:{up:.08,low:-.19},R:{up:.78,low:-.63},raise:.54,slant:-.65,jaw:.25,smile:-.61,crest:-.38,look:[-.31,-.16]},
  wry: {L:{up:.69,raise:1.12},R:{up:.22,raise:-.11},low:-.38,cheek:.38,smile:.53,jaw:.05,look:[.25,.08]},
  grin: {up: .58, low: -.30, raise: .45, cheek: .8, smile: 1, jaw: .34, pupil: 1.1, crest: .2},
  happy: {up: .66, low: -.22, raise: .6, cheek: 1, smile: 1, jaw: .48, pupil: 1.15, crest: .4},
  laugh: {up: .40, low: .40, raise: .6, cheek: 1.1, smile: 1, jaw: .5, crest: .3},
  wow: {up: 1.02, low: -.95, raise: 1.25, pupil: .62, jaw: .55, smile: -.3, puff: .7, crest: 1},
  think: {L: {up: .12, raise: -.25, slant: .35}, R: {up: .58, raise: 1.2, slant: -.2}, smile: -.3, look: [-.42, .34]},
  sad: {up: .26, low: -.46, tilt: -.34, raise: .45, slant: -1.1, smile: -1, pupil: 1.18, crest: -1, look: [.06, -.34]},
  angry: {up: .20, low: -.30, tilt: .40, raise: -.35, slant: 1.15, smile: -.8, pupil: .78, puff: .9, crest: .8, jaw: .05},
  wink: {L: {up: .60, raise: .8}, R: {up: .32, low: .32, cheek: 1.2, raise: -.1}, cheek: .6, smile: 1, jaw: .36, pupil: 1.1, crest: .2},
  sleepy: {up: -.20, low: -.46, raise: -.1, crest: -.7, look: [0, -.2]},
}
const PER = ['up', 'low', 'tilt', 'raise', 'slant', 'cheek'], ONE = ['jaw', 'smile', 'pupil', 'puff', 'crest']

function eyeball(u) {
  const m = new THREE.MeshPhysicalMaterial({color: '#fff', roughness: .10, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.1})
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vE;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE = position;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vE; uniform vec3 uLook; uniform float uPupil; float eGlint = 0.;
      float n1(float x) { float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(fract(sin(i * 127.1) * 4375.5), fract(sin((i + 1.) * 127.1) * 4375.5), f); }`)
      .replace('#include <color_fragment>', `
      vec3 e = normalize(vE), rx = normalize(cross(vec3(0., 1., 0.), uLook)), ry = cross(uLook, rx); vec2 q = vec2(dot(e, rx), dot(e, ry));
      float a = acos(clamp(dot(e, uLook), -1., 1.)), w = fwidth(a) + .006, an = atan(q.y, q.x), IR = .52, PU = .285 * uPupil, k = clamp((a - PU) / (IR - PU), 0., 1.);
      float fib = n1((an + 3.1416) * 13.) * .6 + n1((an + 3.1416) * 31. + k * 1.5) * .4;
      vec3 iris = mix(vec3(.060, .022, .010), vec3(.30, .125, .045), smoothstep(.05, .85, k)) * (.62 + .75 * fib); iris += vec3(.34, .16, .05) * smoothstep(.2, -.9, q.y / IR) * k * .55;
      iris *= 1. - .82 * smoothstep(.76, 1., k);
      vec3 ball = vec3(.93, .87, .78) * (1. - .30 * smoothstep(.75, 1.45, a)), col = mix(iris, ball, smoothstep(IR - w, IR + w + .012, a)); col = mix(vec3(.004), col, smoothstep(PU - w, PU + w, a));
      eGlint = smoothstep(.092, .092 - w, length(q - vec2(-.17, .19))) + .55 * smoothstep(.040, .040 - w, length(q - vec2(.16, -.15)));
      diffuseColor.rgb = col;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(eGlint) * .95 + diffuseColor.rgb * .16;') }
  m.customProgramCacheKey = () => 'eyeball'; return m }

class Eye {
  constructor(side) { this.side = side; this.group = new THREE.Group(); this.group.position.set(.245 * side, 2.66, .47); this.group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(.05 * side, -.03, 1).normalize())
    this.u = {uLook: {value: new THREE.Vector3(0, 0, 1)}, uPupil: {value: 1}}; const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 48), eyeball(this.u)); ball.receiveShadow = true; this.group.add(ball)
    const skin = new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: .72, sheen: .5, sheenRoughness: .5, sheenColor: '#5cc4ff', side: THREE.DoubleSide})
    this.lids = [1, -1].map(top => { const g = new THREE.BufferGeometry(), idx = [], col = [], c = new THREE.Color(), n = COLS + 1
      for (let r = 0; r <= ROWS; r++) for (let i = 0; i <= COLS; i++) { const t = Math.min(1, r / (ROWS - 2)); c.set('#0b62ae').lerp(new THREE.Color(top > 0 ? '#1f97e2' : '#1a88d2'), smooth(.1, .8, t)); if (r >= ROWS - 3) c.set('#03152e'); c.toArray(col, (r * n + i) * 3) }
      for (let r = 0; r < ROWS; r++) for (let i = 0; i < COLS; i++) { const a = r * n + i, b = a + n; top > 0 ? idx.push(a, b, a + 1, a + 1, b, b + 1) : idx.push(a, a + 1, b, a + 1, b + 1, b) }
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * (ROWS + 1) * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx)
      const mesh = new THREE.Mesh(g, skin); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; this.group.add(mesh); return {top, g} }) }
  /** Lay each lid over the ball from its hidden root to its edge, then roll the edge in. */
  shape(up, low, tilt, shut) {
    const meet = lerp(low, up, .22); up = lerp(up, meet, shut); low = lerp(low, meet, shut); const bow = lerp(1.9, 3.2, smooth(0, .3, up - low))   // closed lids meet in an arc
    for (const {top, g} of this.lids) { const P = g.attributes.position.array; let o = 0
      for (let r = 0; r <= ROWS; r++) for (let i = 0; i <= COLS; i++) { const f = (i / COLS * 2 - 1), ph = f * WIDE, keep = 1 - Math.abs(f) ** bow, slope = tilt * f * this.side
          const eu = lerp(-.06, up + slope, keep), el = Math.min(eu, lerp(-.06, low + slope * .25, keep)), edge = top > 0 ? Math.max(eu, el) : el, root = top * 1.5, k = Math.min(1, r / (ROWS - 2)), e = lerp(root, edge + top * (k === 1 ? 0 : .035), 1 - (1 - k) ** 1.5) + (r === ROWS ? top * .02 : 0)
          const rad = R + (r === ROWS ? .001 : r === ROWS - 1 ? .022 : .021 + .005 * Math.sin(k * 3.1)), ce = Math.cos(e); P[o++] = Math.sin(ph) * ce * rad; P[o++] = Math.sin(e) * rad; P[o++] = Math.cos(ph) * ce * rad }
      g.attributes.position.needsUpdate = true; normals(g) } }
}

export class Face {
  constructor(u, bones) { this.u = u; this.jaw = bones.jaw; this.eyes = [new Eye(1), new Eye(-1)]; this.group = new THREE.Group(); this.group.matrixAutoUpdate = false; this.eyes.forEach(e => this.group.add(e.group)); this.beak = {uSmile: {value: 0}}
    this.now = {}; this.vel = {}; const T = this.target('cool'); for (const k in T) { this.now[k] = T[k]; this.vel[k] = 0 }
    this.gaze = new THREE.Vector2(); this.aim = new THREE.Vector2(); this.turned = new THREE.Vector2(); this.next = 1; this.blinkAt = 2; this.shut = 0
    this.tufts = [1, -1].flatMap(s => [0, 1, 2, 3, 4, 5].map(i => ({s, i, pts: [0, 1, 2, 3].map(() => new THREE.Vector3()), nrm: new THREE.Vector3(), wide: .052 - .003 * i, blunt: .35, seed: i / 7 + (s > 0 ? .1 : .4), lean: s, base: '#04508f', tip: '#0f86d6'})))
    this.brows = new Quills(this.tufts) }
  target(name, over) { const m = {...MOODS[name], ...over}, o = {}; for (const [i, s] of ['L', 'R'].entries()) for (const k of PER) o[k + i] = m[s]?.[k] ?? m[k] ?? REST[k]; for (const k of ONE) o[k] = m[k] ?? REST[k]; return o }
  /** want: direction to look in, in the body's own space (yaw, pitch up), or null to wander. head: how far the head has turned. */
  step(t, dt, name, over, want, head) {
    const T = this.target(name, over), steps = Math.max(1, Math.ceil(dt / .008)), h = dt / steps
    for (const k in T) { const quick = /^(up|low|tilt)/.test(k), K = quick ? 420 : 210, C = quick ? 30 : 19; for (let i = 0; i < steps; i++) { this.vel[k] += ((T[k] - this.now[k]) * K - this.vel[k] * C) * h; this.now[k] += this.vel[k] * h } }
    // eyes jump from place to place, the head follows more slowly
    const set = MOODS[name].look; if (t > this.next) { const far = Math.random(); this.next = t + .7 + Math.random() * 2.2; const x = set ? set[0] + (Math.random() - .5) * .16 : far < .5 ? NaN : (Math.random() - .5) * 1.0, y = set ? set[1] + (Math.random() - .5) * .12 : (Math.random() - .55) * .40; this.roam = [x, y]; if (Math.random() < .3) this.blinkAt = Math.min(this.blinkAt, t) }
    const free = this.roam ?? [NaN, 0], goal = set ? free : want.close ? want.at : Number.isNaN(free[0]) ? want.you : free; this.aim.set(clamp(goal[0], -.75, .75), clamp(goal[1], -.45, .45))
    this.turned.lerp(this.aim, 1 - Math.exp(-dt * 4.5)); const q = 1 - Math.exp(-dt * 38); this.gaze.x += (clamp(this.aim.x - head.x, -.52, .52) - this.gaze.x) * q; this.gaze.y += (clamp(this.aim.y - head.y, -.38, .38) - this.gaze.y) * q
    if (t > this.blinkAt + .24) this.blinkAt = t + (name === 'wow' ? 3 : Math.random() < .18 ? .10 : 1.8 + Math.random() * 3.2); const b = t - this.blinkAt; this.shut = b < 0 ? 0 : smooth(0, .07, b) * smooth(.22, .10, b) }
  draw(M, inv, crestLow) { const n = this.now, yaw = this.gaze.x, pit = this.gaze.y; this.group.matrix.copy(inv).multiply(M); this.group.matrixWorldNeedsUpdate = true
    this.eyes.forEach((e, i) => { const x = yaw - .025 * e.side; e.u.uLook.value.set(Math.sin(x) * Math.cos(pit), Math.sin(pit), Math.cos(x) * Math.cos(pit)); e.u.uPupil.value = n.pupil
      const soft = pit * .35; e.shape(n['up' + i] + soft, Math.min(n['low' + i] + soft * .5, n['up' + i] + soft), n['tilt' + i], this.shut); this.u.uFace.value[i].set(n['raise' + i], n['slant' + i], n['cheek' + i]) })
    this.u.uPuff.value = n.puff; this.u.uJaw.value = Math.max(0, n.jaw); { const j = Math.max(0, n.jaw); this.jaw.scale.set(1 + .75 * j, 1 + .22 * j, 1 + .22 * j) } this.beak.uSmile.value = n.smile; this.jaw.quaternion.setFromAxisAngle(X, Math.max(0, n.jaw)); 
    for (const f of this.tufts) { const k = f.s > 0 ? 0 : 1, u = f.i / 5, rise = n['raise' + k] * .060 + n['slant' + k] * (u - .42) * .115, x0 = .085 + .245 * u, y0 = 2.985 + .030 * Math.sin(u * 2.6) + rise, slope = .75 - 1.05 * u + n['slant' + k] * .34, len = .165 - .035 * u
      for (let j = 0; j < 4; j++) { const v = j / 3, x = x0 + len * v, y = y0 + slope * len * v - .02 * v * v, z = .62 * Math.sqrt(Math.max(.05, 1 - (x / .65) ** 2 - ((y - 2.7) / .74) ** 2)) + .062 + .012 * v + .004 * (5 - f.i); f.pts[j].set(x * f.s, y, z).applyMatrix4(M) }
      f.nrm.set(f.s * x0 * .9, .45, 1).normalize().transformDirection(M) }
    this.brows.draw(inv) }
}
const X = new THREE.Vector3(1, 0, 0)
