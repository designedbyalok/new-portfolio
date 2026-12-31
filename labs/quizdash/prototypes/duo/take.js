// Sample the same arm solver, foot paths, expressions and damped motion used in the live game.
import * as T from 'three'
import {Arm,POSE,mix,smooth} from '../blender-bird/arms.js'
import {unpack} from '../blender-bird/assets.js'
import {flourish,stride,cycle,applause,clapStops,dance,reveal,soleProfile} from '../blender-bird/choreography.js'
import {features} from '../dash-orange/motion.js'
import {MOODS} from '../blender-bird/face.js'
import {birdMood,birdEnding} from '../../web/live-bird.jsx'
const data=await Bun.file('../../public/live-bird.qdb').bytes()
const {model}=await unpack('data:application/octet-stream;base64,'+Buffer.from(data).toString('base64'))
const b={},inv={},points=[],out={frames:[],markers:[]}
model.updateMatrixWorld(true)
model.traverse(x=>{
  if(x.isBone){b[x.name]=x;inv[x.name]=x.matrixWorld.clone().invert()}
  if(x.material?.name==='sole'){
    const p=x.geometry.attributes.position
    for(let i=0;i<p.count;i++)points.push([p.getY(i),p.getZ(i)])
  }
})
const floor=soleProfile(points),home=b.spine.position.clone()
const arms=['L','R'].map(s=>new Arm(b,s,'hang'))
b.head.position.y+=.12
arms.forEach(a=>a.lift=.19)
const result={phase:'reveal'}
const cues=[
  ['Waiting',1.5,...birdMood({})],['Opening',2.6,...birdMood({first:true})],
  ['Walk',4.6,'neutral','walk'],['Thinking',1.65,...birdMood({answered:true})],
  ['Correct',3.1,...birdMood({...result,right:true})],['Miss',1.6,...birdMood(result)],
  ['Timeout',1.55,...birdMood({...result,timedOut:true})],
  ['Streak',1.65,...birdMood({...result,right:true,streak:3})],
  ['Draw',1.75,...birdEnding(0)],['Loss',1.8,...birdEnding(-1)],
  ['Win',5.2,...birdEnding(1)],['Spin',2.45,'grin','spin'],['Laugh',1.6,'laugh'],['Fist pump',2,'proud','pump'],['Leap',1.84,'happy','leap'],['Bow',1.95,'wry','bow'],['Rest',1,'neutral']]
