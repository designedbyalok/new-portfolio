import React,{useState} from 'react'
import {titleOf} from '../public/looks.js'
import {grouped,title,topics} from '../public/lobby.js'
import {states,countries} from '../public/places.js'
import {Symbol,Action,IconButton,Avatar,Reach,Close} from './ui'
import {Empty} from './home'

const names = new Intl.DisplayNames('en',{type:'region'})
export const countryName = code => code?names.of(code):''
const ordinal = n => n+(['th','st','nd','rd'][n%100>10&&n%100<14?0:n%10]??'th')
/** The most exact place a player shows. */
const near = p => p.city||p.region||countryName(p.country)

function resets(ends) {
  const hours=Math.max(0,ends-Date.now())/3600000
  return hours<1?'less than an hour':hours<24?Math.floor(hours)+(Math.floor(hours)===1?' hour':' hours'):Math.floor(hours/24)+(Math.floor(hours/24)===1?' day':' days')
}

function Row({r}) {
  const cls='rankRow'+(r.you?' you':'')+(r.rank<4?' top'+r.rank:'')
  const inside=<>
    <span className="rank">{r.rank}</span><Avatar n={r.avatar}/>
    <span className="grow"><strong>{r.name}{r.you&&<em>You</em>}</strong>{(r.country||titleOf(r.avatar))&&<small>{r.country&&near(r)}{r.country&&titleOf(r.avatar)&&' · '}{titleOf(r.avatar)}</small>}</span>
    <b>{r.points.toLocaleString()}</b>
  </>
  return <li>{r.pid?<Action action={'player:'+r.pid} className={cls}>{inside}</Action>:<div className={cls}>{inside}</div>}</li>
}

/** Asks before a city is stored or shown. */
function PlaceCard({suggested,scope}) {
  const known=scope==='city'?suggested.city:suggested.region
  return <div className="placeCard">
    <Symbol name="MapPin" size={30}/>
    <h2>{known?`Are you in ${scope==='city'?suggested.city:suggested.region}?`:scope==='country'?'Where are you playing from?':`Choose your ${scope}`}</h2>
    <p>Everyone on the rankings can see the place you choose.</p>
    <div className="stack">{known&&<Action action="confirmPlace" className="pill primary">{`Yes, rank me in ${suggested.city??suggested.region}`}</Action>}
      <Action action="place" className={'pill '+(known?'glass':'primary')}>{known?'Somewhere else':'Choose a place'}</Action></div>
  </div>
}

/** A native menu that reads as a small button. */
function Pick({id,label,value,children,shown}) {
  return <label className="pick"><span>{shown}</span><Symbol name="ChevronDown" size={17}/><select id={id} aria-label={label} value={value} onChange={()=>{}}>{children}</select></label>
}

/** The best three on their steps. Places nobody holds yet stay open. */
function Podium({rows}) {
  return <ol className="podium">{[0,1,2].map(i=>{
    const r=rows?.[i],inside=r&&<><Avatar n={r.avatar}/><strong>{r.you?'You':r.name}</strong><small>{r.points.toLocaleString()}</small></>
    return <li key={i} className={'step'+(i+1)}>
      {r?r.pid?<Action action={'player:'+r.pid} className="who" aria-label={`${ordinal(r.rank)}, ${r.name}, ${r.points} points`}>{inside}</Action>:<div className="who">{inside}</div>:<div className="who open"><i/><small>{rows?'Open':''}</small></div>}
      <b aria-hidden="true">{r?.rank??i+1}</b></li>
  })}</ol>
}

