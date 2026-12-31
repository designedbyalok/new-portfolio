// The live 3D bird on a page of its own, for the iPhone app. The app carries this page and everything it needs (scripts/ios-art.ts
// copies them), keeps one of it, and moves it from screen to screen, because a phone has no room for two.
import {unpack} from '/looks.js'

const tell = word => window.webkit?.messageHandlers?.bird?.postMessage(word)
addEventListener('error',e=>tell('error: '+e.message))
addEventListener('unhandledrejection',e=>tell('error: '+(e.reason?.message??e.reason)))
const query = new URLSearchParams(location.search)
let look = +query.get('n') || 0, whole = query.get('whole') ?? 'tall', bird
// Where it stands. The whole page, except on a finish screen, whose page covers the window so the bird can step out over it.
const box = document.body.appendChild(Object.assign(document.createElement('div'),{id:'box'}))
window.birdBox = at => { box.style.cssText = at ? `inset:auto;left:${at.x}px;top:${at.y}px;width:${at.w}px;height:${at.h}px` : ''; if(bird) bird.canvas.dataset.s = '' }
const {hatch} = await import('/live-bird.js')
async function show() {
  const next = await hatch('/live-bird.qdb',unpack(look).kind)
  if(next !== bird) { bird?.canvas.remove(); bird = next; box.append(bird.canvas); settle() }
  bird.dress(look)
}
/** Goes straight to its place in a picture of a new size, instead of gliding there. */
function settle() { bird.canvas.dataset.whole = whole; bird.canvas.dataset.s = ''; bird.snap(); bird.start() }
await show()
// Called by the app.
window.birdFeel = (mood,move) => { bird.feel(mood); if(move) bird.play(move) }
window.birdDress = n => { look = +n || 0; return show() }
window.birdWalk = on => bird.walk(!!on)
/** How much of the bird to frame: 'yes', 'tall', 'head' or 'face'. */
window.birdFrame = how => { whole = how; bird.canvas.dataset.whole = how }
/** Steps onto another screen, as that screen wants it. */
window.birdTake = async want => { clearTimeout(later); bird?.home(); window.birdBox(want.box); whole = want.whole; if(want.n !== look) await window.birdDress(want.n); settle(); bird.walk(!!want.walk); window.birdFeel(want.mood,want.move); requestAnimationFrame(()=>requestAnimationFrame(()=>tell('placed'))) }
/** On a finish screen: walks up to the glass, all the way with a fist pump if it went well, then back to its usual movement. As birdFinale in live-bird.jsx. */
let later
window.birdStepUp = (good,move) => {
  clearTimeout(later)
  const first = good ? 'pump' : move, stay = good ? 1.5 : 1.2
  bird.come({near:good?1:.55,wait:0,stay,arrive() { if(first) bird.play(first); if(move && move !== first) later = setTimeout(()=>bird.play(move),stay*1000+700) },done:()=>tell('home')})
}
window.birdBack = () => bird.back()
/** Nobody is looking, so nothing is drawn. */
window.birdRest = () => bird.stop()
addEventListener('pointerdown',()=>tell('tap'))
tell('ready')
if(query.has('time')) {
  tell('time: ready after '+Math.round(performance.now())+' ms')
  let n = 0, since = performance.now()
  const count = now => { n++; if(now-since > 2000) { tell('time: '+Math.round(n*1000/(now-since))+' fps, '+bird.canvas.width+'x'+bird.canvas.height); n = 0; since = now } requestAnimationFrame(count) }
  requestAnimationFrame(count)
}
