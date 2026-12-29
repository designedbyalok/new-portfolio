import React from 'react'
import {title,tone} from '../public/lobby.js'
import {correct,solution} from '../public/answers.js'
import {Symbol,Action,Avatar,topicLine} from './ui'
import {ordinal} from './rankings'
import {GameBar,Segments,Timer,Countdown,QuestionStage,Feedback,Confetti} from './match'

function Intro({s}) {
  const {summary}=s,invited=summary.you!==0,who=summary.players.find(p=>p.seat===0)
  return <main className="waiting" tabIndex="-1">
    <div className="waitArt"><span className="pulsing"><Avatar n={who?.avatar??0}/></span></div>
    <h1>{invited?`${who?.name??'A friend'} challenged you`:'Your challenge'}</h1>
    <p>{topicLine(s.topic,s.size)} · 10 seconds each</p>
    <p>You get the same questions. Quicker correct answers score more, and the last one counts double.</p>
    <div className="stack">{['join','play'].includes(summary.status)?<><Action action="playChallenge" glyph="Play" fill className="pill primary" disabled={s.busy}>{summary.status==='play'?'Continue':'Play'}</Action>
        {summary.status==='join'&&summary.to&&<Action action="declineChallenge" className="link center">No thanks</Action>}</>
      :<><p role="status">{summary.status==='closed'?(summary.to?.declined?'You declined this challenge.':'Someone else already accepted this challenge.'):'This challenge has expired.'}</p><Action action="leave" className="pill glass">Done</Action></>}</div>
  </main>
}

const until = ends => { const h=Math.max(0,ends-Date.now())/3600000; return h<1?'less than an hour':Math.floor(h)===1?'1 hour':Math.floor(h)+' hours' }
function DailyIntro({s}) {
  const {summary}=s,resume=summary.status==='play'
  return <main className="waiting" tabIndex="-1">
    <Symbol name="CalendarDays" size={64}/>
    <h1>Daily Quiz</h1>
    <p>{summary.size} questions · 10 seconds each</p>
    <p>{resume?'Your quiz is still going, and the clock kept running.':'Everyone gets the same questions, and you get one try. The next quiz starts in '+until(summary.ends)+'.'}</p>
    <div className="stack"><Action action="playChallenge" glyph="Play" fill className="pill primary" disabled={s.busy}>{resume?'Continue':'Start'}</Action></div>
  </main>
}
function DailyFinished({s}) {
  const c=s.summary
  return <main className="result" tabIndex="-1">
    <section className="outcome">
      <p>Daily Quiz</p>
      <h1>{c.score} points</h1>
      <p>{c.correct} of {c.size} correct · {ordinal(c.rank)} of {c.players} so far today</p>
      <p>Next quiz in {until(c.ends)}</p>
    </section>
    <section className="recap versusTable"><h2>Question by question</h2>
      <ol>{c.rounds.map((q,i)=><li key={i}><span className="grow"><span>{q.prompt}</span><strong>{solution(q)}</strong></span>
        <Mark pick={q.picks[0]} right={correct(q,0)} won={q.points[0]>0} points={q.points[0]}/></li>)}</ol></section>
    <div className="dock">
      <Action action="dailyRanks" glyph="Trophy" className="pill primary">See today’s rankings</Action>
      <Action action="shareDaily" glyph="Share2" className="pill glass">Share</Action>
      <input id="invite" readOnly hidden aria-label="Daily Quiz link"/>
    </div>
  </main>
}

function Play({s,submit}) {
  const {turn,answer,mine,stage}=s,q=turn.question,reveal=stage==='reveal'
  const [text,mood]=!reveal?[mine?'Checking…':'','']:!answer?['Out of time','loss']:answer.time==null?['Too late','loss']:answer.correct?[`+${answer.points} in ${(answer.time/1000).toFixed(1)} s`,'win']:['Not quite','loss']
  return <main className="battle solo" tabIndex="-1"><div className="battleMiddle">
    <QuestionStage key={turn.turn} q={q} turn={turn.turn} caption={`Question ${turn.turn+1} of ${turn.size}`} double={turn.turn===turn.size-1} enabled={stage==='question'&&!mine} mine={mine} result={answer} submit={submit}/>
    <Feedback text={text} mood={mood}/>
  </div></main>
}

