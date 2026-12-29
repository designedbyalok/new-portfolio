import React,{useEffect,useRef,useState} from 'react'
import {asset,info,title,topics,tone,fur} from '../public/lobby.js'
import {correct,solution} from '../public/answers.js'
import {level} from '../public/progress.js'
import {tenths,times} from '../public/daily.js'
import {reactions} from '../public/reactions.js'
import {tiers} from '../public/awards.js'
import {Symbol,Action,IconButton,Avatar,Title,Bar,Cover,Clue,Reach,Drawing,painted,topicLine} from './ui'
import {shape} from './shapes'
import {NewItems} from './dress'
import {GoalsDone,ShieldNote} from './gift'
import {QuestionInput} from './inputs'
import {Badge} from './profile'
import {MetRow} from './friends'
import {LiveBird,birdMood,birdEnding,loadBird} from './live-bird.jsx'
import {PartyLobby,PartyReady,PartyPlaying,PartyResult} from './party'

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const rival = p => p.name+(p.bot?' (bot)':'')

/** Runs fn with the time left on every frame while active. */
function useClock(deadline,active,fn) {
  const latest=useRef(fn)
  latest.current=fn
  useEffect(()=>{
    let frame
    const step=()=>{latest.current(Math.max(0,deadline-performance.now()));if(active)frame=requestAnimationFrame(step)}
    step()
    return ()=>cancelAnimationFrame(frame)
  },[deadline,active])
}

/** Ten-second clock: a ring that empties, with the seconds left. */
export function Timer({deadline,active}) {
  const ref=useRef(null)
  useClock(deadline,active,ms=>{
    const el=ref.current,left=active?ms:0,seconds=String(Math.ceil(left/1000))
    el.style.setProperty('--left',left/100+'%')
    el.classList.toggle('short',active&&left<=3000)
    if(el.textContent!==seconds)el.textContent=seconds
  })
  return <span className={'timer'+(active?'':' idle')} ref={ref} role="timer" aria-label="Seconds left"/>
}

export function Countdown({deadline}) {
  const [n,setN]=useState(3)
  useClock(deadline,true,ms=>setN(ms>400?Math.min(3,Math.ceil(ms/1000)):0))
  return <strong className="count" role="status"><span key={n}>{n||'Go'}</span></strong>
}

/** Green when you scored, red when only they did. Older apps score one point to whoever was first. */
export const mark=({points,winner},me)=>(points?points[me]>0:winner===me)?'win':winner===-1?'none':'loss'

export function Segments({count,color}) {
  return <span className="segments" aria-hidden="true">{Array.from({length:count},(_,i)=><i key={i} className={color(i)}/>)}</span>
}

/** Leave and sound, at the bottom of every screen around a match. */
export function GameBar({children,sound}) {
  return <Reach back="exit" glyph="X" label="Leave" end={<IconButton action="sound" glyph={sound?'Volume2':'VolumeX'} label={sound?'Mute sounds':'Turn on sounds'}/>}>{children}</Reach>
}
/** Above a question: how far you are, and the clock. */
export const Progress=({children})=><header className="topbar">{children}</header>
/** Under the answers: leave, how you did, and reactions. */
export function Foot({text,mood,streak,open,tray,profile}) {
  return <div className="foot">
    <IconButton action="exit" glyph="X" size={24} label="Leave"/>
    <Feedback text={text} mood={mood} streak={streak}/>
    {open&&<IconButton action="tray" glyph={tray?'ChevronDown':'Smile'} size={24} aria-expanded={!!tray} label="Reactions"/>}
    {tray&&<Reactions on={profile.reactions}/>}
  </div>
}

/** A reaction beside the player who sent it. */
export function Flash({flash}) {
  const {text,face}=flash?reactions[flash.reaction]:{}
  return <span className="flash" role="status">{flash&&<span key={flash.key} className={text?'':'big'}>{text??<img src={asset(`art/react-${flash.reaction}.webp`)} alt={face}/>}</span>}</span>
}

/** Ready-made messages for the other player, and a way to stop seeing theirs. */
export function Reactions({on}) {
  return <div className="reactions glass" role="group" aria-label="Send a reaction">
    {Object.entries(reactions).map(([id,{text,face}])=><Action key={id} action={'react:'+id} className={'react'+(text?'':' big')} aria-label={text??face}>{text??<img alt="" src={asset(`art/react-${id}.webp`)} width="44" height="44"/>}</Action>)}
    <Action action="muteReactions" className="react mute" glyph={on?'VolumeX':'Volume2'} size={16}>{on?'Mute theirs':'Show theirs'}</Action>
  </div>
}

