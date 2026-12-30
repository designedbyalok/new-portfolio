// What stands behind a result, an invitation, a countdown and a party, on any page colour. scripts/backdrops.ts renders these.
// Grey is the page's own colour: lighter greys become white over the page, darker ones a shade of it. Real colours stay, so keep them few and small.
// The canvas is 400 x 400 and about 720 points wide on screen, so a phone sees x 90 to 310. The bird stands at x 160 to 240: keep that calm.
// Pastel and simple, on purpose: no outlines, no hatching, nothing dark. These sit behind words and a bird, so they stay hazy.
// Hills cover everything below y 372. A name ending in -air is the part that floats.
import {part,st,fill,box,rr,ell,poly,cloud,range,R} from './kit.js'
const W3='#f0f0f0',W2='#d2d2d2',W1='#b6b6b6',W0='#9e9e9e',D1='#6c6c6c',D2='#5a5a5a',D3='#4e4e4e'
const RED='#ffa294',DEEP='#f78f81',SUN='#ffdd85',GLOW='#fff0bd',LIT='#ffbcb0'
const n1=n=>+n.toFixed(1),G=374
const P=(d,c,o={})=>part(d,c,{...o,ink:0})
/** String, rope and cord: a pale chalk line, never a dark one. */
const ink=(d,w=1)=>st(d,W2,Math.max(1.3,w*1.3))
const drift=(x,y,a,c=W1,d=W0)=>part(cloud(x,y,a,a*.3,9),c,{ink:0,wax:W2})+st(`M${n1(x-a*.7)} ${n1(y+a*.16)}q${n1(a*.7)} ${n1(a*.12)} ${n1(a*1.4)} 0`,d,1.6)
const bush=(x,y,a,b=a*.7,c=D1)=>part(cloud(x,y,a,b,8),c,{ink:0,wax:D2})+range(6,i=>st(`M${n1(x-a*.7+i*a*.26)} ${n1(y-b*R(-.1,.6))}l1.6-2.6`,W0,1.4))
const tree=(x,y,s=1)=>P(`M${x-2.4*s} ${y+8}L${x-1.6*s} ${y-26*s}H${x+1.6*s}L${x+2.4*s} ${y+8}Z`,D2,{ink:.7})+part(cloud(x,y-38*s,17*s,19*s,9),D1,{ink:0,wax:D2})+range(9,i=>st(`M${n1(x+s*R(-12,9))} ${n1(y-s*R(26,50))}l${n1(2*s)} ${n1(-3.4*s)}`,i%3?W0:W1,1.5))
const flag=(x,y,w,h,c,d)=>P(`M${x} ${y}Q${x+w*.3} ${y-h*.2} ${x+w*.55} ${y+h*.08}T${x+w} ${y+h*.05}L${x+w*.8} ${y+h*.5}L${x+w} ${y+h}Q${x+w*.7} ${y+h*.8} ${x+w*.5} ${y+h}T${x} ${y+h}Z`,c,{on:fill(box(x,y+h*.62,w,h),d,.7)})
const sag=(a,b,s,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+4*s*t*(1-t)]
/** Triangular flags on a string between two points. */
const bunting=(a,b,s,n,cs=[RED,W3,SUN])=>ink(`M${a[0]} ${a[1]}Q${(a[0]+b[0])/2} ${(a[1]+b[1])/2+2*s} ${b[0]} ${b[1]}`,1.1)+range(n,i=>{const [x,y]=sag(a,b,s,(i+.25)/n),[X,Y]=sag(a,b,s,(i+.85)/n);return P(poly([n1(x),n1(y)],[n1(X),n1(Y)],[n1((x+X)/2-(Y-y)*.4),n1((y+Y)/2+(X-x)*1.05)]),cs[i%cs.length],{ink:.6})})
const star=(x,y,r,c=W3)=>fill(poly(...Array.from({length:8},(_,i)=>{const a=i*Math.PI/4-Math.PI/2,k=i%2?r*.36:r;return [n1(x+k*Math.cos(a)),n1(y+k*Math.sin(a))]})),c)

