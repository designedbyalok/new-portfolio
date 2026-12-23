import React from 'react'
import {icons} from '../public/icons.js'
import {groups,grouped,info,ranked,title} from '../public/lobby.js'
import {level} from '../public/progress.js'
import {tiers} from '../public/awards.js'

function Symbol({name,size=18}) {
  return <svg width={size} height={size} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{__html:icons[name]}}/>
}
function Action({action,glyph,children,style='pill',...props}){
  return <button type="button" data-do={action} className={style} {...props}>{glyph && <Symbol name={glyph}/>}{children}</button>
}

function Sunny() {
  return <div className="sunny" aria-hidden="true">
    <img alt="" width="780" height="780" src="/art/sunny.webp" draggable="false"/>
    {[0,1,2].map(i => <svg key={i} viewBox="0 0 40 40">
      <defs><linearGradient id={'glint'+i} x2="0.3" y2="1">
        <stop stopColor="#fff"/><stop offset=".54" stopColor="#fff4af"/><stop offset="1" stopColor="#ffba28"/>
      </linearGradient></defs>
      <path fill={'url(#glint'+i+')'} d="M20 0 C23 15 25 17 40 20 Q23 22 20 40 Q17 23 0 20 Q17 17 20 0"/>
    </svg>)}
  </div>
}

export function Welcome(){
  return <main className="welcome">
    <div className="word">Quizdash</div>
    <button className="modeButton round glass" aria-label="Appearance" data-do="appearance">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" fill="none" strokeWidth="1.8"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor"/></svg>
    </button>
    <div className="welcomeArt"><Sunny/></div>
    <div className="welcomeCopy">
      <h1>Think fast.<br/>Beat your rival.</h1>
      <p>Pick a topic and challenge a friend.<br/>First correct answer wins the point.</p>
      <div className="stack">
        <Action action="enter" style="pill light" glyph="ArrowRight">Play</Action>
        <Action action="join" style="pill glass" glyph="Ticket">Join with a code</Action>
        <Action action="account" style="link">Have an account? <strong>Sign in</strong></Action>
      </div>
    </div>
  </main>
}

export function Lobby({sort}) {
  return <>
    <section className="quick">
      <div>
        <div className="eyebrow"><Symbol name="Swords"/> 1v1 trivia</div>
        <h2>Quick match</h2>
        <p>7 mixed questions · 10 seconds each</p>
      </div>
      <div className="actions"><Action action="quick" glyph="Zap" style="pill light">Play</Action><Action action="invite" glyph="UserRoundPlus" style="pill glass">Invite</Action></div>
    </section>
    <section className="topiclist">
      <div className="line"><h2>Topics</h2><div className="tools"><Action action="sort" style="sort" glyph="ArrowUpDown">{sort}</Action><Action action="search" glyph="Search" aria-label="Search topics" style="round"/></div></div>
      <div id="searchbox" hidden><input type="search" placeholder="Search all quizzes and categories" aria-label="Search topics"/></div>
      <div id="library"/>
    </section>
  </>
}

function TopicCard({id,profile,full,poster,compact}){
  const quiz=info[id],stats=profile.stats[id]??{xp:0},lv=level(stats.xp)
  const saved=profile.saved?.includes(id),label=(saved?'Unsave ':'Save ')+quiz.title
  return <div className="slot">
    <button className={'tile'+(poster?' poster':'')} data-do={'topic:'+id} style={{'--tone':quiz.color}}>
      <img className={'art'+(quiz.landscape?' landscape':'')} loading="lazy" decoding="async" alt="" src={'/'+quiz.cover}/>
      <span className="tiletext"><strong>{quiz.title}</strong>
      <span className="lv">Level {lv.number} · {full||compact?lv.progress+'/100 XP':quiz.category}</span>
      <span className="bar"><i style={{width:lv.progress+'%'}}/></span>
      {full&&<small>{stats.total?stats.correct+' of '+stats.total+' correct':'No attempts yet'}</small>}</span>
      {!poster&&!saved&&<Symbol name="ChevronRight"/>}
    </button>
    {poster?<Action action={'save:'+id} style="bookmark" glyph="Star" aria-label={label} title={label} aria-pressed={!!saved}/>:saved?<span className="pin"><Symbol name="Star" size={15}/></span>:null}
  </div>
}