function PlayerChip({p,name,detail,end,flash}) {
  return <div className={'chip'+(end?' end':'')}>
    <span className="who"><Avatar n={p.avatar}/>{detail==='Locked in'&&<i className="locked"><Symbol name="Check" size={12}/></i>}</span>
    <span className="grow"><strong>{name}</strong><small>{detail}</small></span>
    <b key={p.score} className="points" aria-label={p.score+' points'}>{p.score}</b>
    <Flash flash={flash}/>
  </div>
}

/** One question from prompt to answers. Live matches and challenges both use it. */
export function QuestionStage({q,caption,turn,double,enabled,mine,result,theirs,faces,crowd,submit}) {
  const quiz=info[q.topic],kind=q.kind??'choice'
  const heading=useRef(null)
  // The last question's buttons are gone, so keyboard and screen reader users start from the new prompt.
  useEffect(()=>{ if(document.activeElement===document.body)heading.current?.focus({preventScroll:true}) },[])
  const hint={truefalse:['Swipe it',''],estimate:['Get close',''],order:['Tap in order','']}[kind]
  return <div className={'questionStage '+kind+(q.image?' visual':'')}>
    <p className="caption"><span>{title(q.topic)} · {caption}</span>{hint&&<em>{hint[0]}</em>}{double&&<em className="double"><Symbol name="Zap" size={14} fill/>Double points</em>}</p>
    {kind!=='truefalse'&&<h1 ref={heading} tabIndex="-1">{q.prompt}</h1>}
    {q.image?<div className="room"><Clue image={q.image} alt={q.alt}/></div>
      :kind==='choice'&&quiz?<div className="room" aria-hidden="true"><span className="badge"><Cover id={q.topic}/></span></div>:null}
    <QuestionInput key={turn} {...{q,enabled,mine,result,theirs,faces,crowd,submit,heading}}/>
  </div>
}

function feedback(game,answered) {
  const {phase,results,me}=game
  if(phase!=='reveal')return [answered?'Answer locked in':'','',0]
  const q=results.at(-1),right=correct(q,me)
  let streak=0
  for(const round of results.slice().reverse()){ if(!correct(round,me))break; streak++ }
  if(q.points) {
    const them=q.points[1-me]
    if(right)return [`+${q.points[me]} ${q.points[me]===them||q.winner===me&&!them?'points':q.winner===me?'and faster':'but they were faster'}`,q.winner===1-me?'near':'win',streak]
  } else if(q.winner===me)return ['You won the point','win',streak]
  if(right)return [q.kind==='estimate'?'Close, but they were closer':'Correct, but they were faster','near',streak]
  if(!q.picks[me])return ['Out of time','loss',0]
  return ['Not quite','loss',0]
}

function Playing({game,pending,deadline,submit,tray,flashes={},profile}) {
  const {turn,size,me,question:q,results,phase,players}=game,them=1-me
  const result=phase==='reveal'?results.at(-1):null
  const mine=result?result.picks[me]:game.choice!=null?{choice:game.choice}:pending
  const answered=mine!=null||game.answered
  const detail=i=>players[i].away?'Reconnecting':result?(result.picks[i]?(result.picks[i].time/1000).toFixed(1)+' s':'Out of time'):game.locked[i]?'Locked in':'Thinking'
  const [text,mood,streak]=feedback(game,answered),max=game.max??size
  const [feeling,move]=birdMood({phase,answered,right:result&&correct(result,me),timedOut:result&&!result.picks[me],streak,first:turn===0})
  return <>
    <Progress><Segments count={size} color={i=>results[i]?mark(results[i],me):i===turn?'on':''}/><Timer deadline={deadline} active={phase==='play'}/></Progress>
    <main className="battle" tabIndex="-1">
      <div className="scoreboard"><PlayerChip p={players[me]} name="You" detail={detail(me)} flash={flashes.me}/><PlayerChip p={players[them]} name={rival(players[them])} detail={detail(them)} flash={flashes.them} end/></div>
      <div className="battleMiddle">
        <LiveBird mood={feeling} move={move} turn={turn}/>
        <QuestionStage key={turn} q={q} turn={turn} caption={`Question ${turn+1} of ${size}`} double={max>size&&turn===size-1} enabled={!answered&&phase==='play'} mine={mine} result={result} theirs={result?.picks[them]} faces={[players[me].avatar,players[them].avatar]} submit={submit}/>
        <Foot {...{text,mood,streak,tray,profile}} open={answered||result}/>
      </div>
    </main>
  </>
}
export function Feedback({text,mood,streak=0}) {
  return <p className={'feedback '+mood} role="status">{text&&<span key={text}>{mood&&<Symbol name={mood==='loss'?'X':'Check'} size={18}/>}{text}</span>}{streak>=2&&<em><Symbol name="Flame" size={17} fill/>{streak} in a row</em>}</p>
}

