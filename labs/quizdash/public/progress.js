import {correct as isCorrect} from './answers.js'
import {playedToday,tenths} from './daily.js'
import {tiers} from "./awards.js"
import {runs} from "./looks.js"
const initial = () => ({name:'',avatar:0,sound:true,reactions:true,saved:[],earned:{},stats:{},history:[],seen:{}})
let storageKey = 'quizdash.v1'
export const scope=id=>{storageKey='quizdash.v1'+(id?'.'+id:'')}

export function questionHash(q) {
  const s = q?.image || q?.prompt
  if (!s) return ''
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(36)
}
const MAX_SEEN_PER_TOPIC = 200
export function seenFor(profile, topic, limit = 80) {
  const seen = profile?.seen ?? {}
  if (topic === 'mixed') {
    const out = []
    const lists = Object.values(seen).filter(Array.isArray)
    let i = 0
    while (out.length < limit && lists.some(l => i < l.length)) {
      for (const l of lists) {
        if (i < l.length && out.length < limit) out.push(l[i])
      }
      i++
    }
    return [...new Set(out)]
  }
  return Array.isArray(seen[topic]) ? seen[topic].slice(0, limit) : []
}
function see(profile, topic, hash) {
  if (!hash) return
  profile.seen ??= {}
  const list = Array.isArray(profile.seen[topic]) ? profile.seen[topic] : []
  profile.seen[topic] = [hash, ...list.filter(x => x !== hash)].slice(0, MAX_SEEN_PER_TOPIC)
}
export function read() {
  try { return {...initial(), ...JSON.parse(localStorage.getItem(storageKey))} }
  catch { return initial() }
}
export function save(profile) {
  try { localStorage.setItem(storageKey,JSON.stringify(profile)); return true }
  catch { return false }
}
export function level(xp=0) {
  return {number: Math.floor(xp/100)+1, progress: xp%100}
}
const listed = names => names.length<2 ? names[0] : names.slice(0,-1).join(', ')+' and '+names.at(-1)

/** Players still in the party from first to last, with those level sharing a place. */
export function standings(players) {
  return players.map((p,i)=>({...p,i})).sort((a,b)=>!!a.left-!!b.left||b.score-a.score)
    .map(p=>({...p,place:1+players.filter(o=>!o.left&&o.score>p.score).length}))
}
/** The two sides of a team match: yours first. */
export function sides({players,me}) {
  return [players[me].team,1-players[me].team].map(team=>{
    const list = players.map((p,i)=>({...p,i})).filter(p=>p.team===team)
    return {team,players:list,score:list.reduce((n,p)=>n+p.score,0)}
  })
}
/**
 * A party as a match between two, which is how history has always been kept: you against the best of
 * the others, or your team against theirs. Every version of the apps can read it.
 */
export function headToHead(game) {
  const {players,me,teams} = game
  if (game.mode!=='party') return game
  const table = standings(players), rival = table.find(p=>p.i!==me)
  const two = [me,rival.i], side = teams && sides(game)
  const slim = ({name,avatar,score}) => ({name,avatar,score,away:false})
  return {...game, me:0,
    players: teams ? side.map((s,i)=>({...slim(s.players[0]),name:i?listed(s.players.map(p=>p.name)):players[me].name,score:s.score})) : two.map(i=>slim(players[i])),
    results: game.results.map(q=>({...q,picks:two.map(i=>q.picks[i]),points:two.map(i=>q.points[i]),winner:two.indexOf(q.winner)})),
    party: teams ? {place:side[0].score<side[1].score?2:1,of:2,teams:true} : {place:table.find(p=>p.i===me).place,of:players.length,teams:false}}
}
/** Remembers the longest runs reached, so what they earned stays after the run ends. */
function keepRun(profile) {
  for (const days of runs) if (profile.daily.count>=days) (profile.earned ??= {})['days.'+days] ??= Date.now()
}
/** A finished Learn run counts for the days in a row. It earns no XP. */
export function attend(profile) {
  profile.daily = playedToday(profile.daily)
  keepRun(profile)
}
/** A finished challenge on a Learn unit: a day played, and like the rest of Learn no XP. */
export function attendOnce(profile, id) {
  profile.awarded ??= []
  if (profile.awarded.includes(id)) return
  profile.awarded = [id,...profile.awarded].slice(0,100)
  attend(profile)
}
export function record(profile, played) {
  const game = headToHead(played)
  const {id, topic, results, players, me, mode} = game
  if (profile.history.some(m=>m.id === id)) return
  const match = {...(game.party && {party:game.party}), id, topic, mode, me, results, players, date: Date.now(), xp:0, awards:[], upgrades:[], correct:0, streak:0}
  profile.daily = playedToday(profile.daily)
  keepRun(profile)
  match.days = profile.daily.count
  let streak=0
  for (const q of results) {
    see(profile, q.topic, questionHash(q))
    const stats = profile.stats[q.topic] ??= {xp:0,total:0,correct:0}
    const correct = isCorrect(q,me)
    streak = correct ? streak+1 : 0
    match.streak = Math.max(match.streak,streak)
    const points = correct ? (q.winner === me ? 15 : 10)*tenths(match.days)/10 : 0
    const before = level(stats.xp)
    stats.total++
    stats.correct += Number(correct)
    for(const tier of tiers) if(stats.xp<tier.xp && stats.xp+points>=tier.xp){
      const id=q.topic+'.'+tier.xp
      profile.earned??={}
      profile.earned[id]=match.date
      match.awards.push(id)
    }
    stats.xp += points
    match.xp += points
    match.correct += Number(correct)
    if (level(stats.xp).number !== before.number) match.upgrades.push(q.topic)
  }
  profile.history = [match,...profile.history].slice(0,50)
  return match
}
/** XP that didn't come from an answer. */
export function bonus(profile, topic, xp) {
  const stats = profile.stats[topic] ??= {xp:0,total:0,correct:0}
  for (const tier of tiers) if (stats.xp<tier.xp && stats.xp+xp>=tier.xp) (profile.earned ??= {})[topic+'.'+tier.xp] = Date.now()
  stats.xp += xp
}
/** XP for a finished challenge: 10 for each correct answer, times the daily run, once per challenge. */
export function award(profile, id, results) {
  profile.awarded ??= []
  if (profile.awarded.includes(id)) return
  profile.awarded = [id,...profile.awarded].slice(0,100)
  profile.daily = playedToday(profile.daily)
  keepRun(profile)
  const xp = tenths(profile.daily.count)
  for (const {topic, hash, correct} of results) {
    see(profile, topic, hash)
    const stats = profile.stats[topic] ??= {xp:0,total:0,correct:0}
    stats.total++
    if (!correct) continue
    stats.correct++
    for (const tier of tiers) if (stats.xp<tier.xp && stats.xp+xp>=tier.xp) (profile.earned ??= {})[topic+'.'+tier.xp] = Date.now()
    stats.xp += xp
  }
  return true
}
