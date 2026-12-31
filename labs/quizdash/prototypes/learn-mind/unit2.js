// The openings of unit 2, What You Miss, on the railway platform. Each plays its trick before explaining it. None of it is scored.
/** How fast the timed scenes run. play.html speeds them up. */
let pace=1
const rest=ms=>new Promise(r=>setTimeout(r,ms/pace))
const pic=(n,cls='',style='')=>`<img src="art/${n}.webp" alt="" class="${cls}" style="${style}">`
const PLATFORM=pic('platformbare','full')
/** Moves something, at the lesson's pace. These moves are the lesson itself, so they also run with less motion, in steps. */
const move=(el,frames,o)=>{const a=el.animate(frames,{fill:'both',easing:calm?'steps(10)':'linear',...o});a.playbackRate=pace;return a}
const secs=ms=>(ms/1000).toFixed(1)
const shake=el=>{if(!calm)el.animate([{translate:0},{translate:'-5px 0'},{translate:'5px 0'},{translate:0}],{duration:220})}

// ---- 1. bags one way, sacks the other, and a goat ----
const BAGS=9,CROWD=[...[...Array(BAGS)].map((_,i)=>({n:'bagyellow',t:300+i*1350,d:3600,y:[7,17,3][i%3],w:15,left:1})),...[...Array(BAGS)].map((_,i)=>({n:'sack',t:900+i*1350,d:3600,y:[13,2,19][i%3],w:16})),{n:'goat',t:5600,d:5200,y:8,w:29}]
const crowd=()=>CROWD.map(c=>pic(c.n,'walker '+c.n,`width:${c.w}%;bottom:${c.y}%;z-index:${c.n==='goat'?35:30-c.y}`)).join('')+'<i class="spotlight"></i>'
/** Sends the crowd across. from and to are in milliseconds, for showing part of it again. */
const parade=(scene,{from=0,rate=1}={})=>Promise.all($$('.walker',scene).map((el,i)=>{const c=CROWD[i],a=move(el,[{left:c.left?'104%':-c.w-4+'%'},{left:c.left?-c.w-4+'%':'104%'}],{delay:c.t,duration:c.d});a.currentTime=from;a.playbackRate=rate*pace;return a.finished}))

// ---- 4. two searches ----
const HUNTS={plain:{want:'caseorange',others:['casegrey'],title:'Find the orange suitcase',label:'The orange one'},mix:{want:'caseredgreen',others:['caseredyellow','casebluegreen'],title:'Find the red suitcase with green straps',label:'Red with green straps'}}
/** The belt for one search. done gets the time in milliseconds. */
const belt=(el,kind,n,done)=>{
  const h=HUNTS[kind],at=shuffled(n,kind+n)[0],start=performance.now()
  el.innerHTML=`<div class="belt" style="--c:${n>24?8:6}">${[...Array(n)].map((_,i)=>{const c=i===at?h.want:h.others[shuffled(n,'o'+kind+n)[i]%h.others.length];return `<button${i===at?' data-hit':''} aria-label="${{casegrey:'Grey',caseorange:'Orange',caseredgreen:'Red, green straps',caseredyellow:'Red, yellow straps',casebluegreen:'Blue, green straps'}[c]}">${pic(c)}</button>`}).join('')}</div>`
  $$('button',el).forEach((b,i)=>b.onclick=()=>{if(i!==at)return shake(b);const t=performance.now()-start;$$('button',el).forEach(x=>x.disabled=true);b.classList.add('found');setTimeout(()=>b.isConnected&&done(t),600/pace)})
}
const hunt=kind=>()=>{
  const h=HUNTS[kind]
  main.innerHTML=head(h.title,'There are 24 on the belt. Tap it as soon as you see it.')+`<div class="view plainbg"><div class="target">${pic(h.want)}<b>${h.label}</b></div></div>`+dock('Start the belt')
  go().onclick=()=>{go().disabled=true;belt($('.view',main),kind,24,t=>{S.hunt={...S.hunt,[kind]:t};next()})}
}

