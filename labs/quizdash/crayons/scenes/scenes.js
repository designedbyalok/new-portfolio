// The larger crayon pictures: what stands behind the bird at Home, and the world it walks through before the Daily Quiz.
// scripts/scenes.ts renders these to public/art/scenes. `w` and `h` are drawing units, `px` the exported width.
// `strip` joins its left edge to its right, for ground that scrolls for ever. `mask` is a shape the page colours itself.
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const st=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`
const f=(d,c,x='')=>`<path d="${d}" fill="${c}" ${x}/>`
const o=(x,y,r,c,k='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${k}/>`
const at=(x,y,s,g,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${g}</g>`
const star=(x,y,r,c)=>f('M'+Array.from({length:10},(_,i)=>{const a=Math.PI*i/5-Math.PI/2,k=i%2?r*.48:r;return (x+k*Math.cos(a)).toFixed(1)+' '+(y+k*Math.sin(a)).toFixed(1)}).join('L')+'z',c,`stroke="${c}" stroke-width="${r*.22}" stroke-linejoin="round"`)
const cloud=(main,shade,lit)=>f('M22 74C2 72 2 44 24 42 22 14 60 4 76 22 92 2 128 10 128 38 152 36 156 72 132 74z',main)+f('M10 62Q40 72 76 64T146 58Q146 73 132 74H22Q12 73 10 62z',shade)+st('M34 40Q36 22 54 20M88 24Q102 14 114 24',lit,5)
const ray=(c,l)=>f('M192 6q8-6 16 0l5 62q-13 9-26 0z',c)+st('M197 16l-3 44',l,4)
const mound=(d,c)=>f(d,c)
const tree=(x,y,s,c,l,t)=>at(x,y,s,st('M0 0V-26',t,6)+o(0,-40,20,c)+o(-13,-30,13,c)+o(13,-30,13,c)+st('M-10-46Q-6-56 4-56',l,4))
const flower=(x,y,p,c)=>at(x,y,1,st('M0 0Q2 14 0 30','#1d8a5b',4)+st('M0 20q9-2 11-9','#1d8a5b',4)+range(5,i=>`<ellipse cx="0" cy="-9" rx="5.500" ry="8" fill="${p}" transform="rotate(${i*72})"/>`)+o(0,0,5,c))
const tuft=(x,y,s=1)=>at(x,y,s,st('M-10 0Q-12-14-18-18M-3 0Q-4-20-7-28M4 0Q6-18 12-24M10 0Q14-10 20-13','#249a69',5))
/** The spectators at a face-off: x, y and size of each head. */
const crowd=[[0,66,34],[78,54,38],[164,70,32],[238,50,40],[322,64,34],[400,56,38],[482,70,32],[560,52,40],[644,66,34],[724,54,36]]
export const scenes={
  // ---- Home: one per suggestion that is not a topic ----
  daily:{w:400,h:400,px:900,draw:()=>range(12,i=>`<g transform="rotate(${i*30} 200 200)">${ray(i%2?'#ffd25a':'#ffda74','#ffe9a8')}</g>`)
    +o(200,200,108,'#ffdf80')+f('M262 112A108 108 0 0 1 250 296 128 128 0 0 0 262 112z','#ffcf52')+st('M118 176Q126 126 172 108','#fff3c6',10)},
  mixed:{w:400,h:400,px:900,draw:()=>f('M232 22L84 226h92l-28 158L332 164h-98l44-130q4-24-46-12z','#9a68f2')+f('M278 34l-44 130h98L148 384l12-68 98-122h-76l66-168q34-10 30 8z','#8450e6')+st('M206 74L122 194','#c3a4ff',11)
    +at(66,96,1,o(0,0,26,'#8b57ea')+st('M-9-8Q-8-18 1-18 11-17 10-8 9 0 1 3V7M1 16v.5','#d8c4ff',7))+star(338,86,26,'#8b57ea')+st('M326 74l6-7','#c3a4ff',5)
    +at(58,292,1,st('M-8 22V-20L24-28V12','#8b57ea',9)+o(-16,22,12,'#8b57ea')+o(16,13,12,'#8b57ea'))+at(346,300,1,o(0,0,29,'#8b57ea')+st('M0-28V28M-28 0H28M-20-20Q-6 0-20 20M20-20Q6 0 20 20','#6d3ad0',4.500))
    +o(120,54,7,'#8b57ea')+o(300,372,8,'#8b57ea')+o(30,190,6,'#8b57ea')+o(376,204,7,'#8b57ea')},
  gift:{w:400,h:400,px:900,draw:()=>range(14,i=>`<g transform="rotate(${i*360/14} 200 200)">${f('M186 90L170-10h60L214 90z',i%2?'#ff7c83':'#ff6f77')}</g>`)+o(200,200,112,'#ff878d')+f('M268 112A112 112 0 0 1 250 300 134 134 0 0 0 268 112z','#fb6e77')+st('M116 172Q126 122 172 104','#ffc0c2',10)
    +[[52,70,20,'#ffd23f'],[96,30,-30,'#fff'],[318,46,40,'#ffd23f'],[362,110,-15,'#fff'],[30,184,60,'#fff'],[372,220,20,'#ffd23f'],[52,300,-40,'#ffd23f'],[346,320,50,'#fff']].map(([x,y,a,c])=>at(x,y,1,f('M-13-6q13-7 26 0v11q-13-7-26 0z',c),a)).join('')+star(70,232,14,'#ffd23f')+star(338,170,13,'#ffd23f')},
  challenges:{w:400,h:400,px:900,draw:()=>st('M8 330C80 352 150 330 134 282S66 270 86 322 210 356 262 226','#7fd0d6',7,'stroke-dasharray="1 19"')
    +f('M44 178L372 44 288 330 196 252z','#46b3bd')+f('M372 44L196 252l-14 86-46-104z','#1b7a88')+f('M372 44L196 252l92 78z','#5cc3cb')+f('M182 338l14-86 38 32z','#14606c')+st('M80 178L300 90','#a9e6ea',8)
    +at(258,18,.62,cloud('#35a5b0','#2b98a3','#7fd0d6'))+at(18,64,.8,cloud('#35a5b0','#2b98a3','#7fd0d6'))},
  // ---- Ground the page colours itself: Home, Profile, the bird editor ----
  'hill-front':{w:800,h:130,px:1400,mask:true,draw:()=>f('M-20 150V74C60 40 150 26 250 30 400 34 470 66 590 58 680 52 760 40 820 62V150z','#000')},
  'hill-back':{w:800,h:176,px:1400,mask:true,draw:()=>f('M-20 200V90C40 50 130 40 210 70 280 98 330 122 420 112 520 100 560 46 660 42 740 40 790 70 820 84V200z','#000')
    +[[96,56,.8],[128,60,.55],[640,46,.75],[690,46,.95],[730,52,.6]].map(([x,y,s])=>at(x,y,s,st('M0 6V-14','#000',6)+o(0,-26,15,'#000')+o(-9,-18,10,'#000')+o(9,-18,10,'#000'))).join('')},
  // ---- Daily Quiz: the walk ----
  'walk-rays':{w:400,h:400,px:1000,draw:()=>range(12,i=>`<g transform="rotate(${i*30} 200 200)">${ray(i%2?'#ffd25a':'#ffda74','#ffe9a8')}</g>`)},
  'walk-sun':{w:220,h:220,px:560,draw:()=>o(110,110,102,'#ffe38f')+f('M170 28A102 102 0 0 1 158 200 122 122 0 0 0 170 28z','#ffd564')+st('M32 88Q40 40 84 24','#fff6d4',9)+o(150,74,8,'#ffd564')+o(134,152,11,'#ffd564')+o(70,138,6,'#ffd564')},
  'walk-cloud-a':{w:160,h:90,px:420,draw:()=>cloud('#fffaf0','#f6ddb8','#fff')},
  'walk-cloud-b':{w:160,h:90,px:420,draw:()=>f('M30 76C6 76 4 52 26 48 26 26 58 20 70 36 86 20 114 30 114 48 140 48 142 76 120 76z','#fffaf0')+f('M14 66Q50 76 84 68T134 64Q132 76 120 76H30Q18 75 14 66z','#f6ddb8')+st('M38 46Q42 34 54 34','#fff',5)},
  'walk-far':{w:800,h:200,px:1600,strip:true,draw:()=>f('M-1 230V122C70 40 160 36 262 106S420 150 505 78 700 40 801 122V230z','#ffa53d')
    +f('M-1 230V168C60 116 150 104 250 150S420 184 520 134 720 110 801 168V230z','#f9942c')+st('M96 74Q140 50 184 62M556 60Q606 38 650 50','#ffc06b',8)
    +[[60,96,.62],[92,80,.8],[214,86,.7],[404,136,.62],[560,62,.8],[596,52,.6],[716,72,.72]].map(([x,y,s])=>tree(x,y,s,'#e8791f','#ffb35c','#b9561a')).join('')
    +at(470,112,1,f('M-22 0V-24H22V0z','#ffd9a0')+f('M-30-22L0-46 30-22z','#c9481f')+f('M-6 0V-13H6V0z','#b9561a')+f('M10-18h7v8h-7z','#fff3cf'))},
  'walk-near':{w:800,h:200,px:1600,strip:true,draw:()=>f('M-1 230V134C60 84 130 76 212 128S362 168 442 118 612 66 692 108 774 134 801 134V230z','#ff7d4d')
    +f('M-1 230V178C60 140 130 130 212 170S362 200 442 166 612 124 692 156 774 178 801 178V230z','#ee6536')+st('M72 104Q110 86 146 96M540 88Q584 74 624 84','#ffa37e',8)
    +[[44,150],[262,166],[330,172],[500,140],[748,150]].map(([x,y],i)=>at(x,y,i%2?.9:1.150,o(-15,0,13,'#d9502a')+o(15,0,13,'#d9502a')+o(0,-9,17,'#d9502a')+st('M-9-14Q-4-21 4-20','#ff9a75',4))).join('')},
  'walk-verge':{w:800,h:160,px:1800,strip:true,draw:()=>f('M-1 200V40'+range(26,i=>`L${16+i*32-16} ${i%2?32:42}`)+'L801 42V200z','#43c78c')
    +range(16,i=>st(`M${20+i*50} ${52+i%3*4}q5-3 10 0`,'#6fdca8',4))
    +[[62,44],[266,42],[492,46],[704,42]].map(([x,y],i)=>tuft(x,y,i%2?1:1.150)).join('')
    +flower(150,27,'#fff6e2','#ffc72e')+flower(352,24,'#ff7fb0','#ffd23f')+flower(388,36,'#ff9cc2','#ffd23f')+flower(592,26,'#fff6e2','#ffc72e')+flower(616,40,'#ffd23f','#e8612c')
    +[[30,104,26],[210,118,17],[330,100,20],[450,120,28],[640,104,18],[745,118,22]].map(([x,y,w])=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="6" fill="#34b57d"/>`).join('')
    +[[112,88],[290,92],[540,90],[690,124]].map(([x,y])=>o(x,y,5,'#eafff4')+o(x+11,y+3,3.500,'#cdf2df')).join('')},
  'walk-block':{w:120,h:124,px:360,draw:()=>f('M22 12Q60 4 98 12 110 14 110 28 116 60 110 94 109 108 96 109 60 116 24 109 11 108 10 94 4 60 10 28 11 14 22 12z','#cbb8ee')+f('M22 7Q60 0 98 7 110 9 110 22 115 54 110 86 109 99 96 100 60 106 24 100 11 99 10 86 5 54 10 22 11 9 22 7z','#fffaf2')+st('M22 30Q23 19 36 18','#fff',5)
    +st('M42 40Q43 24 60 24 78 25 77 41 76 52 62 58V67','#7a3be8',13)+o(62,84,7.500,'#7a3be8')},
  // ---- The face-off before a match. Masks, so each side takes its player's colour ----
  'bout-band':{w:800,h:400,px:1400,mask:true,draw:()=>f('M6 58L200 44 420 31 610 18 794 6V344L620 356 380 372 190 384 6 396z','#000')},
  'bout-rays':{w:600,h:600,px:1100,mask:true,draw:()=>range(16,i=>`<g transform="rotate(${i*22.5} 300 300)">${f(i%2?'M300 262L276-20Q300-30 324-20z':'M300 262L286 40Q300 32 314 40z','#000')}</g>`)},
  'bout-crowd':{w:800,h:130,px:1500,mask:true,strip:true,draw:()=>crowd.map(([x,y,r],i)=>o(x+30,y,r,'#000')+f(`M${x-14} 170Q${x-12} ${y+22} ${x+30} ${y+20}T${x+74} 170z`,'#000')
    +[()=>f(`M${x+18} ${y-r+8}Q${x+8} ${y-r-22} ${x+28} ${y-r-12}Q${x+40} ${y-r-28} ${x+44} ${y-r+8}z`,'#000'),()=>f(`M${x+16} ${y-r+8}Q${x+34} ${y-r-26} ${x+62} ${y-r-10}Q${x+44} ${y-r-4} ${x+44} ${y-r+10}z`,'#000')+st(`M${x-6} ${y+40}Q${x-14} ${y+6} ${x-6} ${y-18}`,'#000',12)+f(`M${x-16} ${y-16}V${y-36}q5-7 9 0v-14q6-7 10 0v34z`,'#000'),()=>st(`M${x+66} ${y+34}Q${x+76} ${y} ${x+68} ${y-30}`,'#000',13)+o(x+67,y-34,11,'#000')+f(`M${x+8} ${y-r+10}L${x+30} ${y-r-24}L${x+52} ${y-r+10}z`,'#000')][i%3]()).join('')},
  // Their eyes and open beaks, laid over the crowd in a lighter shade.
  'bout-faces':{w:800,h:130,px:1500,mask:true,strip:true,draw:()=>crowd.map(([x,y],i)=>st(`M${x+17} ${y-3}q5-8 10 0M${x+36} ${y-3}q5-8 10 0`,'#000',4)+(i%2?f(`M${x+22} ${y+8}h20q-3 14-10 14t-10-14z`,'#000'):st(`M${x+23} ${y+10}q9 8 18 0`,'#000',4))+(i%4===1?st(`M${x+8} ${y+40}q24 10 46 0`,'#000',5):'')).join('')},
  'bout-ropes':{w:400,h:110,px:1000,strip:true,draw:()=>[[14,'#fff7ea','#d9cdb8'],[56,'#ff5148','#b8232f'],[98,'#fff7ea','#d9cdb8']].map(([y,c,d])=>st(`M-20 ${y}H420`,d,13)+st(`M-20 ${y-2}H420`,c,9)+range(20,i=>st(`M${i*20+4} ${y+3}l7-8`,d,2.500))).join('')},
  'bout-flags':{w:400,h:70,px:1000,strip:true,draw:()=>st('M-20 10Q50 26 100 10T200 10 300 10 420 10','#6b4a3a',4)+range(10,i=>{const x=8+i*40,y=[14,17,14,8,9][i%5];return f(`M${x} ${y}h28l-14 34z`,['#ff5148','#ffd23f','#2f9bff','#ff7fb0','#2fc18c'][i%5],`stroke="${['#ff5148','#ffd23f','#2f9bff','#ff7fb0','#2fc18c'][i%5]}" stroke-width="4" stroke-linejoin="round"`)+(i%2?o(x+14,y+12,4,'#fff7ea'):st(`M${x+8} ${y+8}h12`,'#fff7ea',4))})},
  'bout-lamps':{w:400,h:150,px:1000,strip:true,draw:()=>st('M-20 8H420','#6b4a3a',6)+[[60,'#ff5a48','#c4302a'],[194,'#ffc72e','#d98a14'],[328,'#ff5a48','#c4302a']].map(([x,c,d],i)=>at(x,i%2?10:0,1,st('M0 8V30','#6b4a3a',4)+`<ellipse cx="0" cy="66" rx="36" ry="34" fill="${c}"/>`+f('M12 34C44 44 44 90 12 99 28 82 28 50 12 34z',d)+st('M-34 58Q0 68 34 58M-34 76Q0 86 34 76M-26 44Q0 52 26 44M-24 90Q0 98 24 90',d,3)+f('M-16 28h32v8h-32zM-14 96h28v8h-28z','#4a2f25')+st('M0 104V122M-6 104V116M6 104V116','#ffd23f',4)+st('M-22 54Q-20 46-12 42','#fff3cf',6))).join('')},
  'bout-wall':{w:400,h:300,px:1000,mask:true,strip:true,draw:()=>range(2,i=>{const x=i*200;return st(`M${x+4} -20V320M${x+100} -20V320`,'#000',9)+st(`M${x+36} -20V320M${x+68} -20V320M${x+132} -20V320M${x+164} -20V320`,'#000',3.500)})+st('M-20 60H420M-20 124H420M-20 188H420M-20 252H420','#000',3.500)},
  'bout-mat':{w:400,h:90,px:1000,strip:true,draw:()=>f('M-20 6H420V110H-20z','#d7b765')+range(26,i=>st(`M${i*16-4} 24V100`,'#c19d4b',2.500))+f('M-20 0H420V20H-20z','#2d6a55')+st('M-20 4H420','#4b9a7d',4)+range(10,i=>f(`M${i*40+8} 12l8-5 8 5-8 5z`,'#ffd98a'))+st('M200 22V110','#2d6a55',11)},
  'bout-burst':{w:200,h:200,px:460,draw:()=>{const spikes=(r,k,c,dy=0)=>f('M'+Array.from({length:28},(_,i)=>{const a=Math.PI*i/14-Math.PI/2,q=i%2?r*k:r*(i%4?.93:1);return (100+q*Math.cos(a)).toFixed(1)+' '+(98+dy+q*Math.sin(a)).toFixed(1)}).join('L')+'z',c,`stroke="${c}" stroke-width="5" stroke-linejoin="round"`)
    return spikes(90,.78,'#3f1796',6)+spikes(90,.78,'#ffd23f')+spikes(76,.79,'#7a3be8')+st('M54 78Q62 56 84 48','#a87bff',6)}},
  'bout-hit':{w:240,h:200,px:560,draw:()=>[[60,128,26],[96,150,30],[146,150,28],[184,130,24]].map(([x,y,r])=>o(x,y,r,'#fff7ea')+st(`M${x-r*.5} ${y-r*.3}q${r*.3} ${-r*.4} ${r*.7} ${-r*.4}`,'#e6d8be',4)).join('')
    +star(120,66,34,'#ffd23f')+star(54,62,20,'#ff8f1f')+star(192,58,22,'#ff5d8f')+[[90,20],[160,16],[24,100],[220,98]].map(([x,y])=>o(x,y,6,'#ffd23f')).join('')}
}
