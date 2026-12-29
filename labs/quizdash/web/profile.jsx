import React from 'react'
import {asset,info,title,tone} from '../public/lobby.js'
import {level} from '../public/progress.js'
import {running,doneToday} from '../public/daily.js'
import {DailyRun} from './match'
import {tiers} from '../public/awards.js'
import {Symbol,Action,Avatar,Title,LevelRing,Bar,Cover,TopBar} from './ui'
import {overall,Empty,Footer} from './home'
import {ordinal} from './rankings'

const played = profile => Object.keys(profile.stats).filter(k=>info[k]&&profile.stats[k].xp>0).sort((a,b)=>profile.stats[b].xp-profile.stats[a].xp)
const score = m => [m.players[m.me].score,m.players[1-m.me].score]

/** Who you are, how you are doing, and the way to everything that is not a quiz. */
export function Drawer({profile,user,turns,requests}) {
  const lv=overall(profile),days=running(profile.daily),best=played(profile).slice(0,4)
  const wins=profile.history.filter(m=>score(m)[0]>score(m)[1]).length
  const run=Math.max(0,...profile.history.map(m=>m.streak??0))
  const row=(action,glyph,name,color,badge)=><Action action={action} className="drawerRow"><i style={{background:color}}><Symbol name={glyph} size={18}/></i>{name}{badge?<b>{badge}</b>:null}</Action>
  return <>
    <Action action="profile" className="bigRing" aria-label="Dress up Dash and change your name"><LevelRing n={profile.avatar} progress={lv.progress}/><i><Symbol name="Pencil" size={16}/></i></Action>
    <h2 id="drawerName">{profile.name||'Player'}</h2>
    <Title n={profile.avatar}/>
    <p>Level {lv.number} · {100-lv.progress} XP to level {lv.number+1}</p>
    <dl className="stats glass">{[[profile.history.length,'Matches'],[wins,'Wins'],[run,'Best run']].map(([n,name])=><div key={name}><dd>{n}</dd><dt>{name}</dt></div>)}</dl>
    {days>0&&<DailyRun days={days} played={doneToday(profile.daily)}/>}
    {!user&&<Action action="account" className="saveCard glass" glyph="CloudUpload" size={24}><span><strong>Save your progress</strong><small>Sign in to keep your XP everywhere</small></span></Action>}
    <div className="drawerRows">
      {row('view:friends','Users','Friends','linear-gradient(#3ccf7c,#12934f)',requests)}
      {row('view:challenges','Send','Challenges','linear-gradient(#35a8ff,#0a78e8)',turns)}
      {row('ranks:all','Trophy','Rankings','linear-gradient(#8f7bff,#5b3fe0)')}
      {row('view:awards','Medal','Awards','linear-gradient(#ffab4b,#e8750c)')}
      {row('view:history','Clock3','Match history','linear-gradient(#cf62f2,#9d2fc8)')}
      {row('profile','Paintbrush','Your Dash','linear-gradient(#ff5c81,#dc2352)')}
      {user&&row('account','UserRound','Account','linear-gradient(#35b9b5,#0f8481)')}
    </div>
    {best.length>0&&<div className="best"><h3>Your best topics</h3>{best.map(id=><TopicProgress key={id} id={id} xp={profile.stats[id].xp}/>)}</div>}
    <Footer/>
  </>
}

function TopicProgress({id,xp}) {
  const lv=level(xp)
  return <div className="progressRow" style={tone(id)}><Cover id={id}/><span className="grow"><span className="between"><strong>{title(id)}</strong><small>Lv {lv.number}</small></span><Bar value={lv.progress}/></span></div>
}

function Page({name,children}) {
  return <div className="page list-page"><TopBar back="back"/><main tabIndex="-1"><h1>{name}</h1>{children}</main></div>
}

