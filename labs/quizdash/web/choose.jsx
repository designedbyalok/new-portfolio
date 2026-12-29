import React,{useEffect,useRef,useState} from 'react'
import {grouped,title,topics,titled} from '../public/lobby.js'
import {Symbol,Cover} from './ui'
import {countryName,plain,also} from './rankings'

const Row=({on,pick,picture,name,note})=><li><button type="button" data-do="tap" aria-pressed={on} onClick={pick}>{picture}<span className="grow"><strong>{name}</strong>{note&&<small>{note}</small>}</span>{on&&<i><Symbol name="Check" size={16}/></i>}</button></li>
const Tile=({glyph,bg,ink='#fff'})=><span className="tile" style={{background:bg,color:ink}}><Symbol name={glyph} size={24}/></span>

/** Every topic by section, with search. `extra` are the rows above them. */
export function TopicList({value,pick,extra}) {
  const [query,setQuery]=useState(''),list=useRef(null),q=plain(query.trim())
  // Opens where you are, not at the top.
  // A frame later, because the sheet has only then given the list its height.
  useEffect(()=>{
    const wait=requestAnimationFrame(()=>{ const box=list.current,on=box?.querySelector('[aria-pressed=true]'); if(on)box.scrollTop=on.offsetTop-box.offsetTop-box.clientHeight/3 })
    return ()=>cancelAnimationFrame(wait)
  },[])
  const hit=name=>!q||(' '+plain(name)+' '+(also[name]??'')).includes(q)
  const above=extra.filter(x=>hit(x.name)),groups=grouped(topics).map(g=>({name:titled(g.title),ids:hit(titled(g.title))?g.ids:g.ids.filter(id=>hit(title(id)))})).filter(g=>g.ids.length)
  return <div className="topicList">
    <div className="find"><Symbol name="Search" size={20}/><input type="search" value={query} onChange={e=>{setQuery(e.target.value);list.current.scrollTop=0}} onKeyDown={e=>{ if(e.key==='Enter')e.preventDefault() }} placeholder="Search topics" aria-label="Search topics" autoComplete="off" autoCorrect="off" enterKeyHint="search"/></div>
    <div className="scroller" ref={list}>
      {above.length>0&&<ul className="choices">{above.map(x=><Row key={x.id} on={value===x.id} pick={()=>pick(x.id)} picture={x.picture} name={x.name} note={x.note}/>)}</ul>}
      {groups.map(g=><section key={g.name}><h3>{g.name}</h3><ul className="choices">{g.ids.map(id=><Row key={id} on={value===id} pick={()=>pick(id)} picture={<Cover id={id}/>} name={title(id)}/>)}</ul></section>)}
      {!above.length&&!groups.length&&<p className="noTopic" role="status">No topic called “{query.trim()}”.</p>}
    </div>
  </div>
}

/** Who you can be ranked against, from everyone to your friends. */
export const scopes = place => [
  {id:'world',name:'World',note:'Everyone who plays',glyph:'Globe',bg:'#2478e8'},
  {id:'country',name:countryName(place?.country)||'My country',note:place?.country?'Your country':'Choose where you play',glyph:'Flag',bg:'#e8622a'},
  {id:'state',name:place?.region||'My state',note:place?.region?'Your state':'Choose where you play',glyph:'Map',bg:'#16875c'},
  {id:'city',name:place?.city||'My city',note:place?.city?'Your city':'Choose where you play',glyph:'MapPin',bg:'#d83a72'},
  {id:'friends',name:'Friends',note:'People you’ve added',glyph:'Users',bg:'#7a3be8'}]
const periods=[{id:'week',name:'This week',note:'Everyone starts again each week',glyph:'CalendarDays',bg:'#e8622a'},{id:'all',name:'All time',note:'Every point ever won',glyph:'Infinity',bg:'#7a3be8'}]

/** In a sheet: one choice for Rankings. A tap picks it and closes the sheet. */
export function Choose({what,value,place,pick}) {
  if(what==='topic') return <TopicList value={value} pick={pick} extra={[
    {id:'all',name:'All Topics',note:'Points from everything',picture:<Tile glyph="Trophy" bg="#ffc928" ink="#3b2600"/>},
    {id:'daily',name:'Daily Quiz',note:'Today’s seven questions',picture:<Tile glyph="CalendarDays" bg="#16875c"/>}]}/>
  return <ul className="choices">{(what==='scope'?scopes(place):periods).map(x=><Row key={x.id} on={value===x.id} pick={()=>pick(x.id)} picture={<Tile glyph={x.glyph} bg={x.bg}/>} name={x.name} note={x.note}/>)}</ul>
}
