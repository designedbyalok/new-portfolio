// Big Questions, a philosophy course still being written: only a local preview shows it (content/learn/drafts.json).
// These lessons have no trick. The player takes a side, the story pushes back, thinkers disagree, and only the reasoning is scored.
import {$,$$,main,S,L,dock,esc,go,head,next,page,question,save} from './core.js'
import {how} from './unit1.js'
import {wide} from './unit4.js'
import {strand} from './unit5.js'
import {pic,either,list,where} from './big.js'

const machine=(alt='A glowing machine with a seat and a hood, on a rooftop at night')=>`<div class="view">${pic('roof','full',alt)}${pic('in/bulbson','full bulbs8')}</div>`
const SAID={in:'I’d plug in',out:'I’d stay out',unsure:'I’m not sure'}

// These are the thinkers’ views in our own words, never as quotations.
// Why someone chose as they did, and what that leans on.
const WHY={
  out:[['I want to really do things','That’s close to what Robert Nozick said. We want to climb the mountain, not only feel as if we did.'],['The people in it wouldn’t be real','So who you share a life with matters to you, not only how it feels.'],['It would be a kind of lie','So you may care about the truth, even when a lie feels nicer.'],['Life needs some hard parts too','Maybe. But the machine could give you hard parts as well, if they made life feel better.']],
  in:[['Feeling happy is what matters','That’s close to a view called hedonism: a life goes well when it feels good.'],['I’d never know the difference','So what you can’t notice can’t hurt you. Some thinkers agree, and others really don’t.'],['There’d be no more pain','Less pain counts for a lot. The question is whether it’s the only thing that counts.'],['I’m curious what it’s like','Fair! Then the weekend version, coming up, may suit you even better.']]}
// The same choice, with one thing changed each time.
const TURNS=[
  ['family','Your family can come too','You’d share one dream, and really be together in it.','roofhome','A family of four eating by lamplight on the roof, with the machine behind them',[['in','We’d plug in'],['out','We’d stay out']],'who is with you'],
  ['weekend','It’s only for a weekend','On Monday you’d step out and remember all of it.','dream','Dash on a hill by a lake, with balloons, a cake and a big sun',[['in','I’d go'],['out','I’d still say no']],'how long it lasts'],
  ['along','You’ve been inside all along','This home is the machine. Your real life is out there, and it’s an ordinary one.','homeroom','A bright bedroom with a torn wall, and the machine’s bulbs and wires behind it',[['out','I’d leave'],['in','I’d stay in']],'which life you already know']]
const THINKERS=[
  ['Robert Nozick','roof','<b>We want to do things</b>, not only feel as if we did. So a good life needs more than good feelings.','If you could never tell, what exactly would you be missing?'],
  ['A hedonist','dream','<b>A life is good when it feels good.</b> We like real things because they usually make us happier.','Then is a happy life built on lies just as good as a true one?'],
  ['A doubter','homeroom','<b>The machine may just feel strange.</b> We tend to keep the life we know, whether it’s real or not.','Even if that’s why we refuse, does it make us wrong?']]
const NEEDS=['good feelings','real people','doing things myself','knowing the truth','a few hard parts']

