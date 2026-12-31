import {r,o,p,l,g,star,turn as spin} from './draw.js'
import {art} from './topic-art.js'
import {asset} from '../public/lobby.js'
import {tiles} from './crayon-tiles.js'
// One picture per category, all drawn from the same few plain shapes on a 200 grid.
// Colours come from the page: a = light, b = accent, c = dark, d = white.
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
Lifestyle:p('M8 66h82v30a41 41 0 0 1-82 0z','c')+p('M110 66h82v30a41 41 0 0 1-82 0z','c')+l('M8 66C60 58 140 58 192 66','c',14)+l('M28 84v12M130 84v12','d',9),
Logos:r(12,12,82,82,'a',22)+o(147,53,41,'b')+p('M53 106L96 186H10z','c')+r(106,106,82,82,'d',41)
}
Object.assign(shapes,{
Daily:turn(12,a=>`<rect x="92" y="2" width="16" height="40" rx="8" class="b" transform="rotate(${a} 100 100)"/>`)+o(100,100,52,'a'),
Mixed:p('M118 6L32 112h50l-14 82l100-118h-56z','b'),
Challenges:p('M10 92L190 14l-42 172l-52-50z','a')+p('M190 14L96 136l-6 48l-22-62z','c'),
Party:p('M12 188L64 62l76 76z','a')+p('M38 125l37 37l-24 10l-23-23zM56 82l62 62l-21 9L47 103z','c')+l('M104 92c-6-34 10-60 44-72M120 104c22-26 44-26 66-14','b',11)+o(96,34,13,'d')+o(168,54,11,'c')+o(176,132,13,'d')+star(142,66,18,'b'),
Gift:r(34,98,132,86,'a',12)+r(86,98,28,86,'b')+'<g class="lid">'+p('M100 62C78 14 34 16 40 44C44 62 78 64 100 62zM100 62C122 14 166 16 160 44C156 62 122 64 100 62z','b')+p('M88 56C76 36 58 34 60 44C62 52 76 56 88 56zM112 56C124 36 142 34 140 44C138 52 124 56 112 56z','c')+r(22,62,156,42,'a',12)+r(86,62,28,42,'b')+r(34,102,132,7,'c')+'</g>',
Rankings:p('M52 16h96v48c0 38-20 60-48 60s-48-22-48-60z','a')+l('M54 34H22c0 38 12 54 38 56M146 34h32c0 38-12 54-38 56','a',13)+r(88,116,24,38,'a')+r(54,152,92,34,'c',9)+star(100,66,28,'b'),
Join:p('M26 44h148a12 12 0 0 1 12 12v24a20 20 0 0 0 0 40v24a12 12 0 0 1-12 12H26a12 12 0 0 1-12-12v-24a20 20 0 0 0 0-40V56a12 12 0 0 1 12-12z','a')+l('M126 62v14M126 93v14M126 124v14','c',9)+star(72,102,32,'b'),
Saved:p('M44 12h112a12 12 0 0 1 12 12v164l-68-46l-68 46V24a12 12 0 0 1 12-12z','a')})
// The crayon pictures are flat images made by scripts/tiles.ts. web/live-crayon.js swaps in the moving drawing on hover.
const tile=name=>`<img class="shape crayon" src="${asset(`art/tiles/${name}.webp`)}" data-live="${name}" alt="" width="384" height="384" loading="lazy" decoding="async" draggable="false">`
const category=name=>'category-'+name.toLowerCase().replaceAll(' ','-')
/** A topic's own picture. A few topics are their whole category, and a new topic borrows it until it is drawn. */
export const topicArt=(id,name)=>tiles.has(id)?tile(id):art[id]?svg(art[id]):shape(name)
export const svg=inside=>`<svg class="shape" viewBox="0 0 200 200" aria-hidden="true">${inside}</svg>`
export const shape=name=>drawn(name)??(tiles.has(category(name))?tile(category(name)):svg(shapes[name]))
/** One of the app's own pictures (Party, Gift, Streak, Climb…) by name, once it has been drawn in crayon. */
export const drawn=name=>{ const id='ui-'+name.toLowerCase(); return tiles.has(id)?tile(id):undefined }
/** What stands behind the bird at Home for a suggestion that isn't a topic. */
export const vista=name=>`<img src="${asset(`art/scenes/${name.toLowerCase()}.webp`)}" alt="" decoding="async" draggable="false">`
// bg, ink on it, then the picture's light, accent and dark
export const palette={
Gift:['#ff5a64','#3b0009','#fff','#ffd23f','#b81f3a'],Party:['#ff5c8a','#3d0018','#ffd7e3','#ffd23f','#7a0f3a'],Rankings:['#ffc928','#3b2600','#fff6dc','#ff6b3d','#7a4300'],Join:['#2fc27d','#00301b','#d9fbe8','#ffd23f','#0b5c38'],
World:['#1f6bff','#fff','#9cc4ff','#ffd23f','#0b2f8a'],India:['#ff8f1f','#3a1700','#fff0d6','#ffc94d','#0e7a4c'],
'TV shows':['#8f2b74','#fff','#ffb3dc','#ffd23f','#3d0a31'],Movies:['#d9232e','#fff','#ffd9c9','#ffd23f','#5a0610'],
Music:['#ff7fb0','#4a0024','#ffd3e4','#ffd23f','#4a0024'],Gaming:['#4b3fe0','#fff','#c9c4ff','#ff7a59','#1c1470'],
Sports:['#08803f','#fff','#b8f0c8','#ff9a3d','#04401f'],Politics:['#23417f','#fff','#d5e2ff','#8fb2ff','#0f2352'],
Science:['#1fc8b4','#00312c','#c4fff3','#ff6b57','#00514a'],Tech:['#9ccdf0','#0c2c42','#e3f4ff','#ffb400','#174a6c'],
Business:['#b9dd3f','#233000','#f1ffc2','#ffc21a','#3f5600'],Food:['#ffc928','#3b2600','#fff1c0','#e8432f','#5c2a00'],
Comedy:['#ff6f4f','#3d0c00','#ffe0d6','#ffd23f','#5e1500'],Arts:['#f3b4d0','#46102b','#5cb8ff','#ff5d49','#46102b'],
Lifestyle:['#45b8f5','#00263d','#d8f2ff','#ffd23f','#003e63'],Logos:['#e0457b','#fff','#ffd0df','#ffd23f','#5a0a2b'],
// Not categories, but they fill the screen in the same way
Daily:['#ffb81f','#3b2200','#fff3cf','#ffdf7a','#7a4300'],Mixed:['#7a3be8','#fff','#d8c4ff','#ffd23f','#33107a'],Challenges:['#0f8f9c','#fff','#c9f5f7','#ffd23f','#04474f'],Saved:['#3a3a46','#fff','#ffd23f','#ffd23f','#17171d'],
// What an empty or failed page shows
Matches:['#2a63dc','#fff','#b9d0ff','#ffd23f','#1b2468'],Offline:['#9ccdf0','#0c2c42','#e3f4ff','#ffc928','#1b2468'],Friends:['#ff5c8a','#3d0018','#ffd7e3','#ffd23f','#7a0f3a'],Hidden:['#ffc928','#3b2600','#fff6dc','#e8432f','#4f2612']}
export const paint=n=>{const [bg,ink,a,b,c]=palette[n];return `--bg1:${bg};--ink:${ink};--sa:${a};--sb:${b};--sc:${c}`}
