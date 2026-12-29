// Days in a row with a finished game, and the XP they multiply. Used by the web game and the account server.
// The day is the player's own calendar day, as YYYY-MM-DD.
export const dayKey = (date=new Date()) =>
  [date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
/** The Daily Quiz turns over at midnight in India for everyone. */
export const quizDay = (now=Date.now()) => new Date(now+5.5*3600000).toISOString().slice(0,10)
const number = day => Date.parse(day+'T00:00:00Z')/86400000
export const validDaily = d => !!d && typeof d.day==='string' && /^\d{4}-\d\d-\d\d$/.test(d.day) && Number.isFinite(number(d.day)) &&
  Number.isSafeInteger(d.count) && d.count>0 && d.count<100000

const key = n => new Date(n*86400000).toISOString().slice(0,10)

// A shield covers one missed day, by itself. Covered days count as part of the run, so a run is always unbroken days.
// Everyone starts with one: a run saved without `shields` has never spent or earned any.
export const MAX_SHIELDS = 2
export const SHIELD_EVERY = 7
const START = 1
const known = d => Number.isInteger(d?.shields)&&d.shields>=0&&d.shields<=MAX_SHIELDS
const held = d => known(d)?d.shields:START
/** The covered days still worth showing, oldest first. */
const covered = (days,end) => [...new Set(days)].filter(d=>validDaily({day:d,count:1})&&number(d)<=end&&number(d)>end-SHIELD_EVERY).sort()
const make = (day,count,shields,saved=[]) => ({day,count,...(shields!==undefined&&{shields}),...(saved.length&&{saved})})
const savedIn = d => Array.isArray(d.saved)?d.saved:[]
const between = (from,to) => Array.from({length:Math.max(0,to-from-1)},(_,i)=>key(from+1+i))

/** Where the run stands before today's game: days still alive, shields left and the days they covered. */
export function status(daily,today=dayKey()) {
  if(!validDaily(daily))return {days:0,shields:START,saved:[]}
  const last=number(daily.day),now=number(today),missed=Math.max(0,now-last-1),have=held(daily)
  if(now-last<-1||missed>have)return {days:0,shields:have,saved:[]}
  return {days:daily.count+missed,shields:have-missed,saved:covered([...savedIn(daily),...between(last,now)],now)}
}
/** The run after a game today. */
export function playedToday(daily,today=dayKey()) {
  if(!validDaily(daily))return {day:today,count:1}
  const gap=number(today)-number(daily.day)
  // A day back, such as after flying west, never costs the run.
  if(gap===0||gap===-1)return daily
  const {days,shields,saved}=status(daily,today),count=days+1
  const earns=Math.floor(count/SHIELD_EVERY)>Math.floor((days?daily.count:0)/SHIELD_EVERY)
  const left=Math.min(MAX_SHIELDS,shields+Number(earns))
  return make(today,count,known(daily)||earns||shields!==held(daily)?left:undefined,saved)
}
/** What a game did to the shields: 'saved' the run, 'earned' one, or nothing. */
export function shieldNews(before,after,today=dayKey()) {
  if(!validDaily(before)||before.day===after.day)return
  const was=status(before,today)
  return was.days>before.count?'saved':held(after)>was.shields?'earned':undefined
}
/** Days in a row, or 0 once a day has been missed that no shield could cover. */
export const running = (daily,today=dayKey()) => status(daily,today).days
/** Whether today already counts, so there is nothing left to do to keep the run. */
export const doneToday = (daily,today=dayKey()) => validDaily(daily)&&daily.day>=today
/** XP multiplier in tenths, so points stay whole: 10 on day one, up to 20 from day six. */
export const tenths = count => 10+2*Math.min(5,Math.max(0,count-1))
export const times = count => String(tenths(count)/10)
/** Joins the runs of two devices when they touch, overlap or a shield can close the gap. Otherwise the later one stands. */
export function mergeDaily(a,b) {
  if(!validDaily(a)&&!validDaily(b))return undefined
  if(!validDaily(a))[a,b]=[b,undefined]
  const clean=d=>make(d.day,d.count,known(d)?d.shields:undefined,covered(savedIn(d),number(d.day)))
  if(!validDaily(b))return clean(a)
  const [late,early]=number(a.day)>=number(b.day)?[a,b]:[b,a],end=number(late.day)
  // Clients that don't know shields leave them out, so the other side's stand.
  let shields=late.day===early.day&&known(late)&&known(early)?Math.max(late.shields,early.shields):known(late)?late.shields:known(early)?early.shields:undefined
  const start=end-late.count+1,gap=start-1-number(early.day)
  if(gap>0&&(known(late)||gap>held(early)))return make(late.day,late.count,shields,covered(savedIn(late),end))
  if(gap>0)shields=held(early)-gap
  return make(late.day,end-Math.min(start,number(early.day)-early.count+1)+1,shields,
    covered([...savedIn(early),...savedIn(late),...between(number(early.day),start)],end))
}
