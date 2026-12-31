// The live 3D bird, in its own file so the page doesn't wait for it. One bird is made and then reused by every screen.
import * as T from 'three'
import {createBird} from '../prototypes/blender-bird/bird.js'
import {orange} from '../prototypes/dash-orange/dash.js'
import {wardrobe} from '../prototypes/dash-orange/wardrobe.js'
import {wardrobe as clothed} from '../prototypes/duo/skin.js'
import {performer,details} from '../prototypes/duo/detail.js'
import {dyes,looks,unpack} from '../public/looks.js'
import {palette} from './bird-art.js'
import {walkUp} from './walk-up.js'

/** Zip is the bird as it was first made. This lets him change colour and wear hats, like Dash. */
export function blue({meshes,face,coat,plumage,hood,strings,quills,crest,looks:frames,see}) {
  const rack=new T.Group()
  // The wardrobe hides these two under a hat. They are Dash's hair; Zip has real feathers.
  for(const name of ['Crown','Forelock'])rack.add(Object.assign(new T.Group(),{name}))
  rack.position.set(0,2.63,-.02)
  rack.scale.set(.75,.75,.70)
  face.group.add(rack)
  const kit=wardrobe(rack,frames),wide=crest.map(q=>q.wide)
  see(0)
  const lum=(r,g,b)=>.3*r+.59*g+.11*b,base=new T.Color('#1fa4f5'),was=lum(base.r,base.g,base.b)
  const furs=[coat,plumage].map(x=>x.geometry.attributes.aC),plain=furs.map(a=>a.array.slice())
  const ends=[quills.c0,quills.c1],tips=ends.map(a=>a.array.slice())
  const cloth=[meshes.hoodie,meshes.sleeve,meshes.pocket,hood.mesh,meshes.rib,...strings.map(s=>s.group.children[0])]
  const solid=[meshes.skin,meshes.lid,...cloth].filter(Boolean).map(m=>m.material),own=solid.map(m=>[m.color.clone(),m.sheenColor?.clone()])
  function dye(fur,hoodie) {
    solid.forEach((m,i)=>{ m.color.copy(own[i][0]); if(own[i][1])m.sheenColor.copy(own[i][1]) })
    furs.forEach((a,i)=>a.array.set(plain[i]))
    ends.forEach((a,i)=>a.array.set(tips[i]))
    if(fur) {
      const c=new T.Color(fur)
      // Every strand keeps how light or dark it was, so the pattern stays.
      const shade=(r,g,b)=>Math.min(1.5,Math.max(.12,lum(r,g,b)/was))
      furs.forEach(a=>{ for(let i=0;i<a.count;i++){ const k=shade(a.getX(i)**2,a.getY(i)**2,a.getZ(i)**2); a.setXYZ(i,Math.sqrt(Math.min(1,c.r*k)),Math.sqrt(Math.min(1,c.g*k)),Math.sqrt(Math.min(1,c.b*k))) } })
      ends.forEach(a=>{ const x=a.array; for(let i=0;i<x.length;i+=3){ const k=shade(x[i],x[i+1],x[i+2]); x[i]=c.r*k; x[i+1]=c.g*k; x[i+2]=c.b*k } })
      for(const m of [meshes.skin,meshes.lid])if(m)m.material.color.copy(c).multiplyScalar(.7)
    }
    if(hoodie) {
      for(const m of cloth) {
        m.material.color.set(hoodie).multiplyScalar(m===meshes.rib?.71:strings.some(s=>s.group.children[0]===m)?.55:1)
        m.material.sheenColor?.copy(m.material.color)
      }
    }
    for(const a of [...furs,...ends])a.needsUpdate=true
  }
  return {dye,hat(i) { kit.hat(i); crest.forEach((q,k)=>{ q.wide=looks.head[i]?.hat?0:wide[k] }) },update:dt=>kit.step(dt,hood.s)}
}

/** Head and hands when there is little room, the whole bird when there is more. 'tall' is the whole bird, same size, in a picture 1.35 times as high: room to jump. 'face' is close up and 'head' closer still, for trying things on. */
const frame=(w,h,whole)=>whole==='tall'?{from:[-3.51,3.7,17],look:2.84}:whole==='head'?{from:[-1.15,3.35,Math.max(7.4,4.4*h/w+3.4)],look:3.0}:whole==='face'?{from:[-1.5,3.0,Math.max(8.6,5.2*h/w+4.4)],look:2.62}:whole||h>420?{from:[-2.6,2.7,12.6],look:2.02}:{from:[-1.7,3.15,Math.max(8.4,5.6*h/w+4.6)],look:2.72}

