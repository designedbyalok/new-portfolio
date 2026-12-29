// Days in a row with a finished game, and the XP they multiply. Used by the web game and the account server.
// The day is the player's own calendar day, as YYYY-MM-DD.
export const dayKey = (date=new Date()) =>
  [date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
/** The Daily Quiz turns over at midnight in India for everyone. */
export const quizDay = (now=Date.now()) => new Date(now+5.5*3600000).toISOString().slice(0,10)
const number = day => Date.parse(day+'T00:00:00Z')/86400000
export const validDaily = d => !!d && typeof d.day==='string' && /^\d{4}-\d\d-\d\d$/.test(d.day) && Number.isFinite(number(d.day)) &&
  Number.isSafeInteger(d.count) && d.count>0 && d.count<100000

/** The run after a game today. */
export function playedToday(daily,today=dayKey()) {
  if(!validDaily(daily))return {day:today,count:1}
  const gap=number(today)-number(daily.day)
  // A day back, such as after flying west, never costs the run.
  if(gap===0||gap===-1)return daily
  return {day:today,count:gap===1?daily.count+1:1}
}
/** Days in a row, or 0 once a whole day has been missed. */
export const running = (daily,today=dayKey()) => validDaily(daily)&&Math.abs(number(today)-number(daily.day))<=1?daily.count:0
/** Whether today already counts, so there is nothing left to do to keep the run. */
export const doneToday = (daily,today=dayKey()) => validDaily(daily)&&daily.day>=today
/** XP multiplier in tenths, so points stay whole: 10 on day one, up to 20 from day six. */
export const tenths = count => 10+2*Math.min(5,Math.max(0,count-1))
export const times = count => String(tenths(count)/10)
/** Joins the runs of two devices when they touch or overlap. Otherwise the later one stands. */
export function mergeDaily(a,b) {
  if(!validDaily(a))return validDaily(b)?{day:b.day,count:b.count}:undefined
  if(!validDaily(b))return {day:a.day,count:a.count}
  const [late,early]=number(a.day)>=number(b.day)?[a,b]:[b,a]
  const start=number(late.day)-late.count+1
  if(number(early.day)<start-1)return {day:late.day,count:late.count}
  return {day:late.day,count:number(late.day)-Math.min(start,number(early.day)-early.count+1)+1}
}
