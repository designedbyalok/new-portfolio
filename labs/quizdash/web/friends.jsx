import React,{useState} from 'react'
import {grouped,title,topics} from '../public/lobby.js'
import {Symbol,Action,IconButton,Avatar,Title} from './ui'
import {Empty} from './home'

const handle = p => p.username?'@'+p.username:''

function Person({p,note,children}) {
  return <li className="person">
    <Action action={'player:'+p.pid} className="personMain"><Avatar n={p.avatar}/><span className="grow"><strong>{p.name}</strong>{note?<small>{note}</small>:<Title n={p.avatar}/>}</span></Action>
    {children}
  </li>
}
function Group({name,children}) { return <section className="friendGroup"><h2>{name}</h2><ul className="people glass">{children}</ul></section> }

export function Friends({social,profile,user,turns}) {
  const s=social
  return <div className="page list-page friends"><main tabIndex="-1">
    <h1>Friends</h1>
    <div className="playWith">
      <Action action="quick:party" className="playCard"><Symbol name="Users" size={26}/><strong>Party</strong><small>2 to 8 friends</small></Action>
      <Action action="join" className="playCard"><Symbol name="Ticket" size={26}/><strong>Join</strong><small>With a room code</small></Action>
      <Action action="view:challenges" className="playCard" data-badge={turns||undefined}><Symbol name="Send" size={26}/><strong>Challenges</strong><small>{turns?turns+' waiting for you':'Sent and received'}</small></Action>
      <Action action="ranks:all" className="playCard"><Symbol name="Trophy" size={26}/><strong>Rankings</strong><small>Friends to world</small></Action>
    </div>
    {s===undefined?<p role="status">Loading…</p>:s===null?<Empty glyph="Users" title="Friends didn’t load" action={<Action action="reloadFriends" className="pill glass">Try again</Action>}>Check your connection.</Empty>:<>
      {s.asking.length>0&&<Group name="Friend requests">{s.asking.map(p=><Person key={p.pid} p={p} note={handle(p)||'Wants to be friends'}>
        <IconButton action={'decline:'+p.pid} glyph="X" label={'Decline '+p.name}/><IconButton action={'accept:'+p.pid} glyph="Check" className="round yesButton" label={'Accept '+p.name}/>
      </Person>)}</Group>}
      <div className="invite glass">
        <h2>Add a friend</h2>
        <p>Whoever opens your link becomes your friend.</p>
        <Action action="shareFriend" glyph="Share2" className="pill primary" disabled={!s.code}>Share your friend link</Action>
        <form id="findFriend"><label className="field live"><span aria-hidden="true">@</span><input name="username" aria-label="Find by username" placeholder="username" maxLength="16" autoComplete="off" autoCapitalize="none" spellCheck="false" required/></label><button className="pill glass">Find</button></form>
        <input id="invite" readOnly hidden aria-label="Friend link"/>
      </div>
      <Action action="username" className="mine glass"><Avatar n={profile.avatar}/><span className="grow"><strong>{s.username?'@'+s.username:'Choose a username'}</strong><small>{s.username?'Friends can find you by this name':'So friends can find you'}</small></span><Symbol name="Pencil" size={18}/></Action>
      {s.friends.length>0?<Group name={s.friends.length===1?'1 friend':s.friends.length+' friends'}>{s.friends.map(p=><Person key={p.pid} p={p} note={[handle(p),p.points!=null&&p.points.toLocaleString()+' points this week'].filter(Boolean).join(' · ')}>
        <IconButton action={'challengeFriend:'+p.pid} glyph="Send" label={'Challenge '+p.name}/>
      </Person>)}</Group>
      :s.asking.length===0&&<p className="lead center">You can also add someone after you play them.</p>}
      {s.friends.length>0&&<Action action="ranksFriends" glyph="Trophy" className="pill glass wide">See who’s ahead</Action>}
      {s.asked.length>0&&<Group name="Waiting for an answer">{s.asked.map(p=><Person key={p.pid} p={p} note={handle(p)||'Request sent'}/>)}</Group>}
      {s.blocked.length>0&&<Group name="Blocked">{s.blocked.map(p=><Person key={p.pid} p={p} note={handle(p)}><Action action={'unblock:'+p.pid} className="pill glass small">Unblock</Action></Person>)}</Group>}
      {!user&&<Action action="account" className="link center">Sign in to keep your friends on every device</Action>}
      {s.code&&<Action action="newFriendLink" className="link center">Replace your friend link</Action>}
    </>}
  </main></div>
}

