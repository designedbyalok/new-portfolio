// What the lessons of Big Questions share. They have no trick: the player takes a side, thinks it through, and only the reasoning is scored.
import {$,$$,main,S,head,next,words} from './core.js'
export const pic=(n,cls='full',alt='')=>`<img src="/art/big/${n}.webp" alt="${alt}" class="${cls}">`
export const list=words
/** Answers that go straight on. `then` gets the key of the one tapped. */
export const either=(pairs,then)=>{$('.quote',main).innerHTML=pairs.map(([k,t])=>`<button type="button" class="option" data-k="${k}">${t}</button>`).join('');$$('.option',main).forEach(b=>b.onclick=()=>then(b.dataset.k))}
/** The first answer comes back, to keep or change. `said` gives each answer by its key, `view` the picture. Never scored. */
export const where=(said,view)=>()=>{
  main.innerHTML=head('Where do you stand now?',`At the start you said <b>“${said()[S.first]}”</b>. You can keep that or change it.`)+view()+'<div class="quote now8"></div>'
  either(Object.entries(said()),k=>{S.now=k;next()})
}
/** Buttons in a row, one of them on. `set` is told which. */
export const pick=(q,set,from=0)=>{const b=$$(q,main),on=n=>{b.forEach((x,i)=>x.setAttribute('aria-pressed',i===n));set(n)};b.forEach((x,i)=>x.onclick=()=>on(i));on(from)}
