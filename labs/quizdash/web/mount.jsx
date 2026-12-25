import React from 'react'
import {createRoot} from 'react-dom/client'
import {flushSync} from 'react-dom'
import {Lobby,Library,Awards,AwardDetail,AccountPanel} from './views'
import {AnswerControl} from './inputs'
const views={AnswerControl,Lobby,Library,Awards,AwardDetail,AccountPanel}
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
