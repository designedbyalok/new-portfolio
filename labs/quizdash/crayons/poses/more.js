// The other 54 poses, measured on the photographs in `seen` and checked against the accuracy notes that came with the questions.
// 040 and 053 have no free photograph, so they follow the written notes alone. The rest is as in poses.js.
import {side,front,fit} from './build.js'
const flat=(x,y=-4)=>({ankle:[x,y],toe:[x+10.5,y+.5]})
const back=(x,y=-4)=>({ankle:[x,y],toe:[x-10.300,y+2]})
const heel={ankle:[47,-4.5],toe:[48.500,-15]}

// ---------- where a pose starts from ----------
const standing=side({hips:[0,-50],mid:[1,-66],neck:[0,-82],leg:flat(0),arm:{wrist:[3,-47],to:[4,-37.500]}})
const staff=side({hips:[0,-6.600],mid:[-1.500,-23],neck:[0,-38.500],leg:heel,arm:{wrist:[-3,-2.500],to:[6,-2.500],kind:'floor'}})
const table={hips:[0,-28],leg:{knee:[0,-4],ankle:[-23,-3.500],toe:[-33.300,-1.800]},arm:{wrist:[28.500,-2],to:[38,-2],kind:'floor'}}
const allFours=side({...table,mid:[16,-31],neck:[34,-32],tilt:62})
const prone={hips:[0,-6.500],leg:back(-46)}
const lyingDown=side({...prone,mid:[15,-5.500],neck:[31,-7],tilt:60,nod:82,arm:{elbow:[12,-14],wrist:[19,-2],to:[28,-2],kind:'floor'}})
const supine={hips:[0,-6.500],mid:[-16,-7.500],neck:[-32,-6],tilt:-86,nod:-92}
const onBack=side({...supine,leg:heel,arm:{wrist:[2,-3],to:[11.500,-2.500]}})
const kneesUp=side({...supine,leg:flat(20),arm:{wrist:[2,-3],to:[11.500,-2.500]}})
const kneeling={hips:[-2,-13],leg:{knee:[21,-5],ankle:[-2,-4],toe:[-12.300,-2.300]}}
const kneel=side({...kneeling,mid:[0,-29],neck:[-2,-45],arm:{wrist:[13,-17],to:[21,-12.500]}})
const tallKneel=side({hips:[0,-28],mid:[1,-44],neck:[0,-60],leg:table.leg,arm:{wrist:[3,-25],to:[4,-15.500]}})
const plank=side({hips:[5,-25],mid:[20,-30],neck:[36,-33.500],tilt:75,leg:{ankle:[-41,-11.500],toe:[-38,-1.500]},arm:{wrist:[30,-2],to:[39,-2],kind:'floor'}})

// ---------- seen from the front ----------
const feet={hip:[-4.600,1],knee:[-4,25],ankle:[-3.600,48],toe:[-4.400,53],kind:'front'}
const hang={shoulder:[-8.800,-28],elbow:[-11.500,-13],wrist:[-12,1],to:[-12,10]}
const upright={hips:[0,0],mid:[0,-16],neck:[0,-32],head:{at:[0,-42],look:0}}
const stand=front({...upright,legL:feet,armL:hang})
const prayer={shoulder:[-8.800,-28],elbow:[-15,-15],wrist:[-1.200,-18],to:[-.4,-28],kind:'palm'}
const astride={hip:[-4.600,2],knee:[-14.500,23],ankle:[-24.500,43],toe:[-26,48],kind:'front'}
const outward={hip:[4.600,3],knee:[15.500,23.500],ankle:[26,43.500],toe:[36.800,44],bend:1,sole:1}
const level={shoulder:[-8.800,-26],elbow:[-24.300,-27],wrist:[-39,-27],to:[-48.500,-26.800]}
const wideStand=front({...upright,legL:astride,legR:outward,armL:level})
const seatOrder=['trunk','band','legR','legL','head','armL','armR']
const crossed={hip:[-5,-2],knee:[-24.500,-4],ankle:[7,4],toe:[17,5],bend:1,sole:1}, under={hip:[5,-2],knee:[24.500,-3],ankle:[-7,6.500],toe:[-17,7.500],bend:-1,sole:-1}
const onKnees={shoulder:[-8.800,-28],elbow:[-17,-15],wrist:[-20,-8],to:[-24,0]}
const easy=front({...upright,legL:crossed,legR:under,armL:onKnees,order:seatOrder})
const drawnUp=front({...upright,legL:{...crossed,knee:[-19,-11],ankle:[-5,3],toe:[5,4.500]},armL:{...onKnees,elbow:[-18,-17],wrist:[-15,-7],to:[-10,-1]},order:seatOrder})