// ---- a fair ----
const tent=(x,w,top,base)=>{const e=top+(base-top)*.45,L=x-w/2,q=w/6
  return P(`M${L+4} ${e}L${L+2} ${base+16}H${x+w/2-2}L${x+w/2-4} ${e}Z`,W2,{on:range(3,i=>fill(box(n1(L+q*(i*2+.5)),e,n1(q),60),W0))+fill(`M${x-7} ${base+16}Q${x-6} ${e+14} ${x} ${e+8}Q${x+6} ${e+14} ${x+7} ${base+16}Z`,D2),hatch:'r'})
    +P(`M${x} ${top}Q${x-w*.16} ${e-15} ${L} ${e}Q${x} ${e+6} ${x+w/2} ${e}Q${x+w*.16} ${e-15} ${x} ${top}Z`,W3,{on:[-1,0,1].map(i=>fill(`M${x} ${top}Q${n1(x+i*q*1.4-q*.4)} ${e-13} ${n1(x+i*q*2-q/2)} ${e+7}H${n1(x+i*q*2+q/2)}Q${n1(x+i*q*1.4+q*.4)} ${e-13} ${x} ${top}Z`,i?RED:RED)).join(''),hatch:'r'})
    +range(6,i=>P(`M${n1(L+i*q)} ${n1(e+(i%5?2.4:.6))}h${n1(q)}q-1 7 ${n1(-q/2)} 7t${n1(-q/2)}-7Z`,i%2?W3:SUN,{ink:.6}))+ink(`M${x} ${top}v-13`,1)+flag(x,top-13,12,7,SUN,'#ffd06b')}
const wheel=(x,y,r)=>{const n=10,at=(i,k=r)=>[n1(x+k*Math.cos(i*Math.PI*2/n+.2)),n1(y+k*Math.sin(i*Math.PI*2/n+.2))]
  return P(poly([x-3,y],[x+3,y],[x+24,G+16],[x+18,G+16]),W1,{ink:.7})+P(poly([x-3,y],[x+3,y],[x-18,G+16],[x-24,G+16]),W2,{ink:.7})+st(`M${x-14} ${y+36}H${x+14}`,W2,2.4)
    +range(n,i=>{const [a,b]=at(i);return st(`M${x} ${y}L${a} ${b}`,W2,1.3)})+st(ell(x,y,r),W3,3)+ink(ell(x,y,r+1.8),.7)+st(ell(x,y,r-7),W2,1.4)
    +range(n,i=>{const [a,b]=at(i),c=[RED,W3,SUN,W3][i%4];return P(`M${a-6} ${b+3}h12q0 9-6 9t-6-9Z`,c,{ink:.7,hatch:'r'})+st(`M${a-5} ${b+3}L${a} ${b-3}L${a+5} ${b+3}`,D3,.9)+P(`M${a-6.5} ${b-1.5}Q${a} ${b-8} ${a+6.5} ${b-1.5}Z`,c,{ink:.6})})
    +P(ell(x,y,6),SUN,{ink:.8})+fill(ell(x-1.5,y-1.5,2),GLOW)}
