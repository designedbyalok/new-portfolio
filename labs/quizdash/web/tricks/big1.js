// Unit 1 of Big Questions, Asking Better Questions: a tea stall where friends argue every evening. Only the six questions of a lesson are scored.
import {$,$$,main,S,L,calm,dock,esc,go,head,icon,next,page,question,save} from './core.js'
import {how} from './unit1.js'
import {wide} from './unit4.js'
import {pic,either,where,pick} from './big.js'

const view=(n,alt,extra='',cls='')=>`<div class="view ${cls}">${pic(n,'full',alt)}${extra}</div>`
const STALL='Friends round a small table at a tea stall under a big tree, at sunset',ask=()=>L.play.map(q=>question(q))
/** An argument laid out in steps: a reason, the step nobody said, and the claim. An empty middle is a gap. */
export const chain=(reason,step,claim,mark='',name='Unsaid step')=>`<div class="chain1"><p><small>Reason</small>${reason}</p><p class="${step?'said1':'gap1'} ${mark}"><small>${name}</small>${step||'?'}</p><p class="claim1"><small>So</small>${claim}</p></div>`

// ---- 1. three kinds of question ----
const TRAYS={check:'Checking could settle it',taste:'It’s only about taste',think:'It needs good reasons'}
const HEARD=[
  ['How much sugar is in this tea?','check','Weigh it, and the argument ends.'],
  ['Is ginger tea nicer than plain?','taste','You can each like what you like. Nobody has to be wrong.'],
  ['Is it all right to lie to a friend to be kind?','think','Everyone can know the facts and still disagree.'],
  ['Did our team win last night?','check','The score settles it.'],
  ['Would you still be you with someone else’s memories?','think','No test can tell you what counts as “you”.'],
  ['Should people who can’t pay get free tea?','think','You can count the cost. What’s fair needs reasons.'],
]
const SAME=[['How hot is it?','A thermometer can tell you. <b>Checking settles it.</b>'],['Is it nice?','You like it and I don’t. We can <b>both be right</b>.'],['Should it be free?','For whom? Who pays? Now we need <b>reasons</b>.']]
const NIGHT=[['Is anything real if nobody sees it?','What would count as proof? Decide that first, and you’ve already started.'],['Is anyone truly free to choose?','Try saying what “free” means. That word will do a lot of work.'],['Can breaking a law be right?','Think of one case where it seems right. Then ask what makes it different.'],['What makes a life go well?','List three things. Then ask which one you’d keep if you could keep only one.']]

// ---- 2. the squirrel ----
const SIDES=[['North','East','South','West'],['Its front','Its right','Its back','Its left']]
const SENSE=[['The place',0,4,'You’ve been north, east, south and west of it. In this sense, <b>yes, you went round</b>.'],['Its body',1,1,'It turned as you walked, so you only ever faced its front. In this sense, <b>no, you didn’t</b>.']]
const walk='<img src="/art/big/in/walker.webp" alt="" class="full walker1">'
const passed=(set,n)=>`<ul class="sides1">${SIDES[set].map((t,i)=>`<li class="${i<n?'been1':''}">${i<n?icon('Check',18):icon('X',18)}<span>${t}</span><span class="unseen">${i<n?'passed':'never passed'}</span></li>`).join('')}</ul>`

// ---- 3. the packed stall ----
const STEPS=[['Packed stalls have the best tea',1,'Yes, this joins them. Now you can test it: is it true? Maybe it’s only the cheapest, or the nearest to the station.'],['It’s the only stall open this late',0,'This would explain the crowd. But then the crowd tells us nothing about the tea.'],['Arun really likes tea',0,'That may be true, but it doesn’t join the crowd to the taste.']]
const LINKS=[['The camera','This camera costs more','What costs more is better','This camera is better','You may be paying for the name.'],['The exam','I studied all night','More hours always mean more learning','I’ll do well','A tired mind may take in less.'],['The message','They read it and didn’t reply','People who care reply at once','They don’t care','They could be driving, or thinking about what to say.']]

