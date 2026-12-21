import React from 'react'
import {icons} from '../public/icons.js'
import {categories,info,ranked,title} from '../public/lobby.js'
import {level} from '../public/progress.js'
import {tiers} from '../public/awards.js'

function Symbol({name,size=18}) {
  return <svg width={size} height={size} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{__html:icons[name]}}/>
}
function Action({action,glyph,children,style='pill',...props}){
  return <button type="button" data-do={action} className={style} {...props}>{glyph && <Symbol name={glyph}/>}{children}</button>
}

export function Welcome(){
  return <main className="welcome">
    <div className="word"><img src="/favicon.png" alt="" className="brandIcon"/>Quizdash</div>
    <div className="welcomeArt" aria-hidden="true"/>
    <div className="welcomeCopy">
      <h1>Think fast.<br/>Beat your rival.</h1>
      <p>Pick a topic and challenge a friend.<br/>First correct answer wins the point.</p>
      <div className="stack">
        <Action action="enter" style="pill light" glyph="ArrowRight">Play</Action>
        <Action action="join" style="pill glass" glyph="Ticket">Join with a code</Action>
      </div>
    </div>
  </main>
}

export function Lobby({sort,category}) {
  return <>
    <section className="hero"><div className="heroContent">
      <div className="eyebrow"><Symbol name="Swords"/> 1v1 trivia</div>
      <h1>Quick match</h1>
      <p>Mixed topics <b>·</b> 7 questions <b>·</b> 10s each</p>
      <div className="actions"><Action action="quick" glyph="Zap" style="pill light">Play now</Action><Action action="invite" glyph="UserRoundPlus" style="pill glass">Invite friend</Action></div>
    </div></section>
    <section className="topiclist">
      <div className="line"><h2>Explore quizzes</h2><div className="tools"><Action action="sort" style="sort" glyph="ArrowUpDown">{sort}</Action><Action action="search" glyph="Search" aria-label="Search topics" style="round"/></div></div>
      <div className="categories" aria-label="Filter by category">{categories.map(c=><Action key={c} action={'category:'+c} glyph={c==='Saved'?'Star':null} style="chip" aria-pressed={c===category}>{c}</Action>)}</div>
      <div id="searchbox" hidden><input type="search" placeholder="Search all quizzes and categories" aria-label="Search topics"/></div>
      <div id="library"/>
    </section>
  </>
}

function TopicCard({id,profile,full,poster}){
  const quiz=info[id],stats=profile.stats[id]??{xp:0},lv=level(stats.xp)
  const saved=profile.saved?.includes(id),label=(saved?'Unsave ':'Save ')+quiz.title
  return <div className="slot">
    <button className={'tile'+(poster?' poster':'')} data-do={'topic:'+id} style={{'--tone':quiz.color}}>
      <img className={'art'+(quiz.landscape?' landscape':'')} loading="lazy" decoding="async" alt="" src={'/'+quiz.cover}/>
      <span className="tiletext"><strong>{quiz.title}</strong>
      <span className="lv">Level {lv.number} · {full?lv.progress+'/100 XP':poster?quiz.count+' questions':quiz.category}</span>
      <span className="bar"><i style={{width:lv.progress+'%'}}/></span>
      {full&&<small>{stats.total?stats.correct+' of '+stats.total+' correct':'No attempts yet'}</small>}</span>
      {!poster&&!saved&&<Symbol name="ChevronRight"/>}
    </button>
    {poster?<Action action={'save:'+id} style="bookmark" glyph="Star" aria-label={label} title={label} aria-pressed={!!saved}/>:saved?<span className="pin"><Symbol name="Star" size={15}/></span>:null}
  </div>
}

function Shelf({label,ids,poster,profile,full}){
  if(!ids.length) return null
  return <section className="shelf">{label&&<h3>{label}</h3>}
    <div className={'grid'+(poster?' covers':full?' full':'')}>{ids.map(id=><TopicCard key={id} {...{id,poster,profile,full}}/>)}</div>
  </section>
}

