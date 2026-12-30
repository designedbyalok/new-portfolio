import React,{useState} from 'react'
import {tiers,feats,featProgress,held,courseKey,courseProgress} from '../public/awards.js'
import courses from '../content/learn/courses.json'
import {asset,info,title,titled} from '../public/lobby.js'
import {Action,Bar,Cover,familyOf,painted,Close,Symbol} from './ui'
import {Confetti} from './match'

export const played = profile => Object.keys(profile.stats).filter(k=>info[k]&&profile.stats[k].xp>0).sort((a,b)=>profile.stats[b].xp-profile.stats[a].xp)
/** Every award held, newest first. */
export const holding = profile => held(profile,id=>!!info[id],courses)

/** What an award's key stands for, and how far a player is toward it. */
export function about(key,profile) {
  const [id,n]=key.split('.')
  if(id.startsWith('feat-')){
    const feat=feats.find(f=>'feat-'+f.id===id),state=featProgress(feat,profile)
    return {key,name:titled(feat.name),look:feat.id,color:feat.color,...state,counted:!!feat.need,note:state.done?feat.won:feat.how+'.',left:feat.need&&!state.done?`${state.have} of ${state.need}`:feat.how}
  }
  if(id.startsWith('course-')){
    const course=courses.find(c=>'course-'+c.id===id),{have,need,done}=courseProgress(course,profile)
    return {key,name:course.title,look:id,color:course.color,course:course.id,have,need,done,counted:true,
      note:done?'You finished the course and passed every unit check.':'Pass every unit check in this course.',left:`${have} of ${need}`}
  }
  const tier=tiers.find(t=>t.xp===+n),xp=profile.stats[id]?.xp??0,done=xp>=tier.xp
  return {key,name:titled(tier.name),look:tier.xp,color:tier.color,topic:id,have:Math.min(xp,tier.xp),need:tier.xp,done,counted:true,
    note:done?`You earned ${n} XP in ${title(id)}.`:`Earn ${tier.xp-xp} more XP in ${title(id)}.`,left:done?title(id):tier.xp-xp+' XP to go'}
}
// The outlines a medal can have, in a 100 by 100 box. A wavy ring is a circle whose edge rises and falls `n` times.
const wavy=(n,r,depth)=>Array.from({length:180},(_,i)=>{ const t=i/180*Math.PI*2,k=r+depth*Math.cos(n*t); return (i?'L':'M')+(50+k*Math.sin(t)).toFixed(1)+' '+(50-k*Math.cos(t)).toFixed(1) }).join('')+'z'
const sided=(n,r,turn=0)=>Array.from({length:n},(_,i)=>{ const t=(i/n+turn)*Math.PI*2; return (i?'L':'M')+(50+r*Math.sin(t)).toFixed(1)+' '+(50-r*Math.cos(t)).toFixed(1) }).join('')+'z'
const outlines={round:wavy(1,44,0),scallop:wavy(12,42,2.4),flower:wavy(8,40.5,3.8),burst:wavy(22,43,1.5),hex:sided(6,43),oct:sided(8,43.5,1/16),
  shield:'M50 7C63 14 76 16 88 16C88 50 80 76 50 93C20 76 12 50 12 16C24 16 37 14 50 7z'}
// Which outline each award is struck on.
const struck={15:'round',100:'scallop',400:'hex',900:'burst',win:'shield',perfect:'oct',week:'flower',friend:'scallop',explorer:'round',party:'hex'}
/** The metal under an award: an outline with a thick edge, a raised face and a pressed-in well where the shape sits. */
const Plate=({look})=>{ const d=outlines[struck[look]??'round']; return <svg className="plate" viewBox="-4 -4 108 114" aria-hidden="true">
  <path className="edge" d={d} transform="translate(0 6)"/><path className="face" d={d}/><path className="well" d={d} transform="translate(50 50) scale(.74) translate(-50 -50)"/>
  <path className="gloss" d="M22 40C24 26 34 17 48 15C38 21 30 29 27 41z"/></svg> }
