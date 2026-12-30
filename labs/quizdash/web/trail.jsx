import React,{useEffect,useRef,useState} from 'react'
import {Action,IconButton,Close} from './ui'
import {LiveBird} from './live-bird.jsx'
import {Countdown} from './match'

// One unit is the bird's own measure (see .trail in home.css). It walks this far in a second, so the ground must too.
const SPEED=.77,EVERY=6500
const until=ends=>{ const h=Math.max(0,ends-Date.now())/3600000; return h<1?'less than an hour':Math.floor(h)===1?'1 hour':Math.floor(h)+' hours' }
const dayName=day=>new Date(day+'T12:00:00Z').toLocaleDateString('en',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})

const Twice=({cls,children})=><div className={'roll '+cls}>{[0,1].map(i=><svg key={i} viewBox="0 0 800 200" preserveAspectRatio="none">{children}</svg>)}</div>
const Cloud=({cls})=><svg className={'cloud '+cls} viewBox="-2 -14 160 78"><path d="M28 60a24 24 0 0 1 2-48 34 34 0 0 1 62-6 26 26 0 0 1 38 18 18 18 0 0 1 2 36z" fill="#fff"/></svg>
const Flower=({x,y,c})=><g transform={`translate(${x} ${y})`}><path d="M0 0v22" stroke="#1d8a5b" strokeWidth="4" strokeLinecap="round"/>{[0,72,144,216,288].map(a=><circle key={a} cx="0" cy="-7" r="6" fill={c} transform={`rotate(${a})`}/>)}<circle r="5" fill="#ffd23f"/></g>
const Tuft=({x,y})=><path transform={`translate(${x} ${y})`} d="M-13 0q-2-13-8-18 11 3 13 11 0-15 8-22 3 13 3 21 4-8 12-10-6 8-7 18z" fill="#2aa873"/>

/** Everything that slides past while the bird walks. Decoration only. */
function World() {
  return <div className="world" aria-hidden="true">
    <svg className="dawn" viewBox="0 0 200 200"><g>{Array.from({length:12},(_,i)=><rect key={i} x="93" y="4" width="14" height="38" rx="7" transform={`rotate(${i*30} 100 100)`}/>)}</g><circle cx="100" cy="100" r="50"/></svg>
    <Cloud cls="c1"/><Cloud cls="c2"/><Cloud cls="c3"/>
    <Twice cls="far"><path d="M0 200V120C90 40 170 40 260 110S420 150 500 80 700 50 800 120V200z"/></Twice>
    <Twice cls="near"><path d="M0 200V130C70 90 130 80 210 130S360 170 440 120 610 70 690 110 770 130 800 130V200z"/></Twice>
    <div className="lawn"/>
    <div className="roll verge">{[0,1].map(i=><svg key={i} viewBox="0 0 800 160"><Tuft x={60} y={34}/><Flower x={150} y={24} c="#fff"/><Tuft x={262} y={30}/><Flower x={352} y={20} c="#ff7fb0"/><Flower x={384} y={34} c="#ff7fb0"/><Tuft x={490} y={36}/><Flower x={590} y={22} c="#fff"/><Tuft x={700} y={30}/>
      {[[30,104,26],[210,116,16],[330,98,20],[450,118,28],[640,102,18],[745,116,22]].map(([x,y,w])=><ellipse key={x} cx={x} cy={y} rx={w} ry="5" fill="#2fae7a"/>)}</svg>)}</div>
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
      block.textContent='?'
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