const up=x=>({wrist:x,to:[x[0]+(x[0]>5?5:-.6),x[1]-8.500]})
const lunge={hips:[-2,-29],leg:{knee:[22,-27.500],ankle:[22,-4],toe:[32.500,-3.500]},far:{ankle:[-41.500,-4],toe:[-33,-3]}}
const low={hips:[1,-19],leg:{knee:[22.500,-27],ankle:[21,-4],toe:[31.500,-3.500]},far:{knee:[-18,-4.500],ankle:[-41,-3.500],toe:[-51.300,-1.800]}}
const folded={hips:[0,-7],mid:[11,-29],neck:[29,-20],tilt:118,nod:103}
const upside={hips:[0,-48],mid:[0,-32],neck:[0,-17],head:{at:[0,-7.800],look:0,tilt:180}}
const tripod={shoulder:[8.800,-20],elbow:[14,-4],wrist:[6,-4],to:[1,-5]}
const above={...upright,legL:{hip:[-4.600,1],knee:[-9,24.500],ankle:[-12,47],toe:[-18,51.500],kind:'front'},head:{at:[0,-42],look:0,closed:true}}

// Each: name, where it was seen, the stages, and anything unusual about the picture.
const notes={
'001':['Mountain Pose','Tadasana_Yoga-Asana_Nina-Mel.jpg',[front({...upright,legL:{...feet,knee:[-9,24],ankle:[-11,47.500],toe:[-13,52.500]},armL:{...hang,elbow:[-17,-15],wrist:[-22,-2],to:[-25,7]}}),stand],{floor:54.500}],
'002':['Upward Salute','Mr-yoga-upward_salute_1.jpg',[stand,front({...upright,legL:feet,armL:level}),front({...upright,legL:feet,armL:{shoulder:[-8.800,-28.500],elbow:[-11,-43.700],wrist:[-10,-58],to:[-9.300,-67.500],side:-1,bend:-1}})],{floor:54.500}],
'003':['Standing Forward Bend','Uttanasana.jpg',[standing,side({hips:[-4,-50],mid:[10,-56],neck:[26,-49],tilt:80,leg:flat(0),arm:{wrist:[20,-20],to:[21,-11]}}),side({hips:[-1,-50.500],mid:[16,-54],neck:[13,-25.500],tilt:172,leg:flat(0),arm:{wrist:[10,-2],to:[19,-2],kind:'floor'}})]],
'004':['Chair Pose','Utkatasana_Yoga-Asana_Nina-Mel.jpg',[standing,side({hips:[-17,-32],mid:[-12,-47],neck:[-2,-61],tilt:12,leg:flat(0),arm:up([11,-81]),order:'headFront'})]],
'005':['Triangle Pose','Trikonasana_Yoga-Asana_Nina-Mel.jpg',[wideStand,front({hips:[0,0],mid:[14,-7],neck:[30,-12.500],legL:astride,legR:outward,armL:{shoulder:[23.400,-18.500],elbow:[23.800,-34],wrist:[24,-48.500],to:[24,-58],side:-1},armR:{shoulder:[29,-3],elbow:[30,12.500],wrist:[30,27],to:[29.500,36.500]},head:{at:[39.600,-16],look:-1,tilt:72},order:['legL','legR','trunk','band','armL','armR','head']})],{floor:48.500}],
'006':['Warrior I','Virabhadrasana_I_-_Warrior_Pose_I.jpg',[side({hips:[-2,-34],mid:[-1,-50],neck:[-2,-66],leg:{ankle:[22,-4],toe:[32.500,-3.500]},far:lunge.far,arm:{wrist:[2,-31],to:[3,-22]}}),side({...lunge,mid:[2,-46],neck:[-3,-60.500],tilt:-18,arm:up([-5,-85]),order:'headFront'})]],
'008':['Side Angle Pose','Utthita-Parshvakonasana_Yoga-Asana_Nina-Mel.jpg',[
  front({hips:[0,5],mid:[0,-11],neck:[0,-27],legL:{hip:[-4.600,7],knee:[-23,22.500],ankle:[-41,37.500],toe:[-46,43],kind:'front'},legR:{hip:[4.600,8],knee:[24,20],ankle:[28,39],toe:[38.500,39.500],bend:1,sole:1},armL:{...level,shoulder:[-8.800,-22],elbow:[-24.300,-23],wrist:[-39,-23],to:[-48.500,-23]},head:{at:[0,-37],look:0}}),
  front({hips:[0,14],mid:[14,8],neck:[29,0],legL:{hip:[-4.600,15],knee:[-23,27],ankle:[-41.500,37.500],toe:[-46,43],kind:'front'},legR:{hip:[4.600,16],knee:[28,16],ankle:[28,39],toe:[38.500,39.500],bend:1,sole:1},armL:{shoulder:[21.400,-5.800],elbow:[34.500,-14],wrist:[47,-21.700],to:[55,-26.700],side:-1},armR:{shoulder:[29.600,9.600],elbow:[23.500,24],wrist:[23.500,40.500],to:[14,40.500],kind:'floor'},head:{at:[38.300,-4],look:0,tilt:58},order:['armL','legL','trunk','band','legR','armR','head']})],{floor:44}],
'009':['Wide-Legged Forward Bend','Practice_(1)_(16383984312).jpg',[
  front({hips:[0,3],mid:[0,-13],neck:[0,-29],legL:{hip:[-5,4],knee:[-18.500,23.500],ankle:[-32,42],toe:[-34,47.500],kind:'front'},armL:{...hang,shoulder:[-8.800,-25],elbow:[-17,-12],wrist:[-9,0],to:[-8,8]},head:{at:[0,-39],look:0}}),
  front({hips:[0,1],mid:[0,14],neck:[0,27],straps:'back',legL:{hip:[-5,3],knee:[-18.500,23],ankle:[-32,42],toe:[-34,47.500],kind:'front'},armL:{shoulder:[-8.500,23.500],elbow:[-20.500,30],wrist:[-17.500,44.500],to:[-27,44.500],kind:'floor'},head:{at:[0,37],look:'back',tilt:180},order:['legR','legL','trunk','band','head','armL','armR']})],{floor:48.500}],
'010':['Garland Pose','Upaveśāsana.jpg',[
  front({hips:[0,-7],mid:[0,-23],neck:[0,-39],legL:{hip:[-5,-6],knee:[-17,4],ankle:[-15,19],toe:[-20,24.500],kind:'front'},armL:{...prayer,shoulder:[-8.800,-35],elbow:[-15,-22],wrist:[-1.200,-25],to:[-.4,-35]},head:{at:[0,-49],look:0},order:['trunk','band','legR','legL','head','armL','armR']}),
  front({hips:[0,11],mid:[0,-5],neck:[0,-21],legL:{hip:[-5,11],knee:[-23,-2],ankle:[-15,19],toe:[-20,24.500],kind:'front'},armL:{...prayer,shoulder:[-8.800,-17],elbow:[-14,-3],wrist:[-1.200,-7],to:[-.4,-17]},head:{at:[0,-31],look:0},order:['trunk','band','legR','legL','head','armL','armR']})],{floor:26}],
'012':['Eagle Pose','Garudasana_Yoga-Asana_Nina-Mel.jpg',[stand,
  front({hips:[0,4],mid:[0,-12],neck:[0,-28],legR:{hip:[4.600,5],knee:[3.500,27],ankle:[1.500,48],toe:[1.500,53],kind:'front'},legL:{hip:[-4.600,5],knee:[9,20.500],ankle:[9.500,39],toe:[-4,42.500],bend:1,sole:-1},armL:{shoulder:[-8.800,-24],elbow:[2.200,-9.500],wrist:[2.600,-22],to:[1.500,-31.500],kind:'palm',side:-1},armR:{shoulder:[8.800,-24],elbow:[-2.200,-8],wrist:[-2.600,-21.500],to:[-.4,-31],kind:'palm',side:1},head:{at:[0,-38.500],look:0},order:['legL','legR','wrapL','trunk','band','head','armL','armR']})],{floor:54.500}],
'013':['Dancer Pose','Mr-yoga-lord_of_dance_4.jpg',[standing,side({hips:[0,-50.500],mid:[13,-60],neck:[13,-78],tilt:-4,leg:{knee:[-22.500,-58.500],ankle:[-14,-80],toe:[-15.500,-90.500]},far:flat(0),arm:{wrist:[-11,-81],to:[-18.500,-86]},farArm:{wrist:[43,-76],to:[52.500,-77]}})]],
'014':['Warrior III','Virabhadrasana_III_in_Egypt.jpg',[standing,side({hips:[0,-50.500],mid:[16,-54],neck:[32,-52],tilt:72,nod:84,leg:flat(0),far:{ankle:[-46.500,-52],toe:[-55,-46]},arm:{wrist:[56,-54],to:[65.500,-55]},order:'headFront'})]],
'015':['Half Moon Pose','Ardha-Chandrasana_Yoga-Asana_Nina-Mel.jpg',[wideStand,
  front({hips:[0,0],mid:[15,-4],neck:[31,-7],legL:{hip:[-3,-3.500],knee:[-26.500,-7.500],ankle:[-49,-11],toe:[-59,-14],bend:-1,sole:-1},legR:{hip:[1,3],knee:[1.500,26],ankle:[1.500,48],toe:[12,48.500],bend:1,sole:1},armL:{shoulder:[25.500,-14.500],elbow:[25.500,-30],wrist:[25.500,-44.500],to:[25.500,-54],side:-1},armR:{shoulder:[28.500,3],elbow:[29,18],wrist:[29,32],to:[29,41.500]},head:{at:[41,-9.500],look:-1,tilt:80},order:['legL','legR','trunk','band','armL','armR','head']})],{floor:52,block:[29,42]}],
'016':['Hand to Big Toe Pose','Utthita-Hasta-Padangusthasana_Yoga-Asana_Nina-Mel.jpg',[standing,side({hips:[0,-50],mid:[-1.500,-66],neck:[0,-82],leg:flat(0),far:{ankle:[42,-69.500],toe:[36.800,-78.800]},arm:{elbow:[-13,-67],wrist:[0,-58.500],to:[7,-53]},farArm:{wrist:[30,-79],to:[39,-80.500]}})]],
'018':['Side Plank','Yoga_PLank.jpg',[
  front({hips:[0,-27],mid:[-14,-34],neck:[-29,-41],legL:{hip:[2,-23.500],knee:[23,-13.500],ankle:[43.500,-5],toe:[54,-3],bend:1,sole:1},legR:{hip:[3,-30],knee:[24,-20],ankle:[45,-11],toe:[55.500,-9],bend:1,sole:1},armL:{shoulder:[-28.500,-31.500],elbow:[-29.500,-16.500],wrist:[-29.500,-2],to:[-39,-2],kind:'floor'},armR:{shoulder:[-21.500,-44],elbow:[-8,-37],wrist:[4,-29.500],to:[12,-25]},head:{at:[-38.300,-45.500],look:0,tilt:-65},order:['armL','legL','legR','trunk','band','armR','head']}),
  front({hips:[0,-27],mid:[-14,-34],neck:[-29,-41],legL:{hip:[2,-23.500],knee:[23,-13.500],ankle:[43.500,-5],toe:[54,-3],bend:1,sole:1},legR:{hip:[3,-30],knee:[24,-20],ankle:[45,-11],toe:[55.500,-9],bend:1,sole:1},armL:{shoulder:[-28.500,-31.500],elbow:[-29.500,-16.500],wrist:[-29.500,-2],to:[-39,-2],kind:'floor'},armR:{shoulder:[-21.500,-44],elbow:[-21,-59.500],wrist:[-20.500,-74],to:[-20.500,-83.500],side:1},head:{at:[-38.300,-45.500],look:0,tilt:-65},order:['armL','legL','legR','trunk','band','armR','head']})]],
'020':['Peacock Pose','Peacock_pose.jpg',[side({hips:[-9,-21],mid:[6,-28],neck:[24,-21],tilt:62,leg:{ankle:[-42,-9],toe:[-38,.5]},arm:{elbow:[6,-16],wrist:[9,-2],to:[0,-2],kind:'floor'}}),side({hips:[-6,-24],mid:[9,-27],neck:[26,-27.500],tilt:34,nod:72,leg:{ankle:[-53,-28],toe:[-63.500,-29.500]},arm:{elbow:[6,-16],wrist:[9,-2],to:[0,-2],kind:'floor'}})]],
'021':['Easy Pose','Sukhasana.jpg',[drawnUp,easy],{floor:10.500}],
'022':['Lotus Pose','Padamasana.jpg',[easy,front({...upright,legL:{hip:[-5,-1],knee:[-23,2],ankle:[5,-3.500],toe:[15,-7],bend:1,sole:-1},armL:{...onKnees,elbow:[-17.500,-15],wrist:[-20.500,-4],to:[-28.500,-1.500]},order:['trunk','band','legR','legL','footR','footL','head','armL','armR']})],{floor:7.500}],
'023':['Thunderbolt Pose','Vajrasana.jpg',[tallKneel,kneel]],
'024':['Butterfly Pose','Baddha_konasana.jpg',[drawnUp,front({...upright,legL:{hip:[-5,-1],knee:[-27,1],ankle:[-6,5],toe:[-3.500,11],kind:'front'},armL:{shoulder:[-8.800,-28],elbow:[-9.500,-13],wrist:[-4,0],to:[-.5,8.500]},order:seatOrder})],{floor:12}],
'025':['Staff Pose','Dandasana_yoga_posture.jpg',[side({hips:[0,-6.600],mid:[-1.500,-23],neck:[-1,-38.500],leg:{ankle:[24,-4],toe:[34,-3.500]},arm:{wrist:[13,-20],to:[21,-24]}}),staff]],
'026':['Seated Forward Bend','Paschimottanasana.jpg',[staff,side({...folded,leg:heel,arm:{wrist:[44.500,-10],to:[51,-15]}})]],
'027':['Head to Knee Pose','Janusirsasana_Yoga-Asana_Nina-Mel.jpg',[side({hips:[0,-6.600],mid:[-1.500,-23],neck:[0,-38.500],leg:{knee:[10,-1],ankle:[23,-3],toe:[31,-6]},far:heel,arm:{wrist:[15,-13],to:[24,-9]},order:'legFront'}),side({...folded,leg:{knee:[10,-1],ankle:[23,-3],toe:[31,-6]},far:heel,arm:{wrist:[44.500,-9],to:[51,-14]},order:'legFront'})]],
'028':['Wide-Angle Seated Bend','Upavisha-konasana.jpg',[
  front({...upright,legL:{hip:[-5,0],knee:[-26,3.500],ankle:[-46,6],toe:[-50,-3.500],bend:1,sole:-1},armL:{shoulder:[-8.800,-28],elbow:[-13,-13],wrist:[-9,1],to:[-7,10]},order:seatOrder}),
  front({hips:[0,-13],mid:[0,-7],neck:[0,2],w:[9.500,8.600,9.600,9.600],straps:'back',legL:{hip:[-5,-4],knee:[-26,2.500],ankle:[-46,6],toe:[-50,-3.500],bend:1,sole:-1},armL:{shoulder:[-8.800,-1],elbow:[-21,7],wrist:[-34,8],to:[-43,6.500]},head:{at:[0,5],look:'back',tilt:180},order:['trunk','legR','legL','armL','armR','head']})],{floor:11}],
'029':['Cow Face Pose','Gomukhasana_Yoga-Asana_Nina-Mel.jpg',[
  front({...upright,legL:{hip:[-5,0],knee:[2,2.500],ankle:[23,4],toe:[33,6],bend:1,sole:1},legR:{hip:[5,-2],knee:[-1,-5.500],ankle:[-22,3],toe:[-32,5],bend:-1,sole:-1},armL:onKnees,order:['trunk','band','legL','legR','head','armL','armR']}),
  front({...upright,legL:{hip:[-5,0],knee:[2,2.500],ankle:[23,4],toe:[33,6],bend:1,sole:1},legR:{hip:[5,-2],knee:[-1,-5.500],ankle:[-22,3],toe:[-32,5],bend:-1,sole:-1},armL:{shoulder:[-8.800,-29],elbow:[-13,-45],wrist:[-4.500,-32],to:[-1,-24]},armR:{shoulder:[8.800,-28],elbow:[17.500,-15],wrist:[5,-12],to:[1,-19]},order:['armR','armL','trunk','band','legL','legR','head']})],{floor:9}],
'030':['Half Lord of the Fishes','Ardha_Matsyendrasana_-_Half_Lord_of_the_Fishes_Pose.jpg',[front({...upright,legL:{hip:[-5,0],knee:[-24,3],ankle:[0,4.500],toe:[10,6],bend:1,sole:1},legR:{hip:[5,-1],knee:[17,-18],ankle:[14,1],toe:[18,7.500],kind:'front',bend:-1},armL:{...onKnees,wrist:[-17,-3],to:[-13,4]},armR:{shoulder:[8.800,-28],elbow:[17.500,-15],wrist:[20,-3],to:[23,5]},order:['armR','trunk','band','legL','legR','armL','head']}),
  front({...upright,legL:{hip:[-5,0],knee:[-24,3],ankle:[0,4.500],toe:[10,6],bend:1,sole:1},legR:{hip:[5,-1],knee:[5,-23],ankle:[4.500,1],toe:[4,7.500],kind:'front',bend:-1},armL:{...onKnees,wrist:[-12,-6],to:[-6,-2]},armR:{shoulder:[8.800,-28],elbow:[18,-15],wrist:[22,1],to:[28,3]},order:['armR','trunk','band','legL','legR','armL','head']}),
  front({...upright,legL:{hip:[-5,0],knee:[-24,3],ankle:[0,4.500],toe:[10,6],bend:1,sole:1},legR:{hip:[5,-1],knee:[-7,-20],ankle:[-15,1],toe:[-19,7.500],kind:'front',bend:-1},armL:{shoulder:[-8.800,-28],elbow:[1.500,-17],wrist:[-1.500,-4],to:[-6,4]},armR:{shoulder:[8.800,-28],elbow:[17,-14.500],wrist:[20,3],to:[29,3],kind:'floor'},head:{at:[1,-42],look:1},order:['armR','trunk','band','legL','legR','armL','head']})],{floor:8.500}],
'031':['Child’s Pose','Balasana.JPG',[side({...kneeling,mid:[0,-29],neck:[-2,-45],arm:{wrist:[-6,-10.500],to:[-9,-1.500]}}),side({...kneeling,mid:[9,-33],neck:[27,-14],tilt:122,nod:104,arm:{wrist:[-4,-4.500],to:[-13.500,-3.500]}})]],
'032':['Cat Pose','Yoga_at_Your_Park_-_Bitilasana.jpg',[allFours,side({...table,mid:[17,-50],neck:[32,-28],tilt:150,nod:138})]],
'033':['Cow Pose','Yoga_at_Your_Park_-_Bidalasana.jpg',[allFours,side({...table,hips:[0,-29],mid:[18,-17],neck:[33,-37],tilt:-10,nod:32})]],
'035':['Plank Pose','Fitness_enthusiast_performs_plank_exercise_at_home_on_yoga_mat.jpg',[allFours,plank]],
'036':['Low Plank','Caturaṅga_Daṇḍāsana-Four-Limbed_Staff.jpg',[side({hips:[-13,-25],mid:[2,-30],neck:[18,-33.500],tilt:75,leg:{ankle:[-59,-11.500],toe:[-56,-1.500]},arm:{wrist:[12,-2],to:[21,-2],kind:'floor'}}),side({hips:[-1,-15],mid:[15,-15.500],neck:[31,-17],tilt:62,nod:80,leg:{ankle:[-47,-11.500],toe:[-44,-1.500]},arm:{elbow:[10.500,-17],wrist:[12,-2],to:[21,-2],kind:'floor'}})]],
'037':['Eight-Point Pose','Ashtanga_namaskara.jpg',[side({hips:[-9,-28],mid:[7,-29],neck:[24,-28],tilt:60,leg:{knee:[-9,-4.500],ankle:[-32,-11],toe:[-29.500,-1]},arm:{wrist:[18,-2],to:[27,-2],kind:'floor'}}),side({hips:[3,-26],mid:[15,-3],neck:[31.500,-6],tilt:84,nod:64,leg:{knee:[-9,-4.500],ankle:[-32,-11],toe:[-29.500,-1]},arm:{elbow:[13,-19],wrist:[18,-2],to:[27,-2],kind:'floor'}})]],
'038':['Low Lunge','Jóga_Anjaneyasana.jpg',[side({...low,mid:[3,-35],neck:[2,-51],arm:{wrist:[17,-28],to:[25,-27]}}),side({...low,mid:[6,-36],neck:[-2,-50],tilt:-16,arm:up([-7,-79]),order:'headFront'})]],
'039':['Pigeon Pose','Eka-Pada-Raja-Kapotasana_Yoga-Asana_Nina-Mel.jpg',[side({hips:[0,-9],mid:[12,-24],neck:[25,-32],tilt:40,leg:{knee:[22,-5],ankle:[5,-3],toe:[-4,-2]},far:back(-46.500),arm:{wrist:[29,-2],to:[38,-2],kind:'floor'}}),side({hips:[0,-9],mid:[3,-25],neck:[0,-41],leg:{knee:[22,-5],ankle:[5,-3],toe:[-4,-2]},far:back(-46.500),arm:{wrist:[-7,-6],to:[-7,-1]}})]],
'040':['Puppy Pose','',[allFours,side({...table,mid:[15,-17],neck:[30,-9.500],tilt:104,nod:88,arm:{wrist:[54,-2],to:[63,-2],kind:'floor'},order:'headFront'})]],
'042':['Upward Dog','7urdhva_mukha_shvanasana.JPG',[lyingDown,side({hips:[0,-12],mid:[18,-9],neck:[23,-37.500],tilt:-18,leg:back(-46.500),arm:{wrist:[23,-2],to:[32,-2],kind:'floor'}})]],
'043':['Sphinx Pose','IMG_0549_2_Sphinx.jpg',[lyingDown,side({...prone,mid:[18,-4],neck:[23,-25],tilt:0,arm:{elbow:[22,-3.500],wrist:[36.500,-2.500],to:[46,-2.500],kind:'floor'}})]],
'044':['Locust Pose','Salabhasana_(cropped).jpg',[side({...prone,mid:[15,-5],neck:[31,-8.500],tilt:18,nod:72,arm:{wrist:[-4,-3.500],to:[-13.500,-3]}}),side({...prone,mid:[15,-4],neck:[31,-6.500],tilt:80,nod:70,leg:{ankle:[-43,-24.500],toe:[-52.500,-29.500]},arm:{wrist:[-4,-3.500],to:[-13.500,-3]}})]],
'045':['Bow Pose','Dhanurasana_Yoga-Asana_Nina-Mel.jpg',[side({...prone,mid:[15,-5],neck:[31,-8],tilt:40,nod:72,leg:{knee:[-23.500,-5],ankle:[-10,-23.500],toe:[-3,-31]},arm:{wrist:[-3,-20],to:[-10,-25]}}),side({hips:[0,-9.500],mid:[17,2],neck:[24,-29],tilt:-14,leg:{knee:[-20.500,-22],ankle:[-8.500,-41.500],toe:[-5.500,-51.500]},arm:{wrist:[-5,-38],to:[-13,-43]}})]],
'046':['Camel Pose','Ustrasana_-_Camel_Pose.jpg',[tallKneel,side({hips:[1,-28],mid:[3,-52],neck:[-17,-43.500],tilt:-98,nod:-88,leg:table.leg,arm:{wrist:[-20,-15.500],to:[-21.500,-6]}})]],
'047':['Bridge Pose','Setubandhasan.jpg',[kneesUp,side({hips:[0,-27],mid:[-13,-25],neck:[-27,-6.500],shoulder:[-23.500,-6.500],tilt:-76,nod:-92,leg:{knee:[23,-28],ankle:[22,-4],toe:[32.500,-3.500]},arm:{wrist:[6,-3],to:[15.500,-2.500]}})]],
'048':['Wheel Pose','Chakrasana_Yoga-Asana_Nina-Mel.jpg',[side({...supine,leg:{ankle:[22,-4],toe:[32.500,-3.500]},arm:{elbow:[-37,-19],wrist:[-34,-3],to:[-25,-3],kind:'floor'}}),side({hips:[0,-39],mid:[-15,-50],neck:[-26,-27],tilt:-162,leg:{knee:[21,-28],ankle:[24,-4],toe:[34.500,-3.500]},arm:{wrist:[-31,-2],to:[-22,-2],kind:'floor'}})]],
'049':['Fish Pose','Matsyasana_Yoga-Asana_Nina-Mel.jpg',[side({...supine,leg:{knee:[21,-5],ankle:[5,-12],toe:[-3,-16]},far:{knee:[22,-7],ankle:[8,-13],toe:[1,-18]},arm:{elbow:[-13,-4],wrist:[2,-8],to:[8,-13]}}),side({hips:[0,-6.600],mid:[-14,-33],neck:[-27,-17],tilt:-150,nod:-142,leg:{knee:[21,-5],ankle:[5,-12],toe:[-3,-16]},far:{knee:[22,-7],ankle:[8,-13],toe:[1,-18]},arm:{elbow:[-12.500,-5],wrist:[1,-10],to:[2,-17]}})]],
'050':['Crocodile Pose','Crocodile_pose.JPG',[side({...prone,mid:[16,-5],neck:[28,-18],tilt:10,arm:{elbow:[29,-3.500],wrist:[43,-3],to:[52,-3],kind:'floor'},order:'headFront'}),side({...prone,mid:[16,-7],neck:[30,-8],nod:84,tilt:76,look:0,closed:true,leg:back(-46,-3.500),far:back(-45,-8),arm:{elbow:[39,-3.500],wrist:[50,-3],to:[41,-3.500]},farArm:{elbow:[42,-7],wrist:[51,-5],to:[43,-4]},order:'headFront'})]],
'051':['Corpse Pose','Shavasana.jpg',[front({...above,legL:{...above.legL,knee:[-5,25],ankle:[-5,48],toe:[-7,53.500]},armL:hang}),front({...above,armL:{shoulder:[-8.800,-28],elbow:[-16,-14.500],wrist:[-22,-2],to:[-26,6.500],side:-1}})],{turned:true}],
'052':['Knees to Chest Pose','A_style_of_pavanamuktasana_(cropped).JPG',[kneesUp,side({hips:[0,-8],mid:[-15,-3],neck:[-27,-13],tilt:-42,nod:-58,leg:{knee:[-13,-28],ankle:[7.500,-18.500],toe:[16.500,-23.500]},arm:{elbow:[-15,-14],wrist:[-4,-24.500],to:[4,-21]}})]],
'053':['Happy Baby','',[kneesUp,side({...supine,hips:[0,-7.500],leg:{knee:[-19,-19],ankle:[-17,-42],toe:[-27.500,-43]},far:{knee:[-11,-25],ankle:[-7,-47],toe:[-17.500,-48.500]},arm:{wrist:[-24,-36],to:[-22,-45]},farArm:{wrist:[-17,-35],to:[-12.500,-44]}})]],
'054':['Reclining Hand to Toe','Ardha_maerudhandaasana.jpg',[onBack,side({...supine,leg:{ankle:[-24,-46],toe:[-33.500,-42.500]},far:heel,arm:{wrist:[-29.500,-36.300],to:[-33,-45]},farArm:{wrist:[3,-12.500],to:[12,-11.500]}})]],
'055':['Legs Up the Wall','',[side({...supine,leg:{knee:[-7,-29],ankle:[4,-10],toe:[4.500,-20.500]},arm:{wrist:[4,-3],to:[13,-2.500]}}),side({...supine,leg:{ankle:[2,-53],toe:[-3.500,-62]},arm:{wrist:[4,-3],to:[13,-2.500]}})],{wall:7}],
'056':['Shoulderstand','Sarvangasana.jpg',[side({...supine,neck:[-30,-6],leg:{ankle:[-2,-53],toe:[-4,-63.500]},arm:{wrist:[2,-3],to:[11.500,-2.500]}}),side({hips:[1,-39],mid:[4,-22],neck:[-1,-7],shoulder:[1,-7],tilt:-72,nod:-94,leg:{ankle:[-2,-85.500],toe:[-4,-96]},arm:{elbow:[15.500,-4],wrist:[7.500,-17.500],to:[3,-26]}})]],
'057':['Plough Pose','Halasana.jpg',[side({hips:[1,-39],mid:[4,-22],neck:[-1,-7],shoulder:[1,-7],tilt:-72,nod:-94,leg:{ankle:[-10,-84],toe:[-14,-94]},arm:{wrist:[31,-3],to:[40.500,-2.500]}}),side({hips:[0,-37],mid:[7,-20],neck:[-1,-7],shoulder:[2,-6.500],tilt:-68,nod:-94,leg:{ankle:[-38.500,-10.500],toe:[-36,-.5]},arm:{wrist:[32,-3],to:[41.500,-2.500]}})]],
'058':['Headstand','Sirsasana.jpg',[
  front({...upside,legL:{hip:[4.600,-49],knee:[15,-70.500],ankle:[25,-90],toe:[29,-98],kind:'up',bend:-1},armL:tripod,order:['armL','armR','legR','legL','trunk','band','head']}),
  front({...upside,legL:{hip:[4.600,-49],knee:[4,-73],ankle:[3,-95],toe:[3.500,-104],kind:'up',bend:-1},armL:tripod,order:['armL','armR','legR','legL','trunk','band','head']})]],
'059':['Handstand','Handstand_(119653409).jpeg',[side({hips:[2,-57],mid:[4,-42],neck:[0,-26],tilt:162,nod:196,leg:{knee:[-20,-69],ankle:[-2,-83.500],toe:[7,-88.500]},arm:{wrist:[0,-2],to:[-9,-2],kind:'floor'}}),side({hips:[0,-58],mid:[1.500,-42],neck:[0,-26],tilt:162,nod:196,leg:{ankle:[0,-105],toe:[-1.500,-115.500]},arm:{wrist:[0,-2],to:[-9,-2],kind:'floor'}})]],
'060':['Forearm Stand','Ardha_vrishkasana.jpg',[side({hips:[3,-47],mid:[6,-32],neck:[-1,-17],shoulder:[0,-19],tilt:136,nod:236,leg:{knee:[-19,-58],ankle:[-1,-72.500],toe:[8,-77.500]},arm:{elbow:[0,-3.500],wrist:[-14,-2.500],to:[-23,-2.500],kind:'floor'}}),side({hips:[0,-48],mid:[4,-32],neck:[-1,-17],shoulder:[0,-19],tilt:136,nod:236,leg:{ankle:[-1,-95],toe:[-2.500,-105.500]},arm:{elbow:[0,-3.500],wrist:[-14,-2.500],to:[-23,-2.500],kind:'floor'}})]],
}
const commons=name=>'https://commons.wikimedia.org/wiki/File:'+name
export const more=Object.fromEntries(Object.entries(notes).map(([id,[name,seen,stages,extra={}]])=>[id,{name,seen:seen?[commons(seen)]:[],stages,floor:0,...extra,...fit(stages,extra)}]))
