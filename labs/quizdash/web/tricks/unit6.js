// The openings of unit 6, Habits That Stick, in the kitchen. Each plays its trick before explaining it. None of it is scored.
import {$,$$,main,S,L,next,save,question,esc,head,dock,go,page,icon,calm,ui} from './core.js'
import {how} from './unit1.js'
import {pic,gauge,ask,wide} from './unit4.js'
import {strand} from './unit5.js'
const later=(f,t)=>setTimeout(()=>f(),t)
const seconds=ms=>(ms/1000).toFixed(1)+' seconds'

// ---- 1. the tea corner ----
const WANT=[['cup','a cup'],['sugar','the sugar'],['spoon','a spoon']]
const thing=(k,file,name,label='')=>`<button type="button" class="${k}6" data-k="${k}" aria-label="${name}">${pic(file)}${label?`<b>${label}</b>`:''}</button>`
const teaThings=()=>thing('sugar','in/sugartin','Sugar','Sugar')+thing('salt','in/salttin','Salt','Salt')+thing('cup','in/teacup','Cup')+thing('spoon','in/spoonjar','Spoon')

// ---- 2. how a habit grows, day by day ----
const grow=(days,rate,missed=[])=>{let s=0;return [...Array(days)].map((_,i)=>s=missed.includes(i+1)?s*.992:s+(1-s)*rate)}
const chart=(list,missed)=>{const at=(v,i)=>`${(8+i/(list.length-1)*286).toFixed(1)} ${(112-v*98).toFixed(1)}`;return `<svg viewBox="0 0 302 136" aria-hidden="true"><path class="axis6" d="M8 6V114H296"/><path class="grown6" d="M${list.map(at).join('L')}"/>${missed?`<circle cx="${8+(missed-1)/(list.length-1)*286}" cy="${112-list[missed-1]*98}" r="6.5"/>`:''}<text x="8" y="131">Day 1</text><text x="296" y="131" text-anchor="end">Day ${list.length}</text></svg>`}

// ---- 3. the drawer, and the pot on the sill ----
const pot=(wet,cls='')=>`<button type="button" class="pot6 ${cls}" aria-label="Tulsi pot">${wet===false?pic('in/tulsidry'):pic('in/tulsiwell')}</button>`
const round=(order,title,say,key,done)=>()=>{
  let i=0,from=performance.now();S[key]=false
  main.innerHTML=head(title,say)+`<div class="view sort6">${pic('sinkside','full','A sink with an open drawer below it and a window above')}${pot()}<img class="held6" alt=""><div class="signs"><b class="in6" style="left:9%">0</b><b class="in6" style="left:57%">0</b></div></div><div class="both"><button type="button" class="switch" data-k="spoon">Spoons</button><button type="button" class="switch" data-k="fork">Forks</button></div>`+dock('Shut the drawer',true)
  // The two buttons sit outside the picture; the picture says which is right for the test player.
  const view=$('.sort6',main),held=$('.held6',main),b=$$('.both .switch',main),count={spoon:0,fork:0}
  const deal=()=>{const k=order[i];view.dataset.want=k??'';if(!k){held.remove();b.forEach(x=>x.disabled=true);go().disabled=false;return}held.src=`/art/mind/in/${k}one.webp`;held.alt=k==='spoon'?'A spoon':'A fork';if(!calm)held.animate([{translate:'0 -60%',opacity:0},{translate:'0 0',opacity:1}],{duration:260,easing:'ease-out'})}
  b.forEach(x=>x.onclick=()=>{
    if(x.dataset.k!==order[i]){if(!calm)held.animate([{rotate:'0deg'},{rotate:'9deg'},{rotate:'-9deg'},{rotate:'0deg'}],280);return}
    count[order[i]]++;$$('.in6',main).forEach((n,j)=>n.textContent=count[j?'fork':'spoon']);i++;deal()
  })
  $('.pot6',main).onclick=e=>{S[key]=true;e.currentTarget.classList.add('wet6');e.currentTarget.setAttribute('aria-label','Tulsi pot, watered')}
  go().onclick=()=>{S.seen=Math.round((performance.now()-from)/1000);done?.();next()}
  deal()
}
const MOMENTS=[['I pick up my bag',true],['I have time',false],['the kettle boils',true],['I feel like it',false]]

