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
  'straw-hat':()=>f('M58 52C58 14 74 2 100 2S142 14 142 52z','#ffd97a')+f('M57 38C80 48 120 48 143 38V54C120 62 80 62 57 54z','#e8432f')+e(100,56,78,13,'#ffc83d'),
  bow:()=>`<g transform="rotate(16 140 48)">${f('M140 48L112 28C104 24 100 32 100 48S104 72 112 68zM140 48L168 28C176 24 180 32 180 48S176 72 168 68z','#ff5d8f')}${r(130,38,20,20,8,'#c92762')}</g>`,
  'cricket-cap':()=>f('M46 64C44 24 70 6 102 6S156 26 154 64C122 52 78 52 46 64z','#1d4fd8')+f('M40 66C70 48 126 46 176 62C186 68 180 78 168 76C130 66 80 66 44 74z','#12348f')+o(101,7,6,'#ffd23f')+star(100,34,13,'#ffd23f'),
  headphones:()=>s('M34 104C26 14 174 14 166 104','#23232e',13)+r(18,84,28,52,13,'#ff5d49')+r(154,84,28,52,13,'#ff5d49'),
  hibiscus:()=>ring(5,144,50,e(144,30,14,20,'#ff3d6e'))+o(144,50,9,'#a80f3c')+s('M146 48L162 34','#ffd23f',5),
  helmet:()=>f('M30 92C28 34 58 10 100 10S172 34 170 92L152 78C130 62 70 62 48 78z','#5b4be8')+f('M88 11h24l4 52c-10-2-22-2-32 0z','#ffd23f')+s('M42 70C74 52 126 52 158 70','#33248f',7),
  'top-hat':()=>f('M62 50L56-14C80-22 120-22 144-14L138 50z','#23232e')+f('M60 28C84 36 116 36 140 28L138 50H62z','#e8432f')+e(100,52,66,11,'#15141a'),
  'graduation-cap':()=>f('M58 34h84v28c-24-12-60-12-84 0z','#15141a')+f('M100-8L186 24L100 54L14 24z','#2b2b3a')+s('M100 24L160 34V66','#ffd23f',5)+r(153,62,14,20,5,'#ffd23f'),
  crown:()=>f('M52 58L42 6L74 28L100-8L126 28L158 6L148 58C120 48 80 48 52 58z','#ffc21a')+o(100,34,7,'#e8432f')+o(70,40,5,'#1f6bff')+o(130,40,5,'#1f6bff')+o(42,5,6,'#ffe58a')+o(100,-9,6,'#ffe58a')+o(158,5,6,'#ffe58a')}
Object.assign(heads,{
  'party-hat':()=>f('M100-20L142 54C114 44 86 44 58 54z','#7a3be8')+f('M88 2L112 1L120 16L78 24zM70 34L125 26L134 42L62 48z','#ffd23f')+f('M58 54C86 44 114 44 142 54L140 62C114 54 86 54 60 62z','#ff5d8f')+ring(8,100,-16,s('M100-16V-27','#ff5d8f',7)),
  beanie:()=>f('M42 62C42 20 66 4 100 4S158 20 158 62z','#1fbf90')+s('M72 18C64 30 62 42 62 56M100 10V54M128 18C136 30 138 42 138 56','#148a67',6)+r(34,48,132,24,12,'#f3f5fa')+o(100,0,15,'#f3f5fa'),
  'chef-hat':()=>o(66,14,26,'#fff')+o(134,14,26,'#fff')+o(100,2,32,'#fff')+f('M58 18h84l-4 40C114 50 86 50 62 58z','#fff')+f('M62 42C86 34 114 34 138 42L137 60C114 52 86 52 63 60z','#d9dce8'),
  propeller:()=>f('M46 62C46 26 68 10 100 10S154 26 154 62C120 50 80 50 46 62z','#e8432f')+f('M80 54C78 32 86 16 100 10C114 16 122 32 120 54C106 51 94 51 80 54z','#ffd23f')+s('M100 10V-6','#23232e',6)+e(76,-8,26,8,'#1d4fd8',8)+e(124,-8,26,8,'#1fbf90',-8)+o(100,-8,6,'#23232e')})
