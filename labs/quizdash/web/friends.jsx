import React,{useState} from 'react'
import {title} from '../public/lobby.js'
import {Symbol,Action,IconButton,Avatar,Cover,Title,Drawing,painted,backPicture} from './ui'
import {backdrop,scenery,standing} from './bird-art.js'
import {shape} from './shapes'
import {Empty} from './home'
import {TopPlayers} from './rankings'
import {TopicList} from './choose'

const handle = p => p.username?'@'+p.username:''

/** The days you and a friend have both played. Bright once today is safe. */
export const Flames=({streak:s})=>s&&<span className={'flames'+(s.you&&s.them?' lit':'')} role="img" aria-label={`${s.days}-day streak together`}><Symbol name="Flame" size={18} fill/>{s.days}</span>
export const due=s=>!s||s.you&&s.them?'':s.you?'Hasn’t played today':'Play today to keep it'
/** On the results of a game with a friend. */
export function Together({social,pid}) {
  const friend=social?.friends.find(p=>p.pid===pid),s=friend?.streak
  return s?<span className={'pill glass still together'+(s.you&&s.them?' lit':'')} role="status"><Symbol name="Flame" size={20} fill/>{s.days===1?'Day 1':s.days+' days'} with {friend.name}</span>:null
}
/** In the flame card: everyone you have a run with. */
export function Pals({social}) {
  const all=(social?.friends??[]).filter(p=>p.streak).sort((a,b)=>b.streak.days-a.streak.days)
  if(!all.length)return null
  const waiting=all.filter(p=>!p.streak.them)
  return <Action action="tab:friends" className="pals"><b>With friends</b>
    <span className="faces">{all.slice(0,4).map(p=><span key={p.pid} className="pal"><Avatar n={p.avatar}/><Flames streak={p.streak}/></span>)}</span>
    <small>{!all[0].streak.you?`Play today to keep ${all.length===1?'it':'them'} going.`:waiting.length===1?`Waiting for ${waiting[0].name} to play today.`:waiting.length?`Waiting for ${waiting.length} friends to play today.`:'Safe for today.'}</small>
  </Action>
}

function Person({p,note,children}) {
  return <li className="person">
    <Action action={'player:'+p.pid} className="personMain"><Avatar n={p.avatar} data-from={'player:'+p.pid}/><span className="grow"><strong>{p.name}</strong>{note?<small>{note}</small>:<Title n={p.avatar}/>}</span></Action>
    {children}
  </li>
}
const Group=({name,children})=><section className="friendGroup"><h2>{name}</h2><ul className="people">{children}</ul></section>
const Way=({action,name,art,badge,...props})=><Action action={action} className="catTile" style={painted(art)} data-badge={badge||undefined} {...props}><b>{name}</b><Drawing html={shape(art)}/></Action>

