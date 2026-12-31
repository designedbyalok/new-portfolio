// What grows on the body under the clothes. Each bird wears the coat of its own head:
// Dash has combed strands of fur, Zip has small feathers laid like roof tiles.
// Roots ride the skin and follow every joint.
import * as T from 'three'
import {finish, grid, material} from '../blender-bird/feathers.js'
const {clamp, smoothstep: smooth} = T.MathUtils
const step = (a,b,x) => a<b ? smooth(x,a,b) : 1-smooth(x,b,a)
const JOINTS=`uniform highp sampler2D bones; uniform mat4 bind;
  mat4 joint(float i){int k=int(i+.5)*4,c=textureSize(bones,0).x;
    return mat4(texelFetch(bones,ivec2(k%c,k/c),0),texelFetch(bones,ivec2((k+1)%c,(k+1)/c),0),texelFetch(bones,ivec2((k+2)%c,(k+2)/c),0),texelFetch(bones,ivec2((k+3)%c,(k+3)/c),0));}
  mat4 skinned(vec4 j,vec4 w){return (joint(j.x)*w.x+joint(j.y)*w.y+joint(j.z)*w.z+joint(j.w)*w.w)*bind;}`

/** Even points on the skin at rest. `gap` keeps neighbours apart, which is what makes feathers look laid. */
function scatter({neutral,arm,hand,tri,rnd,count,gap=0,keep}) {
  const at=(i,k)=>neutral[3*i+k],sum=new Float64Array(tri.length/3),A=new T.Vector3(),B=A.clone(),C=A.clone()
  let area=0
  for(let i=0;i<sum.length;i++){
    A.fromArray(neutral,3*tri[3*i]);B.fromArray(neutral,3*tri[3*i+1]);C.fromArray(neutral,3*tri[3*i+2])
    area+=B.sub(A).cross(C.sub(A)).length()/2;sum[i]=area
  }
  const cells=new Map(),roots=[]
  for(let q=Math.round(area*count);q>0;q--){
    const hit=rnd()*area;let lo=0,hi=sum.length-1
    while(lo<hi){const m=lo+hi>>1;if(sum[m]<hit)lo=m+1;else hi=m}
    let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}
    const id=[tri[3*lo],tri[3*lo+1],tri[3*lo+2]],w=[1-u-v,u,v]
    const mix=f=>f(id[0])*w[0]+f(id[1])*w[1]+f(id[2])*w[2]
    const o={id,w,x:mix(i=>at(i,0)),y:mix(i=>at(i,1)),z:mix(i=>at(i,2)),a:mix(i=>arm[i]),h:mix(i=>hand[i])}
    if(!keep(o))continue
    if(gap){
      const c=[o.x,o.y,o.z].map(n=>Math.floor(n/gap));let near=false
      for(let i=-1;i<2&&!near;i++)for(let j=-1;j<2&&!near;j++)for(let k=-1;k<2&&!near;k++)
        for(const p of cells.get((c[0]+i)+','+(c[1]+j)+','+(c[2]+k))||[])if(Math.hypot(p.x-o.x,p.y-o.y,p.z-o.z)<gap){near=true;break}
      if(near)continue
      const key=c.join();cells.has(key)?cells.get(key).push(o):cells.set(key,[o])
    }
    roots.push(o)
  }
  return roots
}
// Darker where the chin and arms rest against the body, as in soft daylight.
const shadow=({x,y,a})=>(1-.38*step(1.88,2.16,y)*(1-a))*(1-.30*step(.42,.62,Math.abs(x))*step(1.98,1.75,y)*step(1.02,1.25,y)*(1-a))*(1-.32*step(.26,.06,Math.abs(x))*step(1.02,.80,y))

