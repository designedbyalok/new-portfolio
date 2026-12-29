import React from 'react'
import {info,title} from '../public/lobby.js'
import {level} from '../public/progress.js'
import {tiers} from '../public/awards.js'
import {Action,Bar,Cover,familyOf,painted,Drawing,Close} from './ui'
import {badge} from './shapes'
import {Empty} from './home'
import {ordinal} from './rankings'

export const played = profile => Object.keys(profile.stats).filter(k=>info[k]&&profile.stats[k].xp>0).sort((a,b)=>profile.stats[b].xp-profile.stats[a].xp)
export const score = m => [m.players[m.me].score,m.players[1-m.me].score]
/** The awards you hold, best first. */
export const earnedAwards = profile => [...tiers].reverse().flatMap(tier=>played(profile).filter(id=>profile.stats[id].xp>=tier.xp).map(id=>({id,tier})))

export function TopicProgress({id,xp}) {
  const lv=level(xp)
  return <Action action={'topic:'+id} className="topicRow" style={painted(familyOf(id))}><Cover id={id}/><span className="about"><b>{title(id)}</b><Bar value={lv.progress}/></span><span className="lvl">Level {lv.number}</span></Action>
}
/** An award: the topic's picture in a rim that gets grander with each one. */
export function Badge({id,tier,xp=tier.xp}) {
  const left=tier.xp-xp
  return <Action action={'award:'+id+'.'+tier.xp} className={'badgeTile'+(left>0?' future':'')} style={painted(familyOf(id))} aria-label={`${tier.name}, ${title(id)}${left>0?`, ${left} XP to go`:''}`} aria-haspopup="dialog">
    <Drawing html={badge(id,tiers.indexOf(tier),tier.color)}/><b>{tier.name}</b><small>{left>0?left+' XP to go':title(id)}</small>
  </Action>
}

function Page({name,children}) {
  return <div className="page list-page"><Close back="back"/><main tabIndex="-1"><h1>{name}</h1>{children}</main></div>
}

const when = date => {
  const days=Math.round((new Date(date).setHours(0,0,0,0)-new Date().setHours(0,0,0,0))/86400000)
  return days>-7?new Intl.RelativeTimeFormat(undefined,{numeric:'auto'}).format(days,'day'):new Date(date).toLocaleDateString(undefined,{month:'short',day:'numeric'})
}
export function Match({m,i}) {
  const [mine,theirs]=score(m),them=m.players[1-m.me],how=mine>theirs?'win':mine<theirs?'loss':''
  return <Action action={'review:'+i} className="topicRow" style={painted(familyOf(m.topic))} aria-haspopup="dialog"><Cover id={m.topic}/><span className="about"><b>{title(m.topic)}</b><small>{m.party&&!m.party.teams?`Party, ${ordinal(m.party.place)} of ${m.party.of}`:them.name+(them.bot?' (bot)':'')} · {when(m.date)}</small></span>
    <span className={'tallyOf '+how} aria-label={`${mine>theirs?'Won':mine<theirs?'Lost':'Draw'}, ${mine} to ${theirs}`}><b>{mine}–{theirs}</b><small>{mine>theirs?'Won':mine<theirs?'Lost':'Draw'}</small></span></Action>
}
export function History({profile}) {
  return <Page name="Matches">{profile.history.length?profile.history.map((m,i)=><Match key={m.id} m={m} i={i}/>)
    :<Empty art="Mixed" title="No matches yet" action={<Action action="quick:random" className="pill primary">Play a quick match</Action>}>Your last 50 matches show up here, with every answer.</Empty>}</Page>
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
    {challenges===undefined?<p role="status">Loading…</p>:challenges===null?<Empty art="Challenges" title="Challenges didn’t load" action={<Action action="reloadChallenges" className="pill primary">Try again</Action>}>Check your connection.</Empty>:
    challenges.length?challenges.map(c=>{
      const [text,kind]=status(c),them=c.players.find(p=>p.seat!==c.you)
      return <Action key={c.id} action={'openChallenge:'+c.id} className="topicRow" style={painted(familyOf(c.topic))}><Cover id={c.topic}/><span className="about"><b>{title(c.topic)}</b><small>{them?.name??c.to?.name??(c.mode==='open'?'Next player on this topic':'Invite sent')} · {when(c.createdAt)}</small></span><span className={'tallyOf '+kind}><b>{text}</b></span></Action>
    }):<Empty art="Challenges" title="Play when it suits you both" action={<Action action="tab:topics" className="pill primary">Pick a topic</Action>}>You answer first. Your friend then gets the same questions and has a week to beat you.</Empty>}
  </Page>
}

export function AwardsPage({profile}) {
  const list=played(profile),got=earnedAwards(profile).length
  return <Page name="Awards">{list.length?<><p className="lead">{got?`You’ve earned ${got}.`:'Your first one is close.'} Every topic has {tiers.length}.</p>{list.map(id=><section key={id} className="awardTopic"><h2>{title(id)}</h2><div className="shelf">{tiers.map(t=><Badge key={t.xp} id={id} tier={t} xp={profile.stats[id].xp}/>)}</div></section>)}</>
    :<div className="empty"><div className="shelf">{tiers.map((t,i)=><Drawing key={t.xp} style={painted(familyOf(['flags','space','football','movies'][i]))} html={badge(['flags','space','football','movies'][i],i,t.color)}/>)}</div><h2>{tiers.length} awards in every topic</h2><p>Earn {tiers[0].xp} XP in any topic to collect your first.</p><Action action="tab:topics" className="pill primary">Pick a topic</Action></div>}</Page>
}
