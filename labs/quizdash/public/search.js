// Finds topics by name, forgiving a slip or two. The iPhone app has the same rules in SearchPage.swift.
import {info,topics,title} from './lobby.js'

export const plain = text => text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
/** What else a topic can be found by. */
const about = id => { const p=info[id]; return plain([id,p.category,...(p.keywords??[]),p.visual?'pictures images':''].join(' ')) }

/** Whether two words are a slip of the finger apart. Only the start of the longer one has to match. */
export function near(typed,word) {
  const b = word.slice(0,typed.length+1), slips = typed.length>6?2:1
  if(typed.length<3) return word.startsWith(typed)
  if(b.length+slips<typed.length || typed[0]!==b[0]) return false
  const row = Array.from({length:b.length+1},(_,i)=>i)
  for(let i=1;i<=typed.length;i++) {
    let last = row[0]
    row[0] = i
    for(let j=1;j<=b.length;j++) {
      const was = row[j]
      row[j] = Math.min(row[j]+1,row[j-1]+1,last+(typed[i-1]===b[j-1]?0:1))
      last = was
    }
  }
  return Math.min(...row.slice(-slips-1))<=slips
}
function score(words,id) {
  const name = plain(title(id)), parts = name.split(' '), asked = words.split(' ')
  if(name===words) return 0
  if(name.startsWith(words)) return 1
  // Every word you typed starts a word in the name, in any order.
  if(asked.every(a=>parts.some(p=>p.startsWith(a)))) return 2
  // One or two letters match half the library, so those only count at the start of a word.
  if(words.length<3) return null
  if(name.includes(words)) return 3
  if(plain(info[id].category).startsWith(words)) return 4
  return about(id).includes(words)?5:null
}
const best = (score,ids) => ids.map(id=>[id,score(id)]).filter(([,n])=>n!=null)
  .sort(([a,m],[b,n])=>m-n||title(a).length-title(b).length||title(a).localeCompare(title(b))).map(([id])=>id)
/** Best first: the name itself, its start, the start of a word in it, anywhere in it, its category, then its other words. Near misses only when there is nothing else. */
export function findTopics(text,ids=topics) {
  const words = plain(text)
  if(!words) return []
  const hits = best(id=>score(words,id),ids)
  if(hits.length || words.length<4) return hits
  const asked = words.split(' ')
  return best(id=>{ const parts=plain(title(id)).split(' '); return asked.every(a=>parts.some(p=>near(a,p)))?0:null },ids)
}
/** The topics opened from search, newest first. */
export const addRecent = (list,id) => [id,...list.filter(x=>x!==id)].slice(0,8)
