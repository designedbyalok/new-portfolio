export type CodeMessage = { email:string, otp:string, type:string }
export type AuthConfig = {
  GOOGLE_CLIENT_ID?:string, GOOGLE_CLIENT_SECRET?:string, RESEND_API_KEY?:string,
  sendCode?:(message:CodeMessage)=>Promise<void>
}

export async function sendCode(config:AuthConfig,message:CodeMessage) {
  if(config.sendCode) return config.sendCode(message)
  const {email,otp,type}=message
  if(!config.RESEND_API_KEY || !/^\d{6}$/.test(otp)) throw new Error('Email delivery is not configured')
  const title=type==='forget-password'?'Reset your Quizdash password':'Verify your Quizdash email'
  const footer='This code expires in 10 minutes. If you didn’t request it, you can ignore this email.'
  const response=await fetch('https://api.resend.com/emails',{
    method:'POST',
    headers:{Authorization:'Bearer '+config.RESEND_API_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({
      from:'Quizdash <accounts@designedbyalok.com>',to:[email],subject:title,
      text:title+'\n\nEnter this code in Quizdash: '+otp+'\n\n'+footer,
      html:`<div style="margin:auto;max-width:440px;padding:32px;color:#201537;font-family:Helvetica,Arial,sans-serif">
        <strong style="color:#6430c4">Quizdash</strong><h1 style="font-size:24px">${title}</h1>
        <p>Enter this code in the app or on the website.</p>
        <p style="font-size:34px;font-weight:700;letter-spacing:6px;padding:22px;text-align:center;background:#f3eeff;border-radius:18px">${otp}</p>
        <p style="color:#675e79;line-height:1.5">${footer}</p></div>`
    }),signal:AbortSignal.timeout(8000)
  })
  if(!response.ok) throw new Error('Email delivery failed ('+response.status+')')
}
