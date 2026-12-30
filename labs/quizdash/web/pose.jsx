import React,{useEffect,useRef} from 'react'
import {asset} from '../public/lobby.js'

const folder='art/yoga-poses/'
export const isPose=image=>!!image?.startsWith(folder)
const drawings='art/learn/',BEAT=120,HOLD=2400
/**
 * A yoga pose that shows how it forms: while a mouse is over it, and once when `play` turns true, after the answer.
 * A drawing in a Learn question can have a film too. It may show why the answer is right, so it never plays before the answer.
 * The film is one tall picture, a frame under another, and is only fetched when it first plays. It starts and ends on the finished pose.
 */
export function Pose({image,alt,play,className='clue'}) {
  const pose=isPose(image),ratio=pose?4/3:1.5
  const film=useRef(null),timer=useRef(0),wanted=useRef(false)
  const stop=()=>{ wanted.current=false; clearTimeout(timer.current); if(film.current)film.current.hidden=true }
  async function start(loop) {
    const el=film.current
    if(!el||!pose&&!play||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    stop(); wanted.current=true
    const src=asset(pose?image.replace(folder,folder+'form/'):image.replace(drawings,drawings+'form/')),strip=new Image()
    strip.src=src
    try { await strip.decode() } catch { return }
    if(!wanted.current||!film.current)return
    const count=Math.round(strip.naturalHeight/(strip.naturalWidth/ratio)),all=Array.from({length:count},(_,i)=>i)
    // Unwinds quickly from the finished pose, then forms it step by step.
    // A drawing goes round twice.
    const order=pose?[...all.filter(i=>i%3===0).reverse(),...all]:[...all,...all],turn=pose?order.length-count:-1
    el.style.backgroundImage=`url("${src}")`
    el.style.backgroundSize=`100% ${count*100}%`
    let i=0
    const tick=()=>{
      el.style.backgroundPositionY=order[i]/(count-1)*100+'%'
      el.hidden=false
      i++
      if(i<order.length)timer.current=setTimeout(tick,i<=turn?70:BEAT)
      else if(loop)timer.current=setTimeout(()=>{ i=0; tick() },HOLD)
      else timer.current=setTimeout(stop,BEAT)
    }
    tick()
  }
  useEffect(()=>stop,[])
  useEffect(()=>{ if(play)start(false) },[play])
  return <span className={className+' poseClue'} style={{'--r':ratio}} onPointerEnter={e=>{ if(e.pointerType==='mouse')start(true) }} onPointerLeave={e=>{ if(e.pointerType==='mouse')stop() }}>
    <img src={asset(image)} alt={alt}/><i ref={film} hidden aria-hidden="true"/>
  </span>
}
/** A figure on its own, to stand on a page's colour. */
export const PoseCut=({id})=><img className="poseCut" src={asset(`${folder}cut/${id}.webp`)} alt="" draggable="false"/>
