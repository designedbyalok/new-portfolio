// Moves between a card and the screen it opens: the card grows into the screen, and the screen shrinks back into its card.
// Built from ordinary elements, because iPhone Safari can't show view transitions behind its bars.
const ease = 'cubic-bezier(.3,.9,.25,1)', still = matchMedia('(prefers-reduced-motion: reduce)')
const root = document.querySelector('#root'), screenBox = document.querySelector('#backdrop') // empty: it is only here to be measured, as it reaches behind Safari's bars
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
  el.innerHTML='<i class="zoomPage"></i><i class="zoomColour"></i><i class="zoomColour zoomCrop"></i>'
  const copy = picture?.cloneNode(true)
  if(copy) { copy.classList.add('zoomPicture'); copy.style.objectPosition=getComputedStyle(picture).objectPosition; el.lastChild.append(copy) }
  document.body.append(el)
  const [sheet,colour,crop]=el.children
  Object.assign(sheet.style,frame(rect(screenBox)))
  return {el,sheet,colour,crop,copy}
}
/** A frame for a picture inside the crop. Both move with the same easing, so the picture still flies straight to its place. */
const within = (r,box,radius) => ({left:r.left-box.left+'px',top:r.top-box.top+'px',width:r.width+'px',height:r.height+'px',borderRadius:radius})
/** A still copy of the screen, to lie over the new one. It keeps its id, and so its styles. It comes later in the page, so nothing finds it by mistake. */
function photograph() {
  const old = getComputedStyle(root), page = getComputedStyle(document.documentElement), copy = root.cloneNode(true)
  Object.assign(copy.style,{padding:old.padding,overflow:old.overflow,margin:0,inset:'auto',...frame(rect(root),'0px')})
  for(const name of ['--bg1','--ink']) copy.style.setProperty(name,page.getPropertyValue(name))
  copy.classList.add('ghost'); copy.inert = true; copy.setAttribute('aria-hidden','true')
  return copy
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
  const topic = key.startsWith('topic:'), {el,sheet,colour,crop,copy} = layer(to.style,to.picture), box = rect(to.box), shrink = [frame(from.colour,'0px'),frame(box,round(to.box))]
  const moves = [play(colour,shrink,360),play(crop,shrink,360),...[colour,crop].map(part=>play(part,[{opacity:1},{opacity:0}],110,{delay:320,easing:'linear'}))]
  if(topic) sheet.remove(); else moves.push(play(sheet,[{opacity:1},{opacity:0}],260))
  if(copy) {
    if(picture) moves.push(play(copy,[within(picture.at,from.colour,picture.radius),within(rect(to.picture),box,radiusOf(to.picture))],360))
    // The real picture is back just before its copy fades, so the tab bar never seems to jump in front of it.
    moves.push(play(to.picture,[{opacity:0},{opacity:0,offset:.99},{opacity:1}],315,{easing:'linear'}))
  }
  // Drawing the screen underneath takes a moment on a phone. Wait for it, or the start of the move is never seen.
  for(const move of moves) move.pause()
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ if(finish===done) for(const move of moves) move.play() }))
  const done = finish = () => { if(finish===done) finish=null; clearTimeout(timer); el.remove(); for(const move of moves) move.cancel() }
  const timer = setTimeout(done,520)
}

/** The new screen is drawn first, under a still copy of the old one, so the card grows to exactly where it lands. */
function zoomIn(key,change) {
  const from = card(key)
  if(!from) return change()
  const box = rect(from.box), corner = round(from.box), at = from.picture && rect(from.picture), radius = radiusOf(from.picture)
  const topic = key.startsWith('topic:'), {el,sheet,colour,crop,copy} = layer(from.style,from.picture)
  // The card has left its place, so the copy shows a gap there.
  from.box.style.visibility = 'hidden'
  const ghost = photograph(), top = root.scrollTop
  from.box.style.visibility = ''
  change()
  const to = opened(key)
  if(!to) return el.remove()
  document.body.insertBefore(ghost,el)
  ghost.scrollTop = top
  const time = 360, grow = [frame(box,corner),frame(to.colour,'0px')]
  const moves = [play(colour,grow,time),play(crop,grow,time)]
  if(topic) sheet.remove(); else moves.push(play(sheet,[{opacity:0},{opacity:1}],240))
  if(copy && to.picture) {
    moves.push(play(copy,[within(at,box,radius),within(rect(to.picture),to.colour,radiusOf(to.picture))],time))
    to.picture.style.visibility = 'hidden'
  }
  // As when leaving: wait until the page underneath is on screen.
  for(const move of moves) move.pause()
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ if(finish===done) for(const move of moves) move.play() }))
  const done = finish = () => {
    if(finish===done) finish=null
    clearTimeout(timer); ghost.remove(); el.remove()
    if(to.picture) to.picture.style.visibility = ''
    for(const part of root.querySelectorAll('.deed,.corner,.catBody,.catHead h1')) part.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:240,easing:'ease-out'})
  }
  const timer = setTimeout(done,time+40)
}

/**
 * Moves between a card or a face (`data-from`) and the page it opens (`data-hero`), when the two share more than one picture.
 * The new page is drawn first, under a still copy of the old one, so everything flies to where it really lands.
 * Parts with the same `data-fly` travel from one to the other.
 */