function Mark({pick,right,won,points}) {
  return <span className={'mark'+(won?' won':'')}><Symbol name={!pick?'Minus':right?'Check':'X'} size={17}/><small>{!pick?'–':right&&points?'+'+points:(pick.time/1000).toFixed(1)+' s'}</small></span>
}

function Finished({s}) {
  const c=s.summary,link=c.status==='open'&&c.mode==='friend'&&!c.to,me=c.players.find(p=>p.seat===c.you),them=c.players.find(p=>p.seat!==c.you)
  const done=c.status==='done',won=done&&me.score>them.score
  const detail=done?`${me.score} – ${them.score} against ${them.name}`:c.status==='waiting'?`Waiting for ${them?.name??'your opponent'} to play. The result appears in Challenges.`
    :c.to?(c.to.declined?`${c.to.name} declined this one.`:`Sent to ${c.to.name}. The result appears in Challenges.`)
    :c.mode==='open'?'The next player on this topic gets your questions. The result appears in Challenges.':'Send the link. Your friend gets the same questions and ten seconds each.'
  return <main className="result" tabIndex="-1">
    <section className="outcome">
      <h1 className={won?'won':''}>{!done?`${me?.correct??0} of ${c.size} correct`:won?'You win!':me.score<them.score?'You lost':'It’s a draw'}</h1>
      <p>{title(c.topic)}</p><p>{detail}</p>
      {them?.pid&&<Action action={'player:'+them.pid} glyph="UserRound" className="pill glass small">{them.name}</Action>}
    </section>
    {c.rounds&&<section className="recap versusTable"><h2>Question by question</h2>
      <div className="tableHead" aria-hidden="true"><span className="grow"/><span>You</span><span>{them?.name??'Them'}</span></div>
      <ol>{c.rounds.map((q,i)=><li key={i}><span className="grow"><span>{q.prompt}</span><strong>{solution(q)}</strong></span>
        <Mark pick={q.picks[c.you]} right={correct(q,c.you)} won={q.winner===c.you} points={q.points?.[c.you]}/><Mark pick={q.picks[1-c.you]} right={correct(q,1-c.you)} won={q.winner===1-c.you} points={q.points?.[1-c.you]}/></li>)}</ol></section>}
    <div className="dock">
      {link&&<Action action="shareChallenge" glyph="Send" className="pill primary">Send challenge</Action>}
      <Action action="leave" className={'pill '+(link?'glass':'primary')}>Done</Action>
      <input id="invite" readOnly hidden aria-label="Challenge link"/>
    </div>
    {won&&<Confetti/>}
  </main>
}

export function Challenge({duel,profile,submit}) {
  const s=duel,playing=s.turn&&['question','reveal'].includes(s.stage)
  return <div className={'arena '+(playing?'play':s.stage==='finished'?'end':'waiting')} style={tone(playing?s.turn.question.topic:s.topic)}>
    {playing?<GameBar><Segments count={s.turn.size} color={i=>i<s.marks.length?(s.marks[i]===null?'none':s.marks[i]?'win':'loss'):i===s.turn.turn?'on':''}/><Timer deadline={s.deadline} active={s.stage==='question'}/></GameBar>:<GameBar sound={profile.sound}/>}
    {s.stage==='loading'?<main className="waiting" tabIndex="-1"><span className="spinner"/><h1>Getting your questions…</h1></main>
    :s.stage==='intro'?(s.daily?<DailyIntro s={s}/>:<Intro s={s}/>)
    :s.stage==='countdown'?<main className="waiting" tabIndex="-1"><Countdown deadline={s.deadline}/><p>{s.daily?`Daily Quiz · ${s.size} questions`:topicLine(s.topic,s.size)}</p></main>
    :s.stage==='failed'?<main className="waiting" tabIndex="-1"><Symbol name="Send" size={40}/><h1>{s.daily?'Daily Quiz unavailable':'Challenge unavailable'}</h1><p role="alert">{s.message}</p><div className="stack"><Action action="leave" className="pill glass">Done</Action></div></main>
    :s.stage==='finished'?(s.daily?<DailyFinished s={s}/>:<Finished s={s}/>):<Play s={s} submit={submit}/>}
  </div>
}
