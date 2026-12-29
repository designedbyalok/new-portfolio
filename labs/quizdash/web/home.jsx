import React,{useEffect,useRef,useState} from 'react'
import {asset,groups,grouped,info,ranked,title,topics,tone,difficulties} from '../public/lobby.js'
import {level} from '../public/progress.js'
import {running} from '../public/daily.js'
import {Symbol,Action,IconButton,LevelRing,Bar,Cover,TopBar,topicURL} from './ui'

export const overall = profile => level(Object.values(profile.stats).reduce((n,s)=>n+s.xp,0))
const categoryURL = name => '/?category='+encodeURIComponent(name)

function HomeBar({profile,turns,requests}) {
  const lv=overall(profile),days=running(profile.daily)
  return <header className="topbar homebar">
    <Action action="drawer" className="me" aria-haspopup="dialog" aria-label={`Profile, ${profile.name||'Player'}, level ${lv.number}${days?`, ${days}-day streak`:''}${requests?`, ${requests} friend request${requests===1?'':'s'}`:''}`} data-badge={requests||undefined}>
      <LevelRing n={profile.avatar} progress={lv.progress}/>{days>0&&<span className="days" aria-hidden="true"><Symbol name="Flame" size={11} fill/>{days}</span>}
    </Action>
    <h1 className="wordmark">Quizdash</h1>
    <span className="end">
      <Action action="search" className="field" glyph="Search">Search {topics.length} topics<kbd>/</kbd></Action>
      <span className="pair">
        <IconButton action="view:challenges" glyph="Send" label={turns?`Challenges, ${turns} waiting for you`:'Challenges'} data-badge={turns||undefined}/>
        <IconButton action="join" glyph="Ticket" size={22} label="Join with a code"/>
      </span>
    </span>
  </header>
}

/** The rivals, and one big Play button. Always dark, like a match. */
function QuickMatch({difficulty}) {
  const now=difficulties.find(d=>d.id===difficulty)
  return <section className="quick" aria-labelledby="quick">
    <img className="rivals" alt="" src={asset('art/rivals.webp')} width="1200" height="400" fetchPriority="high"/>
    <div className="quickText"><h2 id="quick">Quick match</h2><p>7 questions on anything</p></div>
    <label className="pick glass"><Symbol name={now.icon} size={18}/><span>{now.title}</span>
      <select id="quickDifficulty" aria-label="Difficulty" value={difficulty} onChange={()=>{}}>{difficulties.map(d=><option key={d.id} value={d.id}>{d.title}</option>)}</select>
    </label>
    <div className="quickActions">
      <Action action="quick:random" glyph="Play" fill className="pill primary">Play</Action>
      <IconButton action="quick:private" glyph="UserRoundPlus" size={24} className="round glass big" label="Invite a friend to a quick match"/>
    </div>
  </section>
}

/** One quiz a day for everyone, and where you stand. */
function Today({quiz}) {
  return <section className="today" aria-label="Today">
    <Action action="daily" className="todayCard dailyCard"><i><Symbol name="CalendarDays" size={24}/></i><span className="grow"><strong>Daily Quiz</strong>
      <small>{quiz?`Done · ${quiz.score} points`:'One try a day'}</small></span></Action>
    <Action action="ranks:all" className="todayCard rankCard"><i><Symbol name="Trophy" size={24}/></i><span className="grow"><strong>Rankings</strong>
      <small>Friends to world</small></span></Action>
    <Action action="quick:party" className="todayCard partyCard"><i><Symbol name="Users" size={24}/></i><span className="grow"><strong>Party</strong>
      <small>2 to 8 friends, or 2 against 2</small></span></Action>
  </section>
}

function Categories({list}) {
  return <nav className="categories" aria-label="Categories">{list.map(g=>{
    const face=g.icon?'art/'+g.icon+'-small.webp':info[g.ids[0]].cover
    return <Action key={g.title} action={'category:'+g.title} href={categoryURL(g.title)} className="category" style={{'--tone':iconTone(g)}} aria-label={`${g.title}, ${g.ids.length} topics`}>
      <span className="disc"><img alt="" src={asset(face)} width="64" height="64"/></span>{g.title}
    </Action>
  })}</nav>
}
const iconTone = g => (info[g.tone]??info[g.ids[0]]).color

