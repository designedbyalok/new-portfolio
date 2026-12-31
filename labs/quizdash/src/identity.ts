import {betterAuth} from 'better-auth'
import {emailOTP} from 'better-auth/plugins/email-otp'
import {Accounts,routeAccounts} from './accounts'
import {verify} from './session'
import {sendCode,type AuthConfig} from './auth-email'

const paths=new Set(['sign-up/email','sign-in/email','sign-out','google','callback/google','exchange',
  'email-otp/send-verification-otp','email-otp/verify-email','email-otp/request-password-reset','email-otp/reset-password'])
export function identityRoute(path:string) {
  return path==='/api/sync' || (path.startsWith('/api/auth/') && paths.has(path.slice(10)))
}

const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}
function reject(status=401,message='Sign in to sync your progress.') {
  return Response.json({message},{status,headers})
}
function redirect(url:string) {
  return new Response(null,{status:302,headers:{...headers,Location:url}})
}
const firstName=(name?:string)=>String(name??'').trim().split(/\s+/)[0]!.slice(0,18)||'Player'
const validChallenge=/^[0-9a-f]{64}$/
async function digest(value:string) {
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
}
function cookieJar(response:Response) {
  return new Headers({cookie:response.headers.getSetCookie().map(s=>s.split(';')[0]).join('; ')})
}

