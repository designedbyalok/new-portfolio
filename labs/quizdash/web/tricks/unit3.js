// The openings of unit 3, Numbers That Pull, at the market. Each plays its trick before explaining it. None of it is scored.
import {$,$$,main,S,L,next,save,question,esc,head,dock,go,page} from './core.js'
import {how} from './unit1.js'
const pic=(n,cls='',style='',alt='')=>`<img src="/art/mind/${n}.webp" alt="${alt}" class="${cls}" style="${style}">`
const rs=n=>'₹'+Math.round(n).toLocaleString('en-IN')
const box=([x,y,w,h])=>`left:${x}%;top:${y}%;width:${w}%;height:${h}%`
/** The app's slider. Without a `value` it waits for the player to move it. */
const gauge=({label,min=0,max=100,step=1,value,shown='',ends,small})=>`<div class="gauge estimate${small?' small':''}">${small?'':`<output class="${value===undefined?'unset':''}">${shown}</output>`}<div class="slider glass"><input type="range" min="${min}" max="${max}" step="${step}" value="${value??(min+max)/2}" aria-label="${label}"></div>${ends?`<div class="ends"><span>${ends[0]}</span><span>${ends[1]}</span></div>`:''}</div>`
/** Asks for a number on a slider, and keeps it as S[key]. */
const ask=(key,show)=>{
  const r=$('input',main),out=$('output',main)
  r.oninput=()=>{out.classList.remove('unset');out.textContent=show(+r.value);go().disabled=false}
  go().onclick=()=>{S[key]=+r.value;next()}
}

// ---- 1. one jar, two cards ----
const JAR=240
const jar=second=>`<div class="view jarview${second?' second':''}">${pic('in/jar','jarpic','','A big glass jar full of marbles')}</div>`
const card=(n,key,second)=>()=>{
  main.innerHTML=head(`More or fewer than ${n}?`,second?'This one stands in the evening sun. How many marbles does it hold?':'How many marbles are in the jar? A hunch will do.')+jar(second)+`<div class="quote pairup"><button type="button" class="option">More</button><button type="button" class="option">Fewer</button></div>`
  $$('.option',main).forEach((b,i)=>b.onclick=()=>{S[key]=!i;next()})
}
const guess=(key,second)=>()=>{
  main.innerHTML=head('What’s your own guess?','There’s no need to count.')+jar(second)+gauge({label:'How many marbles',max:1000,step:10,shown:'Drag to guess',ends:['None','1,000']})+dock('That’s my guess',true)
  ask(key,v=>v.toLocaleString('en-IN')+' marbles')
}

// ---- 2. the same kitchen, two signs ----
const SIGNS={a:['snacka','80 of 100 plates sent out hot'],b:['snackb','Pressed while you wait'],c:['snackc','Chutneys made this morning'],d:['snackd','20 of 100 plates sent out cold']}
const stallOf=(k,text=SIGNS[k][1])=>`<div class="view">${pic(SIGNS[k][0],'full','','A snack stall')}<div class="signs"><b class="board">${text}</b></div></div>`
const rate=(k,i)=>()=>{
  main.innerHTML=head('Would you eat here?','',`Stall ${i} of 4`)+stallOf(k)+gauge({label:'How much you’d like to eat here',shown:'Drag to rate it',ends:['No, thanks','Yes, please']})+dock('Next',true)
  ask('rate_'+k,v=>v+' out of 100')
}

// ---- 3. finding and losing ----
const LUCK={find5:['You find ₹5 on the path','find','coin'],lose5:['₹5 falls through a hole in your pocket','lose','coin'],find500:['You find ₹500 on the path','find','note'],lose500:['₹500 falls through a hole in your pocket','lose','note']}
const luck=(k,i)=>()=>{
  const [title,way,money]=LUCK[k]
  main.innerHTML=head(title,'How strong would the feeling be, good or bad?',`${i} of 4`)+`<div class="view plainbg luck ${way==='find'?'luckUp':'luckDown'}">${pic(way==='find'?'palm':'pocket','holder')}${pic(money,'money '+money)}</div>`+gauge({label:'How strong the feeling would be',shown:'Drag to rate it',ends:['Barely there','Very strong']})+dock('Next',true)
  ask(k,v=>v+' out of 100')
}

