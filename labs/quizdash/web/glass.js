// Liquid glass. Two parts:
// 1. Light: small bars and buttons bend what is behind them. Only Chromium can bend a live page today,
//    so Safari and Firefox keep the clear, bright-rimmed glass from styles.css.
// 2. Touch, in every browser: glass swells, lights up under the finger, stretches after it and springs back.
//    A selector's thumb lifts off and can be slid. The search bar shrinks out of the way while you scroll down.
// The optics and the way controls press follow amazing-glass by Ivan Tomac (MIT, github.com/tomacco/amazing-glass).
let bent='#dock .field,#dock .round,.topbar>.round,.topbar .end>.round,.pair,.pick.glass,.quickActions .round,.gamebar .round'
const soft='.round:not(.primary),.field,.pair,.pill.glass,.pick.glass'
const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))

// ---- Light
const ns='http://www.w3.org/2000/svg'
const node=(name,attrs,...children)=>{const n=document.createElementNS(ns,name);for(const k in attrs)n.setAttribute(k,attrs[k]);n.append(...children);return n}
const set=(n,attrs)=>{for(const k in attrs)n.setAttribute(k,attrs[k])}
let shelf,count=0
const lenses=new Map()
/** One filter for each piece of glass: two round ends and a middle that stretches. It is resized, never rebuilt, so glass can change shape. */
function lens(el) {
  const piece=file=>node('feImage',{href:`/glass/${file}.png`,preserveAspectRatio:'none',result:file})
  const parts={left:piece('left'),middle:piece('middle'),right:piece('right'),bend:node('feDisplacementMap',{in:'SourceGraphic',in2:'map',xChannelSelector:'R',yChannelSelector:'G'})}
  const filter=node('filter',{id:'lens-'+ ++count,filterUnits:'userSpaceOnUse',primitiveUnits:'userSpaceOnUse',x:0,y:0,'color-interpolation-filters':'sRGB'},
    node('feFlood',{'flood-color':'rgb(128,128,128)',result:'flat'}),parts.middle,parts.left,parts.right,
    node('feMerge',{result:'map'},...['flat','middle','left','right'].map(i=>node('feMergeNode',{in:i}))),parts.bend)
  shelf.append(filter)
  lenses.set(el,{filter,...parts})
}
function fit(el) {
  const w=el.offsetWidth,h=el.offsetHeight
  if(!w||h>w+1)return
  if(!lenses.has(el))lens(el)
  const {filter,left,middle,right,bend}=lenses.get(el),cap=h/2
  set(filter,{width:w,height:h})
  set(left,{x:0,y:0,width:cap,height:h});set(right,{x:w-cap,y:0,width:cap,height:h})
  set(middle,{x:cap-1,y:0,width:Math.max(1,w-h+2),height:h})
  bend.setAttribute('scale',(h*1.13).toFixed(1))
  el.style.backdropFilter=`blur(var(--frost)) url(#${filter.id}) saturate(1.8)`
}
function light() {
  if(!navigator.userAgentData?.brands?.some(b=>b.brand==='Chromium')||matchMedia('(prefers-reduced-transparency: reduce)').matches)return
  shelf=node('svg',{width:0,height:0,'aria-hidden':'true',style:'position:absolute'})
  document.body.append(shelf)
  const seen=new WeakSet(),sizes=new ResizeObserver(list=>list.forEach(({target})=>fit(target)))
  let due
  const look=()=>{
    due=0
    for(const [el,{filter}] of lenses)if(!el.isConnected){filter.remove();lenses.delete(el);seen.delete(el);sizes.unobserve(el)}
    for(const el of document.querySelectorAll(bent))if(!seen.has(el)){seen.add(el);sizes.observe(el)}
  }
  new MutationObserver(()=>due||=requestAnimationFrame(look)).observe(document.body,{childList:true,subtree:true})
  look()
}

