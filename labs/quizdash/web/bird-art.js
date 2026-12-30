// The bird that stands for a player, drawn flat to match the topic pictures. It reads the same avatar number everywhere (see public/looks.js).
import {dyes,looks,unpack} from '../public/looks.js'

const f=(d,c)=>`<path d="${d}" fill="${c}"/>`
const s=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const o=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const e=(x,y,a,b,c,t=0)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"${t?` transform="rotate(${t} ${x} ${y})"`:''}/>`
const r=(x,y,w,h,q,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${c}"/>`
const ring=(n,x,y,g)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${i*360/n} ${x} ${y})">${g}</g>`).join('')
const star=(x,y,k,c)=>f(`M${x} ${y-k}l${k*.28} ${k*.72}l${k*.72} ${k*.28}l${-k*.72} ${k*.28}l${-k*.28} ${k*.72}l${-k*.28} ${-k*.72}l${-k*.72} ${-k*.28}l${k*.72} ${-k*.28}z`,c)
const ink='#15141a'

// name, feathers, hoodie, what stands behind. Neighbours contrast: two players who look the same are told apart by swapping a pair.
export const birds=[
  ['Sky','#2ea7f2','#b5e61d','#ffd23f'],['Coral','#ff6a55','#1f3b73','#ffd9c9'],
  ['Mint','#1fbf90','#ff8f1f','#d2fbe9'],['Grape','#8a55f0','#ffd23f','#e2d5ff'],
  ['Sunny','#ffc21a','#e8432f','#fff0b0'],['Berry','#ec4b93','#0f8f9c','#ffd3e4'],
  ['Ocean','#2353d8','#ff7a59','#c9dcff'],['Tangerine','#ff8c1a','#7a3be8','#ffe3bf'],
  ['Forest','#2f8f4a','#ffd23f','#d9f3c0'],['Lilac','#bd93fb','#33107a','#f0e6ff'],
  ['Night','#3f3f5c','#ff5d8f','#d3d3e8'],['Snow','#f3f5fa','#e8432f','#8fd0ff']]
/** Dash comes in the same colours, but his own orange is first and Zip's blue takes Tangerine's place. */
const dashes=birds.map((b,i)=>i===0?['Flame','#ff6d12','#73c21e','#ffdc7a']:i===7?birds[0]:b)
/** The colours of a character: name, fur, hoodie and what is behind. */
export const palette=kind=>kind?birds:dashes
const crests=[
  c=>f('M98 48C76 36 72 16 82 4C94 12 102 26 104 46z',c)+f('M98 46C92 22 100 2 114-8C124 8 120 30 108 48z',c)+f('M102 48C108 30 122 18 140 18C140 34 128 48 108 54z',c),
  c=>f('M84 50C64 10 104-14 138 4C120 6 114 14 116 26C124 20 134 22 140 30C128 32 122 42 116 52z',c)]
const heads={
  'straw-hat':()=>f('M58 52C58 14 74 2 100 2S142 14 142 52z','#ffd97a')+f('M57 38C80 48 120 48 143 38V54C120 62 80 62 57 54z','#e8432f')+e(100,56,78,13,'#ffc83d')
    +s('M68 24C88 31 112 31 132 24M72 13C90 19 110 19 128 13','#e3b04c',3.5)+s('M34 57C62 66 138 66 166 57','#d68f12',3.5)+s('M66 52C84 56 116 56 134 52','#e39a10',3)+ring(6,128,45,e(128,37,4.5,6.5,'#fff'))+o(128,45,4.5,'#ffb400'),
  bow:()=>`<g transform="rotate(16 140 48)">${f('M140 48L112 28C104 24 100 32 100 48S104 72 112 68zM140 48L168 28C176 24 180 32 180 48S176 72 168 68z','#ff5d8f')}${s('M126 42L112 36M126 54L112 60M154 42L168 36M154 54L168 60','#d43372',4.5)+s('M106 32C104 36 103 41 103 46','#ffc2d6',5)+s('M160 40L169 34','#ffc2d6',5)}${r(130,38,20,20,8,'#c92762')+s('M136 43V51','#ff8fb3',4)}</g>`,
  'cricket-cap':()=>f('M46 64C44 24 70 6 102 6S156 26 154 64C122 52 78 52 46 64z','#1d4fd8')+f('M40 66C70 48 126 46 176 62C186 68 180 78 168 76C130 66 80 66 44 74z','#12348f')+o(101,7,6,'#ffd23f')+star(100,34,13,'#ffd23f')
    +s('M98 11C84 20 74 34 70 52M104 11C118 20 128 34 131 51','#12348f',3.5)+s('M57 38C60 29 66 22 74 17','#86a5ff',5.5)+s('M52 69C86 55 134 54 168 67','#6f8fe8',3),
  headphones:()=>s('M34 104C26 14 174 14 166 104','#23232e',13)+r(18,84,28,52,13,'#ff5d49')+r(154,84,28,52,13,'#ff5d49')
    +s('M62 39C84 26 116 26 138 39','#5d5d78',6)+r(36,92,11,36,5,'#b3261a')+r(153,92,11,36,5,'#b3261a')+s('M25 94V108M175 94V108','#ffb3a6',5)+o(40,79,4,'#ffd23f')+o(160,79,4,'#ffd23f'),
  hibiscus:()=>f('M136 62C118 58 106 70 104 88C122 92 138 84 142 70z','#1f9a5a')+s('M112 82C120 76 128 71 134 68','#0e6b3b',3)+ring(5,144,50,e(144,30,14,20,'#ff3d6e'))+o(144,50,9,'#a80f3c')+s('M146 48L162 34','#ffd23f',5)
    +ring(5,144,50,s('M144 40V25M144 33L139 27M144 33L149 27','#b8184a',2.6))+o(144,50,7,'#7d0a2b')+s('M146 48L162 34','#ffd23f',5)+o(165,35,3.5,'#fff0a8')+o(163,29,3.5,'#fff0a8')+o(158,30,3.5,'#fff0a8'),
  helmet:()=>f('M30 92C28 34 58 10 100 10S172 34 170 92L152 78C130 62 70 62 48 78z','#5b4be8')+f('M88 11h24l4 52c-10-2-22-2-32 0z','#ffd23f')+s('M42 70C74 52 126 52 158 70','#33248f',7)
    +s('M66 26C60 33 57 40 56 47M134 26C140 33 143 40 144 47','#33248f',6)+s('M40 58C44 45 50 37 57 31','#b0a6ff',6)+s('M100 18V40','#e09a00',3.5)+o(44,80,5,'#ffd23f')+o(156,80,5,'#ffd23f'),
  'top-hat':()=>f('M62 50L56-14C80-22 120-22 144-14L138 50z','#23232e')+f('M60 28C84 36 116 36 140 28L138 50H62z','#e8432f')+e(100,52,66,11,'#15141a')
    +e(100,-15,43,5.5,'#4b4b60')+s('M69 0L72 22','#67677f',6)+r(88,28,24,19,4,'#ffd23f')+r(94,34,12,7,2,'#a8281a')+s('M42 53C68 62 132 62 158 53','#4b4b60',3.5),
  'graduation-cap':()=>f('M58 34h84v28c-24-12-60-12-84 0z','#15141a')+f('M100-8L186 24L100 54L14 24z','#2b2b3a')+s('M100 24L160 34V66','#ffd23f',5)+r(153,62,14,20,5,'#ffd23f')
    +s('M26 26L100 50L174 26','#5a5a78',3.5)+s('M62 10L92 0','#77779a',5)+o(100,24,6,'#ffd23f')+s('M157 71V80M163 71V80','#c98a00',2.5)+r(154,60,12,6,3,'#e8432f')+s('M66 50V56','#4b4b60',4),
  crown:()=>f('M52 58L42 6L74 28L100-8L126 28L158 6L148 58C120 48 80 48 52 58z','#ffc21a')+o(100,29,7,'#e8432f')+o(70,36,5,'#1f6bff')+o(130,36,5,'#1f6bff')+o(42,5,6,'#ffe58a')+o(100,-9,6,'#ffe58a')+o(158,5,6,'#ffe58a')
    +f('M50 47C80 37 120 37 150 47L148 58C120 48 80 48 52 58z','#e08e00')+s('M51 22L56 38','#fff3b8',5)+s('M74 33L98 1M126 33L102 1','#ffe27a',3.5)+o(98,26,2.5,'#fff')+o(68,34,2,'#fff')+o(128,34,2,'#fff')+[66,83,100,117,134].map((x,i)=>o(x,[49,46,45,46,49][i],3,'#ffe58a')).join('')}
