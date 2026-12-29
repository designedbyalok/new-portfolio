import React,{useState} from 'react'
import {titleOf} from '../public/looks.js'
import {grouped,title,topics} from '../public/lobby.js'
import {states,countries,flag} from '../public/places.js'
import {Symbol,Action,IconButton,Avatar,TopBar} from './ui'
import {Options} from './topic'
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
    <span className="grow"><strong>{r.name}{r.you&&<em>You</em>}</strong>{(r.country||titleOf(r.avatar))&&<small>{r.country&&<><span aria-hidden="true">{flag(r.country)} </span>{near(r)}</>}{r.country&&titleOf(r.avatar)&&' · '}{titleOf(r.avatar)}</small>}</span>
    <b>{r.points.toLocaleString()}</b>
  </>
  return <li>{r.pid?<Action action={'player:'+r.pid} className={cls}>{inside}</Action>:<div className={cls}>{inside}</div>}</li>
}

/** Asks before a city is stored or shown. */
function PlaceCard({suggested,scope}) {
  const known=scope==='city'?suggested.city:suggested.region
  return <div className="placeCard glass">
    <Symbol name="MapPin" size={30}/>
    <h2>{known?`Are you in ${scope==='city'?suggested.city:suggested.region}?`:scope==='country'?'Where are you playing from?':`Choose your ${scope}`}</h2>
    <p>Everyone on the rankings can see the place you choose.</p>
    <div className="stack">{known&&<Action action="confirmPlace" className="pill primary">{`Yes, rank me in ${suggested.city??suggested.region}`}</Action>}
      <Action action="place" className={'pill '+(known?'glass':'primary')}>{known?'Somewhere else':'Choose a place'}</Action></div>
  </div>
}

export function Rankings({board,social}) {
  const {scope,period,topic,data,failed,place}=board,daily=topic==='daily'
  const country=countryName(place?.country)
  const tabs=[['friends','Friends'],['city','City'],['state','State'],['country',country.length>12?'Country':country||'Country'],['world','World']]
  const waiting=scope==='city'&&!place?.city||scope==='state'&&!place?.region||scope==='country'&&!place?.country
  return <div className="page list-page rankings"><TopBar back="back" end={<IconButton action="place" glyph="MapPin" size={22} label="Your place"/>}/><main tabIndex="-1">
    <h1>Rankings</h1>
    <Options name="scope" label="Who to compare with" value={scope} options={tabs.map(([id,name])=>({id,title:<b>{name}</b>}))}/>
    <div className="rankFilters">
      <label className="pick glass"><span>{daily?'Daily Quiz':topic==='all'?'All topics':title(topic)}</span><Symbol name="ChevronDown" size={18}/>
        <select id="rankTopic" aria-label="Topic" value={topic} onChange={()=>{}}>
          <option value="all">All topics</option><option value="daily">Daily Quiz</option>
          {grouped(topics).map(g=><optgroup key={g.title} label={g.title}>{g.ids.map(id=><option key={id} value={id}>{title(id)}</option>)}</optgroup>)}
        </select></label>
      {daily?<span className="todayOnly">Today</span>:<Options name="period" label="Period" value={period} options={[{id:'week',title:'This week'},{id:'all',title:'All time'}]}/>}
    </div>
    {failed?<Empty glyph="Trophy" title="Rankings didn’t load" action={<Action action="reloadBoard" className="pill glass">Try again</Action>}>{failed}</Empty>
    :!place?<p role="status">Loading…</p>
    :place.hidden?<Empty glyph="EyeOff" title="You’re hidden from rankings" action={<Action action="showMe" className="pill primary">Show me again</Action>}>Nobody can see your name or points. You still earn them.</Empty>
    :scope==='friends'&&social&&!social.friends.length?<Empty glyph="Users" title="Add friends to compare" action={<Action action="view:friends" className="pill primary">Add friends</Action>}>See who’s ahead this week, on any topic.</Empty>
    :waiting?<PlaceCard suggested={place.suggested} scope={scope}/>
    :!data?<p role="status">Loading…</p>
    :data.rows.length?<>
      <h2 className="boardName">{`${scope==='friends'?'You and your friends':'Top in '+{city:place.city,state:place.region,country,world:'the world'}[scope]} ${daily?'today':period==='week'?'this week':'of all time'}`}</h2>
      <ol className={'ranks glass'}>{data.rows.map((r,i)=><Row key={i} r={r}/>)}</ol>
      {data.you&&!data.rows.some(r=>r.you)&&<p className="yourRank glass" role="status">You’re <strong>{ordinal(data.you.rank)}</strong> with {data.you.points.toLocaleString()} points</p>}
      {!data.you&&<p className="fine">You’re not on this board yet. Play a match to join it.</p>}
    </>
    :<Empty glyph="Trophy" title="No one’s here yet" action={daily?<Action action="daily" className="pill primary">Play the Daily Quiz</Action>:<Action action={topic==='all'?'quick:random':'topic:'+topic} className="pill primary">{topic==='all'?'Play a quick match':'Open '+title(topic)}</Action>}>{daily?'Finish today’s quiz to take first place.':'Finish a match against someone to take first place.'}</Empty>}
    <p className="fine">{data?.ends?`Starts again in ${resets(data.ends)}. `:''}You earn ranking points in live matches, finished challenges and the Daily Quiz. Practice with Dash doesn’t count.</p>
  </main></div>
}

