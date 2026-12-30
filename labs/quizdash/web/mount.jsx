import React,{useLayoutEffect,useState} from 'react'
import {createRoot,hydrateRoot} from 'react-dom/client'
import {flushSync} from 'react-dom'
import {App,blank} from './app'
import {EditName} from './me'
import {Week} from './home'
import {Gift} from './gift'
import {AccountPanel} from './account'
import {AwardDetail,Prize} from './awards'
import {Ask} from './ask'
import {glass} from './glass'
import {liveCrayons} from './live-crayon'
import {PlacePicker} from './rankings'
import {Choose} from './choose'
import {Setup,Together,WarmUp} from './topic'
import {PlayerCard,ChallengeTopic,ChallengeWho,AddFriend} from './friends'

/** Takes over the prerendered home page, then calls ready with a function that draws any later state. */
export function start(root,submit,ready) {
  function Root() {
    const [s,set]=useState(blank)
    useLayoutEffect(()=>ready(next=>flushSync(()=>set({...next}))),[])
    return <App s={s} submit={submit}/>
  }
  hydrateRoot(root,<Root/>)
  glass()
  liveCrayons()
}

// Small views inside dialogs.
const views={Ask,EditName,Week,AddFriend,AwardDetail,AccountPanel,PlacePicker,Choose,PlayerCard,ChallengeTopic,ChallengeWho,Setup,Together,WarmUp,Gift,Prize}
const mounted=new Map()
export function mount(selector,name,props){
  const node=document.querySelector(selector)
  if(!node)return
  const View=views[name]
  if(!mounted.has(node))mounted.set(node,createRoot(node))
  flushSync(()=>mounted.get(node).render(<View {...props}/>))
}
export function clear(container){
  for(const [node,root] of [...mounted].reverse()) if(container.contains(node)){
    root.unmount()
    mounted.delete(node)
  }
}
