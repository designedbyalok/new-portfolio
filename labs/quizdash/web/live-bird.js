// The live 3D bird, in its own file so the page doesn't wait for it. One bird is made and then reused by every match.
import {createBird} from '../prototypes/blender-bird/bird.js'

let bird
/** Head and hands when there is little room, the whole bird when there is more. 'tall' is the whole bird, same size, in a picture 1.35 times as high: room to jump. */
const frame=(w,h,whole)=>whole==='tall'?{from:[-3.51,3.7,17],look:2.84}:whole||h>420?{from:[-2.6,2.7,12.6],look:2.02}:{from:[-1.7,3.15,Math.max(8.4,5.6*h/w+4.6)],look:2.72}
export const hatch=pack=>bird??=(async()=>{
  const canvas=document.createElement('canvas'),b=await createBird(canvas,{pack,clear:true,frame,eyes:window})
  // Local testing only: scanned shoes that must never be published. The live site has no such address and is always https.
  if(location.protocol==='http:')await b.addShoes('Low-top','/local/shoes.glb').catch(()=>{})
  b.run(1)
  return b
})()
