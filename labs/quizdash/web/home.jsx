import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import {grouped,info,title,topics,titled} from '../public/lobby.js'
import {level} from '../public/progress.js'
import {status,doneToday,dayKey,MAX_SHIELDS,SHIELD_EVERY} from '../public/daily.js'
import {Symbol,Action,Avatar,Bar,Cover,Drawing,topicURL,familyOf,painted,Reach,Close,Hills,IconButton} from './ui'
import {topicArt,drawn,shape,vista} from './shapes'
import {findTopics} from '../public/search.js'
import {standing} from './bird-art.js'
import {shelves,arrange} from './shelves'
import {LiveBird} from './live-bird.jsx'
import {Goals} from './gift'
import {blankLearn,onHome} from '../public/learn.js'
import {findStep} from './lesson.js'
import {pathBack,pathFamily} from './learn'
import {Pals} from './friends'

export const overall = profile => level(Object.values(profile.stats).reduce((n,s)=>n+s.xp,0))
const categoryURL = name => '/?category='+encodeURIComponent(name)
const groups = grouped(topics)
// The order on the Topics page, so neighbours never share a colour. A new category goes to the end.
const order = ['World','Movies','Sports','Music','India','Science','TV shows','Gaming','Food','Tech','Arts','Politics','Comedy','Business','Lifestyle','Logos']
export const families = [...order.filter(n=>groups.some(g=>g.title===n)),...groups.map(g=>g.title).filter(n=>!order.includes(n))]
const xpOf = (profile,id) => profile.stats[id]?.xp??0

// ---------- Home ----------

// Good first games, one a day until you have played them all.
const starters = ['flags','space','harry-potter','football','capitals','music','indian-food','movies','history','gaming','cars','nature'].filter(id=>info[id])
/** What home suggests, best first: never more than five, each with one thing to press. */
export function picks({profile,quiz,turns,today,likes=[],learn}) {
  const recent=[...new Set(profile.history.map(m=>m.topic))].filter(id=>info[id]).slice(0,2)
  const liked=likes.flatMap(n=>groups.find(g=>g.title===n)?.ids.slice(0,3)??[]).filter((id,i,all)=>all.indexOf(id)===i)
  const fresh=(liked.length?liked:starters).filter(id=>!xpOf(profile,id)&&!recent.includes(id)),day=today?Date.parse(today)/86400000:0
  const next=fresh[day%fresh.length]
  const topic=(id,why)=>({key:id,why,name:title(id),press:'Play',action:'play:'+id,family:familyOf(id),art:topicArt(id,familyOf(id))})
  const own=(key,family,why,name,press,action)=>({key,why,name,press,action,family,art:vista(family)})
  const study=learn?.index&&learning(learn.index,{...blankLearn(),...profile.learn})
  const list=[
    profile.ready>0&&own('gift','Gift','You finished today’s goals','Your gift','Open','gift'),
    !quiz&&own('daily','Daily','Same questions for everyone','Daily Quiz','Play','daily'),
    turns>0&&own('turn','Challenges',turns===1?'A friend is waiting':turns+' friends are waiting','Your turn',turns===1?'See challenge':'See challenges','view:challenges'),
    study,
    ...recent.map(id=>topic(id,'Carry on')),
    next&&topic(next,'Something new'),
    own('mixed','Mixed','A bit of everything','Quick match','Play','quick:random')
  ].filter(Boolean)
  // Learn takes the place of the suggestions Home can best do without.
  if(study) for(const id of [recent[1],next,recent[0]]) if(list.length>5&&id) list.splice(list.findIndex(p=>p.key===id),1)
  return list
}
/** Learn's suggestion, for someone who has begun a path. */
function learning(index,progress) {
  const on=onHome(index,progress,dayKey())
  if(!on)return null
  const look={key:'learn',family:pathFamily(on.path),art:pathBack(on.path)}
  if(on.due)return {...look,why:'From what you learned',name:on.due+(on.due===1?' idea':' ideas')+' to review',press:'Review',action:'recall'}
  const step=on.next!=='check'&&findStep(index,on.next)?.step
  return {...look,why:'Carry on learning',name:step?step.title:'Unit check',press:'Carry on',action:step?'lesson:'+on.next:'check:'+on.unit}
}
export const picked = s => { const list=picks(s); return list.find(p=>p.key===s.pick)??list[0] }