const balloon=(x,y,r,c,d)=>ink(`M${n1(x-r*.42)} ${n1(y+r*.95)}L${n1(x-r*.22)} ${n1(y+r*1.62)}M${n1(x+r*.42)} ${n1(y+r*.95)}L${n1(x+r*.22)} ${n1(y+r*1.62)}`,.8)
  +P(`M${x} ${n1(y-r)}Q${n1(x+r*1.12)} ${n1(y-r)} ${n1(x+r)} ${n1(y+r*.1)}Q${n1(x+r*.86)} ${n1(y+r*.66)} ${n1(x+r*.42)} ${n1(y+r)}H${n1(x-r*.42)}Q${n1(x-r*.86)} ${n1(y+r*.66)} ${n1(x-r)} ${n1(y+r*.1)}Q${n1(x-r*1.12)} ${n1(y-r)} ${x} ${n1(y-r)}Z`,W3,{on:fill(`M${x} ${n1(y-r)}Q${n1(x-r*.5)} ${n1(y-r*.4)} ${n1(x-r*.42)} ${y}Q${n1(x-r*.36)} ${n1(y+r*.6)} ${n1(x-r*.18)} ${n1(y+r)}H${n1(x+r*.18)}Q${n1(x+r*.36)} ${n1(y+r*.6)} ${n1(x+r*.42)} ${y}Q${n1(x+r*.5)} ${n1(y-r*.4)} ${x} ${n1(y-r)}Z`,c)+st(`M${n1(x-r)} ${n1(y+r*.28)}Q${x} ${n1(y+r*.56)} ${n1(x+r)} ${n1(y+r*.28)}`,d,n1(r*.16)),hatch:'r'})
  +P(rr(n1(x-r*.26),n1(y+r*1.6),n1(r*.52),n1(r*.38),1),D2,{ink:.7})

// ---- kites over the roofs ----
const roof=(x,w,h,c,d)=>P(box(x,G-h,w,h+18),c,{hatch:'r',on:[.18,.6].map(u=>fill(rr(n1(x+w*u),G-h+13,n1(w*.2),11,1),d)).join('')})+P(box(x-2,G-h-3,w+4,6),W3,{ink:.7})+range(Math.floor(w/7),i=>st(`M${x+3+i*7} ${G-h-3}v-5`,W2,1.5))+st(`M${x} ${G-h-8}H${x+w}`,W2,1.8)
const tank=(x,y)=>st(`M${x-5} ${y}v8M${x+5} ${y}v8`,D2,1.4)+P(`M${x-7} ${y}V${y-11}Q${x} ${y-16} ${x+7} ${y-11}V${y}Z`,D2,{ink:.7,on:st(`M${x-7} ${y-4}h14M${x-7} ${y-8}h14`,D1,1)})
const kite=(x,y,s,a,c,d,to)=>{const c1=Math.cos(a),s1=Math.sin(a),p=(u,v)=>[n1(x+s*(u*c1-v*s1)),n1(y+s*(u*s1+v*c1))],q=(...l)=>poly(...l.map(k=>p(...k)))
  return ink(`M${p(0,.1).join(' ')}Q${n1(x+(to[0]-x)*.2)} ${n1(y+(to[1]-y)*.75)} ${to.join(' ')}`,.8)
    +P(q([0,.86],[-.26,1.28],[.26,1.28]),d,{ink:.6})+P(q([0,-1],[.92,0],[0,1],[-.92,0]),c,{on:fill(q([0,-1],[.92,0],[0,1]),d)+fill(ell(...p(0,-.12),n1(s*.24)),W3),ink:1})
    +ink(`M${p(0,-1).join(' ')}L${p(0,1).join(' ')}M${p(-.92,0).join(' ')}Q${p(0,-.62).join(' ')} ${p(.92,0).join(' ')}`,.8)}

// ---- evening ----
const lamp=(x,h)=>{const y=G-h;return fill(ell(x,y+4,24,23),'#929292')+P(`M${x-2} ${y+16}H${x+2}L${x+2.6} ${G+14}H${x-2.6}Z`,W2,{ink:.6})+st(`M${x-4} ${y+24}h8M${x-7} ${y+30}q7-5 14 0`,W2,2)
  +P(poly([x-6,y-4],[x+6,y-4],[x+4,y+13],[x-4,y+13]),SUN,{on:fill(ell(x,y+5,2.6,5),'#fffbea'),ink:1})+ink(`M${x} ${y-4}V${y+13}`,.6,{c:W2,twice:false})+P(`M${x-8} ${y-4}Q${x} ${y-14} ${x+8} ${y-4}Z`,W2,{ink:.7})+fill(ell(x,y-11,1.6),W2)+P(rr(x-5.5,y+12,11,3.5,1),W2,{ink:.5})}
