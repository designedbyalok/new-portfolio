// Keeps Learn progress the same on the account and on a device, for the web (learn-sync.js) and the iPhone app (ios-learn.js).
// The device's copy is always saved first, so a failed sync loses nothing: the next one sends whatever the account doesn't have.
import {mergeLearn,mergePath,partOf,pathsIn,sameProgress} from '../public/learn.js'

/** How long to trust what the account said before asking again, when Learn is opened. */
const FRESH = 60000
const together = paths => Object.entries(paths).reduce((all,[path,part])=>mergeLearn(all,{ways:part.way?{[path]:part.way}:{},ideas:part.ideas,checks:part.checks}),undefined)

/**
 * `player()` is the signed-in player's id, or nothing for a guest. `ask(method,path,body)` calls /api/learn and returns its JSON.
 * Gives sync(local,keep): `local()` is this device's progress, and `keep(progress)` merges the account's into it. Does nothing for guests.
 */
export function createSync({player,ask}) {
  let cloud, whose, asked = 0, running, again

  async function round(local,keep) {
    const id = player(), mine = () => !!id&&player()===id
    if(!mine()) return
    if(whose!==id) { whose = id; cloud = null }
    if(!cloud||Date.now()-asked>FRESH) {
      const {paths} = await ask('GET','')
      if(!mine()) return
      cloud = paths
      asked = Date.now()
      keep(together(cloud))
    }
    for(const path of pathsIn(local())) {
      const part = mergePath(partOf(local(),path),cloud[path])
      if(cloud[path]&&sameProgress(part,cloud[path])) continue
      const saved = await ask('PUT','/'+path,part)
      if(!mine()) return
      cloud[path] = saved
      keep(together({[path]:saved}))
    }
  }

  return function sync(local,keep) {
    // One at a time. Anything that changes meanwhile goes in the next round.
    if(running) { again = true; return running }
    running = round(local,keep).catch(error=>console.warn('Learn:',error.message)).finally(()=>{
      running = null
      if(again) { again = false; return sync(local,keep) }
    })
    return running
  }
}
