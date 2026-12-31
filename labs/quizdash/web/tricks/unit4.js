// The openings of unit 4, Proving Yourself Right, at the detective's desk. Each plays its trick before explaining it. None of it is scored.
import {$,$$,main,S,L,next,save,question,esc,head,dock,go,page,icon,calm} from './core.js'
import {how} from './unit1.js'
export const pic=(n,cls='',alt='')=>`<img src="/art/mind/${n}.webp" alt="${alt}" class="${cls}">`
export const gauge=({label,min=0,max=100,step=1,value,shown='',ends,small})=>`<div class="gauge estimate${small?' small':''}">${small?'':`<output class="${value===undefined?'unset':''}">${shown}</output>`}<div class="slider glass"><input type="range" min="${min}" max="${max}" step="${step}" value="${value??(min+max)/2}" aria-label="${label}"></div>${ends?`<div class="ends"><span>${ends[0]}</span><span>${ends[1]}</span></div>`:''}</div>`
export const ask=(key,show)=>{
  const r=$('input',main),out=$('output',main)
  r.oninput=()=>{out.classList.remove('unset');out.textContent=show(+r.value);go().disabled=false}
  go().onclick=()=>{S[key]=+r.value;next()}
}
export const wide=html=>{main.className='battleMiddle wide';main.innerHTML=html;go().onclick=next}

// ---- 1. the puzzle box. `out` is how many of the three tighter guesses the card rules out. ----
const TRIOS=[['8, 10, 12',1,1],['20, 22, 24',1,1],['1, 3, 5',1,2],['5, 10, 20',1,3],['6, 4, 2',0,0],['7, 7, 7',0,0]]
const RULES=['Even numbers in a row','Going up by two','Any numbers going up','Adding the first two']
const mark=ok=>`<i class="${ok?'fits':'fails'}">${icon(ok?'Check':'X',20)}<span class="unseen">${ok?'fits':'doesn’t fit'}</span></i>`

// ---- 2. eight reviews ----
const STAYS={a:['Hill House','hotela'],b:['Lake Lodge','hotelb']}
const REVIEWS=[
  [1,'Best breakfast in the hills','Hot parathas and fresh jam, every single morning.'],
  [0,'Thin walls, loud nights','We heard the next room’s television until one.'],
  [0,'No hot water after eight','We boiled a kettle to wash in the evenings.'],
  [1,'They remembered our names','They carried our bags and asked about our day.'],
  [1,'Not a speck of dust','Clean sheets daily, and the floors shone.'],
  [0,'My window faced a wall','The photos only show the rooms at the front.'],
  [1,'Woke up to the mountains','We drank our tea looking at the snow.'],
  [0,'The road up is awful','Our taxi gave up, and we walked the last bit.'],
]
const NOTES=[[1,'Great breakfast',9,11],[0,'Loud at night',54,9],[0,'No hot water',9,41],[1,'Kind staff',55,39],[1,'Lovely view',10,71],[0,'Rough road',55,70]]

// ---- 3. thirteen travel cards: name, by the sea, picture, known to many ----
const TRIPS=[['Goa',1,'a',1],['Kausani',0,'a'],['Puri',1,'b',1],['Kalpa',0,'b'],['Kovalam',1,'a',1],['Pelling',0,'b'],['Mirik',0,'a'],['Digha',1,'b'],['Chaukori',0,'b'],['Alibaug',1,'b'],['Lansdowne',0,'a'],['Mahabalipuram',1,'a',1],['Khajjiar',0,'b']]
const tripPic=t=>(t[1]?'beach':'hill')+t[2]

// ---- 4. the shop gate ----
const FACTS=['1 shopper in 100 has an unpaid item.','The gate beeps for 9 in 10 of them.','It also beeps by mistake for 1 in 10 honest shoppers.']
/** 1,000 shoppers, mixed the same way every time. */
const crowdOf=rare=>{
  const hit=Math.round(rare*.9),wrong=Math.round((1000-rare)*.1),kinds=[...Array(1000)].map((_,i)=>i<hit?'real':i<rare?'slipped':i<rare+wrong?'false':'')
  const at=Array(1000);kinds.forEach((k,i)=>{at[i*387%1000]=k})
  return {hit,wrong,html:at.map(k=>k?`<i class="${k}"></i>`:'<i></i>').join('')}
}

