import React,{useState} from 'react'
import {info,title,topics,titled} from '../public/lobby.js'
import {level} from '../public/progress.js'
import {looks,pack,unpack,progressTo,titleOf,MASCOTS} from '../public/looks.js'
import {running} from '../public/daily.js'
import {Symbol,Action,IconButton,Avatar,Bar,Drawing,Reach,painted,Close} from './ui'
import {birds,backdrop,scenery,standing} from './bird-art.js'
import {shape} from './shapes'
import {LiveBird} from './live-bird.jsx'
import {overall,families} from './home'
import {categoryOf,rule} from './dress'
import {Options} from './topic'
import {Badge,Match,TopicProgress,earnedAwards,played,score} from './profile'

/** Your bird, standing at the bottom of its own colour. */
const Stage=({n,children})=><div className="stage" style={backdrop(n)}><Drawing className="behindBird" html={scenery(n)}/>{children??<Drawing className="bust" html={standing(n)}/>}</div>

function Section({name,action,label='See all',children}) {
  return <section><div className="between"><h2>{name}</h2>{action&&<Action action={action} className="more" aria-label={label+' '+name.toLowerCase()}>{label}</Action>}</div>{children}</section>
}

// ---------- Profile ----------

export function Profile({profile,user,social}) {
  const lv=overall(profile),best=played(profile),awards=earnedAwards(profile),worn=titleOf(profile.avatar)
  const wins=profile.history.filter(m=>score(m)[0]>score(m)[1]).length,days=running(profile.daily)
  const about=[social?.username&&'@'+social.username,worn].filter(Boolean).join(' · ')
  return <div className="cat me">
    <Close/>
    <main tabIndex="-1">
      <Stage n={profile.avatar}/>
      <div className="column catBody">
        <Action action="name" className="myName" aria-haspopup="dialog" aria-label={`${profile.name||'Player'}. Change your name`}><h1>{profile.name||'Add your name'}</h1><Symbol name="Pencil" size={20}/></Action>
        {about&&<p className="myAbout">{about}</p>}
        <div className="levelBar" role="img" aria-label={`Level ${lv.number}, ${lv.progress} of 100 XP`}><span>Level {lv.number}</span><Bar value={lv.progress}/><span>{lv.number+1}</span></div>
        <dl className="tally">{[[profile.history.length,'Matches'],[wins,'Wins'],[days,days===1?'Day in a row':'Days in a row'],[awards.length,awards.length===1?'Award':'Awards']].map(([n,name])=><div key={name}><dt>{name}</dt><dd>{n}</dd></div>)}</dl>
        <Action action="ranks:all" className="keep plainly"><Symbol name="Trophy" size={26}/><span className="grow"><strong>Rankings</strong><small>Your city, country and the world</small></span><Symbol name="ChevronRight"/></Action>
        {!user&&<Action action="account" className="keep" aria-haspopup="dialog"><Symbol name="CloudUpload" size={26}/><span className="grow"><strong>Save your progress</strong><small>Sign in to keep it on every device</small></span><Symbol name="ChevronRight"/></Action>}
        <Section name="Awards" action="view:awards">{awards.length?<div className="shelf">{awards.slice(0,4).map(a=><Badge key={a.id+a.tier.xp} {...a}/>)}</div>:<p className="hint">Earn 15 XP in any topic for your first one.</p>}</Section>
        {best.length>0&&<Section name="Best topics">{best.slice(0,3).map(id=><TopicProgress key={id} id={id} xp={profile.stats[id].xp}/>)}</Section>}
        {profile.history.length>0&&<Section name="Recent matches" action="view:history">{profile.history.slice(0,3).map((m,i)=><Match key={m.id} m={m} i={i}/>)}</Section>}
      </div>
    </main>
    <Reach end={<IconButton action="view:settings" glyph="Settings2" size={22} label="Settings"/>}><Action action="bird" className="pill afloat">Change your bird</Action></Reach>
  </div>
}

// ---------- Your bird ----------

