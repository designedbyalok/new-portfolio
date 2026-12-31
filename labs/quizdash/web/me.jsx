import React,{useEffect,useRef,useState} from 'react'
import {asset,info,title,topics,titled} from '../public/lobby.js'
import {level} from '../public/progress.js'
import {characters,cloth,dyes,looks,pack,unpack,progressTo,titleOf,MASCOTS} from '../public/looks.js'
import {running} from '../public/daily.js'
import {Symbol,Action,IconButton,Avatar,Bar,Cover,Drawing,Reach,painted,familyOf,Close,Hills,backPicture,Footing} from './ui'
import {DashWorld} from './world'
import {SignInButtons} from './account'
import {alone,feather,garment,palette,backdrop,scenery,standing} from './bird-art.js'
import {shape,vista,drawn} from './shapes'
import {LiveBird} from './live-bird.jsx'
import {overall,families} from './home'
import {ordinal} from './rankings'
import {categoryOf,rule} from './dress'
import {Options} from './topic'
import {Match,score} from './profile'
import {Ledge,NextUp,holding,played} from './awards'

/** Your bird, standing at the bottom of its own colour. */
export const Stage=({n,hero,children})=><div className="stage" style={backdrop(n)} data-hero={hero}>{scenery(n)?<Drawing className="behindBird" html={scenery(n,backPicture)}/>:<Hills/>}{children??<Drawing className="bust" html={standing(n)}/>}</div>

/** Your bird itself, moving, in the colour it stands on. Poke it and it answers. `act` is what it does when something changes. */
function LiveStage({n,whole,act,spin,children}) {
  const [poke,setPoke]=useState(0),pokes=[['happy','wave'],['laugh','jump'],['wink','spin'],['happy','dance']],mine=poke?pokes[(poke-1)%pokes.length]:null
  const last=useRef(act)
  // A new outfit matters more than the last poke.
  if(last.current!==act){ last.current=act; if(poke)setPoke(0) }
  const [mood,move]=mine??act??['happy','wave']
  return <div className="stage lively" style={backdrop(n)}>{scenery(n)?<Drawing className="behindBird" html={scenery(n,backPicture)}/>:<Hills/>}
    <button type="button" className="perch" data-do="tap" aria-label={spin?'Your bird. Tap to say hi, drag to turn':'Say hi to your bird'} onClick={()=>setPoke(poke+1)}><LiveBird mood={mood} move={move} turn={poke||act?.[2]} whole={whole} spin={spin} stay instead={<Drawing className="bust" html={standing(n)}/>}/></button>
    {children}</div>
}

function Section({name,action,label='See all',children}) {
  return <section><div className="between"><h2>{name}</h2>{action&&<Action action={action} className="more" aria-label={label+' '+name.toLowerCase()}>{label}</Action>}</div>{children}</section>
}

// ---------- Profile ----------

const art=inside=>`<svg viewBox="0 0 100 100" aria-hidden="true">${inside}</svg>`
const pictures={
  flame:art('<path d="M52 4c6 18 30 28 30 56 0 20-14 34-32 34S18 80 18 60c0-14 8-22 14-32 3 8 6 11 10 13C40 26 44 14 52 4z" fill="#fff"/><path d="M51 48c4 10 15 14 15 28 0 10-7 16-16 16s-16-6-16-16c0-8 5-12 8-17 2 4 4 5 6 6-1-7 1-12 3-17z" fill="#ff7a1a"/>'),
  cup:art('<path d="M22 20H8c0 22 8 34 24 36M78 20h14c0 22-8 34-24 36" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 10h56v26c0 20-12 34-28 34S22 56 22 36z" fill="#fff"/><path d="M43 66h14v14H43z" fill="#fff"/><rect x="28" y="78" width="44" height="14" rx="6" fill="#fff"/><path d="M50 20l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#e79a00"/>'),
  cards:art('<rect x="12" y="20" width="46" height="62" rx="11" fill="#ffffff80" transform="rotate(-14 35 51)"/><rect x="38" y="14" width="50" height="68" rx="12" fill="#fff" transform="rotate(8 63 48)"/><path d="M53 41c0-15 23-15 22 0-1 9-11 8-12 17M62 69v.2" transform="rotate(4 63 48)" fill="none" stroke="#2874ee" stroke-width="9" stroke-linecap="round"/>'),
  medal:art('<path d="M28 4h18l10 34H40zM72 4H54L44 38h16z" fill="#ffffff8c"/><circle cx="50" cy="62" r="32" fill="#fff"/><path d="M50 42l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z" fill="#e0428c"/>')}
