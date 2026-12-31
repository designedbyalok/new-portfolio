// Every pose as joint positions, measured on photographs of real people. `seen` lists them. They are for reference only and never published.
// `stages` are how the pose forms, in order; the last one is the finished pose, and the picture at rest.
// `floor` is where the ground is, `scale` and `at` place the body on the 160 x 120 picture.
import {more} from './more.js'
import {fresh} from './new.js'
import {fresh as next} from './next.js'
const commons=name=>'https://commons.wikimedia.org/wiki/File:'+name
const front=[8,5.700,7.900,8.700], side=[6.8,5.700,6.600,5.400]
const stand={order:['armL','armR','legR','legL','trunk','band','head'],
  legL:{hip:[-4.6,1],knee:[-4,25],ankle:[-3.6,48],toe:[-4.400,53],kind:'front',bend:1},legR:{hip:[4.6,1],knee:[4,25],ankle:[3.6,48],toe:[4.400,53],kind:'front',bend:-1},
  armL:{shoulder:[-8.8,-28],elbow:[-11.5,-13],wrist:[-12,1],to:[-12,10],bend:1},armR:{shoulder:[8.8,-28],elbow:[11.5,-13],wrist:[12,1],to:[12,10],side:-1,bend:-1},
  trunk:{hips:[0,0],mid:[0,-16],neck:[0,-32],w:front,straps:'front'},head:{at:[0,-42],look:0}}
const joined={armL:{...stand.armL,elbow:[-15,-15],wrist:[-1.200,-18],to:[-.4,-28],kind:'palm',side:1},armR:{...stand.armR,elbow:[15,-15],wrist:[1.200,-18],to:[.4,-28],kind:'palm',side:-1}}
const raised={armL:{...stand.armL,elbow:[-12.4,-44.500],wrist:[-1.300,-58],to:[-.4,-68],kind:'palm',side:-1,bend:-1},armR:{...stand.armR,elbow:[12.4,-44.500],wrist:[1.300,-58],to:[.4,-68],kind:'palm',side:1,bend:1}}
const oneLeg={legL:{...stand.legL,knee:[-3,25],ankle:[-1.6,48],toe:[-2.200,53]}}
const lunge={order:['armL','armR','legR','legL','trunk','band','head'],legR:{hip:[4.6,3],knee:[22.500,18.500],ankle:[41,32.300],toe:[38.500,37.300],kind:'front',bend:-1},
  legL:{hip:[-4.6,3],knee:[-28,8],ankle:[-27.800,31],toe:[-39,31.700],bend:-1,sole:-1}}
const level=y=>({armL:{shoulder:[-8.8,y],elbow:[-24.500,y-.8],wrist:[-39,y-1],to:[-48.500,y-.8],side:1,bend:1},armR:{shoulder:[8.8,y],elbow:[24.500,y-.8],wrist:[39,y-1],to:[48.500,y-.8],side:-1,bend:-1}})
const crowOrder=['armR*','legR*','trunk','band','head','armL','legL'], planted={kind:'floor',bend:-1}
const sitting=['armR*','legR*','trunk','band','head','legL','armL']