export function Week({profile,social}) {
  const [tip,setTip]=useState(false)
  const {days,shields,saved}=status(profile.daily),done=doneToday(profile.daily)
  const now=new Date(),today=(now.getDay()+6)%7,last=done?today:today-1
  const on=i=>dayKey(new Date(now.getFullYear(),now.getMonth(),now.getDate()-today+i))
  // Days a shield is holding right now, before today's game.
  const held=done?0:days-(days?profile.daily.count:0)
  return <div className="weekCard" role="region" aria-label="Today">
    <Goals profile={profile}/>
    <section className="runHead"><b>{days?days+(days===1?' day':' days')+' in a row':'Start a streak'}</b>
      <button type="button" className="shields" data-do="tap" aria-expanded={tip} aria-label={`${shields} of ${MAX_SHIELDS} shields. What are they?`} onClick={()=>setTip(!tip)}>{Array.from({length:MAX_SHIELDS},(_,i)=><Symbol key={i} name="Shield" size={20} fill={i<shields}/>)}</button></section>
    <div aria-hidden="true">{['M','T','W','T','F','S','S'].map((d,i)=>{const run=i<=last&&i>last-days,safe=run&&saved.includes(on(i));return <span key={i} className={safe?'covered':run?'done':''}><Symbol name={safe?'Shield':'Flame'} size={20} fill/><small>{d}</small></span>})}</div>
    <p>{tip?`A shield covers a day you miss. Every ${SHIELD_EVERY} days in a row earns one, up to ${MAX_SHIELDS}.`:done?`Play tomorrow to make it ${days+1}.`:held?`${held>1?'Shields':'A shield'} covered ${held>1?`the last ${held} days`:'yesterday'}. Play today to make it ${days+1}.`:days?`Play today to make it ${days+1}.`:'Finish a game today to begin.'}</p>
    <Pals social={social}/>
  </div>
}