// ---- 5. one report, two endings ----
const REPORT=[['30 runs needed from 24 balls',0],['Four wickets still in hand',1],['The bowler is tired',1],['The pitch is worn and tricky',0]]
const report=(mine)=>`<ul class="report">${REPORT.map(([t,w])=>`<li>${mine===w?`<mark>${t}</mark>`:t}</li>`).join('')}</ul>`
const ENDING=['They lost','They won']
const ENDS=[[52,118,'Red','They won easily.'],[150,76,'Yellow','They won off the last ball.'],[252,76,'Blue','The match was tied.'],[350,118,'Purple','They lost by ten runs.']]
const lane=([x,y])=>`M200 420V316Q200 ${y+130} ${x} ${y+14}V${y-30}`

// ---- 6. six clues ----
const TRAYS={to:'Points to Dev',away:'Points away from Dev',little:'Tells us little'}
const CLUES=[
  ['Dev is new here','little','Every guard is new once. It says nothing about the trophy.'],
  ['Dev looked nervous','little','So do many people when a crowd is asking questions.'],
  ['Dev had the key at 6','little','The trophy was still on its shelf after that.'],
  ['The trophy was seen at 7:30','away','That’s after Dev gave the key back.'],
  ['Lost things here usually turn up','away','So a mix-up is likelier than a theft.'],
  ['The shelf had been dusted','little','Shelves get dusted. Anyone could have done it.'],
]
const STRINGS=[
  ['Nobody tried to prove it wrong','“What would show it wasn’t Dev?”',50,13],
  ['Only the nervous days were noted','“What about the calm days?”',22,35],
  ['A stolen bicycle came to mind','“How many things were really stolen?”',78,35],
  ['Nobody asked how common theft is','“Don’t lost things mostly turn up?”',23,82],
  ['“I knew it was Dev”','“What did we think before we knew?”',77,82],
]

