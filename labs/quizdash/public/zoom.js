// Moves between a card and the screen it opens: the card grows into the screen, and the screen shrinks back into its card.
// Built from ordinary elements, because iPhone Safari can't show view transitions behind its bars.
const ease = 'cubic-bezier(.3,.9,.25,1)', still = matchMedia('(prefers-reduced-motion: reduce)')
const root = document.querySelector('#root'), screenBox = document.querySelector('#backdrop')
const landed = {}
let finish

/** Jumps to the end of a move that is still running, so a quick second press never lands on the wrong screen. */
export const settle = () => finish?.()

const rect = el => { const {left,top,width,height}=el.getBoundingClientRect(); return {left,top,width,height} }
const seen = r => r.width>0 && r.top+r.height>0 && r.top<innerHeight && r.left+r.width>0 && r.left<innerWidth
const pictureIn = el => el?.querySelector('.cover img, .shape')
const frame = (r,radius) => {
  const from = document.body.getBoundingClientRect()
  return {left:r.left-from.left+'px',top:r.top-from.top+'px',width:r.width+'px',height:r.height+'px',borderRadius:radius}
}
const round = el => getComputedStyle(el).getPropertyValue('--round').trim() || '0px'
/** The card for a topic or category, or its picture when only the picture has the colour. */
function card(key) {
  const el = [...root.querySelectorAll(`a[data-hero="${CSS.escape(key)}"]`)].find(a=>seen(rect(a)))
  const box = el && (el.querySelector('.cover')||el)
  return box && {box,style:el.getAttribute('style'),picture:pictureIn(el)}
}
/** The opened screen: the part in the topic's colour and the big picture. */
function opened(key) {
  const el = root.querySelector(`:not(a)[data-hero="${CSS.escape(key)}"]`)
  return el && {colour:key.startsWith('topic:')?rect(screenBox):rect(el),picture:pictureIn(el)}
}
function layer(style,picture) {
  const el = document.createElement('div')
  el.className='zoom'; el.setAttribute('aria-hidden','true'); el.setAttribute('style',style)
  el.innerHTML='<i class="zoomPage"></i><i class="zoomColour"></i>'
  const copy = picture?.cloneNode(true)
  if(copy) { copy.classList.add('zoomPicture'); copy.style.objectPosition=getComputedStyle(picture).objectPosition; el.append(copy) }
  document.body.append(el)
  const [sheet,colour]=el.children
  Object.assign(sheet.style,frame(rect(screenBox)))
  return {el,sheet,colour,copy}
}
const play = (el,frames,duration,options) => el.animate(frames,{duration,easing:ease,fill:'both',...options})
const radiusOf = picture => picture?.closest('.poster')?round(picture.closest('.cover')):'0px'

/** Runs `change`, zooming into or out of the card for `key`. */
export function zoom(key,inward,change) {
  settle()
  if(!key || still.matches || !document.body.animate) return change()
  if(inward) return zoomIn(key,change)
  const from = opened(key), old = from?.picture
  if(!from) return change()
  const picture = old && {at:rect(old),radius:radiusOf(old)}
  change()
  const to = card(key)
  if(!to) return
  const topic = key.startsWith('topic:'), {el,sheet,colour,copy} = layer(to.style,to.picture)
  const moves = [play(colour,[frame(from.colour,'0px'),frame(rect(to.box),round(to.box))],360),play(colour,[{opacity:1},{opacity:0}],110,{delay:320,easing:'linear'})]
  if(topic) sheet.remove(); else moves.push(play(sheet,[{opacity:1},{opacity:0}],260))
  if(copy) {
    if(picture) moves.push(play(copy,[frame(picture.at,picture.radius),frame(rect(to.picture),radiusOf(to.picture))],360))
    to.picture.style.visibility='hidden'
  }
  // Drawing the screen underneath takes a moment on a phone. Wait for it, or the start of the move is never seen.
  for(const move of moves) move.pause()
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ if(finish===done) for(const move of moves) move.play() }))
  const done = finish = () => { if(finish===done) finish=null; clearTimeout(timer); el.remove(); if(to.picture) to.picture.style.visibility='' }
  const timer = setTimeout(done,520)
}

function zoomIn(key,change) {
  const from = card(key)
  if(!from) return change()
  const topic = key.startsWith('topic:'), {el,sheet,colour,copy} = layer(from.style,from.picture), whole = rect(screenBox)
  const kind = (topic?'topic':'category')+(from.picture?.matches('img')?' photo':'')+innerWidth+'x'+innerHeight
  // Where the picture will land: where the last one did, or a close guess that the second half of the move corrects.
  const photo = from.picture?.closest('.poster'), side = photo?Math.min(220,innerHeight*.3):Math.min(270,innerHeight*.32)
  const guess = landed[kind] ?? {colour:topic?whole:{...whole,height:184-whole.top},picture:topic?{left:(innerWidth-side)/2,top:innerHeight*.16,width:side,height:photo?side*1.5:side}:{left:innerWidth-180,top:14,width:204,height:204}}
  if(topic) sheet.remove(); else play(sheet,[{opacity:0},{opacity:1}],240)
  play(colour,[frame(rect(from.box),round(from.box)),frame(guess.colour,'0px')],280)
  const flight = copy && play(copy,[frame(rect(from.picture),radiusOf(from.picture)),frame(guess.picture,from.picture.closest('.poster')?'28px':'0px')],280)
  if(copy) from.picture.style.visibility='hidden'
  let shown = false
  const arrive = () => {
    if(shown) return
    shown = true
    if(from.picture) from.picture.style.visibility=''
    change()
    sheet.remove(); colour.remove()
    const to = opened(key)
    if(!to?.picture || !copy) return done()
    landed[kind]={colour:to.colour,picture:rect(to.picture)}
    for(const part of root.querySelectorAll('.deed,.corner,.catBody,.catHead h1')) part.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:240,easing:'ease-out'})
    to.picture.style.visibility='hidden'
    const here = rect(copy)
    flight.cancel()
    play(copy,[frame(here,radiusOf(to.picture)),frame(rect(to.picture),radiusOf(to.picture))],140)
    timer = setTimeout(done,150)
  }
  const done = () => { if(finish===end) finish=null; clearTimeout(timer); el.remove(); const now=opened(key)?.picture; if(now) now.style.visibility='' }
  const end = finish = () => { clearTimeout(timer); arrive(); done() }
  let timer = setTimeout(arrive,280)
}
