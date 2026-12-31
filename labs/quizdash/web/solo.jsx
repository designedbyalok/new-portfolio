import React,{useEffect,useRef} from 'react'
import {correct} from '../public/answers.js'
import {Symbol,Action,IconButton,Reach,topicLine,Footing,sceneFor} from './ui'
import {LiveBird,birdMood,birdFinale} from './live-bird.jsx'
import {GameBar,Leave,Segments,Timer,Countdown,QuestionStage,Foot,Progress,Confetti,Count,Earned,mark} from './match'

const names={easy:'Easy',medium:'Medium',hard:'Hard'},order=['easy','medium','hard']
/** Your best score on a topic at this length, kept on this device. */
/** Scores with the clock off are kept apart: they have no speed points. */
export const bestKey=(size,timed)=>size+(timed===false?'-calm':'')
export const soloBest=(profile,topic,size,timed)=>profile.solo?.[topic]?.best?.[bestKey(size,timed)]??0

const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
/** A number that rolls up to its new value, so points feel won. */
function Tally({to}) {
  const ref=useRef(null),from=useRef(to)
  useEffect(()=>{
    const start=from.current
    from.current=to
    if(start===to||still())return
    let frame
    const began=performance.now()
    const step=now=>{const t=Math.min(1,(now-began)/600);if(ref.current)ref.current.textContent=Math.round(start+(to-start)*(1-(1-t)**3));if(t<1)frame=requestAnimationFrame(step)}
    frame=requestAnimationFrame(step)
    return ()=>{cancelAnimationFrame(frame);if(ref.current)ref.current.textContent=to}
  },[to])
  return <span ref={ref}>{to}</span>
}
/** One row above the question: your score, a bar that fills toward your best, and how hard the questions are now. */
function Hud({score,gain,best,max,turn,level,moved}) {
  const goal=best||max,beaten=best>0&&score>best,at=Math.min(100,score/goal*100)
  return <div className={'soloHud'+(gain?' gained':'')+(beaten?' beaten':'')}>
    <b className="points" aria-label={score+' points'}><Tally to={score}/></b>
    <span className="soloMeter" role="img" style={{'--at':at+'%'}} aria-label={beaten?`New best. Your old best was ${best}`:best?`Your best is ${best}`:`Out of ${max}`}>
      <span className="track"><i/></span>
      {gain>0&&<em key={turn} className="gain">+{gain}</em>}
    </span>
    <span className="goal" aria-hidden="true"><Symbol name={best?'Trophy':'Target'} size={16} fill={beaten}/>{beaten?'New best':goal}</span>
    <Level key={level} level={level} moved={moved}/>
  </div>
}

/** The level you are on: one, two or three bars. */
function Level({level,moved}) {
  const at=order.indexOf(level)
  return <span className={'soloLevel'+(moved?' moved':'')} role="img" aria-label={'Difficulty: '+names[level]}><i className="bars" aria-hidden="true">{order.map((_,i)=><b key={i} className={i<=at?'on':''}/>)}</i>{names[level]}</span>
}

/** How the difficulty moved: a bar for each question, taller when it was harder, green when you got it. */
function Climb({rounds}) {
  const said=rounds.map((q,i)=>`${i+1}: ${names[q.difficulty]}, ${correct(q,0)?'right':'missed'}`).join('. ')
  const top=order[Math.max(...rounds.map(q=>order.indexOf(q.difficulty)))]
  return <div className="soloClimb" role="img" aria-label={`You reached ${names[top]}. `+said}><span className="bars">{rounds.map((q,i)=><i key={i} className={(correct(q,0)?'yes ':'')+q.difficulty} style={{animationDelay:.3+i*.07+'s'}}/>)}</span><small>Reached {names[top]}</small></div>
}

export function SoloReady({game,deadline,sound,profile}) {
  const {level,timed}=game.solo,best=soloBest(profile,game.topic,game.size,timed)
  return <>
    <Leave sound={sound}/>
    <main className="waiting soloReady" tabIndex="-1">
      <LiveBird mood="wink" move="wave" whole/>
      <h1>Solo</h1>
      <p>{best?<>Your best is <strong>{best}</strong>. Can you beat it?</>:'Two right in a row and it gets harder. A miss makes it easier.'}</p>
      <Countdown deadline={deadline}/>
      <div className="soloStart"><Level level={level}/><span className="soloLevel">{timed?<><Symbol name="Timer" size={16}/>Clock on</>:<><Symbol name="Infinity" size={16}/>No clock</>}</span></div>
    </main>
    <GameBar><p className="line">{topicLine(game.topic,game.size)}</p></GameBar>
  </>
}