function Shelf({label,ids,poster,profile,full,wrap}){
  if(!ids.length) return null
  return <section className="shelf">{label&&<h3>{label}</h3>}
    <div className={'grid'+(poster?' covers':'')+(full?' full':'')+(wrap?' wrap':'')}>{ids.map(id=><TopicCard key={id} {...{id,poster,profile,full}}/>)}</div>
  </section>
}

/** A category page section. Poster cards only when every topic in it is a wide cover, and the grid wraps. */
function TopicBlock({label,ids,profile}){
  if(!ids.length) return null
  return <Shelf label={label} ids={ids} poster={ids.every(id=>info[id].landscape)} profile={profile} wrap/>
}

/** One lobby row: a title, a line about what is in it, a preview of three topics and See all. */
function GroupRow({title,subtitle,ids,more,profile}){
  if(!ids.length) return null
  const compact=ids.length===1&&(!more||more==='Saved')
  const preview=ids.slice(0,3),poster=!compact&&preview.every(id=>info[id].landscape)
  return <section className="shelf group">
    <div className="shelfHead"><div><h3>{title}</h3><p>{subtitle}</p></div>
      {more&&ids.length>3&&<Action action={'category:'+more} style="seeAll" aria-label={'See all '+title}>See all</Action>}</div>
    <div className={'grid rail'+(poster?' covers':compact?' single':'')}>{preview.map(id=><TopicCard key={id} id={id} profile={profile} poster={poster} compact={compact}/>)}</div>
  </section>
}

