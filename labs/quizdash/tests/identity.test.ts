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

test('Google uses the registered redirect and a one-use app handoff tied to the initiating device',async()=>{
  const db=sqlite(),secret=crypto.randomUUID(),accounts=new Accounts(db,secret)
  const config={GOOGLE_CLIENT_ID:'client.apps.googleusercontent.com',GOOGLE_CLIENT_SECRET:crypto.randomUUID()}
  const origin='http://localhost:3220'
  const get=(path:string)=>identity(new Request(origin+'/api/auth/'+path),db.raw,secret,accounts,config)
  const verifier=crypto.randomUUID().replaceAll('-','').repeat(2)
  const challenge=new Bun.CryptoHasher('sha256').update(verifier).digest('hex')
  for(const path of ['google','google?challenge='+challenge]){
    const response=await get(path)
    const target=new URL(response.headers.get('location')!)
    expect(target.origin).toBe('https://accounts.google.com')
    expect(target.searchParams.get('redirect_uri')).toBe(origin+'/api/auth/callback/google')
    expect(target.searchParams.get('scope')!.split(' ').sort()).toEqual(['email','openid','profile'])
    expect(target.searchParams.has('state')).toBe(true)
    expect(response.headers.has('set-cookie')).toBe(true)
  }
  expect((await get('google?challenge=short')).status).toBe(400)
  expect((await get('sign-in/social')).status).toBe(404)
  await db.run('INSERT INTO "user"(id,name,email,emailVerified,createdAt,updatedAt) VALUES(?,?,?,?,?,?)','sample','Player','test@example.com',1,Date.now(),Date.now())
  const code=await accounts.handoff(challenge,'sample')
  const guest=await issue(secret)
  const exchange=(verifier:string)=>identity(new Request(origin+'/api/auth/exchange',{
    method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+guest.token},
    body:JSON.stringify({code,verifier})
  }),db.raw,secret,accounts,config)
  expect((await exchange('a'.repeat(64))).status).toBe(401)
  const login=await exchange(verifier)
  expect(login.status).toBe(200)
  expect((await login.json()).user.name).toBe('Player')
  expect((await exchange(verifier)).status).toBe(401)
  const expired=await accounts.handoff(challenge,'sample')
  await db.run('UPDATE auth_handoffs SET expires_at=0')
  expect(await accounts.redeem(expired,challenge,guest)).toBeNull()
  db.raw.close()
})

test('iOS signup waits for verification, resends and restores by email without returning a browser cookie',async()=>{
  const db=sqlite(),secret=crypto.randomUUID(),accounts=new Accounts(db,secret)
  const guest=await issue(secret),email='tester@example.org'
  const codes:string[]=[]
  const post=(path:string,body:Record<string,string>)=>identity(new Request('http://localhost:3220/api/auth/'+path,{
    method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+guest.token,'cf-connecting-ip':'192.0.2.14'},
    body:JSON.stringify({email,...body})
  }),db.raw,secret,accounts,{sendCode:async m=>{codes.push(m.otp)}})
  expect(await (await post('sign-up/email',{name:'Player',password:crypto.randomUUID()})).json()).toEqual({verificationRequired:true})
  expect((await post('email-otp/send-verification-otp',{type:'sign-in'})).status).toBe(400)
  expect((await post('email-otp/send-verification-otp',{type:'email-verification'})).ok).toBe(true)
  expect(codes.length).toBe(2)
  const reply=await post('email-otp/verify-email',{otp:codes[1]})
  expect(reply.status).toBe(200)
  expect(reply.headers.has('set-cookie')).toBe(false)
  const result=await reply.json()
  expect((await accounts.active(await verify(secret,result.token)))?.device).toBe('u_'+result.user.id)
  db.raw.close()
})


