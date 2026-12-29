// Home → category → topic → match. Each screen has one picture, one title and one main button.
import {grouped,topics,info,asset} from '../../public/lobby.js'
import {glass} from '../../web/glass.js'
import {icons} from '../../public/icons.js'
import {shape,scene,topicArt,paint,palette} from './shapes.js'
const $=(s,r=document)=>r.querySelector(s),calm=matchMedia('(prefers-reduced-motion: reduce)').matches
const icon=(n,s=24,fill)=>`<svg width="${s}" height="${s}" aria-hidden="true" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${icons[n]}</svg>`
const groups=grouped(topics),home=Object.fromEntries(groups.flatMap(g=>g.ids.map(id=>[id,g.title])))
const order=['World','Movies','Sports','Music','India','Science','TV shows','Gaming','Food','Tech','Arts','Politics','Comedy','Business','Lifestyle']
// Made-up progress, so the mock-up looks lived in: level and how far through it.
const level={flags:[4,60],geography:[3,25],movies:[2,80],football:[6,40],space:[1,70],music:[2,10],cricket:[5,55],'harry-potter':[3,45],jaipur:[1,50],'indian-states':[2,65]}
const picks=[['flags','Today’s quiz'],['harry-potter','Carry on'],['football','Carry on'],['space','Something new'],['music','A quick one']]
const kind=id=>info[id].scene?(info[id].format==='poster'?'poster':'photo'):'plain'
const art=id=>kind(id)==='plain'?topicArt(id,home[id]):`<img alt="" loading="lazy" src="${asset(info[id].cover)}">`
const has=q=>t=>t.toLowerCase().includes(q)
// Long categories get a few plain headings.
const parts={India:[['Places',/^(ahmedabad|amritsar|andhra|bengaluru|bihar|chennai|delhi|goa|gujarat|himachal|hyderabad|jaipur|kashmir|karnataka|kerala|kochi|kolkata|ladakh|lucknow|madhya|maharashtra|mumbai|north-east|odisha|pune|punjab|rajasthan|tamil|uttar|varanasi|west-b)/],['History',/^(ancient|freedom|indian-monuments|mughal|maratha|ramayana)/]],
Sports:[['Cricket',/cricket|^ipl/],['Football',/football|premier/]],World:[['History',/history|ancient|greece|wars|explorers|myth/],['Places',/^(geography|flags|capitals|africa|asia|europe|japan|usa|landmarks|waterways|indian-geo)/]]}

const app=$('#app')
app.innerHTML=`<main id="view"></main><nav class="tabs glass e2e-fixed" aria-label="Main">${[['','Play','Play'],['topics','Search','Topics'],['friends','Users','Friends']].map(([d,i,n])=>`<button data-go="${d}">${icon(i,23)}<span>${n}</span></button>`).join('')}</nav><div class="note e2e-fixed" role="status"></div>`
const view=$('#view'),tabs=$('.tabs')
let bird,at=0,now='',mood,wait

const row=id=>{const [n,done]=level[id]??[];return `<button class="row" data-go="t/${id}" style="${paint(home[id])}"><span class="thumb ${kind(id)}">${art(id)}</span><span class="about"><b>${info[id].title}</b>${n?`<span class="meter" aria-hidden="true"><i style="width:${done}%"></i></span>`:`<small>${info[id].count.toLocaleString()} questions</small>`}</span>${n?`<span class="lv">Level ${n}</span>`:''}</button>`}
const poster=id=>{const [n]=level[id]??[];return `<button class="film ${kind(id)}" data-go="t/${id}" style="${paint(home[id])}"><span class="thumb ${kind(id)}">${art(id)}</span><b>${info[id].title}</b><small>${n?'Level '+n:info[id].count.toLocaleString()+' questions'}</small></button>`}
const list=ids=>{const films=ids.filter(id=>info[id].format==='poster').length>ids.length/2;return films?`<div class="films">${ids.map(poster).join('')}</div>`:`<div class="rows">${ids.map(row).join('')}</div>`}
const back=`<button class="round back" data-back aria-label="Back">${icon('ChevronLeft')}</button>`

