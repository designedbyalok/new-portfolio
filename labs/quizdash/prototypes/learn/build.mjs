// A rough page to judge the crayon poses and the new Learn layout. Run: bun prototypes/learn/build.mjs, then open index.html.
// Everything is inlined, so the page works on its own. It is not part of the app and nothing here ships.
import {join} from 'node:path'
import {poses} from '../../crayons/poses/poses.js'
import {still,frames,texture} from '../../crayons/poses/draw.js'
import {figure} from '../../crayons/poses/figure.js'
const root=join(import.meta.dir,'../..'),data=async(f,type)=>`data:${type};base64,`+Buffer.from(await Bun.file(join(root,f)).bytes()).toString('base64')
const webp=f=>data('public/art/'+f+'.webp','image/webp')
const names=['yoga-fitness','artificial-intelligence','chess','math-computing','money','books','lotus'].filter(n=>n!=='lotus'),pics=Object.fromEntries(await Promise.all(names.map(async n=>[n,await webp('tiles/'+n)])))
const dash=await webp('dash-3d'),font=await data('crayons/geist.woff2','font/woff2')
const library=await Bun.file(join(root,'content/learn/library.json')).json(),path=id=>library.paths.find(p=>p.id===id)

let n=0
const pic=(id,{bg='#45b8f5',ground=true,cls='',box='0 0 160 120'}={})=>{ const s=still(id),k='x'+n++; return `<svg class="${cls}" viewBox="${box}" style="background:${bg}" role="img" aria-label="${poses[id].name}"><defs>${texture(k)}</defs><g filter="url(#${k})">${ground?s.ground:''}${s.person}</g></svg>` }
const icon={check:'<path d="M5 12.500l5 5L19 7.500"/>',star:'<path d="M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.300L12 17.100 6.400 20.200l1.200-6.300L3 9.600l6.300-.8z" fill="currentColor"/>',flag:'<path d="M6 21V4h11l-2.500 4L17 12H6"/>',back:'<path d="M15 5l-7 7 7 7"/>',again:'<path d="M4 5v5h5M4.500 10a8 8 0 1 1-.4 4"/>',go:'<path d="M9 5l7 7-7 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',play:'<path d="M8 5l11 7-11 7z" fill="currentColor"/>',book:'<path d="M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>',search:'<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4 4"/>',people:'<circle cx="9" cy="8" r="3.500"/><path d="M3 20c0-4 2.500-6 6-6s6 2 6 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3 2.700 3 5.500"/>'}
const I=(k,s=22)=>`<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon[k]}</svg>`

const notes={'011':'Foot high on the inner thigh with the toes down, never on the knee. Hips level, eyes open and looking ahead.','007':'Front knee bent to a right angle over the ankle, back leg straight, arms in one line, eyes over the front hand.','017':'Knees on the backs of the upper arms, elbows bent, back rounded, weight forward over the hands.','019':'Body and legs make a V. Straight back, straight legs, arms level beside the legs.','034':'Hips are the highest point. Straight arms and back in one line, head hanging between the arms.','041':'Hips and legs stay on the mat. Hands beside the chest, elbows bent and pointing back.'}
const card=([id,p])=>`<article class="pose" data-pose="${id}"><button class="stage" aria-label="Play how ${p.name} forms">${pic(id)}</button><div class="about"><h3>${p.name}</h3><p class="sk">${p.sanskrit}</p><p>${notes[id]}</p><p class="refs">Photos: ${p.seen.map((u,i)=>`<a href="${u}" target="_blank" rel="noreferrer">${i+1}</a>`).join(' ')}</p></div></article>`