export function pelt({name,body,neutral,arm,hand,coat,plumage,phone}) {
  const g=body.geometry,zip=name==='Zip'
  let s=20261231
  const rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
  const from={neutral,arm,hand,tri:g.index.array,rnd}
  const shared={back:{value:new T.Matrix4()},bones:{value:null},bind:{value:body.bindMatrix}}
  const kit=zip?feathers():strands()
  function strands() {
    const roots=scatter({...from,count:phone?2600:6400,keep:o=>o.y>.385+.03*rnd()})
    // A close golden fuzz on the feet. Phones show the plain skin.
    if(!phone)for(const o of scatter({...from,count:30000,keep:o=>o.y<.40&&o.y>.03}))roots.push(Object.assign(o,{foot:1}))
    for(const o of roots){
      // The pale belly ends in loose tufts, never in a drawn edge.
      const r=Math.hypot(o.x/.50,(o.y-1.46)/.53)+(rnd()-.5)*.20
      o.pale=step(1.10,.74,r)*step(.05,.25,o.z)*(1-o.a)
      const tips=step(.55,1,o.h)
      // Shaggy at the leg hem and over the wrist, close on the fingers.
      o.len=o.foot?.012+.012*rnd():(.112*(1-o.a)+.078*o.a+.022*o.pale+.050*(1-o.a)*step(.62,.44,o.y)+.050*o.a*step(1.42,1.02,o.y)*(1-tips))*(1-.38*tips)*(.74+.5*rnd())
      if(!o.foot)o.len*=1-(1-o.a)*step(.56,.43,o.y)*(.10+.50*rnd())   // the leg thins out into the foot
      o.shade=o.foot?1:shadow(o)
      o.out=.44;o.loose=1
    }
    // Fur replaces the scale feathers on his hands.
    coat.visible=plumage.visible=false
    const geo=new T.InstancedBufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,.38,0,1,.38,0,-1,.72,0,1,.72,0,0,1,0],3))
    geo.setIndex([0,1,2,2,1,3,2,3,4,4,3,5,4,5,6])
    const u={...shared,colour:{value:new T.Color()},soft:{value:new T.Color()},lag:coat.u.uLin,wind:coat.u.uTime,rim:{value:new T.Vector3(1,.49,.16)},width:{value:phone?.0082:.0042}}
    const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:u,vertexShader:`
      attribute vec3 p,n,d,m; attribute vec4 j,w; ${JOINTS}
      uniform vec3 colour,soft,lag,rim; uniform float wind,width; varying vec3 tint;
      void main(){
        float t=position.y,seed=fract(dot(p,vec3(91.13,61.91,32.73)));
        float fan=${phone?'0.':'mod(float(gl_InstanceID),2.)-.5'};
        mat4 b=skinned(j,w);
        float len=length(mat3(b)*d),fine=mix(.30,1.,smoothstep(.015,.075,len));
        vec3 N=normalize(mat3(b)*n),D=normalize(mat3(b)*d)*len,root=(b*vec4(p,1.)).xyz;
        vec3 bend=lag*.30+vec3(.007*sin(wind*2.+8.*p.x+5.*p.y),0.,.004*sin(wind*1.6+7.*p.y));
        vec3 v=normalize(D+bend*len*6.+vec3(.0001))*len;
        v+=N*max(0.,.14*len-dot(v,N));            // never bend into the skin
        vec3 pos=root+N*(len*.15*4.*t*(1.-t)-.004)+mix(D,v,t)*t;
        vec3 flow=(viewMatrix*vec4(D,0.)).xyz,face=normalize((viewMatrix*vec4(N+normalize(D)*.13,0.)).xyz);
        vec3 side=normalize(cross(flow,vec3(0.,0.,1.))+vec3(.00001));
        vec3 view=(viewMatrix*vec4(pos,1.)).xyz+side*width*fine*(position.x*(1.-.62*t)*(.8+.5*seed)+fan*(1.9+3.4*t*seed));
        float light=.54+.64*max(0.,dot(face,normalize(vec3(-.43,.78,.68)))),edge=pow(1.-abs(face.z),3.),k=max(m.x,m.z);
        vec3 base=mix(mix(colour,soft,m.x),vec3(.95,.36,.045),m.z);
        tint=(base*light+edge*mix(rim,soft,k*.6)*.85)*(.78+.38*seed+.1*fan)*(mix(.48,.66,k)+mix(.81,.58,k)*t)*m.y;
        gl_Position=projectionMatrix*vec4(view,1.);
      }`,fragmentShader:`varying vec3 tint; void main(){gl_FragColor=vec4(tint,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})
    const cream=new T.Color(0xffcf94)
    return {roots,geo,mat,copies:phone?1:2,extra:o=>[o.pale,o.shade,o.foot?1:0],tint(c){u.colour.value.copy(c);u.soft.value.copy(c).lerp(cream,.82)}}
  }
  let worn,first
  function feathers() {
    // Sizes and colours are drawn from the feathers on his own head.
    const {aM,aV,aC}=plumage.geometry.attributes,head=[]
    for(let i=0;i<aM.count;i++)if(aM.getX(i)<.5)head.push([Math.hypot(aV.getX(i),aV.getY(i),aV.getZ(i))*.5,aC.getX(i),aC.getY(i),aC.getZ(i)])
    const roots=scatter({...from,count:14000,gap:phone?.056:.041,keep:o=>o.y>.40&&o.h<.75&&(o.z<.12||o.y<2.32+.08*Math.sin(9*o.x)+.10*(rnd()-.5))})
    for(const o of roots){
      const [len,r,g_,b]=head[Math.floor(rnd()*head.length)]
      const edge=Math.hypot(o.x/.50,(o.y-1.543)/.596)+(rnd()-.5)*.13
      o.pale=step(1.03,.93,edge)*step(.05,.25,o.z)*(1-o.a)
      // Smaller and slimmer up the throat, until they are the feathers of the head.
      o.throat=step(2.02,2.24,o.y)*(o.z>.12?1:0)
      o.len=clamp(len,.105,.165)*(1-.12*o.a)*(1-.18*o.throat)*(1-.30*(1-o.a)*step(.66,.44,o.y))*(phone?1.2:1)
      const k=o.pale,sh=shadow(o)
      o.own=[r,g_,b];o.sh=Math.sqrt(sh)*(1.10-.12*k);o.rgb=[r+(.70-r)*k,g_+(.90-g_)*k,b+(1-b)*k].map(c=>c*o.sh)
      o.seed=rnd();o.out=.17;o.loose=.22
    }
    const geo=phone?grid(2,5):grid(4,8)
    const u={...coat.u,...shared,uBarbs:{value:2.6},uFray:{value:.45}}
    // The same blade, quill and shading as the head coat, on the body's own joints.
    const mat=finish(material({roughness:.9,envMapIntensity:.7}),u,`
      float t=position.y,X=position.x,seed=m.x; mat4 b=back*skinned(j,w);
      vec3 root=(b*vec4(p,1.)).xyz,nrm=normalize(mat3(b)*n),v=mat3(b)*d; float len=length(v);
      float gust=sin(uTime*1.3+root.x*3.+root.y*2.)+.5*sin(uTime*2.7+root.z*5.+seed*2.);
      vec3 bend=(uLin*.6+vec3(.012,.004,.008)*gust)*(.6+.8*seed)*len/.13*.6;
      bend*=.42*len/(.42*len+length(bend)); bend-=nrm*max(0.,dot(bend,nrm))*.6;
      vec3 tip=v+bend; tip+=nrm*max(0.,.10*len-dot(tip,nrm)); tip=normalize(tip)*len;
      vec3 c=root+v*t+(tip-v)*t*t,tan_=normalize(v+(tip-v)*2.*t),side=normalize(cross(tan_,nrm)),up=cross(side,tan_);
      float W=len*(.36+.08*seed)*(1.-.45*m.y)*outline(t,.40); c+=side*X*W-up*X*X*W*.20+nrm*(.004+.05*len*t);
      vCol=tone*tone*mix(.26,1.25,smoothstep(.20,.95,t))*(.84+.32*seed); vF=vec3(X,t,9.); vSeed=seed;
      vec3 objectNormal=normalize(up+side*X*.30+tan_*(.40*t-.05));`,
      `attribute vec3 p,n,d,m,tone; attribute vec4 j,w; ${JOINTS} uniform mat4 back; uniform float uTime; uniform vec3 uLin;`)
    return {roots,geo,mat,copies:1,extra:o=>[o.seed,o.throat,0],tint(c){
      // Another colour keeps how light each feather was, as on his head (see web/live-bird.js). His own blue comes back as it was.
      const mine=c.clone();first??=mine
      const same=first.equals(mine),lum=(r,g,b)=>.3*r+.59*g+.11*b,base=lum(...new T.Color('#1fa4f5'));mine.multiplyScalar(1/.7)
      const pale=[.70,.90,1].map((v,i)=>same?v:Math.sqrt(Math.min(1,.80+.20*mine.toArray()[i])))
      for(const o of roots){
        const k=clamp(lum(...o.own.map(v=>v*v))/base,.12,1.5),rgb=same?o.own:mine.toArray().map(v=>Math.sqrt(Math.min(1,v*k)))
        o.rgb=rgb.map((v,i)=>(v+(pale[i]-v)*o.pale)*o.sh)
      }
      if(worn)dress(worn)
    }}
  }

  const {roots,geo,copies}=kit,sizes={p:3,n:3,d:3,j:4,w:4,m:3,...(zip?{tone:3}:{})},buffers={}
  for(const [k,size] of Object.entries(sizes))geo.setAttribute(k,buffers[k]=new T.InstancedBufferAttribute(new Float32Array(roots.length*size),size,false,copies))
  for(const o of roots){o.near=o.a<.02&&o.y>1.83&&(zip&&o.y>=2.16?o.z>.12:Math.abs(o.x)<.50);o.j=[rnd()-.5,rnd()-.5,rnd()-.5]}
  const hair=new T.Mesh(geo,kit.mat)
  hair.name=name+(zip?' | Body feathers':' | Body fur');hair.frustumCulled=false
  if(zip)hair.receiveShadow=true
  hair.onBeforeRender=()=>{const sk=body.skeleton;if(!sk.boneTexture)sk.computeBoneTexture();shared.bones.value=sk.boneTexture;shared.back.value.copy(hair.matrixWorld).invert()}
  body.add(hair)
  const P=new T.Vector3(),N=P.clone(),D=P.clone(),Q=P.clone()
  /** Lay the roots on the current skin. Anything under a garment is left out, so none pokes through. */
  function dress(on) {
    worn=on
    const pos=g.attributes.position,nor=g.attributes.normal,si=g.attributes.skinIndex,sw=g.attributes.skinWeight
    let c=0
    for(const o of roots){
      if(on.Hoodie&&o.y>1.16&&!o.near&&o.a<.5)continue
      if(on.Hoodie&&o.a>.02&&o.h<.50)continue
      if(on.Shorts&&o.a<.5&&o.y>.60&&o.y<1.24)continue
      if(on.Sneakers&&o.a<.5&&o.y<.50)continue
      P.set(0,0,0);N.set(0,0,0)
      const mass=new Map()
      for(let k=0;k<3;k++){
        const i=o.id[k],w=o.w[k]
        P.addScaledVector(Q.fromBufferAttribute(pos,i),w);N.addScaledVector(Q.fromBufferAttribute(nor,i),w)
        for(let e=0;e<4;e++){const b=si.getComponent(i,e);mass.set(b,(mass.get(b)||0)+w*sw.getComponent(i,e))}
      }
      N.normalize()
      // Combed down and a little outward. Fur has stray hairs, feathers lie in order.
      D.set(Math.sign(o.x)*.16*(1-o.a)+o.j[0]*.55*o.loose,-1+o.j[1]*.35*o.loose,o.j[2]*.55*o.loose)
      // Where the skin faces up the coat falls away from the neck, and neighbours lean together in small locks.
      const lie=1.5*Math.max(0,N.y)*step(1.2,1.6,o.y)/Math.max(.05,Math.hypot(o.x,o.z*(1-.6*o.a)));D.x+=o.x*lie;D.z+=o.z*(1-.6*o.a)*lie
      const lock=.15*o.loose,h=o.y*.7;D.x+=lock*(Math.sin(31*o.x+17*h)+Math.sin(-23*o.z-29*h));D.z-=lock*Math.sin(-27*o.z+19*o.x)
      D.addScaledVector(N,-D.dot(N)).normalize().addScaledVector(N,o.out+.3*o.j[1]*o.loose).normalize()
      let len=o.len
      if(on.Hoodie&&o.near)len*=.75
      if(on.Shorts&&on.Sneakers&&!o.a&&o.y<.62)len*=.5
      D.multiplyScalar(len)
      buffers.p.setXYZ(c,P.x,P.y,P.z);buffers.n.setXYZ(c,N.x,N.y,N.z);buffers.d.setXYZ(c,D.x,D.y,D.z);buffers.m.setXYZ(c,...kit.extra(o))
      if(zip)buffers.tone.setXYZ(c,...o.rgb)
      const top=[...mass].sort((a,b)=>b[1]-a[1]).slice(0,4),all=top.reduce((a,b)=>a+b[1],0)
      for(let e=0;e<4;e++){buffers.j.setComponent(c,e,top[e]?.[0]??0);buffers.w.setComponent(c,e,(top[e]?.[1]??0)/all)}
      c++
    }
    for(const b of Object.values(buffers))b.needsUpdate=true
    geo.instanceCount=c*copies
  }
  const last=new T.Color(-1,0,0)
  function tint(colour) {
    if(last.equals(colour))return
    last.copy(colour);kit.tint(colour)
  }
  return {hair,dress,tint,strands:roots.length}
}