const greetings=[['happy','clap'],['wink','wave'],['laugh'],['happy','dance'],['wow','jump']]
/** One suggestion at a time, with your bird standing in it. Swipe for the next. */
export function Home(s) {
  const {profile,turns,social}=s,list=picks(s),at=Math.max(0,list.findIndex(p=>p.key===s.pick)),now=list[at]
  const [week,setWeek]=useState(false),[act,setAct]=useState({n:0,mood:'happy',move:'wave'})
  const box=useRef(null),before=useRef(now),back=useRef(null),words=useRef(null),hellos=useRef(0)
  const {days}=status(profile.daily),shielded=days>0&&!doneToday(profile.daily)&&days>profile.daily.count,lv=overall(profile),news=(social?.asking.length??0)+turns
  const feel=(mood,move)=>setAct(a=>({n:a.n+1,mood,move}))
  useEffect(()=>{
    if(act.mood==='cool')return
    const timer=setTimeout(()=>setAct(a=>({n:a.n+1,mood:'cool'})),2600)
    return ()=>clearTimeout(timer)
  },[act.n])
  // The picture and words change around the bird, which hops. Only when you asked for it, not when suggestions load.
  useLayoutEffect(()=>{
    const old=before.current,way=s.way
    before.current=now
    if(old.key===now.key||!way||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const gone=back.current.cloneNode()
    gone.innerHTML=old.art
    back.current.before(gone)
    gone.animate({opacity:[1,0],scale:[1,.8]},{duration:260,easing:'ease-in',fill:'forwards'}).onfinish=()=>gone.remove()
    back.current.animate({opacity:[0,1],scale:[.7,1],rotate:[way*14+'deg','0deg']},{duration:620,easing:'cubic-bezier(.2,1.3,.4,1)'})
    words.current.animate({opacity:[0,1],translate:[way*46+'px 0','0 0']},{duration:380,easing:'cubic-bezier(.2,.8,.2,1)'})
    feel('happy','jump')
  },[now.key])
  const swipe=useRef(null)
  const swiped=e=>{
    const from=swipe.current,d=from==null?0:e.clientX-from
    swipe.current=null
    if(Math.abs(d)<46)return
    box.current.dataset.swiped=''
    setTimeout(()=>delete box.current?.dataset.swiped)
    box.current.querySelectorAll('.dots button')[(at+(d<0?1:-1)+list.length)%list.length].click()
  }
  return <main className="start" tabIndex="-1" ref={box} onPointerDown={e=>{swipe.current=e.clientX}} onPointerUp={swiped} onPointerCancel={()=>{swipe.current=null}}
    onClickCapture={e=>{ if('swiped' in box.current.dataset&&!e.target.closest('.dots'))e.stopPropagation(),e.preventDefault(); else if(week&&(!e.target.closest('.weekCard,.flameKey')||e.target.closest('[data-do=gift]')))setWeek(false) }}>
    <header className="startBar">
      <Action action="view:profile" className="key faceKey" data-badge={news||undefined} aria-label={`Profile, ${profile.name||'Player'}, level ${lv.number}${news?`, ${news} waiting for you`:''}`}><Avatar n={profile.avatar}/></Action>
      <Action action="tap" className={'key flameKey'+(shielded?' shielded':'')} data-badge={profile.ready||undefined} aria-expanded={week} aria-label={(days?days+'-day streak'+(shielded?', held by a shield':''):'No streak yet')+'. Today’s goals'+(profile.ready?'. A gift is waiting':'')} onClick={()=>{setWeek(!week);feel(week?'cool':'happy')}}><Symbol name={shielded?'Shield':'Flame'} size={24} fill/>{days}</Action>
    </header>
    {week&&<Week profile={profile} social={social}/>}
    <div className="vista" ref={back} aria-hidden="true" dangerouslySetInnerHTML={{__html:now.art}}/><Hills/>
    <button type="button" className="nest" data-do="tap" aria-label="Say hi to your bird" onClick={()=>feel(...greetings[hellos.current++%greetings.length])}><LiveBird mood={act.mood} move={act.move} turn={act.n} whole="tall"/></button>
    <div className="ground">
      <div ref={words}><p>{now.why}</p><h1 className={now.name.length>20?'two':now.name.length>15?'long':undefined}>{now.name}</h1></div>
      <Action action={now.action} className="go">{now.press}</Action>
      <div className="dots" role="group" aria-label="Suggestions">{list.map((p,i)=><button type="button" key={p.key} data-do={'pick:'+p.key} aria-label={p.name} aria-current={i===at||undefined}/>)}</div>
    </div>
  </main>
}

// ---------- Topics ----------

function TopicRow({id,profile}) {
  const lv=level(xpOf(profile,id)),played=xpOf(profile,id)>0
  return <Action action={'topic:'+id} href={topicURL(id)} className="topicRow" style={painted(familyOf(id))} data-hero={'topic:'+id}>
    <Cover id={id}/><span className="about"><b>{title(id)}</b>{played&&<Bar value={lv.progress}/>}</span>{played&&<span className="lvl">Level {lv.number}</span>}
  </Action>
}
function Film({id,profile}) {
  const xp=xpOf(profile,id)
  return <Action action={'topic:'+id} href={topicURL(id)} className="film" style={painted(familyOf(id))} data-hero={'topic:'+id}>
    <Cover id={id}/><b>{title(id)}</b>{xp>0&&<small>Level {level(xp).number}</small>}
  </Action>
}
/** Posters side by side when most topics have one, rows otherwise. */
function TopicList({ids,profile}) {
  const films=ids.filter(id=>info[id].format==='poster').length>ids.length/2
  return <div className={films?'films':'topicRows'}>{ids.map(id=>films?<Film key={id} id={id} profile={profile}/>:<TopicRow key={id} id={id} profile={profile}/>)}</div>
}

/** A topic about many titles, on its category's colour like the tiles on Topics. */
function Collection({id,profile}) {
  const xp=xpOf(profile,id),family=familyOf(id)
  return <Action action={'topic:'+id} href={topicURL(id)} className="catTile" style={painted(family)} data-hero={'topic:'+id}><b>{title(id)}</b><Drawing html={topicArt(id,family)}/>{xp>0&&<small>Level {level(xp).number}</small>}</Action>
}
/** Pictures with the name underneath, in two rows that scroll sideways. */
const Squares=({ids,profile})=><div className={'squares'+(ids.length<5?' one':'')}>{ids.map(id=><Film key={id} id={id} profile={profile}/>)}</div>
/** One shelf of a long category. Every drawn topic is the same card, title inside, so shelves line up; only real posters keep their own shape. */
function Shelf({head,look,ids,profile}) {
  const posters=look==='list'&&ids.some(id=>info[id].format==='poster')
  return <section>{head&&<h2>{head}</h2>}{posters?<TopicList ids={ids} profile={profile}/>
    :<div className="overviews">{ids.map(id=><Collection key={id} id={id} profile={profile}/>)}</div>}</section>
}
/** Every shelf with topics on it. What you play most comes first. */
const shelved=(name,ids,profile)=>arrange(name,ids).map(s=>({...s,ids:mostPlayed(s.ids,profile)}))
export const Tile=({name,note})=><Action action={'category:'+name} href={categoryURL(name)} className="catTile" style={painted(name)} data-hero={'category:'+name} aria-label={titled(name)+', '+note+(note===1?' topic':' topics')}><b>{titled(name)}</b><Drawing html={shape(name)}/></Action>
const SearchRows=({ids,profile})=><div className="topicRows">{ids.map(id=><TopicRow key={id} id={id} profile={profile}/>)}</div>
/** One topic from each of eight categories, the ones you like first. They change every day. */
export function ideas({today,likes=[],seen=[]}) {
  const day=today?Math.floor(Date.parse(today)/86400000):0,turn=day%families.length
  const names=[...families.filter(n=>likes.includes(n)),...[...families.slice(turn),...families.slice(0,turn)].filter(n=>!likes.includes(n))]
  return names.slice(0,8).flatMap(n=>{ const left=groups.find(g=>g.title===n).ids.filter(id=>!seen.includes(id)); return left.length?[left[day*7%left.length]]:[] })
}
/** What the page holds once you go into the field: what you looked for last and a few to try, then what you type finds. */
function Search({q,profile,recent=[],likes,today}) {
  const words=q.trim()
  if(!words)return <>
    {recent.length>0&&<section><div className="shelfHead"><h2>Recent</h2><Action action="clearRecent" className="link" aria-label="Clear recent searches">Clear</Action></div><SearchRows ids={recent} profile={profile}/></section>}
    <section><div className="shelfHead"><h2>Try These</h2></div><SearchRows ids={ideas({today,likes,seen:recent})} profile={profile}/></section>
  </>
  const hits=findTopics(words),name=words.length>2&&families.find(n=>titled(n).toLowerCase().startsWith(words.toLowerCase()))
  return <>
    <p className="hush" role="status">{hits.length===1?'1 topic':hits.length+' topics'}</p>
    {name&&<Action action={'category:'+name} href={categoryURL(name)} className="catTile groupHit" style={painted(name)}><b>{titled(name)}</b><small>See the category</small><Drawing html={shape(name)}/></Action>}
    {hits.length?<SearchRows ids={hits.slice(0,40)} profile={profile}/>:!name&&<div className="noHits"><Drawing html={standing(profile.avatar)}/><h2>Nothing called “{words}”</h2><p>Try a shorter word, or a show, sport or country.</p></div>}
  </>
}
export function Topics({profile,q='',searching,recent,likes,today}) {
  const saved=topics.filter(id=>profile.saved?.includes(id)),on=searching||!!q.trim()
  return <main className={'plain'+(on?' searching':'')} tabIndex="-1">
    <h1 className="tabTitle">{on?'Search':'Topics'}</h1>
    <div className="findRow"><label className="find"><Symbol name="Search"/><input id="q" type="search" defaultValue={q} placeholder={`Search ${topics.length} topics`} aria-label="Search topics" autoComplete="off" autoCorrect="off" autoCapitalize="none" enterKeyHint="search"/></label>{on&&<IconButton action="endSearch" glyph="X" size={22} label="Close search"/>}</div>
    {on?<Search {...{q,profile,recent,likes,today}}/>
      :<div className="catTiles">{families.map(n=><Tile key={n} name={n} note={groups.find(g=>g.title===n).ids.length}/>)}{saved.length>0&&<Tile name="Saved" note={saved.length}/>}</div>}
  </main>
}

const mostPlayed=(ids,profile)=>ids.toSorted((a,b)=>xpOf(profile,b)-xpOf(profile,a))
/** What you have played, then the rest. For Saved and the short categories. */
function sections(name,profile) {
  if(name==='Saved'){ const saved=topics.filter(id=>profile.saved?.includes(id)); return saved.length?[['',saved]]:[] }
  const ids=groups.find(g=>g.title===name)?.ids??[],mine=mostPlayed(ids.filter(id=>xpOf(profile,id)),profile).slice(0,6)
  return [['Carry On',mine],[mine.length?'All Topics':'',ids.filter(id=>!mine.includes(id))]].filter(([,list])=>list.length)
}
export function Category({profile,name}) {
  const list=shelves[name]?shelved(name,groups.find(g=>g.title===name).ids,profile):sections(name,profile).map(([head,ids])=>({head,ids}))
  return <div className="cat">
    <Close back="back"/>
    <main tabIndex="-1">
      <header className="catHead" data-hero={'category:'+name}><div className="column"><h1>{titled(name)}</h1><Drawing html={shape(name)}/></div></header>
      <div className="column catBody">{list.map(({head,look='list',ids})=><Shelf key={head} head={head} look={look} ids={ids} profile={profile}/>)}
        {!list.length&&<Empty art="Saved" title="No saved topics yet">Open a topic, tap the options button and save it.</Empty>}</div>
    </main>
  </div>
}

export function Empty({art,title,children,action}) {
  return <div className="empty"><Drawing className="cover drawn" style={painted(art)} html={drawn(art)??shape(art)}/><h2>{title}</h2><p>{children}</p>{action}</div>
}
