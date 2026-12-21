import {read,save,scope} from '../public/progress.js'
export let user=null
let timer,revision=0
async function call(path,method='GET',body){
  const response=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json',...(user?{'X-Player':user.id}:{})},
    body:body&&JSON.stringify(body),cache:'no-store'})
  if(!response.ok) throw Error(response.status===429?'Too many attempts. Try later.':response.status===403?'Sign in over HTTPS or localhost.':'Couldn’t sync. Check your credentials and connection.')
  return response.status===204?null:response.json()
}
export async function restore(guest){
  const account=await call('sync')
  user=account
  scope(account.id)
  const local=read()
  const profile={...local,name:account.name,avatar:account.avatar}
  for(const source of [guest,account.profile]) {
    if(!source)continue
    for(const [id,stats] of Object.entries(source.stats??{}))
      if(!profile.stats[id]||stats.xp>=profile.stats[id].xp)profile.stats[id]=stats
    profile.saved=[...new Set([...profile.saved,...(source.saved??[])])]
    profile.earned={...profile.earned,...source.earned}
  }
  save(profile)
  return profile
}
export async function login(form,guest) {
  const data=new FormData(form)
  await call('auth/'+form.dataset.mode+'/email','POST',{email:data.get('email'),password:data.get('password'),name:guest.name||'Player'})
  return restore(guest)
}
export async function logout(remove=false){
  clearTimeout(timer)
  revision++
  if(remove)await call('sync','DELETE',{})
  else await call('auth/sign-out','POST',{})
  if(remove) localStorage.removeItem('quizdash.v1.'+user.id)
  scope('')
  user=null
  return read()
}
export function push(profile,toast) {
  if(!user)return
  const id=++revision
  clearTimeout(timer)
  timer=setTimeout(async()=>{
    const {name,avatar,stats,earned,saved}=profile
    try{await call('sync','PUT',{name,avatar,profile:{stats,earned,saved}})}
    catch {if(id===revision)toast('Saved locally. Sign in again to resume sync.')}
  },180)
}
