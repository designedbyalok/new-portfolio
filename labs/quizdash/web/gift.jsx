import React,{useState} from 'react'
import {title} from '../public/lobby.js'
import {gifts,looks,pack,parts,unpack} from '../public/looks.js'
import {goalsToday} from '../public/goals.js'
import {Symbol,Action,Cover,Drawing,painted,backPicture} from './ui'
import {backdrop,scenery,standing} from './bird-art.js'
import {shape} from './shapes'
import {Confetti} from './match'

/** Today's three, with a gift at the end. Opens from the flame. */
export function Goals({profile}) {
  const list=goalsToday(profile),done=list.filter(g=>g.done).length
  return <section className="goals">
    <div className="between"><b>Today’s goals</b><small>{done} of {list.length}</small></div>
    <ul>{list.map(g=><li key={g.id} className={g.done?'done':''}><i style={{'--part':g.have/g.need}}>{g.done&&<Symbol name="Check" size={15}/>}</i><span className="grow">{g.name}</span>{g.need>1&&!g.done&&<small>{g.have} of {g.need}</small>}</li>)}</ul>
    {profile.ready?<Action action="gift" className="pill primary">Open your gift</Action>
    :<p className="prize"><Drawing html={shape('Gift')} style={painted('Gift')}/>{done===list.length?'Gift opened. New goals tomorrow.':'Finish all three to open a gift.'}</p>}
  </section>
}

/** After a game: the goals it finished, or the gift they add up to. */
export function GoalsDone({profile,goals}) {
  if(!goals?.length)return null
  const list=goalsToday(profile),done=list.filter(g=>g.done).length
  if(profile.ready&&done===list.length)return <Action action="gift" className="goalNote" aria-haspopup="dialog"><Drawing html={shape('Gift')} style={painted('Gift')}/><span className="grow"><strong>All goals done</strong><small>Tap to open your gift</small></span><Symbol name="ChevronRight" size={18}/></Action>
  return <div className="goalNote"><i><Symbol name="Check" size={20}/></i><span className="grow"><strong>{done===list.length?'All goals done':goals.length>1?goals.length+' goals done':goals[0]}</strong><small>{done===list.length?'Gift opened. New goals tomorrow.':`${done} of ${list.length} goals done today`}</small></span></div>
}

/** After a game: a shield that kept the run, or a new one. */
export function ShieldNote({news}) {
  if(!news)return null
  return <div className="goalNote"><i className="blue"><Symbol name="Shield" size={22} fill/></i><span className="grow"><strong>{news==='saved'?'A shield saved your streak':'You earned a shield'}</strong><small>{news==='saved'?'It covered the time you missed':'It covers a day you miss'}</small></span></div>
}

const nextItem=n=>Math.min(...parts.flatMap(p=>looks[p]).map(i=>i?.need?.gifts).filter(g=>g>n))
/** In a sheet: the gift, then what was in it. */
export function Gift({avatar,open}) {
  const [got,set]=useState(null)
  if(!got)return <div className="gift">
    <button type="button" className="giftBox" aria-label="Open your gift" onClick={()=>set(open())}><Drawing html={shape('Gift')} style={painted('Gift')}/></button>
    <h2>You did all three</h2><p>There’s something in here for you.</p>
    <button type="button" className="pill primary" onClick={()=>set(open())}>Open</button>
  </div>
  const [part,i]=got.item?.split('.')??[],item=part&&looks[part][i],worn=item&&pack({...unpack(avatar),[part]:+i})
  const wait=nextItem(gifts(got.profile))-gifts(got.profile)
  return <div className="gift opened">
    <Confetti/>
    {item?<div className="stage" style={backdrop(worn)}><Drawing className="behindBird" html={scenery(worn,backPicture)}/><Drawing className="bust" html={standing(worn)}/></div>:<Cover id={got.topic}/>}
    <h2 role="status">{item?item.name:`+${got.xp} XP`}</h2>
    <p>{item?<>{part==='title'?'A new title to show under your name. ':''}Plus {got.xp} XP in {title(got.topic)}.</>:<>In {title(got.topic)}.{Number.isFinite(wait)&&` ${wait===1?'Your next gift has':`In ${wait} gifts there’s`} something for your bird.`}</>}</p>
    {item?<><Action action={'putOn:'+got.item} className="pill primary">{part==='title'?'Use it':'Wear it'}</Action><Action action="close" className="quietly">Keep it for later</Action></>:<Action action="close" className="pill primary">Done</Action>}
  </div>
}