export const UNIT4={
  // ---- 1. The Test That Could Fail ----
  'mind4.1':()=>[
    page(head('It clicked open for 2, 4, 6','The numbers follow a secret rule. Can you work it out?')+`<div class="view">${pic('puzzlebox','full','A carved wooden puzzle box showing the numbers 2, 4 and 6 under a green light')}</div>`,'Try some numbers'),
    ()=>{
      const on=S.tested??=[]
      const show=()=>{
        const left=3-on.length
        main.innerHTML=head('Test up to three cards','Each one gets a tick if it fits the secret rule.')+`<div class="trios">${TRIOS.map(([t,ok],i)=>`<button type="button" class="option" data-n="${i}"${on.includes(i)||!left?' disabled':''}>${t}${on.includes(i)?mark(ok):''}</button>`).join('')}</div><p class="lede tally" role="status">${left===3?'Three tests left':left?`${left} test${left>1?'s':''} left`:'That’s all three tests'}</p>`+dock('I know the rule',!on.length)
        $$('.option',main).forEach(b=>b.onclick=()=>{on.push(+b.dataset.n);save();show();(on.length<3?$('.option:not(:disabled)',main):go())?.focus({preventScroll:true})});go().onclick=next
      };show()
    },
    ()=>{
      main.innerHTML=head('So what’s the rule?','2, 4, 6 fits it'+(S.tested.length?`. You also tested ${S.tested.map(i=>`<b>${TRIOS[i][0]}</b>`).join(' and ')}.`:'.'))+`<div class="quote">${RULES.map(r=>`<button type="button" class="option">${r}</button>`).join('')}</div>`
      $$('.option',main).forEach((b,i)=>b.onclick=()=>{S.rule=i;next()})
    },
    ()=>wide(head(S.rule===2?'You found the wide rule':'It was any numbers going up')+`<div class="trios shown">${TRIOS.map(([t,ok,out],i)=>`<div class="numcard ${S.tested.includes(i)?'mine':''}" style="--n:${i}"><b>${t}</b>${mark(ok)}<small>${out===3?'Rules out all 3 tight guesses':out?`Rules out ${out} tight guess${out>1?'es':''}`:'Rules out none'}</small></div>`).join('')}</div><div class="key"><span class="tried">You tested</span></div><p class="lede">${S.rule===2?'A card you expected to fail, like 5, 10, 20, tells you more here than another safe tick.':'Your guess was tighter than the real rule. Cards that fit a tight guess all get a tick, so they can’t show you that the rule is wider.'}</p>`+dock('Why does that happen?')),
    ()=>{
      wide(head(esc(L.idea))+`<div class="view plainbg hoops"><svg viewBox="0 0 300 300" aria-hidden="true"><circle class="big" cx="140" cy="152" r="124"/><circle class="tight" cx="98" cy="170" r="66"/><path class="crack" d="M146 214l-10-16 16-4-12-16M112 234l-2-18 14 2-4-16"/></svg><b class="n1">Real rule</b><b class="n2">Your guess</b><span class="probe"></span></div>`+gauge({label:'Where the test sits',value:0,ends:['A safe test','A wild test'],small:true})+`<p class="lede" aria-live="polite"></p>${how()}`+dock('Use the idea'))
      const r=$('input',main),v=$('.hoops',main),set=()=>{
        const n=+r.value,z=n<36?0:n<80?1:2
        v.dataset.at=z;const c=$('.probe',main);c.style.left=33+n*.45+'%';c.style.top=63+n*.29+'%';c.innerHTML=`<b>${['2, 4, 6','5, 10, 20','6, 4, 2'][z]}</b>${mark(z<2)}`
        const said=['A tick, as you expected. It <b>can’t tell</b> the two circles apart.','A tick you <b>didn’t expect</b>. Now you know your guess was too tight.','A cross. This is where the real rule ends.'][z],p=$('p[aria-live]',main);if(p.innerHTML!==said)p.innerHTML=said
      }
      r.addEventListener('input',set);set()
    },
    ...L.play.slice(1).map(q=>question(q)),
  ],

  // ---- 2. You Find What You Look For ----
  'mind4.2':()=>[
    ()=>{
      main.innerHTML=head('Which one would you book?','Same price, same hills, same dates.')+`<div class="stays">${Object.entries(STAYS).map(([k,[n,p]])=>`<button type="button" class="option" data-k="${k}"><span class="shot">${pic(p)}</span>${n}</button>`).join('')}</div>`
      $$('.stays button',main).forEach(b=>b.onclick=()=>{S.stay=b.dataset.k;next()})
    },
    ()=>{
      const on=S.opened??=[]
      const show=()=>{
        main.innerHTML=head('You have time for four reviews',`Open any four about ${STAYS[S.stay][0]}.`)+`<div class="reviews">${REVIEWS.map(([,t,more],i)=>`<button type="button" class="option" data-n="${i}" aria-expanded="${on.includes(i)}"${on.includes(i)||on.length>3?' disabled':''}><b>${t}</b>${on.includes(i)?`<small>${more}</small>`:''}</button>`).join('')}</div>`+dock(on.length>3?'That’s my four':`${on.length} of 4 opened`,on.length<4)
        $$('.reviews button',main).forEach(b=>b.onclick=()=>{const n=+b.dataset.n;on.push(n);save();show();$(`[data-n="${n}"]`,main).scrollIntoView({block:'nearest'});if(on.length>3)go().focus({preventScroll:true})});go().onclick=next
      };show()
    },
    ()=>{
      const good=S.opened.filter(i=>REVIEWS[i][0]).length,caught=good>2
      wide(head(caught?`You opened ${good} good, ${4-good} bad`:good===2?'You opened two of each':`You opened ${4-good} bad, ${good} good`)+`<div class="heaps">${[['Praise',1],['Complaints',0]].map(([t,k])=>`<section><h2>${t}</h2>${REVIEWS.map(([g,h,more],i)=>g===k?`<div class="${S.opened.includes(i)?'read':''}"><b>${h}</b>${S.opened.includes(i)?'':`<small>${more}</small>`}</div>`:'').join('')}</section>`).join('')}</div><div class="key"><span class="tried">You opened</span></div><p class="lede">${caught?'Once we’ve chosen, good news about the choice is nicer to read. The useful review may be in the other pile.':'You opened at least as many complaints as praise. That’s the pile most likely to change a plan before it costs you.'}</p>`+dock('Why does that happen?'))
    },
    ()=>{
      wide(head(esc(L.idea))+`<div class="view beam4" data-at="good">${pic('cork','full')}<div class="signs">${NOTES.map(([g,t,x,y])=>`<b class="${g?'nice':'nasty'}" style="left:${x}%;top:${y}%">${t}</b>`).join('')}</div></div><div class="both"><button type="button" class="switch" data-k="good">Look for good news</button><button type="button" class="switch" data-k="all">Look for all of it</button></div><p class="lede">All six notes are always there. What you’re <b>hoping to find</b> decides which ones you see.</p>${how()}`+dock('Use the idea'))
      const b=$$('.switch',main),set=k=>{$('.beam4',main).dataset.at=k;b.forEach(x=>x.setAttribute('aria-pressed',x.dataset.k===k))}
      b.forEach(x=>x.onclick=()=>set(x.dataset.k));set('good')
    },
    ...L.play.slice(1).map(q=>question(q)),
  ],

  // ---- 3. What Comes to Mind First ----
  'mind4.3':()=>[
    page(head('Here come some travel cards','Each shows a place by the sea or in the hills. They go by fast, so just watch.')+`<div class="view plainbg twoshots"><span class="shot">${pic('beachb','','A beach with a lighthouse')}</span><span class="shot">${pic('hillb','','A lake below snowy hills')}</span></div>`,'Start'),
    ()=>{
      const all=['beacha','beachb','hilla','hillb']
      main.innerHTML=head('Just watch')+`<div class="view flick">${all.map(n=>pic(n,'full '+n)).join('')}<div class="signs"><b></b></div></div>`
      const v=$('.flick',main),name=$('b',v);let i=0
      const turn=()=>{
        if(!v.isConnected)return
        if(i===TRIPS.length)return next()
        const t=TRIPS[i++];v.dataset.at=tripPic(t);name.textContent=t[0]
        if(!calm)name.animate([{scale:.8,opacity:0},{scale:1,opacity:1}],{duration:160});setTimeout(turn,1000)
      }
      Promise.all($$('img',v).map(x=>x.decode?.().catch(()=>{}))).then(turn)
    },
    ()=>{
      main.innerHTML=head('Which were there more of?','Go with your first feeling.')+`<div class="stays">${[['beacha','Beach places'],['hilla','Hill places']].map(([p,t])=>`<button type="button" class="option"><span class="shot">${pic(p)}</span>${t}</button>`).join('')}</div>`
      $$('.stays button',main).forEach((b,i)=>b.onclick=()=>{S.more=i?'hill':'beach';next()})
    },
    ()=>wide(head(S.more==='hill'?'Right, seven hills to six beaches':'There was one more hill place')+`<div class="heaps trips">${[['Beach places',1],['Hill places',0]].map(([t,k])=>{const l=TRIPS.filter(x=>x[1]===k);return `<section><h2>${t}</h2><strong>${l.length}</strong>${l.map(x=>`<div class="${x[3]?'famous':''}">${x[0]}</div>`).join('')}</section>`}).join('')}</div><div class="key"><span class="famed">Names many people know</span></div><p class="lede">${S.more==='hill'?'Many people find famous names easier to recall, and that can make them seem more numerous.':'The beach names are probably better known to you, so they came back faster and felt like more.'}</p>`+dock('Why does that happen?')),
    ()=>{
      wide(head(esc(L.idea))+`<div class="view pulled">${pic('drawer','full','An open desk drawer')}<div class="slips">${'<i></i>'.repeat(20)}</div><b class="vivid">The night the train was 6 hours late</b></div>`+gauge({label:'How far the drawer is open',max:19,value:0,ends:['Closed','Open'],small:true})+`<p class="lede" aria-live="polite"></p>${how()}`+dock('Use the idea'))
      const r=$('input',main),set=()=>{
        const n=+r.value;$('.pulled',main).style.setProperty('--v',Math.min(1,n/5))
        $$('.slips i',main).forEach((x,i)=>x.classList.toggle('out',i>0&&i<=n))
        $('p[aria-live]',main).innerHTML=n?`1 train very late, <b>${n} on time</b>. The loud card was never most of the drawer.`:'Open the drawer. One bad night is <b>all you can see</b> from here.'
      }
      r.addEventListener('input',set);set()
    },
    ...L.play.slice(1).map(q=>question(q)),
  ],

  // ---- 4. How Common Is It, Really? ----
  'mind4.4':()=>[
    page(head('The gate just beeped','“It’s nearly always right,” says the guard.')+`<div class="view">${pic('shopgate','full','A shop gate with two flashing red lights between shelves of jars')}</div>`,'How good is it?'),
    ()=>{
      main.innerHTML=head('How many beeps are real?','Out of every 100 beeps, how many catch an unpaid item?')+`<ol class="rows gatefacts">${FACTS.map(t=>`<li><span>${t}</span></li>`).join('')}</ol>`+gauge({label:'Real catches in every 100 beeps',shown:'Drag to guess',ends:['None','All 100']})+dock('That’s my guess',true)
      ask('beep',v=>v+' of 100')
    },
    ()=>{
      const c=crowdOf(10),near=S.beep<=20
      wide(head(near?'Close: it’s about 8 in 100':'Only about 8 in 100')+`<div class="specks thousand" role="img" aria-label="1,000 shoppers: 9 real beeps, 99 false beeps and 1 missed">${c.html}</div><div class="specks beeps" role="img" aria-label="108 beeps, 9 of them real">${[...Array(108)].map((_,i)=>`<i class="${i<9?'real':'false'}" style="--n:${i}"></i>`).join('')}</div><div class="key alarms"><span class="p1">9 real beeps</span><span class="p2">99 false beeps</span></div><p class="lede">You said ${S.beep}. ${near?'You kept the big honest crowd in mind, and that’s the part most people lose.':'The gate is good at its job, but honest shoppers are so many that their few false beeps pile up.'}</p>`+dock('Why does that happen?'))
    },
    ()=>{
      const RARE=[500,200,100,50,10]
      wide(head(esc(L.idea))+`<div class="specks thousand" aria-hidden="true"></div><div class="share"><i></i></div><div class="key alarms"><span class="p1"></span><span class="p2"></span></div>`+gauge({label:'How rare an unpaid item is',max:4,value:0,ends:['Common','Rare'],small:true})+`<p class="lede" aria-live="polite"></p>${how()}`+dock('Use the idea'))
      const r=$('input',main),set=()=>{
        const n=RARE[+r.value],c=crowdOf(n),pc=Math.round(c.hit/(c.hit+c.wrong)*100)
        $('.thousand',main).innerHTML=c.html;$('.share i',main).style.width=pc+'%'
        $('.p1',main).textContent=c.hit+' real beeps';$('.p2',main).textContent=c.wrong+' false beeps'
        $('p[aria-live]',main).innerHTML=`${n} in 1,000 haven’t paid, so <b>${pc} in 100</b> beeps are real. The gate itself never changes.`
        r.setAttribute('aria-valuetext',`${n} in 1,000`)
      }
      r.addEventListener('input',set);set()
    },
    ...L.play.slice(1).map(q=>question(q)),
  ],

  // ---- 5. "I Knew It All Along" ----
  'mind4.5':()=>[
    page(head('The last four overs','Read the report. Your team is batting.')+`<div class="slip paper4"><h2>Match report</h2>${report()}${pic('in/ballred','ball4')}</div>`,'How did it end?'),
    ()=>{
      S.won??=Math.random()<.5?1:0;save()
      main.innerHTML=head(ENDING[S.won],'If you’d been asked before, how likely would that have seemed?')+`<div class="slip paper4"><h2>Match report</h2>${report()}${pic('in/ballred','ball4')}</div>`+gauge({label:'How likely it would have seemed',shown:'Drag to answer',ends:['No chance','Certain']})+dock('That’s how it seemed',true)
      ask('seemed',v=>v+' in 100')
    },
    ()=>{
      const high=S.seemed>50,other=1-S.won
      wide(head('A coin picked your ending')+`<div class="toss">${pic('coin','','A coin')}<p>It could just as well have said <b>“${ENDING[other]}”</b>.</p></div><div class="lines">${[S.won,other].map((w,i)=>`<div class="slip paper4"><h2>${i?`If ${w?'they’d won':'they’d lost'}`:`You were told ${w?'they won':'they lost'}`}</h2>${report(w)}</div>`).join('')}</div><p class="lede">You said ${S.seemed} in 100. ${high?'The report fits both endings, and knowing one may have made its clues stand out.':'You kept to the middle or below. That’s hard once you know an ending, because the clues that fit it seem to light up.'}</p>`+dock('Why does that happen?'))
    },
    ()=>{
      wide(head(esc(L.idea))+`<div class="view fork4">${pic('forks','full','A road that splits into four, each with a flag at its end')}<svg viewBox="4 4 392 392" aria-hidden="true"><defs><mask id="fog4"><rect width="400" height="400" fill="#fff"/><path fill="none" stroke="#000" stroke-width="54" stroke-linecap="round" stroke-linejoin="round"/></mask></defs><rect class="mist" width="400" height="400" mask="url(#fog4)"/></svg>${ENDS.map(([x,y,c],i)=>`<button type="button" class="flag4" data-n="${i}" aria-label="${c} ending" style="left:${(x+11-4)/3.92}%;top:${(y-16-4)/3.92}%"></button>`).join('')}</div><button type="button" class="switch before4">Before you knew</button><p class="lede" aria-live="polite"></p>${how()}`+dock('Use the idea'))
      const v=$('.fork4',main),b=$$('.flag4',main),back=$('.before4',main),set=n=>{
        v.classList.toggle('told4',n>=0);$('mask path',v).setAttribute('d',n<0?'':lane(ENDS[n]))
        b.forEach((x,i)=>x.setAttribute('aria-pressed',i===n));back.setAttribute('aria-pressed',n<0)
        $('p[aria-live]',main).innerHTML=n<0?'Four endings, all possible. <b>Tap a flag</b> to learn how it went.':`${ENDS[n][3]} Now one road looks <b>obvious</b>, and the other three fade.`
      }
      b.forEach((x,i)=>x.onclick=()=>set(i));back.onclick=()=>set(-1);set(-1)
    },
    ...L.play.slice(1).map(q=>question(q)),
  ],

  // ---- 6. The Case of the Obvious Thief ----
  'mind4.6':()=>[
    page(head('The trophy is gone','Everyone blames Dev, the new guard. Dash wrote down six clues.')+`<div class="view">${pic('clubroom','full','A club cabinet with a bright, empty place where the trophy stood')}</div>`,'Weigh the clues'),
    ()=>{
      const put=S.trays??=[]
      const show=()=>{
        const i=put.length;if(i===CLUES.length)return next()
        main.innerHTML=head('What does this clue tell us?','',`Clue ${i+1} of ${CLUES.length}`)+`<div class="deck"><div class="card">${CLUES[i][0]}</div></div><div class="quote">${Object.entries(TRAYS).map(([k,t])=>`<button type="button" class="option" data-k="${k}">${t}</button>`).join('')}</div>`
        $$('.option',main).forEach(b=>b.onclick=()=>{put.push(b.dataset.k);save();show();$('.option',main)?.focus({preventScroll:true})})
      };show()
    },
    ()=>{
      const n=S.trays.filter(t=>t==='to').length
      wide(head(n?`${n===6?'All six':['','One','Two','Three','Four','Five'][n]} of your clues blamed Dev`:'You blamed nobody')+`<ul class="rows clueList weighed">${CLUES.map(([t,k,why],i)=>`<li><span>${t}</span><strong class="${k}">${TRAYS[k]}</strong><em>${why}${S.trays[i]===k?'':` You said: ${TRAYS[S.trays[i]].toLowerCase().replace('dev','Dev')}.`}</em></li>`).join('')}</ul><p class="lede">${n?'Once a name is in the air, even weak clues seem to lean that way. None of these six really does.':'You weighed each clue on its own and didn’t let the gossip do it for you.'}</p>`+dock('See what held it up'))
    },
    ()=>{
      const cut=new Set()
      wide(head(esc(L.idea))+`<div class="view strings4">${pic('cork','full')}<svg viewBox="0 0 100 100" aria-hidden="true">${STRINGS.map(([,,x,y])=>`<path d="M${x} ${y}L50 58"/>`).join('')}</svg><b class="suspect">Dev</b>${STRINGS.map(([t,,x,y],i)=>`<button type="button" data-n="${i}" style="left:${x}%;top:${y}%">${t}</button>`).join('')}</div><p class="lede" aria-live="polite">Five habits hold the blame on Dev. <b>Tap each note</b> to cut its string.</p>${how()}`+dock('Use the idea'))
      $$('.strings4 button',main).forEach((b,i)=>b.onclick=()=>{
        cut.add(i);b.disabled=true;$$('.strings4 path',main)[i].classList.add('snip');const v=$('.strings4',main);v.style.setProperty('--cut',cut.size);v.classList.toggle('free',cut.size===5)
        $('p[aria-live]',main).innerHTML=`Dash asked: ${STRINGS[i][1]}${cut.size===5?' <b>Nothing holds the blame up now.</b>':''}`
      })
    },
    ...L.play.map(q=>question(q)),
  ],
}
