// Plays the screens of a lesson that starts with a trick: What You Miss, for one. The app shows everything around it
// (the opening with Dash, the questions, the end), and hands over what it needs in `ui`: see web/tricks.jsx.
// Plain DOM, one lesson at a time, loaded only when a lesson needs it: scripts/site.ts writes it to public/tricks.js.
import {PLACE} from './place.js'
export const $=(q,el=document)=>el.querySelector(q),$$=(q,el=document)=>[...el.querySelectorAll(q)]
/** `main` is the middle of the lesson, `stage` the page round it and `bar` the progress above. */
export let main,stage,bar,ui,calm=false
export const at=(n,grow=0)=>{const [x,y,w,h]=PLACE[n];return `left:${x-grow}%;top:${y-grow}%;width:${w+grow*2}%;height:${h+grow*2}%`}
/** What stands inside a big scene is drawn in the scene's rich line; the same thing on a card is softer. */
export const layer=(n,cls='')=>`<img src="/art/mind/in/${n}.webp" alt="" class="${n} ${cls}" style="${at(n)}">`
/** Dash's study. `list` is what stands in it; `extra` goes on top. */
export const roomOf=(list,extra='',alt='A study with a desk, a chair and a window')=>`<img src="/art/mind/room.webp" class="full" alt="${alt}">${list.map(n=>layer(n)).join('')}${extra}`
export const ROOM=['clock','kite','plant','lamp','bat'],room=(extra,alt)=>roomOf(ROOM,extra,alt)
export const words=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1)
export const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;')

// ---- half-played lessons, kept on this device so leaving loses nothing ----
const KEY='quizdash.tricks'
const kept=()=>{try{return JSON.parse(localStorage.getItem(KEY))??{}}catch{return {}}}
const keep=(id,value)=>{const all=kept();value?all[id]=value:delete all[id];try{localStorage.setItem(KEY,JSON.stringify(all))}catch{}}
export const save=()=>keep(L.id,{step,S})

// ---- the app's icons (public/icons.js) ----
const ICONS={X:'M18 6 6 18M6 6l12 12',Check:'M20 6 9 17l-5-5',CircleCheck:'M21.8 10A10 10 0 1 1 17 3.3M9 11l3 3L22 4',Back:'m15 18-6-6 6-6',Minus:'M5 12h14',Plus:'M5 12h14M12 5v14',ArrowUp:'m5 12 7-7 7 7M12 19V5',ArrowDown:'M12 5v14M19 12l-7 7-7-7',Down:'m6 9 6 6 6-6'}
export const icon=(n,size=24)=>`<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[n]}"/></svg>`

// ---- the shape of a screen ----
/** What the player did in this lesson. It is saved with the screen, so leaving halfway loses nothing. */
export let S={used:{}},L=null,step=0,marks={}
let screens=[],done
export const caption=(text,hint='')=>text||hint?`<p class="caption">${text?`<span>${text}</span>`:''}${hint?`<em>${hint}</em>`:''}</p>`:''
export const head=(title,say='',kicker='')=>`${caption(kicker)}<h1 tabindex="-1">${title}</h1>${say?`<p class="lede">${say}</p>`:''}`
export const dock=(label,off)=>`<div class="dock"><button type="button" class="go pill primary"${off?' disabled':''}>${label}</button></div>`
export const go=()=>$('.go',main)
/** The app's answer card: what happened, and why. */
export const told=(good,title,text)=>(ui.sound(good?'right':'wrong'),`<section class="why ${good?'right':'missed'}"><div role="status"><h2>${icon(good?'CircleCheck':'X',22)}${title}</h2><p>${text}</p></div></section>`)
export const source=list=>list?.length?`<p class="src">Source: ${list.slice(0,2).map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noreferrer">${esc(s.name)}</a>`).join(', ')}</p>`:''
/** After an answer: the reason, with the button that waits for the player inside the card, as in every other lesson. */
export function settle(html,label='Continue',then=next){
  const a=$('.after',main);a.innerHTML=html;$('.dock',main)?.remove();stage.classList.add('answered')
  $('.why',a).insertAdjacentHTML('beforeend',`<button type="button" class="go pill primary">${label}</button>`)
  const g=go();g.onclick=then;g.focus({preventScroll:true})
  const answer=$('.answers .right,.verdicts .right,.quote .yes',main)
  if(answer){answer.style.scrollMarginBottom=$('.why',a).offsetHeight+24+'px';answer.scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'})}
}
/** A plain screen: some HTML, and a button to go on. */
export const page=(html,label='Continue',cls='')=>()=>{main.className='battleMiddle '+cls;main.innerHTML=html+dock(label);go().onclick=next}
/** The options in an order that stays put for this question, so coming back shows the same screen. */
export const shuffled=(n,seed)=>{let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);const a=[...Array(n).keys()];for(let i=n-1;i;i--){h=Math.imul(h^h>>>15,2246822507)+i;const j=(h>>>0)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
/** Every slider fills up to its handle. */
const filled=r=>r.closest('.questionStage')||r.style.setProperty('--progress',(r.value-r.min)/(r.max-r.min)*100+'%')

/** One of the lesson's questions, drawn by the app. */
export const question=(q,{scored=true}={})=>Object.assign(()=>{
  const own=screens.filter(s=>s.scored),n=own.findIndex(s=>s.id===q.id)
  ui.question(main,q,{caption:scored?`Question ${n+1} of ${own.length}`:'Just a guess',turn:step,done(right){stage.classList.add('answered');if(scored){S.used[q.id]=right;marks[step]=right;save()}}})
},{scored,id:q.id})
function show(n){
  step=n;ui.clear(main);main.replaceChildren()
  main.className='battleMiddle';stage.classList.remove('answered')
  if(n)save()
  screens[n]()
  for(let el=main;el;el=el.parentElement)el.scrollTop=0
  scrollTo(0,0)
  $$('input[type=range]',main).forEach(filled)
  bar.innerHTML=screens.map((_,i)=>`<i class="${i<n?marks[i]===false?'loss':'win':i===n?'on':''}"></i>`).join('')
  bar.setAttribute('aria-label',`Screen ${n+1} of ${screens.length}`);$('h1',main)?.focus({preventScroll:true})
}
export function next(){
  if(step+1<screens.length)return show(step+1)
  keep(L.id);done(S.used)
}
/** `make` gives the lesson's screens. They are made once L and S are ready. */
export function start(o,make){
  ({main,stage,bar,ui,done}=o);L=o.step;marks={}
  calm=matchMedia('(prefers-reduced-motion: reduce)').matches
  main.addEventListener('input',e=>e.target.type==='range'&&filled(e.target))
  const was=kept()[L.id];S=was?.S??{used:{}};S.used??={}
  screens=make().filter(Boolean);screens.forEach((s,i)=>{if(s.id in S.used)marks[i]=S.used[s.id]})
  show(Math.min(was?.step??0,screens.length-1))
}
