// The world the app opens on, and Dash's house, where you sign in. Only the iPhone app has them: scripts/scenes.ts renders them into its Resources/Art.
// Splash pieces share a stage 600 wide; a phone shows its middle 402. The app stacks them and gives each its own movement.
import {posing} from '../../web/bird-art.js'
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const st=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`
const f=(d,c,x='')=>`<path d="${d}" fill="${c}" ${x}/>`
const o=(x,y,r,c,k='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${k}/>`
const e=(x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`
const at=(x,y,s,g,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${g}</g>`
const star=(x,y,r,c)=>f('M'+Array.from({length:10},(_,i)=>{const a=Math.PI*i/5-Math.PI/2,k=i%2?r*.48:r;return (x+k*Math.cos(a)).toFixed(1)+' '+(y+k*Math.sin(a)).toFixed(1)}).join('L')+'z',c,`stroke="${c}" stroke-width="${r*.22}" stroke-linejoin="round"`)
const p=(r,a)=>[(560+r*Math.cos(a)).toFixed(1),(560+r*Math.sin(a)).toFixed(1)].join(' ')
/** Crayon strokes that follow a ring round. */
const rub=(r0,r1,c,n,w)=>range(n,i=>{const r=r0+(r1-r0)*((i*0.381+.13)%1),a=i*2.4,l=.16+((i*.27)%1)*.3;return st(`M${p(r,a)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${p(r,a+l)}`,c,w)})
const tree=(x,y,s,c,l,t)=>at(x,y,s,st('M0 2V-30',t,7)+o(0,-48,24,c)+o(-16,-36,16,c)+o(16,-36,16,c)+st('M-12-54Q-8-67 5-67',l,5)+o(9,-42,3,l)+o(-3,-34,3,l))
const pine=(x,y,s,c,l)=>at(x,y,s,st('M0 2V-14','#7a3b1c',7)+f('M0-86L24-46H12L32-10H-32L-12-46H-24z',c,`stroke="${c}" stroke-width="5" stroke-linejoin="round"`)+st('M-6-60L-13-49M-10-34L-20-18',l,4))
const flower=(x,y,s,q,c)=>at(x,y,s,st('M0 0Q3 18 0 42','#0b5a3a',5)+f('M0 30q14-3 17-15-15 1-17 15z','#2fae6b')+range(6,i=>`<ellipse cx="0" cy="-12" rx="7" ry="11" fill="${q}" transform="rotate(${i*60})"/>`)+o(0,0,7,c)+o(-2,-2,2,'#fff'))
const tuft=(x,y,s,c)=>at(x,y,s,st('M-12 0Q-14-16-22-22M-4 0Q-5-24-9-34M5 0Q7-22 14-30M12 0Q17-12 25-16',c,6))
const mushroom=(x,y,s)=>at(x,y,s,f('M-8 0Q-10-20-6-26H6Q10-20 8 0z','#fff3dc')+f('M-26-22Q-24-50 0-50T26-22Q0-14-26-22z','#e8402f')+o(-10,-34,5,'#fff')+o(6,-40,4,'#fff')+o(14,-28,4,'#fff')+st('M-19-30Q-16-41-7-44','#ff8a72',4))
const cloud=(main,shade,lit)=>f('M22 74C2 72 2 44 24 42 22 14 60 4 76 22 92 2 128 10 128 38 152 36 156 72 132 74z',main)+f('M10 62Q40 72 76 64T146 58Q146 73 132 74H22Q12 73 10 62z',shade)+st('M34 40Q36 22 54 20M88 24Q102 14 114 24',lit,5)

/** Dash with other eyebrows, and anything drawn over the top. */
const BROWS='M46 72C54 63 68 62 80 69M154 72C146 63 132 62 120 69'
const dash=(brows,over='')=>{ const d=posing(0); if(!d.includes(BROWS))throw new Error('Dash has new eyebrows: update start.js'); return `<clipPath id="ask"><path d="M-20-40H220V150C220 186 176 200 100 200S-20 186-20 150z"/></clipPath><g clip-path="url(#ask)">${d.replace(BROWS,brows)}${over}</g>` }

export const start={
  // Dash asks: are you sure? Sad to see you go, thinking about it, or taken by surprise.
  'ask-sad':{w:212,h:212,px:560,draw:()=>`<g transform="translate(6 8)">${dash('M38 76C48 74 64 64 78 54M162 76C152 74 136 64 122 54',f('M36 92Q50 68 98 74L98 88Q66 86 36 112zM164 92Q150 68 106 74L106 88Q136 86 164 112z','#ff6f16')+f('M50 128Q38 148 50 154 62 148 50 128z','#5cc8ff')+st('M46 143v4','#fff',3))}</g>`},
  'ask-think':{w:212,h:212,px:560,draw:()=>`<g transform="translate(6 8)">${dash('M44 74C54 70 68 70 80 76M156 58C148 46 132 46 120 56')}</g>`},
  'ask-wow':{w:212,h:212,px:560,draw:()=>`<g transform="translate(6 8)">${dash('M46 60C54 50 68 50 80 58M154 60C146 50 132 50 120 58')}</g>`},
  // Rings of sunrise around Dash. Round, so it can burst open and quiver without showing an edge.
  'start-sky':{w:1120,h:1120,px:1680,draw:()=>o(560,560,552,'#5b2fd6')+rub(478,540,'#7044e8',44,9)+rub(480,540,'#4a22bd',30,8)
    +o(560,560,468,'#a63bd8')+rub(396,456,'#bd58ea',40,9)+rub(396,456,'#8f2cc2',24,7)
    +o(560,560,384,'#f0489a')+rub(312,374,'#ff6db3',38,9)+rub(312,374,'#d93586',22,7)
    +o(560,560,300,'#ff6b45')+rub(236,290,'#ff8b68',32,9)+rub(236,290,'#ee5530',18,7)
    +o(560,560,226,'#ff9a2b')+rub(168,216,'#ffb45a',26,8)+rub(170,214,'#f58614',14,6)
    +o(560,560,158,'#ffc93a')+rub(106,150,'#ffdb70',18,8)+o(560,560,98,'#ffe894')+rub(40,88,'#fff3c0',12,7)},
  'start-far':{w:600,h:300,px:1500,draw:()=>f('M-10 320V150C40 96 120 84 190 116S300 190 360 164 470 84 540 92 600 116 612 130V320z','#2b3fb0')+range(16,i=>st(`M${20+i*38} ${184+i%4*13}q14-7 28-2`,i%2?'#3d54cf':'#22338f',6))
    // The wheel's legs.
    +st('M152 52L122 128M152 52L182 128','#f7e3ff',7)+st('M132 104H172','#f7e3ff',5)
    // A big top.
    +at(452,102,1,f('M-52 0V-34Q0-20 52-34V0z','#fff1d6')+range(4,i=>f(`M${-39+i*26-6.5} ${-31+(i==1||i==2?4:0)}h13V2h-13z`,'#ff5a5a'))+f('M-62-32Q-24-48 0-88 24-48 62-32 50-18 41-31 31-16 20-29 10-14 0-28-10-14-20-29-31-16-41-31-50-18-62-32z','#ff5a5a')+f('M0-88Q-10-52-20-29-10-14 0-28 10-14 20-29 10-52 0-88z','#fff1d6')+f('M-9 2V-14q9-12 18 0V2z','#7a2238')+st('M0-88V-108','#fff1d6',4)+f('M2-108q12 0 22 7-10 7-22 7z','#ffd23f'))},
  'start-wheel':{w:150,h:150,px:520,draw:()=>st('M75 75m-54 0a54 54 0 1 0 108 0 54 54 0 1 0-108 0','#ffd23f',6)+st('M75 75m-36 0a36 36 0 1 0 72 0 36 36 0 1 0-72 0','#ff8ac0',4)
    +range(8,i=>`<g transform="rotate(${i*45} 75 75)">${st('M75 75V22','#fff1ff',3.5)}</g>`)
    +range(8,i=>`<g transform="rotate(${i*45} 75 75)">${o(75,20,12,['#ff5a5a','#36d0b8','#ffffff','#ff9a2b'][i%4])}${st('M66 20h18',['#b92f3d','#178f80','#c9b8ee','#c9600f'][i%4],4)}${o(71,14,2.4,'#fff')}</g>`)+o(75,75,11,'#ff5a5a')+o(72,72,4,'#ffd0c4')},
  'start-mid':{w:600,h:300,px:1500,draw:()=>f('M-10 320V92C60 40 130 50 200 96S330 170 400 118 520 44 612 80V320z','#12948c')+range(20,i=>st(`M${14+i*31} ${142+i%5*13}q12-8 25-3`,i%2?'#23b3a6':'#0c7a78',6))
    +pine(112,82,.7,'#0b6a6c','#23b3a6')+pine(140,72,.56,'#0e7674','#2fc4b4')+tree(178,96,.62,'#ffb52e','#ffdc7a','#7a3b1c')
    +tree(424,112,.6,'#ff6f91','#ffb0c4','#7a3b1c')+pine(500,76,.62,'#0b6a6c','#23b3a6')
    // Stumps, with a bat leaning on them.
    +at(462,94,.8,st('M-15 0V-46M0 0V-46M15 0V-46','#ffe2ac',6)+st('M-16-49H-2M2-49H16','#ff5a5a',5)+at(29,2,1,f('M-7 0Q-9-32-6-38H6Q9-32 7 0 0 4-7 0z','#ffd08a')+st('M0-38V-58','#2a2f9e',6)+st('M-6-24H6','#ff5a5a',4),-20))},
  // The hill Dash comes out of, and the ground the name stands on.
  'start-near':{w:600,h:640,px:1300,draw:()=>f('M-10 660V96C70 74 120 66 180 40 230 14 270 8 300 8S370 14 420 40C480 66 530 74 610 96V660z','#0c6b45')
    +f('M-10 660V176C120 150 190 196 300 186S480 142 610 178V660z','#0a5c3c')+st('M206 38Q250 20 296 20','#2f9d68',8)
    +range(46,i=>st(`M${8+(i*137)%590} ${128+Math.floor(i*11.3)}q16-9 34-3`,i%3?'#127c51':'#08492f',7))
    +tuft(204,40,.7,'#2f9d68')+tuft(396,40,.7,'#2f9d68')+tuft(118,84,1,'#2f9d68')+tuft(484,84,1,'#2f9d68')},
  // Closest to you, at the two bottom corners.
  'start-left':{w:170,h:220,px:560,draw:()=>flower(48,64,1.25,'#ff7fb8','#ffd23f')+flower(96,104,1,'#fff6e6','#ff9a2b')+flower(18,120,1.1,'#ffb52e','#e8402f')+mushroom(128,176,.95)+tuft(64,172,1.2,'#1f9a62')+tuft(20,186,1.1,'#2fae6b')+tuft(104,190,1,'#2fae6b')+f('M-10 230V178Q60 158 160 198V230z','#074229')},
  'start-right':{w:170,h:220,px:560,draw:()=>flower(118,56,1.3,'#ffd23f','#e8402f')+flower(72,98,1,'#b98bff','#ffd23f')+flower(150,118,1.05,'#ff7a5c','#fff1d6')+mushroom(36,184,.75)+tuft(104,172,1.2,'#1f9a62')+tuft(150,184,1.1,'#2fae6b')+tuft(62,192,1,'#2fae6b')+f('M180 230V176Q100 158 10 200V230z','#074229')},
  'start-balloon':{w:130,h:190,px:460,draw:()=>st('M44 118L54 152M86 118L76 152','#fff1d6',3)+f('M65 6C24 6 6 38 10 66 14 96 44 112 48 124H82C86 112 116 96 120 66 124 38 106 6 65 6z','#ffffff')
    +f('M65 6C42 10 30 40 33 68 36 96 50 112 54 124H48C44 112 14 96 10 66 6 38 24 6 65 6z','#26c6b4')+f('M65 6C88 10 100 40 97 68 94 96 80 112 76 124H82C86 112 116 96 120 66 124 38 106 6 65 6z','#26c6b4')+f('M65 6C54 20 50 44 51 68 52 96 58 112 60 124H70C72 112 78 96 79 68 80 44 76 20 65 6z','#ff5a5a')
    +st('M12 66Q24 76 34 68T51 70 79 70 97 68 118 66','#ffd23f',7)+st('M22 48Q26 28 42 20','#a8f3e8',6)+f('M48 150H82L78 178Q65 184 52 178z','#b8672b')+st('M50 160H80M53 170H77','#8a4a1c',3)+st('M47 151H83','#ffd08a',6)},
  'start-rocket':{w:90,h:190,px:360,draw:()=>f('M30 112Q24 150 45 184 66 150 60 112z','#ffb52e')+f('M37 112Q34 138 45 160 56 138 53 112z','#fff1a8')
    +f('M22 76Q4 92 8 120L28 106zM68 76Q86 92 82 120L62 106z','#ff5a5a')+f('M45 4Q74 34 68 84L62 112H28L22 84Q16 34 45 4z','#fff8ee')+f('M45 4Q58 18 64 38H26Q32 18 45 4z','#ff5a5a')+f('M58 34Q66 60 60 112H62L68 84Q71 56 64 38z','#d9ccee')
    +o(45,62,12,'#2b3fb0')+o(45,62,8,'#5cc8ff')+st('M40 60Q41 56 45 55','#fff',3)+st('M28 100H62','#ffd23f',6)+st('M34 28Q38 18 43 14','#ffb0a0',4)},
  'start-puff':{w:60,h:60,px:160,draw:()=>o(30,32,20,'#fff4e6')+o(18,36,13,'#fff4e6')+o(43,36,13,'#fff4e6')+st('M20 28Q22 19 31 18','#fff',4)},
  'start-star':{w:60,h:60,px:160,draw:()=>star(30,31,20,'#ffe27a')+st('M22 27L27 20','#fffbe0',4)},
  'start-cloud':{w:160,h:90,px:420,draw:()=>cloud('#ffd9ec','#f7a9d2','#fff')},
  // Dash's arm, up in the air: sleeve, then feathers. Turned over for the other side.
  'start-wing':{w:140,h:170,px:420,draw:()=>[[-52,58],[-32,70],[-10,76],[12,74],[34,62]].map(([a,l],i)=>`<g transform="rotate(${a} 66 96)">${f(`M54 96Q50 ${96-l*.7} 66 ${96-l} 82 ${96-l*.7} 78 96z`,i%2?'#f25a0c':'#ff6f16')}${st(`M66 ${90-l*.2}V${96-l*.72}`,'#ff9a55',3)}</g>`).join('')+o(66,100,20,'#ff6f16')
    +f('M40 104Q66 92 92 106L104 180H34z','#73c21d')+f('M80 101L92 106 104 180H86z','#5da312')+f('M36 102Q66 88 96 104L94 120Q66 106 38 118z','#8fd93a')},

  // ---- Dash's house, at night with the lights on ----
  // The house stands in the middle 440 of this; the rest is for wider screens and for when the picture is made smaller.
  'home-back':{w:760,h:460,px:1900,draw:()=>f('M-20-20H780V480H-20z','#3b2ab8')+f('M-20-20H780V96Q620 150 470 106T180 112-20 100z','#2f1f9e')+range(44,i=>st(`M${(i*97)%740} ${20+(i*53)%250}q16-8 34-3`,i%2?'#4b39cf':'#33239f',6))
    +o(552,70,34,'#ffe894')+o(539,61,30,'#2f1f9e')+[[214,52,9],[262,104,6],[196,150,6],[330,20,6],[590,150,8],[488,34,6],[70,70,9],[120,130,6],[690,60,8],[650,140,6],[30,170,6]].map(([x,y,r],i)=>star(x,y,r,i%3?'#ffe27a':'#fff')).join('')
    +f('M-20 480V286Q60 250 160 278 240 250 330 286T500 280 620 262 780 286V480z','#1d6f6b')+[[60,280,.9],[120,276,.7],[190,298,.95],[232,292,.7],[572,294,.95],[620,284,.75],[700,284,.95]].map(([x,y,k],i)=>pine(x,y,k,i%2?'#165d5a':'#12514f','#2b8f89')).join('')
    +f('M-20 480V322Q120 290 260 318T500 312 780 316V480z','#17925a')+range(40,i=>st(`M${10+(i*83)%750} ${344+(i*29)%104}q12-7 25-2`,i%2?'#24ad6e':'#0f7a49',6))
    // Lights strung from the roof to the trees.
    +st('M236 134Q210 176 176 178M524 134Q552 180 590 182','#1c1261',3)+[[224,152],[206,168],[186,177],[538,154],[556,171],[578,181]].map(([x,y],i)=>o(x,y+6,7,['#ffd23f','#ff7fb8','#5ce0c8'][i%3])+o(x-2,y+4,2,'#fff')).join('')
    +`<g transform="translate(160 10)">`
    // Chimney, walls, planks, roof.
    +f('M284 40h34v66h-34z','#c93f3f')+st('M282 40h38','#fff1d6',8)+st('M288 62h12M304 78h12M288 92h12','#99292f',4)
    +f('M108 128H332L324 352H116z','#ffc23a')+f('M220 40L318 130H122z','#ffc23a')+f('M296 128H332L324 352H290z','#eda11d')+range(5,i=>st(`M${113+i*1.4} ${166+i*38}H${327-i*1.4}`,'#e3981a',4))+range(9,i=>st(`M${134+(i*83)%170} ${150+(i*47)%190}h16`,'#ffd976',5))
    +f('M220-2L382 132Q376 156 354 150L220 44 86 150Q64 156 58 132z','#ff5a5a',`stroke="#ff5a5a" stroke-width="10" stroke-linejoin="round"`)+f('M220 44L354 150Q376 156 382 132L340 97 220 24z','#de3f4a')+range(6,i=>st(`M${206-i*24} ${24+i*20}q-4 13 7 17`,'#ff9088',5))+range(6,i=>st(`M${234+i*24} ${24+i*20}q4 13-7 17`,'#b92f3d',5))
    // The round window Dash leans out of.
    +o(220,208,86,'#fff1d6')+st('M160 152Q180 134 206 129','#fff',7)+o(220,208,73,'#5a1f6e')+f('M147 208A73 73 0 0 1 293 208Q220 176 147 208z','#74308a')
    +st('M150 204Q160 150 206 140 186 176 158 222z','#ff8ac0',5)+f('M150 212Q156 150 208 137 190 180 156 232z','#ff8ac0')+f('M290 212Q284 150 232 137 250 180 284 232z','#ff8ac0')+st('M168 184Q178 160 194 150M272 184Q262 160 246 150','#ffc0dd',4)+'</g>'},
  // In front of Dash: the flower box hides where they end.
  'home-box':{w:220,h:110,px:700,draw:()=>[[24,30,'#ff7fb8','#ffd23f'],[56,26,'#fff6e6','#ff9a2b'],[92,38,'#ffd23f','#e8402f'],[130,38,'#b98bff','#ffd23f'],[170,30,'#ff7a5c','#fff1d6'],[200,24,'#fff6e6','#ff9a2b']].map(([x,y,q,c])=>flower(x,y,.72,q,c)).join('')+range(9,i=>e(16+i*24,50+i%2*4,15,11,i%2?'#1f9a62':'#2fae6b'))
    +f('M4 54H216L206 98Q110 106 14 98z','#b8562b')+f('M4 54H216L214 66H6z','#d97a40')+range(5,i=>st(`M${34+i*38} 74q6 12 0 20`,'#94401c',4))+st('M16 60H90','#f3a56c',4)},
  'home-post':{w:120,h:170,px:420,draw:()=>st('M58 90V168','#8a4a1c',12)+st('M55 96V160','#b8672b',4)+f('M14 90V46Q14 22 40 22H86Q108 22 108 46V90z','#2f8df0')+f('M14 90V46Q14 22 38 22T62 46V90z','#1c63bd')+f('M22 84V48Q22 31 38 31T54 48V84z','#123f80')+st('M74 32Q94 30 99 46','#9dd0ff',5)+st('M14 90H108','#174f98',7)},
  'home-flag':{w:50,h:60,px:180,draw:()=>st('M12 54V12','#ffe2ac',6)+f('M12 8H42V28H12z','#ff5a5a','stroke="#ff5a5a" stroke-width="5" stroke-linejoin="round"')},
  'home-letter':{w:120,h:92,px:420,draw:()=>f('M12 10H108Q114 10 114 18V76Q114 84 106 84H14Q6 84 6 76V18Q6 10 12 10z','#fff8ea')+f('M6 70L46 42 60 52 74 42 114 70V76Q114 84 106 84H14Q6 84 6 76z','#ffe2b8')+st('M10 16L60 54 110 16','#e8a24a',6)+o(60,54,12,'#ff5a5a')+st('M55 54l4 4 7-8','#fff',4)},
  'home-key':{w:120,h:120,px:420,draw:()=>at(60,60,1,st('M4-4L38 34M24 20L34 10M34 30L44 20','#f5a81c',11)+o(-12,-20,25,'#ffc93a')+o(-12,-20,10,'#17925a')+st('M-28-26Q-26-38-14-39','#fff0b8',5))},
  'home-puff':{w:60,h:60,px:160,draw:()=>o(30,32,18,'#8d7cf0')+o(18,36,12,'#8d7cf0')+o(42,36,12,'#8d7cf0')+st('M22 27Q24 20 31 19','#b3a6ff',4)},
}
