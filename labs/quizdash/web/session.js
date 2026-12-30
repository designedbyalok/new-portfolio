// Who this browser is to the server: a guest session kept here, or the signed-in account's,
// kept in memory only. Challenges, rankings and live matches all use it.
const KEY='quizdash.device'
let account=null
const valid = s => s?.exp>Date.now()+60000
export function stored() { try { const s=JSON.parse(localStorage.getItem(KEY)); return valid(s)?s:null } catch { return null } }
export function forgetDevice() { try { localStorage.removeItem(KEY) } catch {} }
export function setAccount(session) { account=session??null }
/** The signed-in account's token, never a guest's. */
export const accountToken = () => valid(account)?account.token:null
/** A browser that never played has nothing to ask the server for. */
export const hasDevice = () => valid(account)||!!stored()

/** Guests stay the same player for as long as they keep coming back. */
let renewed
function renew(known) {
  if(renewed||known.exp-Date.now()>15*86400000)return
  renewed=true
  fetch('/api/session',{method:'POST',headers:{Authorization:'Bearer '+known.token}}).then(res=>res.ok?res.json():null).then(fresh=>{
    // Not if someone signed in, or the session changed, meanwhile.
    if(fresh?.device===known.device&&stored()?.token===known.token)localStorage.setItem(KEY,JSON.stringify(fresh))
  }).catch(()=>{})
}
let making
export async function token() {
  if(valid(account))return account.token
  const known=stored()
  if(known) { renew(known); return known.token }
  making??=fetch('/api/session',{method:'POST'}).then(async res=>{
    if(!res.ok)throw Error('Quizdash is unavailable right now. Try again shortly.')
    const made=await res.json()
    try { localStorage.setItem(KEY,JSON.stringify(made)) } catch {}
    return made.token
  }).finally(()=>{making=null})
  return making
}
/** For live matches, which are played even when this fails; they are just not ranked. */
export const tokenSoon = (ms=1500) => Promise.race([token(),new Promise(done=>setTimeout(done,ms))]).catch(()=>undefined)

export async function api(method,path,body) {
  for(let again=false;;again=true) {
    let res
    try {
      res=await fetch('/api/'+path,{method,headers:{Authorization:'Bearer '+await token(),...(body&&{'Content-Type':'application/json'})},body:body&&JSON.stringify(body)})
    } catch(e) { throw e instanceof TypeError?Error('Couldn’t reach Quizdash. Check your connection and try again.'):e }
    if(res.status===401&&!again){ account=null; forgetDevice(); continue }
    if(res.ok)return res.json()
    const {error,message}=await res.json().catch(()=>({}))
    throw Object.assign(Error(message||'Something went wrong. Try again shortly.'),{kind:error})
  }
}
