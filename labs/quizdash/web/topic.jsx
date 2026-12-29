import React,{useState} from 'react'
import {asset,info,difficulties,focus,tone} from '../public/lobby.js'
import {level} from '../public/progress.js'
import {Symbol,Action,IconButton,Bar,Cover,TopBar} from './ui'

/** Choices side by side, with a pill that slides to the one you pick. */
export function Options({name,label,options,value}) {
  const at=Math.max(0,options.findIndex(o=>o.id===value))
  return <div className="options" role="group" aria-label={label} style={{'--n':options.length,'--at':at}}>
    {options.map(o=><Action key={o.id} action={name+':'+o.id} className="" aria-pressed={o.id===value}>{o.title}</Action>)}
  </div>
}

/** One topic, filling the screen: its art, how you are doing, and Play in thumb reach. */
export function Topic({id,profile,size,difficulty,details,notice}) {
  const quiz=info[id],lv=level(profile.stats[id]?.xp),saved=profile.saved?.includes(id)
  return <div className={'page topic-page'+(quiz.scene?' scene':'')} style={quiz.tone}>
    <TopBar back="back" end={<><IconButton action={'ranks:'+id} glyph="Trophy" size={22} label={quiz.title+' rankings'}/><IconButton action={'save:'+id} glyph="Bookmark" size={22} fill={saved} aria-pressed={!!saved} label={saved?'Remove from Saved':'Save'}/></>}/>
    <main tabIndex="-1">
      <section className="stage">
        <div className="topicArt" aria-hidden="true">{!quiz.scene&&<img className="floating" alt="" src={asset(quiz.cover)} width="256" height="256"/>}</div>
        <div className="topicCopy">
          {notice&&<p className="notice" role="status">{notice}</p>}
          <h1>{quiz.title}</h1>
          <p className="facts"><span>{quiz.count} questions</span>{quiz.visual&&<span>Picture quiz</span>}{quiz.spoilers&&<span><Symbol name="EyeOff" size={17}/> Spoilers</span>}</p>
          <div className="levelLine" role="img" aria-label={`Level ${lv.number}, ${lv.progress} of 100 XP`}><span>Lv {lv.number}</span><Bar value={Math.max(3,lv.progress)}/><span>Lv {lv.number+1}</span></div>
          <div className="matchOptions glass">
            <Options name="size" label="Questions" value={size} options={[5,7,10].map(n=>({id:n,title:<>{n}<span> questions</span></>}))}/>
            <Options name="difficulty" label="Difficulty" value={difficulty} options={difficulties}/>
            <p id="difficultyNote" aria-live="polite">{difficulties.find(d=>d.id===difficulty).note}</p>
          </div>
          <Action action="start:random" glyph="Play" fill className="pill primary">Play</Action>
          <div className="ways">
            <Action action="start:private" glyph="UserRoundPlus" className="pill glass" title="Play live with a room code">Friend</Action>
            <Action action="start:party" glyph="Users" className="pill glass" title="2 to 8 friends, or 2 against 2">Party</Action>
            <Action action="challenge:friend" glyph="Send" className="pill glass" title="They play the same questions later">Challenge</Action>
            <Action action="start:bot" glyph="Sparkles" className="pill glass" title="Play Dash, a bot">Practice</Action>
          </div>
        </div>
      </section>
      <section className="warmup" aria-labelledby="warm">
        <h2 id="warm">Warm up</h2>
        <div className="flips">{(details?.examples??[]).map(([q,a])=><Flip key={q} q={q} a={a}/>)}</div>
        {details&&<p>{details.intro}</p>}
        <p className="fine">Ten seconds a question. Quicker correct answers score more, and the last question counts double.{quiz.spoilers?' This topic contains spoilers and never appears in mixed matches.':''}</p>
      </section>
    </main>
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
