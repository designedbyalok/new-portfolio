import * as THREE from 'three'
import {coatFeathers, Quills} from './feathers.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {fur} from './fur.js'
import {Torso, Hood, String_, Plume, STEP, smooth} from './garment.js'
import {Arm, POSE, at, mix} from './arms.js'
import {cycle, duration as LEN, clapStops as CLAP, stride, soleProfile, dance, reveal, applause, flourish} from './choreography.js'
import {finish, thread} from './finishes.js'
import {Face, MOODS, ACT} from './face.js'
import {bytes, unpack} from './assets.js'
/** The live bird. `o.pack` is the small game file; without it the full-size files beside the page are used. `o.controls` lets you turn it, `o.clear` leaves the background see-through, `o.eyes` is where to follow the pointer, `o.changed` is called when a movement starts or ends. */
export async function createBird(canvas, o = {}) {
const phone = Math.min(innerWidth, innerHeight) < 600
const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: !!o.clear, preserveDrawingBuffer: !!o.keep}); renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02
const scene = new THREE.Scene(); if (!o.clear) scene.background = new THREE.Color('#c98f1c')
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .36
const camera = new THREE.PerspectiveCamera(24, 1, .1, 60); camera.position.set(-4.6, 2.55, 10.9)
const orbit = o.controls ? new OrbitControls(camera, canvas) : {target: new THREE.Vector3(), update() { camera.lookAt(this.target) }}; orbit.target.set(0, 2.08, 0); orbit.enableDamping = true; orbit.enablePan = false; orbit.minDistance = 3.5; orbit.maxDistance = 14; orbit.maxPolarAngle = 1.62; orbit.update()
scene.add(new THREE.HemisphereLight('#fff6e0', '#a86f14', .5))
const key = new THREE.DirectionalLight('#fff1dc', 2.7); key.position.set(2.6, 6.5, 6.5); key.castShadow = true; key.shadow.mapSize.setScalar(o.clear ? 1024 : 2048); key.shadow.radius = 5; key.shadow.bias = -.0006; key.shadow.normalBias = .025
Object.assign(key.shadow.camera, {left: -2.6, right: 2.6, top: 3.2, bottom: -2.4, near: 1, far: 18}); key.target.position.set(0, 1.5, 0); scene.add(key, key.target)
if (o.clear) key.position.set(1.0, 8.5, 4.2)   // a higher light keeps the floor shadow inside a small picture
const rim = new THREE.DirectionalLight('#dff1ff', 2.0); rim.position.set(-4, 4, -5); scene.add(rim)
const fill = new THREE.DirectionalLight('#ffe3b0', .7); fill.position.set(-5, 2, 4); scene.add(fill)
const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 48), new THREE.ShadowMaterial({color: o.clear ? '#000000' : '#4a2c00', opacity: .34})); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor)
if (o.clear) {   // in the game: a soft round shadow under the feet. Safari can darken the whole floor with a real one.
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  r.addColorStop(0, '#0009'); r.addColorStop(.45, '#0005'); r.addColorStop(1, '#0000'); g.fillStyle = r; g.fillRect(0, 0, 128, 128)
  floor.geometry = new THREE.PlaneGeometry(2.9, 1.7); floor.material = new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false}); floor.position.y = .004; floor.receiveShadow = false
}

// Soft fabric grain without texture coordinates: the same noise seen from three sides.
function grain() {
  const s = 256, c = new Uint8Array(s * s * 4), h = new Float32Array(s * s); let q = 9; const r = () => (q = q * 16807 % 2147483647) / 2147483647
  for (let i = 0; i < 9000; i++) { const x = r() * s, y = r() * s, a = r() * 6.28, l = 3 + r() * 6; for (let k = 0; k < l; k++) h[((y + Math.sin(a) * k + s) % s | 0) * s + ((x + Math.cos(a) * k + s) % s | 0)] += .5 }
  const at = (x, y) => Math.min(2, h[((y + s) % s) * s + (x + s) % s])
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) c.set([128 + 40 * (at(x + 1, y) - at(x - 1, y)), 128 + 40 * (at(x, y + 1) - at(x, y - 1)), 90 + 70 * at(x, y), 255], (y * s + x) * 4)
  const t = new THREE.DataTexture(c, s, s); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t
}
const torso = new Torso(), two = () => [new THREE.Vector3(), new THREE.Vector3()]
const G = grain(), cloth = {uCage: {value: torso.map}, uBend: {value: [0, 0]}, uIn: {value: [0, 0]}, uPA: {value: [new THREE.Vector3(), new THREE.Vector3()]}, uPB: {value: [new THREE.Vector3(), new THREE.Vector3()]}, uFlop: {value: 0}, uRaise: {value: [0, 0]}, uSagU: {value: two()}, uSagF: {value: two()}}
// How each part of the garment is worn: where the cloth moves to, and where it folds.
const DRAPE = `vec3 drape(vec3 p, vec3 n) {
    float th = atan(p.x, p.z); vec4 d = texture2D(uCage, vec2(th / 6.28318 + .5 + .0125, (2.12 - p.y) / 1.06 * (10. / 11.) + .5 / 11.));
    float on = smoothstep(2.2, 2.0, p.y), low = smoothstep(1.24, 1.30, p.y), k = max(d.w, .20 * exp(-pow((p.y - 1.36) / .10, 2.))) * on * low;
    float wave = sin(p.y * 47. + 2.3 * sin(th * 2. + 1.) + 1.1 * sin(th * 5.)), cross_ = sin(p.y * 29. + th * 7.);
        vec2 r = vec2(.60 - abs(p.x), 1.93 - p.y); float l = length(r), an = atan(r.x, r.y), up = p.x > 0. ? uRaise[0] : uRaise[1];   // creases fan out from the armpit
    float fan = sin(an * 10. + 2. * sin(l * 5.) + (p.z > 0. ? 0. : 1.4)) * smoothstep(.10, .26, l) * smoothstep(.85, .30, l) * (.011 + .020 * up);
    return p + d.xyz * on + n * fan * on + n * k * (.022 + .034 * wave + .014 * cross_); }`
const WEAR = {hoodie: DRAPE + 'vec3 wear(vec3 p, vec3 n) { return drape(p, n); }',
  pocket: DRAPE + `
  float shove(vec3 q, int i) { vec3 A = i == 0 ? uPA[0] : uPA[1], B = i == 0 ? uPB[0] : uPB[1]; vec2 ab = B.xy - A.xy; vec3 c = mix(A, B, clamp(dot(q.xy - A.xy, ab) / (dot(ab, ab) + 1e-5), 0., 1.));
    float d = max(0., length((q.xy - c.xy) * vec2(1., .85)) - .085); return max(0., c.z + .135 - q.z) * exp(-d * d / .0300) * (i == 0 ? uIn[0] : uIn[1]); }
  vec3 wear(vec3 p, vec3 n) { vec3 o = normalize(vec3(p.x * 1.35, 0., p.z * 1.56)), q = drape(p, o);
    float a = shove(q, 0), b = shove(q, 1), sewn = sin(1.5708 * clamp((.212 - abs(p.y - 1.465)) / .10, 0., 1.)), s = pow(a * a * a + b * b * b + 1e-9, 1. / 3.);
    float crease = s * .06 * sin(p.y * 60. + 9. * abs(p.x) + 2. * sin(p.x * 11.)) * smoothstep(.02, .12, s);
    return q + normalize(o + vec3(0., 0., 1.)) * (s + crease + uFlop * (.4 + abs(p.x))) * sewn; }`,
  sleeve: `vec3 wear(vec3 p, vec3 n) {
    float s = p.x > 0. ? 1. : -1.; int i = p.x > 0. ? 0 : 1; vec3 q = p - vec3(.64 * s, 1.95, -.04); vec3 D = vec3(.3304 * s, -.9439, 0.), O = vec3(.9439 * s, .3304, 0.);
    float a = dot(q, D), inner = .5 - .5 * dot(normalize(q - D * a + 1e-4), O), th = atan(q.z, dot(q, O)), b = i == 0 ? uBend[0] : uBend[1];
    float fold = exp(-pow((a - .53) / .17, 2.)) * b, rows = sin(a * 62. + 1.7 * sin(th * 2.) + .7 * sin(th * 5.));
    vec3 sag = mix(i == 0 ? uSagU[0] : uSagU[1], i == 0 ? uSagF[0] : uSagF[1], smoothstep(.38, .66, a)) * smoothstep(.02, .35, a) * smoothstep(1.03, .80, a);
    float under = max(0., dot(n, normalize(sag + 1e-5))) * length(sag) * 9.;
    return p + sag * (.35 + .65 * max(0., dot(n, normalize(sag + 1e-5)))) + n * (fold * inner * (.012 + .040 * rows) + fold * (1. - inner) * .02 + under * .016 * sin(a * 40. + 1.4 * sin(th * 3.))); }`}
