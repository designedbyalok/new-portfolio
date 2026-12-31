// The lesson player: pictures, saved progress and the five kinds of question. Shared by every lesson.
const $=(q,el=document)=>el.querySelector(q),$$=(q,el=document)=>[...el.querySelectorAll(q)]
const arena=$('#lesson'),stage=$('#lesson>main'),main=$('#mind'),course=$('#course'),bar=$('.segments'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches
const at=(n,grow=0)=>{const [x,y,w,h]=PLACE[n];return `left:${x-grow}%;top:${y-grow}%;width:${w+grow*2}%;height:${h+grow*2}%`}
const layer=(n,cls='')=>`<img src="art/${n}.webp" alt="" class="${n} ${cls}" style="${at(n)}">`
/** Dash's study. `list` is what stands in it; `extra` goes on top. */
const roomOf=(list,extra='',alt='A study with a desk, a chair and a window')=>`<img src="art/room.webp" class="full" alt="${alt}">${list.map(n=>layer(n)).join('')}${extra}`
const ROOM=['clock','kite','plant','lamp','bat'],room=(extra,alt)=>roomOf(ROOM,extra,alt)
const dash='<img src="art/dash-3d.webp" alt="Dash" class="dash">'
const words=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1)
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;')

// ---- progress, kept on this device only ----
const KEY='quizdash-mind'
let saved={at:{}};try{saved={...saved,...JSON.parse(localStorage.getItem(KEY)??'{}')}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{}}

// ---- the app's icons (public/icons.js) ----
const ICONS={X:'M18 6 6 18M6 6l12 12',Check:'M20 6 9 17l-5-5',CircleCheck:'M21.8 10A10 10 0 1 1 17 3.3M9 11l3 3L22 4',Back:'m15 18-6-6 6-6',Minus:'M5 12h14',Plus:'M5 12h14M12 5v14',ArrowUp:'m5 12 7-7 7 7M12 19V5',ArrowDown:'M12 5v14M19 12l-7 7-7-7',Down:'m6 9 6 6 6-6'}
const icon=(n,size=24)=>`<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[n]}"/></svg>`

// ---- the shape of a screen ----
/** What the player did in this lesson. It is saved with the screen, so leaving halfway loses nothing. */
let S={used:{}},L=null,screens=[],step=0,marks={}
const caption=(text,hint='')=>text||hint?`<p class="caption">${text?`<span>${text}</span>`:''}${hint?`<em>${hint}</em>`:''}</p>`:''
const head=(title,say='',kicker='')=>`${caption(kicker)}<h1 tabindex="-1">${title}</h1>${say?`<p class="lede">${say}</p>`:''}`
const dock=(label,off)=>`<div class="dock"><button type="button" class="go pill primary"${off?' disabled':''}>${label}</button></div>`
const go=()=>$('.go',main)
/** The app's answer card: what happened, and why. */
const told=(good,title,text)=>(AppUI.sound(good?'right':'wrong'),`<section class="why ${good?'right':'missed'}"><div role="status"><h2>${icon(good?'CircleCheck':'X',22)}${title}</h2><p>${text}</p></div></section>`)
const source=list=>list?.length?`<p class="src">Source: ${list.slice(0,2).map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noreferrer">${esc(s.name)}</a>`).join(', ')}</p>`:''
/** After an answer: the reason, with the button that waits for the player inside the card, as in every other lesson. */
function settle(html,label='Continue',then=next){
  const a=$('.after',main);a.innerHTML=html;$('.dock',main)?.remove();stage.classList.add('answered')
  $('.why',a).insertAdjacentHTML('beforeend',`<button type="button" class="go pill primary">${label}</button>`)
  const g=go();g.onclick=then;g.focus({preventScroll:true})
  const answer=$('.answers .right,.verdicts .right,.quote .yes',main)
  if(answer){answer.style.scrollMarginBottom=$('.why',a).offsetHeight+24+'px';answer.scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'})}
}
/** A plain screen: some HTML, and a button to go on. */
const page=(html,label='Continue',cls='')=>()=>{main.className='battleMiddle '+cls;main.innerHTML=html+dock(label);go().onclick=next}
/** The options in an order that stays put for this question, so coming back shows the same screen. */
const shuffled=(n,seed)=>{let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);const a=[...Array(n).keys()];for(let i=n-1;i;i--){h=Math.imul(h^h>>>15,2246822507)+i;const j=(h>>>0)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
/** Every slider fills up to its handle. */
const filled=r=>r.closest('.questionStage')||r.style.setProperty('--progress',(r.value-r.min)/(r.max-r.min)*100+'%')
main.addEventListener('input',e=>e.target.type==='range'&&filled(e.target))

// ---- questions, openings and the end: the app's own, from shell.jsx ----
/** scored: false for the opening guesses, which never count against anybody. */
const question=(q,{scored=true,kicker=''}={})=>Object.assign(()=>{
  const own=screens.filter(s=>s.scored),n=own.findIndex(s=>s.id===q.id)
  AppUI.question(main,{...q,labels:q.ends},{name:L.title,caption:!scored?'Just a guess':kicker||`Question ${n+1} of ${own.length}`,turn:step,wrong:q.wrong,done:right=>{if(scored){S.used[q.id]=right;marks[step]=right}}})
},{scored,id:q.id})
/** How every lesson starts: Dash, live, and the situation. */
const opening=(title,scene)=>Object.assign(()=>AppUI.scene(course,title,scene),{whole:true})
/** How every lesson ends. */
const keep=()=>Object.assign(()=>{delete saved.at[L.id];AppUI.end(course,L,S.used,L.try)},{whole:true})
function show(n){
  step=n;AppUI.clear(main);const whole=screens[n].whole
  // A screen of the app's own fills the page; the rest sit inside the lesson's frame.
  arena.hidden=whole;course.hidden=!whole;if(!whole)AppUI.clear(course)
  main.className='battleMiddle';stage.className='battle lesson'
  if(n&&n<screens.length-1){saved.at[L.id]={step:n,S};save()}
  screens[n]();scrollTo(0,0)
  if(whole)return
  $$('input[type=range]',main).forEach(filled)
  bar.innerHTML=screens.slice(1,-1).map((_,i)=>`<i class="${i+1<n?marks[i+1]===false?'loss':'win':i+1===n?'on':''}"></i>`).join('')
  bar.setAttribute('aria-label',`Screen ${n} of ${screens.length-2}`);$('h1',main)?.focus({preventScroll:true})
}
const next=()=>show(Math.min(step+1,screens.length-1))