// ---- 4. two tickets ----
const TIX={magic:['Magic show',900,'ticketmagic'],music:['Music night',300,'ticketmusic']}
const ticket=k=>`${pic(TIX[k][2])}<span class="${k}"><b>${TIX[k][0]}</b>${rs(TIX[k][1])}, 7 pm</span>`

// ---- 5. the thali ----
const DISH={rice:['Rice',[33,42,35,30]],roti:['Roti',[32,41,36,31]],currya:['Paneer curry',[37,12.5,26,26]],curryb:['Chickpea curry',[37,12.5,26,26]],pickle:['Extra pickle',[64,29.5,21,21]],spoon:['Wooden spoon',[81.5,22,15,66]]}
const thali=(list,rings='')=>`<div class="view plainbg">${['thali',...list].map(n=>pic('in/'+n,'full')).join('')}${rings}</div>`

// ---- 6. the carpet shop ----
const CLUES=[
  ['tag','The ₹30,000 tag',[20,22.500,25,14],'The first number they met. After it, ₹14,000 sounded cheap.'],
  ['wool','The “90% wool” label',[46,43,24,11],'True, and told from its bright side. It’s also 10% plastic thread.'],
  ['home','The “Try it at home” note',[73,33.5,25,14],'Two nights on their floor made it feel like theirs, and giving it back felt like a loss.'],
  ['deposit','The deposit receipt',[4,71,29,26],'That money was gone whatever they chose, but leaving felt like wasting it.'],
  ['form','The box already ticked',[36.5,77.5,38.5,15],'Nobody asked about the polish. Doing nothing counted as yes.'],
]
const DULL=[['window','The window',[1,14,21,50]],['rugs','The folded rugs',[23,51,20,15]],['lamp','The brass lamp',[80,63,17,27]]]
const shop=(extra='')=>`<div class="view clues">${pic('carpetshop','full','','A carpet shop with a price tag, a carpet with a label, rolled carpets with a note, a receipt and an order form')}<div class="signs"><b style="left:26%;top:24.5%;width:15.500%;height:10%;font-size:3.300cqw">₹30,000</b><b style="left:47%;top:44.500%;width:21.700%;height:8.200%">90% wool</b><b style="left:74.500%;top:35%;width:22.200%;height:11.200%">Try it at home</b><b style="left:5%;top:73%;width:26.500%;height:22%">Deposit paid<br>₹1,000<br>No refund</b><b class="l" style="left:47%;top:78.500%;width:27%;height:13%">Yearly polish<br>₹600</b></div>${extra}</div>`
/** What each pull adds to the bill in the lesson's own made-up example: ₹5,000 for the plain carpet, ₹14,600 in the end. */
const BILL=[['The ₹30,000 tag',4000],['“90% wool”',1500],['Two nights at home',2000],['The deposit',1500],['The ticked box',600]],PLAIN=5000

