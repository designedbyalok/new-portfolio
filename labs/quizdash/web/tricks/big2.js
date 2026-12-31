// Unit 2 of Big Questions, What Do You Really Know?: a hill road at dusk. Only the six questions of a lesson are scored.
import {$,$$,main,S,L,calm,dock,esc,go,head,icon,next,page,question,save} from './core.js'
import {how} from './unit1.js'
import {wide} from './unit4.js'
import {pic,either,where,pick} from './big.js'
import {chain} from './big1.js'

export const view=(n,alt,extra='',cls='')=>`<div class="view ${cls}">${pic(n,'full',alt)}${extra}</div>`
export const ask=()=>L.play.map(q=>question(q))
/** The idea with a picture, switches and one card that answers whichever is on. Each is [label, text, what follows]. */
export const idea=(picture,views,from=0)=>()=>{
  wide(head(esc(L.idea))+picture+`<div class="helps6">${views.map(([t])=>`<button type="button" class="switch">${t}</button>`).join('')}</div><div class="broke6 says8" aria-live="polite"></div>${how()}`+dock('Test your reasoning'))
  pick('.helps6 .switch',n=>{$('.says8',main).innerHTML=`<p>${views[n][1]}</p>${views[n][2]?`<p class="hard8">${views[n][2]}</p>`:''}`},from)
}
/** Answers with a reply to each. `open` says when the player may go on: after any answer, or only after the fitting one. */
const reasons=(title,lede,key,list,label,fitting=true)=>()=>{
  const show=()=>{
    const on=S[key]
    main.innerHTML=head(title,lede())+`<div class="quote reasons8">${list.map(([t],i)=>`<button type="button" class="option" aria-pressed="${on===i}" data-n="${i}">${t}</button>`).join('')}</div><p class="lede said8" aria-live="polite">${on===undefined?'':list[on][1]}</p>`+dock(label,on===undefined||fitting&&!list[on][2])
    $$('.option',main).forEach(b=>b.onclick=()=>{S[key]=+b.dataset.n;save();show();$$('.option',main)[S[key]].focus({preventScroll:true})});go().onclick=next
  };show()
}
/** Cards sorted one at a time into two piles, then all of them with the reason. */
export const sort=(title,piles,cards,key,done,last)=>[
  ()=>{
    const put=S[key]??=[]
    const show=()=>{
      const i=put.length;if(i>=cards.length)return next()
      main.innerHTML=head(title,'',`${i+1} of ${cards.length}`)+`<div class="deck"><div class="card">${cards[i][0]}</div></div><div class="quote pairup">${Object.entries(piles).map(([k,t])=>`<button type="button" class="option" data-k="${k}">${t}</button>`).join('')}</div>`
      $$('.option',main).forEach(b=>b.onclick=()=>{put.push(b.dataset.k);save();show();$('.option',main)?.focus({preventScroll:true})})
    };show()
  },
  ()=>{
    const same=cards.filter(([,k],i)=>S[key][i]===k).length
    wide(head(same===cards.length?'We sorted them the same way':`We agreed on ${same} of ${cards.length}`)+`<ul class="rows clueList weighed kinds1">${cards.map(([t,k,why],i)=>`<li><span>${t}</span><strong class="${k}2">${piles[k]}</strong><em>${why}${S[key][i]===k?'':` You said: ${piles[S[key][i]].toLowerCase()}.`}</em></li>`).join('')}</ul>${last?`<p class="lede">${last}</p>`:''}`+dock(done))
  },
]

// ---- 1. the fork ----
const FORK='A hill road that splits in two at dusk, with a signpost that has lost its arms',SIDE={left:'Left',right:'Right'}
const WALKERS=[
  ['Tenzin tosses a coin. It says the right road.','luck','The coin would say the same wherever the town was.'],
  ['Farah has walked here for years, and takes the right road.','knew','Years of walking tie the answer to the real road.'],
  ['Joseph reads a good map, and takes the right road.','knew','The map was made by looking at these roads.'],
  ['Harpreet likes the prettier flowers, and takes the right road.','luck','Flowers have nothing to do with where the town is.'],
]
/** [belief, truth, reason] on or off: what we'd call it. The first part that is missing decides. */
const called=on=>on.every(Boolean)?['You know it','You believe it, it’s true, and you have a good reason.']:!on[0]?['You don’t know it','If you don’t even believe it, the fact is there but you haven’t taken it in.']:!on[1]?['You’re mistaken',on[2]?'You had a good reason, but it still turned out false.':'It’s false, and there was nothing behind it.']:['You’re lucky','It’s true, but nothing ties your belief to it. Next time you could be wrong.']