/** One screen: who leads, the ways to play, then your people with the best week on top. */
export function Friends({social:s,user,turns,leaders}) {
  const [all,setAll]=useState(false)
  const friends=[...(s?.friends??[])].sort((a,b)=>(b.points??-1)-(a.points??-1)),few=all?friends:friends.slice(0,5)
  return <div className="page list-page friends"><main tabIndex="-1">
    <header className="friendsHead"><h1>Friends</h1>{s&&<IconButton action="addFriend" glyph="UserRoundPlus" size={23} label="Add a friend" aria-haspopup="dialog"/>}</header>
    <TopPlayers leaders={leaders}/>
    <section className="ways" aria-label="Play together">
      <Way action="quick:party" name="Party" art="Party"/>
      <Way action="view:challenges" name={turns>0?'Your turn':'Challenge'} art="Challenges" badge={turns} aria-label={turns>0?`Challenges, ${turns===1?'a friend is':turns+' friends are'} waiting for you`:undefined}/>
      <Way action="join" name="Join" art="Join" aria-label="Join with a room code" aria-haspopup="dialog"/>
    </section>
    {s===undefined?<div className="soon" role="status" aria-label="Loading your friends"><i/><i/><i/></div>:s===null?<Empty art="Offline" title="Friends didn’t load" action={<Action action="reloadFriends" className="pill primary">Try again</Action>}>Check your connection.</Empty>:<>
      {s.asking.length>0&&<Group name="Friend requests">{s.asking.map(p=><Person key={p.pid} p={p} note={handle(p)||'Wants to be friends'}>
        <IconButton action={'decline:'+p.pid} glyph="X" label={'Decline '+p.name}/><IconButton action={'accept:'+p.pid} glyph="Check" className="round yesButton" label={'Accept '+p.name}/>
      </Person>)}</Group>}
      {friends.length||s.asked.length?<section className="friendGroup">
        <div className="between"><h2>{friends.length?'This week':'Your friends'}</h2>{friends.length>1&&<Action action="ranksFriends" className="more">All time</Action>}</div>
        <ul className="people">
          {few.map(p=><Person key={p.pid} p={p} note={due(p.streak)||(p.points!=null?p.points.toLocaleString()+(p.points===1?' point':' points'):handle(p))}>
            <Flames streak={p.streak}/>
            <IconButton action={'challengeFriend:'+p.pid} glyph="Send" label={'Challenge '+p.name}/>
          </Person>)}
          {friends.length>few.length&&<li><button type="button" className="more" onClick={()=>setAll(true)}>Show all {friends.length}</button></li>}
          {s.asked.map(p=><Person key={p.pid} p={p} note="Request sent"/>)}
        </ul>
      </section>
      :!s.asking.length&&<div className="noFriends"><div className="flock" aria-hidden="true">{[1,0,3].map(n=><Avatar key={n} n={n}/>)}</div><h2>Better with friends</h2><Action action="addFriend" className="pill primary" aria-haspopup="dialog">Add a friend</Action></div>}
      {s.blocked.length>0&&<Group name="Blocked">{s.blocked.map(p=><Person key={p.pid} p={p} note={handle(p)}><Action action={'unblock:'+p.pid} className="pill glass small">Unblock</Action></Person>)}</Group>}
      {!user&&friends.length>0&&<Action action="account" className="link center">Sign in to keep your friends on every device</Action>}
    </>}
  </main></div>
}
/** In a sheet: your link, or a username. */
export function AddFriend({social:s}) {
  return <div className="stack addFriend">
    <p>Whoever opens your link becomes your friend.</p>
    <Action action="shareFriend" glyph="Share2" className="pill primary" disabled={!s.code}>Share your link</Action>
    <input id="invite" readOnly hidden aria-label="Friend link"/>
    <form id="findFriend"><label className="find"><span aria-hidden="true">@</span><input name="username" aria-label="Find by username" placeholder="Find by username" maxLength="16" autoComplete="off" autoCapitalize="none" spellCheck="false" required/></label><button className="pill glass">Find</button></form>
    <p>{s.username?<>Friends can find you as <strong>@{s.username}</strong>.</>:<>You don’t have a username yet. <Action action="name" className="more">Choose one</Action></>}</p>
    {s.code&&<Action action="newFriendLink" className="link center">Replace your link</Action>}
  </div>
}

/** In a sheet: one player, and what you can do about them. `act` returns the player as they are afterwards. */
export function PlayerCard({player,act,challenge,code,menu}) {
  const [p,set]=useState(player),[step,go]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('')
  const run=(path,body)=>async()=>{
    if(busy)return
    setBusy(true)
    setError('')
    try { set({...p,...await act(path,{...(code&&!path?{code}:{pid:p.pid}),...body},p)}); go('') } catch(e) { setError(e.message) }
    setBusy(false)
  }
  const Button=({cls='glass',glyph,children,...props})=><button type="button" className={'pill '+cls} disabled={busy} {...props}>{glyph&&<Symbol name={glyph}/>}{children}</button>
  const r=p.relation
  // From a player's own page, only what that page leaves out.
  if(menu&&!step)return <div className="playerCard"><div className="stack">
    {r==='friend'&&<Button onClick={()=>go('remove')}>Remove friend</Button>}{r==='asked'&&<Button onClick={run('/remove')}>Cancel request</Button>}{r==='asking'&&<Button onClick={run('/remove')}>Decline request</Button>}
    <Button onClick={()=>go('block')}>Block</Button><Button onClick={()=>go('report')}>Report</Button></div>{error&&<p role="alert" className="loss">{error}</p>}</div>
  return <div className="playerCard">
    {!step&&<><div className="stage" style={backdrop(p.avatar)}><Drawing className="behindBird" html={scenery(p.avatar,backPicture)}/><Drawing className="bust" html={standing(p.avatar)}/></div><h2>{p.name}</h2><Title n={p.avatar}/>{p.username&&<p>@{p.username}</p>}</>}
    {step==='report'?<><h2>Report {p.name}</h2><p>We’ll review it. You won’t meet or hear from them again.</p><div className="stack">
        {[['name','Offensive name'],['harassment','Harassment'],['cheating','Cheating']].map(([id,name])=><Button key={id} onClick={run('/report',{reason:id})}>{name}</Button>)}<Button cls="" onClick={()=>go('')}>Cancel</Button></div></>
    :step==='block'?<><h2>Block {p.name}?</h2><p>You won’t be matched again, and they can’t add or challenge you. We won’t tell them.</p><div className="stack"><Button cls="primary" onClick={run('/block')}>Block</Button><Button onClick={()=>go('')}>Cancel</Button></div></>
    :step==='remove'?<><h2>Remove {p.name}?</h2><p>You’ll leave each other’s friends lists. We won’t tell them.</p><div className="stack"><Button cls="primary" onClick={run('/remove')}>Remove friend</Button><Button onClick={()=>go('')}>Cancel</Button></div></>
    :<><div className="stack">
      {r==='you'?<p>{code?'This is your own friend link. Send it to a friend.':'This is you.'}</p>
      :r==='friend'?<>{p.streak?<p className="runWith"><Flames streak={p.streak}/>{p.streak.you&&p.streak.them?(p.streak.days===1?'You both played today':'days in a row together'):due(p.streak)}</p>:<p className="win"><Symbol name="UserRoundCheck" size={18}/> You’re friends</p>}{!p.streak&&<p>Play on the same day to start a streak.</p>}<Button cls="primary" glyph="Send" onClick={()=>challenge(p)}>Challenge</Button><Button onClick={()=>go('remove')}>Remove friend</Button></>
      :r==='asking'?<><p>Wants to be friends</p><Button cls="primary" glyph="Check" onClick={run('')}>Accept</Button><Button onClick={run('/remove')}>Decline</Button></>
      :r==='asked'?<><p>Friend request sent</p><Button onClick={run('/remove')}>Cancel request</Button></>
      :r==='blocked'?<><p>You blocked this player</p><Button onClick={run('/unblock')}>Unblock</Button></>
      :<Button cls="primary" glyph="UserRoundPlus" onClick={run('')}>{code?'Be friends':'Add friend'}</Button>}
    </div>
    {!['you','blocked'].includes(r)&&<div className="quietRow"><button type="button" className="link" onClick={()=>go('report')}>Report</button><button type="button" className="link" onClick={()=>go('block')}>Block</button></div>}</>}
    {error&&<p role="alert" className="loss">{error}</p>}
  </div>
}

