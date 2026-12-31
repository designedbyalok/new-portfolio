// The medals for finishing a Learn course: one struck gold medal on a striped ribbon, with the course's own picture in the middle.
// Exported by scripts/medals.ts. Drawn with the crayons skill's detailed kit; a figure is a pose drawing from public/art/yoga-poses/cut.
import {part,ink,st,fill,box,rr,ell,poly,range,INK} from './kit.js'
const CX=200,CY=250,cos=Math.cos,sin=Math.sin,TAU=Math.PI*2
const at=(a,r)=>[CX+sin(a)*r,CY-cos(a)*r],n1=n=>+n.toFixed(1)
const G='#f5c234',GL='#ffe28a',GD='#c98a1c',GX='#8a5a16'
/** The gold rim: a scalloped edge, a raised ring, stars over the top and laurel round the foot. */
const edge=()=>{const n=36;let d='';for(let i=0;i<n;i++){const [x,y]=at(i/n*TAU,136),[qx,qy]=at((i+.5)/n*TAU,146),[X,Y]=at((i+1)/n*TAU,136);d+=(i?'':`M${n1(x)} ${n1(y)}`)+`Q${n1(qx)} ${n1(qy)} ${n1(X)} ${n1(Y)}`}return d+'Z'}
/** Light along the top left of a round part. */
const shine=(r,c,w)=>st('M'+Array.from({length:10},(_,i)=>at(-1.3+i*.1,r).map(n1).join(' ')).join('L'),c,w)
const star=(x,y,r)=>'M'+Array.from({length:10},(_,i)=>{const a=i/10*TAU,k=i%2?r*.46:r;return n1(x+sin(a)*k)+' '+n1(y-cos(a)*k)}).join('L')+'Z'
const leaf=(a,side)=>{const [x,y]=at(a,121),t=a+side*Math.PI/2+side*.32,w=5.5,l=17,ux=sin(t),uy=-cos(t),X=x+ux*l,Y=y+uy*l,mx=x+ux*l*.45,my=y+uy*l*.45
  return part(`M${n1(x)} ${n1(y)}Q${n1(mx-uy*w*1.5)} ${n1(my+ux*w*1.5)} ${n1(X)} ${n1(Y)}Q${n1(mx+uy*w*1.5)} ${n1(my-ux*w*1.5)} ${n1(x)} ${n1(y)}Z`,GL,{ink:1})+ink(`M${n1(x)} ${n1(y)}L${n1(x+ux*l*.7)} ${n1(y+uy*l*.7)}`,.6,{twice:false,c:GX})}
const strap=(pts,c,d,cream)=>{const [a,b,e,f]=pts,mix=(p,q,k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k],band=(u,v)=>poly(mix(a,b,u),mix(a,b,v),mix(f,e,v),mix(f,e,u))
  return part(poly(...pts),c,{ink:2.2,wax:d,on:fill(band(.36,.64),cream)+range(9,i=>{const k=(i+.5)/9;return st(`M${mix(a,f,k).join(' ')}L${mix(b,e,k).join(' ')}`,INK,.5)}).replaceAll('/>',' opacity=".22"/>')+ink(`M${mix(a,b,.36).join(' ')}L${mix(f,e,.36).join(' ')}`,.8,{twice:false})+ink(`M${mix(a,b,.64).join(' ')}L${mix(f,e,.64).join(' ')}`,.8,{twice:false}),hatch:'r'})}