export function Rankings({board,social}) {
  const {scope,period,topic,data,failed,place}=board,daily=topic==='daily'
  const scopes=[['world','World'],['country',countryName(place?.country)||'My country'],['state',place?.region||'My state'],['city',place?.city||'My city'],['friends','Friends']]
  const waiting=place&&(scope==='city'&&!place.city||scope==='state'&&!place.region||scope==='country'&&!place.country)
  const alone=scope==='friends'&&social&&!social.friends.length
  const blocked=failed||place?.hidden||alone||waiting,rows=data?.rows,you=data?.you
  return <div className="cat rankPage"><Close/><main tabIndex="-1">
    <header className="catHead rankHead"><div className="column">
      <h1>Rankings</h1>
      <div className="picks">
        <Pick id="rankScope" label="Who to compare with" value={scope} shown={scopes.find(([id])=>id===scope)[1]}>{scopes.map(([id,name])=><option key={id} value={id}>{name}</option>)}</Pick>
        {daily?<span className="pick still">Today</span>:<Pick id="rankPeriod" label="Period" value={period} shown={period==='week'?'This week':'All time'}><option value="week">This week</option><option value="all">All time</option></Pick>}
        <Pick id="rankTopic" label="Topic" value={topic} shown={daily?'Daily Quiz':topic==='all'?'All topics':title(topic)}>
          <option value="all">All topics</option><option value="daily">Daily Quiz</option>
          {grouped(topics).map(g=><optgroup key={g.title} label={g.title}>{g.ids.map(id=><option key={id} value={id}>{title(id)}</option>)}</optgroup>)}</Pick>
      </div>
      {!blocked&&<Podium rows={rows}/>}
    </div></header>
    <div className="column catBody">
      {failed?<Empty glyph="Trophy" title="Rankings didn’t load" action={<Action action="reloadBoard" className="pill primary">Try again</Action>}>{failed}</Empty>
      :place?.hidden?<Empty glyph="EyeOff" title="You’re hidden from rankings" action={<Action action="showMe" className="pill primary">Show me again</Action>}>Nobody can see your name or points. You still earn them.</Empty>
      :alone?<Empty glyph="Users" title="Add friends to compare" action={<Action action="view:friends" className="pill primary">Add friends</Action>}>See who’s ahead, on any topic.</Empty>
      :waiting?<PlaceCard suggested={place.suggested} scope={scope}/>
      :!rows?<p className="fine" role="status">Loading…</p>
      :<>{rows.length>3&&<ol className="ranks" start="4">{rows.slice(3).map((r,i)=><Row key={i} r={r}/>)}</ol>}
        <p className="fine">{data.ends?`Starts again in ${resets(data.ends)}. `:''}Points come from live matches, finished challenges and the Daily Quiz. Practice doesn’t count.</p></>}
    </div>
  </main>
  {!blocked&&rows&&<Reach end={<IconButton action="place" glyph="MapPin" size={22} label="Set your place" aria-haspopup="dialog"/>}>
    {you?<p className="standing" role="status"><span>You’re <strong>{ordinal(you.rank)}</strong></span><b>{you.points.toLocaleString()} points</b></p>
      :<Action action={daily?'daily':topic==='all'?'quick:random':'topic:'+topic} className="pill primary">{daily?'Play the Daily Quiz':'Play to join'}</Action>}
  </Reach>}</div>
}