Object.assign(heads,{
  'party-hat':()=>f('M100-20L142 54C114 44 86 44 58 54z','#7a3be8')+f('M88 2L112 1L120 16L78 24zM70 34L125 26L134 42L62 48z','#ffd23f')+f('M58 54C86 44 114 44 142 54L140 62C114 54 86 54 60 62z','#ff5d8f')+ring(8,100,-16,s('M100-16V-27','#ff5d8f',7))
    +o(98,-4,3.5,'#fff')+o(106,22,4,'#fff')+o(80,34,4,'#fff')+o(126,46,4,'#fff')+s('M80 30L88 12','#ffffff70',4.5)+s('M66 56C88 49 112 49 134 56','#ffc2d6',3.5),
  beanie:()=>f('M42 62C42 20 66 4 100 4S158 20 158 62z','#1fbf90')+s('M72 18C64 30 62 42 62 56M100 10V54M128 18C136 30 138 42 138 56','#148a67',6)+r(34,48,132,24,12,'#f3f5fa')+o(100,0,15,'#f3f5fa')
    +s('M52 38C56 26 63 18 72 13','#7fe6c6',6)+s('M48 54V67M63 54V67M78 54V67M93 54V67M108 54V67M123 54V67M138 54V67M152 54V67','#c3c9dc',4.5)+s('M91-4C93-8 97-10 101-10M108 5C111 3 112 0 112-3','#c3c9dc',4),
  'chef-hat':()=>o(66,14,26,'#fff')+o(134,14,26,'#fff')+o(100,2,32,'#fff')+f('M58 18h84l-4 40C114 50 86 50 62 58z','#fff')+f('M62 42C86 34 114 34 138 42L137 60C114 52 86 52 63 60z','#d9dce8')
    +s('M76 40C78 32 78 26 76 20M100 36V16M124 40C122 32 122 26 124 20','#ccd1e2',4.5)+s('M50 28C44 24 42 16 45 8M150 28C156 24 158 16 155 8M84-14C90-20 98-22 106-21','#ccd1e2',4.5)+s('M68 53C88 47 112 47 132 53','#b3bad0',3.5),
  propeller:()=>f('M46 62C46 26 68 10 100 10S154 26 154 62C120 50 80 50 46 62z','#e8432f')+f('M80 54C78 32 86 16 100 10C114 16 122 32 120 54C106 51 94 51 80 54z','#ffd23f')+s('M100 10V-6','#23232e',6)+e(76,-8,26,8,'#1d4fd8',8)+e(124,-8,26,8,'#1fbf90',-8)+o(100,-8,6,'#23232e')
    +s('M56 44C58 34 64 26 72 20','#ff9d8a',5.5)+s('M96 18C89 26 87 38 88 48M104 18C111 26 113 38 112 48','#e09a00',3)+s('M60-12L78-10M124-10L140-12','#ffffff80',4)+o(98,-10,2,'#fff')+s('M52 60C82 49 118 49 148 60','#a8281a',4)})
