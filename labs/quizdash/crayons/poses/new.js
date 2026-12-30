// The six poses added after the first 60 (061 to 066): the last unit of Name That Pose.
// Notes are as in more.js: the floor is y = 0 and up is negative. Photographs in `seen` are for reference only and never published.
import {side,front,fit} from './build.js'
const flat=(x,y=-4)=>({ankle:[x,y],toe:[x+10.5,y+.5]})
const standing=side({hips:[0,-50],mid:[1,-66],neck:[0,-82],leg:flat(0),arm:{wrist:[3,-47],to:[4,-37.500]}})
const upright={hips:[0,0],mid:[0,-16],neck:[0,-32],head:{at:[0,-42],look:0}}

// Big Toe Pose: fingers hook the big toes, first with a long back, then folded with the elbows bent.
const hook={wrist:[9.500,-9.500],to:[12.500,-2]}
// High Lunge: front knee over the ankle, back leg straight with its heel up.
const ball={ankle:[-41,-12],toe:[-37.500,-2]}, bent={ankle:[22,-4],toe:[32.500,-3.500]}
// Pyramid: a short stance, both legs straight.
const stance={leg:flat(17),far:flat(-19,-5)}
// Hero: knees together, shins out past the hips.
const shin={hip:[-5,-1],knee:[-5.500,9],ankle:[-19,5],toe:[-29,6.500],bend:-1,sole:-1}
const heroOrder=['legL','legR','trunk','band','wrapL','wrapR','head','armL','armR']
// Reclining Butterfly, from above: soles together, toes pointing away from the head.
const above={...upright,head:{at:[0,-42],look:0,closed:true}}, open={shoulder:[-8.800,-28],elbow:[-16,-14.500],wrist:[-22,-2],to:[-26,6.500],side:-1}
// Side-Reclining Leg Lift: the head rests on one hand.
const lying={hips:[0,-8.500],mid:[-15,-8],neck:[-29,-17],head:{at:[-37,-24.500],look:0,tilt:-38},
  legL:{hip:[2,-5],knee:[25.500,-5],ankle:[48.500,-4.500],toe:[58.500,-7],bend:1,sole:1},armL:{shoulder:[-28.500,-10],elbow:[-43.500,-3.500],wrist:[-45.500,-17.500],to:[-41,-26],side:1},
  order:['armL','legL','legR','trunk','band','armR','head']}

const notes={
'061':['Big Toe Pose','Padangusthasana',['A_posture_in_ashtanga_yoga_(8).jpg','A_posture_in_ashtanga_yoga_(29).jpg'],[standing,
  side({hips:[-5,-49.500],mid:[9,-46],neck:[23,-37],tilt:40,nod:84,leg:flat(0),arm:hook}),
  side({hips:[-2,-50.500],mid:[16,-55],neck:[15,-28],tilt:176,nod:184,leg:flat(0),arm:{...hook,elbow:[20.100,-19.400]},order:['armR*','legR*','trunk','band','legL','head','armL']})]],
'062':['Hero Pose','Virasana',['Virasana_Yoga-Asana_Nina-Mel.jpg','Mr-yoga-complete-thunderbolt.jpg'],[
  front({hips:[0,-13],mid:[0,-29],neck:[0,-45],head:{at:[0,-55],look:0},legL:{...shin,hip:[-5,-13]},armL:{shoulder:[-8.800,-41],elbow:[-12.500,-26],wrist:[-12,-12],to:[-11,-3]},order:heroOrder}),
  front({...upright,legL:shin,armL:{shoulder:[-8.800,-28],elbow:[-15,-14],wrist:[-9,-2],to:[-5.500,6.500],side:-1},order:heroOrder})],{floor:12.500}],
'063':['High Lunge','Utthita Ashwa Sanchalanasana',['Ashwasanchalanasana_1.jpg','Low_Lunge.jpg'],[
  side({hips:[1,-24],mid:[15,-30],neck:[29,-34],tilt:40,nod:70,leg:bent,far:ball,arm:{wrist:[20,-2],to:[29,-2],kind:'floor'},order:'legFront'}),
  side({hips:[1,-27],mid:[3,-43],neck:[2,-59],leg:bent,far:ball,arm:{wrist:[5,-24],to:[7,-15]}}),
  side({hips:[1,-27],mid:[4,-43],neck:[1,-59],tilt:-6,leg:bent,far:ball,arm:{wrist:[1,-83],to:[.6,-92.500]},order:'headFront'})]],
'064':['Pyramid Pose','Parsvottanasana',['Parshvottanasana.jpg','A_posture_in_ashtanga_yoga_(23).jpg'],[
  side({hips:[-1,-46.500],mid:[0,-62.500],neck:[-1,-78.500],...stance,arm:{wrist:[2,-43],to:[3,-33.500]}}),
  side({hips:[-3,-46.500],mid:[12,-52],neck:[28,-50],tilt:70,...stance,arm:{wrist:[24,-20],to:[25,-11]}}),
  side({hips:[-2,-46.500],mid:[16,-50],neck:[18.500,-28],tilt:166,nod:176,...stance,arm:{wrist:[28,-2],to:[37,-2],kind:'floor'},order:'headFront'})]],
'065':['Reclining Butterfly Pose','Supta Baddha Konasana',['YogaClass.jpg','Mr-yoga-reclined-bound-angle.jpg'],[
  front({...above,legL:{hip:[-4.600,1],knee:[-6,25],ankle:[-5,48],toe:[-7,53.500],kind:'front'},armL:open}),
  front({...above,legL:{hip:[-5,1],knee:[-22.500,17],ankle:[-4.500,31],toe:[-3,41],bend:1,sole:-1},legR:{hip:[5,1],knee:[22.500,17],ankle:[4.500,31],toe:[3,41],bend:-1,sole:1},armL:open})],{turned:true,size:1.250}],
'066':['Side-Reclining Leg Lift','Anantasana',['Anantasana_wfs.jpg','Side-reclining_leg_lift_pose.jpg'],[
  front({...lying,legR:{hip:[1,-12],knee:[24.500,-12],ankle:[47.500,-11.500],toe:[57.500,-14],bend:1,sole:1},armR:{shoulder:[-20,-23.500],elbow:[-5.500,-19],wrist:[8,-16],to:[17,-14.500],side:-1}}),
  front({...lying,legR:{hip:[1,-12],knee:[-11,-32.500],ankle:[7,-46],toe:[-2,-51],bend:-1,sole:1},armR:{shoulder:[-20,-23.500],elbow:[-21,-38.500],wrist:[-9.500,-47],to:[-1,-50.500],side:1}}),
  front({...lying,legR:{hip:[1,-12],knee:[-6.500,-34.800],ankle:[-13.500,-56.700],toe:[-21.500,-63.500],bend:-1,sole:1},armR:{shoulder:[-20,-23.500],elbow:[-21.500,-39],wrist:[-19.500,-53.300],to:[-18.500,-62.800],side:1}})]],
}
const commons=name=>'https://commons.wikimedia.org/wiki/File:'+name
export const fresh=Object.fromEntries(Object.entries(notes).map(([id,[name,sanskrit,seen,stages,extra={}]])=>[id,{name,sanskrit,seen:seen.map(commons),stages,floor:0,...extra,...fit(stages,extra),...(extra.size&&{scale:extra.size})}]))