/** The award itself: its shape set into a medal. One you're working toward is plain metal, and its colour rises as you get closer. `tone` colours the medal. */
export function Medal({look,share=1,topic,tone}) {
  // A course's medal is one whole drawing, ribbon and all.
  const src=asset(`art/medal-${look}.webp`),whole=String(look).startsWith('course-')
  return <span className={'medal'+(share<1?' clay':'')+(whole?' whole':'')} style={tone?{'--tone':tone}:undefined} aria-hidden="true">
    {!whole&&<Plate look={look}/>}
    <img src={src} width="480" height="480" alt="" draggable="false"/>
    {share>0&&share<1&&<img className="risen" src={src} width="480" height="480" alt="" draggable="false" style={{clipPath:`inset(${100-share*100}% 0 0 0)`}}/>}
    {topic&&<Cover id={topic}/>}</span>
}
const shareOf = a => a.done?1:a.counted?a.have/a.need:0
export function Award({id,profile,chip}) {
  const a=about(id,profile)
  return <Action action={'award:'+id} className={'awardBtn'+(a.done?'':' ahead')} style={{'--tone':a.color}} aria-label={`${a.name}${a.topic?', '+title(a.topic):''}. ${a.done?'Earned':a.left}`} aria-haspopup="dialog">
    <span className="disc"><Medal look={a.look} share={shareOf(a)} topic={chip&&a.topic} tone={a.color}/></span><b>{a.name}</b><small>{a.done?(chip&&a.topic?a.left:a.course&&chip?'Course finished':'Earned'):a.topic?`${a.need-a.have} to go`:a.counted?a.left:'Not yet'}</small></Action>
}
/** Awards in a tidy grid: each in its own tile, on a round badge that takes its colour once it is won. */
export const Ledge=({ids,profile,chip})=><div className="ledge" style={{'--n':ids.length}}>{ids.map(id=><Award key={id} id={id} profile={profile} chip={chip}/>)}</div>

/** The award a player is closest to. */
export function nextAward(profile) {
  const ahead=[...played(profile).flatMap(id=>{const t=tiers.find(t=>t.xp>profile.stats[id].xp);return t?[id+'.'+t.xp]:[]}),...feats.filter(f=>f.need).map(f=>'feat-'+f.id+'.1'),...courses.map(c=>courseKey(c.id))].map(k=>about(k,profile)).filter(a=>!a.done&&a.have>0)
  return ahead.sort((a,b)=>b.have/b.need-a.have/a.need)[0]??(featProgress(feats[0],profile).done?undefined:about('feat-win.1',profile))
}
export function NextUp({profile}) {
  const a=nextAward(profile)
  return a?<Action action={'award:'+a.key} className="nextUp" style={{'--tone':a.color}} aria-haspopup="dialog">
    <span className="grow"><small>Next award</small><strong>{a.name}</strong><span>{a.topic?`${a.left} in ${title(a.topic)}`:a.course?`${a.left} unit checks passed`:a.counted?`${a.note.slice(0,-1)}, ${a.left} so far`:a.note}</span>{a.counted&&<Bar value={a.have/a.need*100}/>}</span><Medal look={a.look} share={shareOf(a)} tone={a.color}/></Action>:null
}
export function AwardsPage({profile}) {
  const topics=played(profile),got=holding(profile).length,mine=feats.map(f=>'feat-'+f.id+'.1')
  return <div className="page list-page awards"><Close back="back"/><main tabIndex="-1">
    <h1>Awards</h1><p className="lead">{got?`You’ve won ${got} so far.`:'Your first award is waiting.'}</p>
    <NextUp profile={profile}/>
    <section><h2><span className="grow">How You Play</span><small>{mine.filter(id=>about(id,profile).done).length} of {mine.length}</small></h2><Ledge ids={mine} profile={profile}/></section>
    <section><h2><span className="grow">Courses</span><small>{courses.filter(c=>courseProgress(c,profile).done).length} of {courses.length}</small></h2><Ledge ids={courses.map(c=>courseKey(c.id))} profile={profile}/></section>
    {topics.length?topics.map(id=><section key={id}><h2 className="topicHead"><Cover id={id}/><span className="grow">{title(id)}</span><small>{tiers.filter(t=>profile.stats[id].xp>=t.xp).length} of {tiers.length}</small></h2>
      <Ledge ids={tiers.map(t=>id+'.'+t.xp)} profile={profile}/></section>)
    :<section><h2>In Every Topic</h2><div className="ledge" style={{'--n':4}}>{tiers.map(t=><span key={t.xp} className="awardBtn ahead"><span className="disc"><Medal look={t.xp} share={0} tone={t.color}/></span><b>{titled(t.name)}</b><small>{t.xp} XP</small></span>)}</div><Action action="tab:topics" className="pill primary">Pick a topic</Action></section>}
  </main></div>
}

