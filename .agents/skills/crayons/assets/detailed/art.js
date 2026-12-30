import {move,part,ink,st,fill,box,rr,ell,poly,range,R,INK} from './kit.js'
const wheel=(x,y,r,rim='#7a4326',hub='#f5c234')=>part(ell(x,y,r),'#3a2a28',{ink:2})+part(ell(x,y,r-7),rim,{ink:1.4})+fill(ell(x,y,r-14),'#f3e3c4')+range(8,i=>{const a=i*Math.PI/4+.2;return st(`M${x} ${y}L${x+Math.cos(a)*(r-12)} ${y+Math.sin(a)*(r-12)}`,rim,4)+ink(`M${x} ${y}L${x+Math.cos(a)*(r-12)} ${y+Math.sin(a)*(r-12)}`,.8,{twice:false})})+part(ell(x,y,8),hub,{ink:1.4})+fill(ell(x,y,2.500),INK)
const puri=(x,y,r)=>part(ell(x,y,r,r*.92),'#e39a3b',{ink:1.2,dark:['#c97a26','b']})+st(`M${x-r*.5} ${y-r*.3}q${r*.3} ${-r*.4} ${r*.7} ${-r*.3}`,'#ffd58a',2)+fill(ell(x+r*.3,y+r*.1,1.300),'#a85c18')
export const tiles={'Street food':['#f04a80',1],'Mumbai':['#ff9422',0],'MotoGP':['#0b8040',1],'Chess':['#0a7245',1]}
/** Hover rules, one line each. Every one starts and ends on the drawing at rest. */
export const motion=`
.t:hover .glow{animation:glow 2.4s steps(6) infinite}
.t:hover .sway{animation:sway 2.4s steps(5) infinite}
.t:hover .sail{animation:sail 6s steps(30) infinite}
.t:hover .wheel{animation:wheel 1.2s steps(14) infinite}
.t:hover .hum{animation:hum .4s steps(1) infinite}
.t:hover .hop{animation:hop 2.4s steps(5) infinite}
@keyframes glow{0%,100%{transform:none}50%{transform:scale(1.5)}}
@keyframes sway{0%,100%{transform:none}25%{transform:rotate(9deg)}75%{transform:rotate(-9deg)}}
@keyframes sail{0%,100%{transform:none}25%{transform:translate(9px,1px) rotate(3deg)}75%{transform:translate(-14px,-1px) rotate(-3deg)}}
@keyframes wheel{to{transform:rotate(360deg)}}
@keyframes hum{0%,100%{transform:none}50%{transform:translateY(-1.5px)}}
@keyframes hop{0%,55%,100%{transform:none}18%{transform:translateY(-34px)}36%{transform:translate(14px,0)}}
`
export const art={
'Street food':()=>{
  const aw=['#e23b3b','#fff1d6'],n=10,x0=48,x1=352,w=(x1-x0)/n
  return part(rr(14,352,372,26,12),'#c7b08c',{ink:0,wax:'#b39a74'})
  +wheel(112,328,40)+wheel(290,328,40)
  // posts and the shade under the awning
  +part(box(70,104,9,136),'#9a5b33',{ink:1.6,hatch:'r'})+part(box(321,104,9,136),'#9a5b33',{ink:1.6,hatch:'r'})
  +fill(box(80,112,241,30),'#6b3a22',.35)
  // glass case piled with puris
  +part(box(92,158,116,76),'#d6eef2',{ink:0})
  +[[106,222],[126,223],[146,222],[166,223],[186,222],[197,214],[115,207],[136,207],[156,206],[177,207],[126,192],[147,191],[167,192],[137,178],[157,178]].map(p=>puri(p[0],p[1],11)).join('')
  +st('M100 212L122 170M108 222L138 166','#ffffff',4)+ink(box(92,158,116,76),2)+ink('M92 164L208 164M150 158L150 168',1.2)
  // clay matka with red cloth, steel tumblers, chutney jars
  +part('M226 234C212 214 216 190 238 184L270 184C292 190 296 214 282 234Z','#c8643a',{wax:'#dd8052',hatch:'r'})+st('M224 206q30 9 62 0','#fff1d6',2.6)+range(6,i=>fill(ell(230+i*10,213+(i>0&&i<5?2:0),1.800),'#fff1d6'))
  +part('M232 186q22 -9 44 0l5 12q-9 5 -13 -1q-7 7 -14 1q-7 6 -13 -1q-6 5 -14 1Z','#d92f3f',{ink:1.5,hatch:'r'})+part(rr(235,174,38,8,3),'#c8643a',{ink:1.5})
  +st('M262 176L276 150','#8d99a6',4)+ink('M262 176L276 150',1)
  +part(rr(296,206,15,28,3),'#2f9a55',{ink:1.4,hatch:'r'})+part(rr(295,200,17,7,2),'#f5c234',{ink:1.3})+part(rr(314,206,15,28,3),'#b3262c',{ink:1.4,hatch:'r'})+part(rr(313,200,17,7,2),'#f5c234',{ink:1.3})
  // counter and painted body
  +part(box(56,246,288,64),'#138a86',{wax:'#25a39d',hatch:[.82,0,1,1]})
  +part(rr(72,255,34,46,3),'#f5c234',{ink:1.5,on:range(3,i=>fill(ell(89,266+i*13,4.500),'#e23b3b')+fill(ell(80+i*0,266+i*13,2),'#fff1d6')+fill(ell(98,266+i*13,2),'#fff1d6'))})
  +part(rr(294,255,34,46,3),'#f5c234',{ink:1.5,hatch:'r',on:range(3,i=>fill(ell(311,266+i*13,4.500),'#e23b3b')+fill(ell(302,266+i*13,2),'#fff1d6')+fill(ell(320,266+i*13,2),'#fff1d6'))})
  +part(rr(118,254,164,48,5),'#fff1d6',{ink:1.8,wax:'#f3dfb8'})
  +st('M147 266q-15 -4 -16 12q1 15 16 11M158 265v26M175 265v26M158 278h17M184 291l9 -26l9 26M188 282h11M212 291l9 -26l9 26M216 282h11M236 265h22M247 265v26','#d92f3f',5.500)+fill(ell(268,278,4),'#138a86')
  +part(box(46,234,308,13),'#a8663a',{wax:'#c07d4b',hatch:'b'})
  // leaf bowls stacked on the counter edge
  +range(3,i=>part(`M210 ${226-i*5}q8 9 16 0Z`,'#5d9a3b',{ink:1}))
  // awning
  +part(poly([66,48],[334,48],[352,96],[48,96]),aw[1],{ink:0})
  +range(n,i=>part(poly([66+i*26.800,48],[66+(i+1)*26.800,48],[x0+(i+1)*w,98],[x0+i*w,98]),aw[i%2],{ink:1.300,wax:i%2?'#f6dfb6':'#f05a50',hatch:i>6?true:0}))
  +range(n,i=>part(`M${x0+i*w} 97L${x0+(i+1)*w} 97L${x0+(i+1)*w} 108q${-w/2} 15 ${-w} 0Z`,i%2?'#f3dcb0':'#c22c33',{ink:1.600}))
  +part(rr(60,40,280,10,4),'#a8663a',{ink:1.800,wax:'#c07d4b'})
  // bulbs, lemon and chillies
  +range(3,i=>ink(`M${120+i*80} 116L${120+i*80} 128`,1.300,{twice:false})+move('glow',fill(ell(120+i*80,136,13),'#ffe28a',.45),120+i*80,136,i*.4)+part(ell(120+i*80,135,6.500,7.500),'#ffd23f',{ink:1.300}))
  +move('sway',ink('M338 108L338 126',1.200)+part(ell(338,133,7.500,7),'#f5d432',{ink:1.300})+[0,1,2].map(i=>part(`M${333+i*4} 142q${i*4-6} 10 ${i*5-7} 22q${5-i} -8 ${8-i*2} -21Z`,'#2f9a55',{ink:1})).join(''),338,108)},
'Mumbai':()=>{const s='#e2b36b',l='#f2cd8d',d='#b98443',arch=(x,b,w,h)=>`M${x-w} ${b}L${x-w} ${b-h*.58}C${x-w} ${b-h*.84} ${x-w*.45} ${b-h*.92} ${x} ${b-h}C${x+w*.45} ${b-h*.92} ${x+w} ${b-h*.84} ${x+w} ${b-h*.58}L${x+w} ${b}Z`
  const blocks=(x,y,w,h,n)=>range(n,()=>{const a=R(x,x+w-16),b=y+Math.round(R(0,h/11))*11;return fill(box(a,b,R(12,20),9),rnd2()?l:d,.45)})
  const rnd2=()=>R(0,1)>.5,rows=(x,y,w,h)=>range(Math.floor(h/11),i=>ink(`M${x} ${y+11*(i+1)}L${x+w} ${y+11*(i+1)}`,.6,{twice:false,c:'#8a5a2b'}))
  const turret=(x,y,k)=>part(box(x-13*k,y-40*k,26*k,42*k),s,{ink:1.600,wax:l,hatch:'r',on:fill(arch(x,y,6*k,28*k),'#6e4522')+st(`M${x-13*k} ${y-31*k}h${26*k}`,d,2)})+part(box(x-17*k,y-46*k,34*k,7*k),l,{ink:1.500})+part(`M${x-12*k} ${y-46*k}C${x-12*k} ${y-59*k} ${x+12*k} ${y-59*k} ${x+12*k} ${y-46*k}Z`,s,{ink:1.500,hatch:'r'})+ink(`M${x} ${y-56*k}L${x} ${y-64*k}`,2)
  const wing=x=>part(box(x,196,68,132),s,{wax:l,on:blocks(x,200,68,120,10)+rows(x,200,68,126),hatch:x>200?'r':0})+part(arch(x+34,328,17,92),'#5b3a22',{ink:1.800,on:fill(arch(x+38,328,14,84),'#7fc4e8')+fill(box(x,304,68,30),'#2f7fc4')})+range(2,i=>part(arch(x+12+i*44,232,5,20),'#6e4522',{ink:1}))
    +part(box(x-5,186,78,12),l,{ink:1.600})+range(9,i=>part(box(x-3+i*8.600,177,5.500,9),s,{ink:1}))
  return part(rr(10,344,380,40,14),'#2f7fc4',{ink:0,wax:'#58a5e0'})+st('M24 366q9 -6 18 0t18 0M300 372q9 -6 18 0t18 0M150 376q9 -6 18 0t18 0','#d7effb',2.600)
  +turret(152,104,.78)+turret(248,104,.78)
  +wing(42)+wing(290)
  +part(box(104,108,192,220),s,{ink: 2,wax:l,on:blocks(104,112,192,210,30)+rows(104,112,192,214),hatch:[.86,0,1,1]})
  // frieze: two bands with carved diamonds and a jali
  +part(box(104,128,192,20),l,{ink:1.500})+range(15,i=>part(poly([112+i*12.500,138],[117+i*12.500,132],[122+i*12.500,138],[117+i*12.500,144]),d,{ink:.8}))
  // the great arch
  +part(arch(200,328,52,162),l,{ink:2})+part(arch(200,328,43,148),'#6e4522',{ink:1.800,on:fill(arch(205,330,36,136),'#8fd0ee')+st('M170 250q14 -9 24 0q12 -6 20 1','#ffffff',5)+fill(box(150,296,110,40),'#2f7fc4')+st('M168 308h22M204 316h26','#d7effb',2)+move('sail',part('M196 300l30 0l-5 9h-20Z','#d92f3f',{ink:1.200})+part('M209 299v-22l13 20Z','#fff7ea',{ink:1.200}))})
  +range(11,i=>{const a=Math.PI*(1-i/10);return fill(ell(200+Math.cos(a)*47.500,232-Math.sin(a)*52,2.200),d)})
  // tall niches either side
  +[122,278].map(x=>part(arch(x,300,11,62),'#6e4522',{ink:1.500,on:range(6,i=>st(`M${x-12} ${292-i*9}h24M${x-8+i*4} 238v64`,s,1.600))})+part(arch(x,212,9,38),'#6e4522',{ink:1.300,on:range(4,i=>st(`M${x-12} ${206-i*8}h24M${x-6+i*4} 174v40`,s,1.500))})).join('')
  // cornice and parapet
  +part(box(96,102,208,12),l,{ink:1.800})+range(20,i=>part(box(98+i*10.300,113,5.500,7),d,{ink:.8}))
  +turret(116,103,1)+turret(284,103,1)
  // steps and plaza
  +part(box(30,328,340,9),l,{ink:1.600})+part(box(20,337,360,10),s,{ink:1.600,hatch:'r'})
  +[[60,325],[74,326],[338,325]].map(([x,y])=>part(`M${x-7} ${y-1}q3 -9 9 -8q4 1 4 4l-4 4Z`,'#7d8794',{ink:1.100})).join('')
  +['M326 78q7 -7 11 0q5 -7 12 -1','M58 116q6 -6 10 0q4 -6 10 -1'].map(p=>ink(p,2,{twice:false})).join('')},
'MotoGP':()=>{const r='#e2362f',dk='#a81f22',tyre=(x,y,k)=>part(ell(x,y,60),'#2c2a33',{ink: 2,on:range(26,i=>{const a=i*Math.PI/13;return st(`M${x+Math.cos(a)*52} ${y+Math.sin(a)*52}L${x+Math.cos(a+.1)*60} ${y+Math.sin(a+.1)*60}`,'#4a4753',2)})})+part(ell(x,y,43),'#f5c234',{ink:1.600})+fill(ell(x,y,38),'#4a4753')
   +range(6,i=>{const a=i*Math.PI/3+k;return part(poly([x+Math.cos(a-.2)*9,y+Math.sin(a-.2)*9],[x+Math.cos(a-.1)*40,y+Math.sin(a-.1)*40],[x+Math.cos(a+.1)*40,y+Math.sin(a+.1)*40],[x+Math.cos(a+.2)*9,y+Math.sin(a+.2)*9]),'#f5c234',{ink:1.100})})
   +part(ell(x,y,24),'#c3cad3',{ink:1.300,on:range(12,i=>{const a=i*Math.PI/6;return fill(ell(x+Math.cos(a)*18,y+Math.sin(a)*18,2),'#6d7682')})})+part(ell(x,y,11),'#59616d',{ink:1.300})+part(ell(x,y,4),'#f5c234',{ink:1})+st(`M${x-47} ${y-24}q8 -16 22 -23`,'#8a8694',3)
  return part(rr(14,346,372,24,12),'#8d8a92',{ink:0,wax:'#a19ea6'})+range(9,i=>fill(box(22+i*41,357,20,6),i%2?'#fff7ea':r))
  // swingarm and tail behind the wheel
  +move('wheel',tyre(84,288,.3),84,288)+move('wheel',tyre(314,288,.1),314,288)
  +move('hum',''
  +part('M80 280L176 252L186 272L88 297Z','#9aa3ae',{hatch:'b',on:range(4,i=>fill(ell(112+i*17,279-i*5,4),'#59616d'))})+part(ell(84,288,9),'#c3cad3',{ink:1.500})
  // engine and exhaust
  +part('M150 214L262 208L252 300L162 304Z','#59616d',{on:range(7,i=>st(`M160 ${230+i*9}h70`,'#8b95a1',3))+part(ell(188,278,17),'#9aa3ae',{ink:1.300})+part(ell(188,278,8),'#c3cad3',{ink:1.200})+part(ell(222,284,12),'#9aa3ae',{ink:1.300})})
  +part('M34 226L112 216Q124 222 116 236L46 256Q30 244 34 226Z','#c3cad3',{hatch:'b',on:fill(poly([64,220],[82,218],[90,246],[72,250]),'#4aa8f0')})+part(ell(40,240,6,12),'#2c2a33',{ink:1.300})+st('M114 230Q150 240 168 296Q200 312 232 296','#8b95a1',7)+ink('M114 226Q152 236 171 292Q200 306 232 292',1.200)
  // fork
  +part(poly([262,170],[274,166],[322,284],[309,290]),'#f5c234',{ink:1.700,hatch:'r'})+part(poly([286,230],[300,224],[322,284],[309,290]),'#c3cad3',{ink:1.500})
  // tail and seat
  +part('M26 168L120 158L170 190L156 220L112 208L62 188Z',r,{wax:'#f2574c',hatch:'b',on:fill(poly([30,168],[100,160],[106,170],[52,180]),'#fff7ea')})+part('M70 160Q100 148 124 158L176 186Q160 196 138 192Q110 168 70 160Z','#2c2a33',{on:range(5,i=>st(`M${92+i*15} ${158+i*6}l5 -7`,'#5a5764',1.800))})+part(rr(20,165,13,9,3),'#ff6a4d',{ink:1.300})
  // fuel tank and fairing
  +part('M158 186Q176 142 226 142Q256 146 268 178L232 216L166 214Z',r,{wax:'#f2574c',on:st('M184 166q16 -14 38 -14','#ffc2b8',5)+fill('M160 204L268 180L268 192L166 216Z','#fff7ea')})
  +part('M214 180L286 128Q322 134 346 176Q330 194 296 200L286 262Q262 312 196 314L176 296Q214 276 220 236Z',r,{ink: 2,wax:'#f2574c',hatch:[.45,.5,1,1],on:fill('M296 200Q258 214 240 262Q222 296 176 298L200 330L300 300L310 190Z',dk,.75)+fill('M236 178L330 156L346 176L300 190L240 206Z','#1b2468')+fill('M182 292Q232 284 252 214L268 212Q256 296 192 308Z','#f5c234')})
  +part('M286 128Q276 108 262 104Q302 98 332 146Q326 152 316 154Z','#bfe4f2',{ink:1.800,on:st('M284 112q20 8 32 34','#ffffff',4)})
  +part(ell(276,186,20,19),'#fff7ea',{ink:1.700})+st('M270 178l7 -5v26','#1b2468',5.500)
  +part('M322 160L342 170Q338 178 324 176Z','#ffe28a',{ink:1.300})
  +range(3,i=>ink(`M${232-i*2} ${244+i*10}l22 -5`,2,{twice:false}))
  +st('M282 142L244 128','#2c2a33',8)+ink('M282 138L240 122',1.200)+part(ell(241,127,5.500),r,{ink:1.200})
  // front mudguard
  +part('M262 244Q296 212 346 238Q362 248 368 266Q330 234 268 254Z',r,{wax:'#f2574c',hatch:'r'})
  +st('M196 300l-22 6','#2c2a33',5))},
'Chess':()=>{const cr='#f7e6c4',cd='#dcbd8a',bk='#4a2b2b',bl='#6d4340'
  const base=(x,y,w,c,d,k)=>part(`M${x-w*.8} ${y-16*k}L${x+w*.8} ${y-16*k}Q${x+w} ${y-12*k} ${x+w} ${y-3*k}L${x+w} ${y}Q${x} ${y+9*k} ${x-w} ${y}L${x-w} ${y-3*k}Q${x-w} ${y-12*k} ${x-w*.8} ${y-16*k}Z`,c,{hatch:'r',wax:d})+part(rr(x-w*.66,y-24*k,w*1.320,9*k,4*k),c,{ink:1.600,hatch:'r'})
  const cell=(i,j)=>{const p=(u,v)=>[24+v*22+u*(352-v*44)/8,364-v*21];return part(poly(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)),(i+j)%2?'#f3dcae':'#8a4a2c',{ink:.9,wax:(i+j)%2?'#fbeccb':'#a05c39'})}
  return part(poly([20,364],[380,364],[380,384],[20,384]),'#6b3a22',{wax:'#8a4f31',hatch:'b'})+range(4,j=>range(8,i=>cell(i,3-j)))
  // rook behind
  +base(88,316,30,bk,bl,1)+part('M70 294L74 232L102 232L106 294Z',bk,{wax:bl,hatch:'r',on:ink('M72 262h32M73 250h30',1,{c:'#b98a7c'})})+part('M64 234L64 206L74 206L74 214L83 214L83 206L93 206L93 214L102 214L102 206L112 206L112 234Z',bk,{wax:bl})+st('M78 286l3 -44','#a5776b',3)
  // king behind
  +base(312,312,33,bk,bl,1)+part('M292 290Q302 240 294 206L330 206Q322 240 332 290Z',bk,{wax:bl,hatch:'r'})+part(rr(288,198,48,9,4),bk,{ink:1.500,wax:bl})+part('M294 198Q280 162 298 156Q312 150 326 156Q344 162 330 198Z',bk,{wax:bl,hatch:'r',on:st('M312 158v40M300 162q-6 16 2 36M324 162q6 16 -2 36','#a5776b',2)})+part(poly([308,154],[308,142],[299,142],[299,134],[308,134],[308,125],[316,125],[316,134],[325,134],[325,142],[316,142],[316,154]),'#f5c234',{ink:1.600})
  // knight in front
  +fill(ell(206,352,74,10),INK,.28)
  +move('hop',base(200,350,66,cr,'#fff6e2',1.250)+part(rr(152,307,96,12,5),'#d9343a',{ink:1.700,hatch:'r'})
  +part('M160 308Q158 262 186 232Q160 236 142 250Q126 254 118 240Q110 230 116 220L150 168Q152 142 176 128L180 100L200 122Q250 130 262 190Q270 250 246 308Z',cr,{ink: 2,wax:'#fff6e2',hatch:[.55,.45,1,1],on:fill('M214 120Q236 170 220 226Q206 262 222 312L280 312L280 110Z',cd,.85)})
  // mane: carved locks down the neck
  +range(7,i=>{const a=[[200,122],[222,132],[239,150],[250,174],[256,200],[257,228],[254,256]][i];return part(`M${a[0]-8} ${a[1]-4}C${a[0]+12} ${a[1]-8} ${a[0]+26} ${a[1]+8} ${a[0]+17} ${a[1]+36}C${a[0]+10} ${a[1]+26} ${a[0]} ${a[1]+26} ${a[0]-14} ${a[1]+28}C${a[0]-4} ${a[1]+18} ${a[0]-4} ${a[1]+8} ${a[0]-8} ${a[1]-4}Z`,i%2?'#e9cd9b':cd,{ink:1.600,on:st(`M${a[0]+3} ${a[1]+4}q10 8 4 24`,'#b98f56',1.800)})})
  +part('M178 126L180 100L198 122Q188 122 178 126Z',cd,{ink:1.600})
  +part(ell(170,166,7.500,6.500),INK,{ink:1})+fill(ell(167.500,164,2.200),'#ffffff')+ink('M158 156Q168 148 182 156',2)+ink('M160 176q9 5 20 0',1.200)
  +fill(ell(125,229,3.600,2.600),INK)+ink('M124 246Q138 240 146 232',2)+ink('M186 232Q204 222 208 196',2)+ink('M176 196q-6 14 -18 20',1.200)
  +st('M174 292Q176 262 194 244','#ffffff',5),200,350)}
}