/** A row of covers that scrolls sideways. Mouse users get arrows when there is more to see. */
function Rail({label,children}) {
  const ref=useRef(null),[more,setMore]=useState([false,false])
  useEffect(()=>{
    const el=ref.current
    const measure=()=>setMore(old=>{
      const now=[el.scrollLeft>4,el.scrollLeft+el.clientWidth<el.scrollWidth-4]
      return old[0]===now[0]&&old[1]===now[1]?old:now
    })
    measure()
    const watch=new ResizeObserver(measure)
    watch.observe(el)
    el.addEventListener('scroll',measure,{passive:true})
    return ()=>{watch.disconnect();el.removeEventListener('scroll',measure)}
  },[])
  const move=way=>ref.current.scrollBy({left:way*ref.current.clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
  return <div className="railBox">
    <div className="rail" ref={ref}>{children}</div>
    {/* Scrolling and Tab already reach every cover, so these stay out of the tab order. */}
    {[-1,1].map((way,i)=><button key={way} type="button" tabIndex="-1" aria-hidden="true" title={(i?'More ':'Back in ')+label} className={'arrow '+(i?'next':'prev')} hidden={!more[i]} onClick={()=>move(way)}><Symbol name={i?'ChevronRight':'ChevronLeft'} size={24}/></button>)}
  </div>
}

function TopicLink({id,profile}) {
  const quiz=info[id],lv=level(profile.stats[id]?.xp).number
  return <Action action={'topic:'+id} href={topicURL(id)} className={'topic '+quiz.format} aria-label={quiz.title+(lv>1?', level '+lv:'')}>
    <span className="coverBox"><Cover id={id}/>{lv>1&&<span className="lv">Lv {lv}</span>}</span>
    {quiz.format==='tile'&&<span className="name">{quiz.title}</span>}
  </Action>
}

function ContinueCard({id,profile}) {
  const lv=level(profile.stats[id]?.xp)
  return <Action action={'topic:'+id} href={topicURL(id)} className="continue" style={tone(id)}>
    <Cover id={id}/>
    <span className="grow"><strong>{title(id)}</strong><Bar value={lv.progress}/><small>Level {lv.number} · {100-lv.progress} XP to go</small></span>
  </Action>
}

function Shelf({name,ids,profile,recent}) {
  const head=<><h2>{name}</h2><Symbol name="ChevronRight" size={20}/></>
  return <section className="shelf">
    {recent?<div className="shelfHead"><h2>{name}</h2></div>
      :<Action action={'category:'+name} href={categoryURL(name)} className="shelfHead" aria-label={name+', see all'}>{head}</Action>}
    <Rail label={name}>{ids.map(id=>recent?<ContinueCard key={id} id={id} profile={profile}/>:<TopicLink key={id} id={id} profile={profile}/>)}</Rail>
  </section>
}

export function Footer() {
  return <footer>
    <Action action="rules" className="link" glyph="CircleHelp" size={17}>How to play</Action>
    <a className="link" href="/privacy/">Privacy policy</a>
    <details><summary>Topic guides</summary>
      <p>Play 1v1 trivia with friends, meet a live opponent or practice with a bot. Quicker correct answers score more, and the last question counts double. Earn XP for every correct answer.</p>
      <div className="guides">{topics.map(k=><a key={k} href={topicURL(k)}>{title(k)+' quiz'}</a>)}</div>
    </details>
  </footer>
}

export function Home({profile,difficulty,turns,quiz,social}) {
  const list=grouped(topics)
  const recent=[...new Set(profile.history.map(h=>h.topic))].filter(k=>info[k]).slice(0,10)
  const saved=topics.filter(k=>profile.saved?.includes(k))
  return <div className="page home">
    <HomeBar profile={profile} turns={turns} requests={social?.asking.length}/>
    <main tabIndex="-1">
      <QuickMatch difficulty={difficulty}/>
      <Today quiz={quiz}/>
      <Categories list={list}/>
      {recent.length>0&&<Shelf name="Jump back in" ids={recent} profile={profile} recent/>}
      {saved.length>0&&<Shelf name="Saved" ids={saved} profile={profile}/>}
      {list.map(g=><Shelf key={g.title} name={g.title} ids={g.ids} profile={profile}/>)}
    </main>
    <Footer/>
  </div>
}

/** Covers in columns that fit the width, posters and tiles in their own blocks. */
function CoverGrid({ids,profile}) {
  return [true,false].map(tall=>{
    const list=ids.filter(id=>(info[id].format!=='tile')===tall)
    return list.length>0&&<div key={tall} className={'covers '+(tall?'tall':'square')}>{list.map(id=><TopicLink key={id} id={id} profile={profile}/>)}</div>
  })
}

export function Category({profile,name}) {
  const g=grouped(topics).find(g=>g.title===name)
  const ids=name==='Saved'?topics.filter(k=>profile.saved?.includes(k)):g?.ids??[]
  return <div className="page category-page" style={g&&{'--tone':iconTone(g)}}>
    <TopBar back="back"/>
    <main tabIndex="-1">
      <div className="pageHead"><div><h1>{name}</h1><p>{name==='Saved'?'Topics you saved':g?.subtitle??''}</p></div>
        {g?.icon&&<img className="floating" alt="" src={asset('art/'+g.icon+'.webp')} width="128" height="128"/>}</div>
      {ids.length?<CoverGrid ids={ids} profile={profile}/>:<Empty glyph="Bookmark" title={name==='Saved'?'No saved quizzes yet':'Nothing here yet'}>Open a topic and tap the bookmark to keep it here.</Empty>}
    </main>
  </div>
}

export function Search({profile,q=''}) {
  const ids=ranked(profile,'',q)
  return <div className="page search-page">
    <TopBar back="back">
      <label className="field live"><Symbol name="Search"/><input id="q" type="search" defaultValue={q} placeholder="Topics and categories" aria-label="Search topics" autoComplete="off" enterKeyHint="search"/></label>
    </TopBar>
    <main tabIndex="-1">
      <h1 className="hush" role="status">{q.trim()?(ids.length===1?'1 topic':ids.length+' topics'):'All topics'}</h1>
      {ids.length?<CoverGrid ids={ids} profile={profile}/>:<Empty glyph="Search" title="No quizzes found">Try another title or category.</Empty>}
    </main>
  </div>
}

export function Empty({glyph,title,children,action}) {
  return <div className="empty"><Symbol name={glyph} size={36}/><h2>{title}</h2><p>{children}</p>{action}</div>
}
export {groups}
