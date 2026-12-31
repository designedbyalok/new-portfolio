import * as T from 'three'
import {pelt} from './pelt.js'
const {clamp, smoothstep: smooth} = T.MathUtils
const step = (a,b,x) => a<b ? smooth(x,a,b) : 1-smooth(x,b,a)
function read(buf) {
  const size=new DataView(buf).getUint32(0,true)
  const {vertices:n,indices,bones}=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,size)))
  let off=4+size
  function take(Type,len) { const values=new Type(buf,off,len);off+=values.byteLength;return values }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(take(Float32Array,3*n),3))
  g.setAttribute('skinIndex',new T.BufferAttribute(take(Uint8Array,4*n),4))
  g.setAttribute('skinWeight',new T.BufferAttribute(Float32Array.from(take(Uint8Array,4*n),x=>x/255),4))
  const marks=take(Uint8Array,4*n)
  g.setIndex(new T.BufferAttribute(take(Uint32Array,indices),1))
  g.computeVertexNormals()
  return {g,marks,bones}
}
/** Soft padding, as on a plush toy: a low round belly, thick arms and short legs. Clothes press it flat. */
export function plush(x,y,arm,hand,on) {
  const bell=(c,w)=>Math.exp(-(((y-c)/w)**2)), ax=Math.abs(x)
  const above=step(1.15,1.32,y), bare=(on.Hoodie?0:above)+(on.Shorts?0:1-above)
  const trunk=(.190*bell(1.08,.38)+.045*bell(1.72,.24)+.050*step(.78,.60,y))*step(.27,.41,y)
  const gap=1-.62*step(.27,.10,ax)*step(.98,.76,y)
  return trunk*gap*(1-arm)*bare+.056*Math.max(0,arm-hand)*step(.60,.90,ax)*(on.Hoodie?0:1)
}
// A joint that turns halfway between its neighbours keeps shoulders, hips and necks round. Same list as in wardrobe.py.
const HALVES=[['clav','spine','sh'],['elbow','sh','el'],['wrist','el','ha'],['hipBend','spine','thigh'],['kneeBend','thigh','shin'],['ankleBend','shin','foot']]
/** Small blunt nails, three to a foot, in the resting pose. */
function claws(sd,colour) {
  const out=new T.Group(),mat=new T.MeshPhysicalMaterial({color:colour,roughness:.3,clearcoat:.4}),k=sd==='L'?1:-1,c=Math.cos(.22),s=Math.sin(.22)
  for(const i of [-1,0,1]){
    const g=new T.SphereGeometry(1,16,11),p=g.attributes.position
    for(let n=0;n<p.count;n++){
      const f=Math.max(0,p.getZ(n)),thin=1-.30*f
      const u=p.getX(n)*.036*thin+i*.1754,w=p.getZ(n)*.062*thin+.475-.070*Math.abs(i)
      p.setXYZ(n,k*(u*c+w*s+.37),p.getY(n)*.030-.020*f*f+.122,.14-u*s+w*c)
    }
    if(k<0){const t=g.index.array;for(let n=0;n<t.length;n+=3)[t[n],t[n+1]]=[t[n+1],t[n]]}   // the mirrored foot turns its faces inside out
    g.computeVertexNormals()
    const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;out.add(m)
  }
  return out
}
/** `data` is the body as wardrobe.py exports it: Dash.body or Zip.body. */
export function wardrobe(name,data,{meshes,hood,strings,pairs,B,root,coat,plumage,phone}) {
  const {g,marks,bones}=read(data)
  const base=meshes.skin, sk=base.skeleton
  // Use the imported inverse bind matrices, including the hand and fingertip bones.
  const boneMap=new Map(sk.bones.map((bone,i)=>[bone.name,[bone,sk.boneInverses[i]]]))
  const solvers=[],nails=[],roll={L:0,R:0}
  for(const [sd,x] of [['L',.36],['R',-.36]]) {
    function joint(prefix,y,z=0) {
      const b=new T.Bone();b.name=prefix+sd;root.add(b)
      boneMap.set(b.name,[b,new T.Matrix4().makeTranslation(-x,-y,-z)])
      return b
    }
    const thigh=joint('thigh',1.02), shin=joint('shin',.72), toes=joint('toes',.15,.23)
    const hip=new T.Vector3(),ankle=hip.clone(),knee=hip.clone(),axis=hip.clone()
    const axisDown=new T.Vector3(0,-1,0), forward=new T.Vector3(), toePoint=hip.clone()
    const rot=new T.Quaternion(), bend=new T.Quaternion(), local=new T.Matrix4()
    const spineRest=boneMap.get('spine')[1], footRest=boneMap.get('foot'+sd)[1]
    const foot=B['foot'+sd]
    function stretch(b,a,end) {
      axis.subVectors(end,a);b.position.copy(a);b.scale.y=axis.length()/.30
      b.quaternion.setFromUnitVectors(axisDown,axis.normalize());b.updateMatrixWorld(true)
    }
    solvers.push(inv=>{
      local.multiplyMatrices(inv,B.spine.matrixWorld).multiply(spineRest)
      hip.set(x,1.02,0).applyMatrix4(local)
      forward.set(0,0,1).transformDirection(local)
      local.multiplyMatrices(inv,foot.matrixWorld).multiply(footRest)
      ankle.set(x,.42,0).applyMatrix4(local)
      const span=hip.distanceTo(ankle)
      knee.lerpVectors(hip,ankle,.5).addScaledVector(forward,clamp(.046+(.79-span)*.62,.018,.21))
      stretch(thigh,hip,knee);stretch(shin,knee,ankle)
      toes.position.copy(toePoint.set(x,.15,.23).applyMatrix4(local))
      rot.setFromRotationMatrix(local)
      toes.quaternion.copy(rot).multiply(bend.setFromAxisAngle(axis.set(1,0,0),clamp((.78-span)*.49,0,.14)-roll[sd]))
      toes.updateMatrixWorld(true)
    })
    const nail=claws(sd,name==='Dash'?0x5a3a26:0x4e372a)
    nail.position.set(-x,-.15,-.23);toes.add(nail);nails.push(nail)
  }
  for(const [half,a,b] of [...['L','R'].flatMap(k=>HALVES.map(([h,a,b])=>[h+k,a==='spine'?a:a+k,b+k])),['neck','spine','head']]) {
    const [A,restA]=boneMap.get(a),[C,restC]=boneMap.get(b)
    const at=new T.Vector3().setFromMatrixPosition(restC.clone().invert())
    const j=new T.Bone();j.name=half;root.add(j)
    boneMap.set(half,[j,new T.Matrix4().makeTranslation(-at.x,-at.y,-at.z)])
    const m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),n=new T.Matrix4()
    solvers.push(inv=>{
      m.multiplyMatrices(inv,A.matrixWorld).multiply(restA);p.copy(at).applyMatrix4(m);q.setFromRotationMatrix(n.extractRotation(m))
      m.multiplyMatrices(inv,C.matrixWorld).multiply(restC)
      j.position.copy(at).applyMatrix4(m).lerp(p,.5);j.quaternion.setFromRotationMatrix(n.extractRotation(m)).slerp(q,.5)
      j.updateMatrixWorld(true)
    })
  }
  const skinBones=bones.map(n=>boneMap.get(n))
  const skin=new T.Skeleton(skinBones.map(x=>x[0]),skinBones.map(x=>x[1]))
  const material=base.material.clone()
  material.vertexColors=true
  material.color.set(0xffffff)
  const body=new T.SkinnedMesh(g,material)
  body.name=name+' | Body';body.frustumCulled=false;body.castShadow=body.receiveShadow=true
  body.bind(skin,base.bindMatrix);body.normalizeSkinWeights()
  base.parent.add(body);base.visible=false;meshes.leg.visible=false
  const colors=new T.BufferAttribute(new Float32Array(marks.length/4*3),3)
  g.setAttribute('color',colors)
  const last=new T.Color(0)
  function palette() {
    if(last.equals(base.material.color))return
    last.copy(base.material.color)
    const down=last.clone().lerp(new T.Color(0xfff6de),.54)
    const feet=new T.Color(0xf08a1c),inside=new T.Color(.060,.005,.009), col=new T.Color()
    for(let i=0;i<colors.count;i++) {
      col.copy(last).lerp(down,marks[i*4]/255).multiplyScalar(.50+.42*Math.min(1,hand[i]*2)).lerp(feet,marks[i*4+1]/255).lerp(inside,marks[i*4+2]/255)
      colors.setXYZ(i,col.r,col.g,col.b)
    }
    colors.needsUpdate=true
  }
  const neutral=g.attributes.position.array.slice(), rest=g.attributes.normal.array.slice()
  // How much of each point belongs to the arm, and to the hand, which has its own feathers.
  const arm=new Float32Array(marks.length/4), hand=arm.slice()
  for(let i=0;i<arm.length;i++)for(let k=0;k<4;k++){
    const b=bones[g.attributes.skinIndex.getComponent(i,k)], w=g.attributes.skinWeight.getComponent(i,k)
    if(/^(sh|el|ha|f|elbow|wrist)[LR]/.test(b))arm[i]+=w
    if(/^(ha|f)[LR]/.test(b))hand[i]+=w
    if(/^clav/.test(b))arm[i]+=w/2
    if(/^wrist/.test(b))hand[i]+=w/2
  }
  const parts={Hoodie:[meshes.hoodie,meshes.pocket,meshes.sleeve,meshes.rib,hood.mesh,...strings.map(s=>s.group)],
    Shorts:[meshes.shorts,meshes.thread,meshes.metal]}
  const state={Hoodie:true,Shorts:true,Sneakers:true}
  let selected=0, down=null
  function set(key,on) {
    state[key]=on
    nails.forEach(o=>o.visible=!state.Sneakers)
    if(key==='Sneakers')pairs.forEach((p,i)=>p.parts.forEach(o=>o.visible=on&&i===selected))
    else parts[key].forEach(o=>{if(o)o.visible=on})
    const pos=g.attributes.position
    for(let i=0;i<pos.count;i++){
      let x=neutral[3*i], y=neutral[3*i+1], z=neutral[3*i+2]
      const fat=plush(x,y,arm[i],hand[i],state)
      x+=rest[3*i]*fat;y+=rest[3*i+1]*fat;z+=rest[3*i+2]*fat
      if(state.Shorts) {
        z*=1-.1*step(1.18,.86,y)*step(.62,.83,y)
        y+=.159*step(.245,.06,Math.abs(x))*step(1.14,.75,y)
      }
      if(state.Sneakers) {
        const toe=step(.43,.36,y)
        x=Math.sign(x)*(.37+(Math.abs(x)-.37)*(1-.50*toe))
        y+=.145*step(.403,.05,y)*(.76+.24*step(.34,-.03,z))
        y=T.MathUtils.lerp(y,.215+(neutral[3*i+1]-.10)*.22,toe*step(-.02,.16,z))   // toes lie flat inside the shoe
        z-=.17*step(.19,.55,z)*toe
      }
      pos.setXYZ(i,x,y,z)
    }
    pos.needsUpdate=true;g.computeVertexNormals()
    down?.dress(state)
  }
  // Transfer the leg and toe controls to the moving cloth and the original sneakers.
  for(const [key,m] of Object.entries(meshes)){
    const pants=['shorts','metal','thread'].includes(key)
    if(!pants&&!['sole','white','lace'].includes(key))continue
    const {position:p,skinIndex:j,skinWeight:w}=m.geometry.attributes
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),sd=x>0?'L':'R', id=b=>bones.indexOf(b)
      if(pants){
        const leg=step(1.01,.56,y),k=.53*step(.81,.43,y)
        j.setXYZW(i,id('spine'),id('thigh'+sd),id('shin'+sd),0)
        w.setXYZW(i,1-leg,leg*(1-k),leg*k,0)
        p.setY(i,y-.068*step(.86,.74,y)*step(.205,.03,Math.abs(x)))
      }else{
        const v=(z-.14)*Math.cos(.22)+(Math.abs(x)-.37)*Math.sin(.22)
        const tip=step(.08,.30,v)*step(.40,.22,y)
        j.setXYZW(i,id('foot'+sd),id('toes'+sd),0,0)
        w.setXYZW(i,1-tip,tip,0,0)
        if(key==='white')p.setY(i,y+.036*step(.04,.26,v)*step(.12,.215,y))
      }
    }
    m.bind(skin,m.bindMatrix)
  }
  down=pelt({name,body,neutral,arm,hand,coat,plumage,phone})
  set('Sneakers',true)
  const inv=new T.Matrix4()
  return {state,set,body,roll,neutral,wear(i){selected=i;set('Sneakers',state.Sneakers)},update(){
    inv.copy(root.matrixWorld).invert()
    solvers.forEach(fn=>fn(inv))
    palette()
    down.tint(base.material.color)
  }}
}