const bench=(x,w,y)=>[x+4,x+w-7].map(q=>P(poly([q,y-10],[q+3.4,y-10],[q+4,y+14],[q-.6,y+14]),W2,{ink:.5})+st(`M${q+1} ${y-10}L${q-1} ${y-25}`,W2,2.2)).join('')+[24,18].map(k=>P(rr(x,y-k,w,4.4,1),W1,{ink:0,})).join('')+P(rr(x-1,y-12,w+3,4.6,1),W2,{ink:.8})

// ---- the way up ----
const peak=(x,y,w,c,wax,o={})=>part(`M${n1(x-w*.62)} ${G+22}Q${n1(x-w*.34)} ${n1(y+(G-y)*.62)} ${n1(x-w*.13)} ${n1(y+(G-y)*.2)}Q${n1(x-w*.05)} ${y+2} ${x} ${y}Q${n1(x+w*.07)} ${y+3} ${n1(x+w*.15)} ${n1(y+(G-y)*.24)}Q${n1(x+w*.36)} ${n1(y+(G-y)*.6)} ${n1(x+w*.66)} ${G+22}Z`,c,{ink:0,wax,...o})
const snow=(x,y,w,h)=>fill(`M${n1(x-w*.2)} ${n1(y+h*.36)}Q${n1(x-w*.06)} ${y} ${x} ${y-2}Q${n1(x+w*.09)} ${y} ${n1(x+w*.22)} ${n1(y+h*.38)}L${n1(x+w*.13)} ${n1(y+h*.31)}L${n1(x+w*.07)} ${n1(y+h*.43)}L${x} ${n1(y+h*.3)}L${n1(x-w*.07)} ${n1(y+h*.42)}L${n1(x-w*.12)} ${n1(y+h*.29)}Z`,W3)
const pine=(x,y,s)=>st(`M${x} ${y+6}V${y-3}`,D3,1.8*s)+[0,1,2].map(i=>fill(poly([n1(x-(7-i*1.7)*s),n1(y-(2+i*6)*s)],[x,n1(y-(13+i*6)*s)],[n1(x+(7-i*1.7)*s),n1(y-(2+i*6)*s)]),i%2?D2:D1)).join('')+st(`M${n1(x-3*s)} ${n1(y-5*s)}l3-4M${n1(x-2*s)} ${n1(y-12*s)}l2-3`,W0,1.1)

// ---- letters ----
const postbox=(x,h)=>{const y=G-h;return P(`M${x-15} ${G+16}V${y+12}H${x+15}V${G+16}Z`,RED,{hatch:'r',hc:DEEP,lc:'#8f2a22',on:fill(box(x-15,y+12,5,h+10),LIT)+st(`M${x-15} ${G-9}H${x+15}`,DEEP,2)})
  +P(`M${x-18} ${y+13}Q${x-17} ${y} ${x} ${y-3}Q${x+17} ${y} ${x+18} ${y+13}Z`,RED,{lc:'#8f2a22',on:st(`M${x-12} ${y+6}Q${x-7} ${y+1} ${x-1} ${y+.5}`,LIT,2.2)})+P(rr(x-19,y+11,38,5,2),DEEP,{ink:0})+fill(ell(x,y-4,3),DEEP)
  +P(rr(x-10,y+22,20,4.6,2),'#e98273',{ink:0,})+P(rr(x-8,y+33,16,14,1.5),W3,{ink:.7,on:st(`M${x-5} ${y+37}h10M${x-5} ${y+40.5}h10M${x-5} ${y+44}h6`,D1,1)})
  +P(poly([x+1,y+25],[x+12,y+20],[x+16,y+28],[x+5,y+33]),W3,{ink:.8,on:st(`M${x+1} ${y+25}L${x+9} ${y+27}L${x+12} ${y+20}`,D2,.9)})}
