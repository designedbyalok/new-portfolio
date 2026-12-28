import {correct as isCorrect} from './answers.js'
import {playedToday,tenths} from './daily.js'
import {tiers} from "./awards.js"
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
export function record(profile, game) {
  const {id, topic, results, players, me, mode} = game
  if (profile.history.some(m=>m.id === id)) return
  const match = {id, topic, mode, me, results, players, date: Date.now(), xp:0, awards:[], upgrades:[], correct:0, streak:0}
  profile.daily = playedToday(profile.daily)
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
/** XP for a finished challenge: 10 for each correct answer, times the daily run, once per challenge. */
export function award(profile, id, results) {
  profile.awarded ??= []
  if (profile.awarded.includes(id)) return
  profile.awarded = [id,...profile.awarded].slice(0,100)
  profile.daily = playedToday(profile.daily)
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
}
