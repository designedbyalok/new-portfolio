import React from 'react'
import {info} from '../public/lobby.js'
import {Home,Meet,Topics,Category,picked} from './home'
import {familyOf} from './ui'
import {Topic,Backdrop} from './topic'
import {Challenges,History,AwardsPage} from './profile'
import {Match,VersusBackdrop} from './match'
import {Challenge} from './challenge'
import {Rankings} from './rankings'
import {Friends} from './friends'

/** What a new visitor sees. The home page is prerendered from exactly this. */
export const blank = () => ({
  view:{name:'home'}, size:7, difficulty:'climb', turns:0, details:null, quiz:null, board:{scope:'country',period:'week',topic:'all'},
  profile:{name:'',avatar:0,sound:true,reactions:true,saved:[],earned:{},stats:{},history:[],seen:{}}
})
/** Looking for a stranger: still in the colours of home. */
export const meeting = s => !s.duel&&(s.game?s.game.mode==='random'&&s.game.phase==='waiting':!!s.connecting&&s.mode==='random')
/** The category whose colour fills the page, or nothing for the plain pages. */
export function tint(s) {
  if(meeting(s))return familyOf(s.game?.topic??s.topic)
  if(inMatch(s))return null
  const {name,id}=s.view
  return name==='home'?picked(s).family:name==='topic'?familyOf(id):name==='category'?id:null
}
export const inScene = s => !!(s.duel||s.game||s.connecting)&&!meeting(s)
export const inMatch = s => !!(s.duel||s.game||s.connecting)

export function App({s,submit}) {
  if(s.duel)return <Challenge duel={s.duel} profile={s.profile} submit={submit}/>
  if(meeting(s))return <Meet topic={s.game?.topic??s.topic} size={s.game?.size??s.wanted} searching={!!s.game}/>
  if(s.game||s.connecting)return <Match {...s} submit={submit}/>
  const {name,id,q}=s.view
  switch(name) {
    case 'topic': return <Topic key={id} id={id} {...s} notice={s.notice} details={s.details?.[id]}/>
    case 'category': return <Category key={id} name={id} {...s}/>
    case 'topics': return <Topics q={q} {...s}/>
    case 'challenges': return <Challenges {...s}/>
    case 'rankings': return <Rankings {...s}/>
    case 'friends': return <Friends {...s}/>
    case 'history': return <History {...s}/>
    case 'awards': return <AwardsPage {...s}/>
    default: return <Home {...s}/>
  }
}

/** Behind the page, so it can run on under the browser's bars. */
export function Scenery({s}) {
  if(!inScene(s))return null
  if(s.game?.phase==='ready'&&s.game.mode!=='party')return <VersusBackdrop game={s.game}/>
  const duelling=s.duel&&['question','reveal','finished'].includes(s.duel.stage)
  const id=s.duel?(duelling&&s.duel.turn?.question.topic||s.duel.topic):s.game?(s.game.question?.topic??s.game.topic):s.connecting?s.topic:s.view.id
  const quiet=duelling||s.game&&(s.game.mode==='party'||['play','reveal','end'].includes(s.game.phase))
  return <Backdrop key={id+!!quiet} id={info[id]?id:null} quiet={quiet}/>
}
