// People for the yoga courses: the same body as the pose drawings (crayons/poses), so hands, feet and joints stay accurate.
import {figure} from '../poses/figure.js'
import {poses} from '../poses/poses.js'
import {side} from '../poses/build.js'
import {range,r,o,st,p,g,sh,hi,INK,BR,Y,WH} from './kit.js'

/** The finished pose with this number, as joint positions. */
export const pose=n=>poses[n].stages.at(-1)
const SHIRT={red:null,green:['#2f9a55','#0b6a35','#8fd9a8'],yellow:['#f5c234','#c98f12','#ffe79a'],purple:['#9a4fd6','#5b2491','#d3a6f2'],blue:['#4aa8f0','#2270b3','#b5dcfb'],cream:['#fff1d6','#d9c096','#ffffff'],pink:['#ff8fb3','#c9507a','#ffd0de']}
const PANTS={navy:null,grey:['#77727f','#4a4653','#aaa5b3','#5a5566','#3d3946'],green:['#2f9a55','#0b5c30','#8fd9a8','#1f7a40','#0a4a27'],brown:['#96602f','#6b3a22','#c98f5a','#7d4c28','#532c18'],white:['#f4ecdc','#c9b998','#ffffff','#d9ccb0','#b3a27e'],purple:['#7a3fb0','#4a1d78','#b98be0','#5b2491','#3a1560']}
const HAIR={dark:null,brown:['#6b3f26','#4a2a18','#a8714a'],grey:['#a7a2ae','#7a7583','#dcd8e2'],white:['#f1eee8','#bdb8c0','#ffffff'],black:['#2a2833','#1c1a1f','#5a5566']}
const SKIN={mid:null,light:['#d99a68','#a8683d','#f5c79c','#b5784a','#8d5530'],deep:['#8a4f2e','#5f321b','#b8764c','#6f3d22','#4a2614']}
const swap=(s,from,to)=>to?from.reduce((v,c,i)=>v.replaceAll(c,`~${i}~`),s).replace(/~(\d)~/g,(_,i)=>to[i]):s
/** One person with their feet on `y`. `floor` is where the ground is in the pose's own units, and `extra` is drawn over them in those units. */
export const body=(stage,x,y,k,{floor=0,flip,shirt='red',pants='navy',hair='dark',skin='mid',extra='',under='',shadow=20,at=0}={})=>{
  let s=figure(stage)
  s=swap(s,['#ff6a4d','#cf3c2a','#ffb39c'],SHIRT[shirt]);s=swap(s,['#3346b4','#1b2468','#7f92f5','#26348c','#161d55'],PANTS[pants])
  if(HAIR[hair]) s=swap(s,['#33211f','#74503f'],[HAIR[hair][0],HAIR[hair][2]])
  s=swap(s,['#bd7446','#8d4d2b','#e6a675','#99572f','#75401f'],SKIN[skin])
  return `<g transform="translate(${x} ${y}) scale(${flip?-k:k} ${k}) translate(0 ${-floor})">${shadow?o(at,floor+.6,shadow,INK,2,'opacity=".2"'):''}${under}${s}${extra}</g>`
}
/** A yoga mat seen a little from above, its middle at x and y. */
export const mat=(x,y,w,c='#8a3fc7',d='#5b2491',h=5)=>p(`M${x-w/2+h} ${y-h}H${x+w/2-h}L${x+w/2} ${y+h*.7}H${x-w/2}z`,c)+p(`M${x-w/2} ${y+h*.7}H${x+w/2}v2.200H${x-w/2}z`,d)+st(`M${x-w/2+h+3} ${y-h*.4}H${x+w/2-h-3}`,WH,.7,'opacity=".35" stroke-dasharray="2 2"')
export const stand=pose('001'), sit=pose('021')
/** Lying on the back, seen from the side, head to the left. */
export const lying=side({hips:[2,-6.500],mid:[-14,-8],neck:[-30,-6.500],tilt:-88,nod:-88,closed:true,leg:{ankle:[48.500,-4.200],toe:[50.500,-14.500]},arm:{elbow:[-10,-2.500],wrist:[4,-2.500],to:[13,-2.500]},order:'side'})
/** Sitting on a chair, from the side. The seat is 27 high. */
export const seated=side({hips:[0,-31],mid:[-1,-47],neck:[0,-62.500],leg:{ankle:[25,-4],toe:[35.500,-3.500],knee:[23.500,-28.500]},arm:{wrist:[18,-34],to:[26,-31]}})
export const chair=(c='#c98247',d='#8a4a20')=>st('M-11 -26V-1M12 -26V-1',d,3.500)+st('M-12 -26V-66',d,3.500)+st('M-12 -62H-9M-12 -50H-9',c,6)+r(-14,-27,30,5,c,1.500)+hi('M-10 -25.500h16',1.200)
/** A big head and shoulders from the front, about 90 wide, for pictures about the face. `mouth` is drawn over it. */
export const bigFace=({mouth='',eyes='open',shirt='#ff6a4d',dark='#cf3c2a',nose=1}={})=>p('M-52 62C-50 42 -34 36 -13 33H13C34 36 50 42 52 62z',shirt)+p('M22 34.500C40 38 50 44 52 62H34C34 50 30 40 22 34.500z',dark)+p('M-13 18H13V34C8 42 -8 42 -13 34z','#8d4d2b')
  +o(0,-36,15,'#1c1a1f',13)+o(-2,-38,10,'#33211f',8)+hi('M-8 -42c3 -4 7 -5 11 -4',1.800,.35)+p('M-31 6C-37 -44 37 -44 31 6z','#1c1a1f')+o(-28.500,0,4.500,'#bd7446',6.500)+o(28.500,0,4.500,'#8d4d2b',6.500)
  +p('M-26 -6C-26 -34 26 -34 26 -6C26 16 13 29 0 29C-13 29 -26 16 -26 -6z','#8d4d2b')+p('M-25.500 -6C-25 -33 21 -33 21 -6C21 14 9 27 -2 27.500C-14 27 -25.500 15 -25.500 -6z','#bd7446')
  +p('M-30 -3C-31 -42 31 -42 30 -3C24 -18 13 -23 1 -26C-13 -23 -24 -18 -30 -3z','#33211f')+hi('M-20 -25c4 -6 10 -9 16 -10',2.200,.3)
  +st('M-17 -9.500C-14 -12.500 -10 -12.500 -7 -10.500M7 -10.500C10 -12.500 14 -12.500 17 -9.500','#1c1a1f',2.300)
  +(eyes==='closed'?st('M-17 -2.500C-14 1 -9.500 1 -6.500 -2.500M6.500 -2.500C9.500 1 14 1 17 -2.500M-15.500 .5l-1.500 1.500M15.500 .5l1.500 1.500','#1c1a1f',1.900):[-11.500,11.500].map(x=>o(x,-2.500,5,WH,3.600)+o(x,-2.300,2.800,'#1c1a1f')+hi(`M${x-1} -3.300h.5`,1.200)+st(`M${x-5.500} -3.500C${x-3} -7 ${x+3} -7 ${x+5.500} -3.500`,'#1c1a1f',1.600)).join(''))
  +(nose?st('M-2.500 -5C-3.500 1 -5 4 -5.500 7','#8d4d2b',1.500)+p('M-7 8C-7 4.500 -3.500 5 0 4.500C3.500 5 7 4.500 7 8C6 11 3 10 0 11.500C-3 10 -6 11 -7 8z','#a35f38')+o(-3.700,8.700,1.700,'#4a2614',1.100)+o(3.700,8.700,1.700,'#4a2614',1.100)+hi('M-1 -2v6',1.600,.35):'')+mouth
