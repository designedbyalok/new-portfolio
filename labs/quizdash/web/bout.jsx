import React,{useEffect,useState} from 'react'
import {characters,titleOf,unpack} from '../public/looks.js'
import {contender,ringside} from './bird-art.js'
import {asset} from '../public/lobby.js'
import {Action,Drawing,Symbol} from './ui'
import {Countdown,GameBar,Leave,MatchTag,rival} from './match'
import {loadBird} from './live-bird.jsx'

/** The title a player earned, or what their bird is known for. */
const billing=n=>titleOf(n)||characters[unpack(n).kind].about
// Drawn in crayons/scenes/scenes.js. The masks take each player's own colour.
const arena=Object.fromEntries(['band','rays','crowd','faces','ropes','flags','lamps','wall','mat','burst','hit'].map(k=>['--'+(k==='band'?'shape':k),`url(${asset(`art/scenes/bout-${k}.webp`)})`]))
// Boxing one match, karate the next.
let karateNext=Math.random()<.5
function Boxer({n,side,name,about,karate,children}) {
  return <section className={'boxer '+side}>
    <div className="ropes" style={ringside(n)}><i className="lip"/><i className="felt"><i className="wall"/><i className="rays"/><i className="crowd far"/><i className="crowd"/><i className="rope"/><i className="hung"/></i><Drawing className="stand" html={contender(n,side==='me',karate)}/>{side.includes('maybe')&&<b className="who" aria-hidden="true">?</b>}<i className="hit"/></div>
    {name}<small>{about}</small>{children}
  </section>
}
/** Another way to start while no player has turned up: what it is, and what happens if you pick it. */
const Skip=({action,glyph,name,note,disabled})=><Action action={action} className="skip" disabled={disabled}><i><Symbol name={glyph} size={21}/></i><span className="grow"><strong>{name}</strong><small>{note}</small></span><Symbol name="ChevronRight" size={19}/></Action>
// Who it might be: a few outlines, one after another.
const maybe=[0,25165824,12*8,25165824+12*9,12*4,25165824+12*2]

/** Two birds squaring up, in a boxing ring or a dojo. While it looks for a player, yours warms up. Then the rival crashes in and every count is a beat of the
 *  face-off, set by data-beat: 3 they glare, 2 the rival taunts and yours fumes, 1 both wind up, 0 both swing. home.css has the moves. */
export function Bout({game,topic,size,deadline,profile}) {
  const ready=game?.phase==='ready',them=ready&&game.players[1-game.me],mine=ready?game.players[game.me].avatar:profile.avatar
  const [guess,setGuess]=useState(0),[beat,setBeat]=useState(3),[karate]=useState(()=>karateNext)
  useEffect(()=>{ karateNext=!karate },[])
  useEffect(()=>{ loadBird().catch(()=>{}) },[])
  useEffect(()=>{ if(ready)return; const t=setInterval(()=>setGuess(g=>g+1),900); return ()=>clearInterval(t) },[ready])
  const other=characters[unpack(profile.avatar).kind?0:1].name
  return <div className={'arena bout '+(karate?'dojo ':'ring ')+(ready?'ready':'seeking')} data-beat={ready?beat:undefined} style={arena}>
    <Leave sound={profile.sound}><MatchTag topic={topic} size={size}/></Leave>
    <main className="boutRing" tabIndex="-1">
      {ready?<Boxer karate={karate} key="them" n={them.avatar} side="them" name={<h1><span className="hush">You against </span>{rival(them)}</h1>} about={billing(them.avatar)}/>
        :<Boxer karate={karate} key="maybe" n={maybe[guess%maybe.length]} side="them maybe" name={<h1 role="status">Finding a player</h1>} about="Could be anyone"/>}
      <div className="versusMark">{ready?<Countdown deadline={deadline} onBeat={setBeat}/>:<strong className="count" aria-hidden="true"><span>VS</span></strong>}</div>
      <Boxer karate={karate} n={mine} side="me" name={<h2>You</h2>} about={billing(mine)}/>
    </main>
    <GameBar>{!ready&&<div className="instead" data-on={game||undefined}>
        <small>Don’t want to wait?</small>
        <Skip action="practice" glyph="Bot" name="Play a practice bot" note={`Start now against ${other}. Not ranked`} disabled={!game}/>
        <Skip action="challenge:open" glyph="Clock3" name="Play now, get matched later" note="The next player gets your questions" disabled={!game}/>
      </div>}</GameBar>
  </div>
}