function fabric(m, scale, amount, kind) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, cloth, {uG: {value: G}})
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        varying vec3 vO, vON; ${kind === 'hood' ? 'attribute vec3 aRest;' : ''} uniform sampler2D uCage; uniform float uBend[2], uRaise[2], uIn[2], uFlop; uniform vec3 uPA[2], uPB[2]; uniform vec3 uSagU[2], uSagF[2]; ${WEAR[kind] || ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        ${WEAR[kind] ? `vec3 worn = wear(position, normal); { vec3 tA = normalize(cross(normal, abs(normal.y) < .9 ? vec3(0., 1., 0.) : vec3(1., 0., 0.))), tB = cross(normal, tA); float e = .008;
          vec3 nn = cross(wear(position + tA * e, normal) - worn, wear(position + tB * e, normal) - worn); objectNormal = normalize(nn) * sign(dot(nn, cross(tA, tB)) + 1e-9) * sign(dot(cross(tA, tB), normal)); }` : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vO = ${kind === 'hood' ? 'aRest' : 'position'}; vON = ${kind === 'hood' ? 'normalize(aRest - vec3(0., 2.2, 0.))' : 'normal'}; ${WEAR[kind] ? 'transformed = worn;' : ''}`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO, vON; uniform sampler2D uG;\n' + thread)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec3 k = pow(abs(normalize(vON)), vec3(4.)); k /= k.x + k.y + k.z; vec3 gp = vO * ${scale.toFixed(2)};
        vec3 gx = texture2D(uG, gp.zy).xyz, gy = texture2D(uG, gp.xz).xyz, gz = texture2D(uG, gp.xy).xyz, gg = gx * k.x + gy * k.y + gz * k.z;
        normal = normalize(normal + vec3(gg.xy - .5, 0.) * ${amount.toFixed(2)}); diffuseColor.rgb *= .86 + .27 * gg.z; ${finish[kind] || ''}`)
  }
  m.customProgramCacheKey = () => 'fabric' + kind + scale + amount
  return m
}
// Cotton twill: slanted ridges crossed by threads, fading out before they get finer than a pixel.
function twill(m) {
  m.onBeforeCompile = s => {
    s.uniforms.uG = {value: G}
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO, vON;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position; vON = normal;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vO, vON; uniform sampler2D uG;
      vec3 weave(vec2 p) {   // xy: slope, z: height
        float a = (p.x + p.y * 1.35) * 400., b = (p.x * 1.2 - p.y) * 260., f = 1. - smoothstep(.8, 2.2, fwidth(a)), g = 1. - smoothstep(.8, 2.2, fwidth(b));
        return vec3(-cos(a) * f * vec2(.6, .8) + cos(b) * g * .35 * vec2(.77, -.64), sin(a) * f * .7 + sin(b) * g * .3); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec3 k = pow(abs(normalize(vON)), vec3(6.)); k /= k.x + k.y + k.z;
        vec3 w = weave(vO.zy) * k.x + weave(vO.xz) * k.y + weave(vO.xy) * k.z, soft = texture2D(uG, vO.zy * 1.6).xyz * k.x + texture2D(uG, vO.xz * 1.6).xyz * k.y + texture2D(uG, vO.xy * 1.6).xyz * k.z;
        normal = normalize(normal + vec3(w.xy * .22 + (soft.xy - .5) * .45, 0.));
        diffuseColor.rgb *= (.90 + .20 * soft.z) * (1. + .22 * w.z);`)
  }
  m.customProgramCacheKey = () => 'twill'
  return m
}
function shade(o, kind) { if (!WEAR[kind]) return; const d = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking}); d.onBeforeCompile = s => { Object.assign(s.uniforms, cloth)
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform sampler2D uCage; uniform float uBend[2], uRaise[2], uIn[2], uFlop; uniform vec3 uPA[2], uPB[2]; uniform vec3 uSagU[2], uSagF[2]; ${WEAR[kind]}`).replace('#include <begin_vertex>', 'vec3 transformed = wear(position, normal);') }
  d.customProgramCacheKey = () => 'shade' + kind; o.customDepthMaterial = d }
const wool = (kind, rib) => fabric(new THREE.MeshPhysicalMaterial({name: kind, vertexColors: true, color: rib ? '#549c0c' : '#62b410', roughness: .92, sheen: .3, sheenRoughness: .5, sheenColor: '#b8f060', side: kind === 'hood' ? THREE.DoubleSide : THREE.FrontSide}), 2.4, kind === 'hood' ? .5 : .75, kind)
const root = new THREE.Group(); scene.add(root)
const files = o.pack ? await unpack(o.pack) : {model: (await new GLTFLoader().loadAsync('bird.glb')).scene, fur: 'fur.bin', feathers: 'feathers.bin', rig: await (await fetch('rig.json')).json()}, model = files.model, rig = files.rig; root.add(model)
const B = {}, meshes = {}
model.traverse(o => {
  if (o.isBone) { B[o.name] = o; o.home = o.position.clone(); o.homeQ = o.quaternion.clone() }
  if (!o.isMesh) return
  o.castShadow = o.receiveShadow = true; o.frustumCulled = false; const m = o.material, n = m.name; meshes[n] = o
  const phys = p => { o.material = new THREE.MeshPhysicalMaterial({name: n, color: m.color, vertexColors: true, roughness: m.roughness, ...p}); return o.material }
  if (n === 'hoodie' || n === 'pocket' || n === 'sleeve' || n === 'rib') { o.material = wool(n, n === 'rib'); shade(o, n) }
  if (n === 'shorts') twill(phys({color: '#45464c', roughness: .94, sheen: .25, sheenRoughness: .6, sheenColor: '#8a8d98'}))
  if (n === 'metal') phys({color: '#c9ccd2', metalness: 1, roughness: .26})
  if (n === 'thread') phys({color: '#63646b', roughness: .85})
  if (n === 'white') fabric(phys({color: '#f6f6f3', roughness: .52, clearcoat: .15}), 2.2, .24, 'shoe')
  if (n === 'sole') fabric(phys({color:'#f1f1ee',roughness:.72}),1.8,.26,'sole')
  if (n === 'lace') fabric(phys({color:'#fff',roughness:.9,sheen:.32,sheenColor:'#fafafa'}),2.8,.76,'lace')
  if (n === 'skin') phys({color: '#0d6dbe', roughness: 1})
  if (n === 'mouth') phys({color: '#5a1019', roughness: .5, vertexColors: false})
  if (n === 'tongue') phys({color: '#f0647a', roughness: .45, clearcoat: .2, vertexColors: false})
  if (['eye', 'iris', 'pupil', 'stripe', 'lid'].includes(n)) o.visible = false   // drawn live by the face instead
  if (n === 'lid') phys({color: '#1787cf', roughness: .7, sheen: .25, sheenColor: '#4ab8ff'})
  if (n === 'feather') phys({color: '#1fa4f5', roughness: .6, sheen: .25, sheenColor: '#5cc4ff', side: THREE.DoubleSide})
  if (n === 'beak') phys({color: '#ff7a10', roughness: .34, clearcoat: .35, clearcoatRoughness: .3})
  if (n === 'eye') phys({color: '#fff6e8', emissive: '#4a463e', emissiveIntensity: .5, roughness: .12, clearcoat: 1})
  if (n === 'frame') phys({color: '#08080b', roughness: .16, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.6})
  if (n === 'lens') { o.material = new THREE.MeshPhysicalMaterial({name: n, color: '#0d1a22', transparent: true, opacity: .13, roughness: .04, clearcoat: 1, envMapIntensity: 1.8, depthWrite: false}); o.castShadow = false }
})
// A taller build: longer legs and a longer neck. Everything worn is hung from the same bones, so it follows.
const LIFT = .19, NECK = .12; B.root.position.y += LIFT; for (const f of ['footL', 'footR']) B[f].home.y -= LIFT; B.head.position.y += NECK; B.head.home.y += NECK
const coat = await fur(files.fur, meshes.skin); root.add(coat); if (phone) { coat.geometry.instanceCount = 12000; coat.u.uWide.value = .007 }
const plumage = await coatFeathers(files.feathers, coat.u, phone); root.add(plumage); if (meshes.feather) meshes.feather.visible = false   // crest and tail are drawn as real feathers below