const screens={
  home(){const [id,why]=picks[at],w=home[id];return {tone:w,tab:0,html:`<section class="home">
    <header><button class="chip me" data-note="Your profile isn’t in this mock-up yet" aria-label="Your profile"><img alt="" src="/me.png"></button><button class="chip streak" data-streak aria-expanded="false" aria-label="4 day streak">${icon('Flame',24,1)}4</button></header><div class="week" hidden><b>4 days in a row</b><div>${['M','T','W','T','F','S','S'].map((d,i)=>`<span class="${i<4?'done':''}">${icon('Flame',20,1)}<small>${d}</small></span>`).join('')}</div><p>Play tomorrow to make it 5.</p></div>
    <div class="backdrop">${scene(id,w)}</div><button class="nest" aria-label="Say hi to your bird"></button>
    <div class="stage"><div class="words"><p>${why}</p><h1>${info[id].title}</h1></div><button class="go" data-go="play/${id}">Play</button><div class="dots">${picks.map((p,i)=>`<button data-pick="${i}" aria-label="${info[p[0]].title}" ${i===at?'aria-current="true"':''}></button>`).join('')}</div></div></section>`}},
  topics(){return {tab:1,html:`<section class="page"><h1>Topics</h1><label class="find">${icon('Search',20)}<input type="search" placeholder="Search ${topics.length} topics" aria-label="Search topics" autocomplete="off"></label><div id="found"><div class="tiles">${order.map(n=>`<button class="tile" data-go="c/${n}" style="${paint(n)}"><b>${n}</b>${shape(n)}</button>`).join('')}</div></div></section>`}},
  c(name){const ids=[...groups.find(g=>g.title===name).ids].sort((a,b)=>!!level[b]-!!level[a]);const used=new Set(),mine=ids.filter(i=>level[i]),out=[]
    if(mine.length){mine.forEach(i=>used.add(i));out.push(['Carry on',mine])}
    const sets=(parts[name]??[]).map(([t,re])=>{const s=ids.filter(i=>!used.has(i)&&re.test(i));s.forEach(i=>used.add(i));return [t,s]})
    const rest=ids.filter(i=>!used.has(i));out.push([out.length||sets.length?(sets.length?'More topics':'All topics'):'',rest],...sets)
    return {tone:name,bare:1,html:`<section class="category"><header>${back}<div class="wide"><h1>${name}</h1>${shape(name)}</div></header><div class="wide body">${out.filter(o=>o[1].length).map(([t,s])=>(t?`<h2>${t}</h2>`:'')+list(s)).join('')}</div></section>`}},
  t(id){const w=home[id],[n,done]=level[id]??[1,0];return {tone:w,bare:1,html:`<section class="topic">${back}<div class="cover ${kind(id)}">${art(id)}</div><div class="deed"><h1>${info[id].title}</h1><div class="rank"><span>Level ${n}</span><span class="meter"><i style="width:${done}%"></i></span><span>${n+1}</span></div><button class="go" data-go="play/${id}">Play</button><button class="quiet" data-note="Challenges aren’t in this mock-up">Challenge a friend</button></div></section>`}},
  play(id){return {tone:home[id],bare:1,html:`<section class="home meet">${back}<div class="backdrop">${scene(id,home[id])}</div><div class="nest"></div><div class="stage"><p>${info[id].title}</p><h1 id="state">Finding a player</h1><div class="beat"><i></i><i></i><i></i></div></div></section>`}},
  friends(){return {tab:2,html:`<section class="page empty"><h1>Friends</h1><p>Friends and your profile aren’t in this mock-up yet.</p></section>`}}
}
const root=document.documentElement;let stop
const tint=name=>{for(const k of ['--bg1','--ink','--sa','--sb','--sc'])root.style.removeProperty(k);if(name)for(const p of paint(name).split(';')){const [k,v]=p.split(':');root.style.setProperty(k,v)}}
function draw(){
  const [name,arg]=decodeURIComponent(location.hash.slice(1)).split('/'),s=(screens[name||'home']??screens.home)(arg)
  clearTimeout(wait);now=name||'home'
  tint(s.tone);document.body.classList.toggle('light',!s.tone);root.dataset.now=now
  $('meta[name=theme-color]').content=s.tone?palette[s.tone][0]:'#ffffff'
  view.innerHTML=s.html;tabs.hidden=!!s.bare;if(s.tab!=null)tabs.style.setProperty('--at',s.tab)
  tabs.querySelectorAll('button').forEach((b,i)=>i===s.tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))
  // Home and the match screens fill the glass, behind the browser's own bars. Everything else scrolls as usual.
  if(now==='home'||now==='play'){if(!stop)stop=edgeToEdge.start()}else{stop?.();stop=null}
  const nest=$('.nest');if(bird){if(nest){nest.append(bird.canvas);bird.start()}else bird.stop();bird.feel('cool')}
  if(now==='play'){bird?.feel('think');wait=setTimeout(()=>{$('#state').textContent='Here we go!';$('.beat').hidden=true;bird?.feel('happy');bird?.play('jump');wait=setTimeout(()=>{note('The match would start here');wait=setTimeout(()=>history.back(),1700)},900)},2300)}
}
// The picture you tap grows into the next screen, and shrinks back when you return.
let from
async function change(){
  const old=now,next=decodeURIComponent(location.hash.slice(1)),id=next.split('/')[1],deep=next.split('/')[0]
  const old$=from??(old==='t'?$('.cover'):old==='c'?$('.category header'):null);from=null
  const flat=old==='home'||deep==='play'||deep===''||old==='play'
  if(!document.startViewTransition||calm||flat){draw();if(!edgeToEdge.active())scrollTo(0,flat?tops[now]??0:0);if(!calm)view.animate({opacity:[0,1]},{duration:220,easing:'ease-out'});return}
  if(old$&&!flat)old$.style.viewTransitionName='hero'
  const gone=last.id,t=document.startViewTransition(()=>{draw();scrollTo(0,deep==='c'&&old==='t'?last.y:deep==='c'||deep==='t'?0:tops[now]??0)
    if(flat)return
    const to=now==='t'?$('.cover'):now==='c'&&old!=='t'?$('.category header'):gone?$(`[data-go="${CSS.escape(gone)}"]`):null
    if(to)(to.querySelector('.thumb')??to).style.viewTransitionName='hero'})
  await t.finished.catch(()=>{});document.querySelectorAll('[style*=view-transition]').forEach(e=>e.style.viewTransitionName='')
}
const last={},tops={}
addEventListener('hashchange',change)
document.addEventListener('click',e=>{
  const go=e.target.closest('[data-go]'),pick=e.target.closest('[data-pick]'),n=e.target.closest('[data-note]')
  if(e.target.closest('[data-back]'))return history.length>1?history.back():location.hash=''
  const s=e.target.closest('[data-streak]'),w=$('.week');if(s||w&&!w.hidden&&!e.target.closest('.week')){w.hidden=!w.hidden;$('[data-streak]').setAttribute('aria-expanded',!w.hidden);if(s){tap();bird?.feel(w.hidden?'cool':'happy')}if(s)return}
  if(n)return note(n.dataset.note);if(pick)return swap(+pick.dataset.pick)
  if(go){if(!go.closest('.tabs,.home')){last.id=go.dataset.go;last.y=scrollY;from=go.querySelector('.thumb')??go}if(now!=='c')tops[now]=scrollY;tap();location.hash=go.dataset.go;return}
  if(e.target.closest('button.nest')&&!dragged)hello()
})
document.addEventListener('input',e=>{if(!e.target.matches('.find input'))return;const q=e.target.value.trim().toLowerCase(),hit=topics.filter(id=>[info[id].title,home[id],...(info[id].keywords??[])].some(has(q))).slice(0,40)
  $('#found').innerHTML=!q?new DOMParser().parseFromString(screens.topics().html,'text/html').querySelector('#found').innerHTML:hit.length?`<div class="rows">${hit.map(row).join('')}</div>`:'<p class="none">No topics match that. Try a shorter word.</p>'})
