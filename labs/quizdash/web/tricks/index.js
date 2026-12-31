import {start,next,ui,main,question,page,head,esc,room} from './core.js'
import {UNIT1,how} from './unit1.js'
import {UNIT2} from './unit2.js'
import {UNIT3} from './unit3.js'
import {UNIT4} from './unit4.js'
import {UNIT5} from './unit5.js'
import {UNIT6} from './unit6.js'
import {BIG1} from './big1.js'
import {BIG2} from './big2.js'
import {BIG3} from './big3.js'
import {BIG8} from './big8.js'

const PLACES={mind2:'platform',mind3:'market',mind4:'detective',mind5:'stand',mind6:'kitchen'}
const place=id=>`<div class="crop">${PLACES[id]?`<img src="/art/mind/${PLACES[id]}.webp" class="full" alt="">`:room()}</div>`
/** Units without tricks of their own yet: two guesses, the idea, then using it. */
const plain=l=>[
  ...l.play.slice(0,2).map(q=>question(q,{scored:false})),
  page(head(esc(l.idea),esc(l.explain))+`<div class="view">${place(l.id.split('.')[0])}</div>`+how(),'Use the idea','wide'),
  ...l.play.slice(2).map(q=>question(q)),
]
const all={...UNIT1,...UNIT2,...UNIT3,...UNIT4,...UNIT5,...UNIT6,...BIG1,...BIG2,...BIG3,...BIG8}
/** Plays `o.step` inside `o.main`. Gives back how to go on after a question, and how to stop. */
export function mount(o){ start(o,()=>all[o.step.id]?.()??plain(o.step)); return {next,stop(){ ui.clear(main); main.replaceChildren() }} }
