// Shared shapes for the pictures in Learn questions. Every picture is 180 by 120.
// Lettering is written with `t` and drawn crisp over the crayon texture (scripts/drawings.ts), so small numbers stay readable.
export const W=180,H=120
export const Y='#f5c234',INK='#1c1a1f',RED='#e03a2a',CORAL='#ff6a4d',OR='#ff9a3c',GR='#2f9a55',DG='#0b8040',BL='#4aa8f0',NAVY='#1b2468',CR='#fff7ea',BR='#6b3a22',WH='#ffffff',GY='#b9b4c0',SK='#b9794a',PU='#8a3fc7'
export const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
export const st=(d,c=INK,w=2,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`
export const p=(d,c,x='')=>`<path d="${d}" fill="${c}" ${x}/>`
export const r=(x,y,w,h,c,q=0,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${c}" ${e}/>`
export const o=(x,y,a,c,b=a,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" ${e}/>`
export const ring=(x,y,a,c,w=2,e='')=>`<circle cx="${x}" cy="${y}" r="${a}" fill="none" stroke="${c}" stroke-width="${w}" ${e}/>`
export const t=(x,y,s,z=8,c=INK,a='middle',w=700,e='')=>`<text x="${x}" y="${y}" font-size="${z}" fill="${c}" text-anchor="${a}" font-weight="${w}" ${e}>${s}</text>`
export const lines=(x,y,list,z=8,c=INK,a='middle',gap=z*1.25,w=700)=>list.map((s,i)=>t(x,y+i*gap,s,z,c,a,w)).join('')
export const g=(x,y,k,s,a=0)=>`<g transform="translate(${x} ${y})${a?` rotate(${a})`:''} scale(${k})">${s}</g>`
let n=0
export const clip=(shape,s)=>{const id='c'+n++;return `<clipPath id="${id}">${shape}</clipPath><g clip-path="url(#${id})">${s}</g>`}
/** The shaded side and the highlight that every solid thing gets. */
export const sh=(d,a=.16)=>p(d,INK,`opacity="${a}"`)
export const hi=(d,w=1.6,a=.6)=>st(d,WH,w,`opacity="${a}"`)
/** The same loose numbers every time, so a picture never changes by itself. */
export const dice=(seed=7)=>()=>(seed=(seed*16807)%2147483647)/2147483647
/** A smooth line through points. */
export const curve=pts=>pts.map(([x,y],i)=>{
  if(!i)return `M${x} ${y}`
  const a=pts[i-2]??pts[i-1],b=pts[i-1],c=pts[i+1]??[x,y],f=v=>+v.toFixed(1)
  return `C${f(b[0]+(x-a[0])/6)} ${f(b[1]+(y-a[1])/6)} ${f(x-(c[0]-b[0])/6)} ${f(y-(c[1]-b[1])/6)} ${x} ${y}`
}).join('')
export const card=(x,y,w,h,c=CR,q=5)=>r(x+1.500,y+3,w,h,INK,q,'opacity=".2"')+r(x,y,w,h,c,q)
export const phone=(x,y,w,h,inside='',screen=CR)=>r(x+2,y+3,w,h,INK,8,'opacity=".2"')+r(x,y,w,h,INK,8)+clip(r(x+3,y+3,w-6,h-6,WH,5.5),r(x+3,y+3,w-6,h-6,screen)+inside)+r(x+w/2-7,y+4.500,14,3,INK,1.500)+hi(`M${x+1.500} ${y+12}v${h*.3}`,1,.4)
/** A speech bubble with its tail at the bottom: l, r or c. */
export const bub=(x,y,w,h,c=WH,tail='l',q=6)=>{const k=tail==='l'?x+7:tail==='r'?x+w-13:x+w/2-3;return r(x+1,y+2,w,h,INK,q,'opacity=".16"')+p(`M${k} ${y+h-2}h9l${tail==='r'?'2':'-7'} 8z`,c)+r(x,y,w,h,c,q)}
export const table=(y,c='#c98247',d='#a5622f')=>r(0,y,180,120-y,c)+r(0,y,180,3,'#e0a067')+st(`M12 ${y+12}h50M88 ${y+9}h64M34 ${y+22}h90M130 ${y+27}h40`,d,1.3)
export const star=(x,y,a,c=Y)=>p(Array.from({length:10},(_,i)=>{const b=i%2?a*.45:a,u=Math.PI*(i/5-.5);return `${i?'L':'M'}${(x+b*Math.cos(u)).toFixed(1)} ${(y+b*Math.sin(u)).toFixed(1)}`}).join('')+'z',c)
export const tick=(x,y,k=1,c=GR)=>o(x,y,6*k,c)+st(`M${x-2.800*k} ${y}l2 ${2.300*k}l${3.600*k} ${-4.500*k}`,WH,1.700*k)
export const arrow=(x1,y1,x2,y2,c=INK,w=2.5,s=5)=>{const a=Math.atan2(y2-y1,x2-x1),q=b=>`${(x2-s*Math.cos(a+b)).toFixed(1)} ${(y2-s*Math.sin(a+b)).toFixed(1)}`;return st(`M${x1} ${y1}L${x2} ${y2}M${q(.6)}L${x2} ${y2}L${q(-.6)}`,c,w)}
/** A bar chart. `vals` are [label, value, colour]; values are written on the bars, and `low` drops every second label a line. */
export const bars=({x,y,w,h,min=0,max,ticks,vals,unit='',low=false,z=7,wide=.6})=>{
  const at=v=>y+h-(v-min)/(max-min)*h,s=w/vals.length
  return ticks.map(v=>st(`M${x} ${at(v)}h${w}`,'#d9cfc0',1)+t(x-3,at(v)+2.200,v,6.500,'#5c5966','end')).join('')
    +vals.map(([l,v,c],i)=>{const bx=x+s*i+s*(1-wide)/2,bw=s*wide,by=at(v);return (v>min?r(bx,by,bw,y+h-by,c)+sh(`M${bx+bw*.72} ${by}h${bw*.28}V${y+h}h${-bw*.28}z`)+hi(`M${bx+2.500} ${by+3}v${Math.max(0,Math.min(10,y+h-by-6))}`):'')
      +t(bx+bw/2,by-2.500,v+unit,z+.5)+t(bx+bw/2,y+h+9.500+(low&&i%2?z+.5:0),l,z,'#3b3944')}).join('')+st(`M${x} ${y-2}V${y+h}H${x+w}`,INK,1.8)
}

// Fruit, about 30 across around the origin.
export const leaf=(x,y,c=GR,a=0)=>g(x,y,1,p('M0 0C3 -7 10 -8 14 -5C11 1 5 3 0 0z',c)+st('M1 -.5C5 -3 8 -4 11 -4.500','#1f7a3e',.8),a)
export const mango=()=>p('M-17 7C-19 -1 -11 -6 -5 -10C2 -15 13 -15 17 -7C20 0 16 9 8 13C0 17 -14 17 -17 7z','#f8b52a')+p('M-5 -10C2 -15 13 -15 17 -7C19 -2 17.500 4 13 8.500C14 1 9 -7 -5 -10z','#e8583a')+p('M-5 -10C6 -9 13 -2 13 8.500C11 2 5 -5 -9 -7.500z','#f28a30')+sh('M-17 7C-12 13 2 13 13 8.500C11.500 10.500 10 12 8 13C0 17 -14 17 -17 7z')+hi('M-12 1C-10 -2 -7 -4 -4 -5',2)+st('M10 -13l1 -5',BR,2.200)+leaf(11,-16)
export const lemon=(c='#ffd93b',d='#e0ad10')=>p('M-15 0C-13 -2 -12 -4 -10 -7C-4 -12 5 -12 10 -7C12 -4 13 -2 16 0C13 2 12 4 10 7C5 12 -4 12 -10 7C-12 4 -13 2 -15 0z',c)+p('M12 3C9 9 1 12 -6 9.500C2 9.500 8 6 12 3z',d)+hi('M-7 -5C-4 -8 0 -8.500 3 -8')+o(-2,3,.8,d)+o(4,0,.8,d)+o(-6,1,.7,d)
export const lime=()=>lemon('#7ac142','#4f942a')
export const tomato=(c=RED)=>o(0,1,11,c,9.5)+sh('M10 -2C12 6 5 11 -3 10C5 9 9 4 10 -2z')+hi('M-7 -2C-6 -5 -4 -6 -2 -6')+p('M0 -7l-6 -2l4 -1.500l-1 -4l3.500 3l3 -3.500l0 4.500l5 1z',DG)
export const papaya=(c,d,seed='#d98a1c')=>p('M-16 1C-15 -8 -5 -10 4 -8C13 -7 18 -3 18 1C18 6 12 9 4 10C-6 11 -16 9 -16 1z',c)+p('M17 3C12 9 1 11 -8 9C3 8 10 6 17 3z',d)+hi('M-9 -4C-5 -6 1 -6 5 -5')+st('M-16 1l-4 -1',BR,2.500)+range(4,i=>o(-6+i*5,2-(i%2)*2,.7,seed))
// People, kept simple. `face` is about 30 tall around the origin.
export const face=({skin=SK,hair=INK,hat,glasses,beard,sad,look=0}={})=>o(0,1,11.5,skin,13)+o(-11.5,2,2.500,skin,3.200)+o(11.5,2,2.500,skin,3.200)+(beard?p('M-11.500 2C-11 14 -6 18 0 18C6 18 11 14 11.500 2C8 7 4 6 0 6C-4 6 -8 7 -11.500 2z',hair)+st('M-3 9.500C-1 11 1 11 3 9.500',CORAL,1.8):st(sad?'M-4 9.500C-2 7 2 7 4 9.500':'M-4 7.500C-2 10 2 10 4 7.500',BR,1.6))
  +p('M-12 0C-13 -11 -6 -15 1 -14.500C9 -14.500 13 -9 12 0C9 -3 8 -7 4 -8C-2 -5 -8 -6 -12 0z',hair)+o(-4.200+look,1,1.500,INK,1.8)+o(4.200+look,1,1.500,INK,1.8)+st('M0 2.500v2.500','#8d5429',1.3)
  +(glasses?ring(-4.600,1,4,NAVY,1.6)+ring(4.600,1,4,NAVY,1.6)+st('M-8.600 0h-3M8.600 0h3',NAVY,1.4):'')
  +(hat?p('M-9 -9C-9 -21 -5 -21 0 -19C5 -21 9 -21 9 -9z',hat)+p('M-17 -9C-8 -12 8 -12 17 -9C10 -5 -10 -5 -17 -9z',hat)+st('M-9 -11C-4 -13 4 -13 9 -11',CR,2)+hi('M-5 -17v3',1.4):'')
/** A child standing, about 70 tall, feet at 0. */
export const kid=({skin=SK,hair=INK,shirt=RED,pants=NAVY,cap,up,dress}={})=>o(0,1,13,INK,2.500,'opacity=".18"')+st('M-4 -22v19M4 -22v19',dress?skin:pants,6.500)+st('M-5 -1h-3M5 -1h3',CR,4)
  +st(`M-9 -39L-14 -26`,skin,4)+st(up?'M9 -39L16 -49':'M9 -39L14 -26',skin,4)+p(dress?'M-8 -44H8L13 -17H-13z':'M-9 -44H9L9 -20H-9z',shirt)+sh(dress?'M4 -44H8L13 -17H7z':'M4 -44H9V-20H4z')+st('M-9 -41l-3 7',shirt,5)+st(up?'M9 -41l3.500 -4':'M9 -41l3 7',shirt,5)
  +g(0,-54,.78,face({skin,hair})+(cap?p('M-12 -4C-13 -18 13 -18 12 -4z',cap)+p('M6 -7C14 -8 20 -6 20 -4C15 -3 9 -3 5 -4z',cap)+sh('M4 -14C10 -12 12 -8 12 -4H7z')+o(0,-14.500,1.500,WH):''))
export const cloud=(x,y,k,c=WH)=>g(x,y,k,o(0,0,9,c,7)+o(9,2,8,c,5)+o(-9,2,7,c,5))
export const flower=(x,y,a=3,c=OR)=>range(7,i=>o(x+a*.75*Math.cos(i*.9),y+a*.75*Math.sin(i*.9),a*.5,c))+o(x,y,a*.45,'#ffd35c')

// ---------- Drawings that move ----------
// A drawing can be a function of `t`, from 0 to 1. At 0 it is the picture in the question, and 1 must look like 0. It plays only after the answer, so it may show why the answer is right.
const TAU=Math.PI*2,f1=v=>+v.toFixed(1)
/** Goes out and comes back: 0, up to 1 halfway, and 0 again. */
export const hump=t=>(1-Math.cos(TAU*t))/2
export const wave=(t,k=1,a=0)=>Math.sin(TAU*(t*k+a))-Math.sin(TAU*a)
export const mix=(a,b,u)=>a+(b-a)*u
/** Scaled or turned about a point. */
export const about=(x,y,s,k=1,a=0,k2=k)=>`<g transform="translate(${x} ${y}) rotate(${f1(a)}) scale(${k.toFixed(3)} ${k2.toFixed(3)}) translate(${-x} ${-y})">${s}</g>`
export const at=(x,y,s,a=0)=>`<g transform="translate(${f1(x)} ${f1(y)})${a?` rotate(${f1(a)})`:''}">${s}</g>`
/** A closed smooth shape through points. */
export const blob=q=>q.map((_,i)=>{const n=q.length,[a,b,c,d]=[-1,0,1,2].map(k=>q[(i+k+n)%n]);return (i?'':`M${f1(b[0])} ${f1(b[1])}`)+`C${f1(b[0]+(c[0]-a[0])/6)} ${f1(b[1]+(c[1]-a[1])/6)} ${f1(c[0]-(d[0]-b[0])/6)} ${f1(c[1]-(d[1]-b[1])/6)} ${f1(c[0])} ${f1(c[1])}`}).join('')+'z'
/** Loose marks of the crayon, to give a large shape its material. */
export const grain=(x,y,w,h,n,c,seed=3,l=4,a=.35)=>{const d=dice(seed*7919);return range(n,()=>{const q=x+d()*w,v=y+d()*h;return st(`M${f1(q)} ${f1(v)}l${f1(l*(.5+d()))} ${f1((d()-.5)*2)}`,c,.9,`opacity="${a}"`)})}