const stands={flame:'Streak',cup:'Wins',cards:'Matches',medal:'Awards'}
function Stat({look,n,name,none,action,...props}) {
  return <Action action={action} className={'stat '+look} {...props}><Drawing html={drawn(stands[look])??pictures[look]}/><b>{n.toLocaleString()}</b><strong>{name}</strong>{!n&&<small>{none}</small>}</Action>
}

/** A topic you have played: its picture and how far along you are. */
const PlayedTopic=({id,xp})=>{ const lv=level(xp); return <Action action={'topic:'+id} className="film" style={{...painted(familyOf(id)),'--done':lv.progress}} data-hero={'topic:'+id} aria-label={`${title(id)}, level ${lv.number}`}>
  <span className="worth"><Cover id={id}/><span className="lvlChip">Level {lv.number}</span></span><b>{title(id)}</b></Action> }

export function Profile({profile,user,social,leaders}) {
  const [all,setAll]=useState(false)
  const lv=overall(profile),best=played(profile),awards=holding(profile),worn=titleOf(profile.avatar),fresh=!profile.history.length
  const wins=profile.history.filter(m=>score(m)[0]>score(m)[1]).length,days=running(profile.daily),rank=leaders?.you?.rank
  const about=[social?.username&&'@'+social.username,worn].filter(Boolean).join(' · ')
  return <div className="cat me hub">
    <Close back="back" end={<IconButton action="view:settings" glyph="Settings" size={23} className="round back" label="Settings"/>}/>
    <main tabIndex="-1">
      <LiveStage n={profile.avatar} whole/>
      <div className="column catBody">
        <Action action="name" className="myName" aria-haspopup="dialog" aria-label={`${profile.name||'Player'}. Change your name`}><h1>{profile.name||'Add your name'}</h1><Symbol name="Pencil" size={20}/></Action>
        {about&&<p className="myAbout">{about}</p>}
        <div className="lvlCard" role="img" aria-label={`Level ${lv.number}, ${100-lv.progress} XP to level ${lv.number+1}`}>
          <span className="lvlStar">{drawn('Level')?<Drawing html={drawn('Level')}/>:<svg viewBox="0 0 100 100"><path d="M50 5l12 10 16-2 5 15 14 8-5 15 5 15-14 8-5 15-16-2-12 10-12-10-16 2-5-15-14-8 5-15-5-15 14-8 5-15 16 2z" fill="#ffd21f"/></svg>}<b>{lv.number}</b></span>
          <span className="grow"><strong>Level {lv.number}</strong><Bar value={lv.progress}/><small>{100-lv.progress} XP to level {lv.number+1}</small></span></div>
        <div className="stats">
          <Stat look="flame" n={days} name={days===1?'Day in a row':'Days in a row'} none="Play today to start" action="streak" aria-haspopup="dialog"/>
          <Stat look="cup" n={wins} name={wins===1?'Win':'Wins'} none="The first is waiting" action="view:history"/>
          <Stat look="cards" n={profile.history.length} name={profile.history.length===1?'Match':'Matches'} none="Play your first" action="view:history"/>
          <Stat look="medal" n={awards.length} name={awards.length===1?'Award':'Awards'} none="Win one today" action="view:awards"/>
        </div>
        <Action action="ranks:all" className="trophyCard" style={painted('Rankings')}><span className="grow"><strong>{rank?`${ordinal(rank)} in the world`:'Rankings'}</strong><small>{rank?'See who’s just ahead of you':'Win points to get your place'}</small></span><Drawing html={shape('Rankings')}/></Action>
        {!user&&<Action action="account" className="keep" aria-haspopup="dialog"><Symbol name="CloudUpload" size={26}/><span className="grow"><strong>Save your progress</strong><small>Sign in to keep it on every device</small></span><Symbol name="ChevronRight"/></Action>}
        <Section name="Awards" action="view:awards">{awards.length?<Ledge ids={awards.slice(0,4)} profile={profile} chip/>:<NextUp profile={profile}/>}</Section>
        {best.length>0&&<section><div className="between"><h2>Your topics</h2>{best.length>6&&<button type="button" className="more" data-do="tap" aria-expanded={all} onClick={()=>setAll(!all)}>{all?'Show less':'See all'}</button>}</div><div className="loves">{(all?best:best.slice(0,6)).map(id=><PlayedTopic key={id} id={id} xp={profile.stats[id].xp}/>)}</div></section>}
        {!fresh&&<Section name="Recent matches" action="view:history">{profile.history.slice(0,3).map((m,i)=><Match key={m.id} m={m} i={i}/>)}</Section>}
      </div>
    </main>
    <Reach><Action action="bird" glyph="Paintbrush" className="pill afloat">Customise</Action></Reach>
  </div>
}

