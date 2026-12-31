// A cycle is two steps. Vertical positions are clearance above the floor, in model units.
import {POSE, mix, smooth} from './arms.js'
const {PI, sin, cos, max, abs} = Math
export const cycle = 1.06
export const duration = {bow:1.95,pump:2,leap:1.84,dance:5.2, jump:1.55, spin:2.35, wave:2.9, clap:3.1, hoodUp:3.1, hoodDown:2.6}
export const clapStops = [['w', .138], ['d', -.09]]

export function footfall(phase) {
  const p = phase - Math.floor(phase)
  if (p < .6) {
    // The sole rolls heel to toe. The supporting foot travels at the trail's speed.
    const t = p / .6
    return {z:.30 * (1 - 2*t), y:0, r:-.195*smooth(.19,0,t) + .24*smooth(.75,1,t)}
  }
  const t = (p-.6)/.4
  return {z:.60*smooth(0,1,t)-.30, y:.11*sin(PI*t)**2,
    r:.24*smooth(.54,0,t) - .195*smooth(.54,1,t)}
}

// A pitched shoe turns about the point of contact, not through the floor.
// Sample the underside of the actual pair at load time. Keep one low point per depth bin.
export function soleProfile(points) {
  const bins = new Map()
  for (const [y,z] of points) {
    const i = Math.round(z*120)
    if (!bins.has(i) || bins.get(i)[0] > y) bins.set(i,[y,z])
  }
  const sole = Array.from(bins.values())
  return angle => {
    const c = cos(angle), s = sin(angle)
    let floor = Infinity
    for (const [y,z] of sole) floor = Math.min(floor,.42 + (y-.42)*c - z*s)
    return -floor
  }
}
export function stride(phase) {
  const w = phase * 2*PI, weight = sin(w-.31)
  // The wrist spring trails its target by about 90 ms. Lead with the shoulder.
  function arm(side) {
    const reach = -side*cos(w+.27), elbow = max(0,reach)
    return {...POSE.hang, w:[1.09-.065*reach,1.105+.13*reach*reach+.085*elbow,.07+.48*reach],
      d:[.08-.23*reach,-1+.18*elbow,.08+.55*reach], p:[-.94,-.12,-.34],
      e:[.63,.02,-1], c:.16+.062*reach, s:.09-.044*elbow, g:.22*elbow}
  }
  return {left:arm(1),right:arm(-1),feet:[footfall(phase),footfall(phase+.5)],
    bob:-.032*cos(2*w-.75), sway:.067*weight, lean:.037*weight,
    twist:.158*cos(w-.22), nod:.028*cos(2*w-.91), yaw:-.105*cos(w-.4), tilt:.027*weight}
}

// Five contacts with different accents. Move through the palm stop, then let the wrists rebound.
export const hits = [.73,1.095,1.46,1.94,2.29]
export function applause(t) {
  let beat = 0
  for(let i=1;i<hits.length;i++) if(t>(hits[i]+hits[i-1])*.5) beat=i
  const d = t-hits[beat], accent = [1,.76,.85,1,.72][beat]
  const open = d<0 ? smooth(-.156,-.043,d) : smooth(.159,.024,d)
  const hit = smooth(-.035,.032,d)*smooth(.166,.032,d)
  const hand = side => ({...POSE.clap,w:[.42+.11*accent-(.405+.11*accent)*open,
    1.68+.064*sin(t*4)+.052*open+side*.018,.91+.118*open],
    d:[.18-.30*open,.61+.09*open,.75],c:.084*(1-open),s:.13-.09*open})
  return {left:hand(1),right:hand(-1),impact:hit*accent,tilt:.06*sin(t*4)}
}