export function Library({profile,sort='Recommended',category='All',filter='',full=false}){
  const keys=ranked(profile,sort,filter,category)
  if(!keys.length)return <div className="empty"><Symbol name={filter?'Search':'Star'} size={32}/><h3>{filter?'No quizzes found':'No saved quizzes yet'}</h3>
    <p>{filter?'Try another title or category.':'Open a quiz and tap the star to keep it here.'}</p><Action action="category:All">Browse all quizzes</Action></div>
  if(full||filter.trim()||sort!=='Recommended')return <Shelf ids={keys} label={filter.trim()?'Search results':''} profile={profile} full={full}/>
  const recent=category==='All'?[...new Set((profile.history??[]).map(h=>h.topic))].filter(k=>keys.includes(k)).slice(0,3):[]
  const posters=keys.filter(k=>info[k].landscape)
  const regular=keys.filter(k=>!info[k].landscape && !recent.includes(k))
  return <>
    <Shelf label="Play again" ids={recent} profile={profile}/>
    <Shelf label={category==='All'&&posters.length?(new Set(posters.map(k=>info[k].category)).size===1?info[posters[0]].category:'Featured'):''} ids={posters} profile={profile} poster/>
    <Shelf label={category==='All'?'More quizzes':''} ids={regular} profile={profile}/>
  </>
}

export function Awards({profile,only}){
  const played=Object.keys(profile.stats).filter(k=>info[k]).sort((a,b)=>profile.stats[b].xp-profile.stats[a].xp)
  const entries=only??played.flatMap(id=>{
    const xp=profile.stats[id].xp
    return tiers.filter((t,i)=>!i||tiers[i-1].xp<=xp).map(t=>id+'.'+t.xp)
  })
  if(!entries.length && only)return null
  return <section className="awards">
    <h2>{only?'Award unlocked':'Awards'}</h2>
    {!entries.length?<><div className="samples">{tiers.map(t=><img key={t.name} src={'/art/award-'+t.xp+'.webp'} alt={t.name}/>)}</div><p className="muted">Earn 15 XP in any topic to collect your first award.</p></>:
      <div className="medals">{entries.map(key=>{
        const [id,n]=key.split('.'),tier=tiers.find(t=>t.xp===+n),left=+n-profile.stats[id].xp
        return <Action key={key} action={'award:'+key} style={left>0?'medal future':'medal'}>
          <img src={'/art/award-'+n+'.webp'} alt=""/><span>{tier.name}<small>{title(id)} · {left>0?left+' XP to go':n+' XP'}</small></span>
        </Action>
      })}</div>}
  </section>
}

export function AwardDetail({profile,id}){
  const [topic,n]=id.split('.'),tier=tiers.find(t=>t.xp===+n),xp=profile.stats[topic].xp,earned=profile.earned?.[id]
  return <div className="awardDetail" style={{'--tone':tier.color}}>
    <img src={'/art/award-'+n+'.webp'} alt=""/>
    <h2>{tier.name}</h2>
    <p>{xp>=+n?'You earned '+n+' XP in '+title(topic)+'.':'Earn '+(n-xp)+' more XP in '+title(topic)+' to unlock this award.'}</p>
    {earned&&<small>{new Date(earned).toLocaleDateString(undefined,{dateStyle:'long'})}</small>}
    {xp>=+n&&<Action action={'shareAward:'+id} glyph="Share2" style="pill light">Share award</Action>}
    <input id="awardCopy" aria-label="Award link" hidden readOnly/>
  </div>
}

export function AccountPanel({user,signup=false}){
  return user?<div className="stack">
    <p>Signed in as {user.name}. Topic XP, awards and saved quizzes sync with this email account.</p>
    <Action action="logout">Sign out</Action>
    <Action action="removeAccount" style="link Loss">Delete account</Action>
  </div>:<form id="email" data-mode={signup?'sign-up':'sign-in'}>
    <label>Email<input type="email" required name="email" autoComplete="username"/></label>
    <label>Password<input type="password" name="password" required minLength={10} maxLength={128} autoComplete={signup?'new-password':'current-password'}/></label>
    <p role="status">{signup?'Use at least 10 characters.':'Use the same email account on iOS and web to sync progress.'}</p>
    <div className="stack">
      <button className="pill light">{signup?'Create account':'Sign in'}</button>
      <Action action={signup?'account':'register'} style="link">{signup?'Already registered? Sign in':'Create account'}</Action>
    </div>
  </form>
}
