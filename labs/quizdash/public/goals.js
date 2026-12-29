// Three small goals a day. Finishing all of them earns a gift: something for your bird, or XP.
import {dayKey} from './daily.js'
import {gifts} from './looks.js'
import {bonus} from './progress.js'

export const GIFT_XP = 50
const effort = [{id:'games',need:2,name:'Finish 2 games'},{id:'right',need:10,name:'Get 10 answers right'}]
const skill = [{id:'wins',need:1,name:'Win a match'},{id:'row',need:3,name:'Get 3 right in a row'}]
const categories = ['Science','World','Music','India','Sports','Movies','Food','Gaming','Tech','TV shows','Arts']
const blank = day => ({day,games:0,right:0,wins:0,row:0,fresh:0,categories:[]})

/** The same three for everyone on a given day: one for playing, one for playing well, one for trying something else. */
export function goalsOn(day) {
  const n = Date.parse(day+'T00:00:00Z')/86400000, category = categories[n%categories.length]
  return [effort[n%2], skill[Math.floor(n/2)%2],
    n%3 ? {id:'category',need:1,name:'Play a topic in '+category,category} : {id:'fresh',need:1,name:'Play a topic you’ve never tried'}]
}
/** Today's goals, each with how far along it is. */
export function goalsToday(profile,day=dayKey()) {
  const now = profile.goals?.day===day ? profile.goals : blank(day)
  return goalsOn(day).map(goal=>{
    const have = Math.min(goal.need,goal.category?+now.categories.includes(goal.category):now[goal.id])
    return {...goal,have,done:have>=goal.need}
  })
}
/** Counts a finished game. Returns the names of the goals it completed; the third one also leaves a gift to open. */
export function track(profile,{marks,topic,fresh,won,last},categoryOf,day=dayKey()) {
  const was = goalsToday(profile,day), now = profile.goals = profile.goals?.day===day ? {...profile.goals} : blank(day)
  let row = 0
  for(const right of marks) { row = right?row+1:0; now.row = Math.max(now.row,row) }
  now.games++
  now.right += marks.filter(Boolean).length
  now.wins += Number(!!won)
  now.fresh += Number(!!fresh)
  const category = topic&&categoryOf(topic)
  if(category&&!now.categories.includes(category)) now.categories = [...now.categories,category]
  if(last) profile.lastTopic = last
  const all = goalsToday(profile,day)
  if(all.every(g=>g.done)&&!was.every(g=>g.done)) profile.ready = (profile.ready??0)+1
  return all.filter((g,i)=>g.done&&!was[i].done).map(g=>g.name)
}
/** Opens a waiting gift: XP in the topic played last, and on some a new item (see `need.gifts` in looks.js). */
export function openGift(profile,now=Date.now()) {
  if(!profile.ready) return null
  profile.ready--
  const nth = gifts(profile)+1
  // Kept with the awards, so it follows the player's account. Past the last item there is nothing left to count.
  if(nth<=40) (profile.earned ??= {})['gift.'+nth] = now
  const topic = profile.lastTopic ?? 'general-knowledge'
  bonus(profile,topic,GIFT_XP)
  return {topic,xp:GIFT_XP}
}