const medal=({ribbon:[c,d],field:[f,g]},inside)=>
  strap([[214,14],[284,14],[226,108],[172,108]],d,c,'#f3dcb0')
  +strap([[116,14],[186,14],[228,108],[174,108]],c,d,'#fff1d6')
  +part(rr(108,6,184,16,6),G,{ink:2,wax:GL,hatch:'r'})+range(2,i=>part(ell(120+i*160,14,3),GX,{ink:.8}))
  // the loop the ribbon runs through
  +part(rr(166,98,68,16,8),G,{ink:2,wax:GL,hatch:'r'})+part(ell(200,118,13,12),GD,{ink:1.6})
  +part(edge(),G,{ink:2.5,wax:GL,hatch:[.6,.45,1,1],on:shine(132,'#fff6cf',4)})
  +part(ell(CX,CY,131),GD,{ink:1.2,wax:G})
  +range(13,i=>{const a=(i-6)*.165;return i===3||i===6||i===9?'':(p=>part(ell(n1(p[0]),n1(p[1]),3.4),GL,{ink:.8}))(at(a,117))})
  +[-.495,0,.495].map(a=>{const p=at(a,117);return part(star(p[0],p[1],10.5),'#fff1d6',{ink:1.2})}).join('')
  +[1,-1].map(s=>range(9,i=>leaf(Math.PI-s*(.16+i*.205),-s))).join('')+part(ell(CX,CY+118,6),'#fff1d6',{ink:1.1})
  +part(ell(CX,CY,103),G,{ink:1.8,wax:GL})
  +part(ell(CX,CY,96),f,{ink:1.6,wax:g,on:shine(86,'#ffffff',3.5).replace('/>',' opacity=".6"/>')})
  +inside
const put=(k,x,y,svg)=>`<g transform="translate(${CX+x} ${CY+y}) scale(${k})">${svg}</g>`
const ground=(w,y,c)=>part(ell(0,y,w,7),c,{ink:0})
// ---- The pictures, drawn round 0,0 and about 170 across ----
const mat=()=>ground(82,60,'#3f7f86')
  +part('M-46 -24L62 -40Q84 -30 82 2Q80 34 62 40L-42 56Z','#7a3fb0',{ink:2.4,wax:'#9a63cf',on:range(6,i=>ink(`M-40 ${-12+i*11}L78 ${-29+i*11}`,.5,{twice:false,c:'#c9a5ea'}))+fill('M-44 34L70 16L70 46L-42 60Z','#5a2790',.7),hatch:'b'})
  +part(ell(-44,16,30,40),'#a874d8',{ink:2.2,wax:'#bd92e6'})+ink('M-44 48C-66 46 -68 -8 -44 -14C-24 -14 -20 36 -42 38C-60 36 -58 2 -44 -2C-32 -2 -32 26 -42 26C-50 24 -49 10 -43 10',2.2,{twice:false,c:'#4d1f80'})
  +[4,48].map(x=>part(`M${x} -31Q${x+22} -14 ${x+18} 14Q${x+16} 38 ${x+4} 49L${x-7} 51Q${x+6} 38 ${x+8} 14Q${x+10} -12 ${x-11} -30Z`,G,{ink:1.4,hatch:'b'})+part(rr(x+8,2,13,14,3),'#c3cad3',{ink:1.2})+fill(rr(x+11,6,7,6,1),'#59616d')).join('')
  +ink('M14 -29Q30 -76 54 -34',4,{twice:false,c:GD})+ink('M14 -29Q30 -76 54 -34',1)