const placeKey = p => [p.country,p.region,p.city].map(x=>x??'').join('/')
/** Its name, and what it is part of. */
const inside = p => [p.city&&p.region,(p.city||p.region)&&countryName(p.country)].filter(Boolean).join(', ')
/** The place itself and everything around it, from the most exact out. */
const levels = p => [p.city&&p,p.region&&{country:p.country,region:p.region,city:null},p.country&&{country:p.country,region:null,city:null}].filter(Boolean)
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
/** Names people still type. */
const also = {Bengaluru:'bangalore',Mumbai:'bombay',Kolkata:'calcutta',Chennai:'madras',Gurugram:'gurgaon',Thiruvananthapuram:'trivandrum',Kochi:'cochin',Vadodara:'baroda',Mysuru:'mysore',Puducherry:'pondicherry',Varanasi:'banaras',Prayagraj:'allahabad',US:'usa america',GB:'uk britain england',AE:'uae dubai'}
let everywhere
function findPlaces(query,extra) {
  everywhere ??= [...states.flatMap(s=>s.cities.map(city=>({country:'IN',region:s.name,city}))),...states.map(s=>({country:'IN',region:s.name,city:null})),...countries.map(country=>({country,region:null,city:null}))]
    .map(p=>({p,words:plain(near(p)+' '+(also[p.city??(p.region?'':p.country)]??''))}))
  const q=plain(query.trim()),seen=new Set()
  return [...extra.map(p=>({p,words:plain(near(p))})),...everywhere]
    .map(x=>({...x,at:x.words.startsWith(q)?0:x.words.includes(' '+q)?1:x.words.includes(q)?2:3})).filter(x=>x.at<3&&!seen.has(placeKey(x.p))&&seen.add(placeKey(x.p)))
    .sort((a,b)=>a.at-b.at).slice(0,5).map(x=>x.p)
}

/** In a sheet: say where you play from, as exactly as you like, or stay off the rankings. */
export function PlacePicker({place,me,save}) {
  const s=place.suggested,start=place.confirmed||!s.country?place:s
  // `base` is the place last looked up; the rows under it are that place and the wider ones around it.
  const [base,setBase]=useState(start),[at,set]=useState(()=>levels(start)[0]??{country:null}),[query,setQuery]=useState('')
  const [shown,setShown]=useState(!place.hidden),[busy,setBusy]=useState(false),[error,setError]=useState('')
  const here=levels(s)[0],searching=!!query.trim()
  const offers=[...levels(base),...(here&&!levels(base).some(p=>placeKey(p)===placeKey(here))?[here]:[])]
  const list=searching?findPlaces(query,levels(s)):offers
  const pick=p=>{ set(p); setError(''); if(searching){ setBase(p); setQuery(''); document.activeElement?.blur() } }
  return <form id="place" className={'placeForm'+(searching?' searching':'')} onSubmit={async e=>{
    e.preventDefault()
    e.stopPropagation()
    if(searching) return list[0]&&pick(list[0])
    setBusy(true)
    try { await save({country:at.country,region:at.region??null,city:at.city??null},!shown) } catch(x) { setError(x.message); setBusy(false) }
  }}>
    <div className={'asSeen'+(shown?'':' unseen')} aria-live="polite"><Avatar n={me.avatar}/><span className="grow"><strong>{me.name}</strong><small>{shown?at.country?near(at):'Choose a place':'Hidden from everyone'}</small></span><Symbol name={shown?'MapPin':'EyeOff'} size={22}/></div>
    <div className="placeFind"><Symbol name="Search" size={20}/><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="City, state or country" aria-label="Search for a place" autoComplete="off" autoCorrect="off" enterKeyHint="search"/></div>
    <ul className="placeList" aria-label={searching?'Matching places':'Places'}>{list.map(p=>{
      const on=placeKey(p)===placeKey({country:at.country,region:at.region,city:at.city}),close=here&&placeKey(p)===placeKey(here)
      return <li key={placeKey(p)}><button type="button" data-do="tap" aria-pressed={on} onClick={()=>pick(p)}><span className="grow"><strong>{near(p)}</strong><small>{[close&&'Near you',inside(p)||(p.region?'':'Country')].filter(Boolean).join(' · ')}</small></span>{on&&<i><Symbol name="Check" size={16}/></i>}</button></li>
    })}</ul>
    {searching&&!list.length&&<p className="noPlace" role="status">No match. Try your state or country.</p>}
    <label className="setting switchRow">Show me on rankings<input type="checkbox" role="switch" checked={shown} onChange={e=>setShown(e.target.checked)}/></label>
    {error&&<p role="alert" className="loss">{error}</p>}
    <button className="pill primary" disabled={busy||!at.country}>{busy?'Saving…':'Save'}</button>
  </form>
}
export {ordinal}
