import React from 'react'
import {title} from '../public/lobby.js'
import {tiers} from '../public/awards.js'
import {Action,Drawing,familyOf,painted} from './ui'
import {badge} from './shapes'

export function AwardDetail({profile,id}){
  const [topic,n]=id.split('.'),tier=tiers.find(t=>t.xp===+n),xp=profile.stats[topic].xp,earned=profile.earned?.[id]
  return <div className="awardDetail" style={{'--tone':tier.color}}>
    <Drawing className={xp>=+n?'':'future'} style={painted(familyOf(topic))} html={badge(topic,tiers.indexOf(tier),tier.color)}/>
    <h2>{tier.name}</h2>
    <p>{xp>=+n?'You earned '+n+' XP in '+title(topic)+'.':'Earn '+(n-xp)+' more XP in '+title(topic)+' to unlock this award.'}</p>
    {earned&&<small>{new Date(earned).toLocaleDateString(undefined,{dateStyle:'long'})}</small>}
    {xp>=+n&&<Action action={'shareAward:'+id} glyph="Share2" className="pill primary">Share award</Action>}
    <input id="awardCopy" aria-label="Award link" hidden readOnly/>
  </div>
}

export function AccountPanel({user,submit}){
  const [mode,setMode]=React.useState('signin')
  const [email,setEmail]=React.useState('')
  const [notice,setNotice]=React.useState('')
  const [busy,setBusy]=React.useState(false)
  const [wait,setWait]=React.useState(0)
  React.useEffect(()=>{
    if(!wait)return
    const timer=setTimeout(()=>setWait(wait-1),1000)
    return ()=>clearTimeout(timer)
  },[wait])
  if(user)return <div className="stack">
    <p>Signed in as {user.name}. Topic XP, awards and saved quizzes sync across devices.</p>
    <Action action="logout" className="pill glass">Sign out</Action>
    <Action action="removeAccount" className="link loss">Delete account</Action>
  </div>
  const verifying=mode==='verify', resetting=mode==='reset', code=verifying||resetting
  const initial=mode==='signin'||mode==='signup'
  const labels={signin:'Sign in',signup:'Create account',forgot:'Send reset code',verify:'Verify email',reset:'Reset password'}
  const change=(next,msg='')=>{setMode(next);setNotice(msg)}
  async function send(event,resend=false){
    event.preventDefault()
    if(busy)return
    const data=resend?{email}:Object.fromEntries(new FormData(event.currentTarget))
    data.email=email.trim()
    setBusy(true)
    setNotice('')
    try{
      await submit(resend?(verifying?'resend':'forgot'):mode,data)
      if(resend){setNotice('Check your inbox for a new code.');setWait(45)}
      else if(mode==='signup'||mode==='forgot'){change(mode==='signup'?'verify':'reset');setWait(45)}
      else if(resetting)change('signin','Password updated. Sign in with your new password.')
    }catch(e){
      if(e.code==='EMAIL_NOT_VERIFIED'){change('verify',e.message);setWait(45)}
      else setNotice(e.message)
    }finally{setBusy(false)}
  }
  return <form id="email" key={mode} onSubmit={send}>
    {initial&&<><button type="button" disabled={busy} className="pill google" onClick={()=>location.assign('/api/auth/google')}>
      <img src="/google-g.svg" width="19" height="19" alt=""/>Continue with Google</button>
      <div className="or">or use email</div></>}
    {code?<><p>{verifying?'Enter the code sent to':'If an account exists, we sent a reset code to'} <strong>{email}</strong>. It expires in 10 minutes.</p>
      <label>6-digit code<input required name="otp" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" autoFocus/></label></>:
      <label>Email<input type="email" required name="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username"/></label>}
    {(initial||resetting)&&<label>{resetting?'New password':'Password'}<input type="password" name="password" required minLength={10} maxLength={128} autoComplete={mode==='signin'?'current-password':'new-password'}/></label>}
    <p role="status">{notice||(mode==='signup'||resetting?'Use at least 10 characters.':mode==='forgot'?'We’ll email you a code to reset your password.':'')}</p>
    <div className="stack">
      <button className="pill primary" disabled={busy}>{busy?'Please wait…':labels[mode]}</button>
      {mode==='signin'&&<button type="button" disabled={busy} className="link" onClick={()=>change('forgot')}>Forgot password?</button>}
      {code&&<button type="button" disabled={busy||wait>0} className="link" onClick={e=>send(e,true)}>{wait?'Resend in '+wait+'s':'Send a new code'}</button>}
      <button type="button" disabled={busy} className="link" onClick={()=>change(mode==='signin'?'signup':'signin')}>{mode==='signin'?'Create account':'Back to sign in'}</button>
    </div>
    <a className="privacy" href="/privacy/" target="_blank" rel="noopener">Privacy policy</a>
  </form>
}
