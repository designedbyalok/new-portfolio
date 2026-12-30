import { expect, test } from 'bun:test'
import * as T from 'three'
import { normals } from '../prototypes/blender-bird/normals.js'

test('the fast shading matches three.js on a crumpled shape', () => {
  const g = new T.TorusKnotGeometry(1, .3, 60, 12), p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + Math.sin(i * 1.7) * .1)
  g.computeVertexNormals()
  const want = g.attributes.normal.array.slice()
  g.attributes.normal.array.fill(0)
  normals(g)
  const off = Math.max(...want.map((v, i) => Math.abs(v - g.attributes.normal.array[i])))
  expect(off).toBeLessThan(1e-5)
})
