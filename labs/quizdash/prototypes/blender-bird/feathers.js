import {bytes} from './assets.js'
// Real feathers: small overlapping ones for the coat, and long flexible ones for wings, crest and tail.
// Each is a curved blade with a quill, fine barbs and a slightly frayed edge.
import * as THREE from 'three'
import {read} from './fur.js'
import {ACT} from './face.js'
export const grid = (cols, rows) => { const g = new THREE.InstancedBufferGeometry(), p = [], i = []; for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) p.push(c / cols * 2 - 1, 1 - (1 - r / rows) ** 1.7, 0)   // more points near the rounded tip

  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const a = r * (cols + 1) + c, b = a + cols + 1; i.push(a, a + 1, b, a + 1, b + 1, b) }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, k) => k % 3 === 2 ? 1 : 0), 3)); g.setIndex(i); return g }
const SHAPE = `float outline(float t, float blunt) { float k = max(0., (t - blunt) / (1. - blunt)); return mix(.10, 1., smoothstep(0., .34, t)) * sqrt(max(0., 1. - k * k)); }`
const FRAG_TOP = `varying vec3 vCol; varying vec3 vF; varying float vSeed; uniform float uBarbs, uFray;
  float h1(float n) { return fract(sin(n * 91.17) * 4375.85); }`
// vF: x across -1..1, y along 0..1, z length in barbs
const FRAG_COLOR = `float ax = abs(vF.x), line = vF.y * vF.z - ax * uBarbs, cell = floor(line * .33 + vSeed * 37.), f = fract(line * .33 + vSeed * 37.);
  float soft = clamp(1. - fwidth(line) * .9, 0., 1.), barb = sin(line * 6.2832) * soft;
  float fray = .05 + uFray * (.13 * h1(cell + sign(vF.x) * 17. + vSeed * 53.) + .10 * smoothstep(.65, 1., vF.y)), notch = uFray * uFray * step(.86, h1(cell * 1.7 + sign(vF.x) * 5. + vSeed)) * smoothstep(.5, .0, abs(f - .5)) * .34;
  float rim = 1. - fray - notch, wide = fwidth(vF.x) + .015, quill = smoothstep(.055 + wide, .02, ax) * smoothstep(1., .75, vF.y);
  diffuseColor.a = smoothstep(rim + wide, rim - wide, ax); if (diffuseColor.a < .08) discard;
  diffuseColor.rgb = vCol * (1. + .11 * barb) * (1. - .22 * smoothstep(.45, 1., ax / max(rim, .2))) * mix(1., 1.35, quill * .6 * uFray);`
export function finish(m, u, vertex, head) { m.customProgramCacheKey = () => m.type + vertex.length   // two kinds of feather, two programs
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u)
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${SHAPE}\n${head}\nvarying vec3 vCol; varying vec3 vF; varying float vSeed;`).replace('#include <begin_vertex>', 'vec3 transformed = c;')
    s.vertexShader = s.vertexShader.includes('#include <beginnormal_vertex>') && !m.isMeshDepthMaterial ? s.vertexShader.replace('#include <beginnormal_vertex>', vertex) : s.vertexShader.replace('vec3 transformed = c;', vertex + '\nvec3 transformed = c;').replace('#include <beginnormal_vertex>', '')
    if (m.isMeshDepthMaterial) return
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG_TOP).replace('#include <color_fragment>', FRAG_COLOR)
      .replace('#include <normal_fragment_begin>', 'float faceDirection = gl_FrontFacing ? 1. : -1.; vec3 normal = normalize(vNormal) * faceDirection; vec3 nonPerturbedNormal = normal;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        float edge = pow(1. - abs(dot(normal, normalize(vViewPosition))), 3.); reflectedLight.directDiffuse += vCol * edge * .16 * vF.y;`) }; return m }
export const material = o => new THREE.MeshStandardMaterial({roughness: .62, side: THREE.DoubleSide, envMapIntensity: .85, alphaToCoverage: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, ...o})