const figure=(id,w,h)=>`<image href="POSE:${id}" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" filter="url(#line)"/>`
const crow=()=>part('M-84 48L84 48L74 66L-74 66Z','#7a3fb0',{ink:1.8,wax:'#9a63cf',hatch:'b'})+figure('017',150,130).replace('y="-65"','y="-72"')
const twist=()=>part('M-84 46L84 46L74 66L-74 66Z','#c8643a',{ink:1.8,wax:'#dd8052',hatch:'b'})+figure('030',146,146).replace('y="-73"','y="-88"')
const leaves=()=>ground(80,68,'#8a4a6a')
  +range(4,i=>part(`M-72 ${34-i*20}L70 ${24-i*20}L73 ${41-i*20}L-69 ${51-i*20}Z`,i%2?'#e9c37a':'#f3d694',{ink:1.5,wax:'#fbe6b4',hatch:'r',on:range(2,k=>range(11,j=>{const x=-62+j*12.5,y=41-i*20-j*.88+k*6;return Math.abs(x+28)<8||Math.abs(x-28)<8?'':st(`M${n1(x)} ${n1(y)}q2 -4 4 0t4 0`,'#6b3a22',1.1)}))}))
  +part('M-76 54L74 44L76 58L-74 68Z','#8a4a2c',{wax:'#a8663a',hatch:'b'})
  +part('M-78 -48L70 -58L74 -38L-74 -28Z','#b3262c',{ink:2,wax:'#d9444a',on:ink('M-72 -44L67 -53L69 -42L-70 -33Z',1.4,{twice:false,c:G})+[-50,0,48].map(x=>{const y=-43.5-x*.066;return range(6,i=>fill(ell(n1(x+sin(i*TAU/6)*4.4),n1(y-cos(i*TAU/6)*4.4),2.4),'#fff1d6'))+fill(ell(x,n1(y),2.2),G)}).join('')})
  +[-28,28].map(x=>st(`M${x} ${-52-x*.066}L${x+3} 60`,'#1f55a8',3.4)+ink(`M${x} ${-52-x*.066}L${x+3} 60`,.7,{twice:false})+range(4,i=>part(ell(x+1,40-i*20-x*.07,3.4),'#6b3a22',{ink:.8}))
    +part(`M${x} -54q-20 -16 -20 -2q3 9 20 2q20 -16 20 -2q-3 9 -20 2Z`,'#2f7fc4',{ink:1.3})+part(ell(x,-54,4),'#58a5e0',{ink:1})+part(`M${x} 60l7 0l3 17l-13 0Z`,G,{ink:1.1,on:range(4,i=>st(`M${x+i*3} 64v12`,GD,.9))})).join('')
const heart=()=>
  // great vessels behind, then the heart, its fat line and its coronary arteries
  part('M-44 -20L-44 -76Q-34 -82 -24 -76L-24 -14Z','#3b62b8',{ink:1.8,wax:'#5f86d6',hatch:'r'})+part(ell(-34,-77,10,4),'#20397c',{ink:1.1})
  +part('M-2 -14C-14 -52 4 -72 28 -70C54 -68 64 -46 56 -20L40 -22C44 -42 38 -52 26 -52C14 -52 12 -36 20 -12Z','#e2483f',{ink:1.9,wax:'#f07468',hatch:'r'})
  +[[4,-65,-4],[20,-71,0],[36,-69,4]].map(([x,y,t])=>part(`M${x} ${y+6}L${x+t} ${y-13}L${x+t+9} ${y-13}L${x+10} ${y+6}Z`,'#e2483f',{ink:1.4})+part(ell(x+t+4.5,y-13,4.6,2),'#8f1f24',{ink:.8})).join('')
  +part('M8 -10C2 -40 24 -52 74 -42L74 -26C44 -34 34 -28 34 -8Z','#4a72c6',{ink:1.8,wax:'#6c92e0'})+part(ell(74,-34,4,8),'#20397c',{ink:1})
  +part('M-50 -22C-72 -12 -72 24 -54 46C-38 66 -6 78 22 84C46 66 66 30 60 -4C56 -28 28 -30 6 -18C-10 -34 -36 -34 -50 -22Z','#d8342f',{ink:2.4,wax:'#ee5a4c',hatch:[.6,.35,1,1],on:fill('M34 -20C52 10 40 56 18 88L70 60L70 -30Z','#a81f22',.55)+fill('M-60 -20C-34 -38 -14 -24 -14 -6C-22 8 -48 8 -62 -2Z','#f0806a',.8)})
  +st('M4 -20C-2 4 0 34 18 66','#f3b765',4.5)+st('M6 -18C0 6 3 34 20 64','#a81f22',2.4)
  +[['M0 4C-16 12 -26 22 -30 40',2.4],['M7 26C-6 34 -10 44 -10 58',2],['M2 2C20 2 32 12 38 28',2.4],['M10 32C22 34 28 44 28 56',2],['M-20 18C-32 18 -40 22 -46 30',1.6],['M26 10C36 8 44 10 50 14',1.6]].map(([p,w])=>st(p,'#7d1519',w)).join('')
  +st('M-50 -8C-54 6 -52 20 -46 30','#ffc2b8',4.5)
