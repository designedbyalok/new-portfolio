import React from 'react'
import {info} from '../public/lobby.js'
import {level,standings,sides} from '../public/progress.js'
import {correct} from '../public/answers.js'
import {Symbol,Action,IconButton,Avatar,Title,topicLine,Reach} from './ui'
import {ordinal} from './rankings'
import {Options} from './topic'
import {GameBar,Leave,Timer,Countdown,Segments,mark,Flash,Reactions,Say,QuestionStage,Foot,Progress,Earned,Confetti} from './match'

const teamNames = ['Orange team','Blue team']
const nameOf = (game,i) => i===game.me?'You':game.players[i].name
const flashOf = (flashes,p) => flashes['seat'+p.seat]

/** Gathering: who is here, the code to share, and Start for the host. */
export function PartyLobby({game,local,inviteURL,sound}) {
  const {players,me,host,teams}=game,hosting=me===host,here=players.filter(p=>!p.away).length
  const even=!teams||[0,1].every(t=>players.filter(p=>p.team===t&&!p.away).length===2)
  const wait=teams?(even?'':here<4?`Waiting for ${4-here} more`:'You need two players on each team'):here<2?'Waiting for your friends':''
  const person=(p,i)=><li key={p.seat} className={p.away?'away':''}>
    <Avatar n={p.avatar}/><span className="grow"><strong>{nameOf(game,i)}</strong>{i===host||p.away?<small>{p.away?'Away':'Host'}</small>:<Title n={p.avatar}/>}</span>
    {hosting&&i!==me&&<IconButton action={'kick:'+p.seat} glyph="X" size={16} label={'Remove '+p.name}/>}
  </li>
  const empty=n=>Array.from({length:n},(_,i)=><li key={'empty'+i} className="open"><span className="avatar"><Symbol name="Plus"/></span><span className="grow">Open seat</span></li>)
  return <>
    <Leave sound={sound}/>
    <main className="lobby" tabIndex="-1">
      <header><h1>{teams?'2 against 2':'Party'}</h1><p>{topicLine(game.topic,game.size)}</p></header>
      <section className="code glass"><small>Room code</small><strong aria-label={game.code.split('').join(' ')}>{game.code}</strong>
        <div><Action action="share" glyph="Share2" className="pill glass">Share</Action><Action action="copy" glyph="Copy" className="pill glass">Copy</Action></div>
        <input readOnly id="invite" hidden value={inviteURL} aria-label="Invite link"/></section>
      {hosting?<Options name="teams" label="How to play" value={teams?'on':'off'} options={[{id:'off',title:'Free for all'},{id:'on',title:'2 against 2'}]}/>:null}
      {hosting&&!teams&&players.length>4&&<small className="fine">2 against 2 is for four players.</small>}
      {teams?<div className="teams">{[0,1].map(t=>{
        const list=players.map((p,i)=>[p,i]).filter(([p])=>p.team===t)
        return <section key={t} className={'team t'+t}><h2>{teamNames[t]}</h2><ul className="people">{list.map(([p,i])=>person(p,i))}{empty(Math.max(0,2-list.length))}</ul>
          {players[me].team!==t&&<Action action={'side:'+t} className="pill glass small" >Join this team</Action>}</section>
      })}</div>
      :<section><h2 className="hush">Players</h2><ul className="people glass">{players.map(person)}{players.length<8&&empty(1)}</ul><small className="fine">{players.length} of 8 players</small></section>}
      <div className="note" role="status">
        {hosting?<>{wait&&<small>{wait}</small>}</>
        :<small>{wait||`Waiting for ${players[host].name} to start`}</small>}
        {local&&<small>On a local server, use the same Wi-Fi.</small>}
      </div>
    </main>
    <GameBar>{hosting&&<Action action="begin" glyph="Play" fill className="pill primary" disabled={here<2||!even}>Start</Action>}</GameBar>
  </>
}

/** Everyone's faces around the countdown. */
export function PartyReady({game,deadline,sound}) {
  const face=(p,i)=><li key={p.seat}><Avatar n={p.avatar}/><strong>{nameOf(game,i)}</strong><Title n={p.avatar}/></li>
  const all=game.players.map((p,i)=>[p,i]),mine=game.players[game.me].team
  const half=Math.ceil(all.length/2)
  const [top,bottom]=game.teams?[1-mine,mine].map(t=>all.filter(([p])=>p.team===t)):[all.slice(0,half),all.slice(half)]
  return <>
    <Leave sound={sound}/>
    <main className={'gather'+(game.teams?' split2':'')} tabIndex="-1">
      <h1 className="hush">{game.teams?`${teamNames[mine]} against ${teamNames[1-mine]}`:`${all.length} players`}</h1>
      <ul>{top.map(([p,i])=>face(p,i))}</ul><Countdown deadline={deadline}/><ul>{bottom.map(([p,i])=>face(p,i))}</ul>
    </main>
    <GameBar><p className="line">{topicLine(game.topic,game.size)}</p></GameBar>
  </>
}