const lens=(c,w=9)=>`<rect x="40" y="70" width="55" height="52" rx="19" fill="none" stroke="${c}" stroke-width="${w}"/><rect x="105" y="70" width="55" height="52" rx="19" fill="none" stroke="${c}" stroke-width="${w}"/>`+s('M95 90h10',c,w)+s('M38 88L30 84M162 88L170 84',c,w)
const eyes={
  plain:()=>lens(ink),
  glasses:empty=>[68,132].map(x=>`<circle cx="${x}" cy="96" r="29" fill="none" stroke="${ink}" stroke-width="8"/>`).join('')+s('M97 92h6',ink,8)+s('M38 90L30 86M162 90L170 86',ink,8)
    +[68,132].map(x=>(empty?o(x,96,26,'#bfe6ff50'):'')+s(`M${x-14} 88L${x-6} 80`,'#ffffffc0',5)).join('')+o(41,91,3.5,'#ffd23f')+o(159,91,3.5,'#ffd23f'),
  sunglasses:()=>f('M32 74H168V84C168 112 158 126 134 126C114 126 108 108 104 92H96C92 108 86 126 66 126C42 126 32 112 32 84z',ink)+s('M52 88L64 86M124 88L136 86','#ffffff90',7)
    +s('M44 102C48 112 56 116 66 116M156 102C152 112 144 116 134 116','#5a5a80',5)+s('M66 97L76 94M138 97L148 94','#ffffff50',5)+o(38,80,3.5,'#ffd23f')+o(162,80,3.5,'#ffd23f'),
  goggles:empty=>s('M34 96H22M166 96H178','#174a6c',16)+r(34,64,132,66,30,'#ffb400')+r(44,74,112,46,21,'#c4fff3')+s('M52 71C72 68 128 68 148 71','#ffe08a',4)+s('M58 88L70 80M66 96L78 86','#ffffff',6)+o(42,97,3.5,'#a85f00')+o(158,97,3.5,'#a85f00')+s('M27 91V101M173 91V101','#5cb8e0',3.5)+(empty?'':[70,130].map(x=>o(x,98,13,ink)+o(x+4,93,4,'#fff')).join('')),
  'dive-mask':empty=>s('M30 92H18M170 92H182',ink,14)+f('M34 78C34 66 44 60 56 60H144C156 60 166 66 166 78V104C166 124 152 132 138 132C122 132 116 112 100 112S78 132 62 132C48 132 34 124 34 104z','#e8432f')+f('M46 80C46 74 50 71 58 71H142C150 71 154 74 154 80V102C154 114 146 120 137 120C126 120 118 101 100 101S74 120 63 120C54 120 46 114 46 102z','#9fe4ff')+s('M58 86L72 77M66 95L80 85','#ffffffd0',6)+s('M58 65C84 63 116 63 142 65','#ff9d8a',4)+s('M88 113C95 108 105 108 112 113','#a8281a',5)+(empty?'':[70,130].map(x=>o(x,94,12,ink)+o(x+4,89,4,'#fff')).join(''))}
const both=g=>[68,132].map(g).join('')
Object.assign(eyes,{
  'star-glasses':empty=>both(x=>`<path d="M${x} 58l11 23 26 3-19 18 5 25-23-12-23 12 5-25-19-18 26-3z" fill="#ffd23f" stroke="#ffd23f" stroke-width="9" stroke-linejoin="round"/>`+s(`M${x-19} 82L${x-9} 80L${x-4} 71`,'#fff3b8',4.5)+(empty?o(x,97,15,'#7a3be8')+s(`M${x-7} 94L${x-1} 88`,'#d8c4ff',4.5):o(x,97,15,'#fff')+o(x,98,9,ink)+o(x+3,94,3,'#fff')))+s('M95 90h10','#ffd23f',9),
  'heart-glasses':()=>both(x=>`<path d="M${x} 126C${x-46} 98 ${x-34} 66 ${x-14} 68C${x-6} 69 ${x} 78 ${x} 78S${x+6} 69 ${x+14} 68C${x+34} 66 ${x+46} 98 ${x} 126z" fill="#ff3d6e" stroke="#ff3d6e" stroke-width="7" stroke-linejoin="round"/>`+s(`M${x-18} 82l-3 7`,'#ffc2d2',6)+s(`M${x+22} 92C${x+18} 102 ${x+10} 110 ${x+2} 116`,'#b8184a',4.5))+s('M94 84h12','#ff3d6e',8)})
