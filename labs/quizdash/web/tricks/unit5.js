// The openings of unit 5, The Crowd and You, at the cricket ground. Each plays its trick before explaining it. None of it is scored.
import {$,$$,main,S,L,next,save,question,esc,head,dock,go,page,icon,calm} from './core.js'
import {how} from './unit1.js'
import {pic,gauge,ask,wide} from './unit4.js'
const FANS=['fanred','fanblue','fangreen','fanyellow']
export const strand=(t,v,c)=>`<div class="strand"><p><b>${t}</b><span>${v} in 100</span></p><div><i class="${c}" style="width:${Math.max(v,3)}%"></i></div></div>`

// ---- 1. three lines on the board ----
const ROW=['blue','pink','green','yellow']
const MARKS=[['',19,26],['A',47,20],['B',63,26],['C',79,33]]
const boardOf=(cls='',cards='')=>`<div class="view board5 ${cls}">${pic('bigboard','full','A big green board on a cricket ground')}<svg viewBox="0 0 100 100" role="img" aria-label="One line on the left. Beside it, line A is shorter, line B is the same length and line C is longer.">${MARKS.map(([,x,h],i)=>`<path class="m${i}" d="M${x} 47V${47-h}"/>`).join('')}<path class="split5" d="M33 13V54"/></svg><div class="signs">${MARKS.slice(1).map(([n,x])=>`<b style="left:${x-6}%;top:48.5%;width:12%;height:7%">${n}</b>`).join('')}</div><div class="cards5">${cards}</div></div>`
const held=(n,i)=>`<span style="--n:${i}">${pic(`in/wing${ROW[i%4]}`)}<b>${n}</b></span>`

// ---- 2. ten cameras ----
const cameras=(helped=[])=>`<div class="cams">${[...Array(10)].map((_,i)=>`<span class="${helped.includes(i)?'stepped':helped.length?'nobody':''}" style="--n:${i}">${pic(i%2?'streetb':'streeta',i%2?'low5':'')}</span>`).join('')}</div>`

// ---- 3. two seats ----
const SEATS={sun:['Sun, by the rope','seatsun'],shade:['Shade, at the back','seatshade']}
const hundredSeats=(orange,seed)=>{const a=Array(100).fill('');for(let i=0;i<orange;i++)a[(i*seed+7)%100]='orange5';return a.map(c=>`<i class="${c}"></i>`).join('')}

// ---- 4. the elbow ----
const WHY=['They’re careless','They’re rude','They’re in a hurry','They were pushed']

// ---- 5. where each fan's head is in the crowd drawing ----
const HEADS=[0,1,2,3].flatMap(r=>[0,1,2,3,4,5].map(i=>[40+i*64,186+r*58])),MINE=8

// ---- 6. five notes, five hooks ----
const HOOKS={followed:'Followed the others',left:'Left it to someone',agreed:'Thought everyone agreed',blamed:'Blamed the person',watched:'Felt watched'}
const NOTES=[
  ['“Everyone else stepped over it, so I did too.”','followed','One doubt said aloud makes the next one easier.',52,176,'Say “this looks unsafe”','Wait for a sign'],
  ['“I was sure someone had told the staff.”','left','One person asked directly knows the job is theirs.',338,176,'Ask one fan to fetch help','Tell the whole stand'],
  ['“I was worried, but nobody else looked it.”','agreed','A question to the next seat shows who else is worried.',66,270,'Ask the next seat','Read their faces'],
  ['“That steward is just lazy.”','blamed','The duty board shows what else the steward had to do.',340,270,'Check the duty board','Complain about them'],
  ['“I didn’t want the whole stand staring.”','watched','A hand raised anyway. Fewer people look than you’d think.',56,368,'Raise a hand anyway','Wait until it’s empty'],
]