// ---- 2. the clock ----
const BUS='A bus stop in the hills under a big clock that says ten past six'
const hour=v=>{const m=18*60+10+v*30,h=Math.floor(m/60)%24;return `${h%12||12}:${String(m%60).padStart(2,'0')} ${h<4?'at night':h<12?'in the morning':h<17?'in the afternoon':h<20?'in the evening':'at night'}`}
/** How dark it is: 0 at ten past six in the evening and by day, 1 in the middle of the night. */
const dark=v=>v<=2?v/2:v<20?1:v<24?(24-v)/4:0

// ---- 3. the coil ----
const coil=(lit,cls='')=>view('coildark','Something long and coiled on a dark path',`<img src="/art/big/coillamp.webp" alt="" class="full lit2" style="opacity:${lit}">`,cls)

// ---- 4. smoke ----
const SMOKE='Someone points at smoke rising from behind a green hill at dusk',puff=`<img src="/art/big/in/smoke.webp" alt="" class="full ${calm?'':'puff2'}">`
const SIGNS=[
  ['The river is suddenly high and muddy. So it rained upstream.','strong','Rain upstream is by far the best explanation.'],
  ['The tea shop is shut. So the owner is ill.','weak','It could be a holiday, a wedding or just late.'],
  ['There are fresh paw prints in the mud. So an animal passed.','strong','Hardly anything else makes prints like these.'],
  ['The road is wet. So it has rained.','weak','Someone may have washed it, or a pipe may have burst.'],
]
const RULE=[
  ['Nyaya','Wherever there’s smoke, there’s fire','We’ve seen the two together and never smoke without fire. That’s enough to say there’s a fire on the hill.'],
  ['Charvaka','Is that true everywhere?','You’ve only seen some smoke and some fires. How can you be sure about all the rest?'],
  ['Udayana','You already act on it','When you want smoke, you light a fire. You couldn’t live like that if you truly doubted the rule.'],
]

// ---- 5. the stranger ----
const STRANGER='A traveller with an orange pack points down the hill road, past a bend you can’t see round',BELIEVE={yes:'Turn back',no:'Keep going'}
const NEWS=[
  ['Two more people say the same. They haven’t met the stranger.','more','Separate witnesses are unlikely to make the same mistake.'],
  ['The stranger owns the only hotel back that way.','less','They gain if you turn back. That doesn’t make it false, but be careful.'],
  ['The stranger’s shoes are wet, and there’s river mud on them.','more','It fits the story: they’ve been down at the river.'],
  ['The story keeps changing: first a flood, then a fire.','less','When a witness disagrees with their own story, trust drops.'],
]

// ---- 6. the hut ----
const HUT='A traveller sits on a rug by the fire in a hill hut at night',fire=`<img src="/art/big/in/flames.webp" alt="" class="full ${calm?'':'flicker2'}">`,AWAKE={awake:'I’m awake',maybe:'I can’t be sure'}
const TESTS=[['Pinch yourself','Ouch! But you could dream the pinch, and the ouch.'],['Ask a friend','“You’re awake,” says your friend. But you could dream the friend.'],['Look at the clock','It ticks along as usual. But you could dream the clock.']]
const FAKE=[
  ['The fire is warm.','fake','You can dream of a warm fire in a cold bed.'],
  ['Two and three make five.','stays','It doesn’t depend on what’s around you. Descartes said it holds even in a dream.'],
  ['I’m sitting in a hut.','fake','You could be lying in your own bed.'],
  ['A square has four sides.','stays','Descartes put this next to the sum. No room or fire is needed.'],
]

