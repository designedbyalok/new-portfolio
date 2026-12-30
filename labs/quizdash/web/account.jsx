import React from 'react'
import {asset} from '../public/lobby.js'
import {Action,IconButton,Symbol} from './ui'
import {DashHouse} from './world'

export const google=()=>location.assign('/api/auth/google')
const letter=<img src={asset('art/scenes/home-letter.webp')} alt="" className="letterArt"/>
/** Google, then email. Google's mark is its own, never drawn; only the letter is ours. */
export const SignInButtons=({busy,onEmail,emailAction='tap'})=><div className="askStack">
  <button type="button" disabled={busy} className="chunky white" onClick={google}><img src="/google-g.svg" width="20" height="20" alt=""/>Continue with Google</button>
  <Action action={emailAction} disabled={busy} className="chunky" onClick={onEmail}>{letter}Continue with email</Action>
</div>

function Field({art,children}) { return <div className="artField"><img src={asset(`art/scenes/home-${art}.webp`)} alt=""/>{children}</div> }
function Password({fresh}) {
  const [shown,show]=React.useState(false)
  return <Field art="key"><input type={shown?'text':'password'} name="password" aria-label={fresh??'Password'} placeholder={fresh?fresh+', 10+ characters':'Password'} required minLength={10} maxLength={128} autoCapitalize="none" autoCorrect="off" spellCheck="false" autoComplete={fresh?'new-password':'current-password'}/>
    <button type="button" data-do="tap" className="peekKey" aria-pressed={shown} aria-label={shown?'Hide password':'Show password'} onClick={()=>show(!shown)}><Symbol name={shown?'EyeOff':'Eye'} size={22}/></button></Field>
}
/** Six boxes that fill as the code is typed. The real field sits over them, so pasting and codes from Mail or Messages work. */
function Code({value,set}) {
  return <div className="codeBoxes"><div aria-hidden="true">{Array.from({length:6},(_,i)=><span key={i} className={i===value.length?'on':undefined}>{value[i]}</span>)}</div>
    <input required name="otp" aria-label="6-digit code" inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" autoFocus value={value} onChange={e=>set(e.target.value.replace(/\D/g,'').slice(0,6))}/></div>
}

/**
 * Signing in: Dash at home on top, and one thing to do below. Google or email; email then asks for a password, and for a six-digit
 * code the first time an address is used or when a password is forgotten. `start` is save, back (someone who has an account) or email.
 */
export function AccountPanel({user,submit,start='save'}){
  const [mode,setMode]=React.useState(start==='email'?'signup':'choose')
  const [email,setEmail]=React.useState('')
  const [code,setCode]=React.useState('')
  const [notice,setNotice]=React.useState({})
  const [busy,setBusy]=React.useState(false)
  const [wait,setWait]=React.useState(0)
  const form=React.useRef(null)
  React.useEffect(()=>{
    if(!wait)return
    const timer=setTimeout(()=>setWait(wait-1),1000)
    return ()=>clearTimeout(timer)
  },[wait])
  // A finished code goes off by itself, unless a new password is still to come.
  React.useEffect(()=>{ if(code.length===6&&mode==='verify')form.current?.requestSubmit() },[code])
  if(user)return <div className="stack">
    <p>Signed in as {user.name}. Topic XP, awards and saved quizzes sync across devices.</p>
    <Action action="logout" className="pill glass">Sign out</Action>
    <Action action="removeAccount" className="link loss">Delete account</Action>
  </div>
  const verifying=mode==='verify',resetting=mode==='reset',asking=verifying||resetting,initial=mode==='signin'||mode==='signup'
  const change=(next,say={})=>{ setMode(next); setNotice(say); setCode('') }
  async function send(event,resend=false){
    event.preventDefault()
    if(busy)return
    const data=resend?{}:Object.fromEntries(new FormData(form.current))
    data.email=email.trim()
    setBusy(true)
    setNotice({})
    try{
      await submit(resend?(verifying?'resend':'forgot'):mode,data)
      if(resend){setCode('');setNotice({good:'A new code is on its way.'});setWait(45)}
      else if(mode==='signup'||mode==='forgot'){change(mode==='signup'?'verify':'reset');setWait(45)}
      else if(resetting)change('signin',{good:'Password saved. Sign in with it.'})
    }catch(e){
      if(e.code==='EMAIL_NOT_VERIFIED'){change('verify',{bad:e.message});setWait(45)}
      else {setNotice({bad:e.message});if(verifying)setCode('')}
    }finally{setBusy(false)}
  }
  const privacy=<a href="/privacy/" target="_blank" rel="noopener">What we store</a>
  const [title,note]={
    choose:start==='back'?['There you are!',<>Dash kept your XP, awards and friends warm. Sign in to pick up where you left off. {privacy}</>]:['Don’t lose this!',<>Sign in and Dash will keep your XP, awards and friends safe on every device. {privacy}</>],
    signup:['Nice to meet you','Pick a password and we’ll email you a code to check it’s really you.'],
    signin:['Knock, knock','Who’s there? Use the same email and password as before.'],
    forgot:['Lost your key?','It happens to the best of birds. We’ll email you a code to set a new password.'],
    verify:['You’ve got mail',<>Six digits just flew over to <strong>{email}</strong>. They work for 10 minutes.</>],
    reset:['Let’s cut a new key',<>If <strong>{email}</strong> has an account, a code is flying over. It works for 10 minutes.</>]
  }[mode]
  const label={signin:'Sign in',signup:'Create account',forgot:'Send me a code',verify:'Confirm',reset:'Save new password'}[mode]
  const up=initial?'choose':'signin'
  return <div className="door">
    <DashHouse outside={mode==='choose'?'waving':initial?'post':mode==='forgot'?'key':'letter'}/>
    {mode!=='choose'&&!(initial&&start==='email')&&<IconButton action="tap" glyph="ChevronLeft" size={22} label="Back" className="round doorBack" disabled={busy} onClick={()=>change(up)}/>}
    <div className="doorPanel"><h2>{title}</h2><p>{note}</p>
      {mode==='choose'?<SignInButtons busy={busy} onEmail={()=>change(start==='back'?'signin':'signup')}/>
      :<form id="email" ref={form} onSubmit={send}>
        {initial&&<div className="options" role="group" aria-label="Create an account or sign in" style={{'--n':2,'--at':mode==='signup'?0:1}}>{[['signup','Create account'],['signin','Sign in']].map(([id,name])=><button key={id} type="button" data-do="tap" aria-pressed={mode===id} onClick={()=>change(id)}>{name}</button>)}</div>}
        {asking?<Code value={code} set={setCode}/>:<Field art="letter"><input type="email" required name="email" aria-label="Email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} autoCapitalize="none" autoCorrect="off" autoComplete="username"/></Field>}
        {(initial||resetting)&&<Password key={mode} fresh={resetting?'New password':mode==='signup'?'Password':undefined}/>}
        {mode==='signin'&&<button type="button" disabled={busy} className="link" onClick={()=>change('forgot')}>Forgot your password?</button>}
        <p role={notice.bad?'alert':'status'} className={'doorNote'+(notice.bad?' bad':'')}>{notice.bad??notice.good}</p>
        <button className="chunky" disabled={busy||asking&&code.length<6}>{busy?'One moment…':label}</button>
        {asking&&<button type="button" disabled={busy||wait>0} className="link" onClick={e=>send(e,true)}>{wait?'Send another in '+wait+'s':'Send another code'}</button>}
      </form>}
    </div>
  </div>
}