export const UNIT5={
  // ---- 1. Everyone Else Said So ----
  'mind5.1':()=>[
    ()=>{
      main.innerHTML=head('Which line matches the one on the left?','Your row answers first.')+boardOf('',ROW.map((_,i)=>held('C',i)).join(''))+`<div class="abc">${['A','B','C'].map(k=>`<button type="button" class="option" disabled>${k}</button>`).join('')}</div>`
      const cards=$$('.cards5 span',main),b=$$('.abc .option',main);let i=0
      b.forEach(x=>x.onclick=()=>{S.line=x.textContent;next()})
      const raise=()=>{
        if(!cards[0].isConnected)return
        if(i===cards.length){b.forEach(x=>x.disabled=false);return $('.lede',main).textContent='All four say C. What do you say?'}
        cards[i++].classList.add('up5');setTimeout(raise,850)
      }
      setTimeout(raise,1100)
    },
    ()=>wide(head(S.line==='B'?'You stuck with B':S.line==='C'?'The row pulled you to C':'It was B')+boardOf('slid5',ROW.map((_,i)=>held('C',i)).join(''))+`<p class="lede">${S.line==='B'?'So did most answers in the real experiment. Did the four cards still make you look twice? That small tug is the crowd.':S.line==='C'?'That happens to plenty of careful people. Next time, say what you see before you look along the row.':'Neither you nor your row picked it. Four wrong answers can make anyone doubt their eyes.'} Dash had asked all four to say C.</p>`+dock('Why does that happen?')),
    ()=>{
      wide(head(esc(L.idea))+`<div class="view plainbg tug5"><svg viewBox="0 0 100 100" aria-hidden="true">${[...Array(6)].map((_,i)=>{const x=11+i*15.6;return `<path class="taut5" d="M${x} 31L50 66"/><path class="loose5" d="M${x} 31C${x-7} 48 ${x+9} 58 ${(x+50)/2} 68S${50+(x-50)*.2} 72 50 84"/>`}).join('')}</svg><div class="six5">${[...Array(6)].map((_,i)=>`<button type="button" aria-label="Card ${i+1}, showing 6">${pic(`in/wing${ROW[i%4]}`)}<b>6</b></button>`).join('')}</div><b class="you5">You</b></div><p class="lede" aria-live="polite"></p>${how()}`+dock('Use the idea'))
      const b=$$('.six5 button',main),v=$('.tug5',main);let odd=-1
      const set=n=>{odd=n;v.classList.toggle('eased5',n>=0);b.forEach((x,i)=>{$('b',x).textContent=i===n?4:6;x.classList.toggle('odd5',i===n);x.setAttribute('aria-label',`Card ${i+1}, showing ${i===n?4:6}`)});$('p[aria-live]',main).innerHTML=n<0?'Six cards agree, and the rope pulls you in. <b>Tap any card</b> to change its mind.':'One person said 4, and <b>the rope went slack</b>. Now you wouldn’t be the only one.'}
      b.forEach((x,i)=>x.onclick=()=>set(odd===i?-1:i));set(-1)
    },
    ...L.play.map(q=>question(q)),
  ],

  // ---- 2. Will Somebody Help? ----
  'mind5.2':()=>[
    ()=>{
      main.innerHTML=head('Ten quarrels, caught on camera','In how many did someone passing by step in to help?')+cameras()+gauge({label:'How many of the ten had a helper',max:10,shown:'Drag to guess',ends:['None','All ten']})+dock('That’s my guess',true)
      ask('helped',v=>v+' of 10')
    },
    ()=>wide(head('Someone helped in nine of ten')+cameras([0,1,2,3,4,5,7,8,9])+`<div class="key"><span>Somebody stepped in</span></div><p class="lede">You said ${S.helped}. ${S.helped<8?'Many of us have heard that crowds just watch. Usually, someone helps.':'You were close. Somebody nearly always stepped in, and often several people did.'}</p><p class="lede fine5">The drawings stand in for 219 real public conflicts, filmed in the UK, the Netherlands and South Africa.</p>`+dock('So why does it feel that way?')),
    ()=>{
      wide(head(esc(L.idea))+`<div class="view plainbg job5"><div class="folk5"></div></div>`+gauge({label:'How many people are watching',min:1,max:30,value:1,ends:['One person','A crowd'],small:true})+`<button type="button" class="switch point5">Point at one person</button><p class="lede" aria-live="polite"></p>${how()}`+dock('Use the idea'))
      const r=$('input',main),box=$('.folk5',main),point=$('.point5',main);let asked=false
      const set=()=>{
        const n=+r.value,cols=n<2?1:n<5?2:n<10?3:n<17?4:n<26?5:6,who=i=>(i*3+Math.floor(i/cols)*2+(cols===4?Math.floor(i/cols):0))%4,cap=['red','blue','green','yellow'][who(Math.floor(n/2))]
        box.style.setProperty('--c',cols);point.setAttribute('aria-pressed',asked)
        box.innerHTML=[...Array(n)].map((_,i)=>`<span style="--g:${asked?(i===Math.floor(n/2)?1:0):1/n}">${pic(FANS[who(i)])}</span>`).join('')
        $('p[aria-live]',main).innerHTML=asked?`“You, in the ${cap} cap, please call a steward.” Now <b>one person holds the whole job</b>.`:n===1?'One person, and the whole job glows on them. Drag to add more people.':`${n} people share the job, so <b>each feels less of it</b>. There are also more who could help.`
      }
      r.addEventListener('input',()=>{asked=false;set()});point.onclick=()=>{asked=!asked;set()};set()
    },
    ...L.play.slice(1).map(q=>question(q)),
  ],

  // ---- 3. Everyone Thinks Like Me ----
  'mind5.3':()=>[
    ()=>{
      main.innerHTML=head('Where would you sit?','It’s a long match, and both seats are free.')+`<div class="stays">${Object.entries(SEATS).map(([k,[n,p]])=>`<button type="button" class="option" data-k="${k}"><span class="shot">${pic(p)}</span>${n}</button>`).join('')}</div>`
      $$('.stays button',main).forEach(b=>b.onclick=()=>{S.seat=b.dataset.k;next()})
    },
    ()=>{
      main.innerHTML=head('How many would sit with you?','Think of 100 fans choosing between the same two seats.')+`<div class="view">${pic(SEATS[S.seat][1],'full',S.seat==='sun'?'Seats in the sun beside the boundary rope':'Seats in the shade under a roof')}</div>`+gauge({label:'Fans in 100 who would choose your seat',shown:'Drag to guess',ends:['Nobody','All 100']})+dock('That’s my guess',true)
      ask('same',v=>v+' of 100')
    },
    ()=>wide(head(S.same>50?'You expect company':S.same===50?'You said exactly half':'You guessed fewer than half')+`<div class="lines">${strand('Your guess for your seat',S.same,'warm')}</div><p class="lede">${S.same>50?'You may be right! But someone who chose the other seat may feel just as sure.':'Good caution. Our own choice often looks like the normal one.'}</p><h2 class="sub5">In a real study of 7,205 people</h2><div class="lines">${strand('Guess by people who chose it',69,'warm')}${strand('Guess by people who didn’t',43,'cool')}</div><p class="lede">They were all guessing how many would pick the same option in an everyday choice.</p>`+dock('Why does that happen?')),
    ()=>{
      wide(head(esc(L.idea))+`<div class="heaps minds5"><section><h2>What you picture</h2><div class="hundred5"></div></section><section><h2>The real stand</h2><div class="hundred5">${hundredSeats(50,37)}</div></section></div><div class="both"><button type="button" class="switch" data-k="69">I’m an orange fan</button><button type="button" class="switch" data-k="43">I’m a blue fan</button></div><p class="lede" aria-live="polite"></p>${how()}`+dock('Use the idea'))
      const b=$$('.switch',main),set=n=>{$('.hundred5',main).innerHTML=hundredSeats(n,37);b.forEach(x=>x.setAttribute('aria-pressed',+x.dataset.k===n));$('p[aria-live]',main).innerHTML=`You picture <b>${n===69?'69 orange seats':'57 blue seats'}</b> in 100. The real stand here is an even split, and it never changes.`}
      b.forEach(x=>x.onclick=()=>set(+x.dataset.k));set(69)
    },
    ...L.play.slice(1).map(q=>question(q)),
  ],

  // ---- 4. Rude, or Just Late? ----
  'mind5.4':()=>[
    ()=>{
      main.innerHTML=head('There goes the chai','What’s the first reason that comes to mind?')+`<div class="view near5">${pic('spill','full','A close-up of an elbow knocking over a glass of chai')}</div><div class="quote pairup">${WHY.map(t=>`<button type="button" class="option">${t}</button>`).join('')}</div>`
      $$('.option',main).forEach((b,i)=>b.onclick=()=>{S.why=i;next()})
    },
    ()=>wide(head('A child’s shoe was stuck')+`<div class="view near5 out5">${pic('spill','full','The wider view: the arm is reaching down to free a child’s shoe stuck between two steps, and the elbow caught the chai')}</div><p class="lede">You said “${WHY[S.why].toLowerCase()}”. ${S.why<2?'That’s a reason about the person. The close-up gave you nothing else to go on. The wider view tells a different story.':'That’s a reason about the moment. Good instinct! The wider view shows what was going on.'}</p>`+dock('Why does that happen?')),
    ()=>{
      wide(head(esc(L.idea))+`<div class="view widen5">${pic('aisle','full','A busy aisle in the stand')}</div>`+gauge({label:'How much of the scene you see',value:0,ends:['Just the person','Everything'],small:true})+`<p class="lede" aria-live="polite"></p>${how()}`+dock('Use the idea'))
      const r=$('input',main),set=()=>{
        const n=+r.value,p=$('p[aria-live]',main),said=n<30?'Someone is waving their arms about. <b>What a show-off.</b> Drag to see more.':n<75?'There’s a puddle on the step. They may be <b>trying not to slip</b>.':'A wet step, a dropped ice cream and a steward waving people on. <b>Now it makes sense.</b>'
        $('.widen5 img',main).style.transform=`scale(${2.7-n/100*1.7})`;if(p.innerHTML!==said)p.innerHTML=said
      }
      r.addEventListener('input',set);set()
    },
    ...L.play.slice(1).map(q=>question(q)),
  ],

  // ---- 5. Fewer Eyes Than You Think ----
  'mind5.5':()=>[
    page(head('Dash has to wear this','Then walk through a room of 100 students.')+`<div class="view">${pic('mangoshirt','full','A white T-shirt with a huge grinning mango in sunglasses')}</div>`,'Walk in'),
    ()=>{
      main.innerHTML=head('How many noticed?','Afterwards, how many of the 100 could say what was on the shirt?')+`<div class="view shirt5">${pic('mangoshirt','full','The mango T-shirt')}</div>`+gauge({label:'Students in 100 who noticed the shirt',shown:'Drag to guess',ends:['Nobody','All 100']})+dock('That’s my guess',true)
      ask('eyes',v=>v+' of 100')
    },
    ()=>wide(head(S.eyes>30?'Fewer than you thought':'You were near the truth')+`<div class="room5" role="img" aria-label="100 students, 23 of them lit up">${[...Array(100)].map((_,i)=>`<i class="${i*37%100<23?'saw5':''}" style="--n:${i%10+Math.floor(i/10)}">${pic(FANS[i*7%4])}</i>`).join('')}</div><div class="lines">${strand('You guessed',S.eyes,'warm')}${strand('The wearers guessed',46,'warm')}${strand('Really noticed',23,'cool')}</div><p class="lede">${S.eyes>30?'You guessed higher than the real number, just like the students in the T-shirts. The shirt feels loud mostly to the one wearing it.':'You guessed low. Will you remember that when it’s your own shirt?'} The real shirts had a singer’s face on them, not a mango.</p>`+dock('Why does that happen?')),
    ()=>{
      wide(head(esc(L.idea))+`<div class="view beams5">${pic('crowd','full','Rows of fans watching a match, seen from behind')}<svg viewBox="4 4 392 392" aria-hidden="true"><defs><mask id="dim5"><rect width="400" height="400" fill="#fff"/>${HEADS.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="0" class="${i===MINE?'own5':''}"/>`).join('')}</mask></defs><rect class="dark5" width="400" height="400" mask="url(#dim5)"/></svg><b class="you5" style="left:${(HEADS[MINE][0]-4)/3.92}%;top:${(HEADS[MINE][1]-50)/3.92}%">You</b></div>`+gauge({label:'From how it feels to how it is',value:0,ends:['How it feels','How it is'],small:true})+`<p class="lede" aria-live="polite"></p>${how()}`+dock('Use the idea'))
      const r=$('input',main),c=$$('.beams5 circle',main),set=()=>{
        const n=r.value/100,p=$('p[aria-live]',main),said=n<.5?'One huge light, and it’s <b>all on you</b>. Drag to see the stand as it is.':'Everyone sits in <b>their own light</b>. Yours is one of many.'
        c.forEach((x,i)=>x.setAttribute('r',i===MINE?150-n*123:Math.max(0,n-.25)/.75*25));if(p.innerHTML!==said)p.innerHTML=said
      }
      r.addEventListener('input',set);set()
    },
    ...L.play.slice(1).map(q=>question(q)),
  ],

  // ---- 6. The Case of the Silent Stand ----
  'mind5.6':()=>[
    page(head('Why did nobody say a word?','Dash has five notes from fans in Stand C.')+`<div class="view">${pic('wetsteps','full','Water pouring down the steps of a stand, with fans sitting on both sides')}<div class="signs"><b class="standc5">Stand C</b></div></div>`,'Read the notes'),
    ()=>{
      const put=S.hooks??=[]
      const show=()=>{
        const i=put.length;if(i===NOTES.length)return next()
        main.innerHTML=head('What was this fan thinking?','',`Note ${i+1} of ${NOTES.length}`)+`<div class="deck note5"><div class="card">${NOTES[i][0]}</div></div><div class="quote hooks5">${Object.entries(HOOKS).map(([k,t])=>`<button type="button" class="option" data-k="${k}">${t}</button>`).join('')}</div>`
        $$('.option',main).forEach(b=>b.onclick=()=>{put.push(b.dataset.k);save();show();$('.option',main)?.focus({preventScroll:true})})
      };show()
    },
    ()=>{
      const right=NOTES.filter(([,k],i)=>S.hooks[i]===k).length
      wide(head(right===5?'You matched all five':`You matched ${['none','one','two','three','four'][right]} of five`)+`<ul class="rows clueList weighed">${NOTES.map(([t,k,fix],i)=>`<li><span>${t}</span><strong class="${S.hooks[i]===k?'away':''}">${HOOKS[k]}</strong><em>${fix}${S.hooks[i]===k?'':` You said: ${HOOKS[S.hooks[i]].toLowerCase()}.`}</em></li>`).join('')}</ul><p class="lede">${right===5?'You matched the thoughts, not just the silence. That’s how you find the right fix.':'Some of these are easy to mix up, because they often come together. Look for the thought behind the silence.'}</p>`+dock('Go back to Stand C'))
    },
    ()=>{
      const fixed=new Set()
      wide(head(esc(L.idea))+`<div class="view quiet5">${pic('wetsteps','full','Stand C, with water on the steps')}<div class="signs"><b class="standc5">Stand C</b></div>${NOTES.map(([t,,,x,y],i)=>`<button type="button" class="ask5" data-n="${i}" aria-label="Fan ${i+1}" style="left:${(x-4)/3.92}%;top:${(y-42)/3.92}%"></button>`).join('')}</div><div class="say5"><p class="lede" aria-live="polite">Same silence, five different thoughts. <b>Tap a fan</b> to hear one.</p><div class="both"></div></div>${how()}`+dock('Use the idea'))
      const p=$('p[aria-live]',main),acts=$('.say5 .both',main),b=$$('.ask5',main)
      b.forEach((x,i)=>x.onclick=()=>{
        b.forEach(y=>y.setAttribute('aria-pressed',y===x));const [t,,fix,,,yes,no]=NOTES[i]
        p.innerHTML=t+' <b>What would break the silence?</b>'
        acts.innerHTML=(i%2?[no,yes]:[yes,no]).map(a=>`<button type="button" class="switch">${a}</button>`).join('')
        $$('.switch',acts).forEach(a=>a.onclick=()=>{
          const good=a.textContent===yes;if(good){fixed.add(i);x.classList.add('spoke5');x.innerHTML=icon('Check',22);acts.innerHTML=''}else a.disabled=true
          p.innerHTML=good?fix+(fixed.size===5?' <b>Stand C is talking again.</b>':''):'That keeps the thought going. <b>Try the other one.</b>'
        })
      })
    },
    ...L.play.map(q=>question(q)),
  ],
}
