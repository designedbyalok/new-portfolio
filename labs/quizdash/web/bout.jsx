import React,{useEffect,useState} from 'react'
import {characters,titleOf,unpack} from '../public/looks.js'
import {fighter,ringside} from './bird-art.js'
import {Action,Drawing,topicLine} from './ui'
import {Countdown,GameBar,rival} from './match'
import {loadBird} from './live-bird.jsx'

/** The title a player earned, or what their bird is known for. */
const billing=n=>titleOf(n)||characters[unpack(n).kind].about
function Boxer({n,side,name,about,children}) {
  return <section className={'boxer '+side}>
    <div className="ropes" style={ringside(n)}><i className="lip"/><i className="felt"><b/><b/><b/><b/></i><Drawing className="stand" html={fighter(n)}/></div>
    {name}<small>{about}</small>{children}
  </section>
}
// Who it might be: a few outlines, one after another.
const maybe=[0,25165824,12*8,25165824+12*9,12*4,25165824+12*2]

/** Two birds squaring up. The same screen looks for a player and counts down, so yours holds its ground while the rival crashes in. */
export function Bout({game,topic,size,deadline,profile}) {
  const ready=game?.phase==='ready',them=ready&&game.players[1-game.me],mine=ready?game.players[game.me].avatar:profile.avatar
  const [guess,setGuess]=useState(0)
  useEffect(()=>{ loadBird().catch(()=>{}) },[])
  useEffect(()=>{ if(ready)return; const t=setInterval(()=>setGuess(g=>g+1),900); return ()=>clearInterval(t) },[ready])
  const other=characters[unpack(profile.avatar).kind?0:1].name
  return <div className={'arena bout '+(ready?'ready':'seeking')}>
    <main className="boutRing" tabIndex="-1">
      {ready?<Boxer key="them" n={them.avatar} side="them" name={<h1><span className="hush">You against </span>{rival(them)}</h1>} about={billing(them.avatar)}/>
        :<Boxer key="maybe" n={maybe[guess%maybe.length]} side="them maybe" name={<h1 role="status">Finding a player</h1>} about={topicLine(topic,size)}/>}
      <div className="versusMark">{ready?<Countdown deadline={deadline}/>:<strong className="count" aria-hidden="true"><span>VS</span></strong>}</div>
      <Boxer n={mine} side="me" name={<h2>You</h2>} about={billing(mine)}/>
    </main>
    <GameBar sound={profile.sound}>{ready?<p className="line">{topicLine(topic,size)}</p>
      :<div className="instead" data-on={game||undefined}><Action action="practice" className="quietly" disabled={!game}>Play {other} instead</Action><Action action="challenge:open" className="quietly" disabled={!game}>Match me later</Action></div>}</GameBar>
  </div>
}
