import React,{useEffect,useRef,useState} from 'react'
import {asset,info,difficulties,focus,tone} from '../public/lobby.js'
import {level} from '../public/progress.js'
import {Symbol,Action,IconButton,Bar,Cover,Reach,Close,Drawing} from './ui'
import {svg,drawn} from './shapes'
import {keepPlaying} from './live-crayon'
import {blankLearn} from '../public/learn.js'
import {LearnRow} from './learn'
import {p,l,g} from './draw'

/** Choices side by side, with a pill that slides to the one you pick. */
export function Options({name,label,options,value}) {
  const at=Math.max(0,options.findIndex(o=>o.id===value))
  return <div className="options" role="group" aria-label={label} style={{'--n':options.length,'--at':at}}>
    {options.map(o=><Action key={o.id} action={name+':'+o.id} className="" aria-pressed={o.id===value}>{o.title}</Action>)}
  </div>
}

/** One topic: its picture, how you are doing, and Play. Everything else is one press away. */
export function Topic({id,profile,notice,size,difficulty,learn}) {
  const quiz=info[id],lv=level(profile.stats[id]?.xp),picture=useRef(null)
  useEffect(()=>keepPlaying(picture.current),[id])
  return <main className="topicFull" tabIndex="-1">
    <Close back="back" end={<IconButton action="setup" glyph="Settings2" size={22} className="round back" label="Match options" aria-haspopup="dialog"/>}/>
    <div className="heroArt" ref={picture} data-hero={'topic:'+id}><Cover id={id} eager/></div>
    <div className="deed">
      {notice&&<p className="notice" role="status">{notice}</p>}
      <h1>{quiz.title}</h1>
      {quiz.spoilers&&<p className="spoilerNote"><Symbol name="EyeOff" size={17}/> Contains spoilers</p>}
      <div className="levelBar" role="img" aria-label={`Level ${lv.number}, ${lv.progress} of 100 XP`}><span>Level {lv.number}</span><Bar value={lv.progress}/><span>{lv.number+1}</span></div>
      <Action action="start:random" className="go said">Play<small>{size} questions · {difficulties.find(d=>d.id===difficulty).title}</small></Action>
      <div className="otherWays"><Action action="start:solo" glyph="UserRound" size={20} className="alsoPlay">Solo</Action><Action action="together" glyph="Users" size={20} className="alsoPlay" aria-haspopup="dialog">With friends</Action></div>
      <LearnRow topic={id} learn={learn} progress={{...blankLearn(),...profile.learn}}/>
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
// Hotter means harder. Climb goes from the foot of a hill to the flag.
const chilli=(x,y,size,deg)=>g(`translate(${x} ${y}) rotate(${deg}) scale(${size})`,p('M-20-34C-34 2-18 42 34 58C14 34 16 4 20-34z','b')+p('M-26-30c0-20 52-20 52 0c-8 8-14 2-26 2s-18 6-26-2z','c')+l('M0-46c0-12 4-18 12-24','c',9))
const pictures={
  climb:p('M4 184L74 84l34 44l34-68l54 124z','c')+l('M142 62V14','c',9)+p('M142 10h48l-14 17l14 17h-48z','b')+l('M30 184c40-8 52-24 74-26s26-26 34-52','a',9),
  easy:chilli(96,104,1.25,0),
  medium:chilli(62,110,1.02,8)+chilli(136,98,1.02,-4),
  hard:chilli(44,122,.88,12)+chilli(104,86,.88,0)+chilli(160,122,.88,-10)
}
const lengths=[[5,'Quick'],[7,'Classic'],[10,'Long']]
const Extra=({action,glyph,name,fill,...props})=><Action action={action} className="extra" {...props}><i><Symbol name={glyph} size={24} fill={fill}/></i>{name}</Action>
/** In a sheet: how hard and how long, then Play. The rest of what this topic offers sits underneath. */
export function Setup({id,size,difficulty,profile}) {
  const saved=!!profile.saved?.includes(id)
  return <div className="setup">
    <div className="heats" role="group" aria-label="Difficulty">{difficulties.map(d=><Action key={d.id} action={'difficulty:'+d.id} className="optCard heat" aria-pressed={d.id===difficulty}><Drawing html={drawn(d.id)??svg(pictures[d.id])}/><strong>{d.title}</strong><small>{d.note}</small></Action>)}</div>
    <h3>Questions</h3>
    <div className="lengths" role="group" aria-label="Questions">{lengths.map(([n,name])=><Action key={n} action={'size:'+n} className="optCard" aria-pressed={n===size} aria-label={n+' questions, '+name.toLowerCase()}><strong>{n}</strong><small>{name}</small></Action>)}</div>
    <Action action="start:random" className="go">Play</Action>
    <div className="soloClock"><span><strong>Clock in solo</strong><small>Off means no time limit</small></span><Options name="soloClock" label="Clock in solo" options={[{id:'on',title:'On'},{id:'off',title:'Off'}]} value={profile.soloClock===false?'off':'on'}/></div>
    <div className="extras">
      <Extra action="start:bot" glyph="Bot" name="Practice"/>
      <Extra action="warmup" glyph="Sparkles" name="Warm Up"/>
      <Extra action={'ranks:'+id} glyph="Trophy" name="Rankings"/>
      <Extra action={'save:'+id} glyph="Bookmark" name={saved?'Saved':'Save'} fill={saved} aria-pressed={saved}/>
    </div>
  </div>
}
/** In a sheet: a few sample questions to turn over before you play. */
export function WarmUp({details,failed}) {
  return <div className="setup">
    {details?<><p>{details.intro}</p><div className="flips">{details.examples.map(([q,a])=><Flip key={q} q={q} a={a}/>)}</div></>:<p role="status">{failed?'The sample questions didn’t load.':'Loading…'}</p>}
    <Action action="start:random" className="go">Play</Action>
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