/** A course's medal, big, on two cords from the top of the screen. */
export const CourseMedal=({id})=><span className="swings"><Medal look={'course-'+id}/></span>

/** Leans toward the finger, like something you're holding. */
const lean=e=>{ const r=e.currentTarget.getBoundingClientRect(),s=e.currentTarget.style; s.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*46+'deg'); s.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*38+'deg') }
const rest=e=>{ for(const k of ['--rx','--ry']) e.currentTarget.style.removeProperty(k) }
const Stand=({a,className=''})=><div className={'medalStand '+className} style={{'--tone':a.color}} onPointerMove={lean} onPointerLeave={rest} onPointerUp={rest} onPointerCancel={rest}>{a.done&&<i className="rays"/>}<span className={a.course&&a.done?'swings':undefined}><Medal look={a.look} share={shareOf(a)} topic={a.topic} tone={a.color}/></span></div>

export function AwardDetail({profile,id}) {
  const a=about(id,profile),date=profile.earned?.[id]
  return <div className="awardDetail"><Stand a={a}/>
    <h2>{a.name}</h2><p>{a.note}</p>
    {a.done?date&&<small>{new Date(date).toLocaleDateString(undefined,{dateStyle:'long'})}</small>:a.counted&&<div className="toward"><Bar value={a.have/a.need*100}/><small>{a.have} of {a.need}{a.topic?' XP':a.course?' unit checks passed':''}</small></div>}
    {a.done?<Action action={'shareAward:'+id} glyph="Share2" className="pill primary">Share award</Action>:<Action action={a.course?'path:'+a.course:a.topic?'topic:'+a.topic:id==='feat-party.1'?'tab:friends':id==='feat-friend.1'?'tab:friends':'tab:topics'} className="pill primary">{a.course?a.have?'Carry on':'Open the course':a.topic?'Play '+title(a.topic):/party|friend/.test(id)?'Play with friends':'Pick a topic'}</Action>}
    <input id="awardCopy" aria-label="Award link" hidden readOnly/>
  </div>
}
/** The moment you win one, or several in turn. */
export function Prize({profile,ids}) {
  const [at,go]=useState(0),a=about(ids[at],profile),last=at===ids.length-1
  return <div className="prize"><Confetti key={'c'+at}/>
    <Stand key={at} a={a} className="lands"/>
    <h2 role="status">{a.name}</h2><p>{a.note}</p>
    {last?<Action action="close" className="pill primary">Add to my awards</Action>:<button type="button" data-do="tap" className="pill primary" onClick={()=>go(at+1)}>Next award</button>}
    <Action action={'shareAward:'+ids[at]} className="quietly"><Symbol name="Share2" size={17}/>Share</Action>
    <input id="awardCopy" aria-label="Award link" hidden readOnly/>
  </div>
}
/** What a game won, on its results. */
export const Won=({ids,profile})=>ids?.length>0?<Ledge ids={ids.slice(0,4)} profile={profile} chip/>:null