const scope=()=>
  // tubing under, then the metal ear tubes, then the chest piece
  st('M2 -8C2 30 60 26 58 48C56 78 -2 74 -22 46','#101c50',12)+st('M2 -8C2 30 60 26 58 48C56 78 -2 74 -22 46','#2f7fc4',9)+st('M4 6C10 28 54 26 53 46','#8fd0ee',2.2)
  +ink('M8 -8C8 24 66 20 64 48C62 84 -4 80 -26 50',1)
  +[[-1],[1]].map(([s])=>st(`M2 -8C${2+s*6} -26 ${2+s*46} -34 ${2+s*34} -72Q${2+s*30} -82 ${2+s*18} -80`,INK,8)+st(`M2 -8C${2+s*6} -26 ${2+s*46} -34 ${2+s*34} -72Q${2+s*30} -82 ${2+s*18} -80`,'#c3cad3',5.4)+st(`M${2+s*30} -44Q${2+s*39} -58 ${2+s*33} -70`,'#ffffff',1.6)+part(ell(2+s*15,-80,8,6.5),'#2c2a33',{ink:1.3})+fill(ell(13+s*15-12,-82,2.4,1.6),'#8a8694')).join('')
  +ink('M-24 -46Q2 -36 28 -46',3,{twice:false,c:'#8b95a1'})
  +part(rr(-7,-16,18,20,5),'#2c2a33',{ink:1.5,hatch:'r'})
  +part(ell(-42,30,36),'#c3cad3',{ink:2.3,wax:'#e3e8ee',hatch:'r'})+part(ell(-42,30,29),'#e2362f',{ink:1.4,wax:'#f2574c'})+part(ell(-42,30,22),'#fbfaf4',{ink:1.4,wax:'#e6e2d4'})
  +ink('M-58 22Q-52 14 -42 13M-28 40Q-34 48 -44 47',1.2,{twice:false})+st('M-68 14Q-60 2 -48 0','#ffffff',3)
  +part(rr(-26,42,14,11,3),'#8b95a1',{ink:1.3})
