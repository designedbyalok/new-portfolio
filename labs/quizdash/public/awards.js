import {finishedOn} from './learn.js'
export const tiers=[
  {"xp":15,"name":"First spark","color":"#ff7632","symbol":"bolt"},
  {"xp":100,"name":"Rising star","color":"#8060ff","symbol":"spark"},
  {"xp":400,"name":"In orbit","color":"#05c6ab","symbol":"orbit"},
  {"xp":900,"name":"Mastermind","color":"#ffa425","symbol":"crown"}
]
// Awards for how you play, not how much. Each is won once, and kept in `earned` as feat-<id>.1 so it follows the player's account.
// `need` is a count to work toward. The others happen in a single match.
export const feats=[
  {id:'win',name:'First win',how:'Win a match',won:'You won your first match.',color:'#ffbe1a'},
  {id:'perfect',name:'Flawless',how:'Get every question right in a match',won:'Every question right in one match.',color:'#f0383c'},
  {id:'week',name:'On fire',how:'Play 7 days in a row',won:'You played 7 days in a row.',color:'#ff7a1f',need:7},
  {id:'friend',name:'Friendly rival',how:'Beat a friend in a live match',won:'You beat a friend in a live match.',color:'#2ea7f2'},
  {id:'explorer',name:'Explorer',how:'Play 10 different topics',won:'You played 10 different topics.',color:'#e8a400',need:10},
  {id:'party',name:'Life of the party',how:'Win a party game',won:'You won a party game.',color:'#ff4f9a'}
]
const key = id => 'feat-'+id+'.1'
/** How far along a feat is, as {have, need, done}. */
export function featProgress({id,need=1},{earned={},stats={},daily}={}) {
  const done = !!(earned[key(id)] || id==='week'&&earned['days.7'])
  const have = done ? need : id==='week' ? daily?.count??0 : id==='explorer' ? Object.values(stats).filter(s=>s.total>0).length : 0
  return {have:Math.min(have,need),need,done:done||have>=need}
}
/** Every award a profile holds, newest first: "space.100" for a topic, "feat-win.1" for a feat. `known` says whether a topic exists. */
export function held(profile,known=()=>true,courses=[]) {
  const {earned={},stats={}} = profile
  const topics = Object.keys(stats).filter(known).flatMap(id=>tiers.filter(t=>stats[id].xp>=t.xp).map(t=>({key:id+'.'+t.xp,xp:t.xp,date:earned[id+'.'+t.xp]??0})))
  const others = feats.filter(f=>featProgress(f,profile).done).map(f=>({key:key(f.id),xp:0,date:earned[key(f.id)]??earned['days.7']??0}))
  const medals = courses.filter(c=>courseProgress(c,profile).done).map(c=>({key:courseKey(c.id),xp:0,date:earned[courseKey(c.id)]??0}))
  return [...topics,...others,...medals].sort((a,b)=>b.date-a.date||b.xp-a.xp).map(a=>a.key)
}
// One medal for each Learn course, given when all its unit checks are passed and kept in `earned` as course-<id>.1.
// `courses` is content/learn/courses.json: [{id,title,units,color}]. It earns no XP.
export const courseKey = id => 'course-'+id+'.1'
export function courseProgress({id,units},{earned={},learn}={}) {
  const done = !!earned[courseKey(id)] || !!finishedOn(units,learn), have = units.filter(u=>learn?.checks?.[u]?.passed).length
  return {have:done?units.length:have,need:units.length,done}
}
/** Records the medal for every course that is finished, dated by its last check. Also for progress that came from another device. */
export function giveCourses(profile,courses,now=Date.now()) {
  for(const {id,units} of courses) {
    const day = finishedOn(units,profile.learn)
    if(day && !profile.earned?.[courseKey(id)]) (profile.earned ??= {})[courseKey(id)] = Math.min(now,Date.parse(day+'T12:00:00'))
  }
}
/** Gives the feats a finished game earned. `marks` says which answers were right. */
export function giveFeats(profile,{marks=[],won=false,mode,bot=false},now=Date.now()) {
  const reached = {win:won, perfect:marks.length>=5&&marks.every(Boolean), friend:won&&mode==='private'&&!bot, party:won&&mode==='party'}
  for(const feat of feats) if(!profile.earned?.[key(feat.id)] && (reached[feat.id] || feat.need&&featProgress(feat,profile).done)) (profile.earned ??= {})[key(feat.id)] = now
}
