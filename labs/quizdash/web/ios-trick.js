// The page that plays a lesson's trick inside the iPhone app: scripts/ios-learn.ts packs it, TrickView.swift shows it.
// It draws only the trick's own screens. The app draws the questions, the progress and everything around them.
// Every message to the app is text: {screen:true,marks,ask?} for each new screen, {used} at the end, {sound} and {failed}.
import {mount} from './tricks/index.js'

const post = message => webkit.messageHandlers.trick.postMessage(JSON.stringify(message))
let play, asking, answered

const ui = {
  sound:name=>post({sound:name}),
  clear() { asking = answered = undefined },
  question(_,entry,{caption,turn,done}) { asking = {id:entry.id,caption,turn}; answered = done }
}
/** core.js draws its progress last on every screen, so this is when a screen is complete. */
const bar = {
  set innerHTML(html) { post({screen:true,marks:[...html.matchAll(/class="(\w*)"/g)].map(m=>({win:'right',loss:'wrong',on:'on'})[m[1]]??'ahead'),ask:asking}) },
  setAttribute() {}
}
globalThis.trick = {
  play(step,colours) {
    try {
      document.documentElement.style.cssText = colours
      const main = document.getElementById('mind')
      play = mount({step,main,stage:main.parentElement,bar,ui,done:used=>post({used})})
    } catch(error) { post({failed:String(error)}) }
  },
  next:()=>play?.next(),
  right:()=>answered?.(true),
  wrong:()=>answered?.(false)
}