export const BIG2={
  // ---- 1. Right by Luck ----
  'big2.1':()=>[
    ()=>{main.innerHTML=head('Which way to town?','You’ve never been here. There’s nobody to ask.')+view('fork',FORK)+'<div class="quote pairup"></div>';either(Object.entries(SIDE),k=>{S.first=k;next()})},
    ()=>{main.innerHTML=head('Say you picked the right one',`You went <b>${SIDE[S.first].toLowerCase()}</b>, and there’s the town. Did you <b>know</b> the way?`)+view('fork',FORK)+'<div class="quote pairup"></div>';either([['yes','Yes, I knew'],['no','No, I was lucky']],k=>{S.knew=k;next()})},
    ...sort('Who knew the way?',{knew:'Knew it',luck:'Got lucky'},WALKERS,'walkers','What makes it knowing?','They all took the right road. Only the reasons were different.'),
    ()=>{
      const on=[true,true,true]
      wide(head(esc(L.idea))+view('fork',FORK,'','talk1')+`<div class="helps6 parts2">${['You believe it','It’s true','Good reason'].map(t=>`<button type="button" class="switch" aria-pressed="true">${t}</button>`).join('')}</div><div class="broke6 says8" aria-live="polite"></div>${how()}`+dock('Test your reasoning'))
      const b=$$('.parts2 .switch',main),show=()=>{const [t,why]=called(on);b.forEach((x,i)=>x.setAttribute('aria-pressed',on[i]));$('.says8',main).innerHTML=`<p><b>${t}</b></p><p class="hard8">${why}${on.every(Boolean)?' Tap a part to take it away.':''}</p>`}
      b.forEach((x,i)=>x.onclick=()=>{on[i]=!on[i];show()});show()
    },
    ...ask(),
  ],

  // ---- 2. The Stopped Clock ----
  'big2.2':()=>[
    page(head('Ten past six. Just in time','You look up at the clock, and you believe it. It really is ten past six.')+view('busdusk',BUS),'Wait for the bus'),
    ()=>{
      main.innerHTML=head('Now let the evening pass','Keep an eye on the clock.')+view('busdusk',BUS,'<img src="/art/big/busdark.webp" alt="" class="full lit2" style="opacity:0">')+`<div class="gauge estimate small"><output class="real2" aria-live="polite"></output><div class="slider glass"><input type="range" min="0" max="24" value="0" aria-label="Time passing"></div><div class="ends"><span>Now</span><span>Twelve hours on</span></div></div>`+dock('It never moved!',true)
      const r=$('input',main),set=()=>{$('.lit2',main).style.opacity=dark(+r.value);$('.real2',main).textContent='Really '+hour(+r.value);r.setAttribute('aria-valuetext',hour(+r.value));if(+r.value>=24)go().disabled=false}
      r.oninput=set;set();go().onclick=next
    },
    ()=>{main.innerHTML=head('The clock had stopped','When you looked up, it was right by pure luck. So did you <b>know</b> the time?')+view('busdusk',BUS)+'<div class="quote pairup"></div>';either([['yes','Yes, I knew'],['no','No, I didn’t']],k=>{S.first=k;next()})},
    ()=>wide(head(S.first==='no'?'Most philosophers would nod':'Here’s the trouble with yes',S.first==='no'?'They think cases like this aren’t knowledge. But look what you had.':'You had all three parts of knowing. It still looks like luck.')+`<ul class="rows clueList weighed ticks2">${[['You believed it','You stopped worrying about the bus.'],['It was true','It really was ten past six.'],['You had a good reason','Clocks are usually right, and this one never let you down.']].map(([t,why])=>`<li>${icon('Check',22)}<span>${t}</span><em>${why}</em></li>`).join('')}</ul><p class="lede">All three are there, so knowing may need something more.</p>`+dock('What’s missing?')),
    idea(view('busdusk',BUS,'','talk1'),[
      ['Nothing false','Your belief mustn’t rest on anything false. You relied on “this clock works”.','<b>But:</b> we lean on small false things all the time. Does every one spoil it?'],
      ['A real link','The time itself should have led you to believe it. A stopped clock isn’t linked to the time.','<b>But:</b> what about sums? Numbers don’t cause anything.'],
      ['No luck','You mustn’t be right by luck. A minute later, you’d have been wrong.','<b>But:</b> if no luck at all is allowed, we’d hardly know anything.'],
    ]),
    ...ask(),
  ],

  // ---- 3. The Rope and the Snake ----
  'big2.3':()=>[
    ()=>{main.innerHTML=head('What’s that on the path?','It’s nearly dark. You have to decide.')+coil(0)+'<div class="quote pairup"></div>';either([['snake','A snake!'],['other','Something else']],k=>{S.first=k;next()})},
    ()=>{
      main.innerHTML=head('Bring the lamp closer','Slide it all the way.')+coil(0)+'<div class="gauge estimate small"><div class="slider glass"><input type="range" min="0" max="100" value="0" aria-label="How close the lamp is"></div><div class="ends"><span>Dark</span><span>Bright</span></div></div>'+dock('It’s a rope',true)
      const r=$('input',main);r.oninput=()=>{$('.lit2',main).style.opacity=r.value/100;if(+r.value>=96)go().disabled=false};go().onclick=next
    },
    reasons('Where did the snake come from?',()=>(S.first==='snake'?'You saw a snake.':'Many people would see a snake.')+' There was only a rope. What do you think happened?','why',[
      ['The eyes saw a real thing, and memory named it','That’s close to the <b>Nyaya</b> view: something real, given a label that doesn’t fit.'],
      ['Seeing and remembering got mixed up','That’s close to <b>Prabhakara’s</b> view: you didn’t notice that the snake was only remembered.'],
      ['From the inside, it was just like a real snake','That’s where the <b>Yogachara Buddhists</b> begin: how it feels can’t settle what’s out there.'],
    ],'Compare all three',false),
    ()=>idea(coil(1,'talk1'),[
      ['Nyaya','You saw something real and added “snake” from memory. The mistake is in the label.','<b>So:</b> trust your eyes, and look again when in doubt.'],
      ['Prabhakara','You saw a coil and remembered a snake. The slip was not noticing that these were two things.','<b>So:</b> nothing false was seen. Something was missed.'],
      ['Yogachara','The false snake felt just like a real one would.','<b>So:</b> feeling sure can’t show what’s really out there.'],
    ],S.why??0)(),
    ...ask(),
  ],

  // ---- 4. Smoke on the Hill ----
  'big2.4':()=>[
    ()=>{main.innerHTML=head('Is there a fire?','You can see smoke. You can’t see any flames.')+view('smokehill',SMOKE,puff)+'<div class="quote pairup"></div>';either([['yes','Yes, for sure'],['maybe','Maybe not']],k=>{S.first=k;next()})},
    ...sort('How good is this sign?',{strong:'Strong',weak:'Weak'},SIGNS,'signs','What makes a sign strong?','A sign is strong when little else could have caused it.'),
    ()=>{
      wide(head(esc(L.idea))+`<div class="helps6">${RULE.map(([t])=>`<button type="button" class="switch">${t}</button>`).join('')}</div><div class="links1"></div><p class="lede after2" aria-live="polite"></p>${how()}`+dock('Test your reasoning'))
      pick('.helps6 .switch',n=>{$('.links1',main).innerHTML=chain('There’s smoke on the hill',RULE[n][1],'There’s fire on the hill',n===1?'off1':'fit1',['The rule','The doubt','The reply'][n]);$('.after2',main).textContent=RULE[n][2]})
    },
    ...ask(),
  ],

  // ---- 5. Can You Take Their Word? ----
  'big2.5':()=>[
    ()=>{main.innerHTML=head('“Turn back. The bridge is down.”','You can’t see the bridge from here. What do you do?')+view('stranger',STRANGER)+'<div class="quote pairup"></div>';either(Object.entries(BELIEVE),k=>{S.first=k;next()})},
    ...sort('Now you notice something',{more:'Trust more',less:'Trust less'},NEWS,'news','When is a word enough?'),
    idea(view('stranger',STRANGER,'','talk1'),[
      ['Hume','We trust people because we’ve often found them right. So weigh each witness like any other evidence.','<b>But:</b> a small child can’t check anyone, and still learns.'],
      ['Reid','Trusting is a gift of nature. We believe first, and learn to be careful later.','<b>But:</b> doesn’t that make us easy to fool?'],
      ['Nyaya','The word of someone who knows, and wants to tell you truly, is its own way of knowing.','<b>But:</b> how do you spot such a person? Doubt them when you have a reason.'],
    ]),
    ...ask(),
    where(()=>({...BELIEVE,ask:'Ask them a question first'}),()=>view('stranger',STRANGER)),
    ()=>page(head(S.now===S.first?'You kept your answer':'You changed your answer',S.now==='ask'?'Good thinking. “How do you know?” is often the best question to ask.':'Now you can say why: what makes this stranger’s word enough, or not enough.')+view('stranger',STRANGER),'Finish')(),
  ],

  // ---- 6. Could It All Be a Dream? ----
  'big2.6':()=>[
    ()=>{main.innerHTML=head('Are you awake right now?','You’re in a warm hut, and your eyes are heavy.')+view('hut',HUT,fire)+'<div class="quote pairup"></div>';either(Object.entries(AWAKE),k=>{S.first=k;next()})},
    ()=>{
      const seen=new Set(S.tests??[])
      main.innerHTML=head('Then prove it','Try all three tests.')+view('hut',HUT,fire)+`<div class="helps6 tests2">${TESTS.map(([t])=>`<button type="button" class="switch">${t}</button>`).join('')}</div><p class="lede said1" aria-live="polite"></p>`+dock('Is anything safe?',seen.size<3)
      const b=$$('.tests2 .switch',main);b.forEach((x,n)=>x.onclick=()=>{seen.add(n);S.tests=[...seen];save();b.forEach((y,i)=>y.setAttribute('aria-pressed',i===n));$('.said1',main).textContent=TESTS[n][1];go().disabled=seen.size<3});go().onclick=next
    },
    ...sort('Could a dream fake this?',{fake:'Yes, it could',stays:'No, it couldn’t'},FAKE,'fake','So where does that leave us?'),
    ()=>{
      const V=[
        ['The doubt','No test proves you’re awake, because any test could be dreamed.','<b>But:</b> sums seem to hold, awake or asleep.','hut',HUT],
        ['The reply','Descartes: waking life joins up. You can link this moment to last night and last year.','<b>But:</b> couldn’t you dream that it all joins up?','hut',HUT],
        ['The butterfly','In the Zhuangzi, a man dreams he’s a butterfly. Awake, he wonders if he’s a butterfly dreaming.','<b>Perhaps:</b> any view, even this one, could change again.','butterfly','A big orange butterfly over a field of flowers'],
      ]
      wide(head(esc(L.idea))+`<div class="swap2"></div><div class="helps6">${V.map(([t])=>`<button type="button" class="switch">${t}</button>`).join('')}</div><div class="broke6 says8" aria-live="polite"></div>${how()}`+dock('Test your reasoning'))
      pick('.helps6 .switch',n=>{const [,a,b,image,alt]=V[n];$('.swap2',main).innerHTML=view(image,alt,image==='hut'?fire:'','talk1');$('.says8',main).innerHTML=`<p>${a}</p><p class="hard8">${b}</p>`})
    },
    ...ask(),
    where(()=>({...AWAKE,enough:'I know it, but can’t prove it'}),()=>view('hut',HUT,fire,'spare1')),
    ()=>page(head(S.now==='enough'?'Knowing without proof':S.now===S.first?'You kept your answer':'You changed your answer',S.now==='enough'?'Many thinkers agree: you can know something without being able to prove it to a doubter.':S.now==='awake'?'Then you need a reply to the doubter. Does waking life join up well enough for you?':'Then ask the next question: does knowing really need full certainty?')+view('butterfly','A big orange butterfly over a field of flowers'),'Finish')(),
  ],
}