const pig=()=>ground(72,72,'#3c8a5c')
  +[[-40,'#d95c94'],[24,'#d95c94']].map(([x,c])=>part(rr(x+8,34,20,34,5),c,{ink:1.5,hatch:'r'})).join('')
  +ink('M-66 2C-86 -8 -86 -30 -70 -26C-60 -22 -72 -10 -80 -14',4,{twice:false,c:'#d95c94'})+ink('M-66 2C-86 -8 -86 -30 -70 -26C-60 -22 -72 -10 -80 -14',1)
  +part('M20 -44Q26 -68 46 -66Q50 -48 42 -36Z','#e8699f',{ink:1.7,hatch:'r'})
  +part('M-68 8C-70 -34 -30 -52 6 -48C34 -46 50 -34 58 -14L74 -14Q82 -12 82 4Q82 18 72 19L58 22C50 46 24 54 -6 54C-44 54 -66 38 -68 8Z','#f48ab8',{ink:2.4,wax:'#fbb0d0',hatch:[.1,.62,.85,1],on:fill('M-70 30Q-10 60 62 20L62 62L-70 62Z','#e0659c',.5)})
  +[-50,18].map(x=>part(rr(x,40,23,31,6),'#f07cae',{ink:1.8,hatch:'r'})+st(`M${x+7} 67v3M${x+14} 67v3`,'#7d2450',2)).join('')
  +part(ell(76,3,7,14),'#e0659c',{ink:1.6})+fill(ell(76,-2,1.8,3),'#7d2450')+fill(ell(76,8,1.8,3),'#7d2450')
  +part('M2 -44Q-2 -66 20 -70Q34 -54 28 -38Z','#f07cae',{ink:1.8,on:fill('M9 -46Q8 -58 19 -62Q25 -52 22 -42Z','#c94a84')})
  +part(ell(46,-14,4.6,5),INK,{ink:.8})+fill(ell(44.6,-16,1.5),'#ffffff')+ink('M54 26Q62 30 70 24',1.6)
  +range(8,i=>part(ell(n1(-16+sin(i*TAU/8)*15),n1(6-cos(i*TAU/8)*15),7),'#fff1d6',{ink:.9}))+part(ell(-16,6,8),G,{ink:1.2})+range(3,i=>fill(ell([-48,24,-46][i],[-6,-16,28][i],3),'#2f7fc4'))
  +st('M-54 -12Q-44 -34 -22 -38','#ffe0ee',4.5)
  +part(rr(-32,-54,36,8,4),'#7d2450',{ink:1.3})+part('M-33 -50C-46 -72 -32 -90 -14 -90C4 -90 18 -72 5 -50Z',G,{ink:2,wax:GL,hatch:'r',on:ink('M-28 -50C-39 -68 -28 -84 -14 -84C0 -84 11 -68 0 -50',1,{twice:false,c:GX})})+st('M-21 -68h15M-21 -62h15M-18 -68q10 0 9 5q-1 5 -9 5l9 7',GX,2.2)
const robot=()=>
  part(poly([-80,52],[34,52],[34,64],[-80,64]),'#6b3a22',{wax:'#8a4f31',hatch:'b'})+range(3,j=>range(6,i=>{const y=22+j*10,s=k=>-68+k*8-(k-3)*0,L=(u,v)=>[n1(-80+v*5+u*(114-v*6)/6),52-v*10];return part(poly(L(i,2-j),L(i+1,2-j),L(i+1,3-j),L(i,3-j)),(i+j)%2?'#f3dcae':'#c23a34',{ink:.8})}))
  +pawn(8,34,.8,'#2b3a86','#5063b8')+pawn(-46,14,.86,'#f7e6c4','#ffffff')
  +part(rr(34,46,48,18,5),'#1b2468',{ink:2,wax:'#34409a',hatch:'r'})+part('M42 46L46 22L72 22L76 46Z','#2b3a86',{ink:1.8,wax:'#4a5abf',hatch:'r'})+part(ell(48,56,2.5),G,{ink:.8})+part(ell(58,56,2.5),'#e2362f',{ink:.8})
  // upper arm, elbow, forearm
  +ink('M70 14Q88 -18 48 -66',4,{twice:false,c:'#2c2a33'})
  +part(poly([48,18],[28,-52],[46,-58],[70,12]),G,{ink:2,wax:GL,hatch:'r',on:fill(poly([38,-18],[56,-23],[59,-12],[41,-7]),'#fff1d6')})
  +part(poly([38,-66],[-42,-62],[-42,-46],[38,-46]),G,{ink:2,wax:GL,hatch:'b',on:range(3,i=>st(`M${-22+i*9} -50l5 -9`,INK,3))})
  +[[58,18,14],[38,-56,16],[-44,-54,12]].map(([x,y,r])=>part(ell(x,y,r),'#1b2468',{ink:2,wax:'#34409a'})+part(ell(x,y,r*.55),'#ff7a4d',{ink:1.2})+range(4,i=>fill(ell(n1(x+sin(i*TAU/4+.8)*r*.78),n1(y-cos(i*TAU/4+.8)*r*.78),1.3),'#c3cad3'))).join('')
  +part(rr(-51,-43,14,14,2),'#8b95a1',{ink:1.4,hatch:'r'})+part(rr(-60,-31,32,9,3),'#1b2468',{ink:1.5})
  +[[-1],[1]].map(([s])=>part(`M${-44+s*14} -24L${-44+s*20} -10L${-44+s*9} 0L${-44+s*7} -5L${-44+s*13} -11L${-44+s*8} -23Z`,'#c3cad3',{ink:1.4})).join('')
