import names from '../content/pose-names.json'

const sanskrit=new Map(names),english=new Map(names.map(([a,b])=>[b,a]))
/** Prompts that ask about the names themselves. */
const asksName=/sanskrit|asana|\bmeans?\b|\bnamed?\b|\bcalled?\b|\bknown\b|\bword\b/i
/**
 * The other name of each option, when every option is a yoga pose: Sanskrit under English, English under Sanskrit.
 * Where the question is about the names, the other name would give the answer away, so it waits until `answered`.
 * PoseNames in ios/Quizdash/Views/Components.swift does the same.
 */
export function otherNames({prompt='',options=[]},answered) {
  const from=[sanskrit,english].find(m=>options.length&&options.every(o=>m.has(o)))
  if(!from||!answered&&(from===english||asksName.test(prompt)))return []
  return options.map(o=>from.get(o))
}
