import {version} from './crayon-tiles.js'
// Cards show a flat picture. Pointing at one swaps in the live drawing, which moves, and leaving takes it away again.
// An open topic's own drawing keeps moving for as long as its page is open.
// At most one picture on the page is ever running the crayon texture.
const owners='a,button,.catHead,.heroArt',still=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)'),drawings=new Map()
let styles,on
const motion=()=>styles??=new Promise(done=>{
  const link=Object.assign(document.createElement('link'),{rel:'stylesheet',href:'/crayon-motion.css?v='+version,onload:done,onerror:done})
  document.head.append(link)
})
const drawing=name=>{
  if(!drawings.has(name)) drawings.set(name,fetch(`/art/tiles/${name}.svg?v=${version}`).then(r=>r.ok?r.text():'').catch(()=>{ drawings.delete(name); return '' }))
  return drawings.get(name)
}
function leave(){ on?.live?.remove(); on?.img.classList.remove('resting'); on=null }
async function enter(owner,img,keep=false) {
  leave()
  const mine=on={owner,img,keep}
  // The flat picture has to be ready first, or there is nothing to go back to.
  img.loading='eager'
  const [svg]=await Promise.all([drawing(img.dataset.live),motion(),img.decode().catch(()=>{})])
  if(on!==mine||!svg||!img.isConnected||!img.naturalWidth) return
  img.insertAdjacentHTML('afterend',svg)
  mine.live=img.nextElementSibling
  mine.live.classList.add('live')
  img.classList.add('resting')
}
/** Keeps the drawing inside `owner` moving until the returned function is called. Waits `wait` ms so the page has finished opening. */
export function keepPlaying(owner,wait=650) {
  const img=owner?.querySelector('img[data-live]')
  if(!img||still.matches) return
  const timer=setTimeout(()=>enter(owner,img,true),wait)
  return ()=>{ clearTimeout(timer); if(on?.img===img) leave() }
}
export function liveCrayons() {
  document.addEventListener('pointerover',e=>{
    if(e.pointerType!=='mouse'||still.matches) return
    const owner=e.target.closest?.(owners),img=owner?.querySelector('img[data-live]')
    if(on&&(!on.img.isConnected||!on.keep&&on.owner!==owner)) leave()
    if(img&&!on) enter(owner,img)
  },{passive:true})
  document.documentElement.addEventListener('pointerleave',()=>{ if(!on?.keep) leave() })
}
