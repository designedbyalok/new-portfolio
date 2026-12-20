const initial = () => ({name:'',avatar:0,sound:true,saved:[],stats:{},history:[]})
const storageKey = 'quizdash.v1'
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
  const match = {id, topic, mode, me, results, players, date: Date.now(), xp:0, upgrades:[], correct:0, streak:0}
  let streak=0
  for (const q of results) {
    const stats = profile.stats[q.topic] ??= {xp:0,total:0,correct:0}
    const correct = q.picks[me]?.choice === q.key
    streak = correct ? streak+1 : 0
    match.streak = Math.max(match.streak,streak)
    const points = correct ? (q.winner === me ? 15 : 10) : 0
    const before = level(stats.xp)
    stats.total++
    stats.correct += Number(correct)
    stats.xp += points
    match.xp += points
    match.correct += Number(correct)
    if (level(stats.xp).number !== before.number) match.upgrades.push(q.topic)
  }
  profile.history = [match,...profile.history].slice(0,50)
  return match
}