/** Everyone's score in a strip that keeps its order, so nobody jumps about. */
function Strip({game,result,flashes,open,tray}) {
  const {players,me,teams,locked}=game,best=Math.max(1,...players.filter(p=>!p.left).map(p=>p.score))
  const cell=(p,i)=><li key={p.seat} className={(i===me?'you':'')+(p.left?' gone':'')} aria-label={`${nameOf(game,i)}, ${p.score} points${p.left?', left':p.away?', reconnecting':locked[i]?', locked in':''}`}>
    <Action action="tray" className="who" disabled={!open} aria-expanded={!!tray} aria-label="Send everyone a reaction"><Avatar n={p.avatar}/>{open&&i===me&&<Say/>}{!result&&locked[i]&&<i className="locked"><Symbol name="Check" size={12}/></i>}{!teams&&!p.left&&p.score===best&&<Symbol name="Crown" size={17} fill/>}</Action>
    <b key={p.score}>{p.score}</b><small>{result?.points?.[i]?'+'+result.points[i]:p.left?'Left':p.away?'Away':nameOf(game,i)}</small>
    <Flash flash={flashOf(flashes,p)} n={p.avatar}/></li>
  if(!teams)return <ul className={'strip n'+players.length}>{players.map(cell)}</ul>
  return <div className="strip2">{sides(game).map(s=><section key={s.team} className={'team t'+s.team} aria-label={teamNames[s.team]}>
    <ul className="strip">{s.players.map(p=>cell(p,p.i))}</ul><b key={s.score} className="points">{s.score}</b></section>)}</div>
}

function feedback(game,answered) {
  const {phase,results,me,players}=game
  if(phase!=='reveal') {
    const left=players.filter((p,i)=>!p.left&&!game.locked[i]).length
    return [answered?left?`Locked in · waiting for ${left}`:'Locked in':'','',0]
  }
  const q=results.at(-1)
  if(!correct(q,me))return [q.picks[me]?'Not quite':'Out of time','loss',0]
  let streak=0
  for(const round of results.slice().reverse()){ if(!correct(round,me))break; streak++ }
  return [`+${q.points[me]} points${q.winner===me?', the fastest':''}`,'win',streak]
}

export function PartyPlaying({game,pending,deadline,submit,tray,flashes,profile}) {
  const {turn,size,me,question:q,results,phase,players}=game
  const result=phase==='reveal'?results.at(-1):null
  const mine=result?result.picks[me]:game.choice!=null?{choice:game.choice}:pending
  const answered=mine!=null||game.answered
  const [text,mood,streak]=feedback(game,answered)
  return <>
    <Progress><Segments count={size} color={i=>results[i]?mark(results[i],me):i===turn?'on':''}/><Timer deadline={deadline} active={phase==='play'} total={q.clock}/></Progress>
    <main className="battle solo crowd" tabIndex="-1">
      <div className="crowdTop"><Strip {...{game,result,flashes}} open={!!(answered||result)} tray={tray}/>{tray&&<Reactions on={profile.reactions} n={profile.avatar}/>}</div>
      <div className="battleMiddle">
        <QuestionStage key={turn} q={q} turn={turn} caption={`Question ${turn+1} of ${size}`} double={turn===size-1} enabled={!answered&&phase==='play'} mine={mine} result={result}
          crowd={result&&players.map((p,i)=>({avatar:p.avatar,pick:result.picks[i]}))} submit={submit}/>
        <Foot {...{text,mood,streak}}/>
      </div>
    </main>
  </>
}

export function PartyResult({game,profile,sound,flashes}) {
  const {players,me,topic,size,closed,teams,host}=game,match=profile.history.find(m=>m.id===game.id)
  const table=standings(players),mine=table.find(p=>p.i===me),two=teams&&sides(game)
  const diff=teams?two[0].score-two[1].score:0
  const shared=!teams&&table.some(p=>p.i!==me&&!p.left&&p.place===mine.place)
  const won=teams?diff>0:mine.place===1&&mine.score>0
  const heading=teams?(diff>0?'Your team wins!':diff<0?'Your team lost':'It’s a draw'):won?(shared?'Joint first!':'You win!'):`You came ${ordinal(mine.place)}`
  const row=p=><li key={p.seat} className={'rankRow'+(p.i===me?' you':'')+(p.left?' gone':'')}>
    {!teams&&<span className={'rank p'+(p.left?0:p.place)}>{p.left?'–':p.place}</span>}<span className="who"><Avatar n={p.avatar}/><Flash flash={flashOf(flashes,p)} n={p.avatar}/></span>
    <span className="grow"><strong>{p.name}{p.i===me&&<em>You</em>}</strong>{(p.left||p.away)&&<small>{p.left?'Left the game':'Away'}</small>}</span>
    {p.i!==me&&p.pid&&p.pid!==players[me].pid&&<IconButton action={'player:'+p.pid} glyph="UserRoundPlus" size={18} label={'About '+p.name}/>}<b>{p.score}</b></li>
  return <>
    <Leave action="leave" label={closed?'Done':'Leave party'}/>
    <main className="result duelEnd" tabIndex="-1">
      <section className="outcome">
        <h1 className={won?'won':''}>{heading}</h1>
        <p>{topicLine(topic,size)}</p>
        {teams?<div className="teams final2">{two.map(s=><section key={s.team} className={'team t'+s.team}><h2>{teamNames[s.team]}<b>{s.score}</b></h2><ul>{s.players.slice().sort((a,b)=>b.score-a.score).map(row)}</ul></section>)}</div>
        :<ol className="ranks glass">{table.map(row)}</ol>}
        {!closed&&<Reactions on={profile.reactions} n={profile.avatar}/>}
        <Earned {...{match,profile,topic,me}} rounds={game.results}/>
      </section>
      <div className="dock">
        {closed?<small role="status">The party has ended</small>:me!==host&&<small role="status">{players[host].name} can start the next game</small>}
        <Reach end={<IconButton action="resultShare" glyph="Share2" size={22} label="Share score"/>}>
          {closed?<Action action="newParty" className="pill primary">Start a new party</Action>:me===host&&<Action action="again" className="pill primary">Play again</Action>}
        </Reach>
        <input id="invite" readOnly hidden aria-label="Share your score"/>
      </div>
      {won&&<Confetti/>}
    </main>
  </>
}
