import React from 'react'
import {info,title} from '../public/lobby.js'
import {titleOf} from '../public/looks.js'
import {backdrop,colour} from './bird-art.js'
import {Symbol,Action,IconButton,Points,Avatar,Cover,Reach,Close,painted,familyOf,topicURL} from './ui'
import {Stage} from './me'
import {Empty} from './home'
import {Flames,due} from './friends'
import {countryName,ordinal} from './rankings'

/** This week's points, theirs against yours. */
function Week({p,me}) {
  const rows=[{n:p.avatar,name:p.name,points:p.week,own:'theirs',fill:colour(p.avatar)},{n:me.avatar,name:'You',points:p.yours,own:'mine'}].sort((a,b)=>b.points-a.points),most=rows[0].points
  return <section><h2>This week</h2><ul className="weekRace">{rows.map(r=><li key={r.own} className={r.own}>
    <Avatar n={r.n}/><span className="grow"><span className="between"><strong>{r.name}</strong><b>{r.points.toLocaleString()}</b></span><span className="bar"><i style={{width:Math.max(4,r.points/most*100)+'%',background:r.fill}}/></span></span>
  </li>)}</ul></section>
}
/** The topics someone has the most points on. Each opens its page. */
const TopTopics=({list})=><section><h2>Top topics</h2><div className="loves">{list.map(t=><Action key={t.topic} action={'topic:'+t.topic} href={topicURL(t.topic)} className="film" style={painted(familyOf(t.topic))} data-hero={'topic:'+t.topic}>
  <span className="worth"><Cover id={t.topic}/><Points n={t.points}/></span><b>{title(t.topic)}</b></Action>)}</div></section>

/** The one thing to do next, by the thumb. */
function Next({p}) {
  const r=p.relation
  return r==='friend'?<Action action="challengePerson" glyph="Send" className="pill afloat" aria-haspopup="dialog">Challenge</Action>
    :r==='asking'?<Action action={'accept:'+p.pid} glyph="Check" className="pill afloat">Accept request</Action>
    :r==='asked'?<span className="pill still" role="status"><Symbol name="Check"/>Request sent</span>
    :r==='blocked'?<Action action={'unblock:'+p.pid} className="pill afloat">Unblock</Action>
    :r==='none'?<Action action={'accept:'+p.pid} glyph="UserRoundPlus" className="pill afloat">Add friend</Action>:null
}

/** Another player: their bird, how they are doing and what they play most. */
export function Player({person:p,profile}) {
  const place=p.place&&(p.place.city||p.place.region||countryName(p.place.country)),blocked=p.relation==='blocked'
  const about=[p.username&&'@'+p.username,titleOf(p.avatar??0),place].filter(Boolean).join(' · ')
  const top=(p.topics??[]).filter(t=>info[t.topic]),shown=!blocked&&p.points!=null
  return <div className="cat me them">
    <Close back="back" end={p.relation&&!['you','blocked'].includes(p.relation)?<IconButton action="morePerson" glyph="Ellipsis" size={24} label="More" aria-haspopup="dialog"/>:undefined}/>
    <main tabIndex="-1">
      {p.avatar!=null?<Stage n={p.avatar} hero={'player:'+p.pid}/>:<div className="stage" style={backdrop(0)}/>}
      <div className="column catBody">
        <div className="myName"><h1>{p.name??'\u00a0'}</h1></div>
        <p className="myAbout">{about||'\u00a0'}</p>
        {p.failed?<Empty glyph="UserRound" title="This profile didn’t load" action={<Action action="reloadPerson" className="pill primary">Try again</Action>}>{p.failed}</Empty>
        :!p.relation?<div className="soon" role="status" aria-label="Loading"><i/><i/></div>
        :<div className="facts">
          {p.relation==='friend'&&(p.streak?<p className="runWith"><Flames streak={p.streak}/>{due(p.streak)||(p.streak.days===1?'You both played today':'days in a row together')}</p>
            :<p className="runWith"><Symbol name="UserRoundCheck" size={18}/>You’re friends</p>)}
          {shown?p.points>0?<>
            <dl className="tally">{[[p.points.toLocaleString(),'Points'],[p.rank&&ordinal(p.rank),'In the world'],[p.played,p.played===1?'Topic':'Topics']].filter(([n])=>n).map(([n,name])=><div key={name}><dt>{name}</dt><dd>{n}</dd></div>)}</dl>
            {p.relation!=='you'&&p.week+p.yours>0&&<Week p={p} me={profile}/>}
            {top.length>0&&<TopTopics list={top}/>}
          </>:<p className="hint">{p.name} hasn’t won any points yet.</p>
          :<p className="hint">{blocked?`You blocked ${p.name}. You won’t meet or hear from them.`:`${p.name} isn’t showing their points.`}</p>}
        </div>}
      </div>
    </main>
    {p.relation&&p.relation!=='you'&&<Reach><Next p={p}/></Reach>}
  </div>
}
