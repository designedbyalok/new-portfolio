// The finer face and acting from the Blender file (face.py and performance.py). The game and the studio both use it.
import * as T from 'three'
import {soleProfile} from '../blender-bird/choreography.js'
const {clamp,smoothstep:smooth}=T.MathUtils
const step=(a,b,x)=>a<b?smooth(x,a,b):1-smooth(x,b,a)
const X=new T.Vector3(1,0,0)
/** A damped spring, three numbers at a time. */
class Spring {
  constructor(k,c){Object.assign(this,{k,c,x:null,v:[0,0,0]})}
  to(goal,dt){
    if(!this.x)this.x=[...goal]
    const n=Math.max(1,Math.ceil(dt*120)),h=dt/n
    for(let i=0;i<n;i++)goal.forEach((g,j)=>{this.v[j]+=((g-this.x[j])*this.k-this.v[j]*this.c)*h;this.x[j]+=this.v[j]*h})
    return this.x
  }
}
function turned(b,out) {   // how far a joint has turned from rest, as a rotation vector
  out.copy(b.homeQ).invert().multiply(b.quaternion);if(out.w<0)out.set(-out.x,-out.y,-out.z,-out.w)
  const n=Math.hypot(out.x,out.y,out.z),k=n>1e-7?2*Math.atan2(n,out.w)/n:2
  return [out.x*k,out.y*k,out.z*k]
}
/** Runs after each pose and before the clothes move: weight in the head, eyes that lead it, and a rolling foot. */
export function performer() {
  const q=new T.Quaternion(),axis=new T.Vector3(),head=new Spring(185,16.5),dip=new Spring(200,26),trail=new Spring(160,20)
  let was=null,bodyWas=null,add=[0,0],dart=[0,0],next=0,winked=-9
  const me={outfit:null,bare:null,step({dt,clock,B,face,floor}){
    if(!dt)return
    const want=turned(B.head,q),body=turned(B.spine,q),rate=1/(30*dt)
    const turn=was?(want[1]-was[1])*rate:0,drag=body.map((v,i)=>bodyWas?(v-bodyWas[i])*rate:0)
    was=want;bodyWas=body
    const chin=.55*Math.abs(dip.to([turn],dt)[0]),behind=trail.to(drag,dt)
    const aim=[want[0]*1.12+chin,want[1],want[2]*1.35-.20*want[1]].map((v,i)=>v-1.1*behind[i])
    const now=head.to(aim,dt),n=Math.hypot(...now)
    B.head.quaternion.copy(B.head.homeQ).multiply(q.setFromAxisAngle(axis.set(...now).multiplyScalar(1/Math.max(n,1e-7)),n))
    // Eyes hold their target while the head catches up, and are never quite still.
    if(clock>next){next=clock+.5+Math.random()*1.2;dart=[(Math.random()-.5)*.07,(Math.random()-.5)*.04]}
    const fade=Math.exp(-dt*38),goal=[.6*(want[1]-now[1])+dart[0],.45*(now[0]-want[0])+dart[1]]
    face.gaze.x=clamp(face.gaze.x+goal[0]-add[0]*fade,-.56,.56);face.gaze.y=clamp(face.gaze.y+goal[1]-add[1]*fade,-.40,.40);add=goal
    if(Math.abs(turn)>.024&&clock-winked>1.5){winked=clock;face.blinkAt=Math.min(face.blinkAt,clock)}
    // A fuller roll from heel to toe. Bare toes stay down as the heel lifts.
    const wear=me.outfit
    for(const sd of ['L','R']){
      const foot=B['foot'+sd],[r]=turned(foot,q),more=.75*r*clamp((.42-Math.abs(r))/.16,0,1)
      foot.quaternion.multiply(q.setFromAxisAngle(X,more))
      const bare=wear&&!wear.state.Sneakers,all=r+more
      if(wear)wear.roll[sd]=bare?clamp(.75*all,-.12,.5):0
      foot.position.y+=(bare?(all>0?me.ball:me.sole)(all):floor(all))-floor(r)
    }
  }}
  return me
}
/** Fur, lashes, brows and irises. */
export function details(b,zip,acting) {
  const {body,neutral}=acting.outfit=b.wardrobe,phone=matchMedia('(max-width:790px)').matches
  const under=[]
  for(let i=0;i<neutral.length;i+=3)if(neutral[i+1]<.21)under.push([neutral[i+1],neutral[i+2]])
  acting.sole=soleProfile(under);acting.ball=soleProfile(under.filter(p=>p[1]<.30))
  ;(zip?blue:orange)(b,phone)
}
function orange(b,phone) {
  const {nodes}=b.variant,coat=nodes.Plumage.children.find(o=>o.material?.isShaderMaterial)
  const lash=new T.MeshStandardMaterial({color:new T.Color(.045,.012,.005),roughness:.6})
  for(const k of ['L','R'])for(const [part,s] of [['LidUpper',1],['LidLower',-1]]){
    const lid=nodes[part+k],R=s>0?.254:.251,n=phone?700:4200,at=[],nor=[],dir=[]
    const N=new T.Vector3(),D=new T.Vector3()
    while(at.length<3*n){
      const y=.003/R+Math.random()*(1-.003/R),a=Math.random()*Math.PI*2,w=Math.sqrt(1-y*y)
      N.set(w*Math.cos(a),s*y,w*Math.sin(a));if(N.z<-.4)continue
      D.set((Math.random()-.5)*.35,-1+(Math.random()-.5)*.35,.15+(Math.random()-.5)*.35)
      D.addScaledVector(N,-D.dot(N)).normalize().addScaledVector(N,.42).normalize().multiplyScalar(.034+.026*Math.random())
      at.push(N.x*R,N.y*R,N.z*R);nor.push(N.x,N.y,N.z);dir.push(D.x,D.y,D.z)
    }
    const g=new T.InstancedBufferGeometry();g.setAttribute('position',coat.geometry.attributes.position);g.setIndex(coat.geometry.index)
    const copies=phone?1:2
    for(const [key,v] of [['p',at],['n',nor],['d',dir]])g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(v),3,false,copies))
    g.instanceCount=n*copies
    const mat=coat.material.clone();Object.assign(mat.uniforms,coat.material.uniforms,{colour:{value:lid.material.color},local:{value:new T.Matrix4()},bolt:{value:0},width:{value:phone?.0060:.0034}})
    const fuzz=new T.Mesh(g,mat);fuzz.frustumCulled=false
    fuzz.onBeforeRender=()=>mat.uniforms.local.value.copy(nodes.DashFace.parent.parent.matrixWorld).invert().multiply(lid.matrixWorld)
    lid.add(fuzz)
    if(s<0)continue
    // A soft dark lash along the edge of the upper lid, thickest in the middle.
    const rows=41,ring=8,p=[],idx=[]
    for(let i=0;i<rows;i++){
      const a=.12+(Math.PI-.24)*i/(rows-1),r=.0035+.0065*Math.sin(a)**.7
      for(let j=0;j<ring;j++){
        const t=j/ring*Math.PI*2,q=R+.010+r*Math.cos(t);p.push(Math.cos(a)*q,r*Math.sin(t)+.002,Math.sin(a)*q)
        if(i<rows-1){const u=i*ring+j,v=i*ring+(j+1)%ring;idx.push(u,u+ring,v,v,u+ring,v+ring)}
      }
    }
    const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(p,3));e.setIndex(idx);e.computeVertexNormals()
    const edge=new T.Mesh(e,lash);lash.side=T.DoubleSide;edge.frustumCulled=false;lid.add(edge)
  }
  // Brows arch as they rise and flatten as they drop.
  const bend={L:{value:0},R:{value:0}},lift={L:new Spring(330,20),R:new Spring(330,20)}
  for(const k of ['L','R']){
    const arch=nodes['Arch'+k];arch.geometry.computeBoundingBox()
    const {min,max}=arch.geometry.boundingBox,mid=(min.x+max.x)/2,half=(max.x-min.x)/2
    const curve=v=>`uBend*.060*(.42-pow((${v}.x-(${mid.toFixed(4)}))/${half.toFixed(4)},2.))`
    const old=arch.material=arch.material.clone()
    old.onBeforeCompile=s=>{s.uniforms.uBend=bend[k];s.vertexShader='uniform float uBend;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\ntransformed.y+=${curve('position')};`)}
    old.customProgramCacheKey=()=>'arch'+k
    for(const h of arch.children)if(h.material?.isShaderMaterial){
      h.material.uniforms.uBend=bend[k];h.material.uniforms.colour={value:arch.material.color}
      h.material.vertexShader='uniform float uBend;\n'+h.material.vertexShader.replace('vec3 pos=p+',`vec3 pos=p+vec3(0.,${curve('p')},0.)+`);h.material.needsUpdate=true
    }
  }
  const update=b.variant.update
  b.variant.update=(dt,...rest)=>{
    update(dt,...rest)
    const pitch=nodes.LookL.rotation.x
    for(const k of ['L','R']){
      const up=nodes['Upper'+k],low=nodes['Lower'+k],shut=up.rotation.x>=low.rotation.x-.01,wide=x=>Math.min(1,Math.abs(x)/.8)
      up.rotation.x+=.42*pitch*wide(up.rotation.x);low.rotation.x+=.30*pitch*wide(low.rotation.x)
      if(shut)up.rotation.x=Math.max(up.rotation.x,low.rotation.x+.03)
      const brow=nodes['Brow'+k],rise=brow.position.y-.43,to=dt?lift[k].to([rise*1.25-.05*pitch],dt)[0]:rise
      brow.position.y+=to-rise;brow.position.z-=.58*(to-rise)
      bend[k].value=clamp(to*13+.10,-1,1)
    }
  }
}
function blue(b,phone) {
  const {face}=b
  for(const eye of face.eyes){
    // Blue fibres with a dark ring, in place of brown.
    const m=eye.group.children[0].material,old=m.onBeforeCompile
    m.onBeforeCompile=s=>{old(s)
      s.fragmentShader=s.fragmentShader.replace('mix(vec3(.060, .022, .010), vec3(.30, .125, .045)','mix(vec3(.008, .050, .20), vec3(.030, .26, .74)').replace('iris += vec3(.34, .16, .05)','iris += vec3(.05, .20, .34)')}
    m.customProgramCacheKey=()=>'eyeball-blue'
  }
  const ends=[[face.brows.c0,[.0010,.028,.115]],[face.brows.c1,[.0030,.10,.35]]]
  for(const [a,c] of ends){for(let i=0;i<a.count;i++)a.setXYZ(i,...c);a.needsUpdate=true}
  // Brows and lids take the colour of his feathers when that changes.
  const tint=[fur=>{ for(const [a,c] of ends){ const k=c[2]*1.2;for(let i=0;i<a.count;i++)a.setXYZ(i,...(fur?[fur.r*k,fur.g*k,fur.b*k]:c));a.needsUpdate=true } }]
  const skin=b.meshes.skin.material.color,first=skin.clone(),seen=skin.clone(),rims=face.eyes.flatMap(e=>e.lids.map(l=>[l.g.attributes.color,l.g.attributes.color.array.slice()]))
  const follow=()=>{ if(seen.equals(skin))return;seen.copy(skin);const fur=seen.equals(first)?null:seen.clone().multiplyScalar(1/.7);tint.forEach(f=>f(fur))
    rims.forEach(([a,own])=>{ for(let i=0;i<own.length;i+=3){ const k=1.1*own[i+2];fur?a.setXYZ(i/3,fur.r*k,fur.g*k,fur.b*k):a.setXYZ(i/3,own[i],own[i+1],own[i+2]) } a.needsUpdate=true }) }
  // Small feathers on the lids, so a closed eye belongs to the same coat. They follow the lid as it changes shape.
  const leaf=new T.BufferGeometry()
  leaf.setAttribute('position',new T.Float32BufferAttribute([-.10,0,0,.10,0,0,-.36,.38,.03,.36,.38,.03,-.26,.76,.02,.26,.76,.02,0,1,0],3))
  leaf.setIndex([0,1,2,1,3,2,2,3,4,3,5,4,4,5,6]);leaf.computeVertexNormals()
  const COLS=31,LAST=8,mat=new T.MeshStandardMaterial({roughness:.86,side:T.DoubleSide,envMapIntensity:.7})
  const coats=face.eyes.flatMap(eye=>eye.lids.map(lid=>{
    const spots=[],rows=phone?5:8,across=phone?13:23
    for(let r=0;r<rows;r++)for(let i=0;i<across;i++)spots.push({r:(r+.5)/rows*LAST,c:clamp((i+.5*(r%2)+.25+.35*Math.random())/across,0,1)*30,len:.046+.020*Math.random()})
    const mesh=new T.InstancedMesh(leaf,mat,spots.length),c=new T.Color();mesh.frustumCulled=false;mesh.receiveShadow=true
    const tones=spots.map(()=>.72+.5*Math.random())
    tint.push(fur=>{ tones.forEach((k,i)=>mesh.setColorAt(i,fur?c.copy(fur).multiplyScalar(k):c.setRGB(.012,.30,.74).multiplyScalar(k)));mesh.instanceColor.needsUpdate=true })
    tint.at(-1)(null)
    eye.group.add(mesh);return {lid,spots,mesh}
  }))
  const P=new T.Vector3(),Q=P.clone(),N=P.clone(),D=P.clone(),S=P.clone(),M=new T.Matrix4()
  const draw=face.draw.bind(face)
  face.draw=(...a)=>{draw(...a);follow()
    for(const {lid,spots,mesh} of coats){
      const p=lid.g.attributes.position.array,at=(r,c,o)=>o.fromArray(p,3*(r*COLS+c))
      spots.forEach((s,i)=>{
        const r=Math.floor(s.r),c=Math.min(29,Math.floor(s.c)),f=s.r-r,g=s.c-c
        at(r,c,P).lerp(at(r+1,c,Q),f).lerp(at(r,c+1,D).lerp(at(r+1,c+1,Q),f),g)
        N.copy(P).normalize();D.set(0,-1,.15).addScaledVector(N,-(-N.y+.15*N.z)).normalize().addScaledVector(N,.16).normalize()
        // Short at the very edge of an upper lid, so none hangs over the eye.
        const room=lid.top>0?Math.min(1,(LAST+.6-s.r)/3+.25):1
        S.crossVectors(D,N).normalize();N.crossVectors(S,D);const l=s.len*room
        M.makeBasis(S.multiplyScalar(l),D.multiplyScalar(l),N.multiplyScalar(l)).setPosition(P.addScaledVector(N,.02))
        mesh.setMatrixAt(i,M)
      })
      mesh.instanceMatrix.needsUpdate=true
    }
  }
}