// ---------- the layout ----------
const nav=on=>`<nav>${[['play','Play'],['book','Learn'],['search','Topics'],['people','Friends']].map(([i,t])=>`<span class="${t===on?'on':''}">${I(i,24)}${t}</span>`).join('')}</nav>`
const art=(k,c='')=>`<img class="art ${c}" src="${pics[k]}" alt="">`
const home=`<div class="screen white"><div class="scroll">
  <h1>Learn</h1>
  <section class="carry"><div class="carryPic">${pic('017',{bg:'none',box:'24 6 116 98',ground:false})}</div><p>Name That Pose</p><h2>On Your Hands</h2><div class="pips"><i class="d"></i><i class="d"></i><i class="n"></i><i></i><i></i><i></i></div><span class="go">Carry on</span></section>
  <div class="due"><i>${I('again')}</i><b>3 ideas to review</b>${I('go',20)}</div>
  <h2 class="sub">Subjects</h2>
  <div class="bento">
    <div class="b yoga"><b>Yoga</b><small>4 courses</small>${pic('007',{bg:'none',ground:false,box:'16 0 128 114'})}</div>
    <div class="b ai"><b>Artificial Intelligence</b><small>8 units</small>${art('artificial-intelligence')}</div>
    <div class="b logic"><b>Logic and Puzzles</b>${art('chess')}</div>
    <div class="b maths"><b>Everyday Maths</b>${art('math-computing')}</div>
    <div class="b money"><b>Money Basics</b><small>6 units</small>${art('money')}</div>
  </div></div>${nav('Learn')}</div>`
const subject=`<div class="screen" style="background:#45b8f5"><div class="scroll">
  <span class="round">${I('back')}</span>
  <header class="yogaTop"><h1>Yoga</h1>${pic('019',{bg:'none',box:'2 22 156 92'})}</header>
  <div class="sheet">
    <div class="course first"><span class="lvl">Start here</span><h2>Yoga Basics</h2><p>What it is, where it came from, and how to practise safely</p>${art('yoga-fitness')}</div>
    <div class="course posesC"><span class="lvl">Beginner</span><h2>Name That Pose</h2><p>60 poses, from Mountain to Headstand</p><div class="strip">${['017','034','041'].map(id=>pic(id,{bg:'#8fd6fb'})).join('')}</div><div class="barr"><i style="width:22%"></i></div></div>
    <div class="course hathaC"><span class="lvl">Intermediate</span><h2>Hatha Yoga</h2><p>Breath, locks and the old practice texts</p></div>
    <div class="course textsC"><span class="lvl">Advanced</span><h2>Texts and Philosophy</h2><p>The Gita, the Upanishads and the Yoga Sutra</p>${art('books')}</div>
  </div></div></div>`

const bands=[['#45b8f5','#00263d','007'],['#1fc8b4','#00312c','017'],['#ffc928','#3b2600',null],['#ff8f1f','#3a1700','034'],['#f3b4d0','#46102b','041'],['#4b3fe0','#fff',null]]
const xs=[84,196,286,214,104,150,262]
const wave=(c,i)=>`<svg class="wave" viewBox="0 0 375 46" preserveAspectRatio="none" aria-hidden="true"><path d="${i%2?'M0 30C70 0 150 6 210 24S330 44 375 16V47H0z':'M0 14C60 44 130 40 190 20S310 2 375 30V47H0z'}" fill="${c}"/></svg>`
const map=`<div class="screen" style="background:${bands[0][0]}"><div class="scroll map"><span class="round">${I('back')}</span>
  <h1>Name That Pose</h1>
  ${path('poses').units.map((u,i)=>{
    const [bg,ink,id]=bands[i],stops=[...u.steps.map(s=>s.title),'Unit check'],pts=stops.map((_,k)=>[xs[k],36+k*84])
    const trail=pts.map(([x,y],k)=>k?`C${pts[k-1][0]} ${y-34} ${x} ${y-50} ${x} ${y}`:`M${x} ${y}`).join('')
    return `<section style="background:${bg};color:${ink}">${i?wave(bg,i):''}<div class="unitTop"><div><small>Unit ${i+1}</small><h2>${u.title}</h2></div>${id?pic(id,{bg:'none',ground:false,box:id==='007'?'14 0 132 114':id==='017'?'24 6 116 98':'0 10 160 90'}):''}</div>
    <div class="trail" style="height:${stops.length*84}px"><svg viewBox="0 0 375 ${stops.length*84}" aria-hidden="true"><path d="${trail}" fill="none" stroke="${ink}" stroke-opacity=".28" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 17"/></svg>
    ${stops.map((t,k)=>{ const [x,y]=pts[k],done=i===0||i===1&&k<2,now=i===1&&k===2,right=x<190
      return `<div class="stone ${done?'done':''} ${now?'now':''} ${k===6?'flag':''}" style="left:${x}px;top:${y}px">${now?`<img class="dash" src="${dash}" alt="">`:''}<i>${done?I('check',26):k===6?I('flag',26):k+1}</i><span class="${right?'r':'l'}">${t}</span></div>` }).join('')}</div></section>`}).join('')}</div></div>`
