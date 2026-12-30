import React from 'react'
import {info} from '../public/lobby.js'
import {Home,Topics,Category,picked} from './home'
import {familyOf} from './ui'
import {Topic} from './topic'
import {Challenges,History} from './profile'
import {AwardsPage} from './awards'
import {Match} from './match'
import {Bout} from './bout'
import {Challenge} from './challenge'
import {Learn,Subject,Path,Unit,Lesson,pathFamily} from './learn'
import {findUnit} from './lesson.js'
import {blankLearn} from '../public/learn.js'
import {Rankings} from './rankings'
import {Friends} from './friends'
import {Player} from './player'
import {Profile,BirdEditor,Settings,Welcome,welcomePaints} from './me'

/** What a new visitor sees. The home page is prerendered from exactly this. */
export const blank = () => ({
  view:{name:'home'}, size:7, difficulty:'climb', turns:0, learn:{}, lesson:null, details:null, quiz:null, leaders:null, person:null, board:{scope:'world',period:'week',topic:'all',by:'players'},
  profile:{name:'',avatar:0,sound:true,reactions:true,saved:[],earned:{},stats:{},history:[],seen:{}}
})
/** The screens in your own bird's colours, and which bird that is. */
export const birdOn = s => inMatch(s)?null:s.view.name==='bird'?s.trying??s.profile.avatar:s.view.name==='profile'?s.profile.avatar:s.view.name==='player'?s.person?.avatar??0:null
/** Looking for a stranger: still in the colours of home. */
export const meeting = s => !s.duel&&(s.game?s.game.mode==='random'&&s.game.phase==='waiting':!!s.connecting&&s.mode==='random')
/** Finding a rival or counting down against one: the page is plain and the two birds bring the colour. */
export const bouting = s => meeting(s)||!s.duel&&s.game?.phase==='ready'&&!['party','solo'].includes(s.game.mode)
/** The category whose colour fills the page, or nothing for the plain pages. */
export function tint(s) {
  if(s.lesson)return s.lesson.path?pathFamily(s.lesson.path):'Mixed'
  if(s.duel) {
    if(s.duel.learn)return pathFamily(s.duel.learn.path)
    const playing=['question','reveal'].includes(s.duel.stage)&&s.duel.turn
    return playing?familyOf(playing.question.topic):s.duel.daily?'Daily':familyOf(s.duel.topic)
  }
  // A mixed match takes the colour of each question.
  if(inMatch(s))return familyOf(s.game?.question?.topic??s.game?.topic??s.topic)
  const {name,id}=s.view
  return name==='home'?picked(s).family:name==='topic'?familyOf(id):name==='category'?id:name==='subject'?'Lifestyle':name==='path'?pathFamily(id):name==='unit'?pathFamily(findUnit(s.learn.index,id)?.path.id):name==='rankings'?'Rankings':name==='welcome'?welcomePaints[s.step??0]:null
}
export const inMatch = s => !!(s.duel||s.lesson||s.game||s.connecting)

export function App({s,submit}) {
  if(s.lesson)return <Lesson {...s} submit={submit}/>
  if(s.duel)return <Challenge duel={s.duel} profile={s.profile} submit={submit}/>
  if(bouting(s))return <Bout {...s} topic={s.game?.topic??s.topic} size={s.game?.size??s.wanted}/>
  if(s.game||s.connecting)return <Match {...s} submit={submit}/>
  const {name,id,q}=s.view,progress={...blankLearn(),...s.profile.learn}
  switch(name) {
    case 'topic': return <Topic key={id} id={id} {...s} notice={s.notice} details={s.details?.[id]}/>
    case 'category': return <Category key={id} name={id} {...s}/>
    case 'topics': return <Topics q={q} searching={s.view.searching} {...s}/>
    case 'learn': return <Learn learn={s.learn} progress={progress}/>
    case 'subject': return <Subject key={id} id={id} learn={s.learn} progress={progress}/>
    case 'path': return <Path key={id} id={id} learn={s.learn} progress={progress}/>
    case 'unit': return <Unit key={id} id={id} learn={s.learn} progress={progress}/>
    case 'challenges': return <Challenges {...s}/>
    case 'rankings': return <Rankings {...s}/>
    case 'friends': return <Friends {...s}/>
    case 'player': return <Player key={id} {...s}/>
    case 'history': return <History {...s}/>
    case 'awards': return <AwardsPage {...s}/>
    case 'profile': return <Profile {...s}/>
    case 'bird': return <BirdEditor {...s}/>
    case 'settings': return <Settings {...s}/>
    case 'welcome': return <Welcome {...s}/>
    default: return <Home {...s}/>
  }
}
