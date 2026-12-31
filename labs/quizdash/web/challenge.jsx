import React from 'react'
import {correct,solution} from '../public/answers.js'
import {Symbol,Action,IconButton,Avatar,Reach,topicLine,Scenery,Footing,sceneFor} from './ui'
import {LiveBird,birdFinale,birdEnding} from './live-bird.jsx'
import {ordinal} from './rankings'
import {Leave,Segments,Timer,Countdown,QuestionStage,Foot,Progress,Confetti,Pips,Scoreline} from './match'
import {DailyTrail} from './trail'
import {GoalsDone,ShieldNote} from './gift'
import {Won} from './awards'
import {Together as WithFriend} from './friends'

/** What is being played, and how much of it. */
const about=s=>s.learn?`${s.learn.title} · ${s.size} questions`:topicLine(s.topic,s.size)

function Intro({s}) {
  const {summary}=s,invited=summary.you!==0,who=summary.players.find(p=>p.seat===0)
  return <main className="waiting" tabIndex="-1">
    <div className="waitArt"><span className="pulsing"><Avatar n={who?.avatar??0}/></span></div>
    <h1>{invited?`${who?.name??'A friend'} challenged you`:'Your challenge'}</h1>
    <p>{about(s)}</p>
    <p>You get the same questions and the same time for each one. Quicker correct answers score more, and the last one counts double.</p>
    <div className="stack">{['join','play'].includes(summary.status)?<><Action action="playChallenge" glyph="Play" fill className="pill primary" disabled={s.busy}>{summary.status==='play'?'Continue':'Play'}</Action>
        {summary.status==='join'&&summary.to&&<Action action="declineChallenge" className="link center">No thanks</Action>}</>
      :<><p role="status">{summary.status==='closed'?(summary.to?.declined?'You declined this challenge.':'Someone else already accepted this challenge.'):'This challenge has expired.'}</p><Action action="leave" className="pill glass">Done</Action></>}</div>
  </main>
}

const until = ends => { const h=Math.max(0,ends-Date.now())/3600000; return h<1?'less than an hour':Math.floor(h)===1?'1 hour':Math.floor(h)+' hours' }
/** Every question, folded away under a dot for each. */
const Answers=({marks,children})=><details className="spoils folded"><summary className="tallyRow"><Pips marks={marks}/><em>{marks.filter(Boolean).length} of {marks.length}</em><Symbol name="ChevronDown" size={18}/></summary>{children}</details>
function DailyFinished({s}) {
  const c=s.summary,good=c.correct>=c.size/2
  return <main className="result duelEnd" tabIndex="-1">
    <section className="outcome">
      <LiveBird mood={good||s.cheer?'happy':'neutral'} move={s.cheer?'dance':good?'wave':undefined} whole steps={birdFinale(good||s.cheer)}/><Footing scene={sceneFor(c.correct>=c.size*.8?1:good?0:-1)}/>
      <h1>{c.score} points</h1>
      <p>{ordinal(c.rank)} of {c.players} today · Next quiz in {until(c.ends)}</p>
      <ShieldNote news={s.shield}/>
      <GoalsDone profile={s.profile} goals={s.goals}/>
      <Won ids={s.prizes} profile={s.profile}/>
      <Answers marks={c.rounds.map(q=>correct(q,0))}><ol>{c.rounds.map((q,i)=><li key={i}><span className="grow"><span>{q.prompt}</span><strong>{solution(q)}</strong></span>
        <Mark pick={q.picks[0]} right={correct(q,0)} won={q.points[0]>0} points={q.points[0]}/></li>)}</ol></Answers>
    </section>
    <div className="dock">
      <Reach end={<IconButton action="shareDaily" glyph="Share2" size={22} label="Share"/>}><Action action="dailyRanks" className="pill primary">See rankings</Action></Reach>
      <input id="invite" readOnly hidden aria-label="Daily Quiz link"/>
    </div>
  </main>
}

function Play({s,submit}) {
  const {turn,answer,mine,stage}=s,q=turn.question,reveal=stage==='reveal'
  const [text,mood]=!reveal?[mine?'Checking…':'','']:!answer?['Out of time','loss']:answer.time==null?['Too late','loss']:answer.correct?[`+${answer.points} in ${(answer.time/1000).toFixed(1)} s`,'win']:['Not quite','loss']
  return <main className="battle solo" tabIndex="-1"><div className="battleMiddle">
    <QuestionStage key={turn.turn} q={q} name={s.learn?.title} turn={turn.turn} caption={`Question ${turn.turn+1} of ${turn.size}`} double={turn.turn===turn.size-1} enabled={stage==='question'&&!mine} mine={mine} result={answer} submit={submit}/>
    <Foot text={text} mood={mood}/>
  </div></main>
}