const question=`<div class="screen" style="background:#45b8f5"><div class="scroll quiz"><span class="round">${I('x')}</span><div class="segs">${[1,1,2,0,0,0].map(v=>`<i class="${v===1?'d':v===2?'n':''}"></i>`).join('')}</div>
  <div class="frame">${pic('017')}</div><h2>Which pose is this?</h2><div class="ans">${['Side Plank','Crow Pose','Garland Pose','Peacock Pose'].map(a=>`<span>${a}</span>`).join('')}</div></div></div>`

const movie=Object.fromEntries(Object.entries(poses).map(([id,p])=>[id,frames(p,6).map(figure)]))
await Bun.write(join(import.meta.dir,'index.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Learn: poses and layout</title><style>
@font-face{font-family:Geist;src:url(${font}) format('woff2');font-weight:100 900}
*{box-sizing:border-box;margin:0}body{background:#fff;color:#15141a;font:16px/1.4 Geist,system-ui,sans-serif;padding:36px clamp(16px,4vw,56px) 80px}
.page>h1{font-size:44px;letter-spacing:-.045em;line-height:1}.page>p{color:#6c6b75;max-width:60ch;margin:10px 0 22px;font-size:17px}.page>h1:not(:first-child){margin-top:72px}
.poses{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(420px,100%),1fr));gap:28px 22px}.stage{display:block;width:100%;padding:0;border:0;border-radius:28px;overflow:hidden;cursor:pointer;background:#45b8f5}.stage svg{display:block;width:100%}.stage:focus-visible{outline:4px solid #15141a;outline-offset:3px}
.about{padding:12px 4px 0}.about h3{font-size:22px;letter-spacing:-.03em}.about p{color:#6c6b75;font-size:15px}.about .sk{color:#15141a;font-weight:600}.refs{margin-top:4px}.refs a{color:inherit;font-weight:700;padding:4px 6px}
.phones{display:flex;flex-wrap:wrap;gap:34px 30px}.phones figure{width:375px}.phones figcaption{padding:12px 6px 0;color:#6c6b75;font-size:15px}.phones figcaption b{display:block;color:#15141a;font-size:18px;letter-spacing:-.02em}
.screen{position:relative;width:375px;height:780px;border-radius:44px;overflow:hidden;box-shadow:0 0 0 9px #15141a;margin:9px 0}.screen.white{background:#fff}.scroll{height:100%;overflow-y:auto;scrollbar-width:none;padding:26px 18px 110px}.i{flex:none;display:block}
.screen h1{font-size:42px;letter-spacing:-.05em;line-height:1}.round{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:#00263d24;color:#00263d}
nav{position:absolute;z-index:5;inset:auto 14px 14px;display:grid;grid-template-columns:repeat(4,1fr);background:#f1f1f4;border-radius:32px;padding:6px}nav span{display:grid;justify-items:center;gap:2px;padding:7px 0;border-radius:26px;font-size:12px;font-weight:700}nav .on{background:#15141a;color:#fff}
.carry{position:relative;overflow:hidden;margin:18px 0 12px;padding:20px;border-radius:32px;background:#45b8f5;color:#00263d}.carry p{font-weight:700}.carry h2{font-size:31px;line-height:1;letter-spacing:-.045em;width:130px;margin:6px 0 40px}.carryPic{position:absolute;right:4px;top:18px;width:184px}.carryPic svg{display:block}
.pips{display:flex;gap:6px;margin-bottom:18px}.pips i{width:20px;height:20px;border-radius:50%;background:#00263d26}.pips .d{background:#00263d}.pips .n{background:#fff;box-shadow:0 0 0 4px #00263d}
.go{position:relative;display:block;text-align:center;padding:16px;border-radius:20px;background:#fff;color:#15141a;font-weight:800;font-size:20px;letter-spacing:-.03em;box-shadow:0 5px 0 #1f7fb4}
.due{display:flex;align-items:center;gap:12px;padding:10px 16px 10px 10px;border-radius:24px;background:#f1f1f4;font-size:17px}.due b{flex:1}.due i{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:#ffc928}.sub{font-size:24px;letter-spacing:-.035em;margin:24px 0 10px}
.bento{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:104px;gap:10px}.b{position:relative;overflow:hidden;padding:14px 16px;border-radius:26px}.b b{position:relative;z-index:1;display:block;font-size:19px;line-height:1.08;letter-spacing:-.03em}.b small{position:relative;z-index:1;font-weight:650;font-size:14px}.b .art{position:absolute;right:-6px;bottom:-10px;width:104px}.b>svg{position:absolute;right:-4px;bottom:-14px;width:258px}
.yoga{grid-column:1/-1;grid-row:span 2;background:#45b8f5;color:#00263d}.yoga b{font-size:34px}.ai{grid-row:span 2;background:#9ccdf0;color:#0c2c42}.ai .art{width:148px}.logic{background:#4b3fe0;color:#fff}.logic b,.maths b{width:84px}.maths{background:#1fc8b4;color:#00312c}.logic .art,.maths .art{width:86px;bottom:-4px}.money{grid-column:1/-1;background:#b9dd3f;color:#233000}
.yogaTop{position:relative;color:#00263d;margin-top:-47px}.yogaTop h1{font-size:46px;padding-left:60px}.yogaTop svg{display:block;width:calc(100% + 36px);margin:-6px -18px -26px}
.sheet{position:relative;margin:0 -18px -110px;padding:18px 18px 40px;border-radius:34px 34px 0 0;background:#fff;display:grid;gap:12px}.course{position:relative;overflow:hidden;border-radius:28px;padding:16px 18px}.course h2{font-size:25px;letter-spacing:-.04em;line-height:1.05;margin:8px 0 4px}.course p{font-size:15px;line-height:1.3;max-width:205px}.lvl{font-size:14px;font-weight:750;opacity:.85}.course .art{position:absolute;right:-4px;bottom:-8px;width:118px}
.first{background:#ff8f1f;color:#3a1700}.posesC{background:#45b8f5;color:#00263d}.posesC p{max-width:none}.hathaC{background:#0f8f9c;color:#fff}.hathaC p{max-width:none}.textsC{background:#f3b4d0;color:#46102b}.strip{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}.strip svg{display:block;width:100%;border-radius:14px}.barr{height:10px;border-radius:9px;background:#00263d26}.barr i{display:block;height:100%;border-radius:9px;background:#00263d}
.map{padding:26px 0 0}.map .round{position:absolute;z-index:3;left:18px;top:22px}.map>h1{padding:58px 18px 8px;color:#00263d}.map section{position:relative;padding-bottom:26px}.map .wave{position:absolute;left:0;bottom:calc(100% - 1px);width:100%;height:46px}.unitTop{position:relative;display:flex;justify-content:space-between;min-height:150px;padding:16px 18px 0}.unitTop small{font-weight:750;font-size:15px}.unitTop h2{font-size:29px;line-height:1;letter-spacing:-.045em;width:160px;margin-top:4px}.unitTop svg{position:absolute;right:4px;top:-8px;width:196px}
.trail{position:relative}.trail>svg{position:absolute;inset:0;width:100%;height:100%}.stone{position:absolute;width:0;height:0}.stone i{position:absolute;left:-31px;top:-27px;display:grid;place-items:center;width:62px;height:54px;border-radius:50%;background:#fff;color:#15141a;font:800 22px Geist;box-shadow:0 7px 0 color-mix(in srgb,currentColor 0%,#0003)}.stone.done i{background:#15141a;color:#fff}.stone.flag i{border-radius:20px}.stone.now i{box-shadow:0 7px 0 #0003,0 0 0 6px #ffffff70}
.stone span{position:absolute;top:0;translate:0 -50%;width:max-content;max-width:150px;font-weight:750;font-size:17px;line-height:1.1;letter-spacing:-.02em}.stone .r{left:44px}.stone .l{right:44px;text-align:right}.dash{position:absolute;z-index:2;width:92px;left:-46px;bottom:4px}
.quiz .round{margin-bottom:0}.segs{display:grid;grid-template-columns:repeat(6,1fr);gap:5px;margin:-27px 0 36px 60px}.segs i{height:9px;border-radius:9px;background:#00263d26}.segs .d{background:#0b7f4c}.segs .n{background:#fff}.frame{background:#fff;padding:10px;border-radius:30px}.frame svg{display:block;width:100%;border-radius:21px}.quiz h2{font-size:29px;letter-spacing:-.04em;margin:20px 0 14px;color:#00263d;text-align:center}.ans{display:grid;gap:9px}.ans span{background:#fff;border-radius:20px;padding:16px;font-weight:700;font-size:18px;text-align:center;box-shadow:0 4px 0 #1f7fb4}
</style><div class="page"><h1>Poses</h1><p>Six poses to judge the style by. Point at a picture or press it to see the pose form.</p><div class="poses">${Object.entries(poses).map(card).join('')}</div>
<h1>Learn layout</h1><p>These are pictures, not working screens. Scroll inside a phone to see more.</p><div class="phones">
<figure>${home}<figcaption><b>Learn</b>The next lesson comes first, then one tile per subject.</figcaption></figure><figure>${subject}<figcaption><b>Yoga</b>Four courses, in order of difficulty.</figcaption></figure><figure>${map}<figcaption><b>A course</b>A walk through one land per unit, with Dash on your next step.</figcaption></figure><figure>${question}<figcaption><b>A question</b>How a pose looks while you play.</figcaption></figure></div></div>
<script>const here=document.querySelector('.now'),map=here.closest('.map');map.scrollTop=here.getBoundingClientRect().top-map.getBoundingClientRect().top-430;const movie=${JSON.stringify(movie)};let playing
document.querySelectorAll('.pose').forEach(card=>{const id=card.dataset.pose,all=movie[id],b=card.querySelector('.stage'),g=b.querySelector('g[filter]>g:last-of-type')
const stop=()=>{clearTimeout(playing);playing=0;g.innerHTML=all.at(-1)}
// Unwinds quickly from the finished pose, forms it step by step, then holds.
const order=[...all.keys()],run=[...order.filter(i=>i%3===0).reverse(),...order]
const play=loop=>{clearTimeout(playing);let i=0;const tick=()=>{g.innerHTML=all[run[i]];const at=run[i];i++;if(i<run.length)playing=setTimeout(tick,i<=run.length-order.length?70:at%6===0?330:120);else if(loop)playing=setTimeout(()=>{i=0;tick()},2400)};tick()}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!calm)play(true)});b.addEventListener('pointerleave',stop);b.addEventListener('click',()=>play(false))})</script></html>`)
