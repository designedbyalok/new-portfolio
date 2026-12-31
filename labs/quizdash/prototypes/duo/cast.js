// Everyone the studio can show. A new character is one more entry here, plus a body in this folder (see README.md).
import {createBird} from '../blender-bird/bird.js'
import {orange} from '../dash-orange/dash.js'
import {blue} from '../../web/live-bird.js'
import {palette} from '../../web/bird-art.js'
import {looks} from '../../public/looks.js'
import {wardrobe} from './skin.js'
import {packed} from './body-pack.ts' with {type:'macro'}
import {performer,details} from './detail.js'

/** Sliders for a face made from the shared feather face. A value replaces that part of whatever he is feeling. */
const feathered=[['jaw','Mouth open',0,.6,.1],['smile','Smile',-1,1,0],['up','Upper lids',-.3,1.1,.3],['low','Lower lids',-.95,.4,-.5],['raise','Brow height',-.5,1.4,.1],
  ['slant','Brow angle',-1.2,1.2,0],['cheek','Cheeks',0,1.2,0],['pupil','Pupils',.5,1.4,1],['puff','Fluffed up',0,1,0],['crest','Crest',-1,1,0]]
const sculpted=[['open','Mouth open',0,1,0],['curve','Smile',-1,1,0],['round','Round mouth',0,1,0],['gaze','Look across',-.58,.58,0],['up','Look up',-.42,.42,0],
  ['browL','Left brow',-.09,.1,0],['browR','Right brow',-.09,.1,0],['lidL','Left blink',0,1,0],['lidR','Right blink',0,1,0]]

const bodies={Dash:packed('Dash'),Zip:packed('Zip')}

export const cast=[
  {id:'dash',name:'Dash',about:'Quick off the mark',picture:'/art/dash-3d.webp',body:'Dash',sculpt:orange,colours:palette(0),fur:'#ff6806',hoodie:'#73c21e',coat:'Fur',
    mouths:[['Beak',true],['Smile',false]],face:sculpted,
    pull(b,key,v){ v==null?delete b.variant.custom[key]:b.variant.custom[key]=v }},
  {id:'zip',name:'Zip',about:'Cool under pressure',picture:'/art/zip-3d.webp',body:'Zip',sculpt:blue,colours:palette(1),fur:'#2ea7f2',hoodie:'#b5e61d',coat:'Feathers',keep:true,
    face:feathered,
    pull(b,key,v){ if(!b.mine){ const was=b.face.target.bind(b.face);b.mine={};b.face.target=(n,over)=>was(n,{...over,...b.mine,...Object.keys(b.mine).length?{L:{},R:{}}:{}}) } v==null?delete b.mine[key]:b.mine[key]=v }},
]
/** Makes a character, moving but not yet started. `rig` holds the camera; `changed` hears when a movement starts or ends. */
export async function hatch(c,{rig,changed}) {
  const acting=performer(),eyes=new EventTarget()
  const watch=e=>eyes.dispatchEvent(Object.assign(new Event('pointermove'),{clientX:e.clientX,clientY:e.clientY}))
  const b=await createBird(document.createElement('canvas'),{pack:'/live-bird.qdb',clear:true,eyes,variant:c.sculpt,perform:acting.step,changed,
    wardrobe:parts=>wardrobe(c.body,Uint8Array.from(atob(bodies[c.body]),x=>x.charCodeAt(0)).buffer,parts),rate:rig.rate,facing:rig.facing})
  details(b,c.body==='Zip',acting)
  addEventListener('pointermove',watch)
  await Promise.allSettled([b.addGlasses('/glasses-test.glb'),b.addShoes('High-top','/shoes-test.glb'),b.addShoes('Low-top','/shoes-test2.glb')])
  // Scanned frames sit on the nose bridge of the sculpted face.
  if(c.id==='dash')for(const x of b.looks.slice(1+looks.eyes.length))for(const part of x.parts){ part.position.z+=.049;part.position.y+=.049 }
  if(c.keep)b.looks.unshift({name:'No glasses',parts:[]})
  const shorts=b.meshes.shorts?.material,denim=shorts?.color.clone(),paint={...b.paintJob}
  let on={}
  /** Puts on everything in `look`; only what changed is touched. */
  b.apply=look=>{
    const was=on;on=structuredClone(look)
    const new_=k=>JSON.stringify(was[k])!==JSON.stringify(look[k])
    if(new_('fur')||new_('hoodie'))c.keep?b.variant.dye(look.fur,look.hoodie):b.variant.dye(look.fur??c.fur,look.hoodie??c.hoodie)
    if(new_('shorts')&&shorts)look.shorts?shorts.color.set(look.shorts).multiplyScalar(1.7):shorts.color.copy(denim)
    if(new_('shoes'))for(const [part,own] of Object.entries(paint))b.dyeShoe(part,look.shoes[part]??own)
    if(new_('head')){ if(look.head&&b.hood.s>.5)b.play('hood');b.variant.hat(look.head) }
    if(new_('eyes'))b.see(Math.max(0,b.looks.findIndex(x=>x.name===look.eyes)))
    if(new_('pair')){ b.wear(look.pair);b.wardrobe.wear(look.pair) }
    if(new_('on')){ if(!look.on.Hoodie&&b.hood.s>.5)b.play('hood');for(const k in look.on)if(was.on?.[k]!==look.on[k])b.wardrobe.set(k,look.on[k]) }
    if(new_('mouth')&&c.mouths)b.variant.beak(look.mouth)
  }
  b.paint=paint
  rig.hold(b)
  b.leave=()=>{ b.stop();removeEventListener('pointermove',watch);b.canvas.remove();b.renderer.dispose();b.renderer.forceContextLoss() }
  return b
}
/** How a character comes. */
export const fresh=c=>({fur:null,hoodie:null,shorts:null,shoes:{},head:0,eyes:c.keep?'Classic':'No glasses',pair:0,on:{Hoodie:true,Shorts:true,Sneakers:true},mouth:true})