// ---- 4. what is a chair? 1 is a chair, and `in` says whether each rule lets the thing in ----
const SEATS=[['chair','Dining chair',1,[1,1,1]],['office','Office chair',1,[0,1,1]],['stool','Stool',0,[1,1,0]],['longbench','Bench',0,[1,0,0]],['cycle','Bicycle',0,[0,1,0]],['carseat','Car seat',0,[0,1,1]]]
const RULES=[['You sit on it, and it has four legs','It leaves out the office chair, and lets in the stool and the bench.'],['It’s a seat for one person','It lets in the stool, the bicycle and the car seat.'],['It’s a seat for one, with a back','So close! But it lets in the car seat.']]

// ---- 5. phones at the table ----
const PHONES={ban:'Ban phones',keep:'Allow phones'}
const OTHER={ // the other side of what the player chose
  ban:[['Phones are here, so get used to it',0,'That says they exist, not that they belong at the table. It’s easy to beat.'],['People who hate phones are just old',0,'That attacks people, not the rule. It’s the easiest of all to beat.'],['Some people need to be reachable',1,'That’s a real reason. A parent or a nurse on call can’t switch off. Now your side has something to answer.']],
  keep:[['Phones rot your brain',0,'That’s a big claim with nothing behind it. It’s easy to beat.'],['One phone can spoil the talk for all',1,'That’s a real reason. Your choice affects the whole table. Now your side has something to answer.'],['Nobody had phones in the old days',0,'Old isn’t the same as good. It’s easy to beat.']]}
const LEVELS={
  ban:[['Weakest','“I just want my phone.”','Almost nothing. It gives no reason.'],['Fairer','“It’s my table too, so let me choose.”','Whether one person’s choice spoils things for others.'],['Strongest','“Some of us must be reachable. A total ban shuts us out.”','Why a ban is still right, or how it could make room for them.']],
  keep:[['Weakest','“Phones are bad.”','Almost nothing. It gives no reason.'],['Fairer','“People talk less when phones are out.”','Whether that’s true here, and whether it’s for the stall to fix.'],['Strongest','“One phone changes the table for everyone, even those who put theirs away.”','Why your choice should win when others pay for it.']]}

// ---- 6. the last samosa ----
const WHO={meera:'Meera',kabir:'Kabir',zoya:'Zoya',split:'Everyone'}
const CASE={
  meera:['Meera asked first','First come, first served','Meera should get it','A strong man pushes ahead of a tired grandparent, and says, “I asked first!”','First come, first served, unless someone needs it far more','“But Zoya hasn’t eaten all day.”'],
  kabir:['Kabir paid for everyone','Whoever pays gets first choice','Kabir should get it','An aunt pays for a child’s birthday, then takes the last piece of cake.','Whoever pays gets first choice, unless it was a treat for others','“But you said it was your treat.”'],
  zoya:['Zoya hasn’t eaten all day','Whoever needs it most should get it','Zoya should get it','A hungrier stranger is walking past the stall.','Among people sharing a meal, need comes first','“But then why does asking first count for nothing?”'],
  split:['They all want it','Equal shares are fairest','They should split it','One friend has already had three, and the others had none.','Equal shares are fairest over the whole meal, not just this piece','“But a third of a samosa won’t help Zoya much.”']}
const mine=()=>CASE[S.first]

