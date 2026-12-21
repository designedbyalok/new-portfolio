export function correct(q,me) {
  const pick=q.picks[me]
  if(!pick)return false
  if(q.kind==='order')return q.key.every((v,i)=>pick.order?.[i]===v)
  if(q.kind==='estimate')return Math.abs(pick.value-q.key)<=q.tolerance
  return pick.choice===q.key
}
export function responseText(q,pick){
  if(!pick)return 'Timed out'
  if(q.kind==='order')return pick.order.map(n=>q.options[n]).join(' → ')
  if(q.kind==='estimate')return [pick.value,q.unit].filter(n=>n!=null).join(' ')
  return q.options[pick.choice]
}
export const solution=q=>responseText(q,{choice:q.key,value:q.key,order:q.key})
