import React,{useState} from 'react'
import {asset,info,title} from '../public/lobby.js'
import {looks,pack,unpack,progressTo,MASCOTS} from '../public/looks.js'
import {Symbol,Avatar} from './ui'

export const categoryOf = id => info[id]?.category
const tabs = {mascot:'Dash',head:'Headwear',eyes:'Glasses',back:'Background',title:'Title'}

/** What earns an item, in a few words. */
export function rule({need}) {
  if(!need) return 'Yours from the start'
  if(need.days) return `Play ${need.days} days in a row`
  return `Earn ${need.xp.toLocaleString()} XP ${need.topic?'in '+title(need.topic):need.category?'in '+need.category:'across all topics'}`
}

/** Try things on, then wear what you have earned. The form around it saves the hidden avatar value. */
export function Dress({profile,start='mascot'}) {
  const [tab,setTab]=useState(start)
  const [worn,setWorn]=useState(()=>unpack(profile.avatar))
  // A locked item can be tried on, but it is never saved.
  const [trying,setTrying]=useState(null)
  const shown={...worn,...(trying&&{[trying.part]:trying.i})}
  // Anything already worn stays yours, even if this device hasn't caught up with your XP.
  const saved=unpack(profile.avatar)
  const goal=(part,i)=>saved[part]===i?{done:true}:progressTo(looks[part][i],profile,categoryOf)
  const choose=(part,i)=>{
    if(part==='mascot'||goal(part,i).done) { setTrying(null); setWorn({...worn,[part]:i}) }
    else setTrying({part,i})
  }
  const at=part=>shown[part]
  const item=tab!=='mascot'?looks[tab][at(tab)]:null
  const state=item&&goal(tab,at(tab))
  const picture=(part,i)=>part==='mascot'?<Avatar n={pack({...shown,mascot:i,title:0})}/>
    :part==='title'?null
    :!i?<span className="nothing"><Symbol name="X" size={22}/></span>
    :<Avatar n={pack({...(part==='back'?{}:{back:0}),mascot:shown.mascot,[part]:i})}/>
  const list=tab==='mascot'?Array.from({length:MASCOTS},(_,i)=>i):looks[tab].map((_,i)=>i)
  return <div className="dress">
    <input type="hidden" name="avatar" value={pack(worn)}/>
    <div className="dressed"><Avatar n={pack(shown)}/><p>{looks.title[shown.title]?.name??' '}</p></div>
    <div className="dressTabs" role="group" aria-label="What to change">{Object.entries(tabs).map(([id,name])=><button key={id} type="button" aria-pressed={tab===id} onClick={()=>{setTab(id);setTrying(null)}}>{name}</button>)}</div>
    <div className={'wardrobe'+(tab==='title'?' words':'')} role="radiogroup" aria-label={tabs[tab]}>{list.map(i=>{
      const it=tab==='mascot'?null:looks[tab][i],locked=tab!=='mascot'&&!goal(tab,i).done
      const name=tab==='mascot'?'Dash '+(i+1):it?.name??'None'
      return <button key={tab+i} type="button" role="radio" aria-checked={at(tab)===i} aria-label={name+(locked?'. Locked. '+rule(it):'')} className={locked?'locked':''} onClick={()=>choose(tab,i)}>
        {picture(tab,i)}{tab!=='mascot'&&<span>{name}</span>}{locked&&<i><Symbol name="Lock" size={12}/></i>}
      </button>
    })}</div>
    <p className="earn" role="status">{!item?tab==='mascot'?'Pick a mascot and its color.':tab==='title'?'A title shows under your name.':'Nothing on.'
      :state.done?<><strong>{item.name}</strong> is yours.</>
      :<><strong>{item.name}</strong> is locked. {rule(item)}. <span>{state.have.toLocaleString()} of {state.need.toLocaleString()} so far</span></>}</p>
  </div>
}

/** Items just earned, as 'head.3'. */
export function NewItems({items}) {
  if(!items?.length) return null
  return <div className="newItems">{items.map(key=>{
    const [part,i]=key.split('.'),item=looks[part][i]
    return item&&<button key={key} type="button" data-do={'dress:'+part} className="newItem glass">
      {part==='title'?<span className="titleMark"><Symbol name="Sparkles" size={22}/></span>:<Avatar n={pack({[part]:+i})}/>}
      <span className="grow"><strong>{part==='title'?`New title: ${item.name}`:`New for Dash: ${item.name}`}</strong><small>Tap to {part==='title'?'use':'try'} it</small></span><Symbol name="ChevronRight" size={18}/>
    </button>
  })}</div>
}