function Mark({pick,right,won,points}) {
  return <span className={'mark'+(won?' won':'')}><Symbol name={!pick?'Minus':right?'Check':'X'} size={17}/><small>{!pick?'–':right&&points?'+'+points:(pick.time/1000).toFixed(1)+' s'}</small></span>
}

function Finished({s}) {
  const c=s.summary,link=c.status==='open'&&c.mode==='friend'&&!c.to,me=c.players.find(p=>p.seat===c.you),them=c.players.find(p=>p.seat!==c.you)
  const done=c.status==='done',won=done&&me.score>them.score
  const detail=c.status==='waiting'?`Waiting for ${them?.name??'your opponent'} to play. The result appears in Challenges.`
    :c.to?(c.to.declined?`${c.to.name} declined this one.`:`Sent to ${c.to.name}. The result appears in Challenges.`)
    :c.mode==='open'?'The next player on this topic gets your questions. The result appears in Challenges.':'Send the link. Your friend gets the same questions and the same time for each one.'
  const [feeling,move]=s.cheer?birdEnding(1):done?birdEnding(me.score-them.score):['happy','wave']
  return <main className="result duelEnd" tabIndex="-1">
    <section className="outcome">
      <LiveBird mood={feeling} move={move} whole steps={birdFinale(won||s.cheer)}/><Footing scene={sceneFor(done?me.score-them.score:me?.correct===c.size?1:0)}/>
      <h1 className={won?'won':''}>{!done?`${me?.correct??0} of ${c.size} right`:won?'You win!':me.score<them.score?'You lost':'It’s a draw'}</h1>
      {done?<Scoreline mine={me} them={them}/>:<p>{detail}</p>}
      <WithFriend social={s.social} pid={them?.pid}/>
      <ShieldNote news={s.shield}/>
      <GoalsDone profile={s.profile} goals={s.goals}/>
      <Won ids={s.prizes} profile={s.profile}/>
      {c.rounds&&<Answers marks={c.rounds.map(q=>correct(q,c.you))}>
        <div className="tableHead" aria-hidden="true"><span className="grow"/><span>You</span><span>{them?.name??'Them'}</span></div>
        <ol>{c.rounds.map((q,i)=><li key={i}><span className="grow"><span>{q.prompt}</span><strong>{solution(q)}</strong></span>
          <Mark pick={q.picks[c.you]} right={correct(q,c.you)} won={q.winner===c.you} points={q.points?.[c.you]}/><Mark pick={q.picks[1-c.you]} right={correct(q,1-c.you)} won={q.winner===1-c.you} points={q.points?.[1-c.you]}/></li>)}</ol></Answers>}
    </section>
    <div className="dock">
      <Reach end={them?.pid&&<IconButton action={'player:'+them.pid} glyph="UserRound" size={22} label={'About '+them.name}/>}>
        {link?<Action action="shareChallenge" className="pill primary">Send challenge</Action>:<Action action="leave" className="pill primary">Done</Action>}</Reach>
      <input id="invite" readOnly hidden aria-label="Challenge link"/>
    </div>
    {won&&<Confetti/>}
  </main>
}

export function Challenge({duel,profile,submit}) {
  const s=duel,playing=s.turn&&['question','reveal'].includes(s.stage)
  if(s.daily&&['loading','intro','countdown'].includes(s.stage))return <DailyTrail s={s} sound={profile.sound}/>
  return <div className={'arena '+(playing?'play':s.stage==='finished'?'end':'waiting')}>{s.stage!=='finished'&&<Scenery scene={{intro:'letter',countdown:'start'}[s.stage]}/>}
    {playing&&<Progress><Segments count={s.turn.size} color={i=>i<s.marks.length?(s.marks[i]===null?'none':s.marks[i]?'win':'loss'):i===s.turn.turn?'on':''}/><Timer deadline={s.deadline} active={s.stage==='question'} total={s.turn.question?.clock}/></Progress>}
    {!playing&&(s.stage==='finished'?<Leave action="leave" label="Done"/>:<Leave sound={profile.sound}/>)}
    {s.stage==='loading'?<main className="waiting" tabIndex="-1"><span className="spinner"/><h1>Getting your questions…</h1></main>
    :s.stage==='intro'?<Intro s={s}/>
    :s.stage==='countdown'?<main className="waiting" tabIndex="-1"><Countdown deadline={s.deadline}/><p>{about(s)}</p></main>
    :s.stage==='failed'?<main className="waiting" tabIndex="-1"><Symbol name="Send" size={40}/><h1>{s.daily?'Daily Quiz unavailable':'Challenge unavailable'}</h1><p role="alert">{s.message}</p><div className="stack"><Action action="leave" className="pill glass">Done</Action></div></main>
    :s.stage==='finished'?(s.daily?<DailyFinished s={s}/>:<Finished s={s}/>):<Play s={s} submit={submit}/>}
  </div>
}