/** Its body under the clothes, with every joint. Only the bird you have is fetched. The site sends it gzipped, like Dash's head. */
async function body(name) {
  const got=await fetch('/dash/'+name.toLowerCase()+'.body')
  if(!got.ok)throw new Error('No body for '+name)
  const b=await got.arrayBuffer(),[x,y]=new Uint8Array(b)
  return x===31&&y===139?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b
}
async function make(pack,kind) {
  const name=kind?'Zip':'Dash',shape=body(name),acting=performer()
  shape.catch(()=>{})   // reported below, once it is waited for
  // The bird watches the pointer everywhere. Going through this lets a bird that has left be forgotten.
  const eyes=new EventTarget(),watch=e=>eyes.dispatchEvent(Object.assign(new Event('pointermove'),{clientX:e.clientX,clientY:e.clientY}))
  // The camera glides to a new view instead of jumping, and goes around the bird when it is dragged.
  let now,goal,fresh=true,turn=0,want=0
  let steps
  const aim=(w,h,whole)=>{ if(steps?.rect)({width:w,height:h}=steps.rect);goal=frame(w,h,whole); if(fresh||!now){ now={from:[...goal.from],look:goal.look}; fresh=false } return now }
  const skin=await shape
  const b=await createBird(document.createElement('canvas'),{pack,perform:acting.step,wardrobe:parts=>clothed(name,skin,parts),clear:true,frame:aim,eyes,variant:kind?blue:orange,rate:()=>steps?.rate()??1,facing:()=>steps?.facing()??.74})
  details(b,!!kind,acting)
  steps=walkUp(b)
  b.come=steps.come;b.back=steps.back;b.home=steps.home;b.away=()=>!!steps.rect;b.walk=steps.walk
  addEventListener('pointermove',watch)
  // Asking for each shader's error log makes the page wait for the graphics chip. Without it they are made in the background, before the first picture.
  b.renderer.debug.checkShaderErrors=false
  // Three swaps the older soft shadow for this one on the first picture, and would then make every shader twice.
  b.renderer.shadowMap.type=T.PCFShadowMap
  await b.renderer.compileAsync(b.scene,b.camera)
  // Local testing only: scanned shoes that must never be published. The live site has no such address and is always https.
  if(location.protocol==='http:')await b.addShoes('Low-top','/local/shoes.glb').then(()=>b.wardrobe.wear(b.pairs.length-1),()=>{})
  const at=new T.Vector3(),up=new T.Vector3(0,1,0),update=b.variant.update
  b.variant.update=(dt,...rest)=>{
    update(dt,...rest)
    if(!goal)return
    const k=1-Math.exp(-dt*7)
    goal.from.forEach((v,i)=>{ now.from[i]+=(v-now.from[i])*k })
    now.look+=(goal.look-now.look)*k
    turn+=(want-turn)*(1-Math.exp(-dt*(want?16:5)))
    b.camera.position.copy(at.fromArray(now.from).applyAxisAngle(up,-turn))
    b.orbit.target.set(0,now.look,0)
    steps.tick()
  }
  b.snap=()=>{ fresh=true; turn=want=0 }
  b.turn=by=>{ want=by==null?0:want+by; if(by==null)turn=Math.atan2(Math.sin(turn),Math.cos(turn)) }
  const shorts=b.meshes.shorts?.material,denim=shorts?.color.clone(),paint={upper:b.paintJob.upper,straps:b.paintJob.straps}
  let on
  b.dress=n=>{
    if(n===on)return
    const now=unpack(n),old=on==null?null:unpack(on)
    on=n
    const [,fur,own]=palette(kind)[now.mascot],hoodie=dyes[now.hoodie]?.[1],changed=part=>old?.[part]!==now[part]
    if(changed('mascot')||changed('hoodie'))kind?b.variant.dye(now.mascot&&fur,hoodie??(now.mascot&&own)):b.variant.dye(now.mascot?fur:'#ff6806',hoodie??own)
    if(changed('shorts')&&shorts)now.shorts?shorts.color.set(dyes[now.shorts][1]).multiplyScalar(1.7):shorts.color.copy(denim)
    if(changed('shoes')){ b.dyeShoe('upper',dyes[now.shoes]?.[1]??paint.upper); b.dyeShoe('straps',now.shoes?'#ffffff':paint.straps) }
    b.variant.hat(now.head)
    // Dash has a pair fewer on by default: his list starts with no glasses, then Zip's.
    b.see(kind||!now.eyes?now.eyes:now.eyes+1)
  }
  b.leave=()=>{ b.home(); b.stop(); removeEventListener('pointermove',watch); b.canvas.remove(); b.renderer.dispose(); b.renderer.forceContextLoss() }
  // A second of movement lets the clothes settle. In small steps, so the page can answer taps in between.
  for(let i=0;i<10;i++){ b.run(.1); await new Promise(r=>setTimeout(r)) }
  return b
}
let here
/** The bird, as Dash (0) or Zip (1). Only one is ever kept: a phone has no room for two. */
export function hatch(pack,kind) {
  if(here?.kind===kind)return here.bird
  here?.bird.then(b=>b.leave(),()=>{})
  const mine={kind,bird:make(pack,kind)}
  mine.bird.catch(()=>{ if(here===mine)here=null })
  here=mine
  return mine.bird
}
