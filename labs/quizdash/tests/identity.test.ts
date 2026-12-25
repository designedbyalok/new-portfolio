import {test,expect} from 'bun:test'
import {sqlite} from '../src/sqlite'
import {Accounts} from '../src/accounts'
import {issue,verify} from '../src/session'
import {identity} from '../src/identity'

test('email account on web and iOS shares progress, guest cannot read it',async()=>{
  const secret=crypto.randomUUID(),db=sqlite(),accounts=new Accounts(db,secret)
  let code=''
  const call=(path:string,body?:any,headers={},method=body?'POST':'GET')=>identity(new Request('http://localhost:3220/api/'+path,{
    method,headers:{'Content-Type':'application/json',Origin:'http://localhost:3220',...headers},body:body?JSON.stringify(body):undefined
  }),db.raw,secret,accounts,{sendCode:async m=>{code=m.otp}})
  const login={email:'test@example.org',name:'Trial',password:crypto.randomUUID()}
  expect((await call('sync')).status).toBe(401)
  const register=await call('auth/sign-up/email',login)
  expect(register.status).toBe(200)
  expect(register.headers.get('set-cookie')).toBeNull()
  expect(code).toMatch(/^\d{6}$/)
  expect((await call('auth/sign-in/email',login)).status).toBe(403)
  const confirm=()=>call('auth/email-otp/verify-email',{email:login.email,otp:code})
  const verified=await confirm()
  expect(verified.status).toBe(200)
  expect((await confirm()).ok).toBe(false)
  const cookie=verified.headers.get('set-cookie')!.split(';')[0]
  const profile=await (await call('sync',null,{cookie})).json()
  expect(profile.name).toBe('Trial')
  const headers={cookie,'X-Player':profile.id}
  const progress={profile:{stats:{flags:{xp:110,total:10,correct:8}},earned:{'flags.100':1700000000000}}}
  expect((await call('sync',progress,headers,'PUT')).status).toBe(200)
  expect((await call('sync',progress,{...headers,Origin:'https://example.com'},'PUT')).status).toBe(403)
  const guest=await issue(secret)
  const signIn=await call('auth/sign-in/email',login,{Authorization:'Bearer '+guest.token})
  expect(signIn.status).toBe(200)
  const native=await signIn.json()
  expect(native.user.profile.stats.flags.xp).toBe(110)
  expect((await verify(secret,native.token))?.device).toBe('u_'+profile.id)
  const before=code
  expect((await call('auth/email-otp/request-password-reset',{email:login.email})).status).toBe(200)
  expect(code).not.toBe(before)
  const password=crypto.randomUUID()
  const reset=()=>call('auth/email-otp/reset-password',{email:login.email,otp:code,password})
  expect((await reset()).ok).toBe(true)
  expect((await reset()).ok).toBe(false)
  expect(await accounts.active(await verify(secret,native.token))).toBeNull()
  expect((await call('sync',null,headers)).status).toBe(401)
  expect((await call('auth/sign-in/email',login)).ok).toBe(false)
  const after=await call('auth/sign-in/email',{...login,password},{'cf-connecting-ip':'192.0.2.12'})
  expect(after.status).toBe(200)
  const fresh={...headers,cookie:after.headers.get('set-cookie')!.split(';')[0]}
  expect((await (await call('sync',null,fresh)).json()).profile.stats.flags.xp).toBe(110)
  expect((await call('sync',null,fresh,'DELETE')).status).toBe(204)
  expect((await call('sync',null,{cookie})).status).toBe(401)
})