/** A private room, until your friend is in it. Looking for a stranger is Meet, in home.jsx. */
function Waiting({game,local,inviteURL,sound}) {
  const me=game.players[game.me]
  return <>
    <main className="waiting" tabIndex="-1">
      <div className="waitArt"><span className="pulsing"><Avatar n={me.avatar}/></span></div>
      <h1>Invite a friend</h1>
      <p>{topicLine(game.topic,game.size)}</p>
      <div className="code glass"><small>Room code</small><strong aria-label={game.code.split('').join(' ')}>{game.code}</strong></div>
      <div className="stack">
        <Action action="share" glyph="Share2" className="pill primary">Share invite</Action>
        <Action action="copy" glyph="Copy" className="pill glass">Copy link</Action>
        <input readOnly id="invite" hidden value={inviteURL} aria-label="Invite link"/>
        <small>The match starts when your friend joins.{local?' On a local server, use the same Wi-Fi.':''}</small>
      </div>
    </main>
    <GameBar sound={sound}/>
  </>
}

/** The screen cut in two: your rival on one side, you on the other, the countdown on the seam. */
function Versus({game,deadline,sound}) {
  useEffect(()=>{ loadBird().catch(()=>{}) },[])
  const {players,me}=game,them=1-me
  const side=(i,name,cls)=><div className={'contender '+cls}><Avatar n={players[i].avatar}/><strong>{name}</strong><Title n={players[i].avatar}/></div>
  return <>
    <main className="versus" tabIndex="-1">
      <h1 className="hush">You against {rival(players[them])}</h1>
      {side(them,rival(players[them]),'them')}
      <Countdown deadline={deadline}/>
      {side(me,'You','me')}
    </main>
    <GameBar sound={sound}><p className="line">{topicLine(game.topic,game.size)}</p></GameBar>
  </>
}
export const VersusBackdrop=()=><div className="split"><i/></div>

export function Confetti() {
  const [pieces]=useState(()=>still()?[]:Array.from({length:60},(_,i)=>({left:Math.random()*100+'%',background:['#b06bff','#ff9b2f','#ffd32e','#2bc5b4','#ff5e99','#5ed675'][i%6],width:6+Math.random()*6,animationDelay:Math.random()*.5+'s',animationDuration:1.9+Math.random()*1.5+'s','--spin':(Math.random()*1400-700)+'deg','--drift':(Math.random()*160-80)+'px'})))
  return pieces.length>0&&<div className="confetti e2e-bleed" aria-hidden="true">{pieces.map((style,i)=><i key={i} style={style}/>)}</div>
}

/** Counts up to n once, or shows it at once with Reduce Motion. */
function Count({to}) {
  const ref=useRef(null)
  useEffect(()=>{
    if(still()||!to)return
    let frame
    const start=performance.now()+250
    const step=now=>{const t=Math.min(1,Math.max(0,(now-start)/650));if(ref.current)ref.current.textContent=Math.round(to*(1-(1-t)**3));if(t<1)frame=requestAnimationFrame(step)}
    frame=requestAnimationFrame(step)
    return ()=>{cancelAnimationFrame(frame);if(ref.current)ref.current.textContent=to}
  },[to])
  return <span ref={ref}>{to}</span>
}

export function Recap({rounds,me,name='Your answers'}) {
  return <section className="recap"><h2>{name}</h2><ol>{rounds.map((q,i)=>{
    const right=correct(q,me)
    return <li key={i}><span className={right?'win':'loss'} role="img" aria-label={right?'Correct':'Missed'}><Symbol name={right?'Check':'X'} size={14}/></span><span className="grow"><span>{q.prompt}</span><strong>{solution(q)}</strong></span>{q.image&&<Clue image={q.image} alt={q.alt} className="clue thumb" loading="lazy"/>}</li>
  })}</ol></section>
}

/** The run of days, and what it does to XP. */
export function DailyRun({days,played=true}) {
  const now=tenths(days),next=tenths(days+1)
  const text=!played?`Play today for ${next/10}× XP`:[now>10&&times(days)+'× XP',next>now&&`${next/10}× tomorrow`].filter(Boolean).join(' · ')
  return <p className="dailyRun"><Symbol name="Flame" size={18} fill/><strong>{days===1?'Day 1':days+' days in a row'}</strong><span>{text}</span></p>
}

