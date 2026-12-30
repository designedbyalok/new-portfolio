// Turns short pose notes into full joint positions. In these notes the floor is y = 0 and up is negative.
import {add,sub,unit,turn,len} from './figure.js'
export const THIGH=24, SHIN=23, UPPER=15.5, FORE=14.5
const wide=[8,5.700,7.900,8.700], slim=[6.8,5.700,6.600,5.400]
const dir=deg=>{ const r=deg*Math.PI/180; return [Math.sin(r),-Math.cos(r)] }
/** Where the knee or elbow goes for bones of these lengths. A target out of reach is brought in, so bones never stretch, and a nearly straight limb is drawn straight. */
function reach(a,c,l1,l2,side) {
  const u=unit(sub(c,a)),far=len(sub(c,a)),d=far>l1+l2-1.600?l1+l2-.05:far,x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x))
  return {mid:add(add(a,u,x),turn(u),h*side),end:add(a,u,d)}
}
const order=['armR*','legR*','trunk','band','head','legL','armL']
export const orders={side:order,headFront:['armR*','legR*','trunk','band','legL','armL','head'],legFront:['armR*','legR*','trunk','band','head','armL','legL']}
/**
 * A person in profile, facing right (tip them over and they still count as facing right).
 * legs: {ankle, toe, knee?}; arms: {wrist, to, elbow?, kind?}. The far limb is the near one, a little further back, unless given.
 * `tilt` turns the head and `nod` aims the neck, both in degrees clockwise from upright.
 */
export function side({hips,mid,neck,tilt=0,nod,shoulder,leg,far,arm,farArm,order:o='side',look=1,closed}) {
  const axis=unit(sub(neck,mid)),lean=Math.atan2(axis[0],-axis[1])*180/Math.PI
  const at=shoulder??add(neck,axis,-6),back=(p,x=1.200,y=-1.500)=>p&&[p[0]+x,p[1]+y]
  const oneLeg=(h,{ankle,toe,knee})=>{ const r=knee?{mid:knee,end:ankle}:reach(h,ankle,THIGH,SHIN,-1); return {hip:h,knee:r.mid,ankle:r.end,toe:add(toe,sub(r.end,ankle)),bend:1,sole:1} }
  const oneArm=(s,{wrist,to,elbow,kind='out'})=>{ const r=elbow?{mid:elbow,end:wrist}:reach(s,wrist,UPPER,FORE,1); return {shoulder:s,elbow:r.mid,wrist:r.end,to:add(to,sub(r.end,wrist)),kind,side:-1,bend:1} }
  const shift=p=>Object.fromEntries(Object.entries(p).map(([k,v])=>[k,Array.isArray(v)?back(v):v]))
  return {order:orders[o]??o,legL:oneLeg(hips,leg),legR:oneLeg(back(hips,1,-1),far??shift(leg)),armL:oneArm(at,arm),armR:oneArm(back(at,1,-1),farArm??shift(arm)),
    trunk:{hips,mid,neck,w:slim,straps:'side'},head:{at:add(neck,dir(nod??(lean+tilt)/2),10),look,tilt,closed}}
}
const flip=p=>Object.fromEntries(Object.entries(p).map(([k,v])=>[k,Array.isArray(v)?[-v[0],v[1]]:v]))
/** A person seen from the front. A side given as null is the mirror of the other. */
export function front({hips=[0,0],mid,neck,w=wide,straps='front',legL,legR,armL,armR,head,order:o=['armL','armR','legR','legL','trunk','band','head']}) {
  const L=(p,b,s)=>({bend:b,sole:s,...p}),A=(p,s,b)=>({side:s,bend:b,...p})
  return {order:o,legL:L(legL,1,1),legR:L(legR??flip(legL),-1,-1),armL:A(armL,1,1),armR:A(armR??flip(armL),-1,-1),trunk:{hips,mid,neck,w,straps},head}
}
/** Size and position on the 160 x 120 picture, so every stage fits above the mat. */
export function fit(stages,{floor=0,turned,top=8}={}) {
  const points=stages.flatMap(s=>[...['legL','legR'].flatMap(k=>[s[k].knee,s[k].ankle,s[k].toe]),...['armL','armR'].flatMap(k=>[s[k].elbow,s[k].wrist,s[k].to]),s.trunk.hips,...[[-8,-9],[8,-9],[-8,6],[8,6]].map(o=>add(s.head.at,o))]).map(([x,y])=>turned?[y,-x]:[x,y])
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),x0=Math.min(...xs)-2,x1=Math.max(...xs)+2,y0=Math.min(...ys)-1
  if(turned) { const scale=Math.min(146/(x1-x0),1.500); return {scale,at:[80-(x0+x1)/2*scale,60]} }
  const scale=Math.min(146/(x1-x0),(107-top)/(floor-y0),1.850),room=107-top-(floor-y0)*scale
  return {scale,at:[80-(x0+x1)/2*scale,107-Math.min(room*.42,20)-floor*scale]}
}
