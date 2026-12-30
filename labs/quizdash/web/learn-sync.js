// Learn progress and the signed-in player's account, on the web. The rules are in learn-cloud.js.
import {createSync} from './learn-cloud.js'
import {user} from './sync.js'
import {accountToken} from './session.js'

async function ask(method,path,body) {
  const token = accountToken()
  if(!token) throw new Error('Signed out')
  const response = await fetch('/api/learn'+path,{method,headers:{Authorization:'Bearer '+token,...(body&&{'Content-Type':'application/json'})},body:body&&JSON.stringify(body),cache:'no-store'})
  if(!response.ok) throw new Error('Learn sync failed: '+response.status)
  return response.json()
}

export const syncLearn = createSync({player:()=>user?.id,ask})