/** What a match gave you, in one card: XP and level on top, a dot for each question below. It opens your answers. */
export function Earned({match,profile,topic,rounds,me}) {
  if(!match)return <Recap rounds={rounds} me={me}/>
  const known=info[topic],lv=level(profile.stats[topic]?.xp),up=match.upgrades.includes(topic),others=match.upgrades.filter(k=>k!==topic)
  return <>
    <Action action={'review:'+profile.history.indexOf(match)} className="spoils" aria-haspopup="dialog" aria-label={`You earned ${match.xp} XP and got ${match.correct} of ${rounds.length} right. See your answers`}>
      <span className="gain">{known?<Cover id={topic}/>:<Drawing className="cover drawn" style={painted('Mixed')} html={shape('Mixed')}/>}
        <span className="grow"><b>{known?up?'Level '+lv.number+'!':'Level '+lv.number:'Mixed topics'}</b>{known?<Bar value={lv.progress}/>:others.length>0&&<small>{others.map(k=>`${title(k)} is now level ${level(profile.stats[k].xp).number}`).join(', ')}</small>}</span>
        <strong>+<Count to={match.xp}/> XP</strong></span>
      <span className="tallyRow"><Pips marks={rounds.map(q=>correct(q,me))}/><em>{match.correct} of {rounds.length}</em><Symbol name="ChevronRight" size={18}/></span>
    </Action>
    {match.days>1&&<DailyRun days={match.days}/>}
    <ShieldNote news={match.shield}/>
    <GoalsDone profile={profile} goals={match.goals}/>
    <NewItems items={match.items}/>
    {match.awards.length>0&&<div className="shelf">{match.awards.map(key=>{const [id,n]=key.split('.');return <Badge key={key} id={id} tier={tiers.find(t=>t.xp===+n)}/>})}</div>}
  </>
}

/** Both players and the score between them. The lower one steps back. */
export function Scoreline({mine,them,name=them.name,flashes={}}) {
  const side=(p,label,cls,other)=><div className={'end '+cls+(p.score<other.score?' less':'')}><span><Avatar n={p.avatar}/><Flash flash={flashes[cls]}/></span><strong>{label}</strong></div>
  return <div className="scoreline">{side(mine,'You','me',them)}<b role="img" aria-label={`${mine.score} to ${them.score}`}><span className={mine.score<them.score?'less':''}><Count to={mine.score}/></span><i>–</i><span className={mine.score>them.score?'less':''}><Count to={them.score}/></span></b>{side(them,name,'them',mine)}</div>
}
/** One dot for each question. */
export const Pips=({marks})=><span className="pips">{marks.map((right,i)=><i key={i} className={right?'yes':''} style={{animationDelay:.5+i*.07+'s'}}><Symbol name={right?'Check':'X'} size={13}/></i>)}</span>

function Result({game,profile,met,social,flashes={}}) {
  const {players,me,topic,size,closed,results}=game,them=players[1-me],mine=players[me],diff=mine.score-them.score
  const match=profile.history.find(m=>m.id===game.id)
  const close=(game.max??size)>size?10:1,[feeling,move]=birdEnding(diff)
  return <main className="result duelEnd" tabIndex="-1">
    <section className="outcome">
      <LiveBird mood={feeling} move={move} whole/>
      <h1 className={diff>0?'won':''}>{diff>0?'You win!':diff===0?'It’s a draw':diff>=-close?'So close!':'You lost'}</h1>
      <Scoreline mine={mine} them={them} name={rival(them)} flashes={flashes}/>
      {met?.id===game.id&&<MetRow met={met} social={social}/>}
      <Earned {...{match,profile,topic,me}} rounds={results}/>
      {!closed&&<Reactions on={profile.reactions}/>}
    </section>
    <div className="dock">
      {closed?<small role="status">Your opponent left</small>:mine.again?<small role="status">Waiting for {them.name}…</small>:them.again&&<small role="status">{them.name} wants a rematch!</small>}
      <Reach back="leave" glyph="X" label="Done" end={<IconButton action="resultShare" glyph="Share2" size={22} label="Share score"/>}>
        {closed?<Action action="another" className="pill primary">New opponent</Action>
        :mine.again?<Action action="cancelAgain" className="pill primary">Cancel</Action>
        :<Action action="again" className="pill primary">{them.again?'Accept rematch':them.bot?'Play again':'Rematch'}</Action>}
      </Reach>
      <input id="invite" readOnly hidden aria-label="Share your score"/>
    </div>
    {diff>0&&<Confetti/>}
  </main>
}

export function Match(props) {
  const {game,profile}=props,sound=profile.sound
  if(!game)return <div className="arena"><main className="waiting" tabIndex="-1"><span className="spinner"/><h1>Connecting…</h1></main><GameBar sound={sound}/></div>
  if(game.mode==='party') {
    const View={waiting:PartyLobby,ready:PartyReady,end:PartyResult}[game.phase]??PartyPlaying
    return <div className={'arena party '+game.phase}><View {...props} flashes={props.flashes??{}} sound={sound}/></div>
  }
  return <div className={'arena '+game.phase}>
    {game.phase==='waiting'?<Waiting {...props} sound={sound}/>:game.phase==='ready'?<Versus {...props} sound={sound}/>:game.phase==='end'?<Result {...props} sound={sound}/>:<Playing {...props}/>}
  </div>
}
export {topics}