// Brows, cheeks and beak corners move with the face.
const face = new Face(coat.u, B); root.add(face.group, face.brows.mesh)
meshes.skin.material.onBeforeCompile = s => { s.uniforms.uFace = coat.u.uFace; s.uniforms.uPuff = coat.u.uPuff; s.uniforms.uJaw = coat.u.uJaw; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + ACT).replace('#include <begin_vertex>', 'vec3 transformed = act(position); vGape = mouth(position);').replace('#include <common>', '#include <common>\nvarying float vGape;')
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGape;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(.075, .006, .011), smoothstep(.3, .7, vGape));') }
meshes.beak.material.onBeforeCompile = s => { Object.assign(s.uniforms, face.beak); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uSmile;').replace('#include <begin_vertex>', `#include <begin_vertex>
  float cn = smoothstep(.05, .15, abs(position.x)) * smoothstep(.82, .62, position.z) * smoothstep(.12, .0, abs(position.y - 2.46)); transformed.y += uSmile * .045 * cn; transformed.x += sign(position.x) * max(0., uSmile) * .030 * cn;`) }
const hood = new Hood(wool('hood')); root.add(hood.mesh)
const strings = [1, -1].map(s => new String_(s, rig.front, new THREE.MeshPhysicalMaterial({color: '#4f940b', roughness: .9}), new THREE.MeshPhysicalMaterial({color: '#f4f4f1', roughness: .4}))); strings.forEach(s => { root.add(s.group); s.bulge = (x, y) => {   // the strings rest on the pocket too
  let sum = 0; for (let i = 0; i < 2; i++) { const A = cloth.uPA.value[i], E = cloth.uPB.value[i], ax = E.x - A.x, ay = E.y - A.y, t = THREE.MathUtils.clamp(((x - A.x) * ax + (y - A.y) * ay) / (ax * ax + ay * ay + 1e-5), 0, 1), d = Math.max(0, Math.hypot(x - A.x - ax * t, (y - A.y - ay * t) * .85) - .085); sum += (Math.max(0, A.z + (E.z - A.z) * t + .135 - s.flat(x, y)) * Math.exp(-d * d / .03) * cloth.uIn.value[i]) ** 3 }
  return (s.side > 0 ? .034 * smooth(1.70, 1.80, y) : 0) + Math.cbrt(sum) * Math.sin(1.5708 * THREE.MathUtils.clamp((.212 - Math.abs(y - 1.465)) / .10, 0, 1)) } })
const arms = [new Arm(B, 'L', 'pocket'), new Arm(B, 'R', 'pocket')]; arms.forEach(a => a.lift = LIFT)
// Long feathers. Each is a springy chain of three links: [base, tip, half width, bow, facing], measured on the bird at rest.
const v3 = a => new THREE.Vector3(...a), long = ([b, e, w, bow, face], where, k, limp, col) => { const pts = [0, .34, .67, 1].map(t => b.map((v, i) => v + (e[i] - v) * t + bow[i] * 4 * t * (1 - t))); return {plume: new Plume(null, pts, k, limp), where, face: v3(face).normalize(), wide: w, blunt: .42, seed: Math.random(), lean: Math.sign(e[0] - b[0]) || 1, base: col[0], tip: col[1], pts: pts.map(v3), nrm: v3(face)} }
const SKY = ['#0f9cf2', '#35c4ff'], DEEP = ['#0a83e4', '#1badfb'], K1 = [.050, .020, .010], K2 = [.046, .022, .013]
const crest = [[[0, 3.36, -.01], [.05, 4.06, -.10], .078, [.05, .02, -.03], [.1, .1, 1]], [[-.04, 3.37, 0], [-.17, 4.00, -.06], .082, [-.04, .06, 0], [0, .1, 1]], [[-.08, 3.35, .02], [-.37, 3.82, -.02], .074, [-.03, .07, 0], [.1, .2, 1]], [[-.10, 3.32, .03], [-.47, 3.52, .02], .058, [0, .06, 0], [.1, .4, 1]], [[.04, 3.35, -.05], [.16, 3.78, -.20], .062, [.04, .04, -.02], [.1, .1, 1]]].map(q => Object.assign(long(q, 'head', K1, 1.5, SKY), {blunt: .34}))
const tail = [[-1.30, 1.62, -.96, .120], [-1.44, 1.38, -.92, .130], [-1.42, 1.12, -.90, .130], [-1.24, .90, -.92, .120], [-1.00, 1.74, -1.14, .115], [-1.02, 1.30, -1.26, .125], [-.94, 1.00, -1.18, .115]].map(([x, y, z, w], i) => long([[-.36 + .02 * i, 1.03 + .01 * i, -.58], [x, y, z], w, [-.03, .08, -.03], [-.5, .8, .35]], 'spine', K2, 1.4, DEEP))
  .concat([[-.86, 1.38, -.92], [-.90, 1.16, -.88], [-.72, 1.28, -1.02]].map(([x, y, z], i) => long([[-.40, 1.05, -.57 + .02 * i], [x, y, z], .095, [0, .07, 0], [-.5, .8, .4]], 'spine', K1, 1, SKY)))
/** A wing on each hand: long flight feathers fanned from the palm, with shorter ones covering their roots on both sides. */
const wings = arms.map((arm, w) => { const list = []
  for (let i = 0; i < 8; i++) { const u = i / 7; list.push({u, len: .74 - .34 * u ** 1.6 - .06 * (i === 0), wide: .082, off: (i % 2 ? .006 : -.002), from: .16 - .26 * u, side: -.045 + .13 * u, col: DEEP}) }
  for (const face of [1, -1]) for (let i = 0; i < 7; i++) { const u = i / 6; list.push({u, len: .36 - .11 * u, wide: .068, off: face * (.040 + .004 * (i % 2)), from: .10 - .22 * u, side: -.045 + .11 * u, col: SKY}) }
  return {arm, open: 0, vel: 0, fan: list.map(f => Object.assign(long([[0, 0, 0], [0, -f.len, 0], f.wide, [0, 0, 0], [0, 0, 1]], 'hand' + w, [.16, .085, .055], 1.1, f.col), {f, blunt: .60}))} })
const quills = new Quills([...crest, ...tail, ...wings.flatMap(w => w.fan)]); root.add(quills.mesh)
const plumes = quills.list.map(q => [q.plume, q]), HAND = [new THREE.Matrix4(), new THREE.Matrix4()], one = new THREE.Vector3(1, 1, 1), a1 = new THREE.Vector3(), a2 = new THREE.Vector3(), a3 = new THREE.Vector3()
function spreadWings(dt) { wings.forEach((w, i) => { const x = w.arm, busy = action === 'hoodUp' || action === 'hoodDown', clap = action === 'clap', want = (1 - x.tuck) * (busy ? .22 : clap ? .55 : !action && BODY[mood]?.arms ? BODY[mood].arms[2] : 1); w.vel += ((want - w.open) * 120 - w.vel * 14) * dt; w.open = THREE.MathUtils.clamp(w.open + w.vel * dt, 0, 1.15)
  const o = w.open, hand = B[i ? 'haR' : 'haL']; hand.matrixWorld.decompose(a1, Q, a2); HAND[i].compose(a1, Q, one); const d = x.d0, p = x.p0, c = a3.crossVectors(d, p).multiplyScalar(x.k)
  for (const q of w.fan) { const f = q.f, ang = (-.26 + 1.42 * f.u) * o * (f.off > .03 || f.off < -.03 ? .92 : 1) + .05 * (1 - o), L = f.len * (.24 + .76 * Math.min(1, o * 1.15)), R = q.plume.rest, cs = Math.cos(ang), sn = Math.sin(ang)
    for (let j = 0; j < 4; j++) { const t = [0, .34, .67, 1][j], bow = .10 * L * t * t * o; R[j].copy(d).multiplyScalar(f.from * (.5 + .5 * o) + .06 + L * t * cs - bow * sn).addScaledVector(c, f.side * (.4 + .6 * o) + L * t * sn + bow * cs).addScaledVector(p, f.off + .07 * L * t * t) }
    q.plume.measure(); q.face.copy(p); q.grow = .55 + .45 * Math.min(1, o) }
  // the feathered fingers fold down into a palm once the wing is open
  for (const [j, [a]] of x.f.entries()) a.scale.setScalar(1 - (j === 3 ? .85 : .62) * smooth(.15, .8, o)) }) }
function drawQuills() { const k = smooth(.35, .9, hood.s), sag = clampUp(-face.now.crest) * (1 - k), perk = clampUp(face.now.crest) * (1 - smooth(.2, .6, hood.s)); plumes.forEach(([p, q]) => { const M = q.where === 'head' ? H_ : q.where === 'spine' ? S_ : HAND[+q.where[4]]; p.p.forEach((x, i) => q.pts[i].copy(x.p)); q.nrm.copy(q.face).transformDirection(M)
    if (q.where === 'head' && k) q.pts.forEach((x, i) => x.lerp(a1.copy(p.rest[0]).add(a2.set(p.rest[3].x * .18 * i, -.02 - .035 * i * i, -.13 * i)).applyMatrix4(M), k))   // the crest lies flat under the hood
    if (q.where === 'head' && sag > .01) { const n = Math.hypot(p.rest[3].x * 3, .5), dx = p.rest[3].x * 3 / n, dz = .5 / n   // wilted: each one rises a little, then flops over
q.pts.forEach((x, i) => { if (!i) return; const out = [0, .07, .24, .37][i], up = [0, .19, .21, .05][i]; x.lerp(a1.copy(p.rest[0]).add(a2.set(dx * out, up, dz * out)).applyMatrix4(M), sag * .92) }); q.nrm.lerp(a1.set(dx * .5, 1, dz * .5).normalize().transformDirection(M), sag).normalize() }
    if (q.where === 'head' && perk > .01) q.pts.forEach((x, i) => x.add(a1.set((p.rest[i].x + .06) * .35, .05 * i / 3, .05 * i / 3).multiplyScalar(perk).transformDirection(M).multiplyScalar(perk * Math.hypot((p.rest[i].x + .06) * .35, .07 * i / 3))))   // and fans out when startled
  }); quills.draw(I_); face.draw(H_, I_) }

// Springs: a point that chases another and overshoots. What trails behind is what we bend by.
class Lag { constructor(k, c, max) { Object.assign(this, {k, c, max, x: null, v: new THREE.Vector3(), out: new THREE.Vector3()}) }
  step(to, dt) { if (!this.x) this.x = to.clone(); const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n
    for (let i = 0; i < n; i++) { this.v.addScaledVector(this.out.copy(to).sub(this.x), this.k * h).multiplyScalar(Math.exp(-this.c * h)); this.x.addScaledVector(this.v, h) }
    return this.out.copy(this.x).sub(to).clampLength(0, this.max) } }
const hairL = new Lag(300, 20, .12), hairR = new Lag(280, 18, .6), sagL = arms.map(() => new Lag(260, 20, .06)), flop = new Lag(240, 19, .2)
const clampUp = x => Math.min(1, Math.max(0, x))
// What the body does in each mood. arms: left pose, right pose, how far the wings open. move(u): head, body and feet, u seconds in.
let mood = 'cool', currentFace = 'cool', felt = 0; const osc = (u, f, p = 0) => Math.sin(u * f + p)
const shift = (p, x, y, z) => ({...p, w: [p.w[0] + x, p.w[1] + y, p.w[2] + z]})
const BODY = {
  proud: {arms:[()=>POSE.hips,()=>POSE.hips,.18],move:u=>({pitch:-.055,hx:-.11,hz:.08,lean:-.037,sq:.015})},
  oops: {arms:[()=>POSE.belly,()=>POSE.cheeks,.19],move:u=>({hx:.11,hz:-.16,lean:.05,sq:-.044,pitch:.056+.05*Math.exp(-u*3)*osc(u,12)})},
  wry: {arms:[1,-1].map(k=>u=>({...POSE.dance,w:[1.19,1.72+.17*k+.15*Math.exp(-((u-.78)**2)/.09),.57],d:[.72,.34,.54],p:[-.18,1,-.04],c:.09})).concat(.68),move:u=>({hz:.15,hx:-.04,lean:.036,sq:.017*osc(u,4)})},
  happy: {arms: [u => shift(POSE.cheer, .05 * osc(u, 9), .10 * Math.abs(osc(u, 6)), 0), u => shift(POSE.cheer, .05 * osc(u, 9), .10 * Math.abs(osc(u, 6)), 0), 1], move: u => ({sq: .035 * Math.abs(osc(u, 6)) - .02, y: .06 * Math.max(0, osc(u, 12, -1.57)) * smooth(3, 2.2, u % 5), hz: .09 * osc(u, 3), hx: -.05, lean: .03 * osc(u, 3)})},
  laugh: {arms: [u => shift(POSE.belly, 0, .012 * osc(u, 15), 0), u => shift(POSE.belly, .02, -.10 + .012 * osc(u, 15), .02), .12], move: u => { const w = .55 + .45 * osc(u, 1.7); return {sq: .013 * osc(u, 15) * w, pitch: -.05 + .10 * osc(u, 1.7), hx: -.10 + .16 * osc(u, 1.7) + .03 * osc(u, 15) * w, hz: .06 * osc(u, 2.3)} }, face: u => ({jaw: .62 + .20 * osc(u, 15)})},
  wow: {arms: [() => POSE.cheeks, () => POSE.cheeks, .35], move: u => ({y: u < .42 ? .7 * (u / .42) * (1 - u / .42) : 0, sq: -.07 * Math.exp(-Math.max(0, u - .42) * 7) * smooth(.40, .46, u), pitch: -.07, hx: -.06, hz: .02 * osc(u, 2)}), face: u => ({jaw: .60 + .04 * osc(u, 2.5)})},
  think: {arms: [() => POSE.across, u => shift(POSE.chin, 0, .02 * osc(u, 4), 0), .04], move: u => ({hz: -.13 + .03 * osc(u, .9), hx: -.05, lean: .02, fr: .05 * Math.max(0, osc(u, 7)) * smooth(-.2, .3, osc(u, .8))})},
  sad: {arms: [() => POSE.droop, () => POSE.droop, .30], move: u => { const sigh = Math.max(0, osc(u, 1.4)) ** 3; return {sq: -.045 + .035 * sigh, pitch: .06 - .04 * sigh, hx: .24 - .10 * sigh, hz: .05 * osc(u, .7), lean: .02 * osc(u, .5)} }},
  angry: {arms: [() => POSE.hips, () => POSE.hips, .10], move: u => ({pitch: .07, hx: .10, hz: .008 * osc(u, 41), sq: .015 + .008 * osc(u, 9), fl: .07 * Math.max(0, osc(u, 8.5)), lean: -.02})},
  wink: {move: u => ({hz: .15 * smooth(0, .25, u), hx: .02, lean: -.04 * smooth(0, .25, u), sq: .03 * Math.exp(-u * 5) * osc(u, 18)}), face: u => { const again = u % 3.4; return again < 1.5 ? {} : {R: {up: .58, low: -.28, raise: .6, cheek: .6}} }},
  sleepy: {move: u => { const c = u % 5, nod = smooth(.3, 3.6, c) * smooth(4.05, 3.85, c); return {hx: .05 + .36 * nod, hz: .12 * nod, pitch: .05 * nod, sq: -.02 * nod + .02 * osc(u, 1.6)} }, face: u => { const c = u % 5, wake = smooth(3.8, 3.95, c) * smooth(5, 4.4, c); return {up: -.10 - .26 * smooth(.3, 2.2, c) + .95 * wake, low: -.44 - .1 * wake, raise: -.1 + .9 * wake} }},
}
const WITH = {bow:'wry',pump:'proud',leap:'happy',dance: 'grin', clap: 'happy', wave: 'grin', jump: 'wow', spin: 'grin'}   // the face that goes with a movement when no mood is set
function feel(m) { mood = MOODS[m] ? m : 'cool'; felt = clock; face.blinkAt = clock + (m === 'wow' ? 3 : 1.6); face.next = 0; action = null; label() }
const EYES = new THREE.Vector3(0, 2.86, .5), want = {you: [0, 0], at: [0, 0], close: false}, head_ = new THREE.Vector2(); let pointed = -9
function lookAt(o, p) { p.applyMatrix4(I_).sub(EYES); p.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0); o[0] = Math.atan2(p.x, p.z); o[1] = Math.atan2(p.y, Math.hypot(p.x, p.z)) }
let action = null, began = 0, spin = 0, out = false, up = false; const W = new THREE.Vector3(), turn = new THREE.Vector3(), Q = new THREE.Quaternion(), QI = new THREE.Quaternion(), E = new THREE.Euler()
const play = a => { if (action === 'hoodUp') { up = true } if (action === 'hoodDown') up = false; if (a === 'hands') { out = !out; action = null } else { action = a === 'hood' ? (up ? 'hoodDown' : 'hoodUp') : a; began = clock } label() }
const label = () => o.changed?.({mood, action, out, up: action === 'hoodUp' || (up && action !== 'hoodDown')})
// Downloaded pairs to compare with, on this computer only: the files are not in Git and carry other brands' designs.
const pairs = [{name: 'Ours', parts: ['white', 'lace', 'sole'].map(n => meshes[n]).filter(Boolean)}]; let worn = 0
pairs[0].floor = measurePair(pairs[0])
const TINT = {part_blade_blinn31SG: '#1f8fe6', part_blinn7SG: '#1f8fe6', part_blinn1SG: '#f4f4f1', part_blinn6SG: '#d5dbe2'}
// Shoe colours, by part. The cleaned low-top stores its parts in the vertex colours: sole, straps, laces; the rest is the upper.
const paintJob = {upper: '#f7f7f4', straps: '#2aa9f5', laces: '#ffffff', sole: '#f1f1ee'}, dye = Object.fromEntries(Object.entries(paintJob).map(([k, v]) => [k, {value: new THREE.Color(v)}]))
function dyed(map) { const m = new THREE.MeshPhysicalMaterial({map, vertexColors: true, roughness: .62, clearcoat: .12, clearcoatRoughness: .5, side: THREE.DoubleSide}); map.anisotropy = 8; map.colorSpace = THREE.NoColorSpace
  m.onBeforeCompile = s => { Object.assign(s.uniforms, {dU: dye.upper, dS: dye.straps, dL: dye.laces, dO: dye.sole}); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = position;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ; uniform vec3 dU, dS, dL, dO;').replace('#include <map_fragment>', '').replace('#include <color_fragment>', `
      vec3 k = smoothstep(.35, .65, vColor.rgb); vec3 part = mix(mix(mix(dU, dO, k.r), dL, k.b), dS, k.g); float d = texture2D(map, vMapUv).r / .8;
      float r = (vQ.y * 1.2 + vQ.z) * 260., rib = sin(r) * (1. - smoothstep(1., 2.6, fwidth(r)));   // woven ribs on the straps
      diffuseColor.rgb = part * mix(1., d, .85) * (1. + k.g * .13 * rib);`) }; return m }
async function pair(name, file) { const g = await new GLTFLoader().loadAsync(file), sk = meshes.hoodie.skeleton, parts = [], list = []; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh) list.push(o) })
  for (const o of list) { let p = o; while (p && !/^shoe[LR]/.test(p.name)) p = p.parent; const foot = p.name.startsWith('shoeL') ? 'footL' : 'footR', inv = sk.boneInverses[sk.bones.findIndex(b => b.name === foot)], map = o.material.map
    o.material = o.material.name === 'clean' ? dyed(map) : new THREE.MeshPhysicalMaterial({map, vertexColors: !!o.geometry.attributes.color, color: map ? '#ffffff' : TINT[o.material.name] || '#fafaf7', roughness: map ? .7 : .5, clearcoat: map ? 0 : .15, side: THREE.DoubleSide}); o.castShadow = o.receiveShadow = true; o.frustumCulled = false
    new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld).decompose(o.position, o.quaternion, o.scale); B[foot].add(o); parts.push(o) }
  return {name, parts} }
function wear(i) { worn = i; pairs[i].floor ??= measurePair(pairs[i]); pairs.forEach((p, k) => p.parts.forEach(o => o.visible = k === i)) }
/** Adds a pair and puts it on. */
async function addShoes(name, file) { pairs.push(await pair(name, file)); wear(pairs.length - 1) }
function dyeShoe(p, c) { paintJob[p] = c; dye[p].value.set(c); const own = {upper: 'white', laces: 'lace', sole: 'sole'}[p]; if (own) meshes[own].material.color.set(c) }
// A downloaded pack of glasses, reshaped to this face. Also only on this computer.
const looks = [{name: 'Ours', parts: [meshes.frame, meshes.lens]}]; let look = 0
const SHAPES = {shield: 'Shield', angular: 'Angular', slim: 'Slim', browline: 'Browline', square: 'Square', hexgold: 'Hexagon gold', hexsteel: 'Hexagon steel', keyhole: 'Keyhole', cateye: 'Cat-eye', flattop: 'Flat top', roundwire: 'Round wire', roundblack: 'Round black'}
const TINTED = {Lente: ['#ff5a3c', '#3a0d08'], Lente2: ['#5be04a', '#0c3a10'], LenteGafas: ['#2a2f36', '#8b929a']}
function sheer(o, [top, low]) {  // lens colour fades from top to bottom
  const g = o.geometry, p = g.attributes.position, c = new Float32Array(p.count * 3), A = new THREE.Color(top), Z = new THREE.Color(low), k = new THREE.Color(); g.computeBoundingBox(); const {min, max} = g.boundingBox
  for (let i = 0; i < p.count; i++) k.lerpColors(Z, A, (p.getY(i) - min.y) / (max.y - min.y)).toArray(c, i * 3)
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return new THREE.MeshPhysicalMaterial({vertexColors: true, transparent: true, opacity: .72, roughness: .05, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide}) }
async function pack(file) { const g = await new GLTFLoader().loadAsync(file), sk = meshes.hoodie.skeleton, inv = sk.boneInverses[sk.bones.findIndex(b => b.name === 'head')], list = [], by = {}; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh) list.push(o) })
  for (const o of list) { let p = o; while (p && !p.name.startsWith('glasses_')) p = p.parent; const tag = p.name.slice(8), src = o.material, out = by[tag] ||= []
    new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld).decompose(o.position, o.quaternion, o.scale)
    if (TINTED[src.name]) o.material = sheer(o, TINTED[src.name])
    else if (src.map) {  // frame and lens share one picture: draw the solid part first, then the see-through part
      const solid = o.clone(); solid.material = src.clone(); Object.assign(solid.material, {transparent: false, alphaTest: .9, depthWrite: true, side: THREE.DoubleSide}); solid.castShadow = true; B.head.add(solid); out.push(solid)
      Object.assign(src, {transparent: true, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.5}) }
    else { o.material = new THREE.MeshPhysicalMaterial({color: src.name === 'MarcoGafas' ? '#d9a27c' : '#08080b', metalness: src.name === 'MarcoGafas' ? .7 : 0, roughness: .2, clearcoat: 1}); o.castShadow = true }
    B.head.add(o); out.push(o) }
  for (const k in SHAPES) if (by[k]) looks.push({name: SHAPES[k], parts: by[k]}) }
function see(i) { look = i; looks.forEach((p, k) => p.parts.forEach(o => o.visible = k === i)) }
const rot = (b, x, y, z) => B[b].quaternion.copy(B[b].homeQ).multiply(Q.setFromEuler(E.set(x, y, z)))
let clock = 0, outAt = -9, wasOut = false
let walking = false, pace = 0, stepAt = 0, facing = 0, walkAt = 0
// Scanned shoes can have a different outsole and heel height.
function measurePair(pair) {
  const points = [], v = new THREE.Vector3()
  for (const part of pair.parts) {
    const p = part.geometry.attributes.position
    part.updateMatrix()
    for(let i=0;i<p.count;i++) {
      v.fromBufferAttribute(p,i)
      if (!part.isSkinnedMesh) { v.applyMatrix4(part.matrix); v.y += .42 }
      if(v.y < .21) points.push([v.y,v.z])
    }
  }
  return soleProfile(points.length ? points : [[0,-.36],[.035,.68]])
}
const GRIP = 2.02   // where on the rim the hands hold it
function grip(k) {  // the hand follows the real edge of the hood
  hood.rim(GRIP * k, S_, H_, W).applyMatrix4(I_); W.x *= k; const s = hood.s, d = [-.42 + .30 * s, .80 - .22 * s, -.25 + .85 * s], n = Math.hypot(...d), back = .30 + .10 * s
  return {w: [W.x - d[0] / n * back + .05 + .07 * s, W.y - LIFT - d[1] / n * back, W.z - d[2] / n * back], d, p: [-1, -.15, -.25 * (1 - s)], e: [1, -.15 + .2 * s, .25 - .5 * s], c: .5, s: .06, t: .6} }
const S_ = new THREE.Matrix4(), H_ = new THREE.Matrix4(), R_ = new THREE.Matrix4(), UP_ = new THREE.Matrix4().makeTranslation(0, LIFT, 0), I_ = new THREE.Matrix4(), IR = {}
const WORN = new THREE.Matrix4(), mats = () => { S_.multiplyMatrices(B.spine.matrixWorld, IR.spine); H_.multiplyMatrices(B.head.matrixWorld, IR.head); R_.copy(root.matrixWorld).multiply(UP_); I_.copy(root.matrixWorld).invert() }
for (const n of ['spine', 'head']) { const sk = meshes.hoodie.skeleton; IR[n] = sk.boneInverses[sk.bones.findIndex(b => b.name === n)] }
function pose(t, dt) {
  let y = 0, sq = Math.sin(t * 1.9) * .008, lean = Math.sin(t * .8) * .012, pitch = 0, hy = Math.sin(t * .55) * .10, hx = Math.sin(t * .9) * .015, hz = Math.sin(t * .7) * .02, sway = 0, tw = 0, fl = 0, fr = 0, toe = 0; spin = 0
  if (action && t - began > LEN[action]) { if (action === 'hoodUp') up = true; if (action === 'hoodDown') up = false; action = null; label() }
  const a = action, u = t - began, moving = walking && (!a || a === 'wave' || a === 'jump')
  pace += (+moving - pace) * (1 - Math.exp(-dt*7))
  if (pace < .001) pace = 0
  if (a === 'spin') pace = 0
  facing = pace*(o.facing?.() ?? .74)
  if (pace) stepAt += dt/cycle
  const gait = stride(stepAt), air = a === 'jump' ? smooth(.05,.26,u)*smooth(1.2,.95,u) : 0
  const go = pace*(1-air)
  let feet = null, bob = 0
  const act = !a && !moving && BODY[mood], mu = t - felt, free = out || moving || !!(act && act.arms); if (free !== wasOut) { wasOut = free; outAt = t }
  const idle = out || wardrobe?.state.Hoodie===false ? POSE.hang : POSE.pocket, via = t - outAt < .40 ? POSE.exit : idle; let L = via, R = via, speed = 1, goal = up ? 1 : 0
  if (a) { const env = smooth(0, .3, u) * smooth(LEN[a], LEN[a] - .4, u), leave = p => [[.30, out ? p : POSE.exit], [LEN[a] - (out ? .3 : .74), p], [LEN[a] - .38, out ? idle : POSE.exit], [99, idle]]
    if (a === 'pump' || a === 'bow' || a === 'leap') {
      const p = flourish(a,u)
      lean += p.lean; tw = p.twist; sq -= p.crouch; y += p.height
      pitch += p.pitch ?? 0; hz += p.tilt; hx += p.nod; feet = p.feet
      L = p.left; R = p.right; speed = 1.95
    }
    if (a === 'dance') {
      const p = dance(u)
      lean += p.lean; sway = p.sway; tw = p.twist; sq -= p.crouch
      hz += p.tilt; hx += p.nod; hy += p.yaw; feet = p.feet
      L = at(leave(p.left),u); R = at(leave(p.right),u); speed = 1.76
    }
    if (a === 'jump') { const j = (u - .26) / .60, d = u - .86   // bend the legs, push off, fly in a clean arc, absorb the landing once
      if (j < 0) sq -= .095 * Math.sin(u / .26 * Math.PI / 2); else if (j < 1) { y = 4 * .66 * j * (1 - j); sq -= .095 * smooth(.16, 0, j); toe = .45 * Math.sin(j * Math.PI) } else sq -= .100 * Math.sin(Math.min(1, d / .08) * Math.PI / 2) * Math.exp(-Math.max(0, d - .08) * 7.5)
      pitch += .9 * Math.max(0, -sq - .01)
      const push = smooth(.14,.44,u)*smooth(1.09,.79,u)
      const reach = {...POSE.up,w:[1.34,2.26,.22],d:[.65,.81,.10]}
      const low = out || walking ? POSE.hang : POSE.exit
      L = R = mix(u>1.12 ? idle : low,reach,push); speed = 1.55
      hz += .09*push; hx -= .12*push
    }
    if (a === 'spin') {
      const p = reveal(u)
      spin = p.yaw; hy += p.head; tw = p.twist; lean += p.lean; hz += p.tilt
      sq -= p.crouch; feet = p.feet
      L = at(leave(p.left),u); R = at(leave(p.right),u); speed = 1.54
    }
    if (a === 'wave') { const w = Math.sin(u * 13) * smooth(.45, .7, u); L = at(leave({...POSE.up, w: [1.20 + .07 * w, 2.42, .42], d: [.12 + .55 * w, 1, .08], c: .04 + .06 * w}), u); hz += env * .10; hy += env * .12; lean -= env * .05; speed = 1.15 }
    if (a === 'clap') {
      const p = applause(u)
      L = at(leave(p.left),u); R = at(leave(p.right),u)
      speed = u>.46 && u<2.42 ? 3.55 : 1.5
      hx += env*(.045+.054*p.impact); sq -= env*.031*p.impact
      hz += p.tilt*env; pitch += env*.025*p.impact
    }
    if (a === 'hoodUp' || a === 'hoodDown') { const rise = a === 'hoodUp', G0 = .95, G1 = rise ? 1.95 : 1.65; goal = rise ? smooth(G0, G1, u) : 1 - smooth(G0, G1, u)
      const hands = k => at([[.28, out ? POSE.reach : POSE.exit], [.50, POSE.reach], [G1 + (rise ? .28 : .08), grip(k)], [LEN[a] - (out ? .45 : .74), POSE.reach], [LEN[a] - .38, out ? idle : POSE.exit], [99, idle]], u); L = hands(1); R = hands(-1); speed = u > .5 && u < G1 + .3 ? 1.9 : 1.15
      const work = smooth(.5, G0, u) * smooth(G1 + .3, G1, u); hx += work * (rise ? .20 : .10) - (rise ? .12 * smooth(G1 - .1, G1 + .1, u) * smooth(G1 + .5, G1 + .2, u) : 0); sq -= work * .02
      const tug = rise ? smooth(G1, G1 + .1, u) * smooth(G1 + .3, G1 + .16, u) : 0; sq -= tug * .035; hy *= 1 - work; hz *= 1 - work } }
  if (act) { const m = act.move?.(mu) ?? {}, k = smooth(0, .3, mu); y += m.y ?? 0; sq += (m.sq ?? 0) * k; pitch += (m.pitch ?? 0) * k; lean += (m.lean ?? 0) * k; hx += (m.hx ?? 0) * k; hy *= 1 - .6 * k; hz += (m.hz ?? 0) * k; fl += m.fl ?? 0; fr += m.fr ?? 0; if (act.arms && t - outAt >= .40) { L = act.arms[0](mu); R = act.arms[1](mu) } }
  if (go) {
    bob = go*gait.bob; sway += go*gait.sway; lean += go*gait.lean
    tw += go*gait.twist; pitch += go*.052; hx += go*(gait.nod-.036)
    hy += go*(gait.yaw-.16); hz += go*gait.tilt
  }
  if (moving && a !== 'jump') {
    // Ease hands out through the pocket openings. A greeting occupies only the waving arm.
    const freed = out ? 1 : smooth(.20,.44,t-walkAt)
    if (!a) L = mix(POSE.exit,gait.left,freed)
    R = mix(POSE.exit,gait.right,freed)
    speed = 1.94
  }
  // look: at you, at the pointer, or around the room; eyes go first and the head follows
  lookAt(want.you, W.copy(camera.position)); want.close = t - pointed < 2.5 && a !== 'spin'; if (want.close) lookAt(want.at, W.set(mouse.x, mouse.y, .5).unproject(camera).sub(camera.position).normalize().multiplyScalar(camera.position.distanceTo(orbit.target) * .62).add(camera.position))
  hy += face.turned.x * (a ? .15 : .42); hx -= face.turned.y * (a ? .10 : .32); head_.set(hy + tw * .5, -hx - pitch)
  const expression = a==='spin' ? (u>1.08 && u<1.71 ? 'wink' : 'grin')
    : (mood==='cool'||mood==='neutral') ? WITH[a] ?? mood : mood
  face.step(t,dt,expression,!a && act?.face ? act.face(mu) : null,want,head_)
  currentFace = expression
  arms.forEach(x => x.stop = a === 'clap' ? CLAP : null); hood.s = goal; coat.u.uHood.value = smooth(.2, .8, goal)
  // a body has bones: it sinks by bending its legs, and only breathes a little
  const drop = Math.min(.10, Math.max(0, -sq - .008) * 1.1); sq = THREE.MathUtils.clamp(sq, -.010, .014); root.position.y = y - drop + bob; root.rotation.y = spin + facing
  B.spine.position.copy(B.spine.home); B.spine.position.x += sway; B.spine.scale.set(1 - sq * .5, 1 + sq, 1 - sq * .5); rot('spine', pitch, tw, -lean)
  B.head.scale.set(1 / (1 - sq * .5), 1 / (1 + sq), 1 / (1 - sq * .5)); rot('head', hx, hy - tw * .5, hz + lean * .5)
  for (const [i,n] of ['footL','footR'].entries()) {
    const foot = B[n], f = gait.feet[i], v = i ? fr : fl, extra = feet?.[i]
    const roll = v*.86 + toe + f.r*go + (extra?.r ?? 0)
    foot.position.copy(foot.home)
    foot.position.x += extra?.x ?? 0
    foot.position.z += f.z*go + air*pace*(i ? -.24 : .26) + (extra?.z ?? 0)
    foot.position.y += drop - bob + v + f.y*go + (extra?.y ?? 0) + pairs[worn].floor(roll)
    foot.quaternion.copy(foot.homeQ).multiply(Q.setFromEuler(E.set(roll, extra?.yaw ?? 0,0,'YXZ')))
  }
  turn.set(hx, hy + spin + facing, hz - lean); root.updateMatrixWorld(true); mats()
  const n = Math.max(1, Math.ceil(dt / STEP)); for (let i = 0; i < n; i++) { arms[0].go(L, dt / n, L === POSE.pocket || L === POSE.exit ? 1.5 : speed); arms[1].go(R, dt / n, R === POSE.pocket || R === POSE.exit ? 1.5 : speed) } arms.forEach((x, i) => x.solve(root, WORN.multiplyMatrices(I_, S_), torso.drift[i]))
}
const local = v => v.applyQuaternion(QI), wpos = (b, o) => B[b].getWorldPosition(o)
let owed = 0; const X_ = new THREE.Matrix4(), raise = [0, 0], G_ = new THREE.Vector3()
function physics(dt) {
  root.updateMatrixWorld(true); mats(); root.getWorldQuaternion(QI).invert()
  // A cut to the rear view is a new starting pose, not an impulse to the cloth.
  if (Math.abs(turn.y-(hairR.lastYaw ?? turn.y))>2) {
    for (const lag of [hairL,hairR,flop,...sagL]) {lag.x=null; lag.v.set(0,0,0)}
    for (const sim of [torso,hood,...strings,...plumes.map(([p])=>p)]) sim.fresh=true
    owed=STEP
  }
  hairR.lastYaw=turn.y
  coat.u.uLin.value.copy(local(hairL.step(wpos('head', W), dt))).multiplyScalar(1.5); coat.u.uAng.value.copy(hairR.step(turn, dt)).multiplyScalar(.42)
  arms.forEach((x, i) => { raise[i] = cloth.uRaise.value[i] = smooth(1.5, 2.5, x.now.w[1]); cloth.uBend.value[i] = x.bend;  wpos(i ? 'elR' : 'elL', W); const lag = sagL[i].step(W, dt)
    for (const [bone, u, k] of [['sh', cloth.uSagU, .055], ['el', cloth.uSagF, .075]]) { B[bone + (i ? 'R' : 'L')].getWorldQuaternion(Q).invert(); G_.set(0, -k, 0).addScaledVector(lag, .9).applyQuaternion(Q); G_.addScaledVector(x.d0, -G_.dot(x.d0)); u.value[i].copy(G_).clampLength(0, .095) } })   // loose sleeves hang from the arm
  // where each hand is, measured inside the hoodie, so the pocket can bulge around it
  X_.copy(S_).invert(); arms.forEach((x, i) => { const sd = i ? 'R' : 'L', A = cloth.uPA.value[i], E = cloth.uPB.value[i]; wpos('ha' + sd, A); wpos(`f${sd}1b`, E); wpos(`f${sd}1a`, W); A.lerp(E, .35); E.addScaledVector(W.sub(E), -.65); A.applyMatrix4(X_); E.applyMatrix4(X_); cloth.uIn.value[i] = x.tuck; coat.u.uTuck.value.setComponent(i, x.tuck) })
  wpos('spine', W); flop.step(W, dt); cloth.uFlop.value = THREE.MathUtils.clamp(Math.abs(flop.out.y) * .35 + Math.max(0, flop.out.z) * .5, 0, .06)
  spreadWings(dt); torso.aim(S_, R_, raise); hood.aim(S_, H_); X_.copy(S_).invert(); owed = Math.min(owed + dt, STEP * 6); const wind = Math.sin(clock * 1.3) * .00002
  // the body moves evenly through the small steps, so fast moves don't jerk the cloth
  while (owed >= STEP) { owed -= STEP; torso.step(v => .60 * (1 - v) ** 2 + .075 + .06 * (v > .95), wind); hood.step(v => .50 * (1 - v) ** 2 + (action === 'hoodUp' || action === 'hoodDown' ? .16 : .075), wind); strings.forEach(s => s.step(S_, X_, wind)); plumes.forEach(([p, q]) => p.step(q.where === 'head' ? H_ : q.where === 'spine' ? S_ : HAND[+q.where[4]], clock, q.f ? .5 : 1.6)) }
  torso.share(S_); hood.draw(S_, H_, I_); strings.forEach(s => s.draw(I_)); drawQuills()
}
// Stroke the fur: the pointer presses strands down and drags them along.
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(9, 9), hit = new THREE.Vector3(), last = new THREE.Vector3(); let over = 0, moved = false
const eyes = o.eyes ?? canvas; eyes.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); if (!r.width || !r.height) return; mouse.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); moved = true; pointed = clock }); eyes.addEventListener('pointerleave', () => { over = 0; mouse.set(9, 9) })
function stroke(dt) {
  if (moved) { moved = false; ray.setFromCamera(mouse, camera); const h = ray.intersectObject(variant?.surface ?? meshes.skin, false)[0]; if (h) { root.worldToLocal(hit.copy(h.point)); if (!over) last.copy(hit); coat.u.uDrag.value.lerp(W.copy(hit).sub(last).multiplyScalar(2.5).clampLength(0, .16), .5); last.copy(hit); over = 1 } else over = 0 }
  const T = coat.u.uTouch.value; T.x = hit.x; T.y = hit.y; T.z = hit.z; T.w += (over - T.w) * Math.min(1, dt * 9); coat.u.uDrag.value.multiplyScalar(Math.exp(-dt * 3))
}
function size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.dataset.s === w + 'x' + h) return; if (!w || !h) return; canvas.dataset.s = w + 'x' + h; if (o.frame) { const f = o.frame(w, h, canvas.dataset.whole); camera.position.set(...f.from); orbit.target.set(0, f.look, 0) } renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < .62 ? 24 * .62 / (w / h) : 24; camera.updateProjectionMatrix() }
// Optional second sculpt. The body, IK, clothing and all gestures stay on the same rig.
const variant = await o.variant?.({root, meshes, face, coat, plumage, hood, strings, quills, crest, looks, see, camera, phone})
const wardrobe = o.wardrobe?.({root,B,meshes,hood,strings,pairs,coat,plumage,phone})
function step(dt) { clock += dt; pose(clock, dt); o.perform?.({dt, clock, B, face, floor: pairs[worn].floor}); physics(dt); wardrobe?.update(dt); variant?.update(dt, currentFace, action, clock - felt, want.close); stroke(dt); orbit.update(); coat.updateMatrixWorld(); coat.sync(camera, clock); coat.u.uKey.value.copy(key.position).sub(key.target.position).normalize().transformDirection(camera.matrixWorldInverse) }
let before = 0, frames = 0, since = 0, slow = 0, on = 0
function loop(now) { on = requestAnimationFrame(loop); if (!canvas.clientWidth || !canvas.clientHeight) { before = since = now; frames = 0; return }   // hidden: rest
  // The first frame timestamp can predate start() while shaders compile.
  size(); const due = THREE.MathUtils.clamp((now - before) / 1000, 0, .05) * (o.rate?.() ?? 1), turns = Math.ceil(due / .0501) || 1; for (let i = 0; i < turns; i++) step(due / turns); before = now; renderer.render(scene, camera)
  if (++frames && now - since > 1000) { const fps = Math.round(frames * 1000 / (now - since)); o.fps?.(fps, coat.geometry.instanceCount); frames = 0; since = now
    if (o.clear && (slow = fps < 42 ? slow + 1 : 0) === 2) { slow = 0; if (renderer.getPixelRatio() > 1) { renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() - .5)); canvas.dataset.s = '' } else coat.geometry.instanceCount = Math.min(coat.geometry.instanceCount, 6000) } } }   // a slower phone gets a softer picture, not a jerky one
const start = () => { if (!on) { before = since = performance.now(); frames = slow = 0; on = requestAnimationFrame(loop) } }, stop = () => { cancelAnimationFrame(on); on = 0 }
// `run` and `view` are for checks: jump ahead in time, look from anywhere.
return {canvas, variant, wardrobe, start, stop, feel, play, walk(on) { if (on && !walking) walkAt=clock; walking = on }, wear, pairs, addShoes, dyeShoe, paintJob, see, looks, addGlasses: pack, meshes, face, hood, arms, camera, orbit, renderer, scene, coat, size,
  run(s) { size(); for (let i = 0; i < s * 60; i++) step(1 / 60); renderer.render(scene, camera) }, view(x, y, z, ty, d) { orbit.minDistance = .5; camera.position.set(x, y, z); orbit.target.set(0, ty, 0); orbit.update() }}
}