export function Library({profile,sort='Recommended',category='All',filter='',full=false}){
  const keys=ranked(profile,sort,filter,category)
  if(!keys.length)return <div className="empty"><Symbol name={filter?'Search':'Star'} size={32}/><h3>{filter?'No quizzes found':'No saved quizzes yet'}</h3>
    <p>{filter?'Try another title or group.':'Open a quiz and tap the star to keep it here.'}</p><Action action="category:All">Browse all quizzes</Action></div>
  if(full||filter.trim()||(category==='All'&&sort!=='Recommended'))return <Shelf ids={keys} label={filter.trim()?'Search results':''} profile={profile} full={full}/>
  if(category!=='All'){
    const g=groups.find(g=>g.title===category)
    const wide=(g?.broad??[]).filter(id=>keys.includes(id))
    const specific=g?keys.filter(id=>!wide.includes(id)):keys
    const both=wide.length&&specific.length
    return <>
      <div className="shelfHead page"><div><Action action="category:All" style="back" glyph="ArrowLeft">All topics</Action>
        <h3>{category==='Saved'?'Saved':g?.title??category}</h3><p>{category==='Saved'?'Topics you starred':g?.subtitle??''}</p></div></div>
      {sort==='Recommended'?<>
        <TopicBlock label={both?'Wide quizzes':''} ids={wide.length?wide:specific} profile={profile}/>
        {both&&<TopicBlock label="Topics" ids={specific} profile={profile}/>}
      </>:<Shelf ids={keys} profile={profile}/>}
    </>
  }
  const recent=[...new Set((profile.history??[]).map(h=>h.topic))].filter(k=>info[k])
  const saved=keys.filter(k=>profile.saved?.includes(k))
  const browse=grouped(keys)
  return <>
    <GroupRow title="Jump back in" subtitle="Topics you played recently" ids={recent} profile={profile}/>
    <GroupRow title="Saved" subtitle="Topics you starred" ids={saved} more="Saved" profile={profile}/>
    <section className="shelf">
      <div className="shelfHead"><div><h3>Browse topics</h3><p>Pick a category, then the quiz you know.</p></div></div>
      <div className="folders">{browse.map(g=>
        <button type="button" className="folder" data-do={'category:'+g.title} key={g.title}>
          <strong>{g.title}</strong><span>{g.subtitle}</span><small>{g.ids.length===1?'1 topic':g.ids.length+' topics'}</small>
        </button>)}</div>
    </section>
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
          <span aria-hidden="true" className="medalTint" style={{'--tone':tier.color}}/>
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

export function AccountPanel({user,submit}){
  const [mode,setMode]=React.useState('signin')
  const [email,setEmail]=React.useState('')
  const [notice,setNotice]=React.useState('')
  const [busy,setBusy]=React.useState(false)
  const [wait,setWait]=React.useState(0)
  React.useEffect(()=>{
    if(!wait)return
    const timer=setTimeout(()=>setWait(wait-1),1000)
    return ()=>clearTimeout(timer)
  },[wait])
  if(user)return <div className="stack">
    <p>Signed in as {user.name}. Topic XP, awards and saved quizzes sync across devices.</p>
    <Action action="logout">Sign out</Action>
    <Action action="removeAccount" style="link Loss">Delete account</Action>
  </div>
  const verifying=mode==='verify', resetting=mode==='reset', code=verifying||resetting
  const initial=mode==='signin'||mode==='signup'
  const labels={signin:'Sign in',signup:'Create account',forgot:'Send reset code',verify:'Verify email',reset:'Reset password'}
  const change=(next,msg='')=>{setMode(next);setNotice(msg)}
  async function send(event,resend=false){
    event.preventDefault()
    if(busy)return
    const data=resend?{email}:Object.fromEntries(new FormData(event.currentTarget))
    data.email=email.trim()
    setBusy(true)
    setNotice('')
    try{
      await submit(resend?(verifying?'resend':'forgot'):mode,data)
      if(resend){setNotice('Check your inbox for a new code.');setWait(45)}
      else if(mode==='signup'||mode==='forgot'){change(mode==='signup'?'verify':'reset');setWait(45)}
      else if(resetting)change('signin','Password updated. Sign in with your new password.')
    }catch(e){
      if(e.code==='EMAIL_NOT_VERIFIED'){change('verify',e.message);setWait(45)}
      else setNotice(e.message)
    }finally{setBusy(false)}
  }
  return <form id="email" key={mode} onSubmit={send}>
    {initial&&<><button type="button" disabled={busy} className="pill google" onClick={()=>location.assign('/api/auth/google')}>
      <img src="/google-g.svg" width="19" height="19" alt=""/>Continue with Google</button>
      <div className="or">or use email</div></>}
    {code?<><p>{verifying?'Enter the code sent to':'If an account exists, we sent a reset code to'} <strong>{email}</strong>. It expires in 10 minutes.</p>
      <label>6-digit code<input required name="otp" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" autoFocus/></label></>:
      <label>Email<input type="email" required name="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username"/></label>}
    {(initial||resetting)&&<label>{resetting?'New password':'Password'}<input type="password" name="password" required minLength={10} maxLength={128} autoComplete={mode==='signin'?'current-password':'new-password'}/></label>}
    <p role="status">{notice||(mode==='signup'||resetting?'Use at least 10 characters.':mode==='forgot'?'We’ll email you a code to reset your password.':'')}</p>
    <div className="stack">
      <button className="pill light" disabled={busy}>{busy?'Please wait…':labels[mode]}</button>
      {mode==='signin'&&<button type="button" disabled={busy} className="link" onClick={()=>change('forgot')}>Forgot password?</button>}
      {code&&<button type="button" disabled={busy||wait>0} className="link" onClick={e=>send(e,true)}>{wait?'Resend in '+wait+'s':'Send a new code'}</button>}
      <button type="button" disabled={busy} className="link" onClick={()=>change(mode==='signin'?'signup':'signin')}>{mode==='signin'?'Create account':'Back to sign in'}</button>
    </div>
    <a className="privacy" href="/privacy/" target="_blank" rel="noopener">Privacy policy</a>
  </form>
}
