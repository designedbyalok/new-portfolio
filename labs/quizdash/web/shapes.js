// One picture per category, all drawn from the same few plain shapes on a 200 grid.
// Colours come from the page: a = light, b = accent, c = dark, d = white.
const r=(x,y,w,h,f,q=0,more='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" class="${f}" ${more}/>`
const o=(x,y,s,f,more='')=>`<circle cx="${x}" cy="${y}" r="${s}" class="${f}" ${more}/>`
const p=(d,f,more='')=>`<path d="${d}" class="${f}" ${more}/>`
const l=(d,f,w)=>`<path d="${d}" class="l${f}" stroke-width="${w}"/>`
const turn=(n,f)=>Array.from({length:n},(_,i)=>f(i*360/n)).join('')
const shapes={
World:o(100,100,88,'a')+l('M100 17v166M17 100h166','c',9)+l('M100 17c-58 46-58 120 0 166c58-46 58-120 0-166','c',9)+l('M31 58h138M31 142h138','c',9)+o(156,44,24,'b moon'),
India:turn(8,a=>`<ellipse cx="100" cy="50" rx="24" ry="44" class="${a%90?'b':'a'}" transform="rotate(${a} 100 100)"/>`)+o(100,100,30,'c')+o(100,100,13,'d'),
'TV shows':l('M66 14l34 38l34-38','c',10)+r(10,48,180,130,'c',30)+r(26,64,116,98,'a',18)+o(166,92,10,'b')+o(166,124,10,'d')+p('M68 88v50l42-25z','c'),
Movies:'<g transform="translate(8 15) scale(.92)">'+r(14,78,172,106,'a',16)+p('M14 78h172v-4a14 14 0 0 0-14-14H28a14 14 0 0 0-14 14z','c')+`<g transform="rotate(-14 20 60)">${r(14,26,172,34,'d',8)}${p('M44 26h26l-18 34H26zM94 26h26l-18 34H76zM144 26h26l-18 34h-26z','c')}</g>`+p('M82 108v48l42-24z','b')+'</g>',
Music:o(100,100,90,'c')+`<circle cx="100" cy="100" r="70" class="la" stroke-width="3" opacity=".5"/><circle cx="100" cy="100" r="54" class="la" stroke-width="3" opacity=".5"/>`+o(100,100,36,'b')+o(100,100,9,'d'),
Gaming:p('M58 50h84c32 0 50 30 54 78c2 26-10 40-26 40c-20 0-26-32-44-32H74c-18 0-24 32-44 32c-16 0-28-14-26-40c4-48 22-78 54-78z','a')+r(40,86,44,14,'c',5)+r(55,71,14,44,'c',5)+o(140,76,11,'b')+o(140,110,11,'c')+o(120,93,11,'d')+o(160,93,11,'d'),
Sports:o(100,100,88,'b')+l('M100 16v168M16 100h168','c',8)+l('M42 42c36 32 36 84 0 116M158 42c-36 32-36 84 0 116','c',8),
Politics:p('M100 12L190 70H10z','a')+o(100,50,11,'c')+r(16,70,168,16,'b',3)+[28,68,108,148].map(x=>r(x,94,24,62,'a',3)).join('')+r(10,162,180,24,'b',5),
Science:[0,60,120].map(a=>`<ellipse cx="100" cy="100" rx="90" ry="34" class="lc" stroke-width="10" transform="rotate(${a} 100 100)"/>`).join('')+o(100,100,22,'b')+o(190,100,12,'d')+o(55,22,12,'d')+o(55,178,12,'d'),
Tech:[52,86,120].map(x=>r(x,12,14,176,'c',6)+r(12,x,176,14,'c',6)).join('')+r(34,34,132,132,'c',24)+r(58,58,84,84,'a',14)+p('M108 68L80 106h18l-8 28l30-40h-18z','b'),
Business:r(14,120,46,66,'c',10)+r(76,82,46,104,'a',10)+r(138,34,46,152,'c',10)+o(37,66,30,'b')+o(37,66,17,'d'),
Food:l('M116 6L92 104M152 12L108 104','c',9)+p('M12 98h176c0 48-32 80-88 80s-88-32-88-80z','b')+l('M34 96c0-26 32-26 32 0M66 96c0-34 38-34 38 0M104 96c0-26 34-26 34 0','d',10)+r(6,92,188,18,'c',9)+r(66,174,68,14,'c',7),
Comedy:`<g transform="rotate(38 100 100)">${p('M78 92h44l-10 100a8 8 0 0 1-8 7h-8a8 8 0 0 1-8-7z','c')}${o(100,52,48,'a')}${l('M54 38h92M54 66h92M84 8v88M116 8v88','c',5)}${r(66,84,68,20,'b',10)}</g>`,
Arts:p('M100 14c52 0 90 34 90 78c0 34-26 46-50 46c-18 0-26 8-20 24c5 14-4 26-24 26C48 188 10 150 10 102C10 52 50 14 100 14z','d')+o(62,72,17,'b')+o(110,50,17,'c')+o(152,82,17,'a')+o(50,122,17,'c')+o(88,152,13,'b'),
Lifestyle:p('M8 66h82v30a41 41 0 0 1-82 0z','c')+p('M110 66h82v30a41 41 0 0 1-82 0z','c')+l('M8 66C60 58 140 58 192 66','c',14)+l('M28 84v12M130 84v12','d',9)
}
Object.assign(shapes,{
Daily:turn(12,a=>`<rect x="92" y="2" width="16" height="40" rx="8" class="b" transform="rotate(${a} 100 100)"/>`)+o(100,100,52,'a'),
Mixed:p('M118 6L32 112h50l-14 82l100-118h-56z','b'),
Challenges:p('M10 92L190 14l-42 172l-52-50z','a')+p('M190 14L96 136l-6 48l-22-62z','c'),
Saved:p('M44 12h112a12 12 0 0 1 12 12v164l-68-46l-68 46V24a12 12 0 0 1 12-12z','a')})
// Topics with a picture of their own
const own={
flags:r(26,10,14,184,'c',7)+p('M40 22h138l-30 38l30 38H40z','b')+p('M40 22h46v76H40z','a')+o(33,14,13,'d'),
geography:p('M4 176L78 46l74 130z','c')+p('M78 46l24 42l-24 14l-24-14z','d')+p('M86 176l52-86l54 86z','a')+o(152,44,24,'b'),
history:p('M34 14h132v26H34z','b')+p('M50 48h100v106H50z','a')+l('M75 56v90M100 56v90M125 56v90','c',8)+r(34,160,132,28,'b'),
capitals:p('M100 192C48 128 34 108 34 78a66 66 0 0 1 132 0c0 30-14 50-66 114z','b')+o(100,78,30,'d'),
space:o(100,100,58,'b')+p('M46 80a58 58 0 0 1 108 0z','a')+'<ellipse cx="100" cy="104" rx="94" ry="24" class="ld" stroke-width="11" transform="rotate(-18 100 104)"/>'+p('M46 122a58 58 0 0 0 108-42z','b')+o(30,34,9,'d')+o(168,172,7,'d'),
nature:p('M100 190C30 160 20 80 34 20c70 6 132 50 128 118c-2 28-26 52-62 52z','a')+l('M58 52c30 40 44 78 46 136M78 88l4-34M92 122l44-10','c',9),
elements:r(14,14,80,80,'a',14)+r(106,14,80,80,'b',14)+r(14,106,80,80,'c',14)+r(106,106,80,80,'d',14),
football:o(100,100,88,'d')+p('M100 66l33 24l-13 39H80L67 90z','c')+l('M100 66V22M133 90l42-16M120 129l27 36M80 129l-27 36M67 90L25 74','c',8),
cricket:`<g transform="rotate(40 100 100)">${r(74,58,52,136,'a',16)}${r(88,2,24,62,'c',10)}</g>`+o(152,150,30,'b')+l('M134 134c14 6 26 18 32 34','d',5),
albums:r(14,28,130,144,'a',12)+`<circle cx="140" cy="100" r="50" class="c"/>`+o(140,100,16,'b')+r(14,28,112,144,'a',12)+o(70,100,28,'b'),
cars:p('M12 128c0-22 10-30 32-32l22-38c4-8 10-10 18-10h40c10 0 16 4 22 12l22 36c18 4 24 14 24 32v16H12z','b')+p('M74 66h22v28H58zM106 66h18l20 28h-38z','a')+o(56,146,24,'c')+o(148,146,24,'c')+o(56,146,9,'d')+o(148,146,9,'d'),
lego:r(20,70,160,110,'b',10)+r(42,44,44,30,'b',6)+r(114,44,44,30,'b',6)+r(20,150,160,30,'c',10)}
/** A topic's picture: its own if it has one, otherwise its own close-up of the category's, so no two neighbours look alike. */
export const topicArt=(id,name)=>{if(own[id])return `<svg class="shape" viewBox="0 0 200 200" aria-hidden="true">${own[id]}</svg>`
  let h=7;for(const c of id)h=(h*31+c.charCodeAt())>>>0
  const w=84+h%28,x=50-w/2+(h>>>4)%40+30,y=50-w/2+(h>>>9)%40+30
  return `<svg class="shape crop ${["","dark"][(h>>>17)&1]}" viewBox="${x} ${y} ${w} ${w}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="rotate(${[0,-20,24,-38,45][(h>>>13)%5]} 100 100)">${shapes[name]}</g></svg>`}
/** Behind the bird: the topic's own picture, or the category's. */
export const scene=(id,name)=>['space','football'].includes(id)?topicArt(id,name):shape(name)
export const shape=name=>`<svg class="shape" viewBox="0 0 200 200" aria-hidden="true">${shapes[name]}</svg>`
// bg, ink on it, then the picture's light, accent and dark
export const palette={
World:['#1f6bff','#fff','#9cc4ff','#ffd23f','#0b2f8a'],India:['#ff8f1f','#3a1700','#fff0d6','#ffc94d','#0e7a4c'],
'TV shows':['#8f2b74','#fff','#ffb3dc','#ffd23f','#3d0a31'],Movies:['#d9232e','#fff','#ffd9c9','#ffd23f','#5a0610'],
Music:['#ff7fb0','#4a0024','#ffd3e4','#ffd23f','#4a0024'],Gaming:['#4b3fe0','#fff','#c9c4ff','#ff7a59','#1c1470'],
Sports:['#08803f','#fff','#b8f0c8','#ff9a3d','#04401f'],Politics:['#23417f','#fff','#d5e2ff','#8fb2ff','#0f2352'],
Science:['#1fc8b4','#00312c','#c4fff3','#ff6b57','#00514a'],Tech:['#9ccdf0','#0c2c42','#e3f4ff','#ffb400','#174a6c'],
Business:['#b9dd3f','#233000','#f1ffc2','#ffc21a','#3f5600'],Food:['#ffc928','#3b2600','#fff1c0','#e8432f','#5c2a00'],
Comedy:['#ff6f4f','#3d0c00','#ffe0d6','#ffd23f','#5e1500'],Arts:['#f3b4d0','#46102b','#5cb8ff','#ff5d49','#46102b'],
Lifestyle:['#45b8f5','#00263d','#d8f2ff','#ffd23f','#003e63'],
// Not categories, but they fill the screen in the same way
Daily:['#ffb81f','#3b2200','#fff3cf','#ffdf7a','#7a4300'],Mixed:['#7a3be8','#fff','#d8c4ff','#ffd23f','#33107a'],Challenges:['#0f8f9c','#fff','#c9f5f7','#ffd23f','#04474f'],Saved:['#3a3a46','#fff','#ffd23f','#ffd23f','#17171d']}
export const paint=n=>{const [bg,ink,a,b,c]=palette[n];return `--bg1:${bg};--ink:${ink};--sa:${a};--sb:${b};--sc:${c}`}
