import {bytes} from './assets.js'
// Real strands: each one is a thin tapered ribbon that turns to face the camera, bends with the
// bird's movement, and springs back.
import * as THREE from 'three'
import {ACT, faceUniforms} from './face.js'
const ROWS = 5, NAMES = ['spine', 'head', 'haL', 'haR', ...['L', 'R'].flatMap(s => [0, 1, 2, 3].flatMap(i => [`f${s}${i}a`, `f${s}${i}b`]))]
/** Unpack the exported roots, directions, colours and bones onto a geometry. */
export function read(buf, g) {
  const n = buf.byteLength / 24, d = new DataView(buf)
  const P = new Int16Array(n * 4), V = new Int16Array(n * 4), N = new Int8Array(n * 4), C = new Uint8Array(n * 4), M = new Uint8Array(n * 4)
  for (let i = 0, o = 0; i < n; i++, o += 24) for (let k = 0; k < 3; k++) {
    P[i * 4 + k] = d.getInt16(o + k * 2, true); V[i * 4 + k] = d.getInt16(o + 8 + k * 2, true); N[i * 4 + k] = d.getInt8(o + 16 + k); C[i * 4 + k] = d.getUint8(o + 20 + k)
    if (!k) M.set([d.getUint8(o + 6), d.getUint8(o + 7), d.getUint8(o + 15), d.getUint8(o + 14)], i * 4)
  }
  const at = (name, arr, norm) => g.setAttribute(name, new THREE.InstancedBufferAttribute(arr, 4, norm))
  at('aP', P, true); at('aV', V, true); at('aN', N, true); at('aC', C, true); at('aM', M, false)
  g.instanceCount = n; return n
}
export async function fur(url, skinned) {
  const g = new THREE.InstancedBufferGeometry(), pos = [], idx = []
  for (let r = 0; r < ROWS; r++) for (const s of [-1, 1]) pos.push(s, r / (ROWS - 1), 0)
  for (let r = 0; r < ROWS - 1; r++) { const a = r * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => i % 3 === 2 ? 1 : 0), 3)); g.setIndex(idx)
  const n = read(await bytes(url), g)
  const u = {uB: {value: NAMES.map(() => new THREE.Matrix4())}, uCam: {value: new THREE.Vector3()}, uLin: {value: new THREE.Vector3()}, uAng: {value: new THREE.Vector3()}, uPivot: {value: new THREE.Vector3(0, 2.1, 0)},
    uTime: {value: 0}, uTouch: {value: new THREE.Vector4(0, -9, 0, 0)}, uDrag: {value: new THREE.Vector3()}, uHood: {value: 0}, uTuck: {value: new THREE.Vector2()}, uWide: {value: .0044}, uKey: {value: new THREE.Vector3(0, 0, 1)}, ...faceUniforms()}
  const m = new THREE.MeshStandardMaterial({roughness: .75, side: THREE.DoubleSide, envMapIntensity: .8})
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u)
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aP, aV, aN, aC, aM; uniform mat4 uB[20]; uniform vec3 uCam, uLin, uAng, uPivot, uDrag; uniform vec4 uTouch; uniform float uTime, uWide, uHood; uniform vec2 uTuck;
      varying vec3 vCol, vTan; varying float vT; ${ACT}`)
      .replace('#include <beginnormal_vertex>', `
      float t = position.y, seed = aM.z / 255., w = aM.y / 255.;
      mat4 b = aM.x < .5 ? uB[0] * (1. - w) + uB[1] * w : uB[int(aM.x + .5)];
      vec3 root = (b * vec4(aM.x < .5 ? act(aP.xyz * 4.) : aP.xyz * 4., 1.)).xyz, nrm = normalize(mat3(b) * aN.xyz), v = mat3(b) * (aV.xyz * .5) * (1. - .75 * uHood * step(aM.x, .5) * smoothstep(2.28, 2.12, aP.y * 4.)) * (1. - .55 * step(3.5, aM.x) * (aM.x < 11.5 ? uTuck.x : uTuck.y));   // the raised hood presses the neck flat
      float gape = mouth(aP.xyz * 4.) * step(aM.x, .5); v *= 1. - .9 * gape; root -= nrm * .10 * gape; v += nrm * length(v) * uPuff * .55 * step(aM.x, .5) * smoothstep(2.15, 2.45, aP.y * 4.);
      float len = length(v), flex = (.55 + .9 * seed) * len / .13 * (aM.x > .5 ? .45 : mix(.12, 1., smoothstep(1.1, 1.8, root.y)));
      vec3 bend = (aM.x > .5 ? uLin * .5 : uLin + cross(uAng, root - uPivot)) * flex;
      float gust = sin(uTime * 1.3 + root.x * 3. + root.y * 2.) + .5 * sin(uTime * 2.7 + root.z * 5. + seed * 2.);
      bend += vec3(.010, .004, .006) * gust * flex;
      vec3 away = root - uTouch.xyz; float press = uTouch.w * exp(-dot(away, away) / .035);
      vec3 flat_ = away - nrm * dot(away, nrm);
      bend += (normalize(flat_ + 1e-4) * .10 + uDrag * 1.0 - nrm * .09) * press * flex;
      vec3 tip = v + bend; float lift = dot(tip, nrm); tip += nrm * max(0., .16 * len - lift); tip = normalize(tip) * len;
      vec3 c = root + v * t + (tip - v) * t * t;
      vec3 tan_ = normalize(v + (tip - v) * 2. * t);
      vec3 side = normalize(cross(tan_, uCam - c) + 1e-5);
      c += side * position.x * uWide * (1. - .92 * t * t) * (.8 + .5 * seed);
      vCol = aC.rgb * aC.rgb * mix(.34, 1.18, smoothstep(0., .85, t)) * mix(.45, 1., aM.w / 255.) * (.88 + .24 * seed); vT = t;
      vTan = normalize((modelViewMatrix * vec4(tan_, 0.)).xyz);
      vec3 objectNormal = normalize(nrm + tan_ * .25 + side * position.x * .35);`)
      .replace('#include <begin_vertex>', 'vec3 transformed = c;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCol, vTan; varying float vT; uniform vec3 uKey;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb = vCol;')
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      vec3 eyeDir = normalize(vViewPosition), H = normalize(eyeDir + uKey), T = normalize(vTan); float th = dot(T, H);
      float shine = pow(sqrt(max(0., 1. - th * th)), 42.) * smoothstep(-.1, .5, dot(normal, uKey));
      float edge = pow(1. - abs(dot(normal, eyeDir)), 3.);
      reflectedLight.directDiffuse += (vCol + .05) * (shine * .40 + edge * .30) * vT;`)
  }
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true
  const sk = skinned.skeleton, pick = NAMES.map(b => sk.bones.findIndex(x => x.name === b)), inv = new THREE.Matrix4(), vv = new THREE.Vector3()
  mesh.sync = (camera, time) => {
    inv.copy(mesh.matrixWorld).invert(); pick.forEach((b, i) => u.uB.value[i].multiplyMatrices(sk.bones[b].matrixWorld, sk.boneInverses[b]).premultiply(inv))
    u.uCam.value.copy(camera.position).applyMatrix4(inv); u.uTime.value = time
  }
  return Object.assign(mesh, {u, strands: n})
}