// ---- 5. the sign ----
const SIGN=['Please','mind','the','the','gap','and','stand','back']
const signed=(cls='')=>`<div class="sign ${cls}">${pic('sign')}<p>${[[0,1,2],[3,4,5],[6,7]].map(r=>`<span>${r.map(i=>`<b class="${i===3?'twice':''}" style="--n:${i}">${SIGN[i]}</b>`).join(' ')}</span>`).join('')}</p></div>`

// ---- 6. two covers, a kettle and a suitcase ----
const covers=(tap='')=>`${PLATFORM}${pic('casenavy','mover')}<div class="lid l">${pic('cover')}</div><div class="lid r">${pic('cover')}</div>${tap}${pic('pour','pour')}`
/** The suitcase goes under the left cover, the tea is poured, and the suitcase slides across in full view. */
const switcheroo=(scene,{dim=false,slide=true}={})=>{
  const pour=$('.pour',scene),out=[move($('.mover',scene),[{left:'-28%'},{left:'10%',offset:.2},{left:'10%',offset:.55},{left:slide?'67%':'10%',offset:.78},{left:slide?'67%':'10%'}],{duration:8000}),
    move(pour,[{opacity:0,translate:'-60% 0'},{opacity:0,translate:'-60% 0',offset:.26},{opacity:dim?.16:1,translate:'0 0',offset:.36},{opacity:dim?.16:1,translate:'0 -7%',offset:.5},{opacity:dim?.16:1,translate:'0 3%',offset:.64},{opacity:dim?.16:1,translate:'0 -5%',offset:.82},{opacity:0,translate:'-60% 0'}],{duration:8000})]
  return Promise.all(out.map(a=>a.finished))
}