const pawn=(x,y,k,c,l)=>`<g transform="translate(${x} ${y}) scale(${k})">`+part('M-13 14Q0 20 13 14L11 6L-11 6Z',c,{ink:1.8,wax:l,hatch:'r'})+part('M-8 6Q-3 -8 -5 -14L5 -14Q3 -8 8 6Z',c,{ink:1.6,hatch:'r'})+part(rr(-8,-18,16,5,2),c,{ink:1.3})+part(ell(0,-25,8.5),c,{ink:1.7,wax:l})+st('M-4 -28q2 -3 5 -3',l,2)+'</g>'
const knight=()=>{const cr='#f7e6c4',cd='#dcbd8a'
  return ground(66,76,'#0a5a38')
  +part('M-50 58L46 58Q56 60 56 70L56 74Q0 84 -58 74L-58 70Q-58 60 -50 58Z',cr,{ink:2.2,wax:'#fff6e2',hatch:'r'})+part(rr(-44,48,86,12,5),'#d9343a',{ink:1.7,hatch:'r'})+range(5,i=>fill(ell(-28+i*14,54,2),G))
  +part('M-36 49Q-38 14 -16 -10Q-38 -8 -52 2Q-66 6 -72 -6Q-76 -14 -72 -20L-46 -54Q-44 -74 -24 -82L-20 -90Q-4 -82 2 -78Q40 -72 48 -22Q54 22 38 49Z',cr,{ink:2.4,wax:'#fff6e2',hatch:[.6,.45,1,1],on:fill('M8 -80Q26 -40 14 4Q4 30 18 52L62 52L62 -84Z',cd,.8)})
  +range(6,i=>{const [x,y]=[[2,-80],[20,-70],[32,-52],[39,-31],[42,-8],[41,16]][i];return part(`M${x-6} ${y-3}C${x+10} ${y-7} ${x+22} ${y+6} ${x+14} ${y+30}C${x+8} ${y+22} ${x} ${y+21} ${x-11} ${y+23}C${x-3} ${y+15} ${x-3} ${y+6} ${x-6} ${y-3}Z`,i%2?'#e9cd9b':cd,{ink:1.5,on:st(`M${x+3} ${y+3}q8 7 3 20`,'#b98f56',1.6)})})
  +part('M-26 -80L-22 -96L-6 -82Q-16 -82 -26 -80Z',cd,{ink:1.6})
  +part(ell(-30,-50,6,5.4),INK,{ink:1})+fill(ell(-32,-51.6,1.8),'#ffffff')+ink('M-40 -58Q-32 -64 -20 -58',2)
  +fill(ell(-65,-12,3,2.2),INK)+ink('M-66 0Q-54 -3 -47 -9',1.8)+ink('M-16 -10Q-1 -18 2 -38',1.8)+ink('M-26 -36q-5 12 -15 17',1.1)+st('M-24 38Q-22 14 -8 0','#ffffff',4)}
