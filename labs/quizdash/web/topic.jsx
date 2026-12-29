import React,{useState} from 'react'
import {asset,info,difficulties,focus,tone} from '../public/lobby.js'
import {level} from '../public/progress.js'
import {Symbol,Action,IconButton,Bar,Cover} from './ui'

/** Choices side by side, with a pill that slides to the one you pick. */
export function Options({name,label,options,value}) {
  const at=Math.max(0,options.findIndex(o=>o.id===value))
  return <div className="options" role="group" aria-label={label} style={{'--n':options.length,'--at':at}}>
    {options.map(o=><Action key={o.id} action={name+':'+o.id} className="" aria-pressed={o.id===value}>{o.title}</Action>)}
  </div>
}

/** One topic: its picture, how you are doing, and Play. Everything else is one press away. */
export function Topic({id,profile,notice}) {
  const quiz=info[id],lv=level(profile.stats[id]?.xp)
  return <main className="topicFull" tabIndex="-1">
    <IconButton action="back" glyph="ChevronLeft" size={24} className="round back" label="Back"/>
    <IconButton action="setup" glyph="Settings2" size={22} className="round back options-key" label="Match options" aria-haspopup="dialog"/>
    <div className="heroArt" data-hero={'topic:'+id}><Cover id={id} eager/></div>
    <div className="deed">
      {notice&&<p className="notice" role="status">{notice}</p>}
      <h1>{quiz.title}</h1>
      {quiz.spoilers&&<p className="spoils"><Symbol name="EyeOff" size={17}/> Contains spoilers</p>}
      <div className="levelBar" role="img" aria-label={`Level ${lv.number}, ${lv.progress} of 100 XP`}><span>Level {lv.number}</span><Bar value={lv.progress}/><span>{lv.number+1}</span></div>
      <Action action="start:random" className="go">Play</Action>
      <Action action="together" className="quietly" aria-haspopup="dialog">Play with friends</Action>
    </div>
  </main>
}

const Way=({action,glyph,name,note})=><Action action={action} className="way"><i><Symbol name={glyph} size={22}/></i><span className="grow"><strong>{name}</strong><small>{note}</small></span><Symbol name="ChevronRight" size={20}/></Action>
/** In a sheet: every way to play this topic with people you know. */
export function Together() {
  return <div className="waysList">
    <Way action="start:private" glyph="UserRoundPlus" name="Play a friend now" note="Send a link or a room code"/>
    <Way action="challenge:friend" glyph="Send" name="Send a challenge" note="They play the same questions later"/>
    <Way action="start:party" glyph="Users" name="Start a party" note="2 to 8 friends, or 2 against 2"/>
  </div>
}
/** In a sheet: how long, how hard, and the rest of what this topic offers. */
export function Setup({id,size,difficulty,profile,details}) {
  const quiz=info[id],saved=!!profile.saved?.includes(id)
  return <div className="setup" style={quiz.tone}>
    <Options name="size" label="Questions" value={size} options={[5,7,10].map(n=>({id:n,title:n+' questions'}))}/>
    <Options name="difficulty" label="Difficulty" value={difficulty} options={difficulties}/>
    <p aria-live="polite">{difficulties.find(d=>d.id===difficulty).note}</p>
    <div className="waysList">
      <Way action="start:bot" glyph="Bot" name="Practice" note="Play against Dash"/>
      <Way action={'ranks:'+id} glyph="Trophy" name="Rankings" note={'Who leads in '+quiz.title}/>
      <Action action={'save:'+id} className="way" aria-pressed={saved}><i><Symbol name="Bookmark" size={22} fill={saved}/></i><span className="grow"><strong>{saved?'Saved':'Save this topic'}</strong><small>{saved?'Tap to remove it':'Find it again under Topics'}</small></span></Action>
    </div>
    {details&&<section aria-labelledby="warm"><h3 id="warm">Warm up</h3><p>{details.intro}</p><div className="flips">{details.examples.map(([q,a])=><Flip key={q} q={q} a={a}/>)}</div></section>}
  </div>
}

/** A sample question. Press it to turn it over. */
function Flip({q,a}) {
  const [open,setOpen]=useState(false)
  return <button type="button" className="flip" aria-pressed={open} onClick={()=>setOpen(!open)}>
    <span className="turn">
      <span className="face" aria-hidden={open}><strong>{q}</strong><small>Tap to see the answer</small></span>
      <span className="face behind" aria-hidden={!open}><strong>{a}</strong><small>Tap to see the question</small></span>
    </span>
  </button>
}

/** The full-screen world of a topic: its scene fading into its color, or its color lit from above. */
export function Backdrop({id,quiet}) {
  const quiz=info[id]
  return <div className={'world'+(quiet?' quiet':'')+(quiz?.scene?' scene':'')} style={tone(id)}>
    {quiz?.scene?<img alt="" src={asset(quiz.cover)} style={{'--focus':focusOf(quiz.cover)}}/>:<i className="rays"/>}
  </div>
}

// object-position lines up matching points of the picture and the box. For a tall crop of 2:1 art this centers the subject.
const focusOf = cover => Math.round(Math.min(1,Math.max(0,focus(cover)*1.4-.2))*100)+'%'