// ---- 5. six films nobody made ----
const FILMS=[['The Runaway Cake','filmcake'],['Goat on a Scooter','filmgoat'],['Brass Band in the Rain','filmband'],['The Last Lighthouse','filmsea'],['Evening Train','filmrail'],['One Green Leaf','filmfield']]
const heavy=i=>i>2
const shelf=(skip=-1)=>['Light and funny','Slow and serious'].map((t,r)=>`<h2 class="sub5">${t}</h2><div class="films6">${FILMS.slice(r*3,r*3+3).map(([n,p],j)=>{const i=r*3+j;return `<button type="button" class="option" data-n="${i}"${i===skip?' disabled':''}><span>${pic(p)}</span>${n}</button>`}).join('')}</div>`).join('')
const choose=key=>$$('.films6 .option',main).forEach(b=>b.onclick=()=>{S[key]=+b.dataset.n;next()})
const HELP=['Shoes by the bed','Alarm across the room','A friend at the gate']

// ---- 6. Meher's kitchen ----
const SPOTS=[
  ['The keys','under a newspaper','A steady cue','One place for them, every single evening.',28,62.500,22],
  ['The empty hook','by the door','A steady cue','You pass it on every trip, so it can hold the keys.',82.500,45.500,14],
  ['The lunchbox','at the back of the fridge','An if-then plan','“When I put on my shoes, I take the lunchbox.”',66.500,47.500,14],
  ['The phone','beside the teacup','A little distance','Leave it in another room until the bag is packed.',65,63,14],
  ['The poster','TRY HARDER','Nothing','It doesn’t say what to do, or when.',64.300,18,20],
]
const TOOLS={cue:'A steady cue',plan:'An if-then plan',far:'More distance',early:'An early promise'}
const BREAKS=[
  ['7:00','The alarm gets snoozed, again.','early','A friend is waiting at the gate. Now it’s awkward to stay in bed.'],
  ['7:20','The phone is by the teacup, and it’s in hand till eight.','far','The phone charges in another room. Tea is just tea.'],
  ['8:00','The lunchbox stays in the fridge.','plan','“When I put on my shoes, I take the lunchbox.”'],
  ['8:15','The keys are lost.','cue','They go on the hook by the door, every time.'],
]