/** A brain under a magnifying glass: a course about catching your own mind at work. */
const brain=()=>{const P='#f58aa8',L='#ffb3c6',D='#c94a74',fold=(d,w=3)=>st(d,D,w)
  return part('M14 30L34 30Q34 54 42 72L26 77Q18 54 10 36Z','#f0b48c',{ink:1.8,wax:'#ffd0ad',hatch:'r'})
  +part('M26 26C44 18 72 22 72 38C70 56 42 58 30 46C24 40 22 32 26 26Z','#e0658c',{ink:1.9,wax:P,hatch:'b',on:range(5,i=>ink(`M${30+i*2} ${29+i*5}Q50 ${24+i*5} 72 ${31+i*5}`,1.1,{twice:false,c:'#9c2f58'}))})
  +part('M-74 12C-90 -8 -80 -36 -60 -41C-54 -64 -28 -72 -11 -64C4 -77 33 -73 43 -58C66 -56 80 -36 74 -15C86 4 76 27 57 30C40 38 12 38 -6 34C-28 48 -66 38 -74 12Z',P,{ink:2.4,wax:L,hatch:[.45,.62,1,1]})
  +fold('M-11 -63C-18 -48 -4 -40 -10 -26C-16 -12 0 -4 -6 10',3.6)+fold('M-60 -40C-46 -44 -36 -34 -42 -22')+fold('M-74 -10C-60 -18 -46 -8 -52 4C-56 12 -50 20 -42 18')
  +fold('M-34 -60C-30 -48 -38 -44 -30 -34C-24 -28 -28 -18 -22 -12')+fold('M43 -57C32 -56 26 -46 34 -38C40 -32 36 -24 28 -24')+fold('M10 -68C12 -56 20 -54 14 -42C8 -34 16 -26 10 -16')
  +fold('M73 -16C62 -22 50 -16 54 -6C56 2 48 8 40 4')+fold('M-30 36C-34 24 -24 16 -14 22C-4 28 6 22 4 12')+fold('M22 34C18 24 26 16 36 20')
  +st('M-66 -20C-62 -30 -56 -34 -48 -36','#ffe3ea',4)+st('M-26 -62Q-20 -66 -14 -62','#ffe3ea',3.4)+st('M20 -66Q30 -66 36 -60','#ffe3ea',3.4)
  // the glass, with the folds behind it drawn larger
  +ink('M-46 40L-74 72',11,{twice:false})+st('M-46 40L-74 72','#8a4a2c',9)+st('M-50 41L-72 66','#c07a48',2.4)
  +part(ell(-22,12,36),G,{ink:2.3,wax:GL,hatch:'r'})
  +part(ell(-22,12,28.5),'#c9f0fb',{ink:1.5,wax:'#e6f9ff',on:st('M-50 2C-34 -10 -22 2 -28 14C-34 26 -18 34 -8 26',D,6.5)+st('M-22 -18C-12 -12 -16 0 -6 2C2 4 0 14 10 14',D,6.5)})
  +st('M-42 4Q-38 -8 -27 -11','#ffffff',4)}
const abacus=()=>{const rows=[[2,4,'#e2362f','#f2574c'],[4,2,G,GL],[1,5,'#2b3a86','#5063b8'],[3,3,'#ff9422','#ffb35c']]
  return ground(84,64,'#8c5a34')
  +part(rr(-80,-60,160,120,6),'#8a4a2c',{ink:2.4,wax:'#a8663a',hatch:'r'})+part(box(-66,-46,132,92),'#fff1d6',{ink:1.6,wax:'#f3dfb8'})
  +rows.map(([l,r,c,k],i)=>{const y=-33+i*22,b=x=>part(ell(x,y,8,9.5),c,{ink:1.3,wax:k,hatch:'r'})+st(`M${x-4} ${y-4}q2 -3 4 -3`,'#ffffff',1.7);return st(`M-66 ${y}H66`,'#59616d',3)+st(`M-66 ${y-1}H66`,'#c3cad3',1)+range(l,j=>b(-56+j*15.5))+range(r,j=>b(56-j*15.5))}).join('')
  +ink(box(-66,-46,132,92),1.4,{twice:false})
  +[[-73,-53],[73,-53],[-73,53],[73,53]].map(([x,y])=>part(ell(x,y,4),G,{ink:1})+ink(`M${x-2} ${y+1.5}l4 -3`,.8,{twice:false})).join('')+ink('M-40 -54h40M10 53h42M-74 -20v30',.8,{twice:false,c:'#5b2f1a'})}