/** The coat: small feathers laid like roof tiles. Shares the fur's bones, wind and touch. */
export async function coatFeathers(url, u, phone) {
  const g = phone ? grid(2, 5) : grid(4, 8); read(await bytes(url), g)
  const uu = {...u, uBarbs: {value: 2.6}, uFray: {value: .45}}
  const mesh = new THREE.Mesh(g, finish(material({roughness: .9, envMapIntensity: .7}), uu, `
    float t = position.y, X = position.x, seed = aM.z / 255., w = aM.y / 255.; mat4 b = aM.x < .5 ? uB[0] * (1. - w) + uB[1] * w : uB[int(aM.x + .5)];
    float tuck = aM.x < .5 ? 0. : (aM.x < 2.5 || (aM.x > 3.5 && aM.x < 11.5) ? uTuck.x : uTuck.y);
    vec3 root = (b * vec4(aM.x < .5 ? act(aP.xyz * 4.) : aP.xyz * 4., 1.)).xyz, nrm = normalize(mat3(b) * aN.xyz), v = mat3(b) * (aV.xyz * .5) * (1. - .55 * uHood * step(aM.x, .5) * smoothstep(2.28, 2.12, aP.y * 4.)) * (1. - .3 * tuck);
    float gape = mouth(aP.xyz * 4.) * step(aM.x, .5); v *= 1. - .9 * gape; root -= nrm * .10 * gape; v += nrm * length(v) * uPuff * (.30 + .30 * seed) * step(aM.x, .5) * smoothstep(2.15, 2.45, aP.y * 4.); float len = length(v), flex = (.6 + .8 * seed) * len / .13 * (aM.x > .5 ? .35 : mix(.12, .8, smoothstep(1.1, 1.8, aP.y * 4.)));
    float gust = sin(uTime * 1.3 + root.x * 3. + root.y * 2.) + .5 * sin(uTime * 2.7 + root.z * 5. + seed * 2.);
    vec3 bend = ((aM.x > .5 ? uLin * .5 : uLin + cross(uAng, root - uPivot)) + vec3(.012, .004, .008) * gust) * flex;
    vec3 away = root - uTouch.xyz; float press = uTouch.w * exp(-dot(away, away) / .035); bend += (normalize(away - nrm * dot(away, nrm) + 1e-4) * .08 + uDrag * .8 - nrm * .05) * press * flex;
    bend *= .42 * len / (.42 * len + length(bend)); bend -= nrm * max(0., dot(bend, nrm)) * .6;   // ruffle, but never stand on end
    vec3 tip = v + bend; tip += nrm * max(0., .10 * len - dot(tip, nrm)); tip = normalize(tip) * len;
    vec3 c = root + v * t + (tip - v) * t * t, tan_ = normalize(v + (tip - v) * 2. * t), side = normalize(cross(tan_, nrm)); vec3 up = cross(side, tan_);
    float W = len * (.36 + .08 * seed) * outline(t, .40); c += side * X * W - up * X * X * W * .20 + nrm * (.004 + .05 * len * t);
    vCol = aC.rgb * aC.rgb * mix(.26, 1.25, smoothstep(.20, .95, t)) * mix(.45, 1., aM.w / 255.) * (.84 + .32 * seed); vF = vec3(X, t, 9.); vSeed = seed;
    vec3 objectNormal = normalize(up + side * X * .30 + tan_ * (.40 * t - .05));`,
    `attribute vec4 aP, aV, aN, aC, aM; uniform mat4 uB[20]; uniform vec3 uLin, uAng, uPivot, uDrag; uniform vec4 uTouch; uniform float uTime, uHood; uniform vec2 uTuck; ${ACT}`))
  mesh.frustumCulled = false; mesh.receiveShadow = true; return mesh }

/** Long feathers. Each follows four points, so physics can bend it anywhere along its length. */
export class Quills {
  constructor(list) { this.list = list; const n = list.length, g = grid(8, 22), A = (k, s) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a }
    this.a = [0, 1, 2, 3].map(i => A('q' + i, 3)); this.n = A('qn', 3); this.s = A('qs', 4); this.c0 = A('qa', 3); this.c1 = A('qb', 3); g.instanceCount = n
    const c = new THREE.Color(); list.forEach((f, i) => { c.set(f.base).toArray(this.c0.array, i * 3); c.set(f.tip).toArray(this.c1.array, i * 3) })
    const vertex = `float t = position.y, X = position.x, k = 1. - t; vec3 m1 = (q1 * 18. - q0 * 5. - q2 * 9. + q3 * 2.) / 6., m2 = (q2 * 18. - q3 * 5. - q1 * 9. + q0 * 2.) / 6.;   // a curve through all four points
      vec3 c = q0 * k * k * k + m1 * 3. * k * k * t + m2 * 3. * k * t * t + q3 * t * t * t, tan_ = normalize((m1 - q0) * k * k + (m2 - m1) * 2. * k * t + (q3 - m2) * t * t + 1e-6);
      vec3 side = normalize(cross(tan_, qn) + 1e-6), up = cross(side, tan_); float W = qs.x * outline(t, qs.y) * (X * qs.w > 0. ? 1.14 : .80); c += side * X * W - up * X * X * W * .30;
      vCol = mix(qa, qb, smoothstep(.05, .95, t)) * mix(.42, 1.06, smoothstep(0., .38, t)); vF = vec3(X, t, qs.x > .085 ? 46. : 30.); vSeed = qs.z; vec3 objectNormal = normalize(up + side * X * .5);`
    const head = 'attribute vec3 q0, q1, q2, q3, qn, qa, qb; attribute vec4 qs;', u = {uBarbs: {value: 4.5}, uFray: {value: .8}}
    this.mesh = new THREE.Mesh(g, finish(material({roughness: .55}), u, vertex, head)); this.mesh.customDepthMaterial = finish(new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide}), u, vertex, head)
    this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true }
  /** f.pts: four world points, f.nrm: facing, f.wide, f.blunt, f.seed, f.lean */
  draw(inv) { const v = new THREE.Vector3(); this.list.forEach((f, i) => { f.pts.forEach((p, k) => v.copy(p).applyMatrix4(inv).toArray(this.a[k].array, i * 3)); v.copy(f.nrm).transformDirection(inv).toArray(this.n.array, i * 3); this.s.array.set([f.wide * (f.grow ?? 1), f.blunt, f.seed, f.lean], i * 4) })
    for (const a of [...this.a, this.n, this.s]) a.needsUpdate = true }
}
