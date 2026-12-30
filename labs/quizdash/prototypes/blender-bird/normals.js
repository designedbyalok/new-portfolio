/** The same result as geometry.computeVertexNormals(), many times faster: it reads the numbers directly instead of one vector at a time. The clothes and face need it every frame, and on a phone that decides how smoothly the bird moves. */
export function normals(g) {
  const pos = g.attributes.position, nor = g.attributes.normal, index = g.index?.array
  if (!index || !nor || pos.isInterleavedBufferAttribute || nor.isInterleavedBufferAttribute || !(pos.array instanceof Float32Array) || !(nor.array instanceof Float32Array)) return void g.computeVertexNormals()
  const p = pos.array, n = nor.array
  n.fill(0)
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i] * 3, b = index[i + 1] * 3, c = index[i + 2] * 3
    const bx = p[b], by = p[b + 1], bz = p[b + 2], ux = p[c] - bx, uy = p[c + 1] - by, uz = p[c + 2] - bz, vx = p[a] - bx, vy = p[a + 1] - by, vz = p[a + 2] - bz
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx
    n[a] += x; n[a + 1] += y; n[a + 2] += z; n[b] += x; n[b + 1] += y; n[b + 2] += z; n[c] += x; n[c + 1] += y; n[c + 2] += z
  }
  for (let i = 0; i < n.length; i += 3) { const l = Math.sqrt(n[i] * n[i] + n[i + 1] * n[i + 1] + n[i + 2] * n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l }
  nor.needsUpdate = true
}