const face=features(),zero=new T.Vector3()
let lastY=.19,lastPitch=0,lastYaw=0
const springs={}
function spring(key,target,k=155,c=17){
  const s=springs[key]??={x:target,v:0}
  for(let i=0;i<4;i++){
    s.v+=((target-s.x)*k-c*s.v)/120
    s.x+=s.v/120
  }
  return s.x
}
for(const [cue,dur,mood,move] of cues){
  out.markers.push([out.frames.length+1,cue])
  for(let i=0;i<Math.round(dur*30);i++){
    const u=i/30,t=out.frames.length/30,env=smooth(0,.28,u)*smooth(dur,dur-.32,u)
    let kind=mood,y=0,turn=0,bob=0,tilt=0,yaw=0,twist=0,sway=0,nod=0,pitch=0,lean=0
    let hands=[POSE.hang,POSE.hang],feet=[{},{}],speed=1.52
    if(['pump','leap','bow'].includes(move)){
      const p=flourish(move,u)
      ;({lean,twist,tilt,nod,feet}=p)
      pitch=p.pitch??0;bob=-p.crouch;y=p.height;hands=[p.left,p.right];speed=1.95
    }else if(move==='walk'){
      const p=stride(u/cycle)
      hands=[p.left,p.right];feet=p.feet;speed=1.94
      ;({bob,sway,lean,twist,nod,yaw,tilt}=p)
      pitch=.045;turn=.59*env
    }else if(move==='clap'){
      const p=applause(u)
      hands=[p.left,p.right];speed=u>.46&&u<2.5?3.55:1.5
      nod=.04+.065*p.impact;bob=-.034*p.impact;tilt=p.tilt
    }else if(move==='dance'){
      const p=dance(u)
      ;({sway,lean,twist,nod,yaw,tilt}=p)
      bob=-p.crouch;feet=p.feet;hands=[p.left,p.right];speed=1.76
    }else if(move==='spin'){
      const p=reveal(u)
      turn=p.yaw; yaw=p.head;twist=p.twist;lean=p.lean;tilt=p.tilt
      bob=-p.crouch;feet=p.feet;hands=[p.left,p.right]
      if(u>1.08&&u<1.71)kind='wink'
    }else if(move==='wave'){
      hands[0]={...POSE.up,d:[.62*Math.sin(12*u),1,.07]};tilt=.12;lean=-.06
    }else if(move==='jump'||mood==='wow'){
      const j=(u-.29)/.62
      const air=Math.max(0,4*j*(1-j))
      y=air*(move?.56:.21)
      bob=-.092*Math.exp(-(((u-.21)/.13)**2))-.078*Math.exp(-(((u-.99)/.11)**2))
      feet=[{r:.26*air},{r:.35*air,y:.057*air}]
      hands=move?[POSE.cheer,POSE.cheer]:[POSE.cheeks,POSE.cheeks];nod=-.13*air-bob
    }else if(mood==='think'){hands=[POSE.across,POSE.chin];tilt=-.16;nod=-.06}
    else if(mood==='oops'){hands=[POSE.belly,POSE.cheeks];tilt=-.17;nod=.1;bob=-.05}
    else if(mood==='wry'){hands=[1,-1].map(s=>({...POSE.dance,d:[.76,.26,.5],p:[0,1,0],w:[1.16,1.82+s*.12,.61]}));tilt=.15}
    else if(mood==='sad'){hands=[POSE.droop,POSE.droop];nod=.28;pitch=.10;bob=-.054}
    else if(mood==='laugh'){hands=[POSE.belly,{...POSE.belly,w:[.6,1.36,1.05]}];nod=-.14+.07*Math.sin(15*t);bob=.025*Math.sin(15*t)}
    const height=.19+y+bob*env,angle=pitch*env
    const impulse=Math.max(-.2,Math.min(.2,(height-lastY)*1.85+(angle-lastPitch)*.82))
    const lateral=move==='spin'&&i===0?0:Math.max(-.15,Math.min(.15,turn-lastYaw))
    lastY=height;lastPitch=angle;lastYaw=turn
    const flex=spring('flex',-impulse,248,11), swing=spring('swing',-lateral*2-sway*.84,90,8)
    // Solve arms in the unrotated body space, then turn the entire rig.
    b.root.rotation.y=0;b.root.position.y=height
    b.spine.position.copy(home);b.spine.position.x+=sway*env;b.spine.position.y+=.009*Math.sin(2.7*t)
    b.spine.rotation.set(angle,twist*env,-lean*env)
    b.head.rotation.set(.024*Math.sin(t*3)+env*nod,.048*Math.sin(t*1.9)+env*(yaw-twist*.5),.021*Math.sin(t*2)+env*(tilt+lean*.5))
    b.jaw.rotation.x=spring('jaw',MOODS[kind].jaw??0,370,31)
    model.updateMatrixWorld(true)
    const spine=b.spine.matrixWorld.clone().multiply(inv.spine)
    for(let k=0;k<2;k++){
      const a=arms[k],goal=mix(POSE.hang,hands[k],env)
      a.stop=move==='clap'?clapStops:null
      for(let it=0;it<5;it++)a.go(goal,1/150,speed)
      a.solve(model,spine,zero)
      const f=feet[k],foot=b[k?'footR':'footL'],roll=(f.r??0)*env
      foot.position.set((k?-.36:.36)+(f.x??0)*env,.23-bob*env+floor(roll)+(f.y??0)*env,(f.z??0)*env)
      foot.rotation.set(roll,(f.yaw??0)*env,0,'YXZ')
    }
    b.root.rotation.y=turn
    model.updateMatrixWorld(true)
    const bones={}
    for(const [name,bone] of Object.entries(b)){
      if(!/^(root|head|spine|jaw|foot|sh|el|ha|f[LR])/.test(name))continue
      bones[name]=bone.matrixWorld.clone().multiply(inv[name]).toArray()
    }
    const look=MOODS[kind].look??[.11*Math.sin(t*1.8),.04*Math.sin(t*2.9)]
    const blink=Math.max(0,1-Math.abs(t%3.43-1.18)*9)
    const pose=face(kind,spring('gaze',look[0]),spring('up',look[1]),blink,flex+.2*swing,1/30,
        kind==='laugh'?{open:.83+.16*Math.sin(15*t)}:{})
    out.frames.push({pose,bones,flex,swing,mood:kind,blink})
  }
}
console.log(out.markers)
await Bun.write(Bun.argv[2],JSON.stringify(out))