const lens=(c,w=9)=>`<rect x="40" y="70" width="55" height="52" rx="19" fill="none" stroke="${c}" stroke-width="${w}"/><rect x="105" y="70" width="55" height="52" rx="19" fill="none" stroke="${c}" stroke-width="${w}"/>`+s('M95 90h10',c,w)+s('M38 88L30 84M162 88L170 84',c,w)
const eyes={
  plain:()=>lens(ink),
  glasses:()=>[68,132].map(x=>`<circle cx="${x}" cy="96" r="29" fill="none" stroke="#e8432f" stroke-width="8"/>`).join('')+s('M97 92h6','#e8432f',8)+s('M38 90L30 86M162 90L170 86','#e8432f',8),
  sunglasses:()=>f('M32 74H168V84C168 112 158 126 134 126C114 126 108 108 104 92H96C92 108 86 126 66 126C42 126 32 112 32 84z',ink)+s('M52 88L64 86M124 88L136 86','#ffffff90',7),
  goggles:()=>s('M34 96H22M166 96H178','#174a6c',16)+r(34,64,132,66,30,'#ffb400')+r(44,74,112,46,21,'#c4fff3')+[70,130].map(x=>o(x,98,13,ink)+o(x+4,93,4,'#fff')).join(''),
  'dive-mask':()=>s('M30 92H18M170 92H182',ink,14)+f('M34 78C34 66 44 60 56 60H144C156 60 166 66 166 78V104C166 124 152 132 138 132C122 132 116 112 100 112S78 132 62 132C48 132 34 124 34 104z','#e8432f')+f('M46 80C46 74 50 71 58 71H142C150 71 154 74 154 80V102C154 114 146 120 137 120C126 120 118 101 100 101S74 120 63 120C54 120 46 114 46 102z','#9fe4ff')+[70,130].map(x=>o(x,94,12,ink)+o(x+4,89,4,'#fff')).join('')}