const sky=(c,...x)=>r(-20,-20,240,240,0,c)+x.join('')
const town=(c,w)=>f('M-4 200V96h34V62h34v52h20V44h38v64h24V74h32v40h26v86z',c)+[[40,76],[40,96],[96,60],[96,80],[116,60],[116,80],[156,90],[156,108],[10,114],[180,128]].map(([x,y])=>r(x,y,9,11,2,w)).join('')
const backs={
  spotlight:()=>sky('#ffc93d',ring(12,100,110,f('M100 110L84-60H116z','#ffe08a'))),
  lagoon:()=>sky('#6fe0d6',f('M-4 96c26-16 52-16 78 0s52 16 78 0s30-10 52-4v120H-4z','#34b6d3'),f('M-4 134c26-16 52-16 78 0s52 16 78 0s30-10 52-4v80H-4z','#1a8fd1')),
  sunset:()=>sky('#ff8a5c',o(100,96,72,'#ffd23f'),r(-4,120,208,90,0,'#7a3be8'),r(40,132,120,8,4,'#ffd23f')),
  skyline:()=>sky('#9ccdf0',town('#23417f','#ffd23f')),
  'night-city':()=>sky('#1c1470',o(158,40,20,'#ffe58a'),star(34,34,10,'#fff'),star(90,20,7,'#fff'),town('#4b3fe0','#ffd23f')),
  sunrise:()=>sky('#ffd9a0',o(100,84,52,'#ff8f1f'),f('M-4 200V130L52 60l46 60l40-40l66 70v60z','#0e7a4c')),
  galaxy:()=>sky('#2a1467',o(36,56,24,'#ff6b57'),`<ellipse cx="36" cy="58" rx="40" ry="9" fill="none" stroke="#ffd23f" stroke-width="6" transform="rotate(-18 36 58)"/>`,o(170,46,14,'#1fc8b4'),star(104,22,9,'#fff'),star(182,96,8,'#fff'),star(12,112,8,'#fff')),
  'shooting-star':()=>sky('#23417f',s('M172 18L196-6M150 26L186-10','#8fb2ff',8),star(152,36,26,'#ffd23f'),star(30,40,9,'#fff'),star(14,96,7,'#fff'),star(78,16,7,'#fff')),
  diwali:()=>sky('#7a1f5c',ring(12,40,46,s('M40 34V16','#ffd23f',5)),o(40,46,7,'#fff'),ring(12,162,40,s('M162 30V16','#ff8f1f',5)),o(162,40,6,'#fff')),
  fireworks:()=>sky('#15324f',ring(10,38,50,s('M38 38V18','#ff5d8f',6)),ring(10,164,44,s('M164 32V12','#1fc8b4',6)),ring(8,100,12,s('M100 4V-8','#ffd23f',5)))}

Object.assign(backs,{
  confetti:()=>sky('#ff8fb8',...[[16,26,20,'#ffd23f'],[52,10,60,'#7a3be8'],[96,22,10,'#fff'],[150,14,40,'#1fbf90'],[184,40,75,'#ffd23f'],[20,78,50,'#1fbf90'],[178,90,15,'#7a3be8'],[10,128,30,'#fff'],[190,136,60,'#fff'],[40,48,80,'#fff'],[164,58,5,'#fff']].map(([x,y,t,c])=>`<rect x="${x-9}" y="${y-5}" width="18" height="10" rx="3" fill="${c}" transform="rotate(${t} ${x} ${y})"/>`)),
  candy:()=>sky('#c9f5ec',...[0,1,2,3,4,5,6].map(i=>s(`M${-60+i*52} 220L${60+i*52} -20`,'#7fe0cd',22))),
  rainbow:()=>sky('#bfe6ff',...['#ff5d5d','#ff9a3d','#ffd23f','#3fcf86','#4d8dff','#8a55f0'].map((c,i)=>`<circle cx="100" cy="150" r="${138-i*12}" fill="${c}"/>`),o(100,150,66,'#bfe6ff'))})

const dress=n=>{ const w=unpack(n),id=part=>looks[part][w[part]]?.id; const bird=[...palette(w.kind)[w.mascot]]; if(w.hoodie)bird[2]=dyes[w.hoodie][1]; return {dash:!w.kind,bird,crest:crests[w.mascot%2],head:id('head'),hat:looks.head[w.head]?.hat,eyes:id('eyes')??(w.kind?'plain':'none'),back:id('back')} }
/** The colour around a bird: its backdrop's, or its own. */
const around={spotlight:'#ffc93d',lagoon:'#6fe0d6',sunset:'#ff8a5c',skyline:'#9ccdf0','night-city':'#1c1470',sunrise:'#ffd9a0',galaxy:'#2a1467','shooting-star':'#23417f',diwali:'#7a1f5c',fireworks:'#15324f',confetti:'#ff8fb8',candy:'#c9f5ec',rainbow:'#bfe6ff'}
const dark=['night-city','galaxy','shooting-star','diwali','fireworks']
export const backdrop=n=>{ const {bird,back}=dress(n); return {'--bg1':around[back]??bird[3],'--ink':dark.includes(back)?'#ffffff':'#15141a'} }
/** Glaring sideways from under heavy lids, for a face-off. */
const glare=(y,fur)=>[[68,1],[132,-1]].map(([x,k])=>o(x,y,25,'#fff')+o(x+11,y+7,12.5,'#1d0f0c')+o(x+15,y+3,4,'#fff')
  +f(`M${x-28*k} ${y-30}L${x+28*k} ${y-30}L${x+28*k} ${y+4}L${x-28*k} ${y-13}z`,fur)+s(`M${x-24*k} ${y-12}L${x+24*k} ${y+3}`,'#00000040',5)).join('')
