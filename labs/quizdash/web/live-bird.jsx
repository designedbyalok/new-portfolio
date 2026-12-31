import React,{useEffect,useRef,useState,useSyncExternalStore} from 'react'
import {unpack} from '../public/looks.js'

const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
// What you are wearing. Every bird on screen follows it, so no page has to pass it along.
let worn=0
const watching=new Set()
export function dressBird(n) { if(n!==worn){ worn=n; watching.forEach(f=>f()) } }
const useWorn=()=>useSyncExternalStore(f=>{ watching.add(f); return ()=>watching.delete(f) },()=>worn,()=>0)

let file
const hatch=kind=>(file??=import(process.env.LIVE_BIRD).catch(e=>{file=null;throw e})).then(m=>m.hatch(process.env.LIVE_BIRD_PACK,kind))
/** Loads your bird. Call it early, so it is ready by the first question. */
export const loadBird=(kind=unpack(worn).kind)=>still()?Promise.reject(new Error('Reduced motion')):hatch(kind)

/** What the bird feels at this moment of a match, and a movement to go with it. */
export function birdMood({phase,answered,right,timedOut,streak,first}) {
  if(phase==='reveal'){
    if(right)return streak>=3?['proud','jump']:['grin','clap']
    return timedOut?['wow']:['oops']
  }
  if(answered)return ['think']
  return first?['wink','wave']:['neutral']
}
/** How it takes the final score. */
export const birdEnding=diff=>diff>0?['happy','dance']:diff<0?['sad']:['wry']
/** On a finish screen, and only there, the bird walks up to the glass once you have seen the result. A good one brings it all the way with a fist pump.
 *  Otherwise it comes part of the way. During questions it stays where it is, so nothing covers what you are reading. */
export const birdFinale=good=>good?{near:1,wait:1,stay:1.5,then:'pump'}:{near:.55,wait:1,stay:1.2}
/** Your bird, reacting to the match. Shows nothing until it is ready, and `instead` if it can't load. `n` is what it wears, if not what you wear.
 *  `whole` shows it from head to shoes at any size. 'tall' leaves room to jump, 'face' comes closer, and `stay` stands still instead of staying away when motion is reduced. `onReady` is told when it first appears. `steps` brings it up to the glass (see birdFinale); its `then` is the movement it makes there. `walk` strolls on the spot, and `spin` lets you turn it around. */
export function LiveBird({n,mood,move,turn,whole,walk,steps,spin,stay=whole==='tall',instead,onReady}) {
  const mine=useWorn(),look=n??mine,{kind}=unpack(look)
  const box=useRef(null),wear=useRef(look),[bird,setBird]=useState(null),[lost,setLost]=useState(false)
  wear.current=look
  useEffect(()=>{
    let gone=false,mine,watch
    const pose=stay&&still()
    setLost(false)
    ;(stay?hatch(kind):loadBird(kind)).then(b=>{
      if(gone)return
      mine=b
      b.dress(wear.current)
      b.canvas.dataset.whole=typeof whole==='string'?whole:whole?'yes':''
      b.snap()
      b.canvas.dataset.s=''
      box.current.append(b.canvas)
      if(pose){b.start();setTimeout(()=>{if(!gone)b.stop()},600);return setBird(b)}
      // Rests while scrolled out of sight.
      watch=new IntersectionObserver(seen=>seen.at(-1).isIntersecting?b.start():b.away()||b.stop())
      watch.observe(box.current)
      b.start()
      setBird(b)
      onReady?.()
    }).catch(()=>{ if(!gone)setLost(true) })
    return ()=>{ gone=true; watch?.disconnect(); mine?.home(); mine?.stop(); mine?.walk(false); mine?.canvas.remove(); setBird(null) }
  },[kind])
  useEffect(()=>{
    if(!bird)return
    bird.dress(look)
    // Standing still, it needs one new picture to show the change.
    if(still())bird.run(.1)
  },[bird,look])
  useEffect(()=>{
    if(!bird)return
    bird.feel(mood)
    if(still())return
    if(!steps){ if(move)bird.play(move); return }
    // At the glass it makes its own movement, if it has one. The usual one follows once it is back in place.
    let later
    const first=steps.then??move
    bird.come({...steps,arrive(){ if(first)bird.play(first); if(move&&move!==first)later=setTimeout(()=>bird.play(move),steps.stay*1000+700) }})
    return ()=>clearTimeout(later)
  },[bird,mood,move,turn,steps&&steps.near])
  useEffect(()=>{
    if(!bird)return
    bird.canvas.dataset.whole=typeof whole==='string'?whole:whole?'yes':''
    bird.canvas.dataset.s=''
    if(still())bird.run(1)
  },[bird,whole])
  // Drag it sideways to see all around it. Let go and it faces you again.
  useEffect(()=>{
    const pad=spin&&bird&&box.current.closest('button')
    if(!pad)return
    let x=null,moved=0,home
    const down=e=>{ x=e.clientX; moved=0; clearTimeout(home) }
    const move=e=>{ if(x==null)return; const by=e.clientX-x; x=e.clientX; moved+=Math.abs(by); if(moved>6){ pad.setPointerCapture(e.pointerId); bird.turn(by*.012) } }
    const up=()=>{ if(x==null)return; x=null; home=setTimeout(()=>bird.turn(),1400) }
    // A drag is not a tap.
    const click=e=>{ if(moved>6){ e.preventDefault(); e.stopPropagation(); moved=0 } }
    const on={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up}
    for(const k in on)pad.addEventListener(k,on[k])
    pad.addEventListener('click',click,true)
    return ()=>{ clearTimeout(home); bird.turn(); for(const k in on)pad.removeEventListener(k,on[k]); pad.removeEventListener('click',click,true) }
  },[bird,spin])
  useEffect(()=>{ bird?.walk(!!walk&&!still()) },[bird,walk])
  return <div ref={box} className={'liveBird'+(bird?' ready':'')} aria-hidden="true">{lost&&instead}</div>
}