export const UNIT3={
  // ---- 1. The First Number You Hear ----
  'mind3.1':()=>[
    card(50,'more50'),guess('low'),
    page(head('Another stall, another jar','Down the lane, someone else is running the same game.')+`<div class="view">${pic('market','full','','A fruit stall in a street market, with scales, price slates and rolled carpets')}</div>`,'Look at the jar'),
    card(900,'more900',true),guess('high',true),
    ()=>{
      const gap=S.high-S.low,row=(n,v)=>`<div class="pull"><p><b>The card said ${n}</b><span>You said ${v}</span></p><div class="pegline"><i style="left:${JAR/10}%"></i><u class="peg" style="left:${n/10}%"></u><u class="yours" style="left:${v/10}%"></u></div></div>`
      main.className='battleMiddle wide'
      main.innerHTML=head(gap>=50?'Same jar, two guesses':gap<=-50?'The 900 didn’t pull you up':'Your guesses stayed close')+`<div class="view turnJar">${pic('in/jar','jarpic','','The jar of marbles')}</div><div class="lines">${row(50,S.low)}${row(900,S.high)}</div><div class="key pins"><span class="p1">The card</span><span class="p2">You</span><span class="p3">Really ${JAR}</span></div><p class="lede">${gap>=50?'It was one jar, turned round. Your second guess leaned towards 900. The card was only a question, but it gave your mind a place to start.':gap<=-50?'It was one jar, turned round. Many people guess higher after 900. You went the other way this time.':'It was one jar, turned round. Perhaps you’d settled on a number of your own. That’s a good way to hold off someone else’s.'}</p>`+dock('Why does that happen?');go().onclick=next
    },
    ()=>{
      main.className='battleMiddle wide'
      main.innerHTML=head(esc(L.idea))+`<div class="lines"><div class="pull tug"><p><b>First price you hear</b><span class="one"></span></p><div class="pegline"><s></s><u class="peg"></u><u class="yours"></u></div><p><b>What you’d offer</b><span class="two"></span></p></div></div>`+gauge({label:'The first price you hear',min:200,max:3000,step:100,value:2400,ends:['₹200','₹3,000'],small:true})+`<p class="lede">Drag the first price. Your offer <b>starts there</b>, moves away, and usually stops too soon. The numbers are only an example.</p>${how()}`+dock('Use the idea')
      const r=$('input',main),set=()=>{const v=+r.value,o=Math.round((1000+(v-1000)*.55)/50)*50,x=n=>n/32;$('.one',main).textContent=rs(v);$('.two',main).textContent=rs(o);$('.peg',main).style.left=x(v)+'%';$('.yours',main).style.left=x(o)+'%';const s=$('s',main);s.style.left=Math.min(x(v),x(o))+'%';s.style.width=Math.abs(x(v)-x(o))+'%'}
      r.addEventListener('input',set);set();go().onclick=next
    },
    ...L.play.slice(1).map(q=>question(q)),
  ],

  // ---- 2. Same Facts, Different Words ----
  'mind3.2':()=>[
    rate('a',1),rate('b',2),rate('c',3),rate('d',4),
    ()=>{
      const gap=S.rate_a-S.rate_d,bar=(t,v,c)=>`<div class="strand"><p><b>${t}</b><span>${v} out of 100</span></p><div><i class="${c}" style="width:${Math.max(v,3)}%"></i></div></div>`
      main.className='battleMiddle wide'
      main.innerHTML=head(gap>=8?'Two signs, one kitchen':gap<=-8?'You liked the honest sign':'You saw through the signs')+`<div class="hundred" role="img" aria-label="100 plates: 80 hot and 20 cold">${[...Array(100)].map((_,i)=>`<i class="${i<80?'hot':'cold'}" style="--n:${i%10+Math.floor(i/10)}"></i>`).join('')}</div><div class="key plates"><span class="p1">80 hot</span><span class="p2">20 cold</span></div><div class="lines">${bar('“80 sent out hot”',S.rate_a,'warm')}${bar('“20 sent out cold”',S.rate_d,'cool')}</div><p class="lede">${gap>=8?'The first and last stalls served the same 100 plates. One sign pointed your eyes at the hot ones, the other at the cold ones.':gap<=-8?'The first and last stalls served the same 100 plates. Most people lean the other way, towards the sign that counts the hot ones.':'The first and last stalls served the same 100 plates, and you rated them about the same. You may have turned the sign round in your head.'}</p>`+dock('Why does that happen?');go().onclick=next
    },
    ()=>{
      main.innerHTML=head(esc(L.idea))+`<div class="view plainbg frameit" data-at="ripe">${pic('mangotray','','','A tray of ten mangoes, eight ripe and two green')}<i class="slider2"></i><div class="signs"><b class="paper" aria-live="polite"></b></div></div><div class="both"><button type="button" class="switch" data-k="ripe">Point at the ripe ones</button><button type="button" class="switch" data-k="green">Point at the green ones</button></div><p class="lede">The tray never changes. Pointing at one side of a fact is called <b>framing</b>, and each side brings different things to mind.</p>${how()}`+dock('Use the idea')
      const v=$('.frameit',main),b=$$('.switch',main),set=k=>{v.dataset.at=k;$('.paper',main).textContent=k==='ripe'?'8 in 10 are ripe':'2 in 10 aren’t ripe';b.forEach(x=>x.setAttribute('aria-pressed',x.dataset.k===k))}
      b.forEach(x=>x.onclick=()=>set(x.dataset.k));set('ripe');go().onclick=next
    },
    ...L.play.slice(1).map(q=>question(q)),
  ],

  // ---- 3. When Losing Hurts More ----
  'mind3.3':()=>[
    luck('find5',1),luck('lose5',2),luck('find500',3),luck('lose500',4),
    ()=>{
      const gap=S.lose500-S.find500,pair=n=>`<figure><div>${['find','lose'].map(w=>`<i class="${w==='find'?'luckUp':'luckDown'}" style="--v:${S[w+n]/100}"><b>${S[w+n]}</b></i>`).join('')}</div><figcaption>₹${n}</figcaption></figure>`
      main.className='battleMiddle wide'
      main.innerHTML=head(gap>=5?'Losing ₹500 weighed more':gap<=-5?'Finding ₹500 weighed more':'You kept it level')+`<div class="twoBars">${pair(5)}${pair(500)}</div><div class="key luckkey"><span class="p1">Finding it</span><span class="p2">Losing it</span></div><p class="lede">${gap>=5?'It’s the same amount, but your bar for losing it stands taller.':gap<=-5?'Good news won for you. Many people answer the other way round at this size.':'Your two ₹500 bars are about level, and plenty of people answer that way.'} It’s a tendency that grows with the amount, not a rule.</p>`+dock('Why does that happen?');go().onclick=next
    },
    ()=>{
      const AMOUNTS=[5,50,500,5000]
      main.innerHTML=head(esc(L.idea))+`<div class="view plainbg weigh">${pic('scalepost','post')}${pic('beam','beam')}<div class="hang a">${pic('pan')}<b></b></div><div class="hang b">${pic('pan')}<b></b></div></div>`+gauge({label:'The amount',max:3,value:0,ends:['₹5','₹5,000'],small:true})+`<p class="lede">Drag to raise the amount. At ₹5, finding and losing sit <b>about level</b>. The more it matters to you, the more losing tends to weigh.</p>${how()}`+dock('Use the idea')
      const r=$('input',main),set=()=>{
        const i=+r.value,t=[0,2,8,14][i]*Math.PI/180,half=31
        $('.beam',main).style.rotate=t+'rad'
        $$('.hang',main).forEach((h,k)=>{const s=k?1:-1;h.style.left=50+s*half*Math.cos(t)+'%';h.style.top=17+s*half*Math.sin(t)+'%';$('b',h).textContent=(k?'Lose ':'Find ')+rs(AMOUNTS[i])})
        r.setAttribute('aria-valuetext',rs(AMOUNTS[i]))
      }
      r.addEventListener('input',set);set();go().onclick=next
    },
    ...L.play.slice(1).map(q=>question(q)),
  ],

  // ---- 4. Already Paid For ----
  'mind3.4':()=>[
    ()=>{
      main.innerHTML=head('Both are tonight at seven. Which one?','You’ve paid for both. Neither can be refunded or sold, and you’d enjoy the music more.')+`<div class="tickets">${Object.keys(TIX).map(k=>`<button type="button" class="tix" data-k="${k}">${ticket(k)}</button>`).join('')}</div>`
      $$('.tix',main).forEach(b=>b.onclick=()=>{S.evening=b.dataset.k;next()})
    },
    ()=>{
      const pulled=S.evening==='magic'
      main.className='battleMiddle wide'
      main.innerHTML=head(pulled?'The ₹900 ticket pulled you':'You picked the better evening')+`<div class="roads">${Object.keys(TIX).map(k=>`<div class="road ${k===S.evening?'mine':''}"><div class="tix">${ticket(k)}</div><dl><div><dt>Already spent</dt><dd>₹1,200</dd></div><div><dt>Your evening</dt><dd>${k==='music'?'The one you’d enjoy more':'The one you’d enjoy less'}</dd></div></dl></div>`).join('')}</div><p class="lede">${pulled?'The full ₹1,200 is gone on both roads. The only thing left to choose was the evening.':'You didn’t follow the ticket that cost more. The full ₹1,200 was gone either way.'}</p>`+dock('Why is that so hard?');go().onclick=next
    },
    ()=>{
      main.className='battleMiddle wide'
      main.innerHTML=head(esc(L.idea))+`<div class="path"><section class="past"><h2>Behind you</h2><div class="coins" aria-hidden="true">${pic('coin').repeat(4)}</div><p>₹1,200 spent</p></section><i class="here2">You are here</i><section class="coming" aria-live="polite"><h2>Ahead of you</h2><div class="tix"></div><p></p></section></div><div class="both"><button type="button" class="switch" data-k="magic">Magic show</button><button type="button" class="switch" data-k="music">Music night</button></div><p class="lede">Swap the evening. What’s behind you <b>never changes</b>, so it can’t help you choose. This is called a sunk cost.</p>${how()}`+dock('Use the idea')
      const b=$$('.switch',main),set=k=>{$('.coming .tix',main).innerHTML=ticket(k);$('.coming p',main).textContent=k==='music'?'You’d enjoy it more':'You’d enjoy it less';b.forEach(x=>x.setAttribute('aria-pressed',x.dataset.k===k))}
      b.forEach(x=>x.onclick=()=>set(x.dataset.k));set('magic');go().onclick=next
    },
    ...L.play.slice(1).map(q=>question(q)),
  ],

  // ---- 5. The Easy Choice Already Made ----
  'mind3.5':()=>[
    ()=>{
      const o=S.order??={pickle:true,spoon:true}
      const pick=(key,list)=>`<div class="group${o[key]?' set':''}" data-g="${key}">${list.map(n=>`<button type="button" class="option" aria-pressed="${o[key]===n}" data-n="${n}">${DISH[n][0]}</button>`).join('')}</div>`
      main.className='battleMiddle wide'
      main.innerHTML=head('Fill in your order slip')+`<div class="slip"><h2>One thali</h2>${pick('grain',['rice','roti'])}${pick('curry',['currya','curryb'])}<div class="ticks">${['pickle','spoon'].map((n,i)=>`<label><input type="checkbox" data-n="${n}"${o[n]?' checked':''}><span>${DISH[n][0]}</span><em>${i?'₹15':'₹10'}</em></label>`).join('')}</div></div>`+dock('Hand it over',!(o.grain&&o.curry))
      $$('.group',main).forEach(g=>$$('.option',g).forEach(b=>b.onclick=()=>{o[g.dataset.g]=b.dataset.n;g.classList.add('set');$$('.option',g).forEach(x=>x.setAttribute('aria-pressed',x===b));go().disabled=!(o.grain&&o.curry);save()}))
      $$('input',main).forEach(c=>c.onchange=()=>{o[c.dataset.n]=c.checked;save()})
      go().onclick=next
    },
    ()=>{
      const o=S.order,extras=['pickle','spoon'].filter(n=>o[n]),said=S.said??={}
      const show=()=>{
        const left=extras.filter(n=>said[n]===undefined),now=left[0],just=extras.filter(n=>said[n]===false),rings=[o.grain,o.curry].map((n,i)=>`<i class="ring" style="${box(DISH[n][1])};--n:${i}"></i>`).join('')+extras.map((n,i)=>`<i class="ring not" style="${box(DISH[n][1])};--n:${i+2}"></i>`).join('')
        const low=n=>DISH[n][0].toLowerCase()
        main.innerHTML=head(now?'Your thali is here':just.length?'The slip chose for you':'You made every choice',now?`The ${low(now)} was ticked before you got the slip. Did you want it?`:'')+thali([o.grain,o.curry,...extras],rings)+`<div class="key"><span>You chose</span>${extras.length?'<span class="add">Already ticked</span>':''}</div>`+(now?`<div class="quote pairup"><button type="button" class="option">I wanted that</button><button type="button" class="option">I just left it</button></div>`:`<p class="lede">${just.length?`You didn’t really want the ${just.map(low).join(' or the ')}. The box was ticked, and doing nothing counted as yes.`:extras.length?'You wanted what was ticked, so the slip only saved you a tap. It’s still worth a look each time.':'Two boxes were ticked before you got the slip, and you unticked both. Many people leave them.'}</p>`+dock('Why does that happen?'))
        if(now)$$('.option',main).forEach((b,i)=>b.onclick=()=>{said[now]=!i;save();show()});else go().onclick=next
      };show()
    },
    ()=>{
      main.className='battleMiddle wide'
      main.innerHTML=head(esc(L.idea))+`<div class="buyers">${['Has pickle','No pickle'].map(t=>`<section><h2>${t}</h2><b></b><div></div></section>`).join('')}</div><div class="both"><button type="button" class="switch" data-n="14">Ticked for you</button><button type="button" class="switch" data-n="5">Left empty</button></div><p class="lede">Twenty made-up customers. What happens if you do nothing is called the <b>default</b>. Leaving it is easy, and it can look like advice.</p>${how()}`+dock('Use the idea')
      const b=$$('.switch',main),set=n=>{$$('.buyers section',main).forEach((s,i)=>{const k=i?20-n:n;$('b',s).textContent=k;$('div',s).innerHTML=pic('paperbag').repeat(k)});b.forEach(x=>x.setAttribute('aria-pressed',+x.dataset.n===n))}
      b.forEach(x=>x.onclick=()=>set(+x.dataset.n));set(14);go().onclick=next
    },
    ...L.play.slice(1).map(q=>question(q)),
  ],

  // ---- 6. The Case of the Costly Carpet ----
  'mind3.6':()=>[
    ()=>{
      const on=new Set(S.clues??=[]),all=[...CLUES,...DULL]
      main.innerHTML=head('What nudged Farida?','Tap everything in the shop that you think played a part.')+shop(all.map(([k,t,b])=>`<button type="button" class="clueSpot" data-k="${k}" aria-label="${t}" aria-pressed="${on.has(k)}" style="${box(b)}"></button>`).join(''))+`<p class="lede tally" role="status"></p>`+dock('Check the clues',!on.size)
      const say=()=>{$('.tally',main).textContent=on.size?`${on.size} tapped`:'';go().disabled=!on.size};say()
      $$('.clueSpot',main).forEach(b=>b.onclick=()=>{const k=b.dataset.k;on.has(k)?on.delete(k):on.add(k);b.setAttribute('aria-pressed',on.has(k));S.clues=[...on];save();say()});go().onclick=next
    },
    ()=>{
      const got=CLUES.filter(([k])=>S.clues.includes(k)),n=got.length
      main.className='battleMiddle wide'
      main.innerHTML=head(n===5?'You found all five':`You found ${['none','one','two','three','four'][n]} of the five`)+shop(CLUES.map(([k,,b],i)=>`<i class="ring ${S.clues.includes(k)?'':'not'}" style="${box(b)};--n:${i}"></i>`).join(''))+`<div class="key">${n?'<span>You found</span>':''}${n<5?'<span class="add">You missed</span>':''}</div><ul class="rows clueList">${CLUES.map(([k,t,,why])=>`<li><span>${t}</span><em>${why}</em></li>`).join('')}</ul><p class="lede">None of them is a lie. Each looks like an ordinary part of a shop.</p>`+dock('See what they add up to');go().onclick=next
    },
    ()=>{
      const off=new Set()
      main.className='battleMiddle wide'
      main.innerHTML=head(esc(L.idea))+`<div class="slip bill"><h2>Farida’s bill</h2><p><span>A plain carpet</span><b>${rs(PLAIN)}</b></p>${BILL.map(([t,v],i)=>`<label><input type="checkbox" checked data-i="${i}"><span>${t}</span><em>+${rs(v)}</em></label>`).join('')}<p class="sum"><span>Paid in the end</span><b aria-live="polite"></b></p></div><p class="lede">Take the pulls away one at a time. The amounts are made up, to show how <b>small pushes add up</b>.</p>${how()}`+dock('Use the idea')
      const sum=()=>{$('.sum b',main).textContent=rs(PLAIN+BILL.reduce((n,[,v],i)=>n+(off.has(i)?0:v),0))};sum()
      $$('input',main).forEach(c=>c.onchange=()=>{c.checked?off.delete(+c.dataset.i):off.add(+c.dataset.i);sum()});go().onclick=next
    },
    ...L.play.map(q=>question(q)),
  ],
}