test('Google OAuth callback creates the same player via browser cookie and iOS exchange',async()=>{
  // Simulate only the remote Google endpoints. Better Auth still checks the
  // callback state, cookie and provider token before Quizdash issues its code.
  const db=sqlite(),secret=crypto.randomUUID(),accounts=new Accounts(db,secret)
  const config={GOOGLE_CLIENT_ID:'test.apps.googleusercontent.com',GOOGLE_CLIENT_SECRET:crypto.randomUUID()}
  const origin='https://quizdash.example.org'
  const request=(path:string,init?:RequestInit)=>identity(new Request(origin+'/api/'+path,init),db.raw,secret,accounts,config)
  const cookies=(r:Response)=>r.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ')
  const verifier='2'.repeat(64)
  const challenge=new Bun.CryptoHasher('sha256').update(verifier).digest('hex')
  const pair=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',hash:'SHA-256',modulusLength:2048,publicExponent:new Uint8Array([1,0,1])},true,['sign','verify'])
  const key={...await crypto.subtle.exportKey('jwk',pair.publicKey),kid:'test',alg:'RS256'}
  const original=globalThis.fetch
  let nonce:string|null
  globalThis.fetch=(async(input:RequestInfo|URL)=>{
    const url=String(input instanceof Request?input.url:input)
    if(url==='https://www.googleapis.com/oauth2/v3/certs')return Response.json({keys:[key]})
    if(url!=='https://oauth2.googleapis.com/token')throw Error('Unexpected provider request')
    const now=Math.floor(Date.now()/1000)
    const claims={sub:'test-123',iss:'https://accounts.google.com',aud:config.GOOGLE_CLIENT_ID,
      email:'sample@example.org',email_verified:true,name:'Mina Rao Kapoor',given_name:'Mina',iat:now,exp:now+600,nonce}
    const data=[{alg:'RS256',kid:key.kid},claims].map(x=>Buffer.from(JSON.stringify(x)).toString('base64url')).join('.')
    const signature=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',pair.privateKey,new TextEncoder().encode(data))
    return Response.json({access_token:'test',token_type:'Bearer',expires_in:3600,id_token:data+'.'+Buffer.from(signature).toString('base64url')})
  }) as typeof fetch
  try{
    const roundTrip=async(native:boolean)=>{
      const start=await request('auth/google'+(native?'?challenge='+challenge:''))
      const params=new URL(start.headers.get('location')!).searchParams
      nonce=params.get('nonce')
      return request('auth/callback/google?code=sample&state='+encodeURIComponent(params.get('state')!),{headers:{cookie:cookies(start)}})
    }
    const web=await roundTrip(false)
    expect(web.headers.get('location')).toBe(origin+'/?auth=success')
    const synced=await request('sync',{headers:{cookie:cookies(web)}})
    expect(synced.status).toBe(200)
    // The first name only: everyone they play sees it.
    expect((await synced.clone().json()).name).toBe('Mina')
    const mobile=await roundTrip(true)
    const target=new URL(mobile.headers.get('location')!)
    expect(target.protocol).toBe('quizdash:')
    expect(target.hostname).toBe('signin')
    expect(mobile.headers.has('set-cookie')).toBe(false)
    const guest=await issue(secret)
    const exchange=await request('auth/exchange',{method:'POST',
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+guest.token},
      body:JSON.stringify({code:target.searchParams.get('code'),verifier})})
    expect(exchange.status).toBe(200)
    expect((await exchange.json()).user.id).toBe((await synced.json()).id)
    expect((await request('sync',{headers:{cookie:cookies(web)}})).status).toBe(200)
  }finally{
    globalThis.fetch=original
    db.raw.close()
  }
})


test('the check on every signed-in request finds the account by its key, never by reading them all',async()=>{
  const db=sqlite(),asked:string[]=[]
  const accounts=new Accounts({...db,first:(sql,...args)=>{ asked.push(sql); return db.first(sql,...args) }},'secret')
  await accounts.active({device:'u_someone',exp:Date.now()} as any)
  expect(asked).toHaveLength(1)
  const plan=(db.raw.query('EXPLAIN QUERY PLAN '+asked[0]).all('someone') as {detail:string}[]).map(row=>row.detail)
  expect(plan.filter(step=>step.startsWith('SCAN'))).toEqual([])
})