const UNIT2={
  // ---- 1. Look for One Thing, Miss Another ----
  'mind2.1':()=>[
    opening('Look for One Thing, Miss Another','The 7:40 is in, and the platform is about to fill with luggage. A tour group needs its yellow bags counted.',PLATFORM+dash,'I’ll count them'),
    ()=>{
      let n=0
      main.innerHTML=head('Count the yellow bags','Tap the button once for each one. It takes about 15 seconds.')+`<div class="view">${PLATFORM}${crowd()}</div>`+dock('Yellow bag: 0')
      const g=go(),scene=$('.view',main);g.onclick=()=>{g.textContent='Yellow bag: '+ ++n}
      parade(scene).then(async()=>{if(!g.isConnected)return;S.bags=n;g.disabled=true;g.textContent='That’s everyone';await rest(900);if(!g.isConnected)return;g.disabled=false;g.textContent='Finish counting';g.onclick=next})
    },
    ()=>{
      const OPT=['No, only bags and sacks','Something did, but I couldn’t say what','Yes, and I know what it was'];main.className='battleMiddle wide'
      main.innerHTML=head('Did anything unusual go past?','This part isn’t scored.')+`<div class="quote">${OPT.map(o=>`<button type="button" class="option" aria-pressed="false">${o}</button>`).join('')}</div>`
      $$('.option',main).forEach((b,i)=>b.onclick=()=>{S.odd=i;next()})
    },
    ()=>{
      main.className='battleMiddle wide'
      main.innerHTML=head('Something else did cross','Which side did it leave by? Guess if you need to.')+`<div class="quote pairup">${['Left','Right'].map(o=>`<button type="button" class="option" aria-pressed="false">${o}</button>`).join('')}</div>`
      $$('.option',main).forEach((b,i)=>b.onclick=()=>{S.side=i;next()})
    },
    ()=>{
      const saw=S.odd===2,n=S.bags??0
      main.innerHTML=head('It was a goat',`You counted ${n} yellow bag${n===1?'':'s'}. There were ${BAGS}.`)+`<div class="view replay">${PLATFORM}${crowd()}</div><button type="button" class="switch">Watch it again</button><p class="lede">${saw?'If a goat is what you saw, you caught it. Plenty of people do. Make the counting harder and a surprise slips by more easily.':`It was in full view, but you were busy with yellow bags. ${S.side===1?'You still said it left on the right, which it did. That could be luck, or some of it may have got through.':'It left on the right, with the sacks you were ignoring.'}`}</p>`+dock('Why does that happen?')
      const scene=$('.view',main),again=()=>{const from=5300;parade(scene,{from,rate:.75});const g=$('.goat',scene),ring=$('.spotlight',scene),c=CROWD.at(-1)
        ring.style.cssText=`width:${c.w+8}%;bottom:${c.y-3}%`;move(ring,[{left:-c.w-8+'%'},{left:'100%'}],{delay:c.t,duration:c.d}).currentTime=from;ring.getAnimations()[0].playbackRate=.75*pace}
      again();$('.switch',main).onclick=again;go().onclick=next
    },
    ()=>{
      let at='yellow'
      const spots=[['bagyellow',4,5,17],['sack',22,17,19],['bagyellow',45,20,15],['goat',34,2,31],['sack',66,4,20],['bagyellow',80,19,16]]
      main.innerHTML=head(esc(L.idea))+`<div class="view seek" data-at="yellow">${PLATFORM}${spots.map(([n,x,y,w])=>pic(n,'still '+(n==='bagyellow'?'yellow':'brown'),`left:${x}%;bottom:${y}%;width:${w}%;z-index:${30-y}`)).join('')}</div><button type="button" class="switch" aria-pressed="false">Look for brown things instead</button><p class="lede">Whatever you look for gets most of your mind. Things that match what you’re <b>ignoring</b> are the easiest to miss.</p>${how()}`+dock('Use the idea')
      $('.switch',main).onclick=e=>{at=at==='yellow'?'brown':'yellow';$('.seek',main).dataset.at=at;e.target.textContent=at==='yellow'?'Look for brown things instead':'Look for yellow bags again';e.target.setAttribute('aria-pressed',at==='brown')};go().onclick=next
    },
    ...L.play.slice(1).map(q=>question(q)),
    keep(`<div class="in trio">${pic('sack')}${pic('goat')}${pic('sack')}</div>`),
  ],

  // ---- 2. What Changed? ----
  'mind2.2':()=>[
    opening('What Changed?','You’re at the tea stall across the tracks, and a long goods train is on its way.',pic('stall','full')+dash,'Watch the stall'),
    ()=>{
      main.className='battleMiddle wide'
      main.innerHTML=head('If something big changes in this picture, will you spot it?','Say what you expect. This part isn’t scored.')+`<div class="quote pairup">${['Yes','No'].map(o=>`<button type="button" class="option" aria-pressed="false">${o}</button>`).join('')}</div>`
      $$('.option',main).forEach((b,i)=>b.onclick=()=>{S.bet=i===0;next()})
    },
    ()=>{
      const PARTS={awning:[8,13,84,18,'The awning'],jars:[17,36,30,18,'The jars'],kettle:[52,28,27,24,'The kettle'],counter:[13,54,74,32,'The counter'],bench:[25,87,38,12,'The bench']}
      let trains=0,blue=false,over=false
      main.innerHTML=head('What keeps changing?','Trains will hide the stall for a moment. Tap the part that changes.')+`<div class="view hunt spot">${pic('stall','full')}${pic('stallblue','full other')}${Object.entries(PARTS).map(([k,[x,y,w,h,t]])=>`<button${k==='awning'?' data-hit':''} data-k="${k}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" aria-label="${t}"></button>`).join('')}<div class="goods">${pic('wagon').repeat(3)}</div></div><p class="lede tally" role="status">No trains yet</p>`+dock('I give up')
      const other=$('.other',main),goods=$('.goods',main),count=$('.tally',main)
      other.hidden=true
      const end=found=>{over=true;S.trains=trains;S.found=found;next()}
      go().onclick=()=>end(false)
      $$('.spot button',main).forEach(b=>b.onclick=()=>{if(!trains){count.textContent='Nothing has changed yet. Wait for the train.';return}if(b.dataset.k==='awning')return end(true);count.textContent=`Not ${PARTS[b.dataset.k][4].toLowerCase()}. Keep looking.`})
      ;(async()=>{
        await rest(4000)
        while(goods.isConnected&&!over){
          const a=move(goods,[{translate:'-100% 0'},{translate:'33.4% 0'}],{duration:1900})
          await rest(950);if(over||!goods.isConnected)return
          blue=!blue;other.hidden=!blue;await a.finished
          if(over||!goods.isConnected)return
          trains++;count.textContent=trains===1?'1 train has passed':trains+' trains have passed';await rest(2600)
        }
      })()
    },
    ()=>{
      const n=S.trains??0,t=n===1?'1 train':n+' trains',quick=S.found&&n<2
      main.innerHTML=head(S.found?`You found it after ${t}`:'It was the awning',S.bet===undefined?'':`Before you looked, you said you ${S.bet?'would':'wouldn’t'} spot it.`)+`<div class="view flick">${pic('stall','full')}${pic('stallblue','full other')}</div><p class="lede">${quick?'Quick work. You may have checked one part at a time. With no train in the way, no checking is needed: the change flashes at you.':'With no train in the way, the change flashes at you. The passing train hid that moment, so nothing caught your eye.'}</p>`+dock('Why does that happen?')
      const other=$('.other',main);(async()=>{while(other.isConnected){await rest(1100);other.hidden=!other.hidden}})();go().onclick=next
    },
    ()=>{
      main.innerHTML=head(esc(L.idea))+`<div class="view">${pic('stall','full')}${pic('stallblue','full other')}<div class="goods">${pic('wagon').repeat(3)}</div></div><div class="both"><button type="button" class="switch" data-k="open">Change it in the open</button><button type="button" class="switch" data-k="train">Behind a train</button></div><p class="lede">Your eye is good at catching a <b>sudden flicker</b>. Hide that moment and you’d have to compare before with after, which we rarely do.</p>${how()}`+dock('Use the idea')
      const other=$('.other',main),goods=$('.goods',main),b=$$('.switch',main);other.hidden=true
      b[0].onclick=()=>{other.hidden=!other.hidden}
      b[1].onclick=async()=>{b.forEach(x=>x.disabled=true);const a=move(goods,[{translate:'-100% 0'},{translate:'33.4% 0'}],{duration:1900});await rest(950);other.hidden=!other.hidden;await a.finished;b.forEach(x=>x.disabled=false)}
      go().onclick=next
    },
    ...L.play.slice(1).map(q=>question(q)),
    keep(pic('stallblue','full')),
  ],

  // ---- 3. Two Things at Once ----
  'mind2.3':()=>{
    const SPOTS=[[8,10],[62,6],[36,28],[72,38],[6,46],[42,56],[70,72],[14,76]]
    const yard=(order,key,title,say)=>()=>{
      let k=0;const taps=[]
      main.innerHTML=head(title,say)+`<div class="view plainbg tapyard" data-next="${order[0]}">${order.map((t,i)=>`<button data-k="${t}" style="left:${SPOTS[(i*3+(key==='two'?0:5))%8][0]}%;top:${SPOTS[(i*3+(key==='two'?0:5))%8][1]}%">${pic('casenavy')}<b>${t}</b></button>`).join('')}</div><p class="lede tally" role="status">The clock starts with your first tap</p>`+dock('Continue',true)
      const box=$('.tapyard',main);$$('button',box).forEach(b=>b.onclick=()=>{
        if(b.dataset.k!==order[k]){shake(b);$('.tally',main).textContent=`Next is ${order[k]}`;return}
        taps.push(performance.now());b.disabled=true;k++;box.dataset.next=order[k]??''
        $('.tally',main).textContent=k<8?'':`Done in ${secs(taps[7]-taps[0])} seconds`
        if(k===8){S[key]=taps.map(t=>Math.round(t-taps[0]));go().disabled=false;go().onclick=next;go().focus({preventScroll:true})}
      })
    }
    return [
      opening('Two Things at Once','Your train is called, your phone rings, and there’s a bag in each hand. You can manage all of it at once. Can’t you?',PLATFORM+dash,'Of course I can'),
      yard(['1','2','3','4','5','6','7','8'],'one','Tap 1 to 8 in order','Be as quick as you can.'),
      yard(['1','A','2','B','3','C','4','D'],'two','Now switch: 1, A, 2, B…','Go on like that up to D. Be as quick as you can.'),
      ()=>{
        const a=S.one??[0],b=S.two??[0],A=a.at(-1),B=b.at(-1),max=Math.max(A,B,1),slow=B>A*1.05
        const line=(t,name)=>`<div class="strand"><p><b>${name}</b><span>${secs(t.at(-1))} seconds</span></p><div><i style="width:${t.at(-1)/max*100}%">${t.map(x=>`<u style="left:${t.at(-1)?x/t.at(-1)*100:0}%"></u>`).join('')}</i></div></div>`
        main.className='battleMiddle wide'
        main.innerHTML=head(slow?'Same taps, more time':'You kept your pace')+`<div class="lines">${line(a,'One list')}${line(b,'Two lists')}</div><p class="lede">Each dot is a tap. ${slow?'Keeping two lists going and hopping between them costs a little at every hop.':'You’d had practice from the first round, which helps. Try it again while someone asks you what’s for dinner.'}</p>`+dock('Why does that happen?');go().onclick=next
      },
      ()=>{
        const side=['The call','The road'],got=[[],[]];let on=0
        main.className='battleMiddle wide'
        main.innerHTML=head(esc(L.idea))+`<div class="minds">${side.map((t,i)=>`<button data-i="${i}"><b>${t}</b><span class="here">Your mind is here</span><span class="dots" aria-hidden="true"></span></button>`).join('')}</div><p class="lede">Tap to move your mind across. Things keep happening on both sides, but only one side gets an <b>answer</b> at a time.</p>${how()}`+dock('Use the idea')
        const b=$$('.minds button',main),draw=()=>b.forEach((x,i)=>{x.setAttribute('aria-pressed',i===on);$('.dots',x).innerHTML=got[i].map(v=>`<i class="${v?'on':''}"></i>`).join('')})
        b.forEach((x,i)=>x.onclick=()=>{on=i;draw()});draw();go().onclick=next
        ;(async()=>{while(b[0].isConnected){await rest(900);got.forEach((g,i)=>{g.push(i===on);if(g.length>6)g.shift()});draw()}})()
      },
      ...L.play.slice(1).map(q=>question(q)),
      keep(`<div class="in trio">${pic('casenavy')}${pic('phone')}${pic('casenavy')}</div>`),
    ]
  },

  // ---- 4. What Jumps Out ----
  'mind2.4':()=>[
    opening('What Jumps Out','The parcel hall is full, and your suitcase is somewhere on the belt. Will it leap out at you, or will you have to hunt?',PLATFORM+dash,'Go to the belt'),
    hunt('plain'),hunt('mix'),
    ()=>{
      const show_=()=>{
        const h=S.hunt??{},a=h.plain??0,b=h.mix??0,more=h.plain2&&h.mix2,slow=b>a*1.3,max=Math.max(a,b,h.plain2??0,h.mix2??0,1)
        const row=(name,...t)=>`<div class="strand"><p><b>${name}</b></p>${t.filter(Boolean).map((x,i)=>`<div class="bar2"><i style="width:${Math.max(x/max*58,3)}%"></i><span>${more?(i?'48 bags: ':'24 bags: '):''}${secs(x)} s</span></div>`).join('')}</div>`
        main.className='battleMiddle wide'
        main.innerHTML=head(more?'Now with twice the bags':slow?'One leapt out. One made you hunt':'You were quick both times')+`<div class="lines">${row('Orange among grey',a,h.plain2)}${row('Red with green straps',b,h.mix2)}</div><p class="lede">${more?'For most people the orange one takes about as long as before, and the mixed-up one takes longer. One try each is a small test, so yours may differ.':slow?'Nothing else was orange. But red was on other bags and so were green straps, so no single colour gave the second one away.':'Perhaps you checked only the red ones and skipped the blue. That’s a smart way to hunt.'}</p>${more?'':'<button type="button" class="switch">Try both with 48 bags</button>'}`+dock('Why does that happen?')
        go().onclick=next
        const s=$('.switch',main);if(s)s.onclick=()=>{
          const run=(kind,then)=>{main.className='battleMiddle ';main.innerHTML=head(HUNTS[kind].title,'Now there are 48.')+'<div class="view plainbg"></div>';belt($('.view',main),kind,48,t=>{S.hunt[kind+'2']=t;save();then()})}
          run('plain',()=>run('mix',()=>{show_();$('h1',main).focus({preventScroll:true})}))
        }
      };show_()
    },
    ()=>{
      main.className='battleMiddle wide'
      main.innerHTML=head(esc(L.idea))+`<div class="jars" style="--f:0"><div class="jar flat"><i></i><b>Time to find one odd colour</b></div><div class="jar climb"><i></i><b>Time to find a mix of details</b></div></div><div class="gauge estimate small"><div class="slider glass"><input type="range" min="0" max="100" value="0" aria-label="How many bags there are"></div><div class="ends"><span>A few bags</span><span>A hall full</span></div></div><p class="lede">Drag to add bags. The odd colour stays quick to find. The mix has to be <b>hunted for</b>. This shows the pattern, not exact numbers.</p>${how()}`+dock('Use the idea')
      $('input',main).oninput=e=>$('.jars',main).style.setProperty('--f',e.target.value/100);go().onclick=next
    },
    ...L.play.slice(1).map(q=>question(q)),
    keep(`<div class="in trio">${pic('casegrey')}${pic('caseorange')}${pic('casegrey')}</div>`),
  ],

  // ---- 5. You See What You Expect ----
  'mind2.5':()=>[
    opening('You See What You Expect','The station has put up a new sign. You’ll see it for three seconds, just like someone hurrying past.',PLATFORM+dash,'Walk past the sign'),
    ()=>{
      main.innerHTML=head('Read the sign')+`<div class="view plainbg">${signed('passing')}</div>`+dock('I’ve read it',true)
      const s=$('.sign',main);move(s,[{translate:'130% 0'},{translate:'0 0',offset:.12},{translate:'0 0',offset:.88},{translate:'-130% 0'}],{duration:3900,delay:500}).finished.then(()=>{if(s.isConnected){s.hidden=true;go().disabled=false;go().onclick=next;go().focus({preventScroll:true})}})
    },
    ()=>{
      const OPT=['Please mind the gap and stand back','Please mind the the gap and stand back'];main.className='battleMiddle wide'
      main.innerHTML=head('What did it say, word for word?','This part isn’t scored.')+`<div class="quote">${OPT.map(o=>`<button type="button" class="option" aria-pressed="false">${o}</button>`).join('')}</div>`
      $$('.option',main).forEach((b,i)=>b.onclick=()=>{S.twice=i===1;next()})
    },
    ()=>{
      main.innerHTML=head(S.twice?'You caught the extra word':'It said “the” twice')+`<div class="view plainbg">${signed('slow')}</div><p class="lede">${S.twice?'Doubled little words slip past many readers. Try looking for them in your own messages.':'You read what the sign meant to say. In one lab study, readers caught a doubled “the” less than half the time.'}</p>`+dock('Why does that happen?');go().onclick=next
    },
    ()=>{
      main.innerHTML=head(esc(L.idea))+`<div class="view plainbg">${signed('glance')}</div><div class="gauge estimate small"><div class="slider glass"><input type="range" min="0" max="100" value="0" aria-label="How slowly you read"></div><div class="ends"><span>A quick glance</span><span>Word by word</span></div></div><p class="lede">What you know <b>fills in</b> what should come next. That makes you fast, and it smooths over mistakes.</p>${how()}`+dock('Use the idea')
      $('input',main).oninput=e=>$('.sign',main).style.setProperty('--f',e.target.value/100);go().onclick=next
    },
    ...L.play.slice(1).map(q=>question(q)),
    keep(`<div class="in solo">${signed('small')}</div>`),
  ],

  // ---- 6. The Case of the Lost Suitcase ----
  'mind2.6':()=>[
    opening('The Case of the Lost Suitcase','Farida’s plain navy suitcase has gone from the bench. Before you question anybody, test your own eyes.',PLATFORM+dash,'Test me'),
    ()=>{
      main.innerHTML=head('Watch closely','A suitcase goes under a cover while a tea seller pours.')+`<div class="view">${covers()}</div>`+dock('Watch to the end',true)
      const g=go();switcheroo($('.view',main)).then(()=>{if(g.isConnected){g.disabled=false;g.textContent='I’m ready';g.onclick=next;g.focus({preventScroll:true})}})
    },
    ()=>{
      main.innerHTML=head('Which cover is the suitcase under?','Tap one. This part isn’t scored.')+`<div class="view ask2">${PLATFORM}<button type="button" class="lid l" aria-label="The left cover">${pic('cover')}</button><button type="button" class="lid r" aria-label="The right cover">${pic('cover')}</button></div>`
      $$('.lid',main).forEach((b,i)=>b.onclick=()=>{S.cover=i;next()})
    },
    ()=>{
      const ok=S.cover===1
      main.innerHTML=head(ok?'Right: it moved':'It’s under the right one')+`<div class="view">${covers()}</div><button type="button" class="switch">Watch it again</button><p class="lede">${ok?'If you saw it slide, you kept your eye on the case and not the tea. Farida’s witnesses had their minds on other things.':'It slid across in full view while the tea was poured. In a similar test with a coin and two napkins, 18 of 33 people missed the move the first time.'}</p>`+dock('Meet the witnesses')
      const scene=$('.view',main),again=()=>{scene.classList.remove('lifted');switcheroo(scene,{dim:true}).then(()=>scene.classList.add('lifted'))};again();$('.switch',main).onclick=again;go().onclick=next
    },
    ()=>{
      const SAID=[['Farida','“I had one hand on the bench. I was on the phone, booking a taxi.”'],['Joseph','“I was counting boxes off a van. No suitcase went by.”'],['Meenal','“A train went past between me and the bench. It looked the same afterwards.”'],['The porter','“I loaded 60 navy cases for a tour group. If one was wrong, I’d have noticed.”']]
      const heard=new Set(S.heard??=[]);main.className='battleMiddle wide'
      main.innerHTML=head('Four people were right there','All of them are honest. Tap a name to listen.')+`<div class="quote quotes">${SAID.map(([n,t],i)=>`<button type="button" class="option" aria-expanded="${heard.has(i)}"><span><b>${n}</b><span class="strand"${heard.has(i)?'':' hidden'}>${t}</span></span></button>`).join('')}</div>`+dock('Make a guess',heard.size<4)
      $$('.option',main).forEach((b,i)=>b.onclick=()=>{heard.add(i);S.heard=[...heard];b.setAttribute('aria-expanded',true);$('.strand',b).hidden=false;go().disabled=heard.size<4});go().onclick=next
    },
    ()=>{
      const WHO=['A thief ran off with it','It was taken by mistake','One of the four is hiding something','It was never on the bench'];main.className='battleMiddle wide'
      main.innerHTML=head('What happened to the suitcase?','Make your guess. You’ll find out at the end, and it isn’t scored.')+`<div class="quote">${WHO.map(w=>`<button type="button" class="option" aria-pressed="false">${w}</button>`).join('')}</div>`
      $$('.option',main).forEach((b,i)=>b.onclick=()=>{S.who=i;next()})
    },
    ()=>{
      main.className='battleMiddle wide'
      main.innerHTML=head(esc(L.idea),'Four questions to ask every witness.')+`<ul class="rows asks">${[['What were you busy with?','bagyellow'],['Was anything in the way?','wagon'],['What did you expect to see?','sign'],['Did it stand out?','caseorange']].map(([t,n])=>`<li><span>${t}</span>${pic(n)}</li>`).join('')}</ul>${how()}`+dock('Question the witnesses');go().onclick=next
    },
    ...L.play.map(q=>question(q)),
    ()=>{
      main.innerHTML=head(S.who===1?'You had it. A mistake':'Found, on the wrong trolley')+`<div class="view">${pic('found','full')}<i class="ring" style="left:53%;top:49%;width:35%;height:20%;--n:3"></i></div><p class="lede">Look at the tags. The tour group’s are yellow and round. The porter had loaded Farida’s navy case with the rest. <b>Nobody lied</b>. Each of them was busy with something else.</p>`+dock('Close the case');go().onclick=next
    },
    keep(pic('found','full')),
  ],
}