// ---- Touch
/** Moves numbers towards their targets like weights on springs, then calls done once they rest. */
function springs(values,stiff,damp,draw) {
  const now={...values},speed=Object.fromEntries(Object.keys(values).map(k=>[k,0]))
  let to={...values},frame,last,done
  const step=t=>{
    let left=Math.min(.04,(t-last)/1000||.016),moving=false
    last=t
    for(;left>0;left-=.004)for(const k in now){speed[k]+=((to[k]-now[k])*stiff-speed[k]*damp)*.004;now[k]+=speed[k]*.004}
    for(const k in now)if(Math.abs(to[k]-now[k])>.001||Math.abs(speed[k])>.01)moving=true
    if(!moving)Object.assign(now,to)
    draw(now)
    frame=moving?requestAnimationFrame(step):0
    if(!moving)done?.()
  }
  return (next,then)=>{to={...to,...next};done=then;if(!frame){last=performance.now();frame=requestAnimationFrame(step)}}
}
const live=new WeakMap()
function hold(el) {
  if(!live.has(el))live.set(el,springs({x:0,y:0,up:0},420,19,({x,y,up})=>{
    // It leans after the finger and gets longer that way and thinner the other way, keeping its volume.
    const w=el.offsetWidth||1,h=el.offsetHeight||1,a=Math.min(.11,Math.abs(x)/w),b=Math.min(.11,Math.abs(y)/h),grow=1+up*Math.min(.12,9/h)
    el.style.translate=`${x.toFixed(2)}px ${y.toFixed(2)}px`
    el.style.scale=`${(grow*(1+a*.9-b*.35)).toFixed(4)} ${(grow*(1+b*.9-a*.35)).toFixed(4)}`
  }))
  return live.get(el)
}
const pull=(d,most)=>most*Math.tanh(d/90)
function press(e,el) {
  const move=hold(el),start=[e.clientX,e.clientY],box=el.getBoundingClientRect()
  const shine=ev=>{el.style.setProperty('--px',ev.clientX-box.left+'px');el.style.setProperty('--py',ev.clientY-box.top+'px')}
  el.style.willChange='scale,translate';el.dataset.held='';shine(e);move({up:1})
  follow(e,ev=>{shine(ev);move({x:pull(ev.clientX-start[0],16),y:pull(ev.clientY-start[1],16)})},()=>{
    delete el.dataset.held
    move({x:0,y:0,up:0},()=>{if(!('held' in el.dataset))for(const p of ['translate','scale','will-change'])el.style.removeProperty(p)})
  })
}
function slide(e,box) {
  const buttons=[...box.querySelectorAll('button')],from=+box.style.getPropertyValue('--at')||0,first=e.clientX
  const each=(box.clientWidth-8)/buttons.length
  let at=from,seen=first,time=e.timeStamp,moved=false
  const shape=springs({up:0,run:0},420,24,({up,run})=>{box.style.setProperty('--up',up.toFixed(3));box.style.setProperty('--run',run.toFixed(3))})
  if(buttons.indexOf(e.target.closest('button'))!==Math.round(from))return
  box.dataset.held='';shape({up:1})
  let still
  follow(e,ev=>{
    if(!moved&&Math.abs(ev.clientX-first)<4)return
    moved=true;box.dataset.slid=''
    at=from+(ev.clientX-first)/each
    // Past either end it resists.
    if(at<0)at=-.12*Math.tanh(-at*2);if(at>buttons.length-1)at=buttons.length-1+.12*Math.tanh((at-buttons.length+1)*2)
    shape({run:clamp(Math.abs(ev.clientX-seen)/Math.max(8,ev.timeStamp-time)/1.6,0,1)})
    seen=ev.clientX;time=ev.timeStamp
    clearTimeout(still);still=setTimeout(()=>shape({run:0}),60)
    box.style.setProperty('--at',at.toFixed(3))
    const near=clamp(Math.round(at),0,buttons.length-1)
    buttons.forEach((b,i)=>b.toggleAttribute('data-under',i===near))
  },done=>{
    clearTimeout(still)
    delete box.dataset.held;delete box.dataset.slid
    buttons.forEach(b=>b.removeAttribute('data-under'))
    shape({up:0,run:0})
    if(!moved)return
    box.style.setProperty('--at',from)
    const near=clamp(Math.round(at),0,buttons.length-1)
    if(done&&near!==from)buttons[near].click()
  })
}
/** Tracks one finger until it lifts. done is false if the browser took over, to scroll. */
function follow(e,move,end) {
  const mine=f=>ev=>ev.pointerId===e.pointerId&&f(ev),off=new AbortController(),o={signal:off.signal}
  addEventListener('pointermove',mine(move),o)
  addEventListener('pointerup',mine(()=>{off.abort();end(true)}),o)
  addEventListener('pointercancel',mine(()=>{off.abort();end(false)}),o)
}
function touch() {
  document.addEventListener('pointerdown',e=>{
    if(e.button||!e.isPrimary||quiet())return
    const box=e.target.closest?.('.options,.tabs')
    if(box)return slide(e,box)
    const el=e.target.closest?.('.pair')||e.target.closest?.(soft)
    if(el&&!el.disabled&&!el.classList.contains('live'))press(e,el)
  })
  const dock=document.querySelector('#dock')
  let last=0,turn=0,was
  document.addEventListener('scroll',e=>{
    const el=e.target===document?document.scrollingElement:e.target
    if(!dock||el!==document.scrollingElement&&el.id!=='root')return
    const y=el.scrollTop
    if(was!==el){was=el;last=turn=y}
    if((y-last)*(last-turn)<0)turn=last
    last=y
    if(y<60)dock.classList.remove('small');else if(y-turn>24)dock.classList.add('small');else if(turn-y>70)dock.classList.remove('small')
  },{capture:true,passive:true})
}
export function glass(also){if(also)bent+=','+also;light();touch()}