const plane=(x,y,s,a)=>{const c=Math.cos(a),q=Math.sin(a),p=(u,v)=>[n1(x+s*(u*c-v*q)),n1(y+s*(u*q+v*c))],f=(...l)=>poly(...l.map(k=>p(...k)));return P(f([1,0],[-.72,-.5],[-.42,.02]),W3,{ink:1})+P(f([1,0],[-.42,.02],[-.34,.6]),W0,{ink:.9,hatch:true})+P(f([1,0],[-.12,.24],[.12,.62]),W2,{ink:1})}

// ---- the start ----
const letters={S:'M7 2Q6 0 4 0Q1 0 1 2.800Q1 5 4 5.500Q7.200 6 7.200 8.500Q7 11 4 11Q1.500 11 .800 9',T:'M0 1H8M4 1V11',A:'M0 11L4 0L8 11M1.600 7.500H6.400',R:'M1 11V1Q8 0 7 4T1 6L7.500 11'}
const word=(x,y,k,c)=>[...'START'].map((l,i)=>st(letters[l].replace(/(-?\d*\.?\d+)/g,m=>m).split(/(?=[MHVQTL])/).map(t=>{const cmd=t[0],v=(t.slice(1).match(/-?\d*\.?\d+/g)||[]).map(Number);return cmd+(cmd==='H'?[n1(x+i*11*k+v[0]*k)]:cmd==='V'?[n1(y+v[0]*k)]:v.map((q,j)=>n1(j%2?y+q*k:x+i*11*k+q*k))).join(' ')}).join(''),c,2.6*k)).join('')
const checks=(x,y,w,h,n,m)=>range(n*m,i=>{const a=i%n,b=i/n|0;return (a+b)%2?fill(box(n1(x+a*w/n),n1(y+b*h/m),n1(w/n+.3),n1(h/m+.3)),'#747474'):''})
const post=(x)=>P(`M${x-4} 216H${x+4}L${x+5} ${G+16}H${x-5}Z`,W3,{on:range(8,i=>fill(poly([x-6,226+i*20],[x+6,218+i*20],[x+6,228+i*20],[x-6,236+i*20]),RED)),hatch:'r'})+P(ell(x,213,5),SUN,{ink:.8})
const bunch=(x,y,to,l)=>l.map(([a,b])=>ink(`M${x+a} ${y+b}Q${x+a*.4} ${(y+to[1])/2} ${to.join(' ')}`,.7)).join('')+l.map(([a,b,r,c])=>P(`M${x+a} ${y+b-r}Q${n1(x+a+r*1.05)} ${n1(y+b-r)} ${n1(x+a+r*.86)} ${y+b}Q${n1(x+a+r*.6)} ${n1(y+b+r*.9)} ${x+a} ${n1(y+b+r*1.1)}Q${n1(x+a-r*.6)} ${n1(y+b+r*.9)} ${n1(x+a-r*.86)} ${y+b}Q${n1(x+a-r*1.05)} ${n1(y+b-r)} ${x+a} ${y+b-r}Z`,c,{hatch:'r',on:st(`M${n1(x+a-r*.45)} ${n1(y+b-r*.1)}q0-${n1(r*.5)} ${n1(r*.4)}-${n1(r*.6)}`,'#ffffff',n1(r*.16))})).join('')

const start=named=>tree(60,G,1)+tree(34,G+3,.8)+tree(340,G,1.05)+tree(368,G+2,.8)+post(108)+post(292)+P('M104 222Q200 208 296 222V250Q200 236 104 250Z',W3,{ink:1.1,on:checks(102,205,38,50,6,8)+checks(260,205,38,50,6,8)+fill('M140 205H260V255H140Z',W3)})+(named?word(166,223,1.27,'#f27f70'):'')+bunting([112,252],[288,252],7,14)+bush(92,G+6,12,8)+bush(124,G+8,9,6)+bush(278,G+8,10,6)+bush(310,G+6,12,8)