export const BIG1={
  // ---- 1. What Makes a Question Big? ----
  'big1.1':()=>[
    page(head('Six questions, one evening','You’re at the next table, and you hear them all. Which ones could go on for ever?')+view('teastall',STALL),'Listen in'),
    ()=>{
      const put=S.trays??=[]
      const show=()=>{
        const i=put.length;if(i===HEARD.length)return next()
        main.innerHTML=head('What would settle this?','',`Question ${i+1} of ${HEARD.length}`)+`<div class="deck"><div class="card">${HEARD[i][0]}</div></div><div class="quote">${Object.entries(TRAYS).map(([k,t])=>`<button type="button" class="option" data-k="${k}">${t}</button>`).join('')}</div>`
        $$('.option',main).forEach(b=>b.onclick=()=>{put.push(b.dataset.k);save();show();$('.option',main)?.focus({preventScroll:true})})
      };show()
    },
    ()=>{
      const same=HEARD.filter(([,k],i)=>S.trays[i]===k).length
      wide(head(same===6?'We sorted them the same way':`We agreed on ${same} of 6`)+`<ul class="rows clueList weighed kinds1">${HEARD.map(([t,k,why],i)=>`<li><span>${t}</span><strong class="${k}1">${TRAYS[k]}</strong><em>${why}${S.trays[i]===k?'':` You said: ${TRAYS[S.trays[i]].replace(/^I/,'i').replace(/^C/,'c')}.`}</em></li>`).join('')}</ul><p class="lede">Where we differ, ask yourself: once everyone had the facts, would the argument be over?</p>`+dock('What makes one big?'))
    },
    ()=>{
      wide(head(esc(L.idea))+view('teastall',STALL,'','talk1')+`<div class="helps6">${SAME.map(([t])=>`<button type="button" class="switch">${t}</button>`).join('')}</div><div class="broke6 says1" aria-live="polite"></div>${how()}`+dock('Test your reasoning'))
      pick('.helps6 .switch',n=>{$('.says1',main).innerHTML=`<p><small>Three questions about one glass of tea</small>${SAME[n][1]}</p>`})
    },
    ...ask(),
    ()=>{
      const show=()=>{
        main.innerHTML=head('Which would keep you up?','Pick one to carry with you. There’s no right choice.')+`<div class="quote reasons8">${NIGHT.map(([t],i)=>`<button type="button" class="option" aria-pressed="${S.night===i}" data-n="${i}">${t}</button>`).join('')}</div><p class="lede said8" aria-live="polite">${S.night===undefined?'':NIGHT[S.night][1]}</p>`+dock('Finish',S.night===undefined)
        $$('.option',main).forEach(b=>b.onclick=()=>{S.night=+b.dataset.n;save();show();$$('.option',main)[S.night].focus({preventScroll:true})});go().onclick=next
      };show()
    },
  ],

  // ---- 2. Say What You Mean ----
  'big1.2':()=>[
    ()=>{
      main.innerHTML=head('Walk round the tree','You’re under the umbrella. The squirrel keeps the trunk between you.')+view('round','A tree seen from above, with a path round it',walk,'round1')+`<div class="gauge estimate small"><div class="slider glass"><input type="range" min="0" max="100" value="0" aria-label="How far round the tree you have walked"></div><div class="ends"><span>Start</span><span>All the way round</span></div></div>`+dock('I’m back where I started',true)
      const r=$('input',main),set=()=>{$('.walker1',main).style.transform=`rotate(${-r.value*3.6}deg)`;if(+r.value>=99)go().disabled=false}
      r.oninput=set;go().onclick=next
    },
    ()=>{
      main.innerHTML=head('Did you go round the squirrel?','You went right round the tree, and the squirrel was on it.')+view('round','You and the squirrel, on opposite sides of the trunk',walk)+'<div class="quote pairup"></div>'
      either([['yes','Yes, I did'],['no','No, I didn’t']],k=>{S.first=k;next()})
    },
    ()=>{
      const yes=S.first==='yes'
      wide(head('You’re right. So are they.')+`<div class="heaps duo1"><section class="${yes?'mine1':''}"><h2>People who say yes</h2><p>“You passed <b>every side of the place</b> where it was.”</p></section><section class="${yes?'':'mine1'}"><h2>People who say no</h2><p>“You never passed <b>its side or its back</b>. It always faced you.”</p></section></div><p class="lede">Nobody disagrees about what happened. They only mean different things by “go round”.</p>`+dock('See both meanings'))
    },
    ()=>{
      wide(head(esc(L.idea))+view('round','You and the squirrel, on opposite sides of the trunk',walk,`round1 idea1 ${calm?'':'turn1'}`)+`<div class="both">${SENSE.map(([t])=>`<button type="button" class="switch">Round ${t.toLowerCase()}</button>`).join('')}</div><div class="marks1"></div><p class="lede" aria-live="polite"></p>${how()}`+dock('Test your reasoning'))
      pick('.both .switch',n=>{const [,set,got,says]=SENSE[n];$('.marks1',main).innerHTML=passed(set,got);$('p[aria-live]',main).innerHTML=says},S.first==='no'?1:0)
    },
    ...ask(),
  ],

  // ---- 3. The Step Nobody Said ----
  'big1.3':()=>[
    ()=>{
      main.innerHTML=head('“It’s packed, so its tea must be the best”','That’s Arun’s argument. Does it convince you?')+view('crowded','A tea stall with a big crowd in front of it')+'<div class="quote pairup"></div>'
      either([['yes','Yes, it does'],['no','Not yet']],k=>{S.first=k;next()})
    },
    ()=>{
      const show=()=>{
        const on=S.step
        main.innerHTML=head('What did Arun leave out?',on===undefined?'Tap the step that joins the reason to the claim.':'')+chain('The stall is packed',on===undefined?'':STEPS[on][0],'Its tea is the best',on===undefined?'':STEPS[on][1]?'fit1':'off1')+`<p class="lede said1" aria-live="polite">${on===undefined?'':STEPS[on][2]}</p><div class="quote">${STEPS.map(([t],i)=>`<button type="button" class="option" aria-pressed="${on===i}" data-n="${i}">${t}</button>`).join('')}</div>`+dock('Try it on others',!STEPS[on]?.[1])
        $$('.option',main).forEach(b=>b.onclick=()=>{S.step=+b.dataset.n;save();show();$$('.option',main)[S.step].focus({preventScroll:true})});go().onclick=next
      };show()
    },
    ()=>{
      wide(head(esc(L.idea))+`<div class="helps6">${LINKS.map(([t])=>`<button type="button" class="switch">${t}</button>`).join('')}</div><div class="links1"></div><button type="button" class="switch loud1">Say it out loud</button><p class="lede said1" aria-live="polite"></p>${how()}`+dock('Test your reasoning'))
      const loud=$('.loud1',main);let at=0
      const show=open=>{const [,reason,step,claim,test]=LINKS[at];$('.links1',main).innerHTML=chain(reason,open?step:'',claim,open?'fit1':'');loud.setAttribute('aria-pressed',open);$('p[aria-live]',main).innerHTML=open?`<b>Now test it.</b> ${test}`:'It sounds fine, until you ask what joins the two.'}
      loud.onclick=()=>show(loud.getAttribute('aria-pressed')!=='true');pick('.helps6 .switch',n=>{at=n;show(false)})
    },
    ...ask(),
  ],

  // ---- 4. Break It With One Case ----
  'big1.4':()=>[
    ()=>{
      const seen=new Set(S.rules??[])
      wide(head('What makes something a chair?','Try all three rules. Watch what each one gets wrong.')+`<div class="seats1">${SEATS.map(([n,t])=>`<div>${pic(n,'','')}<b>${t}</b><em></em></div>`).join('')}</div><p class="lede" aria-live="polite">Only the first two are really chairs.</p><div class="quote rules1">${RULES.map(([t])=>`<button type="button" class="option">${t}</button>`).join('')}</div>`+dock('So what is a chair?',seen.size<3))
      const b=$$('.rules1 .option',main);b.forEach((x,n)=>x.onclick=()=>{
        seen.add(n);S.rules=[...seen];save();b.forEach((y,i)=>y.setAttribute('aria-pressed',i===n))
        $$('.seats1 div',main).forEach((d,i)=>{const [,,real,fits]=SEATS[i],ok=!!fits[n],wrong=ok!==!!real;d.className=(ok?'in1':'out1')+(wrong?' wrong1':'');$('em',d).textContent=wrong?ok?'Let in by mistake':'Left out by mistake':''})
        $('p[aria-live]',main).textContent=RULES[n][1];go().disabled=seen.size<3
      })
    },
    page(head('It has happened to the best','Plato’s rule for a human was “an animal with two feet and no feathers”, and people clapped. Then Diogenes walked in.')+view('lecture','A plucked chicken standing in a hall with tall columns, with its feathers on the floor'),'What happened next?'),
    ()=>{
      wide(head(esc(L.idea))+view('lecture','A plucked chicken in a hall with tall columns','','talk1')+`<div class="helps6">${['The rule','The case','The mend'].map(t=>`<button type="button" class="switch">${t}</button>`).join('')}</div><div class="broke6 says1" aria-live="polite"></div>${how()}`+dock('Test your reasoning'))
      const SAY=['A human is an animal with <b>two feet and no feathers</b>.','Diogenes plucked a chicken and announced: <b>here is Plato’s human</b>.','So people added <b>“with broad nails”</b>. Can you break that one too?']
      pick('.helps6 .switch',n=>{$('.says1',main).innerHTML=`<p>${SAY[n]}</p>`})
    },
    ...ask(),
  ],

  // ---- 5. Make Their Argument Stronger ----
  'big1.5':()=>[
    ()=>{
      main.innerHTML=head('Should the stall ban phones?','Only at the tables. What do you say?')+view('phones','A table from above, with tea, biscuits and three bright phones')+'<div class="quote pairup"></div>'
      either(Object.entries(PHONES),k=>{if(k!==S.first)delete S.best;S.first=k;next()})
    },
    ()=>{
      const show=()=>{
        const o=OTHER[S.first],on=S.best
        main.innerHTML=head('Now argue for the other side',`You said “${PHONES[S.first]}”. Find the reason that’s <b>hardest for you</b> to answer.`)+`<div class="quote reasons8">${o.map(([t],i)=>`<button type="button" class="option" aria-pressed="${on===i}" data-n="${i}">${t}</button>`).join('')}</div><p class="lede said8" aria-live="polite">${on===undefined?'':o[on][2]}</p>`+dock('Make it stronger still',!o[on]?.[1])
        $$('.option',main).forEach(b=>b.onclick=()=>{S.best=+b.dataset.n;save();show();$$('.option',main)[S.best].focus({preventScroll:true})});go().onclick=next
      };show()
    },
    ()=>{
      const v=LEVELS[S.first]
      wide(head(esc(L.idea))+view('phones','A table from above, with tea, biscuits and three phones','','talk1')+`<div class="helps6">${v.map(([t])=>`<button type="button" class="switch">${t}</button>`).join('')}</div><div class="broke6 says8" aria-live="polite"></div>${how()}`+dock('Test your reasoning'))
      pick('.helps6 .switch',n=>{$('.says8',main).innerHTML=`<p>${v[n][1]}</p><p class="hard8"><b>What you’d have to answer:</b> ${v[n][2]}</p>`})
    },
    ...ask(),
    where(()=>({...PHONES,unsure:'I’m not sure'}),()=>view('phones','A table from above, with tea, biscuits and three phones')),
    ()=>page(head(S.now===S.first?'You kept your view':S.now==='unsure'?'You’re not sure now':'You changed your mind',S.now===S.first?'And now it has faced the best case against it. That makes it worth more.':S.now==='unsure'?'That’s an honest place to be after hearing a good case from the other side.':'You let a good reason move you. That’s hard to do, and it’s what arguments are for.')+view('teastall',STALL),'Finish')(),
  ],

  // ---- 6. The Case of the Last Samosa ----
  'big1.6':()=>[
    ()=>{
      main.innerHTML=head('Who should get the last one?','<b>Meera</b> asked first. <b>Kabir</b> paid for everyone. <b>Zoya</b> hasn’t eaten all day.')+view('lastone','One big samosa left on a steel plate, with glasses of tea behind it')+'<div class="quote four1"></div>'
      either(Object.entries({...WHO,split:'Split it'}),k=>{if(k!==S.first)delete S.mend;S.first=k;next()})
    },
    ()=>wide(head('Here’s your argument','Your reason needs a rule to reach your claim. This is probably yours.')+chain(mine()[0],mine()[1],mine()[2],'fit1')+dock('Test that rule')),
    ()=>{
      main.innerHTML=head('Does your rule survive this?',`Your rule: <b>${mine()[1].toLowerCase()}</b>.`)+`<div class="deck"><div class="card">${mine()[3]}</div></div><div class="quote reasons8"></div>`
      either([['keep','Yes, I’d keep my rule as it is'],['mend','No, my rule needs a mend']],k=>{S.mend=k;next()})
    },
    ()=>wide(head(esc(L.idea))+chain(mine()[0],S.mend==='mend'?mine()[4]:mine()[1],mine()[2],'fit1')+`<div class="broke6 says8"><p>${S.mend==='mend'?'You mended the rule, so that case can’t break it now.':'You kept the rule, so you accept what it says about that case too. That’s allowed, if you can say why.'}</p><p class="hard8"><b>The best reply:</b> ${mine()[5]}</p></div>${how()}`+dock('Test your reasoning')),
    ...ask(),
    where(()=>({meera:'Meera gets it',kabir:'Kabir gets it',zoya:'Zoya gets it',split:'Split it',unsure:'I’m not sure'}),()=>view('lastone','One big samosa left on a steel plate','','spare1')),
    ()=>page(head(S.now===S.first?'You stood your ground':S.now==='unsure'?'You’re not sure now':'You changed your mind','Either way, you can now say what your answer rests on, and what would count against it. Philosophers do the same.')+view('teastall',STALL),'Finish')(),
  ],
}