const parts={mascot:'Colour',head:'Hats',eyes:'Glasses',back:'Backdrop',title:'Title'}
const plain={head:'No hat',eyes:'Classic',back:'Plain',title:'No title'}
/** Try anything on. Save keeps it once everything you have on is yours. */
export function BirdEditor({profile,trying=profile.avatar,part='mascot'}) {
  const on=unpack(trying),saved=unpack(profile.avatar)
  // What you already wear stays yours, even if this device hasn't caught up with your XP.
  const goal=(k,i)=>saved[k]===i?{done:true}:progressTo(looks[k][i],profile,categoryOf)
  const locked=['head','eyes','back','title'].find(k=>!goal(k,on[k]).done)
  const item=locked&&looks[locked][on[locked]],state=item&&goal(locked,on[locked])
  const list=part==='mascot'?Array.from({length:MASCOTS},(_,i)=>i):looks[part].map((_,i)=>i)
  const name=i=>part==='mascot'?birds[i][0]:looks[part][i]?.name??plain[part]
  return <main className="fit" tabIndex="-1">
    <Close label="Close without saving"/>
    <Stage n={trying}><Drawing className="bust" key={trying%MASCOTS} html={standing(trying)}/></Stage>
    <div className="fitPanel">
      <div className="fitTabs" role="group" aria-label="What to change">{Object.entries(parts).map(([id,label])=><Action key={id} action={'part:'+id} className="" aria-pressed={part===id}>{label}</Action>)}</div>
      <div className={'rail'+(part==='title'?' words':'')} key={part} role="radiogroup" aria-label={parts[part]}>{list.map(i=>{
        const shut=part!=='mascot'&&!goal(part,i).done
        return <Action key={i} action={'try:'+pack({...on,[part]:i})} className={shut?'shut':''} role="radio" aria-checked={on[part]===i} aria-label={name(i)+(shut?'. Locked. '+rule(looks[part][i]):'')}>
          {part!=='title'&&<Avatar n={pack({...on,...(part==='back'?{}:{back:0}),[part]:i})}/>}<span>{name(i)}</span>{shut&&<i><Symbol name="Lock" size={13}/></i>}</Action>
      })}</div>
      <p className="fitNote" role="status">{item?<><b>{item.name}:</b> {rule(item).toLowerCase().replace(/xp/g,'XP')}. {state.have.toLocaleString()} of {state.need.toLocaleString()} so far.</>:part==='title'?'Your title shows under your name.':''}</p>
      <Reach end={<IconButton action="shuffleBird" glyph="Shuffle" size={22} label="Surprise me"/>}><Action action="wear" className="pill primary" disabled={!!locked}>{locked?'Locked':'Save'}</Action></Reach>
    </div>
  </main>
}

// ---------- Settings ----------

const Row=({action,glyph,name,value,href,...props})=>{
  const inside=<><Symbol name={glyph} size={22}/><span className="grow">{name}</span>{value&&<em>{value}</em>}<Symbol name="ChevronRight" size={18}/></>
  return href?<a className="set" href={href}>{inside}</a>:<Action action={action} className="set" {...props}>{inside}</Action>
}
const Switch=({id,glyph,name,on})=><button type="button" className="set" role="switch" aria-checked={on} data-do={'flip:'+id}><Symbol name={glyph} size={22}/><span className="grow">{name}</span><i className="knob"/></button>
export function Settings({profile,user,social,look}) {
  return <div className="page list-page settings"><Close/><main tabIndex="-1">
    <h1>Settings</h1>
    <h2>You</h2>
    <div className="setGroup">
      <Row action="name" glyph="UserRound" name="Name" value={profile.name||'Not set'} aria-haspopup="dialog"/>
      <Row action="name" glyph="Search" name="Username" value={social?.username?'@'+social.username:'Not set'} aria-haspopup="dialog"/>
      <Row action="bird" glyph="Paintbrush" name="Your bird" value={birds[unpack(profile.avatar).mascot][0]}/>
      <Row action="place" glyph="MapPin" name="Your place on rankings" aria-haspopup="dialog"/>
    </div>
    <h2>Playing</h2>
    <div className="setGroup">
      <Switch id="sound" glyph="Volume2" name="Sound" on={profile.sound}/>
      <Switch id="reactions" glyph="Smile" name="Opponents’ reactions" on={profile.reactions}/>
    </div>
    <h2>Appearance</h2>
    <Options name="mode" label="Appearance" value={look??'system'} options={[{id:'system',title:'Automatic'},{id:'light',title:'Light'},{id:'dark',title:'Dark'}]}/>
    <h2>Account</h2>
    <div className="setGroup">{user?<Row action="account" glyph="ShieldCheck" name="Signed in" value={user.name} aria-haspopup="dialog"/>:<Row action="account" glyph="CloudUpload" name="Sign in or create an account" aria-haspopup="dialog"/>}</div>
    <h2>Help</h2>
    <div className="setGroup">
      <Row action="rules" glyph="CircleHelp" name="How to play" aria-haspopup="dialog"/>
      <Row href="/privacy/" glyph="Lock" name="Privacy policy"/>
    </div>
    {/* Wording required by TMDB's terms. */}
    <p className="credit">Film and show posters from <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">TMDB</a>. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
  </main></div>
}