const scowl=(y,w=27)=>[[68,1],[132,-1]].map(([x,k])=>s(`M${x-w*k} ${y-w*.48}L${x+23*k} ${y+5}`,'#00000094',12)).join('')
/** Sizing the other one up: lids half down, one brow raised. */
const sly=(y,fur)=>[68,132].map((x,i)=>o(x,y,25,'#fff')+o(x+11,y+5,12.5,'#1d0f0c')+o(x+15,y+1,4,'#fff')+f(`M${x-28} ${y-30}H${x+28}V${y-(i?10:3)}H${x-28}z`,fur)+s(`M${x-24} ${y-(i?9:2)}H${x+24}`,'#00000040',5)).join('')
const look=(mood,y,fur)=>(mood==='smug'?sly:glare)(y,fur)
const brows=(mood,y,w=27)=>mood==='smug'?s(`M${68-w} ${y-2}L91 ${y+4}`,'#00000094',12)+s(`M109 ${y-13}Q${120+w*.4} ${y-26} ${132+w} ${y-12}`,'#00000094',12):scowl(y,w)
/** A beak wide open: `w` is half its width, `y` where the two halves meet. */
const yell=(w,y,c)=>f(`M${100-w} ${y}C${92-w} ${y+40} 84 ${y+46} 100 ${y+46}S${108+w} ${y+40} ${100+w} ${y}z`,'#d9720b')+f(`M${105-w} ${y}C${98-w} ${y+34} 88 ${y+38} 100 ${y+38}S${102+w} ${y+34} ${95+w} ${y}z`,'#7a1a18')+e(100,y+30,w*.55,8,'#ff6f6f')+f(`M100 ${y-14}C${100+w*.7} ${y-14} ${102+w} ${y-6} ${102+w} ${y+2}C${100+w*.5} ${y+11} ${100-w*.5} ${y+11} ${98-w} ${y+2}C${98-w} ${y-6} ${100-w*.7} ${y-14} 100 ${y-14}z`,c)
/** Dash: a round head, a bolt of lightning for hair, heavy brows and a small beak. */
const dashTorso=hood=>f('M8 236C8 176 44 150 100 150S192 176 192 236z',hood)+s('M78 178V204M122 178V204','#ffffffb0',6)
const dashBust=(d,mad)=>dashTorso(d.bird[2])+dashHead(d,mad)
function dashHead({bird:[,fur],head,hat,eyes:worn},mad) {
  const bare=['none','plain','glasses'].includes(worn),bolt=fur==='#ffc21a'?'#ff8a1f':'#ffd21f'
  return f('M100 32C146 32 180 62 180 104C180 148 146 176 100 176S20 148 20 104C20 62 54 32 100 32z',fur)
    +f('M23 84l-12 2l9 10l-11 8l12 5l-6 12l14 1zM177 84l12 2l-9 10l11 8l-12 5l6 12l-14 1z',fur)
    +(hat?'':f('M62 50C76 16 108-4 140 2C158 5 170 11 188 8C178 25 158 33 138 34L146 43C128 48 112 60 97 82C98 70 95 60 90 52C80 47 71 47 62 50z',bolt)+f('M97 82C98 70 95 60 90 52C104 50 122 44 138 34L146 43C128 48 112 60 97 82z','#0000001c'))
    +(bare&&mad?look(mad,102,fur):bare?[68,132].map(x=>o(x,102,25,'#fff')+o(x+(x<100?5:-5),102,15,'#2a100c')+o(x+(x<100?10:0),96,5,'#fff')).join(''):'')
    +(mad?brows(mad,bare?82:62):s('M46 72C54 63 68 62 80 69M154 72C146 63 132 62 120 69','#00000078',9))
    +(worn==='none'?'':`<g transform="translate(0 6)">${eyes[worn]()}</g>`)
    +(mad==='yell'?yell(20,128,'#ffb21f'):f('M100 120C111 120 119 126 119 133C119 143 110 149 100 153C90 149 81 143 81 133C81 126 89 120 100 120z','#ffb21f')+(mad==='smug'?s('M86 137C96 146 110 143 116 131','#a34c00',5):mad?s('M87 143C94 134 106 134 113 143','#a34c00',5):f('M83 137C93 142 107 142 117 137C113 146 106 150 100 153C94 150 87 146 83 137z','#d9720b')))
    +(head?heads[head]():'')
}
/** Head and shoulders. */
const bust=(d,mad)=>d.dash?dashBust(d,mad):zipBust(d,mad)
const zipTorso=hood=>f('M8 236C8 176 44 150 100 150S192 176 192 236z',hood)+s('M78 176V204M122 176V204','#ffffffb0',6)
const zipBust=(d,mad)=>zipTorso(d.bird[2])+zipHead(d,mad)
function zipHead({bird:[,fur],crest,head,hat,eyes:worn},mad) {
  const hidden=['goggles','dive-mask','sunglasses','star-glasses','heart-glasses'].includes(worn)
  return (hat?'':crest(fur))+f('M100 38C144 38 172 70 172 108C172 148 142 172 100 172S28 148 28 108C28 70 56 38 100 38z',fur)
    +f('M34 118l-14 12l20 2zM166 118l14 12l-20 2z',fur)
    +(hidden?'':mad?look(mad,96,fur):[68,132].map(x=>o(x,96,25,'#fff')+o(x+(x<100?5:-5),98,13,ink)+o(x+(x<100?10:0),92,4.5,'#fff')).join(''))
    +eyes[worn]()+(mad?brows(mad,hidden?60:64,14):'')
    +(mad==='yell'?yell(26,122,'#ff9a1f'):f('M100 108C116 108 126 116 126 126C126 140 112 150 100 158C88 150 74 140 74 126C74 116 84 108 100 108z','#ff9a1f')+(mad==='smug'?s('M82 131C94 145 112 141 121 124','#a34c00',5):mad?s('M84 138C93 127 107 127 116 138','#a34c00',5):f('M80 132C92 138 108 138 120 132C114 144 106 152 100 158C94 152 86 144 80 132z','#d9660b')))
    +(head?heads[head]():'')
}
/** A round or square portrait. */
export const portrait=n=>{ const d=dress(n); return `<svg viewBox="0 0 200 200" aria-hidden="true">${d.back?backs[d.back]():r(0,0,200,200,0,d.bird[3])}<g transform="translate(19 34) scale(.81)">${bust(d)}</g></svg>` }
/** The bird alone, for standing at the bottom of a coloured panel. */
export const standing=n=>`<svg viewBox="-6 -24 212 224" aria-hidden="true">${bust(dress(n))}</svg>`
/** The same, with a face: 'mad', 'smug' or 'yell'. */
export const posing=(n,mood)=>bust(dress(n),mood)
/** What is behind it, for filling that panel. */
export const scenery=(n,picture)=>{ const {back}=dress(n); return back&&picture?`<img src="${picture(back)}" alt="" decoding="async" draggable="false">`:back?`<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${backs[back]()}</svg>`:'' }
export const colour=n=>dress(n).bird[1]

/** The same bird ready for a face-off, in pieces that move on their own. Boxing: body, head with three faces and two gloves. Karate: body, head and
 *  three whole poses to cut between. Looks to the right. The moves are in public/home.css, under "Two birds". */