/** In a sheet: pick a place, or stay off the rankings. */
export function PlacePicker({place,save}) {
  const s=place.suggested,start=place.confirmed?place:{country:place.country??s.country,region:place.region??s.region,city:place.city??s.city}
  const [at,set]=useState(start),[shown,setShown]=useState(!place.hidden),[busy,setBusy]=useState(false),[error,setError]=useState('')
  // The detected place is always on offer, even when it is not on the list.
  const local=s.country===at.country&&s.region
  const regions=at.country==='IN'?states.map(x=>x.name):local?[s.region]:[]
  const listed=(at.country==='IN'&&states.find(x=>x.name===at.region)?.cities)||[]
  const cities=[...new Set([...listed,...(s.country===at.country&&s.region===at.region&&s.city?[s.city]:[]),...(place.confirmed&&place.country===at.country&&place.region===at.region&&place.city?[place.city]:[])])].sort()
  const list=countries.map(c=>[c,countryName(c)]).sort((a,b)=>a[1].localeCompare(b[1]))
  return <form id="place" onSubmit={async e=>{
    e.preventDefault()
    e.stopPropagation()
    setBusy(true)
    try { await save(at,!shown) } catch(x) { setError(x.message); setBusy(false) }
  }}>
    <label>Country<select value={at.country??''} required onChange={e=>set({country:e.target.value,region:null,city:null})}><option value="" disabled>Choose a country</option>{list.map(([c,n])=><option key={c} value={c}>{n}</option>)}</select></label>
    {regions.length>0&&<label>State or region<select value={at.region??''} onChange={e=>set({...at,region:e.target.value||null,city:null})}><option value="">Don’t show</option>{regions.map(r=><option key={r}>{r}</option>)}</select></label>}
    {cities.length>0&&<label>City<select value={at.city??''} onChange={e=>set({...at,city:e.target.value||null})}><option value="">Don’t show</option>{cities.map(c=><option key={c}>{c}</option>)}</select></label>}
    <label className="setting switchRow">Show me on rankings<input type="checkbox" role="switch" checked={shown} onChange={e=>setShown(e.target.checked)}/></label>
    <p>{shown?'Everyone can see your name, mascot, place and points.':'Your name and points are hidden from everyone.'}</p>
    {error&&<p role="alert" className="loss">{error}</p>}
    <button className="pill primary" disabled={busy||!at.country}>Save</button>
  </form>
}
export {ordinal}