export const BIG8={
  'big8.4':()=>[
    page(head('Your happiest life, every day','You choose what’s in it. It always works, and it feels completely real.')+`<div class="view">${pic('dream','full','Dash on a hill by a lake, with balloons, a cake and a big sun')}</div>`,'What’s the catch?'),
    ()=>{
      main.innerHTML=head('None of it really happens','You’d be in this seat for life, and you’d never know. <b>Would you plug in?</b>')+machine()+'<div class="quote pairup"></div>'
      either([['in','I’d plug in'],['out','I’d stay out']],k=>{if(k!==S.first)delete S.why;S.first=k;next()})
    },
    ()=>{
      const show=()=>{
        const reasons=WHY[S.first],on=S.why
        main.innerHTML=head(S.first==='in'?'What makes you say yes?':'What makes you say no?','Pick the reason closest to yours.')+`<div class="quote reasons8">${reasons.map(([t],i)=>`<button type="button" class="option" aria-pressed="${on===i}" data-n="${i}">${t}</button>`).join('')}</div><p class="lede said8" aria-live="polite">${on===undefined?'':reasons[on][1]}</p>`+dock('Change the story',on===undefined)
        $$('.option',main).forEach(b=>b.onclick=()=>{S.why=+b.dataset.n;save();show();$$('.option',main)[S.why].focus({preventScroll:true})});go().onclick=next
      };show()
    },
    ...TURNS.map(([k,title,say,art,alt,pairs],i)=>()=>{
      main.innerHTML=head(title,say,`Change ${i+1} of ${TURNS.length}`)+`<div class="view">${pic(art,'full',alt)}</div><div class="quote pairup"></div>`
      either(pairs,v=>{(S.turns??={})[k]=v;next()})
    }),
    ()=>{
      const moved=TURNS.filter(([k])=>S.turns[k]!==S.first).map(t=>t[6])
      const say=moved.length?`You changed your answer, so ${list(moved)} may matter to you, not only how life feels.`:S.first==='out'?'You turned the machine down every time. Something about real life matters to you more than feeling good.':'You chose the machine every time. For you, how life feels may be what counts most.'
      wide(head(moved.length?'The story moved you':'Nothing moved you')+`<ul class="turns8">${[['The first story',S.first],...TURNS.map(([k,t])=>[t,S.turns[k]])].map(([t,v],i)=>`<li class="${i&&v!==S.first?'moved8':''}"><span>${t}</span><b class="${v}8">${v==='in'?'Machine':'Real life'}</b></li>`).join('')}</ul><p class="lede">${say}</p>`+dock('What did others say?'))
    },
    ()=>wide(head('What other people chose')+`<h2 class="sub5">People who picked real life</h2><div class="lines">${strand('Choosing for themselves',84,'warm')}${strand('For a stranger who’d spent half their time inside',45,'cool')}</div><p class="lede">When the machine was already part of someone’s life, real life <b>no longer won</b>. So is it reality we care about, or the life we know?</p><p class="lede fine5">From one study of philosophy and marketing students.</p>`+dock('Meet three thinkers')),
    ()=>{
      wide(head(esc(L.idea))+`<div class="view think8"></div><div class="helps6">${THINKERS.map(([n],i)=>`<button type="button" class="switch" data-n="${i}">${n}</button>`).join('')}</div><div class="broke6 says8" aria-live="polite"></div>${how()}`+dock('Test your reasoning'))
      const b=$$('.helps6 .switch',main),set=n=>{const [,art,says,hard]=THINKERS[n];b.forEach((x,i)=>x.setAttribute('aria-pressed',i===n));$('.think8',main).innerHTML=pic(art,'full')+(art==='roof'?pic('in/bulbson','full bulbs8'):'');$('.says8',main).innerHTML=`<p>${says}</p><p class="hard8"><b>Hard question:</b> ${hard}</p>`}
      b.forEach((x,i)=>x.onclick=()=>set(i));set(0)
    },
    ...L.play.map(q=>question(q)),
    where(()=>SAID,machine),
    ()=>{
      wide(head('Put your view into words',S.now==='unsure'?'Not being sure is a fair place to end. Try a first version.':S.now===S.first?'You kept your answer, and now you know more about why.':'You changed your mind, which is what good questions can do.')+`<div class="broke6 mine8"><p aria-live="polite"></p></div><div class="both four6">${NEEDS.map((t,i)=>`<button type="button" class="switch" data-n="${i}" aria-pressed="${(S.needs??[]).includes(i)}">${t[0].toUpperCase()+t.slice(1)}</button>`).join('')}</div><p class="lede">Nobody marks this one. Philosophers still disagree about it.</p>`+dock('Finish'))
      const set=()=>{const n=S.needs??[];$('.mine8 p',main).innerHTML=n.length?`A good life needs <b>${list(n.map(i=>NEEDS[i]))}</b>.`:'A good life needs … <span>Tap all that fit.</span>'}
      $$('.four6 .switch',main).forEach((b,i)=>b.onclick=()=>{S.needs=(S.needs??[]).includes(i)?S.needs.filter(x=>x!==i):[...S.needs??[],i].sort();b.setAttribute('aria-pressed',S.needs.includes(i));save();set()});set()
    },
  ],
}
