import React from 'react'
import {info,title} from '../public/lobby.js'
import {looks,pack} from '../public/looks.js'
import {Symbol,Avatar} from './ui'

export const categoryOf = id => info[id]?.category

/** What earns an item, in a few words. */
export function rule({need}) {
  if(!need) return 'Yours from the start'
  if(need.gifts) return `Open ${need.gifts} ${need.gifts===1?'gift':'gifts'} from daily goals`
  if(need.days) return `Play ${need.days} days in a row`
  return `Earn ${need.xp.toLocaleString()} XP ${need.topic?'in '+title(need.topic):need.category?'in '+need.category:'across all topics'}`
}

/** Items just earned, as 'head.3'. */
export function NewItems({items}) {
  if(!items?.length) return null
  return <div className="newItems">{items.map(key=>{
    const [part,i]=key.split('.'),item=looks[part][i]
    return item&&<button key={key} type="button" data-do={'dress:'+part} className="newItem glass">
      {part==='title'?<span className="titleMark"><Symbol name="Sparkles" size={22}/></span>:<Avatar n={pack({[part]:+i})}/>}
      <span className="grow"><strong>{part==='title'?`New title: ${item.name}`:`New: ${item.name}`}</strong><small>Tap to {part==='title'?'use':'try'} it</small></span><Symbol name="ChevronRight" size={18}/>
    </button>
  })}</div>
}
