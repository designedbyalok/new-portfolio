import React,{useEffect,useRef,useState} from 'react'

const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
let hatching
/** Loads the bird once. Call it early, so it is ready by the first question. */
const hatch=()=>hatching??=import(process.env.LIVE_BIRD).then(m=>m.hatch(process.env.LIVE_BIRD_PACK)).catch(e=>{hatching=null;throw e})
export const loadBird=()=>still()?Promise.reject(new Error('Reduced motion')):hatch()

/** What the bird feels at this moment of a match, and a movement to go with it. */
export function birdMood({phase,answered,right,timedOut,streak,first}) {
  if(phase==='reveal')return right?streak>=3?['happy','dance']:['happy']:timedOut?['wow']:['sad']
  if(answered)return ['think']
  return first?['cool','wave']:['cool']
}
/** How it takes the final score. */
export const birdEnding=diff=>diff>0?['happy','dance']:diff<0?['sad']:['cool','wave']
/** Your bird, reacting to the match. Shows nothing until it is ready, and nothing at all if it can't load. `whole` shows it from head to shoes at any size. `walk` strolls on the spot. 'tall' leaves room to jump, and stands still instead of staying away when motion is reduced. */
export function LiveBird({mood,move,turn,whole,walk}) {
  const box=useRef(null),[bird,setBird]=useState(null)
  useEffect(()=>{
    let gone=false,mine,watch
    const pose=whole==='tall'&&still()
    ;(whole==='tall'?hatch():loadBird()).then(b=>{
      if(gone)return
      mine=b
      b.canvas.dataset.whole=whole==='tall'?'tall':whole?'yes':''
      b.canvas.dataset.s=''
      box.current.append(b.canvas)
      if(pose){b.start();setTimeout(()=>{if(!gone)b.stop()},600);return setBird(b)}
      // Rests while scrolled out of sight.
      watch=new IntersectionObserver(seen=>seen.at(-1).isIntersecting?b.start():b.stop())
      watch.observe(box.current)
      b.start()
      setBird(b)
    }).catch(()=>{})
    return ()=>{ gone=true; watch?.disconnect(); mine?.stop(); mine?.walk(false); mine?.canvas.remove() }
  },[])
  useEffect(()=>{
    if(!bird)return
    bird.feel(mood)
    if(move&&!still())bird.play(move)
  },[bird,mood,move,turn])
  useEffect(()=>{ bird?.walk(!!walk&&!still()) },[bird,walk])
  return <div ref={box} className={'liveBird'+(bird?' ready':'')} aria-hidden="true"/>
}
