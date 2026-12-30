// What the iPhone app runs to draw birds: see scripts/ios-art.ts and BirdPortrait.swift.
import {contender,portrait,ringside,standing} from '../web/bird-art.js'
import {characters,titleOf,unpack} from '../public/looks.js'
const cut=(n:number,red:boolean,karate:boolean)=>[...(contender(n,red,karate) as string).matchAll(/<svg class="([^"]+)"[^]*?<\/svg>/g)].map(m=>[m[1]!,m[0]] as const)
Object.assign(globalThis as any,{portrait,standing,
  /** The bird ready for a face-off, as its separate pieces by name: see contender in web/bird-art.js. */
  pieces:(n:number,red:boolean,karate:boolean)=>JSON.stringify(Object.fromEntries(cut(n,red,karate))),
  /** All of it in one picture, for an outline. */
  outline:(n:number,karate:boolean)=>{ const wanted=['trunk','mad','jab back','jab lead','pose guard'],all=cut(n,true,karate); return all[0]![1].replace(/>[^]*/,'>')+all.filter(([k])=>wanted.includes(k)).map(([,v])=>v.replace(/^<svg[^>]*>|<\/svg>$/g,'')).join('')+'</svg>' },
  /** The band a player stands on: a colour, and whether it still has to be softened with white. */
  band:(n:number)=>{ const c=(ringside(n) as any)['--band'] as string,fur=c.match(/oklab,(#\w+) 46%/); return fur?fur[1]+' soft':c },
  billing:(n:number)=>titleOf(n)||characters[unpack(n).kind].about})
