// What the iPhone app runs to draw birds: see scripts/ios-art.ts and BirdPortrait.swift.
import {fighter,portrait,ringside,standing} from '../web/bird-art.js'
import {characters,titleOf,unpack} from '../public/looks.js'
Object.assign(globalThis as any,{portrait,fighter,standing,
  /** The band a player stands on: a colour, and whether it still has to be softened with white. */
  band:(n:number)=>{ const c=(ringside(n) as any)['--band'] as string,fur=c.match(/oklab,(#\w+) 46%/); return fur?fur[1]+' soft':c },
  billing:(n:number)=>titleOf(n)||characters[unpack(n).kind].about})