export function SoloPlaying({game,pending,deadline,submit,profile}) {
  const {turn,size,question:q,results,phase,players,solo}=game
  const result=phase==='reveal'?results.at(-1):null
  const mine=result?result.picks[0]:game.choice!=null?{choice:game.choice}:pending
  const answered=mine!=null||game.answered,right=result&&correct(result,0)
  let streak=0
  if(result)for(const round of results.slice().reverse()){ if(!correct(round,0))break; streak++ }
  const shift=result?order.indexOf(solo.next)-order.indexOf(solo.level):0
  const [text,mood]=!result?[answered?'Answer locked in':'','']
    :right?[`+${result.points[0]} points${shift>0?'. Next one is harder':''}`,'win']
    :[(result.picks[0]?'Not quite':'Out of time')+(shift<0?'. Next one is easier':''),'loss']
  // Stepping up is a moment of its own.
  const [feeling,move]=shift>0?['proud','jump']:birdMood({phase,answered,right,timedOut:result&&!result.picks[0],streak,first:turn===0})
  const best=soloBest(profile,game.topic,size,solo.timed)
  return <>
    <Progress><Segments count={size} color={i=>results[i]?mark(results[i],0):i===turn?'on':''}/>{solo.timed&&<Timer deadline={deadline} active={phase==='play'} total={q.clock}/>}</Progress>
    <main className="battle" tabIndex="-1">
      <Hud score={players[0].score} gain={result?.points?.[0]??0} best={best} max={game.max} turn={turn} level={solo.level} moved={turn>0&&results[turn-1]?.difficulty!==solo.level}/>
      <div className="battleMiddle">
        <LiveBird mood={feeling} move={move} turn={turn}/>
        <QuestionStage key={turn} q={q} turn={turn} caption={`Question ${turn+1} of ${size}`} double={turn===size-1} enabled={!answered&&phase==='play'} mine={mine} result={result} submit={submit}/>
        <Foot text={text} mood={mood} streak={streak}/>
      </div>
    </main>
  </>
}

export function SoloResult({game,profile,soloWas=0}) {
  const {players,topic,size,results,closed}=game,score=players[0].score
  const right=results.filter(q=>correct(q,0)).length,share=right/size
  const match=profile.history.find(m=>m.id===game.id),beaten=score>soloWas&&score>0
  const [feeling,move]=share>=.7?['happy','dance']:share>=.4?['grin','clap']:['wry']
  return <><Leave action="leave" label="Done"/><main className="result duelEnd soloEnd" tabIndex="-1">
    <section className="outcome">
      <LiveBird mood={feeling} move={move} whole steps={birdFinale(share>=.7)}/><Footing scene={sceneFor(share>=.7||beaten&&soloWas>0?1:share>=.4?0:-1)}/>
      <h1 className={share>=.7?'won':''}>{right===size?'Perfect!':share>=.7?'Nicely done':share>=.4?'Good going':'Good try'}</h1>
      <p className="soloTotal"><b><Count to={score}/></b> points</p>
      <p className="soloBest" role="status">{beaten&&soloWas>0?<><Symbol name="Trophy" size={17}/>New best! You beat {soloWas}</>:beaten?<><Symbol name="Trophy" size={17}/>That’s your score to beat</>:soloWas>0?`Your best is ${soloWas}`:'Every right answer scores'}</p>
      <Climb rounds={results}/>
      <Earned {...{match,profile,topic}} me={0} rounds={results}/>
    </section>
    <div className="dock">
      <Reach end={<IconButton action="resultShare" glyph="Share2" size={22} label="Share score"/>}>
        <Action action={closed?'soloAgain':'again'} className="pill primary">Play again</Action>
      </Reach>
      <input id="invite" readOnly hidden aria-label="Share your score"/>
    </div>
    {beaten&&soloWas>0&&<Confetti/>}
  </main></>
}
