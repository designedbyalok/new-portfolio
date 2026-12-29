import * as THREE from 'three'
/** Bytes from an address, or the bytes themselves. */
export const bytes = async x => typeof x === 'string' ? (await fetch(x)).arrayBuffer() : x
/** Opens the single packed file made by shrink.py: the model, the fur, the feathers and the rig. */
export async function unpack(url) {
  const r = await fetch(url); if (!r.ok) throw new Error('No bird: ' + r.status)
  const all = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(all).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(all, 4, n))), from = 4 + n
  const part = k => all.slice(from + head.parts[k][0], from + head.parts[k][0] + head.parts[k][1])
  return {model: build(head, new Uint8Array(all, from)), fur: part('fur'), feathers: part('feathers'), rig: head.rig}
}
// Numbers are stored one byte plane at a time, each as the step from the one before.
function plane(b, at, n, wide) { const out = new Int32Array(n); let v = 0; for (let i = 0; i < n; i++) { const z = b[at + i] | (wide ? b[at + n + i] << 8 : 0); v += (z >> 1) ^ -(z & 1); out[i] = v } return out }
function build(head, b) {
  const group = new THREE.Group(), nodes = head.nodes.map(d => { const o = d.joint ? new THREE.Bone() : new THREE.Object3D(); o.name = d.name; o.position.fromArray(d.t); o.quaternion.fromArray(d.r); return o })
  head.nodes.forEach((d, i) => (d.up < 0 ? group : nodes[d.up]).add(nodes[i]))
  const skeleton = new THREE.Skeleton(head.joints.map(j => nodes[j]), head.inverse.map(m => new THREE.Matrix4().fromArray(m)))
  for (const m of head.meshes) { const {n, t} = m, g = new THREE.BufferGeometry(); let at = m.at
    const next = (count, wide) => { const p = plane(b, at, count, wide); at += count * (wide ? 2 : 1); return p }
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), J = new Uint8Array(n * 4), W = new Float32Array(n * 4)
    for (let k = 0; k < 3; k++) { const p = next(n, true); for (let i = 0; i < n; i++) pos[i * 3 + k] = m.min[k] + p[i] / 16383 * m.span[k] }
    for (let k = 0; k < 3; k++) { const p = next(n, m.shiny); for (let i = 0; i < n; i++) nor[i * 3 + k] = p[i] / (m.shiny ? 16383 : 63) }
    for (let k = 0; k < m.tones; k++) { const p = next(n); for (let i = 0; i < n; i++) { const v = (p[i] / 127) ** 2; if (m.tones === 1) col.fill(v, i * 3, i * 3 + 3); else col[i * 3 + k] = v } }
    for (let k = 0; k < m.slots; k++) { const p = next(n), w = next(n); for (let i = 0; i < n; i++) { J[i * 4 + k] = p[i]; W[i * 4 + k] = w[i] / 100 } }
    const f = next(t * 3, true), idx = new (n > 65535 ? Uint32Array : Uint16Array)(t * 3); idx.set(f)
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(J, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); g.setIndex(new THREE.BufferAttribute(idx, 1))
    const o = new THREE.SkinnedMesh(g, new THREE.MeshStandardMaterial({name: m.name, color: new THREE.Color().fromArray(m.color), roughness: m.rough, vertexColors: true})); o.name = m.name; o.normalizeSkinWeights(); group.add(o); o.bind(skeleton, new THREE.Matrix4()) }
  return group
}