/** In a sheet: what to challenge a friend to. */
export function ChallengeTopic({friend,start}) {
  const [topic,set]=useState('mixed'),[choosing,setChoosing]=useState(false),any=<span className="tile"><Symbol name="Sparkles" size={24}/></span>
  if(choosing) return <TopicList value={topic} pick={id=>{set(id);setChoosing(false)}} extra={[{id:'mixed',name:'Anything',note:'A mix of every topic',picture:any}]}/>
  return <form id="challengeTopic" className="challengeForm" onSubmit={e=>{e.preventDefault();e.stopPropagation();start(topic)}}>
    <p>You play first. {friend.name} then gets the same questions.</p>
    <button type="button" data-do="tap" className="topicPick" onClick={()=>setChoosing(true)}>{topic==='mixed'?any:<Cover id={topic}/>}<span className="grow"><small>Topic</small><strong>{topic==='mixed'?'Anything':title(topic)}</strong></span><Symbol name="ChevronDown" size={20}/></button>
    <button className="pill primary"><Symbol name="Play" fill/>Play your turn</button>
  </form>
}
/** In a sheet: which friend to challenge to a topic. */
export function ChallengeWho({friends,start}) {
  return <><p>You play first. They then get the same questions.</p>
    <ul className="people">{friends.map(p=><li key={p.pid} className="person"><button type="button" className="personMain" onClick={()=>start(p)}><Avatar n={p.avatar}/><span className="grow"><strong>{p.name}</strong>{p.username&&<small>@{p.username}</small>}</span><Symbol name="ChevronRight"/></button></li>)}</ul>
    <button type="button" className="pill glass wide" onClick={()=>start()}><Symbol name="Link"/>Someone else, with a link</button></>
}
/** After a match: add the person you just played, or see more about them. */
export function MetRow({met,social}) {
  if(!met)return null
  const {name,pid,relation}=met
  return <div className="metRow">
    {relation==='friend'&&social?.friends.find(p=>p.pid===pid)?.streak?<Together social={social} pid={pid}/>:relation==='friend'?<span className="pill glass still"><Symbol name="UserRoundCheck"/>You’re friends</span>
    :relation==='asked'?<span className="pill glass still" role="status"><Symbol name="Check"/>Friend request sent</span>
    :<Action action={'accept:'+pid} glyph="UserRoundPlus" className="pill glass">{relation==='asking'?'Accept friend request':'Add '+name}</Action>}
    <IconButton action={'player:'+pid} glyph="Ellipsis" size={22} className="round glass" label={'More about '+name}/>
  </div>
}