// Both clients use the same Better Auth identity. The app uses a system browser
// for Google, then redeems a short-lived code bound to its private verifier.
export async function identity(req:Request, database:any, secret:string, accounts:Accounts,config:AuthConfig={}) {
  const url=new URL(req.url),{origin,pathname,protocol}=url
  const path=pathname.slice(10)
  const source=req.headers.get('Origin')
  if(source && source!==origin) return reject(403)
  if(protocol!=='https:' && !['localhost','127.0.0.1','[::1]'].includes(url.hostname)) return reject(403)
  if(!identityRoute(pathname))return reject(404)
  if(req.method!=='GET' && !req.headers.get('content-type')?.startsWith('application/json')) return reject(415)
  const google=config.GOOGLE_CLIENT_ID && config.GOOGLE_CLIENT_SECRET
  const auth=betterAuth({database,secret,baseURL:origin,appName:'Quizdash',
    socialProviders:google?{google:{clientId:config.GOOGLE_CLIENT_ID!,clientSecret:config.GOOGLE_CLIENT_SECRET!,
      prompt:'select_account',requireEmailVerification:true,
      // Everyone they play sees this, so it is the first name only.
      mapProfileToUser:p=>({name:firstName(p.given_name||p.name)})}}:{},
    account:{accountLinking:{requireLocalEmailVerified:true},encryptOAuthTokens:true},
    emailAndPassword:{enabled:true,minPasswordLength:10,maxPasswordLength:128,requireEmailVerification:true,
      revokeSessionsOnPasswordReset:true,onPasswordReset:({user})=>accounts.resetSessions(user.id)},
    emailVerification:{sendOnSignUp:true,sendOnSignIn:true,autoSignInAfterVerification:true},
    plugins:[emailOTP({overrideDefaultEmailVerification:true,expiresIn:600,allowedAttempts:5,storeOTP:'hashed',
      sendVerificationOTP:message=>sendCode(config,message)})],
    advanced:{ipAddress:{ipAddressHeaders:['cf-connecting-ip']}},
    rateLimit:{enabled:true,storage:'database',window:60,max:20}})
  if(pathname==='/api/sync') {
    const info=await auth.api.getSession({headers:req.headers})
    if(!info?.user.emailVerified) return reject()
    // The page sends its guest session once after signing in, so the guest's challenges and points move over.
    const claim=req.method==='GET'?req.headers.get('Authorization')?.match(/^Bearer (\S+)$/)?.[1]:undefined
    const guest=claim?await verify(secret,claim):null
    const {user,token,exp}=await accounts.identify('email:'+info.user.id,{name:info.user.name},guest??undefined)
    // The session is for the page's memory only. It identifies the player in matches, challenges and rankings.
    if(req.method==='GET')return Response.json({...user,session:{token,exp}},{headers})
    if(req.method!=='PUT'&&req.method!=='DELETE')return reject(405)
    if(req.headers.get('X-Player')!==user.id) return reject(409)
    return routeAccounts(req,'/api/me',{device:'u_'+user.id,exp:info.session.expiresAt.getTime()},accounts)
  }
  if(path==='google' || path==='callback/google'){
    if(req.method!=='GET') return reject(405)
    const fail=origin+'/?auth=failed'
    const app='quizdash://signin'
    const failure=origin+'/auth/mobile-error'
    if(!google)return redirect(url.searchParams.has('challenge')?app+'?error=unavailable':fail)
    if(path==='google'){
      const challenge=url.searchParams.get('challenge')
      if(challenge!==null&&!validChallenge.test(challenge)) return reject(400)
      const callbackURL=challenge?origin+'/auth/mobile?challenge='+challenge:origin+'/?auth=success'
      const response=await auth.api.signInSocial({body:{provider:'google',callbackURL,
        errorCallbackURL:challenge?failure:fail},headers:req.headers,asResponse:true})
      const target=response.headers.get('location')
      if(!target||new URL(target).origin!=='https://accounts.google.com')return redirect(fail)
      const start=redirect(target)
      for(const cookie of response.headers.getSetCookie()) start.headers.append('Set-Cookie',cookie)
      return start
    }
    const response=await auth.handler(req)
    const dest=new URL(response.headers.get('location')||fail,origin)
    if(dest.origin!==origin) return redirect(fail)
    if(dest.pathname==='/auth/mobile-error') return redirect(app+'?error=cancelled')
    // Only a successful, state-checked OAuth response can mint a mobile code.
    if(dest.pathname==='/auth/mobile'){
      const challenge=dest.searchParams.get('challenge')||''
      const jar=cookieJar(response)
      const info=await auth.api.getSession({headers:jar})
      if(!info?.user.emailVerified||!validChallenge.test(challenge))return redirect(app+'?error=invalid')
      await auth.api.signOut({headers:jar})
      return redirect(app+'?code='+await accounts.handoff(challenge,info.user.id))
    }
    if(dest.searchParams.get('auth')!=='success')return redirect(fail)
    return new Response(null,{status:302,headers:response.headers})
  }
  if(req.method!=='POST')return reject(405)
  const bearer=req.headers.get('Authorization')?.match(/^Bearer (\S+)$/)?.[1]
  const guest=bearer?await accounts.active(await verify(secret,bearer)):null
  if(bearer&&!guest)return Response.json({code:'INVALID_DEVICE_SESSION'},{status:401,headers})
  if(path==='exchange'){
    if(!guest)return reject()
    const {code,verifier}=await req.json().catch(()=>({})) as any ?? {}
    if(typeof code!=='string'||code.length!==36||typeof verifier!=='string'||!validChallenge.test(verifier))return reject(400)
    const result=await accounts.redeem(code,await digest(verifier),guest)
    return result?Response.json(result,{headers}):reject()
  }
  if(['sign-up/email','email-otp/send-verification-otp','email-otp/request-password-reset'].includes(path)
    && !config.sendCode && !config.RESEND_API_KEY)return reject(503,'Email delivery is not available yet.')
  if(path==='email-otp/send-verification-otp'){
    const body=await req.clone().json().catch(()=>null) as any
    if(body?.type!=='email-verification')return reject(400)
  }
  const response=await auth.handler(req)
  response.headers.set('Cache-Control','no-store')
  if(!response.ok || path==='sign-out')return response
  if(path==='sign-up/email')return Response.json({verificationRequired:true},{headers})
  if(!guest||!['sign-in/email','email-otp/verify-email'].includes(path))return response
  const data=await response.json() as any
  if(!data.token || !data.user?.id || !data.user.emailVerified) return reject()
  const result=await accounts.identify('email:'+data.user.id,{name:data.user.name},guest)
  await auth.api.signOut({headers:cookieJar(response)})
  return Response.json(result,{headers})
}