export const UNIT6={
  // ---- 1. The Same Cue Every Day ----
  'mind6.1':()=>[
    page(head('Seven quick cups of tea','Tap what you’re asked for, as fast as you can.')+`<div class="view tea6 still6">${pic('teacorner','full','A kitchen counter with a stove, and a shelf above it')}${pic('in/kettlebig','kettle6')}${teaThings()}</div>`,'Put the kettle on'),
    ()=>{
      main.innerHTML=head('Tap a cup','&nbsp;','Cup 1 of 7')+`<div class="view tea6">${pic('teacorner','full','A kitchen counter with a stove, and a shelf above it')}${pic('in/kettlebig','kettle6')}${teaThings()}</div>`
      const view=$('.tea6',main),h=$('h1',main),say=$('.lede',main),count=$('.caption span',main);let cup=0,step=0,since=performance.now();S.taps=[];S.salt=false
      const call=()=>{const [k,name]=WANT[step];view.dataset.want=k;h.textContent='Tap '+name;count.textContent=`Cup ${cup+1} of 7`;since=performance.now()}
      $$('button',view).forEach(b=>b.onclick=()=>{
        const [k]=WANT[step]
        if(b.dataset.k!==k){if(cup===6&&k==='sugar'&&b.dataset.k==='salt')S.salt=true;if(!calm)b.animate([{translate:'0'},{translate:'-6%'},{translate:'6%'},{translate:'0'}],240);return}
        if(k==='sugar')S.taps.push(performance.now()-since)
        if(!calm)b.animate([{scale:1},{scale:1.12},{scale:1}],180)
        if(++step===3){step=0;cup++;if(cup===7)return next();if(cup===6){view.classList.add('moved6');say.textContent='A cousin has tidied the shelf.'}}
        call()
      })
      call()
    },
    ()=>{
      const usual=S.taps.slice(1,6).reduce((a,b)=>a+b,0)/5,slower=S.taps[6]-usual
      wide(head(S.salt?'Your hand went to the old spot':'You caught the swap')+`<div class="view tea6 moved6 still6">${pic('teacorner','full','The shelf, with the salt now where the sugar used to be')}${teaThings()}<svg viewBox="0 0 100 100" aria-hidden="true">${[...Array(6)].map((_,i)=>`<circle cx="${7+i%3*7}" cy="${8+(i>2?7:0)}" r="2.6"/>`).join('')}<path d="M27 12C44 2 58 3 74 12M67 6L75 13L65 16"/><circle class="last6" cx="86" cy="13" r="3.4"/></svg></div><p class="lede">${S.salt?'You tapped the salt. Six cups were enough for the place to start leading. A real habit has hundreds of cups behind it.':slower>=100?`That tap took ${seconds(slower)} longer than your usual. Slowing down to look is what a changed kitchen makes people do.`:'You didn’t even slow down! With hundreds of cups behind you, the old spot would pull much harder.'}</p>`+dock('Why does that happen?'))
    },
    ()=>{
      wide(head(esc(L.idea))+`<div class="view tea6 path6">${pic('teacorner','full','A kitchen counter with a kettle, a cup and a tin of sugar')}<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M20 62Q36 50 52 66Q62 30 18 32"/></svg>${pic('in/kettlebig','kettle6')}<span class="sugar6">${pic('in/sugartin')}<b>Sugar</b></span><span class="cup6">${pic('in/teacup')}</span></div><button type="button" class="switch wide6">Move the kettle</button><p class="lede" aria-live="polite"></p>${how()}`+dock('Use the idea'))
      const v=$('.path6',main),b=$('.wide6',main),set=on=>{v.classList.toggle('broken6',on);b.setAttribute('aria-pressed',on);b.textContent=on?'Put it back':'Move the kettle';$('p[aria-live]',main).innerHTML=on?'The kettle isn’t where it was, so <b>nothing starts the rest</b>. You have to think again.':'The kettle leads to the cup, and the cup to the sugar. <b>No deciding needed.</b>'}
      b.onclick=()=>set(!v.classList.contains('broken6'));set(false)
    },
    ...L.play.slice(1).map(q=>question(q)),
  ],

  // ---- 2. How Long Does It Take? ----
  'mind6.2':()=>[
    ()=>{
      main.innerHTML=head('One day got missed','Yesterday nobody watered the tulsi. How strong is the habit today?')+`<div class="cal6"><p>${pic('in/tulsiwell')}<b>Water the tulsi</b></p><div role="img" aria-label="40 days ticked, then one day missed">${[...Array(42)].map((_,i)=>i<40?`<i>${icon('Check',18)}</i>`:i===40?`<i class="miss6">${icon('X',18)}</i>`:'<i class="now6">?</i>').join('')}</div></div><div class="lines">${strand('Before the missed day',80,'cool').replace('80 in 100','Strong')}</div>`+gauge({label:'How strong the habit is today, out of 100',shown:'Drag to guess',ends:['Gone','Full strength']})+dock('That’s my guess',true)
      ask('after',v=>v+' in 100')
    },
    ()=>wide(head(S.after<72?'It’s stronger than you think':S.after>88?'It didn’t grow, but it held':'Hardly anything is lost')+`<div class="lines">${strand('Your guess for today',S.after,'warm')}${strand('Before the missed day',80,'cool')}</div><div class="curve6">${chart(grow(70,.045,[41]),41)}</div><p class="lede">${S.after<72?'It’s easy to feel that way after a slip. But in a London study, one missed day made no real difference.':'One gap barely shows. It’s many gaps that hold a habit back.'}</p><p class="lede fine5">The bars and the line are an example, not a measurement. The ring marks the missed day.</p>`+dock('How does a habit grow?')),
    ()=>{
      wide(head(esc(L.idea))+'<div class="curve6"></div>'+gauge({label:'How hard the habit is',value:0,ends:['A sip of water','50 sit-ups'],small:true})+`<button type="button" class="switch wide6">Miss day 20</button><p class="lede" aria-live="polite"></p>${how()}`+dock('Use the idea'))
      const r=$('input',main),b=$('.wide6',main);let miss=false
      const set=()=>{const n=r.value/100;$('.curve6',main).innerHTML=chart(grow(120,.075-.058*n,miss?[20]:[]),miss?20:0);b.setAttribute('aria-pressed',miss);const p=$('p[aria-live]',main),said=miss?'One blank day, and <b>the line barely moves</b>. Carry on the next day.':n<.4?'The early days add the most. A small action may <b>level off sooner</b>.':'A hard action can <b>keep climbing for months</b>. That’s slow, not failing.';if(p.innerHTML!==said)p.innerHTML=said}
      r.addEventListener('input',set);b.onclick=()=>{miss=!miss;set()};set()
    },
    ...L.play.slice(1).map(q=>question(q)),
  ],

  // ---- 3. If This, Then That ----
  'mind6.3':()=>[
    page(head('One small favour','“Before you finish, please tap the tulsi pot to water it.”')+`<div class="view">${pic('sinkside','full','A sink with an open drawer below it and a window above')}${pot()}</div>`,'Got it'),
    round(['spoon','fork','spoon','spoon','fork','spoon','fork','spoon'],'Put these away','','pot',()=>{S.shown=true}),
    ()=>wide(head(S.pot?'You remembered the pot':'The pot slipped by')+`<div class="view">${pic('sinkside','full','The sink and the window sill')}${pot(S.pot,S.pot?'wet6':'')}</div><p class="lede">${S.pot?'Perhaps you gave yourself a moment for it, such as “after the last spoon”. That’s the whole idea.':`It was in view ${S.seen>2?`for ${S.seen} seconds`:'the whole time'}. You knew the job, but no moment was in charge of reminding you.`}</p>`+dock(S.pot?'Why does that work?':'Try it with a plan')),
    ()=>S.pot?next():round(['fork','spoon','fork','spoon'],'Now with a plan','“If I put away the last spoon, then I tap the pot.”','again')(),
    ()=>{
      wide(head(esc(L.idea))+`<div class="view track6">${pic('traintable','full','A wooden toy railway with a gap in the track')}${pic('in/trackbit','full bit6')}${pic('in/toytrain','full train6')}<div class="chips6"><b></b><b>then I water the tulsi</b></div></div><div class="both four6">${MOMENTS.map(([t],i)=>`<button type="button" class="switch" data-n="${i}">${t}</button>`).join('')}</div><p class="lede" aria-live="polite">${S.pot===false&&S.again?'The plan worked: the last spoon did the reminding. ':''}<b>Pick a moment</b> to finish the track.</p>${how()}`+dock('Use the idea'))
      const v=$('.track6',main),chip=$('.chips6 b',main),b=$$('.four6 .switch',main);chip.textContent='If …'
      b.forEach((x,i)=>x.onclick=()=>{const [t,clear]=MOMENTS[i];b.forEach(y=>y.setAttribute('aria-pressed',y===x));chip.textContent=`If ${t},`;v.classList.remove('runs6','stops6');void v.offsetWidth;v.classList.add(clear?'runs6':'stops6');$('p[aria-live]',main).innerHTML=clear?'You can’t miss that moment, so <b>it does the reminding</b>.':'When exactly is that? <b>The plan has a gap</b>, and the train stops.'})
    },
    ...L.play.slice(1).map(q=>question(q)),
  ],

  // ---- 4. Move the Biscuits ----
  'mind6.4':()=>[
    ()=>{
      main.innerHTML=head('Take three biscuits','Use either tin, or both.')+`<div class="view tins6">${pic('biscuits','full','A biscuit tin on the counter and a closed cupboard on the wall')}${pic('in/cuplid','full lid6')}${pic('in/cupbox','full box6')}<div class="signs"><b style="left:11.400%;top:57%;width:22%;height:9%">Same biscuits</b><b class="farname6" style="left:64%;top:36%;width:18.500%;height:7.500%">Same biscuits</b></div>${pic('in/cupdoor','full door6')}<button type="button" class="near6" aria-label="Tin on the counter"></button><button type="button" class="far6" aria-label="Cupboard door"></button></div><div class="plate6" role="img" aria-label="Biscuits taken">${'<span></span>'.repeat(3)}</div><p class="lede" aria-live="polite">&nbsp;</p>`
      const v=$('.tins6',main),far=$('.far6',main),say=$('p[aria-live]',main);let open=0,busy=false;S.near=S.far=0
      const take=k=>{S[k]++;const n=S.near+S.far;$$('.plate6 span',main)[n-1].innerHTML=pic('in/biscuitone');say.textContent=n===1?'One biscuit.':n===2?'Two biscuits.':'Three biscuits. Tea time!';if(n===3){busy=true;later(()=>v.isConnected&&next(),900)}}
      $('.near6',main).onclick=()=>busy||take('near')
      far.onclick=()=>{
        if(busy)return
        open++;v.dataset.open=open;far.setAttribute('aria-label',['Cupboard door','Box in front of the tin','Lid of the tin'][open%3])
        if(open<3){say.textContent=open===1?'There’s a box in the way.':'Now the lid.';return}
        take('far');if(S.near+S.far<3){busy=true;later(()=>{open=0;v.dataset.open=0;busy=false},600)}
      }
    },
    ()=>wide(head(S.far?'You took the long way':'You went for the nearer tin')+`<div class="lines">${[['Tin on the counter',S.near,'1 tap'],['Tin in the cupboard',S.far,'3 taps']].map(([t,n,c],i)=>`<div class="strand taken6"><p><b>${t}</b><span>${c} each</span></p><div class="plate6" role="img" aria-label="${n} biscuit${n===1?'':'s'}">${(pic('in/biscuitone')).repeat(n)||'<em>None taken</em>'}</div></div>`).join('')}</div><p class="lede">${S.far?`You opened the cupboard ${S.far===1?'once':S.far===2?'twice':'three times'}, maybe out of curiosity. On a sleepy morning, two extra steps often decide it.`:'The biscuits were the same, so what decided it was two extra taps.'}</p>`+dock('Swap the two tins')),
    ()=>{
      main.innerHTML=head('The tins have swapped places','Which would you use for the next biscuit?')+`<div class="view">${pic('biscuits','full','The same kitchen, with the two tins swapped')}<div class="signs"><b style="left:11.400%;top:57%;width:22%;height:9%">From the cupboard</b><b style="left:64%;top:36%;width:18.500%;height:7.500%">From the counter</b></div></div><div class="quote pairup"><button type="button" class="option" data-k="near">The one on the counter now</button><button type="button" class="option" data-k="far">The one in the cupboard now</button></div>`
      $$('.option',main).forEach(b=>b.onclick=()=>{S.now=b.dataset.k;next()})
    },
    ()=>{
      wide(head(esc(L.idea))+`<div class="view near5b">${pic('steps6','full','A kitchen floor from above, with rings around a stool')}${[['tintop','Biscuits'],['booktop','Book'],['jugtop','Water']].map(([f,n],i)=>`<button type="button" class="ring6" data-n="${i}" aria-label="${n}"><img src="/art/mind/in/${f}.webp" alt=""></button>`).join('')}</div><div class="feet6"></div><p class="lede" aria-live="polite"></p>${how()}`+dock('Use the idea'))
      const at=[0,2,1],STEPS=[1,4,9],FAR=[21.500,31,38.500],ANG=[-2.45,-.7,1.57],NAMES=['Biscuits','Book','Water'],b=$$('.ring6',main);let touched=false
      const set=()=>{
        b.forEach((x,i)=>{x.style.left=50+Math.cos(ANG[i])*FAR[at[i]]+'%';x.style.top=50+Math.sin(ANG[i])*FAR[at[i]]+'%'})
        $('.feet6',main).innerHTML=NAMES.map((n,i)=>`<span><b>${STEPS[at[i]]}<small> step${at[i]?'s':''}</small></b>${n}</span>`).join('')
        const low=Math.min(...at),first=NAMES.filter((_,i)=>at[i]===low)
        $('p[aria-live]',main).innerHTML=(touched?'':`${S.now==='near'&&!S.far?'You chose the nearer tin, whichever it was. ':''}<b>Tap a thing</b> to move it. `)+(first.length>1?'Now more than one is just as easy to reach.':`${first[0]==='Biscuits'?'Biscuits are':first[0]+' is'} the easiest thing to reach.`)
      }
      b.forEach((x,i)=>x.onclick=()=>{touched=true;at[i]=(at[i]+1)%3;set()});set()
    },
    ...L.play.slice(1).map(q=>question(q)),
  ],

  // ---- 5. Future You ----
  'mind6.5':()=>[
    ()=>{main.innerHTML=head('Pick a film for tonight')+shelf();choose('tonight')},
    ()=>{main.innerHTML=head('Now one for ten days’ time','You’ll have a free evening then too.')+shelf(S.tonight);choose('later')},
    ()=>{
      const split=!heavy(S.tonight)&&heavy(S.later)
      wide(head(split?'Light tonight, serious later':'Here are your two evenings')+`<div class="pair6">${[['Tonight',S.tonight],['In ten days',S.later]].map(([t,i])=>`<figure><figcaption>${t}</figcaption>${pic(FILMS[i][1],'',FILMS[i][0])}</figure>`).join('')}</div><h2 class="sub5">Serious films picked in a US study</h2><div class="lines">${strand('For the same day',44,'warm')}${strand('For later days',67,'cool')}</div><p class="lede">${split?'Many people in the study did the same. When the day comes, “later” turns into “tonight”.':'Many people choose light for tonight and serious for later. You didn’t, and plenty don’t. Try it with chores: which would you do tonight, and which next week?'}</p><p class="lede fine5">It was a small study, with 41 people.</p>`+dock('Why does that happen?'))
    },
    ()=>{
      wide(head(esc(L.idea))+`<div class="view bridge6">${pic('bridge','full','A rope bridge with missing planks, from one cliff to another')}${pic('in/planka','full plank6')}${pic('in/plankb','full plank6')}${pic('in/plankc','full plank6')}${pic('in/dashaway','crosser6','Dash')}<div class="signs"><b style="left:0;top:72%;width:24%;height:14%">Sunday night</b><b style="left:77%;top:72%;width:23%;height:14%">Monday 5:30</b></div></div><div class="helps6">${HELP.map(t=>`<button type="button" class="switch" aria-pressed="false">${t}</button>`).join('')}</div><p class="lede" aria-live="polite"></p>${how()}`+dock('Use the idea'))
      const v=$('.bridge6',main),b=$$('.helps6 .switch',main),set=()=>{const n=b.filter(x=>x.getAttribute('aria-pressed')==='true').length;v.dataset.n=n;$$('.plank6',main).forEach((p,i)=>p.classList.toggle('laid6',i<n));$('p[aria-live]',main).innerHTML=['On Monday the bridge is bare. <b>Set something up</b> on Sunday.','One plank down. Backing out just got a little harder.','Nearly there. Monday’s Dash has less to decide.','<b>Dash made it across</b>, because Sunday’s Dash did the work.'][n]}
      b.forEach(x=>x.onclick=()=>{x.setAttribute('aria-pressed',x.getAttribute('aria-pressed')!=='true');set()});set()
    },
    ...L.play.slice(1).map(q=>question(q)),
  ],

  // ---- 6. Fix One Morning ----
  'mind6.6':()=>[
    ()=>{
      main.innerHTML=head('It’s 8:15. What would you change?','Tap the one thing you’d fix first.')+`<div class="view room6">${pic('meher','full','Meher’s kitchen, with a table, a fridge and a front door')}<div class="signs"><b class="poster6">TRY HARDER</b></div>${SPOTS.map(([n,w,,,x,y,s],i)=>`<button type="button" class="spot6" data-n="${i}" aria-label="${n}, ${w}" style="left:${x}%;top:${y}%;width:${s}%"></button>`).join('')}</div>`
      $$('.spot6',main).forEach((b,i)=>b.onclick=()=>{S.spot=i;next()})
    },
    ()=>wide(head(S.spot===4?'The poster can’t help':'Good place to start')+`<p class="lede">${S.spot===4?'It’s the loudest thing in the room, but it doesn’t say what to do or when.':'That can really be moved, or tied to a moment. The poster only asks Meher to be a different person.'}</p><ul class="rows clueList weighed">${SPOTS.map(([n,w,idea,fix],i)=>`<li><span>${n}${i<4?`, ${w}`:`, “${w}”`}</span><strong class="${i<4?'away':''}">${idea}</strong><em>${fix}${i===S.spot?' <b>Your pick.</b>':''}</em></li>`).join('')}</ul>`+dock('Mend the whole morning')),
    ()=>{
      wide(head(esc(L.idea))+`<ol class="strip6">${BREAKS.map(([t])=>`<li><i>${icon('X',20)}</i>${t}</li>`).join('')}<li class="bus6"><i>${icon('Minus',20)}</i>8:20</li></ol><div class="broke6"><p aria-live="polite"></p></div><div class="both four6">${Object.entries(TOOLS).map(([k,t])=>`<button type="button" class="switch" data-k="${k}">${t}</button>`).join('')}</div>${how()}`+dock('Use the idea'))
      const li=$$('.strip6 li',main),p=$('.broke6 p',main),b=$$('.four6 .switch',main);let i=0
      const show=(before='')=>{li.forEach((x,j)=>x.classList.toggle('here6',j===i));p.innerHTML=before+(i<4?`<b>${BREAKS[i][0]}</b> ${BREAKS[i][1]} Which tool fits best?`:'<b>8:20</b> Meher is on the bus, and is still the same Meher.')}
      const mend=x=>{x.classList.add('mended6');$('i',x).innerHTML=icon('Check',20)}
      b.forEach(x=>x.onclick=()=>{
        if(i>3)return
        if(x.dataset.k!==BREAKS[i][2]){b.forEach(y=>y.classList.toggle('no6',y===x));p.innerHTML=`<b>${BREAKS[i][0]}</b> ${BREAKS[i][1]} That could help a little, but there’s a <b>closer fit</b>.`;return}
        b.forEach(y=>y.classList.remove('no6'));mend(li[i]);const fixed=BREAKS[i][3];i++;x.disabled=true;if(i===4)mend(li[4]);show(`<span>${fixed}</span>`)
      });show()
    },
    ...L.play.map(q=>question(q)),
  ],
}
