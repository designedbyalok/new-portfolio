// Drive the original arm IK and hoodie geometry without a browser, for the Blender take.
import * as T from 'three'
import {Arm,POSE} from '../blender-bird/arms.js'
import {Hood,String_} from '../blender-bird/garment.js'
import {unpack} from '../blender-bird/assets.js'
import {features} from './motion.js'
const data=await Bun.file('../../public/live-bird.qdb').bytes()
const {model,rig}=await unpack('data:application/octet-stream;base64,'+Buffer.from(data).toString('base64'))
const b={},inv={},out={frames:[],markers:[],cloth:[]}
const id=new T.Matrix4()
model.updateMatrixWorld(true)
model.traverse(x=>{if(x.isBone){b[x.name]=x;inv[x.name]=x.matrixWorld.clone().invert()}})
const arms=['L','R'].map(s=>new Arm(b,s,'hang'))
b.root.position.y+=.19
b.head.position.y+=.12
arms.forEach(a=>a.lift=.19)
const cloth=(name,g)=>out.cloth.push({name,points:Array.from(g.attributes.position.array),index:Array.from(g.index.array)})
const hood=new Hood()
hood.aim(id,id)
hood.p.set(hood.q)
hood.draw(id,id,id)
cloth('Hood',hood.g)
for(const s of [1,-1]){
  const cord=new String_(s,rig.front)
  for(let i=0;i<60;i++)cord.step(id,id,0)
  cord.draw(id)
  cloth('Cord'+s,cord.g)
  cloth('Tip'+s,cord.tip.geometry.applyQuaternion(cord.tip.quaternion).translate(...cord.tip.position.toArray()))
}
const cues=[['Neutral','neutral',1.5],['Hello','wink',2],['Thinking','think',1.5],['Surprise','wow',1.3],['Miss','sad',1.3],['Win','happy',2],['Logo','cool',1.5]]
const face=features()
for(const [cue,mood,duration] of cues){
  out.markers.push([out.frames.length+1,cue])
  for(let i=0;i<duration*30;i++){
    const u=i/30,t=out.frames.length/30,env=Math.min(1,u*4,(duration-u)*4)
    const wave=cue==='Hello',j=(u-.2)/.56,air=mood==='wow'&&j>0&&j<1?j*(1-j)*2.2:0
    const bow=mood==='sad'?.21:0,side=mood==='happy'?Math.sin(u*8)*.11:0
    b.root.position.y=.19+air
    b.spine.rotation.set(bow*env*.48,0,side*env*.58)
    b.head.rotation.set(.03*Math.sin(t*3)+env*bow,-.04+.066*Math.sin(t*2),-.044+env*(wave?.13:mood==='think'?-.16:side))
    model.updateMatrixWorld(true)
    const bones={}
    const spine=b.spine.matrixWorld.clone().multiply(inv.spine)
    for(let k=0;k<2;k++){
      const target=wave&&!k?{...POSE.up,d:[.57*Math.sin(12*u),1,.07]}:mood==='happy'?POSE.cheer:mood==='think'?(k?POSE.chin:POSE.across):mood==='wow'?POSE.cheeks:POSE.hang
      const a=arms[k]
      for(let it=0;it<5;it++)a.go(u<duration-.29?target:POSE.hang,1/150,1.24)
      a.solve(model,spine,new T.Vector3())
      b[k?'footR':'footL'].position.y=.23+(k?1:-1)*.035*side
    }
    model.updateMatrixWorld(true)
    for(const [name,bone] of Object.entries(b)){
      if(!/^(root|head|spine|foot|sh|el|ha|f[LR])/.test(name))continue
      bones[name]=bone.matrixWorld.clone().multiply(inv[name]).toArray()
    }
    const logo=cue==='Logo'
    const pose=face(mood,logo?-.47:0,logo?.39:0,Math.max(0,1-Math.abs(t%3.9-1.26)*10),0,i===0&&t===0?1:1/30)
    out.frames.push({pose,bones})
  }
}
await Bun.write(Bun.argv[2],JSON.stringify(out))