export const strips={lights:84,valance:78}
export const art={
  fair:()=>tree(36,G,1.1)+tree(62,G+2,.8)+tree(352,G,1.05)+tree(376,G+2,.75)+bunting([58,262],[176,262],9,9)+bunting([176,262],[338,258],10,12)+tent(120,62,292,G)+wheel(284,320,42)+bush(84,G+4,13,9)+bush(160,G+8,10,6)+bush(328,G+4,12,8),
  'fair-air':()=>balloon(112,226,15,SUN,W2)+balloon(322,206,19,RED,W2)+balloon(52,180,20,RED,W2)+balloon(212,150,13,SUN,W2)+drift(170,206,22)+drift(268,158,26)+drift(92,132,24),
  kites:()=>tree(150,G+4,.62)+roof(84,42,34,D1,GLOW)+tank(116,G-41)+roof(118,30,22,W1,D2)+roof(262,32,24,W1,D2)+roof(286,44,40,D1,GLOW)+tank(298,G-47)+tree(48,G,1)+tree(24,G+3,.8)+tree(350,G,1.05)+tree(376,G+2,.8)+bush(140,G+6,10,6)+bush(256,G+6,11,7),
  'kites-air':()=>drift(150,226,24)+drift(300,214,28)+drift(60,178,26)+kite(122,280,15,-.28,RED,DEEP,[108,340])+kite(286,276,17,.3,SUN,'#ffd06b',[304,330])+kite(250,238,11,.12,W3,W1,[272,346])+kite(66,232,16,-.2,SUN,'#ffd06b',[96,338])+kite(344,226,15,.24,RED,DEEP,[318,332]),
  dusk:()=>part('M292 262Q276 266 276 283Q277 301 295 304Q282 312 268 302Q256 291 260 276Q268 259 292 262Z','#fff0bd',{ink:0,wax:'#fff8dc'})+[[104,262,3],[142,274,2.4],[248,262,2.2],[318,292,3],[326,252,2.4],[70,234,3],[352,220,3.2],[180,214,2.6],[232,190,3],[122,186,2.4],[300,176,2.8],[30,268,2.4]].map(s=>star(...s)).join('')
    +tree(296,G,1.05)+tree(330,G+3,.78)+tree(60,G,1)+tree(32,G+2,.75)+tree(366,G,1)+lamp(108,84)+bench(120,34,G)+bush(94,G+6,11,7)+bush(272,G+7,12,7)+bush(312,G+7,12,8),
  'dusk-air':()=>drift(140,248,24,W0,D1)+drift(312,268,22,W0,D1)+drift(58,204,28,W0,D1)+drift(242,222,20,W0,D1)+drift(350,184,28,W0,D1),
  summit:()=>peak(42,318,86,D1,D2)+peak(360,312,92,D1,D2)+peak(120,296,96,W0,W1,{on:snow(120,296,96,78)})+peak(276,272,134,W1,W2,{hatch:[.55,.1,1,1],on:snow(276,272,134,104)+st('M248 398Q300 382 296 364T262 344 288 324 270 304 277 280',W3,4.4)+st('M248 398Q300 382 296 364T262 344 288 324 270 304 277 280',SUN,1.5)})
    +st('M277 273V250',W3,2)+flag(277,250,19,11,RED,DEEP)+[[92,G,1.1],[106,G+3,.85],[146,G+3,.9],[224,G+8,.7],[322,G,1.1],[336,G+3,.8],[62,G+2,.9],[20,G+1,1],[380,G+1,1]].map(p=>pine(...p)).join('')
    +P(poly([129,G-20],[133,G-20],[133.6,G+14],[128.4,G+14]),D3,{ink:.5})+P(poly([118,G-26],[143,G-26],[149,G-21],[143,G-16],[118,G-16]),W3,{ink:.9,on:st(`M124 ${G-21}h15`,D1,1.4)}),
  'summit-air':()=>drift(150,268,24,W2,W1)+drift(318,294,22,W2,W1)+drift(214,226,26,W2,W1)+drift(62,240,28,W2,W1)+drift(352,214,28,W2,W1)+drift(120,182,24,W2,W1),
  letter:()=>tree(292,G,1.1)+tree(318,G+3,.8)+tree(66,G,.95)+tree(40,G+3,.75)+tree(364,G,1)+postbox(118,76)+bush(94,G+6,11,7)+bush(142,G+8,10,6)+bush(270,G+7,12,7),
  'letter-air':()=>st('M128 282Q136 236 170 232T196 256 172 262 178 222 252 214',W3,2.1)+plane(276,206,27,-.24)+drift(112,190,26)+drift(304,262,20)+drift(210,150,28)+drift(52,236,24)+drift(350,170,26),
  // The gate is the start with a plain banner, for when the bird stands in front of the word.
  gate:()=>start(false), 'gate-air':()=>art['start-air'](),
  start:()=>start(true),
  'start-air':()=>bunch(100,176,[108,212],[[-13,4,10,RED],[10,-2,11,SUN],[-3,-16,11,W3]])+bunch(300,176,[292,212],[[13,4,10,SUN],[-10,-2,11,RED],[3,-16,11,W3]])+drift(200,168,28)+drift(56,150,26)+drift(346,140,26),
  // One period is the whole width, so it repeats.
  lights:()=>[[0,14,18],[200,14,18]].map(([x,y,s])=>ink(`M${x} ${y}Q${x+100} ${y+2*s} ${x+200} ${y}`,1.4)+range(8,i=>{const [a,b]=sag([x,y],[x+200,y],s,(i+.5)/8);return fill(ell(n1(a),n1(b+10),12),GLOW,.26)+P(rr(n1(a-2.6),n1(b),5.2,5,1),D3,{ink:.5})+P(ell(n1(a),n1(b+10.5),4.8,6),i%2?SUN:W3,{ink:.7,on:st(`M${n1(a-2)} ${n1(b+9)}q0-2 1.500-3`,'#ffffff',1.2)})})).join(''),
  valance:()=>P('M-6-8H406V30H-6Z',D2,{ink:0})+range(5,i=>{const x=i*80;return P(`M${x} 12Q${x+3} 62 ${x+40} 62T${x+80} 12Z`,D1,{ink:1,on:range(5,k=>st(`M${x+8+k*16} 6Q${x+14+k*13} 40 ${x+40+(k-2)*7} 60`,k%2?W0:D2,3))})+st(`M${x+3} 34Q${x+10} 65 ${x+40} 65T${x+77} 34`,SUN,2.6)+range(9,k=>{const t=(k+1)/10,X=x+3+74*t,Y=36+120*t*(1-t);return st(`M${n1(X)} ${n1(Y)}v5`,SUN,1.5)})})+range(6,i=>P(`M${i*80-5} 8h10l1 22q-6 6-12 0Z`,D2,{ink:.8})+P(ell(i*80,37,3.4,5),SUN,{ink:.6}))+st('M-6 5H406',SUN,3),
  // The left curtain, from the page's edge. The right one is its mirror.
  curtain:()=>P('M-8-8H104Q100 96 74 168Q52 222 26 252L24 262Q46 300 50 408H-8Z',D1,{ink:1.1,wax:D2,on:[[8,D2,8],[24,W0,4],[40,D2,8],[58,W0,4],[74,D2,8],[90,W0,4]].map(([x,c,w])=>st(`M${x}-8Q${x*.98} 110 ${n1(x*.62)} 176T${n1(x*.24)} 256Q${n1(x*.5)} 310 ${n1(x*.52)} 408`,c,w)).join('')})+P('M-6 244Q12 250 30 246L31 260Q12 266-6 260Z',SUN,{ink:0,on:st('M-6 252Q12 258 30 253','#ffd06b',2)})+range(4,i=>st(`M${14+i*4} 262l${i-1} 16`,SUN,2)),
  beams:()=>[[[46,-20],[64,-20],[250,380],[150,380]],[[354,-20],[336,-20],[250,380],[150,380]]].map(p=>part(poly(...p),W0,{ink:0,wax:W1})).join('')+[[106,120,2.6],[294,126,2.6],[84,214,3.2],[318,220,3],[118,290,2.6],[284,300,2.8],[52,150,3],[350,148,3]].map(s=>star(...s)).join('')
}