// ---------- Your bird ----------

/** Dash or Zip. The one you play as is alive; the other waits its turn. */
export function Cast({n,action,live}) {
  const {kind}=unpack(n)
  return <div className="cast" role="radiogroup" aria-label="Who you play as">{characters.map((c,i)=>{ const on=i===kind; return <Action key={c.id} action={action(i)} className={'castCard '+c.id} role="radio" aria-checked={on} aria-label={`${c.name}. ${c.about}`}>
    <Hills/>{live&&on?<LiveBird mood="happy" move="wave" whole stay instead={<img src={asset(`art/${c.id}-3d.webp`)} alt=""/>}/>:null}<img src={asset(`art/${c.id}-3d.webp`)} alt="" width="300" height="400"/>
    <span className="castName"><strong>{c.name}</strong><small>{c.about}</small></span>{on&&<i className="tick"><Symbol name="Check" size={18}/></i>}</Action> })}</div>
}

const parts={kind:'Bird',cloth:'Clothes',head:'Hats',eyes:'Glasses',back:'Backdrop',title:'Title'}
const plain={head:'No hat',eyes:'Classic',back:'Plain',title:'No title'}
// How it shows off what you just put on.
const showing={kind:['happy','wave'],mascot:['happy','spin'],hoodie:['proud'],shorts:['happy','jump'],shoes:['happy','dance'],head:['happy','jump'],eyes:['wink'],back:['wow'],title:['proud']}
/** Try anything on. Save keeps it once everything you have on is yours. */
// How close the camera comes for each kind of thing.
const views={kind:true,cloth:true,head:'head',eyes:'head',back:true,title:'face'}
const pieces={hoodie:'Hoodie',shorts:'Shorts',shoes:'Shoes'}
/** The colours one thing comes in, each drawn as the thing itself: a fan of tail feathers, or a row of clothes. */
function Dyes({name,list,on,piece,look}) {
  const row=useRef(null)
  // Open with the one you wear in view.
  useEffect(()=>{ const el=row.current,mine=el.children[on]; if(piece) el.scrollLeft=mine.offsetLeft-(el.clientWidth-mine.offsetWidth)/2 },[])
  return <div><h3 id={'dye-'+name}>{name}<span>{list[on][0]}</span></h3><div ref={row} className={piece?'pieces':'fan'} role="radiogroup" aria-labelledby={'dye-'+name}>{list.map(([label,c],i)=>{
    const turn=i/(list.length-1)*2-1
    return <Action key={i} action={'try:'+look(i)} className="dye" style={piece?{color:c}:{color:c,'--turn':turn,zIndex:i===on?20:10-Math.round(Math.abs(turn)*9)}} role="radio" aria-checked={i===on} aria-label={label}><Drawing html={piece?garment(piece,!i):feather}/></Action>
  })}</div></div>
}
export function BirdEditor({profile,trying=profile.avatar,part='kind',worn:past=[]}) {
  const on=unpack(trying),saved=unpack(profile.avatar),before=useRef({trying,act:['happy','wave',0]})
  if(before.current.trying!==trying){
    const old=unpack(before.current.trying),changed=Object.keys(showing).find(k=>old[k]!==on[k])??'mascot'
    const [mood,move]=showing[changed]
    before.current={trying,act:[mood,move,before.current.act[2]+1]}
  }
  // What you already wear stays yours, even if this device hasn't caught up with your XP.
  const goal=(k,i)=>saved[k]===i?{done:true}:progressTo(looks[k][i],profile,categoryOf)
  const shut=['head','eyes','back','title'].filter(k=>!goal(k,on[k]).done),locked=shut.includes(part)?part:shut[0]
  const item=locked&&looks[locked][on[locked]],state=item&&goal(locked,on[locked])
  const colours=palette(on.kind),worn=titleOf(trying),own={hoodie:colours[on.mascot][2],shorts:'#45464c',shoes:'#f7f7f4'}
  const name=i=>looks[part][i]?.name??(part==='eyes'&&!on.kind?'No glasses':plain[part])
  return <main className="fit" tabIndex="-1">
    <Close back="back" end={<IconButton action="shuffleBird" glyph="Shuffle" size={22} className="round back" label="Surprise me"/>}/>
    <IconButton action="undoLook" glyph="RotateCcw" size={20} className="round back undo" label="Undo" hidden={!past.length}/>
    <LiveStage n={trying} whole={views[part]} act={before.current.act} spin>{worn&&<span className="nameTag" key={worn}>{worn}</span>}</LiveStage>
    <div className="fitPanel">
      <div className="fitTabs" role="group" aria-label="What to change">{Object.entries(parts).map(([id,label])=><Action key={id} action={'part:'+id} className="" aria-pressed={part===id}>{label}</Action>)}</div>
      {part==='kind'?<div className="dyeing" key="kind">
          <div className="duo" role="radiogroup" aria-label="Who you play as">{characters.map((c,i)=><Action key={c.id} action={'try:'+pack(i===on.kind?on:{...on,kind:i,mascot:0})} className="" role="radio" aria-checked={on.kind===i}><Avatar n={pack({kind:i})}/>{c.name}</Action>)}</div>
          <Dyes key={on.kind} name="Feathers" list={colours} on={on.mascot} look={i=>pack({...on,mascot:i})}/></div>
      :part==='cloth'?<div className="dyeing" key="cloth">{cloth.map(k=><Dyes key={k} piece={k} name={pieces[k]} list={dyes.map(d=>d??['Original',own[k]])} on={on[k]} look={i=>pack({...on,[k]:i})}/>)}</div>
      :<div className={'rail'+(part==='title'?' words':' shop')} key={part} role="radiogroup" aria-label={parts[part]}>{looks[part].map((item,i)=>{
        const {done,have,need}=goal(part,i)
        return <Action key={i} action={'try:'+pack({...on,[part]:i})} className={done?'':'shut'} role="radio" aria-checked={on[part]===i} aria-label={name(i)+(done?'':'. Locked. '+rule(item))}>
          {part!=='title'&&<span className="fitTile">{item?part==='back'?<span className="scene"><img src={backPicture(item.id)} alt="" loading="lazy" decoding="async" draggable="false"/></span>:<Drawing className="thing" html={alone(part,item.id)}/>:part==='eyes'&&on.kind?<Drawing className="thing" html={alone('eyes','plain')}/>:part==='back'?<span style={{background:colours[on.mascot][3]}}/>
            :<span className="none"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="4" aria-hidden="true"><circle cx="20" cy="20" r="16"/><path d="M9 9l22 22"/></svg></span>}{!done&&<><i><Symbol name="Lock" size={14}/></i><Bar value={have/need*100}/></>}</span>}<span>{name(i)}</span>{part==='title'&&!done&&<i><Symbol name="Lock" size={13}/></i>}</Action>
      })}</div>}
      <p className={'fitNote'+(item?' why':'')} role="status">{item?<><b>{item.name}:</b> {rule(item).toLowerCase().replace(/xp/g,'XP')}. {state.have.toLocaleString()} of {state.need.toLocaleString()} so far.</>:part==='title'?'Your title shows under your name and before each match.':part==='kind'?'Drag your bird to see all around it.':''}</p>
      <Reach>{locked?<Action action={'try:'+pack({...on,[locked]:saved[locked]})} className="pill">Take it off</Action>:<Action action="wear" className="pill primary" disabled={trying===profile.avatar}>{trying===profile.avatar?'Wearing this':'Wear it'}</Action>}</Reach>
    </div>
  </main>
}

