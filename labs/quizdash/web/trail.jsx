import React,{useEffect,useRef,useState} from 'react'
import {Action,IconButton,Close} from './ui'
import {LiveBird} from './live-bird.jsx'
import {Countdown} from './match'
import {asset} from '../public/lobby.js'

// One unit is the bird's own measure (see .trail in home.css). It walks this far in a second, so the ground must too.
const SPEED=.77,EVERY=6500
const until=ends=>{ const h=Math.max(0,ends-Date.now())/3600000; return h<1?'less than an hour':Math.floor(h)===1?'1 hour':Math.floor(h)+' hours' }
const dayName=day=>new Date(day+'T12:00:00Z').toLocaleDateString('en',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})

// Drawn in crayons/scenes/scenes.js and rendered by scripts/scenes.ts.
const Scene=({name,className})=><img className={className} src={asset(`art/scenes/${name}.webp`)} alt="" decoding="async" draggable="false"/>
const Twice=({cls,name})=><div className={'roll '+cls}><Scene name={name}/><Scene name={name}/></div>

/** Everything that slides past while the bird walks. Decoration only. */
function World() {
  return <div className="world" aria-hidden="true">
    <div className="dawn"><Scene name="walk-rays"/><Scene name="walk-sun"/></div>
    <Scene className="cloud c1" name="walk-cloud-a"/><Scene className="cloud c2" name="walk-cloud-b"/><Scene className="cloud c3" name="walk-cloud-a"/>
    <Twice cls="far" name="walk-far"/>
    <Twice cls="near" name="walk-near"/>
    <div className="lawn"/>
    <div className="verge" style={{backgroundImage:`url(${asset('art/scenes/walk-verge.webp')})`}}/>
  </div>
}

/** The start of the Daily Quiz: your bird out for a walk, popping the question blocks that float by. The same walk carries on through loading and the countdown. */
export function DailyTrail({s,sound}) {
  const {summary,stage}=s,counting=stage==='countdown',ready=stage==='intro',resume=summary?.status==='play'
  const [act,setAct]=useState({n:0,mood:'cool'}),air=useRef(null)
  const feel=(mood,move)=>setAct(a=>({n:a.n+1,mood,move}))
  useEffect(()=>{
    if(!ready||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const timers=[],after=(ms,f)=>timers.push(setTimeout(f,ms))
    const float=()=>{
      after(EVERY,float)
      const box=air.current
      if(!box||document.hidden)return
      const unit=box.offsetWidth,from=box.parentElement.offsetWidth/2+unit*1.2,time=from/(unit*SPEED)*1000
      const block=document.createElement('i')
      block.style.setProperty('--block',`url(${asset('art/scenes/walk-block.webp')})`)
      box.append(block)
      block.animate({translate:[from+'px','0px']},{duration:time})
      // It leaves the ground a little before, to be at the top as the block arrives.
      after(time-440,()=>feel('cool','jump'))
      after(time,()=>{
        block.className='popped'
        for(let i=0;i<8;i++){ const a=i/8*Math.PI*2,bit=document.createElement('b'); block.append(bit); bit.animate({translate:['0 0',`${Math.cos(a)*unit*.95}px ${Math.sin(a)*unit*.95}px`],scale:[1,0]},{duration:620,easing:'cubic-bezier(.1,.7,.3,1)',fill:'forwards'}) }
        after(700,()=>block.remove())
      })
      after(time+1000,()=>feel('happy'))
      after(time+2300,()=>feel('cool'))
    }
    after(900,float)
    return ()=>{ timers.forEach(clearTimeout); air.current?.replaceChildren() }
  },[ready])
  useEffect(()=>{ if(counting)feel('happy') },[counting])
  return <main className="trail" tabIndex="-1">
    <div className="trailTop"><IconButton action="exit" glyph="X" size={22} className="round back" label="Leave"/><IconButton action="sound" glyph={sound?'Volume2':'VolumeX'} size={22} label={sound?'Mute sounds':'Turn on sounds'}/></div>
    <div className="walkway"><World/><div className="air" ref={air} aria-hidden="true"/>
      <button type="button" className="nest" data-do="tap" aria-label="Say hi to your bird" onClick={()=>feel('cool','wave')}><LiveBird mood={act.mood} move={act.move} turn={act.n} whole="tall" walk/></button></div>
    <div className="ground">
      {counting?<><Countdown deadline={s.deadline}/><p>Get ready</p></>:!ready?<><p>Daily Quiz</p><h1 role="status">On the way…</h1></>:<>
        <p>{summary.day?dayName(summary.day):'Today'}</p><h1>Daily Quiz</h1>
        <Action action="playChallenge" className="go" disabled={s.busy}>{resume?'Continue':'Start'}</Action>
        <small>{resume?'Your quiz is still going, and the clock kept running.':`${summary.size} questions, one try. New quiz in ${until(summary.ends)}.`}</small></>}
    </div>
  </main>
}
