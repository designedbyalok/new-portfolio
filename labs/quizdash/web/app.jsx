import React from 'react'
import {info} from '../public/lobby.js'
import {Home,Meet,Topics,Category,picked} from './home'
import {familyOf} from './ui'
import {Topic} from './topic'
import {Challenges,History,AwardsPage} from './profile'
import {Match,VersusBackdrop} from './match'
import {Challenge} from './challenge'
import {Rankings} from './rankings'
import {Friends} from './friends'
import {Profile,BirdEditor,Settings,Welcome} from './me'

/** What a new visitor sees. The home page is prerendered from exactly this. */
export const blank = () => ({
  view:{name:'home'}, size:7, difficulty:'climb', turns:0, details:null, quiz:null, leaders:null, board:{scope:'world',period:'week',topic:'all',by:'players'},
  profile:{name:'',avatar:0,sound:true,reactions:true,saved:[],earned:{},stats:{},history:[],seen:{}}
})
/** The screens in your own bird's colours, and which bird that is. */
export const birdOn = s => inMatch(s)?null:s.view.name==='bird'?s.trying??s.profile.avatar:s.view.name==='profile'||s.view.name==='welcome'&&s.step===1?s.profile.avatar:null
/** Looking for a stranger: still in the colours of home. */
export const meeting = s => !s.duel&&(s.game?s.game.mode==='random'&&s.game.phase==='waiting':!!s.connecting&&s.mode==='random')
/** The category whose colour fills the page, or nothing for the plain pages. */
export function tint(s) {
  if(meeting(s))return familyOf(s.game?.topic??s.topic)
  if(s.duel) {
    const playing=['question','reveal'].includes(s.duel.stage)&&s.duel.turn
    return playing?familyOf(playing.question.topic):s.duel.daily?'Daily':familyOf(s.duel.topic)
  }
  // A mixed match takes the colour of each question.
  if(inMatch(s))return familyOf(s.game?.question?.topic??s.game?.topic??s.topic)
  const {name,id}=s.view
  return name==='home'?picked(s).family:name==='topic'?familyOf(id):name==='category'?id:name==='rankings'?'Rankings':name==='welcome'&&!s.step?'Mixed':null
}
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
    case 'profile': return <Profile {...s}/>
    case 'bird': return <BirdEditor {...s}/>
    case 'settings': return <Settings {...s}/>
    case 'welcome': return <Welcome {...s}/>
    default: return <Home {...s}/>
  }
}

/** Behind the page, so it can run on under the browser's bars. */
export const Scenery = ({s}) => s.game?.phase==='ready'&&s.game.mode!=='party'?<VersusBackdrop/>:null