/** In a sheet: what others call you, and how friends find you. */
export function EditName({name,username,save}) {
  const [error,setError]=useState(''),[busy,setBusy]=useState(false)
  return <form id="nameForm" onSubmit={async e=>{
    e.preventDefault()
    e.stopPropagation()
    const form=new FormData(e.currentTarget)
    setBusy(true)
    try { await save(form.get('name').trim().slice(0,18),form.get('username').trim().replace(/^@/,'')) } catch(x) { setError(x.message); setBusy(false) }
  }}>
    <label>Name<input name="name" defaultValue={name} maxLength="18" placeholder="Player" autoComplete="nickname"/></label>
    <label>Username<input name="username" defaultValue={username??''} maxLength="16" placeholder="quizfan_92" autoComplete="off" autoCapitalize="none" spellCheck="false"/></label>
    <p>Friends can find you by your username. Use 3 to 15 letters, numbers or underscores. Everyone you play sees both.</p>
    {error&&<p role="alert" className="loss">{error}</p>}
    <button className="pill primary" disabled={busy}>{busy?'Saving…':'Save'}</button>
  </form>
}

// ---------- First visit ----------

export function Welcome({profile,step=0,likes=[]}) {
  if(step===0)return <main className="start hello" tabIndex="-1">
    <div className="vista" aria-hidden="true" dangerouslySetInnerHTML={{__html:shape('Mixed')}}/>
    <div className="nest"><LiveBird mood="happy" move="wave" turn={1} whole="tall"/></div>
    <div className="ground"><p>Welcome to Quizdash</p><h1>Quick quizzes,<br/>real rivals</h1><Action action="step:1" className="go">Get started</Action><Action action="account" className="quietly" aria-haspopup="dialog">I have an account</Action></div>
  </main>
  if(step===1)return <main className="fit" tabIndex="-1">
    <Close back="step:0"/>
    <Stage n={profile.avatar}/>
    <div className="fitPanel">
      <h1>Make it yours</h1>
      <div className="swatches" role="radiogroup" aria-label="Your bird’s colour">{birds.map(([name,c],i)=><Action key={name} action={'hatch:'+i} className="" role="radio" aria-label={name} aria-checked={profile.avatar%MASCOTS===i} style={{'--c':c}}/>)}</div>
      <label className="find"><Symbol name="UserRound"/><input id="hello" defaultValue={profile.name} maxLength="18" placeholder="Your name" aria-label="Your name" autoComplete="nickname" enterKeyHint="done"/></label>
      <Reach><Action action="step:2" className="pill primary">Continue</Action></Reach>
    </div>
  </main>
  return <div className="page list-page likes"><Close back="step:1"/><main tabIndex="-1">
    <h1>What do you like?</h1><p className="lead">Pick a few. We’ll suggest these first.</p>
    <div className="catTiles">{families.map(n=><Action key={n} action={'like:'+n} className="catTile" style={painted(n)} aria-pressed={likes.includes(n)}><b>{titled(n)}</b><Drawing html={shape(n)}/><i><Symbol name="Check" size={18}/></i></Action>)}</div>
  </main><Reach><Action action="step:3" className="pill primary">{likes.length?'Start playing':'Skip'}</Action></Reach></div>
}