export function flow(key,inward,change) {
  settle()
  if(still.matches || !document.body.animate) return change()
  const small = () => [...root.querySelectorAll(`[data-from="${CSS.escape(key)}"]`)].find(el=>seen(rect(el)))
  const large = () => root.querySelector(`[data-hero="${CSS.escape(key)}"]`)
  const face = key.startsWith('player:')
  const read = el => el && {el,at:rect(el),bird:el.querySelector('.bust')?.offsetHeight,radius:getComputedStyle(el).borderTopLeftRadius,colour:getComputedStyle(el).backgroundColor,parts:[...el.querySelectorAll('[data-fly]')].map(part=>({part,id:part.dataset.fly,at:rect(part)}))}
  const from = read(inward?small():large())
  if(!from || !seen(from.at)) return change()

  const top = root.scrollTop, ghost = photograph()
  const copies = from.parts.map(p=>p.part.cloneNode(true)), portrait = face && inward && from.el.cloneNode(true)
  // What travels has already left its place.
  for(const part of ghost.querySelectorAll(`[data-fly],[data-from="${CSS.escape(key)}"].avatar,[data-hero="${CSS.escape(key)}"] .bust`)) part.style.visibility='hidden'
  change()
  const to = read(inward?large():small())
  if(!to || !seen(to.at)) return

  const el = document.createElement('div')
  el.className='zoom'; el.setAttribute('aria-hidden','true')
  const colour = el.appendChild(document.createElement('i'))
  colour.className='zoomColour'+(face?' round':'')
  colour.style.background=(inward?to:from).colour
  document.body.append(ghost,el)
  ghost.scrollTop = top

  // What it lands on stays out of sight until the colour has covered its place.
  const time = inward?440:380, hidden = [], landing = time-(inward?150:70)
  const moves = [play(to.el,[{opacity:0},{opacity:1}],1,{delay:landing}),play(colour,[frame(from.at,from.radius),frame(to.at,to.radius)],time),play(colour,[{opacity:1},{opacity:0}],140,{delay:landing,easing:'linear'})]
  // The old words go before the new ones come, so they are never read through each other.
  for(const child of ghost.children) moves.push(play(child,[{opacity:1},{opacity:0}],110,{easing:'linear'}))
  moves.push(play(ghost,[{opacity:1},{opacity:0}],170,{delay:100,easing:'linear'}))
  const travel = (copy,a,b,hide,fade,ends=['50%','50%']) => {
    const look = getComputedStyle(hide)
    Object.assign(copy.style,{margin:0,boxSizing:'border-box',border:fade?0:look.border})
    el.append(copy)
    moves.push(play(copy,[frame(a,ends[0]),frame(b,ends[1])],time))
    if(fade) moves.push(inward?play(copy,[{opacity:1},{opacity:0}],140,{delay:landing,easing:'linear'}):play(copy,[{opacity:1},{opacity:1}],time))
    else { hide.style.visibility='hidden'; hidden.push(hide) }
  }
  for(const [i,part] of from.parts.entries()) {
    const end = to.parts.find(p=>p.id===part.id)
    if(end) travel(copies[i],part.at,end.at,end.part)
  }
  if(face) {
    // The face grows into the bird that stands on the page. Both are one drawing, at .81 of the size in a face.
    const bird = from.bird || to.bird
    const stage = (inward?to:from).at, side = bird/224/.81*200, middle = {left:stage.left+(stage.width-side)/2,top:stage.top+stage.height-side*.98,width:side,height:side}
    travel(portrait||to.el.cloneNode(true),inward?from.at:middle,inward?middle:to.at,(inward?from:to).el,true,inward?['50%','0px']:['0px','50%'])
  }
  // As above: wait until the page underneath is on screen.
  for(const move of moves) move.pause()
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ if(finish===done) for(const move of moves) move.play() }))
  const done = finish = () => { if(finish===done) finish=null; clearTimeout(timer); ghost.remove(); el.remove(); moves[0].cancel(); for(const part of hidden) part.style.visibility='' }
  const timer = setTimeout(done,time+140)
}

/** Swaps what is inside `where`: the old part leaves to one side while the new one comes in from the other. */
export function slide(where,side,change) {
  settle()
  const box = root.querySelector(where)
  if(!box || still.matches || !document.body.animate) return change()
  const was = rect(box), copy = box.cloneNode(true)
  change()
  const next = root.querySelector(where)
  if(!next) return
  copy.classList.add('leaving'); copy.inert = true; copy.setAttribute('aria-hidden','true')
  copy.style.top = was.top-rect(next).top+'px'
  const moves = [...next.children].map(part=>play(part,[{opacity:0,translate:side*28+'px 0'},{opacity:1,translate:'0 0'}],340,{delay:70}))
  next.append(copy)
  moves.push(play(copy,[{opacity:1,translate:'0 0'},{opacity:0,translate:-side*28+'px 0'}],150,{easing:'ease-in'}))
  const done = finish = () => { if(finish===done) finish=null; clearTimeout(timer); copy.remove(); for(const move of moves) move.cancel() }
  const timer = setTimeout(done,430)
}