const ply=(name,g)=>`<svg class="${name}" viewBox="-80 -60 360 373">${g}</svg>`
const limb=(d,c,edge,w)=>s(d,edge,w+6)+s(d,c,w)
const cloth='#fff7ea',fold='#d8c8ac',gold='#ffc72e',rust='#c07a0c'
const corner=red=>red?['#f2413a','#a81f2c','#ff9a8c']:['#2f6bff','#173c9e','#9dbcff']
const mitt=(c,d,l)=>r(-26,20,52,30,8,cloth)+s('M-21 42H21',c,6)+s('M-9 23L9 35M9 23L-9 35',d,3.5)+`<g stroke="${d}" stroke-width="5" stroke-linejoin="round">${f('M-25 26C-42 4-38-34-8-40 22-45 42-26 37 2 35 14 30 22 25 27z',c)}</g>`
  +f('M37 2C35 14 30 22 25 27H-25C-31 19-34 11-35 3-16 20 18 18 37 2z',d)+`<g stroke="${d}" stroke-width="5" stroke-linejoin="round">${f('M-22 14C-46 8-50-20-34-25-20-28-15-12-13 0z',c)}</g>`+s('M-8-28Q6-34 18-25',l,7)+s('M-36-14Q-35-18-31-18',l,5)+star(13,-3,13,cloth)
/** An open wing held like a blade, tips up, with a wrapped wrist. */
const blade=(fur,c)=>[24,8,-8].map((a,i)=>`<g transform="rotate(${a})">${e(0,-30,10.5,27+i*2,'#00000030')+e(0,-30,8.5,25+i*2,fur)+s('M0-46V-24','#00000026',3)}</g>`).join('')+e(-15,-8,8,15,fur,-38)+o(0,0,18,fur)+s('M-8 4Q0 9 9 3','#00000026',3)+r(-18,11,36,20,6,cloth)+s('M-15 18L15 15M-15 26L15 23',c,4)
const fist=(fur,c)=>r(-17,12,34,18,6,cloth)+s('M-14 20H14',c,5)+o(0,0,24,'#00000030')+o(0,0,21.5,fur)+s('M-11-10V2M-1-13V1M9-11V2','#00000038',4)+s('M-15 8Q0 15 13 8','#00000030',4)
/** A bird's foot, sole first: three toes up and a heel. */
const claw=()=>{ const toes='M0 6L-21-22M0 6L0-32M0 6L21-22M0 6L0 22'; return s(toes,'#b85f0a',22)+s(toes,'#ffa632',15)+o(0,4,15,'#ffa632')+o(0,3,7,'#ffc978')+[[-22,-24],[0,-34],[22,-24]].map(([x,y])=>o(x,y,5,cloth)).join('') }
/** Karate: a white jacket over their own hoodie, tied with a belt in the colour of their corner. */
const jacket=(hood,[c,d,l])=>f('M22 210C28 148 172 148 178 210z',hood)+f('M22 210C28 148 172 148 178 210z','#00000024')
  +f('M-14 340C-26 230 16 172 62 162L100 236L138 162C184 172 226 230 214 340z',cloth)+f('M62 162L100 236L138 162Q100 184 62 162z',hood)+s('M88 180V204M112 180V204','#ffffffc0',5)
  +f('M-14 340C-20 270-6 226 22 196 14 240 24 290 38 340zM214 340C220 270 206 226 178 196 186 240 176 290 162 340z',fold+'80')
  +s('M142 160L84 262',fold,26)+s('M142 160L84 262','#fffdf6',19)+s('M58 160L118 262',fold,26)+s('M58 160L118 262','#fffdf6',19)+s('M52 170L106 262',fold,2.5)
  +s('M44 226Q56 236 60 250M158 222Q148 236 144 250M40 292Q50 302 48 316M152 292Q146 304 150 316',fold,4)
  +o(152,206,14,c)+star(152,206,10,gold)
  +`<g stroke="${d}" stroke-width="4" stroke-linejoin="round">${f('M12 252Q100 276 188 252L190 276Q100 300 10 276z',c)}</g>`+s('M24 262Q60 272 80 273M122 273Q150 271 176 262',l,4)
/** Boxing: their own hoodie, a champion's belt and a plaster on one cheek. */
const hoodie=hood=>f('M-14 340C-26 214 22 152 100 152S226 214 214 340z',hood)+f('M-14 340C-20 262-8 214 20 184 14 230 22 290 34 340zM214 340C220 262 208 214 180 184 186 230 178 290 166 340z','#00000022')
  +f('M36 174C52 212 148 212 164 174 150 154 50 154 36 174z','#0000002e')+s('M42 182C62 208 138 208 158 182','#ffffff4d',4)+s('M80 188V226M120 188V222',cloth,7)+r(76,220,8,13,3,rust)+r(116,216,8,13,3,rust)
  +s('M100 212V252','#00000026',4)+s('M30 222Q40 236 38 252M170 222Q160 236 162 252M52 206Q58 212 58 220M148 206Q142 212 142 220','#0000002b',4)
  +f('M0 258Q100 282 200 258L202 296Q100 320-2 296z','#5b2130')+s('M8 266Q60 280 100 280T192 266M8 290Q60 305 100 305T192 290','#ffffff30',3)+[[34,281],[166,281]].map(([x,y])=>o(x,y,15,rust)+o(x,y,12,gold)+o(x,y,5,cloth)).join('')
  +e(100,287,42,27,rust)+e(100,286,37,22,gold)+s('M72 278Q80 268 94 267','#fff3c0',5)+f('M106 266L82 290H97L92 308L118 283H103z','#e8432f')