export function dance(t) {
  const gain = smooth(0,.46,t)*smooth(duration.dance,4.54,t)
  const beat = (t-.28)*PI*2.02, step = sin(beat), weight = sin(beat+.35)
  const reach = smooth(1.4,2.13,t)*smooth(3.67,3.07,t), finish=smooth(3.38,4,t)
  const foot = side => {
    const lift = max(0,-side*step)**2*gain
    return {y:.12*lift, x:side*.108*lift,z:(.19+.085*side)*lift, r:-.147*lift, yaw:side*.246*lift}
  }
  function arm(side) {
    const pump = side*sin(beat+.22), high=.5+.5*pump
    const swing={...POSE.dance,w:[1.13-.13*high,1.42+.61*high,.42+.37*high],
      d:[.36-.68*high,.12+.62*high,.72],p:[-.74,-.53,.21],c:.4-.31*high}
    const point = {...POSE.cheer,w:[1.18+.22*high,1.71+.66*high,.26+.21*high],d:[.76, .21+.69*high,.13]}
    const finale = side===1 ? {...POSE.up,w:[1.16,2.37+.11*high,.35]} : POSE.hips
    return mix(mix(swing,point,reach),finale,finish)
  }
  return {left:arm(1),right:arm(-1),feet:[foot(1),foot(-1)],
    sway:.165*weight*gain, lean:.109*weight*gain, twist:.315*sin(beat-.45)*gain,
    crouch:(.043+.041*cos(beat*2-.64))*gain, yaw:-.244*sin(beat-.68)*gain,
    tilt:-.185*sin(beat-.30)*gain, nod:(.028+.065*cos(beat*2-1.23))*gain}
}

// Start with the back to camera. Look over one shoulder, pivot, then settle into a wink.
export function reveal(t) {
  const load = smooth(.04,.39,t)*smooth(.67,.39,t)
  const turn = smooth(.39,1.20,t), brake=smooth(.94,1.22,t)*smooth(1.63,1.22,t)
  const style=smooth(.86,1.26,t)*smooth(2.29,1.84,t), lift=sin(PI*turn)
  const yaw=-PI-.115*load+PI*turn+.168*brake
  const spot = smooth(.14,.62,t)*smooth(1.18,.70,t)
  return {yaw,head:.69*spot-.23*brake,twist:.35*spot-.27*brake,
    lean:.09*load-.097*lift+.073*style, tilt:.13*style, crouch:.078*load+.068*brake,
    left:mix({...POSE.hang,w:[1.12+.35*lift,1.22+.48*lift,.16]},POSE.hips,style),
    right:mix({...POSE.hang,w:[1.12+.29*lift,1.22+.36*lift,.21]}, {...POSE.up,w:[1.14,2.31,.49],d:[.42,.96,.13]},style),
    feet:[{r:.115*lift,y:.022*lift,x:-.095*lift,yaw:-.34*lift,z:.048*style},
          {r:.24*lift,y:.125*lift,x:.19*lift,yaw:.42*lift,z:-.17*lift-.048*style}]}
}

// Three short, readable gestures. The lead hand is followed by the eyes and torso.
export function flourish(move,t) {
  const g = smooth(0,.35,t)*smooth(duration[move],duration[move]-.38,t)
  const dip = (center,width) => Math.exp(-(((t-center)/width)**2))
  const base = {left:POSE.hang,right:POSE.hang,feet:[{},{}],height:0,lean:0,twist:0,nod:0,tilt:0,crouch:0}
  if(move==='bow'){
    const bow = smooth(.16,.73,t)*smooth(1.62,1.03,t)
    return {...base,left:mix(POSE.hang,{...POSE.belly,w:[.59,1.77,1.06]},g),
      right:mix(POSE.hang,{...POSE.hang,w:[1.05,1.31,-.39]},g),pitch:.29*bow,nod:.29*bow-.09*dip(1.65,.21),crouch:.059*bow}
  }
  if(move==='pump'){
    const punch=dip(.62,.18)+.81*dip(1.24,.18)
    const fist={...POSE.cheer,w:[1.11,1.76+.73*punch,.69-.38*punch],d:[-.12,1,.25],s:.01,c:.83,t:.46}
    return {...base,left:mix(POSE.hang,fist,g),right:mix(POSE.hang,POSE.hips,g),tilt:.14*g,lean:-.093*punch,
      twist:.17*punch,nod:.08*g-.19*punch,crouch:.062*(dip(.34,.14)+dip(.95,.15)),feet:[{y:.084*punch,r:.1*punch},{}]}
  }
  const j=(t-.39)/.74,air=max(0,4*j*(1-j)),land=dip(1.22,.115)
  return {...base,left:mix(POSE.hang,{...POSE.up,w:[1.12,2.61,.28]},air),
    right:mix(POSE.hang,{...POSE.up,w:[1.55,1.93,.17],d:[1,.26,.10]},air),
    feet:[{z:.51*air,r:-.77*air,y:.33*air},{z:-.32*air,r:.49*air,y:.03*air}],
    height:.63*air,crouch:.09*(dip(.27,.13)+land),lean:-.145*air,tilt:.20*air,nod:.14*land-.07*air,twist:-.24*air}
}