const when = date => {
  const days=Math.round((new Date(date).setHours(0,0,0,0)-new Date().setHours(0,0,0,0))/86400000)
  return days>-7?new Intl.RelativeTimeFormat(undefined,{numeric:'auto'}).format(days,'day'):new Date(date).toLocaleDateString(undefined,{month:'short',day:'numeric'})
}
export function History({profile}) {
  return <Page name="Match history">{profile.history.length?<div className="list glass">{profile.history.map((m,i)=>{
    const [mine,theirs]=score(m),them=m.players[1-m.me]
    return <Action key={m.id} action={'review:'+i} className="row"><Cover id={m.topic}/><span className="grow"><strong>{title(m.topic)}</strong><small>{m.party&&!m.party.teams?`Party · ${ordinal(m.party.place)} of ${m.party.of}`:them.name+(them.bot?' (bot)':'')} · {when(m.date)}</small></span>
      <b className={mine>theirs?'win':mine<theirs?'loss':''} aria-label={`${mine>theirs?'Won':mine<theirs?'Lost':'Draw'}, ${mine} to ${theirs}`}>{mine}–{theirs}</b></Action>
  })}</div>:<Empty glyph="Zap" title="No matches yet" action={<Action action="quick:random" glyph="Play" fill className="pill primary">Play a quick match</Action>}>Your last 50 matches on this device appear here.</Empty>}</Page>
}

const status = c => {
  const me=c.players.find(p=>p.seat===c.you),them=c.players.find(p=>p.seat!==c.you)
  switch(c.status) {
    case 'play': return ['Your turn','turn']
    case 'join': return ['Your turn','turn']
    case 'open': return [c.to?.declined?'Declined':c.mode==='open'?'Waiting for a player':'Not accepted yet','']
    case 'waiting': return [`Waiting for ${them?.name??'them'}`,'']
    case 'done': return [`${me.score}–${them.score}`,me.score>them.score?'win':me.score<them.score?'loss':'']
    default: return ['Expired','']
  }
}
export function Challenges({challenges}) {
  return <Page name="Challenges">
    <p className="lead">You both get the same questions and ten seconds each, whenever it suits you. Challenges last a week.</p>
    {challenges===undefined?<p role="status">Loading…</p>:challenges===null?<Empty glyph="Send" title="Challenges didn’t load" action={<Action action="reloadChallenges" className="pill glass">Try again</Action>}>Check your connection.</Empty>:
    challenges.length?<div className="list glass">{challenges.map(c=>{
      const [text,kind]=status(c),them=c.players.find(p=>p.seat!==c.you)
      return <Action key={c.id} action={'openChallenge:'+c.id} className="row"><Cover id={c.topic}/><span className="grow"><strong>{title(c.topic)}</strong><small>{them?.name??c.to?.name??(c.mode==='open'?'Next player on this topic':'Invite sent')} · {when(c.createdAt)}</small></span><b className={kind}>{text}</b></Action>
    })}</div>:<Empty glyph="Send" title="No challenges yet" action={<Action action="back" className="pill primary">Pick a topic</Action>}>Open a topic and choose Challenge. You play first, then a friend gets the same questions.</Empty>}
  </Page>
}

export function AwardsPage({profile}) {
  const list=played(profile)
  return <Page name="Awards">{list.length?list.map(id=><section key={id} className="awardTopic glass"><TopicProgress id={id} xp={profile.stats[id].xp}/><div className="medals">{tiers.map(t=><Medal key={t.xp} id={id} tier={t} profile={profile}/>)}</div></section>)
    :<div className="empty"><div className="samples">{tiers.map(t=><img key={t.xp} src={asset('art/award-'+t.xp+'.webp')} alt=""/>)}</div><h2>{tiers.length} awards to win in every topic</h2><p>Earn {tiers[0].xp} XP in any topic to collect your first.</p></div>}</Page>
}
export function Medal({id,tier,profile}) {
  const left=tier.xp-(profile.stats[id]?.xp??0)
  return <Action action={'award:'+id+'.'+tier.xp} className={'medal'+(left>0?' future':'')} style={{'--tone':tier.color}}>
    <img src={asset('art/award-'+tier.xp+'.webp')} alt="" width="64" height="64" loading="lazy"/><span><strong>{tier.name}</strong><small>{left>0?left+' XP to go':tier.xp+' XP'}</small></span>
  </Action>
}
export {Avatar}