const plaster=`<g transform="rotate(-24 152 134)">${r(136,128,32,13,6,'#ffe0b8')+r(146,128,12,13,2,'#f6c48c')+[149,155].map(x=>o(x,132,1.3,rust)+o(x,137,1.3,rust)).join('')}</g>`
export const contender=(n,red,karate)=>{
  const d=dress(n),[,fur,hood]=d.bird,c=corner(red),head=d.dash?dashHead:zipHead,mid=d.dash?56:52,wide=d.dash?64:52
  const down=s('M32 126l8 6M38 140l8 5M168 126l-8 6M162 140l-8 5M88 164l4 6M108 165l-3 6','#00000026',4)+s('M56 60Q66 48 80 43','#ffffff55',6)
  const band=karate&&!d.hat?`<g stroke="${c[1]}" stroke-width="3.5" stroke-linejoin="round">${f(`M${100-wide} ${mid+6}Q100 ${mid-22} ${100+wide} ${mid+6}L${103+wide} ${mid+20}Q100 ${mid-6} ${97-wide} ${mid+20}z`,cloth)}</g>`+o(100,mid-1,8,c[0]):''
  const tails=karate&&!d.hat?ply('tails',`<g stroke="${c[1]}" stroke-width="3.5" stroke-linejoin="round">${f(`M${100-wide} ${mid+8}Q${66-wide} ${mid-12} ${38-wide} ${mid+4}L${46-wide} ${mid+16}Q${70-wide} ${mid+4} ${98-wide} ${mid+20}zM${100-wide} ${mid+12}Q${74-wide} ${mid+16} ${54-wide} ${mid+40}L${68-wide} ${mid+44}Q${82-wide} ${mid+26} ${100-wide} ${mid+22}z`,cloth)}</g>`):''
  const noggin=`<div class="noggin">${tails}${['mad','smug','yell'].map(m=>ply(m,head(d,m)+down+(karate?band:plaster))).join('')}</div>`
  const steam=ply('steam',[[4,40,1],[196,40,-1]].map(([x,y,k])=>o(x,y,13,cloth)+o(x-13*k,y-11,10,cloth)+o(x-20*k,y-25,7,cloth)).join(''))
  if(!karate) {
    const sleeve=(d,cuff)=>limb(d,hood,'#00000030',44)+s(cuff,'#0000002b',5),glove=mitt(...c)
    return `<div class="puppet boxing" aria-hidden="true">${steam}${ply('trunk',hoodie(hood))}${noggin}`
      +ply('jab back',sleeve('M22 266L16 240','M0 262Q14 254 36 262')+`<g transform="translate(12 196) rotate(-10) scale(-1 1)">${glove}</g>`)
      +ply('swish',s('M150 262Q214 254 238 206M170 284Q236 270 258 214M136 238Q188 234 212 196',cloth,8))
      +ply('jab lead',sleeve('M178 266L188 240','M164 262Q182 254 202 262')+`<g transform="translate(194 194) rotate(12)">${glove}</g>`)+'</div>'
  }
  const sleeve=d=>limb(d,cloth,fold,46),arm=d=>limb(d,hood,'#00000030',26),put=(x,y,a,g,k=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k} 1)">${g}</g>`,hand=blade(fur,c[0]),knuckles=fist(fur,c[0])
  const guard=arm('M2 256L40 238')+sleeve('M24 216L4 250')+put(56,230,62,knuckles)+arm('M212 236L236 196')+sleeve('M176 214L206 236')+put(242,180,14,hand)
  const wing=arm('M-20 168L-24 118')+sleeve('M26 208L-14 174')+put(-26,104,-128,hand,-1),seam='#bfae8a'
  const crane=wing+`<g transform="translate(200 0) scale(-1 1)">${wing}</g>`+limb('M108 330L152 214',cloth,seam,52)+limb('M152 214L130 236',cloth,seam,44)+s('M136 218Q150 228 168 222M126 262Q136 270 146 268',fold,4)+s('M112 236L138 262',c[0],10)+put(108,272,200,claw())
  const kick=arm('M-24 236L-42 206')+sleeve('M24 214L-14 236')+put(-46,192,-12,knuckles)+arm('M160 246L120 232')+sleeve('M174 212L166 240')+put(106,228,-64,knuckles)
    +s('M176 318Q246 298 262 240M150 292Q160 306 200 300',gold,8)
    +limb('M96 336L160 270',cloth,seam,60)+limb('M160 270L202 222',cloth,seam,48)+s('M140 262Q150 280 168 286M178 226Q186 242 202 246M112 300Q122 312 138 314',fold,4)+s('M196 204L222 228',c[0],10)+`<g transform="translate(228 188) rotate(40) scale(1.3)">${claw()}</g>`
  return `<div class="puppet karate" aria-hidden="true">${steam}${ply('trunk',jacket(hood,c))}${ply('sash',`<g stroke="${c[1]}" stroke-width="4" stroke-linejoin="round">${f('M92 274L66 318L84 326L104 280zM108 274L128 322L146 314L118 272z',c[0])+r(84,260,32,28,9,c[0])}</g>`+s('M70 312L86 319M126 315L142 308',cloth,5)+s('M92 268Q100 264 108 268',c[2],4))}${noggin}`
    +ply('pose guard',guard)+ply('pose crane',crane)+ply('pose kick',kick)+'</div>'
}
/** Its band of colour, and the paler edge. */
export const ringside=n=>{ const {bird:[,fur],back}=dress(n),c=around[back]??(fur==='#f3f5fa'?'#8fd0ff':`color-mix(in oklab,${fur} 46%,#fff)`); return {'--band':c,'--edge':`color-mix(in oklab,${c} 48%,#fff)`} }
/** One piece of clothing in a colour, for choosing. They follow what the 3D bird wears. `plain` is a piece as it comes. */
const garments={
  hoodie:()=>`<path fill="currentColor" d="M33 23C18 27 10 45 6 66q-1 4 3 5l9 3q4 1 5-3l9-23zM67 23c15 4 23 22 27 43q1 4-3 5l-9 3q-4 1-5-3l-9-23z"/>
    <path fill="#000" opacity=".16" d="M33 23C18 27 10 45 6 66q-1 4 3 5l9 3q4 1 5-3l9-23zM67 23c15 4 23 22 27 43q1 4-3 5l-9 3q-4 1-5-3l-9-23z"/>
    <path fill="#000" opacity=".16" d="M7.500 60l17 5-2 6q-1 4-5 3l-9-3q-4-1-3-5zM92.500 60l-17 5 2 6q1 4 5 3l9-3q4-1 3-5z"/>
    <path fill="currentColor" d="M31 23q19-8 38 0l4 52q0 5-5 5H32q-5 0-5-5z"/>
    <path fill="#000" opacity=".15" d="M27.300 72h45.400l.3 3q0 5-5 5H32q-5 0-5-5zM38 52h24q2 0 3 2l4 11q1 4-3 4H34q-4 0-3-4l4-11q1-2 3-2z"/>
    <path fill="currentColor" d="M29 25C26 11 37 4 50 4s24 7 21 21c-5 8-12 12-21 16-9-4-16-8-21-16z"/><path fill="#fff" opacity=".2" d="M29 25C26 11 37 4 50 4s24 7 21 21c-5 8-12 12-21 16-9-4-16-8-21-16z"/>
    <path fill="#000" opacity=".5" d="M38 21c0-8 5-11 12-11s12 3 12 11c-2 6-7 9-12 12-5-3-10-6-12-12z"/>
    <path fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" d="M44 38l-1 11M56 38l1 11"/>`,
  shorts:()=>`<path fill="currentColor" d="M25 9h50q4 0 4.500 4l8 57q.5 5-4.500 5H59q-4 0-4.500-4L50 43l-4.500 28q-.5 4-4.500 4H17q-5 0-4.500-5l8-57Q21 9 25 9z"/>
    <path fill="#000" opacity=".18" d="M25 9h50q4 0 4.500 4l1 7h-61l1-7Q21 9 25 9zM50 20l5 1c0 9-1 14-5 22zM13.200 65l33.200 1-.9 5q-.5 4-4.500 4H17q-5 0-4.500-5zM86.800 65l-33.200 1 .9 5q.5 4 4.500 4h24q5 0 4.500-5z"/>
    <path fill="#fff" opacity=".2" d="M18 38l16 1.500-1.500 20-17.500-1.500zM82 38l-16 1.500L67.500 59.500 85 58z"/><path fill="#000" opacity=".2" d="M18 38l16 1.500-.6 7L17 45zM82 38l-16 1.500.6 7L83 45z"/>
    <path fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" d="M46 15l-2 12M53 15l2 12"/>`,
  shoes:plain=>`<path fill="currentColor" d="M8 62C5 47 7 34 13 27q4-4 9 0c7 6 15 5 20-3 2-4 6-4 9-1l17 17c8 6 21 5 25 15l1 8z"/>
    <path fill="#000" opacity=".12" d="M8 62C5 47 7 34 13 27q3-3 6-1c-3 11-1 24 5 36zM73 43c8 3 17 4 20 12l1 7H70c-2-8-1-14 3-19z"/>
    <path fill="${plain?'#2aa9f5':'#fff'}" opacity="${plain?1:.9}" d="M36 62l9-22 12-6 7 7-8 21z"/>
    <path fill="none" stroke="${plain?'#c9cad3':'#fff'}" stroke-width="3" stroke-linecap="round" d="M47 31l6-5M53 37l6-5"/>
    <path fill="#fff" stroke="#00000024" stroke-width="1.500" d="M7 61h87q3 0 3 5 0 9-9 9H15q-9 0-9-9 0-5 1-5z"/><path stroke="#00000024" stroke-width="1.500" d="M8 68h88"/>`
}
export const garment=(piece,plain)=>`<svg viewBox="0 0 100 84" aria-hidden="true">${garments[piece](plain)}</svg>`
/** One tail feather, tip up. */
const vane='M20 2C32 5 39 24 37.500 50l-7 5 6 3C35 78 30 95 22.500 106h-5C10 96 5 82 3 64l7-6-7.500-2C1 27 8 5 20 2z'
export const feather=`<svg viewBox="0 0 40 130" aria-hidden="true"><path class="edge" d="${vane}"/><path fill="currentColor" d="${vane}"/>
  <path fill="#000" opacity=".17" d="M20 2C32 5 39 24 37.500 50l-7 5 6 3C35 78 30 95 22.500 106H20z"/><path fill="#fff" opacity=".28" d="M20 2C32 5 37 17 37.800 32 32 24 26 20 20 19 14 20 8 24 2.600 33 5 16 11 4 20 2z"/>
  <path fill="none" stroke="#000" opacity=".16" stroke-width="1.600" stroke-linecap="round" d="M20 46 7 36M20 64 9 55M20 82 9 73M20 46l13-10M20 64l10-8M20 82l11-9"/>
  <path fill="none" stroke="#fff" opacity=".75" stroke-width="2.200" stroke-linecap="round" d="M20 22v82"/><path fill="none" stroke="#efe6d2" stroke-width="3.400" stroke-linecap="round" d="M20 104v23"/></svg>`
/** A hat, a pair of glasses or a backdrop by itself, for choosing. */
export const alone=(part,id,n)=>part==='back'?`<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${backs[id]()}</svg>`
  :`<svg viewBox="${{bow:'92 6 96 84',hibiscus:'102 8 84 84',headphones:'4 0 192 148','party-hat':'20 -36 160 108','chef-hat':'20 -36 160 108'}[id]??(part==='head'?'14 -34 172 128':'16 36 168 116')}" aria-hidden="true">${(part==='head'?heads:eyes)[id](true)}</svg>`