const both=g=>[68,132].map(g).join('')
Object.assign(eyes,{
  'star-glasses':()=>both(x=>`<path d="M${x} 58l11 23 26 3-19 18 5 25-23-12-23 12 5-25-19-18 26-3z" fill="#ffd23f" stroke="#ffd23f" stroke-width="9" stroke-linejoin="round"/>`+o(x,97,15,'#fff')+o(x,98,9,ink)+o(x+3,94,3,'#fff'))+s('M95 90h10','#ffd23f',9),
  'heart-glasses':()=>both(x=>`<path d="M${x} 126C${x-46} 98 ${x-34} 66 ${x-14} 68C${x-6} 69 ${x} 78 ${x} 78S${x+6} 69 ${x+14} 68C${x+34} 66 ${x+46} 98 ${x} 126z" fill="#ff3d6e" stroke="#ff3d6e" stroke-width="7" stroke-linejoin="round"/>`+s(`M${x-18} 82l-3 7`,'#ffc2d2',6))+s('M94 84h12','#ff3d6e',8)})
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
/** Dash: a round head, a bolt of lightning for hair, heavy brows and a small beak. */
function dashBust({bird:[,fur,hood],head,hat,eyes:worn},mad) {
  const bare=['none','plain','glasses'].includes(worn),bolt=fur==='#ffc21a'?'#ff8a1f':'#ffd21f'
  return f('M8 236C8 176 44 150 100 150S192 176 192 236z',hood)+s('M78 178V204M122 178V204','#ffffffb0',6)
    +f('M100 32C146 32 180 62 180 104C180 148 146 176 100 176S20 148 20 104C20 62 54 32 100 32z',fur)
    +f('M23 84l-12 2l9 10l-11 8l12 5l-6 12l14 1zM177 84l12 2l-9 10l11 8l-12 5l6 12l-14 1z',fur)
    +(hat?'':f('M62 50C76 16 108-4 140 2C158 5 170 11 188 8C178 25 158 33 138 34L146 43C128 48 112 60 97 82C98 70 95 60 90 52C80 47 71 47 62 50z',bolt)+f('M97 82C98 70 95 60 90 52C104 50 122 44 138 34L146 43C128 48 112 60 97 82z','#0000001c'))
    +(bare&&mad?glare(102,fur):bare?[68,132].map(x=>o(x,102,25,'#fff')+o(x+(x<100?5:-5),102,15,'#2a100c')+o(x+(x<100?10:0),96,5,'#fff')).join(''):'')
    +(mad?scowl(bare?82:62):s('M46 72C54 63 68 62 80 69M154 72C146 63 132 62 120 69','#00000078',9))
    +(worn==='none'?'':`<g transform="translate(0 6)">${eyes[worn]()}</g>`)
    +f('M100 120C111 120 119 126 119 133C119 143 110 149 100 153C90 149 81 143 81 133C81 126 89 120 100 120z','#ffb21f')+(mad?s('M87 143C94 134 106 134 113 143','#a34c00',5):f('M83 137C93 142 107 142 117 137C113 146 106 150 100 153C94 150 87 146 83 137z','#d9720b'))
    +(head?heads[head]():'')
}
/** Head and shoulders. */
const bust=(d,mad)=>d.dash?dashBust(d,mad):zipBust(d,mad)
function zipBust({bird:[,fur,hood],crest,head,hat,eyes:worn},mad) {
  const hidden=['goggles','dive-mask','sunglasses','star-glasses','heart-glasses'].includes(worn)
  return f('M8 236C8 176 44 150 100 150S192 176 192 236z',hood)+s('M78 176V204M122 176V204','#ffffffb0',6)
    +(hat?'':crest(fur))+f('M100 38C144 38 172 70 172 108C172 148 142 172 100 172S28 148 28 108C28 70 56 38 100 38z',fur)
    +f('M34 118l-14 12l20 2zM166 118l14 12l-20 2z',fur)
    +(hidden?'':mad?glare(96,fur):[68,132].map(x=>o(x,96,25,'#fff')+o(x+(x<100?5:-5),98,13,ink)+o(x+(x<100?10:0),92,4.5,'#fff')).join(''))
    +eyes[worn]()+(mad?scowl(hidden?60:64,14):'')
    +f('M100 108C116 108 126 116 126 126C126 140 112 150 100 158C88 150 74 140 74 126C74 116 84 108 100 108z','#ff9a1f')+(mad?s('M84 138C93 127 107 127 116 138','#a34c00',5):f('M80 132C92 138 108 138 120 132C114 144 106 152 100 158C94 152 86 144 80 132z','#d9660b'))
    +(head?heads[head]():'')
}
/** A round or square portrait. */
export const portrait=n=>{ const d=dress(n); return `<svg viewBox="0 0 200 200" aria-hidden="true">${d.back?backs[d.back]():r(0,0,200,200,0,d.bird[3])}<g transform="translate(19 34) scale(.81)">${bust(d)}</g></svg>` }
/** The bird alone, for standing at the bottom of a coloured panel. */
export const standing=n=>`<svg viewBox="-6 -24 212 224" aria-hidden="true">${bust(dress(n))}</svg>`
/** What is behind it, for filling that panel. */
export const scenery=(n,picture)=>{ const {back}=dress(n); return back&&picture?`<img src="${picture(back)}" alt="" decoding="async" draggable="false">`:back?`<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${backs[back]()}</svg>`:'' }
export const colour=n=>dress(n).bird[1]

/** From the waist up, wings crossed, ready to win. Looks to the right. */
export const fighter=n=>{
  const d=dress(n),[,fur,hood]=d.bird,wing=(x,y,t)=>`<g transform="translate(${x} ${y}) rotate(${t})">${[-26,0,26].map(a=>`<g transform="rotate(${a})">${e(20,0,23,9.5,fur)}</g>`).join('')}${o(2,0,15,fur)}</g>`
  const arm=(path,c)=>s(path,c,48)
  return `<svg viewBox="-36 -40 272 322" aria-hidden="true">${f('M-22 330C-30 214 22 154 100 154S230 214 222 330z',hood)}${f('M-22 330C-30 214 22 154 100 154S230 214 222 330z','#00000014')}${bust(d,true)}`
    +wing(150,226,-24)+arm('M8 216C14 262 62 262 128 236',hood)+arm('M8 216C14 262 62 262 128 236','#00000024')
    +s('M192 220C186 272 136 274 74 250','#00000026',58)+wing(48,240,204)+arm('M192 214C186 264 136 266 72 244',hood)+s('M88 226L76 266M118 218L132 232','#0000002e',5)+'</svg>'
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
  :`<svg viewBox="${{bow:'92 6 96 84',hibiscus:'102 8 84 84',headphones:'4 0 192 148','party-hat':'20 -36 160 108','chef-hat':'20 -36 160 108'}[id]??(part==='head'?'14 -34 172 128':'16 36 168 116')}" aria-hidden="true">${(part==='head'?heads:eyes)[id]()}</svg>`
