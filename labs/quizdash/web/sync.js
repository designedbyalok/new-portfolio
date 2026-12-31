import {mergeDaily} from '../public/daily.js'
import {mergeLearn} from '../public/learn.js'
import {read,save,scope} from '../public/progress.js'
import {setAccount,stored,forgetDevice} from './session.js'
export let user=null
let timer,revision=0
async function call(path,method='GET',body,headers={}){
  const response=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json',...(user?{'X-Player':user.id}:{}),...headers},
    body:body&&JSON.stringify(body),cache:'no-store'})
  if(!response.ok){
    const {code}=await response.json().catch(()=>({}))
    const message=response.status===429?'Too many attempts. Wait a minute and try again.':
      response.status>=500?'Something went wrong. Try again shortly.':
      code==='EMAIL_NOT_VERIFIED'?'Check your email for a new code.':
      path.includes('email-otp')?'Check your email and code, or request another code.':
      response.status===403?'Sign in over HTTPS or localhost.':'Check your email and password and try again.'
    throw Object.assign(new Error(message),{code,status:response.status})
  }
  return response.status===204?null:response.json()
}
export async function restore(guest){
  // This browser's guest challenges and ranking points move to the account.
  const guestSession=stored()
  const account=await call('sync','GET',undefined,guestSession?{Authorization:'Bearer '+guestSession.token}:{})
  setAccount(account.session)
  if(guestSession)forgetDevice()
  user=account
  scope(account.id)
  const local=read()
  // "Player" only means the account has no name yet.
  const profile={...local,name:account.name==='Player'?[guest?.name,local.name].find(n=>n&&n!=='Player')??'':account.name,avatar:account.avatar}
  for(const source of [guest,account.profile]) {
    if(!source)continue
    for(const [id,stats] of Object.entries(source.stats??{}))
      if(!profile.stats[id]||stats.xp>=profile.stats[id].xp)profile.stats[id]=stats
    profile.saved=[...new Set([...profile.saved,...(source.saved??[])])]
    profile.earned={...profile.earned,...source.earned}
    profile.daily=mergeDaily(profile.daily,source.daily)
  }
  if(guest?.goals?.day>(profile.goals?.day??''))profile.goals=guest.goals
  if(guest?.ready>(profile.ready??0))profile.ready=guest.ready
  // The account's own Learn progress arrives separately (learn-sync.js).
  if(guest?.learn)profile.learn=mergeLearn(profile.learn,guest.learn)
  save(profile)
  return profile
}
export async function authenticate(mode,{email,password,otp},name) {
  const post=(path,data)=>call('auth/'+path,'POST',{email,...data})
  switch(mode){
    case 'signup':return post('sign-up/email',{password,name})
    case 'signin':return post('sign-in/email',{password})
    case 'verify':return post('email-otp/verify-email',{otp})
    case 'resend':return post('email-otp/send-verification-otp',{type:'email-verification'})
    case 'forgot':return post('email-otp/request-password-reset',{})
    case 'reset':return post('email-otp/reset-password',{password,otp})
    default:throw Error('Select a sign-in method.')
  }
}
export async function logout(remove=false){
  clearTimeout(timer)
  revision++
  if(remove)await call('sync','DELETE',{})
  else await call('auth/sign-out','POST',{})
  if(remove) localStorage.removeItem('quizdash.v1.'+user.id)
  scope('')
  setAccount(null)
  user=null
  return read()
}
export function push(profile,toast) {
  if(!user)return
  const id=++revision
  clearTimeout(timer)
  timer=setTimeout(async()=>{
    const {name,avatar,stats,earned,saved,daily}=profile
    try{await call('sync','PUT',{name,avatar,profile:{stats,earned,saved,daily}})}
    catch {if(id===revision)toast('Saved locally. Sign in again to resume sync.')}
  },180)
}
