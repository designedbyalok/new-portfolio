import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {wardrobe} from './wardrobe.js'
import {features} from './motion.js'
import {createBird} from '../blender-bird/bird.js'

// Camera-facing, combed ribbons. Each root and sweep comes out of the Blender groom.
function groom(buffer,nodes,coat,phone){
  const v=new DataView(buffer)
  let offset=0
  while(offset<buffer.byteLength){
    const name=new TextDecoder().decode(new Uint8Array(buffer,offset,16)).split('\0')[0]
    const parent=nodes[name],count=v.getUint32(offset+16,true)
    offset+=20
    const g=new T.InstancedBufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,.55,0,1,.55,0,0,1,0],3))
    g.setIndex([0,1,2,2,1,3,2,3,4])
    for(const [key,start,scale] of [['p',0,20000],['n',6,127],['d',9,480]]){
      const a=new Float32Array(3*count)
      for(let i=0;i<count;i++)for(let j=0;j<3;j++){
        const o=offset+i*12+start
        a[3*i+j]=(start?v.getInt8(o+j):v.getInt16(o+j*2,true))/scale
      }
      g.setAttribute(key,new T.InstancedBufferAttribute(a,3))
    }
    offset+=12*count
    g.instanceCount=phone?Math.ceil(count*.64):count
    const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{
      colour:{value:parent.material.color},lag:coat.u.uLin,wind:coat.u.uTime,
      bolt:{value:name==='Lightning'?1:0},width:{value:(name.startsWith('Arch')?.0033:name==='Lightning'?.0039:.0054)*(phone?1.38:1)},
      stroke:coat.u.uTouch,drag:coat.u.uDrag,local:{value:new T.Matrix4()}},
      vertexShader:`attribute vec3 p,n,d; uniform mat4 local; uniform vec4 stroke;
      uniform vec3 colour,lag,drag; uniform float wind,width,bolt; varying vec3 tint;
      void main(){
        float t=position.y, seed=fract(dot(p,vec3(91.13,61.91,32.73)));
        vec3 q=(local*vec4(p,1.)).xyz-stroke.xyz;
        float touch=stroke.w*exp(-dot(q,q)*25.);
        vec3 bend=lag*.34+vec3(.008*sin(wind*2.+8.*p.x),0.,0.)+touch*(drag-.07*n);
        vec3 v=normalize(d+bend*length(d)*6.+vec3(.0001))*length(d);
        vec3 side=normalize(cross(normalMatrix*d,vec3(0.,0.,1.))+vec3(.00001));
        vec3 pos=p+n*(length(d)*.13*4.*t*(1.-t)-.002)+mix(d,v,t)*t;
        vec3 view=(modelViewMatrix*vec4(pos,1.)).xyz+side*width*position.x*(1.-.42*t);
        vec3 N=normalize(normalMatrix*(n+normalize(d)*.13));
        float light=.54+.64*max(0.,dot(N,normalize(vec3(-.43,.78,.68))));
        float edge=pow(1.-abs(N.z),3.);
        tint=(colour*light+edge*vec3(1.,.49,.16))*(.76+.43*seed)*(.55+.69*t);
        tint+=bolt*vec3(.37,.224,.008)*(.34+t);
        gl_Position=projectionMatrix*vec4(view,1.);
      }`,
      fragmentShader:`varying vec3 tint; void main(){gl_FragColor=vec4(tint,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})
    const hair=new T.Mesh(g,mat)
    hair.frustumCulled=false
    hair.onBeforeRender=()=>mat.uniforms.local.value.copy(nodes.DashFace.parent.parent.matrixWorld).invert().multiply(parent.matrixWorld)
    parent.add(hair)
  }
}

export async function orange({meshes,face,coat,plumage,hood,strings,quills,crest,looks,see,phone}){
  const [model,down]=await Promise.all([new GLTFLoader().loadAsync('/dash/face.glb'),fetch('/dash/down.bin').then(r=>r.arrayBuffer())])
  const nodes={}
  model.scene.traverse(x=>{
    nodes[x.name]=x
    if(!x.isMesh)return
    x.castShadow=x.receiveShadow=true
    x.material.side=T.DoubleSide
    if(/^(Light|Glint|Pupil|Iris|Tongue|Smile|Inner|Gape)/.test(x.name)){
      x.material=new T.MeshBasicMaterial({color:x.material.color,side:T.DoubleSide})
      x.castShadow=false
    }
  })
  const head=nodes.DashFace
  nodes.Plumage.material.roughness=.98
  // Very short fibres around moving lids and lips become satin rather than bare spots.
  nodes.Plumage.material.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 vLocalFur;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocalFur=position;')
    s.fragmentShader='varying vec3 vLocalFur;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float fuzz=fract(sin(dot(floor(vLocalFur*1050.),vec3(12.,79.,113.)))*4375.);
      diffuseColor.rgb*=.84+.24*fuzz;`)
  }
  head.position.set(0,2.656,0)
  head.scale.set(.756,.755,.693)
  face.eyes.forEach(e=>e.group.visible=false)
  face.brows.mesh.visible=false
  face.group.add(head)
  for(const k of ['mouth','tongue','beak'])meshes[k].visible=false
  const g=meshes.skin.geometry,p=g.attributes.position,tri=g.index.array,kept=[]
  for(let i=0;i<tri.length;i+=3)if(p.getY(tri[i])<1.92)kept.push(tri[i],tri[i+1],tri[i+2])
  g.setIndex(kept)
  for(const q of crest)q.wide=0
  // Keep the hand feathers and their bone weights. Remove the original blue scalp.
  for(const layer of [coat,plumage]){
    const geom=layer.geometry,{aM}=geom.attributes
    let dest=0
    for(let i=0;i<aM.count;i++)if(aM.getX(i)>0){
      for(const a of Object.values(geom.attributes))if(a.isInstancedBufferAttribute)a.copyAt(dest,a,i)
      dest++
    }
    geom.instanceCount=dest
  }
  groom(down,nodes,coat,phone)
  looks.unshift({name:'No glasses',parts:[]})
  const kit=wardrobe(head,looks)
  see(0)
  const animate=features(),custom={}
  const shapeKeys=[nodes.Smile,nodes.Tongue]
  nodes.Bill.traverse(obj=>{if(obj.morphTargetDictionary)shapeKeys.push(obj)})
  function beak(on){
    nodes.Bill.visible=on
    nodes.Smile.visible=nodes.Tongue.visible=!on
  }
  beak(true)
  const eyes=new T.Vector2(-.45,.377)
  function dye(colour,hoodie){
    const color=new T.Color(colour)
    for(const k of ['Plumage','LidUpperL','LidLowerL','LidUpperR','LidLowerR'])nodes[k].material.color.copy(color)
    meshes.skin.material.color.copy(color)
    for(const layer of [coat,plumage]){
      const c=layer.geometry.attributes.aC
      for(let i=0;i<layer.geometry.instanceCount;i++)c.setXYZ(i,Math.sqrt(color.r),Math.sqrt(color.g),Math.sqrt(color.b))
      c.needsUpdate=true
    }
    const tip=color.clone().lerp(new T.Color('#ffbf19'),.34)
    quills.list.forEach((q,i)=>{
      color.toArray(quills.c0.array,i*3)
      tip.toArray(quills.c1.array,i*3)
    })
    quills.c0.needsUpdate=quills.c1.needsUpdate=true
    if(hoodie){
      for(const m of [meshes.hoodie,meshes.sleeve,meshes.pocket,hood.mesh,meshes.rib]){
        m.material.color.set(hoodie).multiplyScalar(m===meshes.rib?.71:1)
        m.material.sheenColor.copy(m.material.color)
      }
      strings.forEach(s=>s.group.children[0].material.color.set(hoodie).multiplyScalar(.55))
    }
  }
  dye('#ff6806','#73c21e')
  function update(dt,mood,action,time,tracking){
    kit.step(dt,hood.s)
    const logo=mood==='cool'&&!tracking&&!action&&time<1.85
    const look=logo?-.45:face.gaze.x,up=logo?.377:face.gaze.y
    const name=mood
    const speed=1-Math.exp(-dt*29)
    eyes.x+=(look-eyes.x)*speed
    eyes.y+=(up-eyes.y)*speed
    // Feed the pulse through the same springs as every other expression.
    const overrides=name==='laugh' && custom.open==null
      ? {...custom,open:.83+.16*Math.sin(15*time)} : custom
    const pose=animate(name,eyes.x,eyes.y,face.shut,coat.u.uLin.value.y,dt,overrides)
    for(const [key,value] of Object.entries(pose)){
      if(key==='face'){
        for(const obj of shapeKeys){
          const {morphTargetDictionary:keys,morphTargetInfluences:weights}=obj
          if(keys.Open!==undefined)weights[keys.Open]=value[0]
          if(keys.Curve!==undefined)weights[keys.Curve]=value[1]
          if(keys.Round!==undefined)weights[keys.Round]=value[2]
        }
        nodes.BillTongue.visible=value[0]>.23
      }else{
        nodes[key].rotation.set(...value[0],'YXZ')
        if(value[1])nodes[key].position.fromArray(value[1])
      }
    }
    // Tuck the upper point under a raised hood, keeping the forehead mark.
    nodes.Crown.scale.set(1-.43*hood.s,1-.49*hood.s,1-.65*hood.s)
  }
  return {nodes,update,dye,beak,hat:kit.hat,custom,surface:nodes.Plumage}
}

export async function make(options={}){
  const canvas=document.createElement('canvas')
  const b=await createBird(canvas,{pack:'/live-bird.qdb',variant:orange,clear:true,...options})
  return b
}