const note=t=>{const n=$('.note');n.textContent=t;n.classList.add('on');setTimeout(()=>n.classList.remove('on'),2200)}
let ear;function tap(f=420,to=640){try{ear??=new AudioContext();const o=ear.createOscillator(),g=ear.createGain(),n=ear.currentTime;o.type='sine';o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+.07);g.gain.setValueAtTime(.09,n);g.gain.exponentialRampToValueAtTime(.001,n+.1);o.connect(g).connect(ear.destination);o.start();o.stop(n+.1)}catch{}}
// Home: swipe for another quiz. The colour and picture change around the bird, which hops.
function swap(i){i=(i+picks.length)%picks.length;if(i===at)return
  const way=(i>at)===(Math.abs(i-at)<picks.length/2)?1:-1,[id,why]=picks[at=i],text=$('.words'),back=$('.backdrop');tap(320,560);bird?.play('jump');tint(home[id]);$('meta[name=theme-color]').content=palette[home[id]][0]
  const next=back.cloneNode();next.innerHTML=scene(id,home[id]);back.after(next)
  text.innerHTML=`<p>${why}</p><h1>${info[id].title}</h1>`;$('.go').dataset.go='play/'+id
  document.querySelectorAll('.dots button').forEach((b,n)=>n===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))
  if(calm)return back.remove()
  back.animate({opacity:[1,0],scale:[1,.8]},{duration:260,easing:'ease-in',fill:'forwards'}).onfinish=()=>back.remove()
  next.animate({opacity:[0,1],scale:[.7,1],rotate:[way*14+'deg','0deg']},{duration:620,easing:'cubic-bezier(.2,1.3,.4,1)'})
  text.animate({opacity:[0,1],translate:[way*46+'px 0','0 0']},{duration:380,easing:'cubic-bezier(.2,.8,.2,1)'})}
let x0,dragged
addEventListener('pointerdown',e=>{x0=e.target.closest('.home:not(.meet)')&&!e.target.closest('.tabs')?e.clientX:null;dragged=false})
addEventListener('pointerup',e=>{if(x0==null)return;const d=e.clientX-x0;if(Math.abs(d)>45){dragged=true;swap(at+(d<0?1:-1))}})
addEventListener('keydown',e=>{if(now==='home'&&e.key==='ArrowRight')swap(at+1);if(now==='home'&&e.key==='ArrowLeft')swap(at-1);if(e.key==='Escape'&&now!=='home')history.back()})
const acts=[['happy','clap'],['wink','wave'],['laugh',],['happy','dance'],['wow','jump']];let act=0
function hello(){const [f,p]=acts[act++%acts.length];bird?.feel(f);if(p)bird?.play(p);tap(520,900);clearTimeout(mood);mood=setTimeout(()=>bird?.feel('cool'),2600)}
draw();glass('.tabs,.back')
import(['/live-bird','js'].join('.')).then(m=>m.hatch('/live-bird.qdb')).then(b=>{bird=b;b.canvas.dataset.whole='tall';const n=$('.nest');if(n){n.append(b.canvas);b.start();b.play('wave')}b.feel('happy');setTimeout(()=>b.feel('cool'),2600)}).catch(e=>console.error(e))