/** In a sheet: one player, and what you can do about them. `act` returns the player as they are afterwards. */
export function PlayerCard({player,act,challenge,code}) {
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
  return <div className="playerCard">
    {!step&&<><Avatar n={p.avatar}/><h2>{p.name}</h2><Title n={p.avatar}/>{p.username&&<p>@{p.username}</p>}</>}
    {step==='report'?<><h2>Report {p.name}</h2><p>We’ll review it. You won’t meet or hear from them again.</p><div className="stack">
        {[['name','Offensive name'],['harassment','Harassment'],['cheating','Cheating']].map(([id,name])=><Button key={id} onClick={run('/report',{reason:id})}>{name}</Button>)}<Button cls="" onClick={()=>go('')}>Cancel</Button></div></>
    :step==='block'?<><h2>Block {p.name}?</h2><p>You won’t be matched again, and they can’t add or challenge you. We won’t tell them.</p><div className="stack"><Button cls="primary" onClick={run('/block')}>Block</Button><Button onClick={()=>go('')}>Cancel</Button></div></>
    :step==='remove'?<><h2>Remove {p.name}?</h2><p>You’ll leave each other’s friends lists. We won’t tell them.</p><div className="stack"><Button cls="primary" onClick={run('/remove')}>Remove friend</Button><Button onClick={()=>go('')}>Cancel</Button></div></>
    :<><div className="stack">
      {r==='you'?<p>{code?'This is your own friend link. Send it to a friend.':'This is you.'}</p>
      :r==='friend'?<><p className="win"><Symbol name="UserRoundCheck" size={18}/> You’re friends</p><Button cls="primary" glyph="Send" onClick={()=>challenge(p)}>Challenge</Button><Button onClick={()=>go('remove')}>Remove friend</Button></>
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
  const [topic,set]=useState('mixed')
  return <form id="challengeTopic" className="challengeForm" onSubmit={e=>{e.preventDefault();e.stopPropagation();start(topic)}}>
    <p>You play first. {friend.name} then gets the same questions.</p>
    <label>Topic<select value={topic} onChange={e=>set(e.target.value)}><option value="mixed">Anything</option>{grouped(topics).map(g=><optgroup key={g.title} label={g.title}>{g.ids.map(id=><option key={id} value={id}>{title(id)}</option>)}</optgroup>)}</select></label>
    <button className="pill primary"><Symbol name="Play" fill/>Play your turn</button>
  </form>
}
/** In a sheet: which friend to challenge to a topic. */
export function ChallengeWho({friends,start}) {
  return <><p>You play first. They then get the same questions.</p>
    <ul className="people">{friends.map(p=><li key={p.pid} className="person"><button type="button" className="personMain" onClick={()=>start(p)}><Avatar n={p.avatar}/><span className="grow"><strong>{p.name}</strong>{p.username&&<small>@{p.username}</small>}</span><Symbol name="ChevronRight"/></button></li>)}</ul>
    <button type="button" className="pill glass wide" onClick={()=>start()}><Symbol name="Link"/>Someone else, with a link</button></>
}
export function Username({now,save}) {
  const [error,setError]=useState(''),[busy,setBusy]=useState(false)
  return <form id="username" className="challengeForm" onSubmit={async e=>{
    e.preventDefault()
    e.stopPropagation()
    const value=new FormData(e.currentTarget).get('username').trim()
    setBusy(true)
    try { await save(value) } catch(x) { setError(x.message); setBusy(false) }
  }}>
    <label>Username<input name="username" defaultValue={now??''} maxLength="16" placeholder="quizfan_92" autoComplete="off" autoCapitalize="none" spellCheck="false" required={!now}/></label>
    <p>3 to 15 letters, numbers or underscores. Anyone who plays you or sees you on the rankings can see it.{now?' Leave it empty to remove it.':''}</p>
    {error&&<p role="alert" className="loss">{error}</p>}
    <button className="pill primary" disabled={busy}>Save</button>
  </form>
}

/** After a match: add the person you just played, or see more about them. */
export function MetRow({met}) {
  if(!met)return null
  const {name,pid,relation}=met
  return <div className="metRow">
    {relation==='friend'?<span className="pill glass still"><Symbol name="UserRoundCheck"/>You’re friends</span>
    :relation==='asked'?<span className="pill glass still" role="status"><Symbol name="Check"/>Friend request sent</span>
    :<Action action={'accept:'+pid} glyph="UserRoundPlus" className="pill glass">{relation==='asking'?'Accept friend request':'Add '+name}</Action>}
    <IconButton action={'player:'+pid} glyph="Ellipsis" size={22} className="round glass" label={'More about '+name}/>
  </div>
}
