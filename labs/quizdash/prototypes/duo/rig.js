// The camera of the studio, and the way a character walks up to the glass.
// The picture covers the whole window and is see-through, so a character can stand in one part of the page and still lean out over the rest.
import * as T from 'three'
const {clamp,lerp}=T.MathUtils,LOW=1.93,TALL=4.2,WIDE=3.5,HEAD=2.6,FACE=2.60
/** Moves to a goal without overshoot, and picks up speed gently. */
class Glide {
  constructor(x){this.x=this.to=x;this.v=0}
  step(dt,k){const d=this.x-this.to,q=(this.v+k*d)*dt,e=Math.exp(-k*dt);this.x=this.to+(d+q)*e;this.v=(this.v-k*q)*e;return this.x}
}
export const views={'Full body':{zoom:0,look:LOW},Face:{zoom:.88,look:2.80},Outfit:{zoom:.45,look:1.42},Feet:{zoom:1.12,look:.42},Side:{zoom:0,look:LOW,yaw:1.4},Back:{zoom:0,look:LOW,yaw:Math.PI},Above:{zoom:.12,look:LOW,pitch:.95}}
/** `spot` is where he stands, `screen` the glass he comes up to, `layer` holds his picture, `scenery` is behind him. `s` holds the settings and may change at any time. */
export function rig({spot,screen,layer,scenery,s,moved,thud}) {
  const near=new Glide(0),zoom=new Glide(0),look=new Glide(LOW),pan=new Glide(0),yaw=new Glide(-.10),pitch=new Glide(.05),tilt=new Glide(0),shake=new Glide(0)
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
  let b,last=0,coming=false,pace=1,leave=Infinity,hold=0,steps=0,heavy=false,scale=100,home=100,told='',place={x:0,y:0}
  const all=[near,zoom,look,pan,yaw,pitch,tilt]
  function tick() {
    const now=performance.now(),dt=clamp((now-last)/1000,0,.05);last=now
    const W=b.canvas.clientWidth,H=b.canvas.clientHeight,a=spot().getBoundingClientRect(),f=screen().getBoundingClientRect()
    if(!W||!H||!a.width||!a.height)return
    // Walking up takes a moment; he slows down as he arrives.
    near.step(dt,2.9*s.pace*pace);for(const g of [zoom,look,pan,yaw,pitch])g.step(dt,9);tilt.step(dt,5);shake.step(dt,16)
    const gap=Math.abs(near.to-near.x),go=gap>(coming?.05:.12)
    if(go!==coming){ coming=go;steps=0;b.walk(go||s.walk);if(!go)leave=near.to>0&&!s.stay?now+hold*1000:Infinity }
    if(now>leave&&!s.stay){ leave=Infinity;api.approach(0) }
    if(coming){ const was=Math.floor(steps);steps+=dt*api.rate()/.53;if(Math.floor(steps)>was&&heavy&&s.shake&&!calm&&near.x>.12){ shake.v=150*near.x;thud?.(near.x) } }
    const p=near.x,q=clamp(p,0,1.3)
    home=Math.min(.90*a.height/TALL,.96*a.width/WIDE)
    const full=1.22*Math.min(f.width,f.height*.92)/HEAD,mine=home*Math.exp(zoom.x)
    scale=mine*(full/mine)**p
    // Coming closer is a real walk along the floor, so he also grows in depth. Only at the glass does the lens take over.
    const d=clamp(s.lens*home/scale,3.3,40),t=Math.min(1,q)
    place={x:lerp(a.left+a.width/2,f.left+f.width/2,t),y:lerp(a.top+a.height*.515,f.top+f.height*.47,t)}
    const box=b.canvas.getBoundingClientRect(),cx=place.x-box.left,cy=place.y-box.top+shake.x
    const turn=yaw.x*(1-t)+tilt.x*s.parallax*.16,up=lerp(pitch.x,-.03,t),x=pan.x*(1-t),y=lerp(look.x,FACE,t),cam=b.camera
    b.orbit.target.set(x*Math.cos(turn),y,-x*Math.sin(turn))
    cam.position.set(Math.sin(turn)*Math.cos(up),Math.sin(up),Math.cos(turn)*Math.cos(up)).multiplyScalar(d).add(b.orbit.target)
    cam.aspect=W/H;cam.fov=2*Math.atan(H/(2*scale*d))*180/Math.PI
    cam.setViewOffset(W,H,W/2-cx,H/2-cy,W,H)
    const over=s.over&&(p>.015||near.to>0);if(layer.dataset.over!==String(over))layer.dataset.over=over
    const say=p.toFixed(3)+zoom.x.toFixed(3);if(say!==told){ told=say;scenery().style.setProperty('--near',p.toFixed(3));moved?.({near:p,zoom:zoom.x,going:coming||near.to>.02}) }
  }
  const api={
    /** Takes hold of a character's camera. */
    hold(next){ b=next;last=performance.now();near.x=near.to=near.v=0;leave=Infinity;coming=false
      const v=b.variant,update=v.update;v.update=(...a)=>{update(...a);tick()} },
    /** 0 is his place, 1 is right up at the glass, below 0 is further away. */
    approach(to,{stay=s.hold,quick=1,stomp=false}={}){ if(!b)return;pace=quick;hold=stay;heavy=stomp;near.to=to;leave=Infinity
      if(to>0){ zoom.to=0;look.to=LOW;pan.to=0 }
      if(Math.abs(to-near.x)<.05&&to>0&&!s.stay)leave=performance.now()+hold*1000 },
    get near(){return near.to},
    view(name){ const v=views[name];near.to=0;leave=Infinity;zoom.to=v.zoom;look.to=v.look;pan.to=0;yaw.x=Math.atan2(Math.sin(yaw.x),Math.cos(yaw.x));yaw.to=v.yaw??-.10;pitch.to=v.pitch??.05 },
    /** Zooms by a factor towards a point on the screen, or his middle. */
    zoom(by,x=place.x,y=place.y){
      const was=home*Math.exp(zoom.to);zoom.to=clamp(zoom.to+Math.log(by),-.7,2.1);const is=home*Math.exp(zoom.to)
      look.to=clamp(look.to+(y-place.y)*(1/is-1/was),.15,3.5);pan.to=clamp(pan.to+(x-place.x)*(1/was-1/is),-1.5,1.5)
      if(zoom.to<=0){ const k=clamp(-zoom.to*3+.35,0,1);look.to=lerp(look.to,LOW,k);pan.to*=1-k }
    },
    zoomTo(v){ api.zoom(Math.exp(v-zoom.to)) },
    turn(dx,dy){ yaw.to-=dx*.0085;pitch.to=clamp(pitch.to+dy*.005,-.12,1.25) },
    lean(v){ tilt.to=calm?0:v },
    walk(){ b?.walk(coming||s.walk) },
    rate:()=>s.paused?.0005:s.speed*(coming?1.15+.35*pace:1),
    facing:()=>coming?0:.74,
    settle(){ all.forEach(g=>{g.x=g.to;g.v=0}) },
  }
  return api
}
