import React,{useLayoutEffect,useState} from 'react'
import {createRoot,hydrateRoot} from 'react-dom/client'
import {flushSync} from 'react-dom'
import {App,Scenery,blank} from './app'
import {Drawer} from './profile'
import {AwardDetail,AccountPanel} from './account'
import {Dress} from './dress'
import {glass} from './glass'
import {PlacePicker} from './rankings'
import {Setup,Together} from './topic'
import {PlayerCard,ChallengeTopic,ChallengeWho,Username} from './friends'

/** Takes over the prerendered home page, then calls ready with a function that draws any later state. */
export function start(root,scenery,submit,ready) {
  const behind=createRoot(scenery)
  function Root() {
    const [s,set]=useState(blank)
    useLayoutEffect(()=>ready(next=>flushSync(()=>{set({...next});behind.render(<Scenery s={next}/>)})),[])
    return <App s={s} submit={submit}/>
  }
  hydrateRoot(root,<Root/>)
  glass()
}

// Small views inside dialogs.
const views={Drawer,AwardDetail,AccountPanel,Dress,PlacePicker,PlayerCard,ChallengeTopic,ChallengeWho,Username,Setup,Together}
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
