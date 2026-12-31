// Sample the wardrobe at rest in the same space as bird.glb.
import { Matrix4 } from 'three'
import { Hood, String_ } from '../blender-bird/garment.js'
import rig from '../blender-bird/site/rig.json'
const id = new Matrix4(), cloth = []
function capture(name, geo) {
  cloth.push({name, points: Array.from(geo.attributes.position.array), index: Array.from(geo.index.array)})
}
const hood = new Hood()
hood.aim(id,id)
hood.p.set(hood.q)
hood.draw(id,id,id)
capture('Hood', hood.g)
for (const s of [1, -1]) {
  const cord = new String_(s, rig.front)
  for (let i = 0; i < 60; i++) cord.step(id,id,0)
  cord.draw(id)
  capture('Cord'+s, cord.g)
}
console.log(JSON.stringify(cloth))