/** An old brass oil lamp, lit: a course about looking harder at big questions. */
const lamp=()=>{const B='#e0a02a',L='#ffd566',D='#a8660f'
  return fill(ell(-58,-40,34,38),'#fff3b8',.75)+fill(ell(-58,-38,22,28),'#ffe28a',.9)
  +ground(66,64,'#8c5a34')
  +part('M-26 60Q-20 46 -10 40L22 40Q32 46 38 60Z',D,{ink:2,wax:B,hatch:'r'})
  +ink('M54 8C92 -14 92 40 50 30',9,{twice:false})+st('M54 8C92 -14 92 40 50 30',B,6)+st('M60 6C80 -4 84 14 74 24',L,2)
  +part('M-78 2C-62 2 -52 -14 -26 -16L34 -16C56 -14 64 2 60 16C54 36 30 44 6 44C-24 44 -40 30 -52 18C-62 10 -72 12 -80 8Z',B,{ink:2.5,wax:L,hatch:[.5,.55,1,1],on:st('M-20 -8Q8 -12 36 -8',L,4)+range(9,i=>fill(ell(-24+i*9,16+Math.sin(i/8*Math.PI)*6,2.6),'#8a4b0c'))+ink('M-44 6Q8 14 60 4M-34 28Q8 38 48 28',1.2,{twice:false,c:'#8a4b0c'})})
  +part('M-18 -16Q-14 -34 6 -36Q28 -34 32 -16Z',D,{ink:2,wax:B,hatch:'r',on:st('M-8 -22Q-4 -30 6 -31',L,3)})
  +part(ell(7,-42,7,7),G,{ink:1.7,wax:GL})+part(ell(-74,4,8,4.5),'#5b2f1a',{ink:1.5})
  +part('M-74 4C-90 -14 -78 -28 -72 -52C-58 -36 -54 -12 -66 4Z','#ff7a1f',{ink:1.8,wax:'#ff9d3d'})+part('M-72 2C-80 -10 -73 -18 -70 -32C-62 -20 -61 -8 -67 2Z','#ffe05a',{ink:0})
  +st('M-34 -8Q-22 -13 -10 -13','#fff6cf',3.4)}
export const looks={
  yoga:[{ribbon:['#ff8a1f','#d9620c'],field:['#8fd3d6','#a9e2e2']},mat,.98,0,2],
  poses:[{ribbon:['#138a86','#0b5f63'],field:['#ffd9a0','#ffe6bf']},crow,1,0,4],
  hatha:[{ribbon:['#7a3fb0','#5a2790'],field:['#bfe3c4','#d3efd3']},twist,.98,0,8],
  texts:[{ribbon:['#c42c75','#8f1a54'],field:['#f6b9cf','#fccfdf']},leaves,.94,0,-2],
  body:[{ribbon:['#2f9a55','#1c6e3a'],field:['#ffe1a8','#ffedc6']},heart,.96,0,6],
  health:[{ribbon:['#2f7fc4','#1b5796'],field:['#bfe4c9','#d5f1da']},scope,.96,0,8],
  money:[{ribbon:['#0b8040','#075a2c'],field:['#a9e0b0','#c3edc6']},pig,.98,-2,8],
  ai:[{ribbon:['#3f5fd8','#24368f'],field:['#a8dcf5','#c4e9fa']},robot,.94,0,2],
  logic:[{ribbon:['#d9343a','#a81f22'],field:['#4fae7c','#68c092']},knight,.92,6,6],
  maths:[{ribbon:['#e8a400','#b87400'],field:['#7fd0c9','#9bdfd8']},abacus,.96,0,-2],
  mind:[{ribbon:['#ff6b57','#cc4030'],field:['#a5e6dc','#c4f2ea']},brain,.94,0,2],
  big:[{ribbon:['#7b4fd0','#54309c'],field:['#ffc9a8','#ffdcc4']},lamp,.96,2,4]}
export const draw=id=>{const [look,inside,k,x,y]=looks[id];return medal(look,put(k,x,y,inside()))}