const first={
'011':{name:'Tree Pose',sanskrit:'Vrikshasana',seen:['Vriksasana_Yoga-Asana_Nina-Mel.jpg','Vrksasana.jpg'].map(commons),floor:54.5,scale:.87,at:[80,62.500],stages:[
  {...stand,...joined,order:['legR','legL','trunk','band','head','armL','armR']},
  {...stand,...joined,...oneLeg,order:['legL','legR','trunk','band','head','armL','armR'],legR:{hip:[4.6,1],knee:[25.500,14],ankle:[5.400,10],toe:[1.200,20.500],bend:-1,sole:1}},
  {...stand,...raised,...oneLeg,order:['legL','legR','trunk','band','armL','armR','head'],legR:{hip:[4.6,1],knee:[25.500,14],ankle:[5.400,10],toe:[1.200,20.500],bend:-1,sole:1}}]},
'007':{name:'Warrior II',sanskrit:'Virabhadrasana II',seen:['Warrior_II.jpg','Virabhadrasana_II_-_Warrior_II_Pose.jpg'].map(commons),floor:37.3,scale:1.17,at:[80,67.500],stages:[
  {...lunge,legL:{hip:[-4.6,-3.500],knee:[-16.500,13],ankle:[-27.800,31],toe:[-39,31.700],bend:-1,sole:-1},legR:{...lunge.legR,hip:[4.6,-3.500],knee:[22,15]},
    armL:{shoulder:[-8.8,-33],elbow:[-13,-18],wrist:[-15,-4],to:[-16,5],side:1,bend:1},armR:{shoulder:[8.8,-33],elbow:[13,-18],wrist:[15,-4],to:[16,5],side:-1,bend:-1},trunk:{...stand.trunk,hips:[0,-4.500],mid:[0,-20.500],neck:[0,-36.500]},head:{at:[0,-46.500],look:-1}},
  {...lunge,...level(-33),legL:{hip:[-4.6,-3.500],knee:[-16.500,13],ankle:[-27.800,31],toe:[-39,31.700],bend:-1,sole:-1},legR:{...lunge.legR,hip:[4.6,-3.500],knee:[22,15]},trunk:{...stand.trunk,hips:[0,-4.500],mid:[0,-20.500],neck:[0,-36.500]},head:{at:[0,-46.500],look:-1}},
  {...lunge,...level(-26.500),trunk:{...stand.trunk,hips:[0,2],mid:[0,-14],neck:[0,-30]},head:{at:[-.4,-40],look:-1}}]},
'017':{name:'Crow Pose',sanskrit:'Kakasana',seen:['Bakasana1.JPG','Kakasana_Yoga-Asana_Nina-Mel.jpg'].map(commons),floor:1,scale:2.05,at:[88,102],stages:[
  {order:crowOrder,legL:{hip:[23,-13],knee:[3,-25.500],ankle:[17,-6],toe:[6.500,-3.600],bend:-1,sole:-1},legR:{hip:[23,-14],knee:[5,-27.500],ankle:[19.500,-7.500],toe:[9,-5.200],bend:-1,sole:-1},
    armL:{shoulder:[0,-32],elbow:[1.500,-15.500],wrist:[0,-2],to:[-9,-2],...planted},armR:{shoulder:[-1,-33],elbow:[2.500,-17],wrist:[1,-5.500],to:[-8,-5.500],...planted},
    trunk:{hips:[23.500,-13],mid:[20,-33],neck:[-1.500,-36],w:side,straps:'side'},head:{at:[-10,-41.500],look:-1,tilt:-8}},
  {order:crowOrder,legL:{hip:[13,-31],knee:[-8.500,-22],ankle:[11.500,-9.500],toe:[8.500,1.200],bend:-1,sole:-1},legR:{hip:[13,-32],knee:[-7,-24],ankle:[14,-11.500],toe:[11,-1],bend:-1,sole:-1},
    armL:{shoulder:[-11,-28.500],elbow:[-2.500,-14.500],wrist:[0,-2],to:[-9,-2],...planted},armR:{shoulder:[-11,-29.500],elbow:[-.6,-16],wrist:[1,-5.500],to:[-8,-5.500],...planted},
    trunk:{hips:[12.500,-32],mid:[-3,-41],neck:[-14.500,-32],w:side,straps:'side'},head:{at:[-22,-32],look:-1,tilt:-40}},
  {order:crowOrder,legL:{hip:[9.600,-35],knee:[-10.200,-23],ankle:[9.600,-17.200],toe:[19,-12.300],bend:-1,sole:-1},legR:{hip:[9.600,-36],knee:[-8.500,-25.500],ankle:[10.500,-19.500],toe:[20,-14.600],bend:-1,sole:-1},
    armL:{shoulder:[-14,-27.400],elbow:[-3.600,-14],wrist:[0,-2],to:[-9,-2],...planted},armR:{shoulder:[-14,-28.400],elbow:[-1.600,-15.500],wrist:[1,-5.500],to:[-8,-5.500],...planted},
    trunk:{hips:[9.600,-36.300],mid:[-7,-42.500],neck:[-17.500,-30],w:side,straps:'side'},head:{at:[-24.500,-27],look:-1,tilt:-58}}]},
'019':{name:'Boat Pose',sanskrit:'Navasana',seen:['Paripurna-Navasana_Yoga-Asana_Nina-Mel.jpg'].map(commons),floor:6.6,scale:1.62,at:[63,89],stages:[
  {order:sitting,legL:{hip:[0,0],knee:[16.500,-17],ankle:[27,2.500],toe:[37.500,4.500],bend:1,sole:1},legR:{hip:[1,-1],knee:[18.500,-18.500],ankle:[29.500,1],toe:[40,3],bend:1,sole:1},
    armL:{shoulder:[-4.500,-24.500],elbow:[5.500,-12.500],wrist:[19,-10],to:[28,-11],side:-1,bend:-1},armR:{shoulder:[-3.500,-25.500],elbow:[7,-14],wrist:[21,-11.500],to:[30,-12.500],side:-1,bend:-1},
    trunk:{hips:[-1,0],mid:[-2,-15],neck:[-6,-30],w:side,straps:'side'},head:{at:[-4,-39.500],look:1}},
  {order:sitting,legL:{hip:[0,0],knee:[17.500,-16],ankle:[40,-16],toe:[42,-26.500],bend:1,sole:1},legR:{hip:[1,-1],knee:[19,-17.500],ankle:[41.500,-18],toe:[43.500,-28.500],bend:1,sole:1},
    armL:{shoulder:[-14,-19.500],elbow:[1,-15],wrist:[15.500,-15],to:[25,-15.300],side:-1,bend:-1},armR:{shoulder:[-13,-20.500],elbow:[2,-16.500],wrist:[16.500,-17],to:[26,-17.300],side:-1,bend:-1},
    trunk:{hips:[-1,-.5],mid:[-9,-12.500],neck:[-16.500,-25],w:side,straps:'side'},head:{at:[-15,-34.500],look:1}},
  {order:sitting,legL:{hip:[0,0],knee:[18.600,-14.500],ankle:[38,-27],toe:[36.300,-37.500],bend:1,sole:1},legR:{hip:[1,-1],knee:[19.500,-16.500],ankle:[39,-29],toe:[37.300,-39.500],bend:1,sole:1},
    armL:{shoulder:[-16,-18],elbow:[-.6,-15.500],wrist:[14,-17],to:[23.500,-17.300],side:-1,bend:-1},armR:{shoulder:[-15,-19],elbow:[.4,-17.500],wrist:[15.500,-19.300],to:[25,-19.800],side:-1,bend:-1},
    trunk:{hips:[-1,-.8],mid:[-10,-12],neck:[-18.500,-24],w:side,straps:'side'},head:{at:[-17,-33.500],look:1}}]},
'034':{name:'Downward Dog',sanskrit:'Adho Mukha Svanasana',seen:['Downward-Facing-Dog.JPG'].map(commons),floor:38.4,scale:1.55,at:[71,37],stages:[
  {order:['armR*','legR*','trunk','band','head','armL','legL'],legL:{hip:[10,9.500],knee:[9,33.800],ankle:[-13,33],toe:[-10.500,38],bend:1,sole:1},legR:{hip:[11,8.500],knee:[11,32.500],ankle:[-11,31.500],toe:[-8.500,36.500],bend:1,sole:1},
    armL:{shoulder:[37,8],elbow:[38,23],wrist:[41,35.800],to:[50,36],kind:'floor',bend:1},armR:{shoulder:[37,7],elbow:[39,21],wrist:[42.500,32.500],to:[51,32.500],kind:'floor',bend:1},
    trunk:{hips:[10,8],mid:[25,8.500],neck:[40,3.500],w:side,straps:'side'},head:{at:[49,3.500],look:1,tilt:48}},
  {order:['armR*','legR*','trunk','head','band','armL','legL'],legL:{hip:[4,6],knee:[-6,27],ankle:[-25,31],toe:[-18,38],bend:1,sole:1},legR:{hip:[5,5],knee:[-4,25.500],ankle:[-23,29.500],toe:[-16,36],bend:1,sole:1},
    armL:{shoulder:[20,24],elbow:[29,31],wrist:[41,35.800],to:[50,36],kind:'floor',bend:1},armR:{shoulder:[20,22.500],elbow:[31,28.500],wrist:[42.500,32.500],to:[51,32.500],kind:'floor',bend:1},
    trunk:{hips:[3.500,5],mid:[13,14],neck:[23,24.500],w:side,straps:'side'},head:{at:[27,31],look:1,tilt:125}},
  {order:['armR*','legR*','trunk','head','band','armL','legL'],legL:{hip:[0,0],knee:[-16.500,17],ankle:[-32,33],toe:[-21.800,35.300],bend:1,sole:1},legR:{hip:[1,-1],knee:[-14.500,16],ankle:[-29.500,30.800],toe:[-19.300,33.300],bend:1,sole:1},
    armL:{shoulder:[14.500,20.500],elbow:[27,30],wrist:[41,35.800],to:[50,36],kind:'floor',bend:1},armR:{shoulder:[15,19],elbow:[28.500,27.300],wrist:[42.500,32.500],to:[51,32.500],kind:'floor',bend:1},
    trunk:{hips:[0,-.5],mid:[8.500,10.500],neck:[16.500,23],w:side,straps:'side'},head:{at:[14.500,30.300],look:1,tilt:172}}]},
'041':{name:'Cobra Pose',sanskrit:'Bhujangasana',seen:['Bhujangasana_Yoga-Asana_Nina-Mel.jpg'].map(commons),floor:6.400,scale:1.5,at:[70,84],stages:[
  {order:['armR*','legR*','trunk','band','legL','head','armL'],legL:{hip:[0,0],knee:[23,2],ankle:[45.500,3.500],toe:[56,5.200],bend:-1,sole:-1},legR:{hip:[1,-1.500],knee:[24,.3],ankle:[46.500,1.500],toe:[57,3.200],bend:-1,sole:-1},
    armL:{shoulder:[-25,-.5],elbow:[-11.500,-8],wrist:[-16.500,3.700],to:[-25.500,4],kind:'floor'},armR:{shoulder:[-25,-1.500],elbow:[-11,-9.500],wrist:[-15,.8],to:[-24,1],kind:'floor'},
    trunk:{hips:[0,0],mid:[-14,1.200],neck:[-28,-1],w:side,straps:'side'},head:{at:[-37,-1.800],look:-1,tilt:-12}},
  {order:['armR*','legR*','trunk','band','legL','head','armL'],legL:{hip:[0,0],knee:[23,2],ankle:[45.500,3.500],toe:[56,5.200],bend:-1,sole:-1},legR:{hip:[1,-1.500],knee:[24,.3],ankle:[46.500,1.500],toe:[57,3.200],bend:-1,sole:-1},
    armL:{shoulder:[-17.500,-20],elbow:[-7.200,-8],wrist:[-16.500,3.700],to:[-25.500,4],kind:'floor'},armR:{shoulder:[-17.500,-21],elbow:[-6,-10],wrist:[-15,.8],to:[-24,1],kind:'floor'},
    trunk:{hips:[0,0],mid:[-16.500,-.5],neck:[-19,-25.500],w:side,straps:'side'},head:{at:[-21.500,-35],look:-1,tilt:10}}]},
}
/** All of them, by the number in the picture's file name. */
export const poses=Object.fromEntries(Object.entries({...first,...more,...fresh,...next}).sort(([a],[b])=>a-b))
