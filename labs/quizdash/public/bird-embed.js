// The live 3D bird on a page of its own, for the native apps to show inside their screens.
// ?n= is the look to wear, ?whole= how much of the bird to frame (see LiveBird in web/live-bird.jsx).
import {unpack} from '/looks.js'

const tell = word => window.webkit?.messageHandlers?.bird?.postMessage(word)
addEventListener('error',e=>tell('error: '+e.message))
addEventListener('unhandledrejection',e=>tell('error: '+(e.reason?.message??e.reason)))
const query = new URLSearchParams(location.search)
const pack = '/live-bird.qdb'
let look = +query.get('n') || 0
const {hatch} = await import('/live-bird.js').catch(e=>{ tell('error: import '+e.message); throw e })
let bird
async function show() {
  const next = await hatch(pack,unpack(look).kind).catch(e=>{ tell('error: hatch '+(e?.message??e)); throw e })
  if(next !== bird) { bird?.canvas.remove(); bird = next; document.body.append(bird.canvas) }
  bird.dress(look)
  bird.canvas.dataset.whole = query.get('whole') ?? 'tall'
  bird.canvas.dataset.s = ''
  bird.snap()
  bird.start()
}
await show().catch(e=>{ tell('error: show '+(e?.stack??e)); throw e })
// Called by the app.
window.birdFeel = (mood,move) => { bird.feel(mood); if(move) bird.play(move) }
window.birdDress = n => { look = +n || 0; return show() }
window.birdWalk = on => bird.walk(!!on)
// How much of the bird to frame: 'yes', 'tall', 'head' or 'face'.
window.birdFrame = whole => { query.set('whole',whole); bird.canvas.dataset.whole = whole }
addEventListener('pointerdown',()=>tell('tap'))
tell('ready')