// ---------- Settings ----------

const Tile=({glyph,c})=><span className="tile" style={{background:c,color:'#fff'}}><Symbol name={glyph} size={21}/></span>
const Row=({action,glyph,c,name,value,href,...props})=>{
  const inside=<><Tile glyph={glyph} c={c}/><span className="grow">{name}</span>{value&&<em>{value}</em>}<Symbol name="ChevronRight" size={18}/></>
  return href?<a className="set" href={href}>{inside}</a>:<Action action={action} className="set" {...props}>{inside}</Action>
}
const Switch=({id,glyph,c,name,about,on})=><button type="button" className="set" role="switch" aria-checked={on} data-do={'flip:'+id}><Tile glyph={glyph} c={c}/><span className="grow">{name}<small>{about}</small></span><i className="knob"/></button>
export function Settings({profile,user,social,look}) {
  return <div className="page list-page settings"><Close back="back"/><main tabIndex="-1">
    <h1>Settings</h1>
    <h2>Play as</h2>
    <Cast n={profile.avatar} action={i=>'playAs:'+i} live/>
    <Action action="bird" className="meCard" aria-label="Customise your bird"><Avatar n={profile.avatar}/><span className="grow"><strong>{profile.name||'Your bird'}</strong><small>Hats, colours, titles</small></span><span className="chipKey"><Symbol name="Paintbrush" size={17}/>Customise</span></Action>
    <h2>You</h2>
    <div className="setGroup">
      <Row action="name" glyph="UserRound" c="#2874ee" name="Name" value={profile.name||'Not set'} aria-haspopup="dialog"/>
      <Row action="name" glyph="Search" c="#7a3be8" name="Username" value={social?.username?'@'+social.username:'Not set'} aria-haspopup="dialog"/>
      <Row action="place" glyph="MapPin" c="#e0428c" name="Your place on rankings" aria-haspopup="dialog"/>
    </div>
    <h2>Playing</h2>
    <div className="setGroup">
      <Switch id="sound" glyph={profile.sound?'Volume2':'VolumeX'} c="#f0681c" name="Sound" about="Taps, right answers and wins" on={profile.sound}/>
      <Switch id="reactions" glyph="Smile" c="#17976b" name="Reactions" about="See what opponents send you" on={profile.reactions}/>
    </div>
    <h2>Appearance</h2>
    <div className="themes" role="radiogroup" aria-label="Appearance">{[['system','Automatic'],['light','Light'],['dark','Dark']].map(([id,name])=><Action key={id} action={'mode:'+id} className={'theme '+id} role="radio" aria-checked={(look??'system')===id}><span aria-hidden="true"><i/><i/><i/></span>{name}</Action>)}</div>
    <h2>Account</h2>
    <div className="setGroup">{user?<Row action="account" glyph="ShieldCheck" c="#17976b" name="Signed in" value={user.name} aria-haspopup="dialog"/>:<Row action="account" glyph="CloudUpload" c="#2874ee" name="Save your progress" value="Sign in" aria-haspopup="dialog"/>}</div>
    <h2>Help</h2>
    <div className="setGroup">
      <Row action="rules" glyph="CircleHelp" c="#7a3be8" name="How to play" aria-haspopup="dialog"/>
      <Row href="/privacy/" glyph="Lock" c="#5d6472" name="Privacy policy"/>
      <Row href="/credits/" glyph="Paintbrush" c="#e0457b" name="Logo picture credits"/>
    </div>
    {/* Wording required by TMDB's terms. */}
    <p className="credit">Film and show posters from <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">TMDB</a>. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
    {/* Draft wording, for a lawyer to settle. It still needs an address for take-down requests. */}
    <p className="credit">Logos and brand names belong to their owners. They appear in Quizdash only as quiz questions. Quizdash is not connected with or endorsed by these brands.</p>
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

/** The colours each step turns the page, and how the bird takes it. The iPhone app has the same steps in OnboardingView.swift. */
export const welcomePaints=['Daily','Science','Music','World','Mixed']
const welcomeActs=[[],['proud','clap'],['wink'],['wow','jump'],['happy','dance']]
const points=[['Matches','Play anyone, live','Seven questions, about two minutes. Quicker right answers score more.'],
  ['Party','Go solo or bring friends','Play alone, send a challenge, or fill a party of up to eight.'],
  ['Streak','Keep a streak, win awards','Play each day, earn medals, and unlock things for your bird to wear.']]
const sayings=['','Here’s what we can do','What should I call you?','What do you like? Pick a few','Want to keep your progress?']

/** The first run: your bird says hello, shows what you can do, learns your name and what you like, and offers to save your progress. One button at the bottom of each. */
export function Welcome({profile,step=0,likes=[]}) {
  if(step===0)return <main className="start hello" tabIndex="-1">
    <DashWorld/>
    <div className="ground"><p>Welcome to Quizdash</p><h1>Quick quizzes,<br/>real rivals</h1><Action action="step:1" className="chunky">Get started</Action><Action action="account:back" className="quietly" aria-haspopup="dialog">I have an account</Action></div>
  </main>
  const [mood,move]=welcomeActs[step],{kind}=unpack(profile.avatar)
  return <main className={'intro step'+step} tabIndex="-1">
    <div className="introTop"><IconButton action={'step:'+(step-1)} glyph="ChevronLeft" size={24} label="Back"/><span role="progressbar" aria-label="Setting up" aria-valuemin={0} aria-valuemax={4} aria-valuenow={step}><Bar value={step*25}/></span></div>
    <div className="introBird"><LiveBird mood={mood} move={move} turn={step*10+kind} whole stay instead={<img src={asset(`art/${characters[kind].id}-3d.webp`)} alt=""/>}/></div>
    <Footing/>
    <h1 className="bubble">{sayings[step]}</h1>
    <div className="introBody" key={step}>
      {step===1&&<ul className="points">{points.map(([art,name,note])=><li key={art}><Drawing html={shape(art)}/><span><strong>{name}</strong>{note}</span></li>)}</ul>}
      {step===2&&<>
        <input id="hello" className="nameField" defaultValue={profile.name} maxLength="18" placeholder="Your name" aria-label="Your name" autoComplete="nickname" enterKeyHint="done"/>
        <h2>Pick your bird</h2>
        <div className="kinds" role="radiogroup" aria-label="Who you play as">{characters.map((c,i)=><Action key={c.id} action={'playAs:'+i} className="" role="radio" aria-checked={kind===i}><img src={asset(`art/${c.id}-3d.webp`)} alt=""/><strong>{c.name}</strong><small>{['Quick off the mark','Cool under pressure'][i]}</small></Action>)}</div>
        <div className="swatches" role="radiogroup" aria-label="Your bird’s colour">{palette(kind).map(([name,c],i)=><Action key={name} action={'hatch:'+i} className="" role="radio" aria-label={name} aria-checked={profile.avatar%MASCOTS===i} style={{'--c':c}}/>)}</div>
      </>}
      {step===3&&<div className="tastes">{families.map(n=><Action key={n} action={'like:'+n} className="" style={painted(n)} aria-pressed={likes.includes(n)}><Drawing html={shape(n)}/><b>{titled(n)}</b><i><Symbol name="Check" size={16}/></i></Action>)}</div>}
      {step===4&&<p className="keepNote">Sign in to keep your XP, awards and friends on every device, and in the iPhone app. You can also do this later.</p>}
    </div>
    {step===4?<div className="introEnd"><SignInButtons emailAction="account:email"/><Action action="step:5" className="quietly">Not now</Action></div>
      :<div className="introEnd"><Action action={'step:'+(step+1)} className="chunky white">{step===3&&!likes.length?'Skip':'Continue'}</Action></div>}
  </main>
}
