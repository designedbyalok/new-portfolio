// Six more poses (067 to 072): unit 8 of Name That Pose.
// Notes are as in more.js: the floor is y = 0 and up is negative. Photographs and instructions in `seen` are for reference only and never published.
import {side,front,fit} from './build.js'
const flat=(x,y=-4)=>({ankle:[x,y],toe:[x+10.5,y+.5]})
const standing=side({hips:[0,-50],mid:[1,-66],neck:[0,-82],leg:flat(0),arm:{wrist:[3,-47],to:[4,-37.500]}})
const table={knee:[0,-4],ankle:[-23,-3.500],toe:[-33.300,-1.800]}
const allFours=side({hips:[0,-28],mid:[16,-31],neck:[34,-32],tilt:62,leg:table,arm:{wrist:[28.500,-2],to:[38,-2],kind:'floor'}})
// Forearms flat, elbows under the shoulders. Shared by the two dolphins.
const forearm=x=>({elbow:[x,-4.500],wrist:[x+14.500,-2.500],to:[x+24,-2.500],kind:'floor'})
const onForearms=side({hips:[0,-28],mid:[16,-26],neck:[31,-17],tilt:80,nod:84,leg:{...table,toe:[-20,-.5],ankle:[-22.500,-10]},arm:forearm(28)})
// Gate, from the front: one shin runs back from the knee, the other leg reaches out to the side.
const down={hip:[8,-26],knee:[9.500,-3.500],ankle:[15,-3.500],toe:[24,-2.500],bend:1,sole:1}
const reachOut={hip:[-2,-26],knee:[-22,-14.500],ankle:[-42,-4.500],toe:[-52.300,-1.500],bend:-1,sole:-1}
const gate=['legR','legL','trunk','band','head','armL','armR']
// The twist, from above: arms out level, then one knee crosses the body.
const T={shoulder:[-8.800,-27],elbow:[-24.300,-28],wrist:[-38.500,-28],to:[-48,-27.500]}
const lying={hips:[0,0],mid:[0,-16],neck:[0,-32],armL:T}, long={hip:[-4.600,1],knee:[-5,25],ankle:[-5,48],toe:[-7,53.500],kind:'front'}
const twist=['legL','trunk','band','armL','armR','head','legR']

const notes={
'067':['Dolphin Pose','Ardha Pincha Mayurasana',['https://www.yogajournal.com/poses/dolphin-pose-2/'],[allFours,onForearms,
  side({hips:[6,-40],mid:[16,-29.500],neck:[26,-14.500],tilt:138,nod:122,leg:flat(-24),arm:forearm(28),order:'headFront'})],{size:1.600}],
'068':['Dolphin Plank','Makara Adho Mukha Svanasana',['https://www.yogajournal.com/poses/dolphin-plank-pose/','https://commons.wikimedia.org/wiki/File:Forearm_Plank_Phalakasana_variant_(outdoor_class).jpg'],[onForearms,
  side({hips:[0,-18.500],mid:[16,-20.500],neck:[32,-20.500],tilt:76,nod:80,leg:{ankle:[-46,-11.500],toe:[-43,-1.500]},arm:forearm(27)})],{size:1.260}],
'069':['Half Forward Bend','Ardha Uttanasana',['https://www.yogajournal.com/poses/standing-half-forward-bend/','https://commons.wikimedia.org/wiki/File:Sukha_padahastasana.jpg'],[standing,
  side({hips:[-3,-50],mid:[7,-62.500],neck:[19,-73],tilt:50,leg:flat(0),arm:{wrist:[15,-39.500],to:[15.500,-30]}}),
  side({hips:[-2,-50.500],mid:[14,-48],neck:[28,-36.500],tilt:66,nod:80,leg:flat(0),arm:{wrist:[23.500,-9.500],to:[25,-.4]}})]],
'070':['Gate Pose','Parighasana',['https://commons.wikimedia.org/wiki/File:Gate_Pose.jpg'],[
  front({hips:[3,-27],mid:[3,-43],neck:[3,-59],head:{at:[3,-69],look:0},legR:down,legL:{hip:[-2,-26],knee:[-3.500,-3.500],ankle:[-9,-3.500],toe:[-18,-2.500],bend:-1,sole:-1},armL:{shoulder:[-5.800,-55],elbow:[-8.500,-40],wrist:[-9,-26],to:[-9,-17]},armR:{shoulder:[11.800,-55],elbow:[14.500,-40],wrist:[15,-26],to:[15,-17],side:-1,bend:-1},order:gate}),
  front({hips:[3,-27],mid:[3,-43],neck:[2,-59],head:{at:[2,-69],look:0},legR:down,legL:reachOut,armL:{shoulder:[-6.800,-54],elbow:[-22.300,-54],wrist:[-36.800,-54],to:[-46.300,-54]},armR:{shoulder:[10.800,-54],elbow:[26.300,-54],wrist:[40.800,-54],to:[50.300,-54],side:-1,bend:-1},order:gate}),
  front({hips:[3,-27],mid:[0,-43],neck:[-15,-54],head:{at:[-23,-60],look:0,tilt:-50},legR:down,legL:reachOut,armL:{shoulder:[-17,-44.500],elbow:[-24.500,-31],wrist:[-28.500,-17],to:[-36,-11]},armR:{shoulder:[-6.600,-58.700],elbow:[-13,-72.800],wrist:[-26.300,-78.500],to:[-35.700,-79.500],side:-1,bend:-1},order:gate})],{size:1.080}],
'071':['Supine Twist','Supta Matsyendrasana',['https://www.yogajournal.com/poses/reclining-twist/','https://en.wikipedia.org/wiki/Matsyendrasana'],[
  front({...lying,legL:long,head:{at:[0,-42],look:0},order:twist}),
  front({...lying,legL:long,legR:{hip:[4.600,0],knee:[7,-15],ankle:[5.500,5],toe:[4.500,15],bend:-1,sole:1},head:{at:[0,-42],look:0},order:twist}),
  front({...lying,mid:[1.500,-16],legL:long,legR:{hip:[2.500,-1],knee:[-19.500,8.500],ankle:[-12.500,30.500],toe:[-15.500,40.500],bend:-1,sole:1},head:{at:[1,-42],look:1},order:twist})],{turned:true,size:1.080}],
'072':['Upward Plank','Purvottanasana',['https://www.yogajournal.com/poses/upward-plank-pose-2/'],[
  side({hips:[0,-6.600],mid:[-6,-21.500],neck:[-14,-35],leg:{ankle:[47,-4.500],toe:[48.500,-15]},arm:{wrist:[-21.600,-2],to:[-12.100,-2],kind:'floor'}}),
  side({hips:[3.400,-22.500],mid:[-12,-30],neck:[-27,-34.200],shoulder:[-21.600,-31.500],tilt:-92,nod:-84,leg:{ankle:[47,-4.500],toe:[53,-12.500]},arm:{wrist:[-21.600,-2],to:[-12.100,-2],kind:'floor'}})],{size:1.320}],
}
/** `size` draws a long pose a little smaller than would fit, so hands and feet stay on the mat. */
const place=(stages,extra)=>{ const f=fit(stages,extra),{size=f.scale,turned}=extra; return {scale:size,at:turned?f.at:[80-(80-f.at[0])*size/f.scale,f.at[1]]} }
export const fresh=Object.fromEntries(Object.entries(notes).map(([id,[name,sanskrit,seen,stages,extra={}]])=>[id,{name,sanskrit,seen,stages,floor:0,...extra,...place(stages,extra)}]))
