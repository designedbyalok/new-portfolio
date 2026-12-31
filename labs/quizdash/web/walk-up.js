// How a bird steps out of its picture and up to the glass, over the page, and back again.
// At rest it lives in a small box. For the walk its picture covers the window and is see-through, and the camera is set so that the first
// frame looks exactly like the last one in the box. Coming closer is a real walk towards the camera, so nothing is stretched.
import {Vector3} from 'three'
const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),HEAD=2.6,FACE=2.66

/** `b` is the bird; call `tick` each frame once the camera has its usual place. */
export function walkUp(b) {
  const c=b.canvas,dir=new Vector3(),walk=b.walk
  let box,rect,last=0,x=0,v=0,to=0,plan=null,again=null,came=0,clock=0,moving=false,strolling=false
  const out=()=>!!box
  const own=()=>{ const r=box.getBoundingClientRect();return r.width&&r.height?{left:r.left,top:r.top,width:r.width,height:r.height}:null }
  function leave() {
    const at=c.parentElement,r=at?.getBoundingClientRect()
    if(!at?.isConnected||r.width<80||r.height<60)return false
    box=at;rect=own()
    c.classList.add('birdOut');at.parentElement.append(c);c.dataset.s='';b.size()
    return true
  }
  function home() {
    if(!box)return
    c.classList.remove('birdOut');c.style.animation='none'
    if(box.isConnected)box.append(c)
    if(!box.clientWidth)b.stop()   // it starts again when its box is back on the page
    const done=plan?.done;box=null;x=v=to=0;plan=null;step(false);b.camera.clearViewOffset();c.dataset.s='';b.size()
    if(again){ const next=again;again=null;api.come(next) }else done?.()
  }
  function step(on){ if(on!==moving){ moving=on;walk(on||strolling) } }
  function tick() {
    const now=performance.now(),dt=clamp((now-last)/1000,0,.05);last=now;clock+=dt
    // An award or another sheet is open: he waits, or steps back, and has his moment once it closes.
    if(plan&&document.querySelector('dialog[open]')){
      if(!came)plan.at=clock+.45
      else if(to>0){ const all=plan.all;api.back();again=all }
    }
    if(plan&&!came&&clock>=plan.at){ if(!out()&&!leave()){ plan=null;return } came=-1;to=plan.near }
    if(!out())return
    // A light spring on the way up, so it lands with a little give. A calm glide on the way back.
    const n=Math.ceil(dt/.008)||1,h=dt/n,up=to>0,k=up?46:34,d=up?10.6:2*Math.sqrt(k)
    for(let i=0;i<n;i++){ v+=((to-x)*k-v*d)*h;x+=v*h }
    if(!up&&x<0){ x=0;v=0 }
    step(Math.abs(to-x)>.10)
    if(came<0&&x>.86*to){ came=clock;plan.arrive?.() }
    if(came>0&&clock>came+plan.stay)api.back()
    if(!up&&x<.004&&Math.abs(v)<.05)return home()
    // The page may scroll or change size under it.
    const r=own()
    if(r)for(const key in rect)rect[key]+=(r[key]-rect[key])*(1-Math.exp(-dt*14))
    const cam=b.camera,at=b.orbit.target,W=c.clientWidth,H=c.clientHeight,frame=c.getBoundingClientRect(),aspect=rect.width/rect.height
    const fov=aspect<.62?24*.62/aspect:24,half=Math.tan(fov*Math.PI/360),t=clamp(x,0,1.15),e=clamp(t,0,1)
    dir.copy(cam.position).sub(at);const far=dir.length(),was=rect.height/(2*far*half)
    const full=Math.max(was*1.25,.98*Math.min(W,H*.62)/HEAD),now_=was*(full/was)**t,near=Math.max(3.7,far*was/now_)
    const px=mix(rect.left+rect.width/2,W/2,e),py=mix(rect.top+rect.height/2,H*.45,e)
    dir.normalize();dir.x=mix(dir.x,0,e);dir.y=mix(dir.y,-.02,e);dir.normalize()
    at.y=mix(at.y,FACE,e);cam.position.copy(at).addScaledVector(dir,near)
    const tall=now_*2*near*half,wide=tall*aspect
    cam.fov=fov;cam.setViewOffset(wide,tall,wide/2-(px-frame.left),tall/2-(py-frame.top),W,H)
  }
  // A tap anywhere sends it back, so it is never in the way.
  addEventListener('pointerdown',()=>{ if(out())api.back() },{passive:true})
  const api={
    tick,
    /** The box it is drawn for while it is out. */
    get rect(){ return box?rect:null },
    /** Comes up to the glass after `wait` seconds, stays `stay`, then goes back by itself. `near` 1 is all the way. `arrive` and `done` are told when it gets there and when it is back. */
    come(all={}) { if(!b.canvas.isConnected)return;const {near=.8,wait=.3,stay=.8,arrive,done}=all;again=null;last=performance.now();came=0;plan={near,stay,arrive,done,at:clock+wait,all} },
    back() { again=null;if(!out()){ plan=null;return } to=0;came=came||1;plan={...plan,stay:Infinity} },
    home(){ plan=again=null;home() },
    rate:()=>moving?1.55:1,
    facing:()=>out()?0:.74,
    walk(on){ strolling=on;walk(on||moving) },
  }
  return api
}
