// Things that turn up in more than one Learn picture.
import {Y,INK,RED,CORAL,OR,GR,DG,BL,NAVY,CR,BR,WH,GY,SK,PU,range,st,p,r,o,ring,t,lines,g,clip,sh,hi} from './kit.js'

export const scooter=()=>st('M-26 14C-26 2 -18 -2 -10 -2H-2C2 -2 4 4 6 10H13L18 -10',RED,7)+p('M-28 6C-26 -4 -16 -6 -4 -5L-2 8H6L8 14H-28z',RED)+p('M-24 -7H-3C-1 -7 -1 -3 -3 -3H-24C-27 -3 -27 -7 -24 -7z',INK)+st('M14 -14l6 3M17 -11L22 12',INK,2.500)+st('M12 -15h6',INK,3)+o(20,-7,3,Y)+[-18,22].map(x=>o(x,14,7.500,INK)+o(x,14,4,GY)+o(x,14,1.500,INK)).join('')+hi('M-23 0C-19 -2.500 -14 -3 -9 -2.500')+st('M-30 10l-3 1',GY,2)
/** A letter or number in a dark disc, to name one part of a picture. */
export const badge=(x,y,s,c=NAVY,a=6.500)=>o(x,y,a,c)+t(x,y+a*.52,s,a*1.450,WH)
export const coin=(x,y,a=7)=>o(x+.6,y+1,a,'#a86f0c')+o(x,y,a,Y)+ring(x,y,a*.72,'#d39c14',a*.13)+st(`M${x-a*.3} ${y-a*.36}h${a*.6}M${x-a*.3} ${y-a*.08}h${a*.6}M${x-a*.1} ${y-a*.36}c${a*.42} 0 ${a*.42} ${a*.5} 0 ${a*.5}h${-a*.14}l${a*.36} ${a*.36}`,BR,a*.12)+hi(`M${x-a*.75} ${y-a*.35}c${a*.1} ${-a*.2} ${a*.2} ${-a*.35} ${a*.4} ${-a*.45}`,a*.16,.9)
/** Coins seen from the side, one on another. */
export const stack=(x,y,n,a=9)=>range(n,i=>r(x-a,y-(i+1)*4,a*2,4.200,i%2?'#e5ad1c':Y,1.500)+st(`M${x-a+2} ${y-i*4-1.800}h${a*.8}`,'#fff0a8',.9)+st(`M${x+a*.3} ${y-i*4-3}v2M${x+a*.6} ${y-i*4-3}v2`,'#b57f0e',.7))
export const note=(x,y,w,c='#7cc29a',a=0)=>`<g transform="translate(${x} ${y}) rotate(${a})">${r(-w/2,-w*.24,w,w*.48,c,1.500)}${r(-w/2+2,-w*.24+2,w-4,w*.48-4,'none',1,`stroke="${WH}" stroke-width=".9" opacity=".8"`)}${o(0,0,w*.13,WH,w*.13,'opacity=".75"')}${st(`M${-w*.38} ${-w*.08}h${w*.14}M${w*.24} ${w*.08}h${w*.14}`,DG,1.100)}</g>`
/** A paper slip with a curled corner, held by a pin or a magnet. */
export const slip=(x,y,w,h,c=CR,pin=RED,tilt=0)=>`<g transform="rotate(${tilt} ${x+w/2} ${y+h/2})">`+r(x+1.500,y+2.500,w,h,INK,1,'opacity=".2"')+p(`M${x} ${y}h${w}v${h-7}l-7 7H${x}z`,c)+p(`M${x+w} ${y+h-7}l-7 7v-7z`,INK,'opacity=".18"')+(pin?o(x+w/2+.7,y+4.500,3.600,INK,3.600,'opacity=".25"')+o(x+w/2,y+3.500,3.600,pin)+hi(`M${x+w/2-1.500} ${y+2.300}h1`,1.200):'')+'</g>'
/** A steel fridge door. */
export const fridge=()=>r(0,0,180,120,'#a9d3dc')+r(0,0,180,120,WH,0,'opacity=".18"')+st('M0 13H180','#7fb0bb',2.500)+r(168,26,5,58,'#6f95a0',2.500)+hi('M169.500 30v40',1.400)+hi('M8 24C6 50 7 80 9 104',2.500,.4)
/** A round clay pot about 40 wide and 40 tall, standing on 0. */
export const pot=(c='#c9683a',d='#93431f',l='#e89566')=>o(0,0,15,INK,2.500,'opacity=".18"')+p('M-9 -36C-8 -31 -11 -30 -15 -26C-23 -18 -19 -3 -10 0H10C19 -3 23 -18 15 -26C11 -30 8 -31 9 -36z',c)+p('M7 -30C10 -30 11 -30 15 -26C23 -18 19 -3 10 0H3C13 -5 16 -20 7 -30z',d)+o(0,-37,12,c,3.600)+o(0,-37.300,9,'#4a1f10',2.300)+st('M-17 -19C-8 -15.500 8 -15.500 17 -19',l,1.600)+range(6,i=>st(`M${-12.500+i*5} ${-12.500+Math.abs(i-2.500)*-.5}l1.500 3l1.500 -3`,l,1.100))+hi('M-14.500 -21C-17 -16 -16.500 -11 -15 -8',1.900,.5)
/** An open hand lying flat, palm up, about 60 wide. Fingers point right. */
export const palm=(c=SK,d='#8d5429')=>p('M-46 -8C-30 -13 -20 -14 -8 -13C2 -13 8 -11 10 -8V11C4 15 -6 16 -16 14C-28 12 -38 11 -46 11z',c)+st('M4 -9L33 -13M6 -3.500L40 -4.500M6 2.500L38 4M4 8.500L30 12',c,6.200)+st('M8 -6.200L31 -9M9 -.5L36 -.5M8 5.600L31 8M18 -13v4M27 -14.500v4M22 -6v4M32 -6.200v4M21 1v4M30 1.500v4M16 8.500v3.500M23 9.500v3.500',d,.9)+st('M-18 -11C-10 -20 0 -21 9 -19',c,6.600)+st('M-12 -10C-8 -4 -8 3 -14 9M-4 -7C-4 0 -2 4 2 8',d,1.200)+sh('M-46 5C-34 6 -20 11 -8 11C0 11 6 10 10 7V11C4 15 -6 16 -16 14C-28 12 -38 11 -46 11z',.18)+st('M-2 -9C2 -6 6 -6 9 -7M-14 4C-10 0 -8 -4 -8 -9',d,.9)
/** Four small pictures in a square, each with its letter. `s` are drawn in a box 84 by 54. */
export const four=(back,s)=>s.map((v,i)=>{const x=4+i%2*88,y=4+(i>>1)*58;return r(x+1.500,y+2.500,84,54,INK,5,'opacity=".18"')+clip(r(x,y,84,54,WH,5),r(x,y,84,54,back[i])+g(x,y,1,v))+badge(x+9,y+9,'ABCD'[i],NAVY,6)}).join('')
/** A tree with a trunk, about 60 tall, standing on 0. */
export const tree=(c=GR,d=DG)=>p('M-3 0C-2 -10 -3 -18 -6 -26L-2 -22L0 -30L2 -22L7 -27C4 -18 3 -10 5 0z',BR)+o(-11,-34,13,d,11)+o(11,-35,13,d,11)+o(0,-45,15,c,13)+o(-7,-38,9,c,7)+hi('M-8 -51c2 -3 5 -4 8 -4',1.600,.4)+st('M-14 -35c3 2 5 2 8 0M6 -34c3 2 5 2 8 0M2 -44c3 2 5 2 8 0','#0a5c30',1.200)
