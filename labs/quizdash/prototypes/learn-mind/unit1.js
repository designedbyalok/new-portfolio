// The openings of unit 1, Memory Rebuilds. Each plays its trick on the player before explaining it. None of it is scored.
const NAMES={clock:'Clock',books:'Books',kite:'Kite',umbrella:'Umbrella',pencils:'Pencils',lamp:'Lamp',bat:'Cricket bat',plant:'Plant'}
const NEWS=[['Rain is coming by evening','radio'],['The bridge road is shut','phone'],['There’s a mango fair on Saturday','newspaper'],['The power goes off at four','phone'],['The library is open late today','radio'],['A new bus starts from the market','newspaper']]
const FROM={radio:'Radio',phone:'Phone',newspaper:'Newspaper'}
const BALLS={bigred:'Red',bigblue:'Blue',bigyellow:'Yellow',biggreen:'Green'}
const CLOCKS={clocklines:'Lines',clocknumbers:'Numbers',clockroman:'Roman numerals',clockdots:'Dots'}
const WEBS=[['sleep',['bed','rest','awake','tired','dream','blanket','doze','snore','nap','yawn']],['rain',['cloud','umbrella','wet','puddle','monsoon','drops','thunder','storm']],['sweet',['sugar','honey','jaggery','laddoo','candy','syrup','cake','toffee']]]
/** The research behind the idea, for whoever wants it. */
const how=()=>`<details class="how"><summary>How we know</summary><p>${esc(L.study.text)}</p>${source(L.study.sources)}</details>`
/** Words in a ring round the one that was never said. */
const web=(mid,ring,cls='')=>`<div class="web ${cls}"><svg viewBox="0 0 100 100" aria-hidden="true">${ring.map((_,i)=>{const a=i/ring.length*6.283-1.57;return `<path d="M50 50L${50+Math.cos(a)*38} ${50+Math.sin(a)*41}" style="--n:${i}"/>`}).join('')}</svg>${ring.map((w,i)=>{const a=i/ring.length*6.283-1.57;return `<span style="left:${50+Math.cos(a)*38}%;top:${50+Math.sin(a)*41}%;--n:${i}">${w}</span>`}).join('')}<b>${mid}</b></div>`

const UNIT1={
  // ---- 1. The Room You Remember ----
  'mind1.1':()=>[
    opening('The Room You Remember','Dash has to step out. Wait in the study and have a look around.',room(dash),'Look around'),
    page(head('Take it all in','There’s no timer. Leave when you’re ready.')+`<div class="view">${room('','A study. On the wall, a red clock and a kite with a tail. On a shelf, a small framed picture and a plant. On the desk, a green lamp, a steel tiffin box and a mug. A cricket bat and ball are on the right.')}</div>`,'I’ve seen enough'),
    ()=>{
      const picked=new Set(S.picked??=[]);main.className='battleMiddle wide'
      main.innerHTML=head('What was in the room?','Tap everything you remember. This part isn’t scored.')+`<div class="things">${Object.keys(NAMES).map(n=>`<button type="button" class="item" aria-pressed="${picked.has(n)}" data-n="${n}"><img src="art/${n}.webp" alt="">${NAMES[n]}</button>`).join('')}</div>`+dock('Go back and check',!picked.size)
      $$('.item',main).forEach(b=>b.onclick=()=>{const n=b.dataset.n,on=!picked.has(n);on?picked.add(n):picked.delete(n);S.picked=[...picked];b.setAttribute('aria-pressed',on);go().disabled=!picked.size})
      go().onclick=next
    },
    ()=>{
      const low=n=>NAMES[n].toLowerCase(),added=S.picked.filter(n=>!ROOM.includes(n)),right=ROOM.filter(n=>S.picked.includes(n)),lure=added.filter(n=>n!=='umbrella')
      const marks=right.map((n,i)=>`<i class="ring" style="${at(n,1)};--n:${i}"></i>`).join('')+lure.map((n,i)=>`<i class="ring not" style="${at(n,1)};--n:${right.length+i}"></i>${layer(n,'faded')}`).join('')
      const title=lure.length?`There were no ${lure.map(low).join(' or ')}`:added.length?'There was no umbrella':'You added nothing'
      const study='In a 1981 experiment, 9 of 30 people remembered books from an office that had none.'
      const text=lure.length?`A study usually has ${words(lure.map(low))}, so your mind put ${lure.length>1?'them':'some'} in. ${study}`:added.length?`That one was a guess. The usual trap is something a study is expected to have, such as books. ${study}`:`Books and pencils weren’t there, and you didn’t fall for them. ${study}`
      main.innerHTML=head(title)+`<div class="view">${room(marks,`The study again. You remembered ${words(right.map(low))||'none of the real things'}.`)}</div><div class="key">${right.length?'<span>You remembered</span>':''}${lure.length?'<span class="add">Your mind added</span>':''}</div><p class="lede">${text}</p>`+dock('Why does that happen?')
      go().onclick=next
    },
    ()=>{
      main.innerHTML=head('Memory rebuilds. It doesn’t replay.')+`<div class="view wipe" style="--at:62%">${room()}<div class="mind"><img src="art/room.webp" class="tint" alt="">${ROOM.map(n=>layer(n)).join('')}${layer('books')}${layer('pencils')}</div><span class="tag l">What was there</span><span class="tag r">What you rebuild</span><i class="strand"></i><input type="range" min="4" max="96" value="62" aria-label="Compare the room with the remembered room"></div>
        <p class="lede">You keep a few real pieces. Your mind fills the gaps with <b>what is usually there</b>, and both feel just as real. Drag to compare.</p>${how()}`+dock('Try it somewhere new')
      const w=$('.wipe',main),r=$('input',w),set=()=>{w.style.setProperty('--at',r.value+'%');$('.l',w).style.opacity=r.value<40?0:1;$('.r',w).style.opacity=r.value>58?0:1};r.oninput=set;set();go().onclick=next
    },
    ()=>{
      main.className='battleMiddle stall'
      const lines=[['Three jars of biscuits',0],['A tray of tea glasses',1],['A blue kettle',0],['A can of milk',1]],on=new Set()
      main.innerHTML=head('Which two did Dash’s mind add?','Dash told you about this chai stall from memory.')+`<div class="view"><img src="art/stall.webp" class="full" alt="A chai stall with a striped awning. On the counter are three jars of biscuits and a blue kettle on a stove. A green bench stands in front.">${layer('steam')}</div><div class="quote">${lines.map(([t],i)=>`<button type="button" class="option" aria-pressed="false" data-i="${i}">${t}</button>`).join('')}</div><div class="after"></div>`+dock('Check',true)
      const b=$$('.option',main)
      b.forEach((x,i)=>x.onclick=()=>{on.has(i)?on.delete(i):on.size<2&&on.add(i);b.forEach((y,j)=>y.setAttribute('aria-pressed',on.has(j)));go().disabled=on.size!==2})
      go().onclick=()=>{
        const good=[...on].every(i=>lines[i][1]),wrong=[...on].find(i=>!lines[i][1]);S.used.stall=good
        b.forEach((x,i)=>{x.disabled=true;x.removeAttribute('aria-pressed');x.classList.add(lines[i][1]?'yes':on.has(i)?'no':'quiet')})
        settle(told(good,good?'You spotted both':'Look again',good?'Chai stalls nearly always have glasses and milk, so nobody notices they’re missing.':`${lines[wrong][0]} ${wrong===0?'are':'is'} on the counter. The glasses and the milk aren’t. They’re so usual that they’re easy to “see”.`))
      }
    },
    sorting('How far would you trust it?','You want to know what really happened.',['Check it first','Gaps may be filled','Yes, check it first','Better to check this first'],['A good record','Made early','Yes, a good record','This one is a good record'],[['A photo from that day','b','A photo doesn’t fill its own gaps. It only shows one angle, though.'],['A story told at every family dinner','a','Each telling can add a detail, and the new version is what gets remembered.'],['“It was years ago, but I’m certain”','a','Feeling sure isn’t proof. Rebuilt details can feel exactly like real ones.'],['Notes written an hour later','b','Written early, before the gaps had much time to fill.']]),
    ...L.play.slice(4).map(q=>question(q)),
    keep(`<div class="in">${room(layer('books')+layer('pencils'))}</div>`,'When a detail matters, look for something made at the time.'),
  ],

  // ---- 2. The Word That Wasn't There ----
  'mind1.2':()=>[
    opening('The Word That Wasn’t There','Dash left you a list. Read it once, then put it away.',room(dash),'Open the notepad'),
    ()=>{
      const list=WEBS[0][1]
      main.innerHTML=head('Read each word','Ten words, one at a time. Each one goes before the next arrives.')+`<div class="pad"><img src="art/notepad.webp" alt=""><p class="one" aria-live="assertive"></p></div>`+dock('Put it away',true)
      const one=$('.one',main);let i=0
      const turn=()=>{if(!one.isConnected)return;if(i===list.length){one.textContent='';go().disabled=false;go().focus({preventScroll:true});return}one.innerHTML=`<span>${list[i++]}</span>`;setTimeout(turn,1300)}
      setTimeout(turn,600);go().onclick=next
    },
    ()=>{
      const picked=new Set(S.words??=[]),list=['dream','kite','sleep','bed','train','yawn','bridge','blanket'];main.className='battleMiddle wide'
      main.innerHTML=head('Which words were on the list?','Tap all that you remember. This part isn’t scored.')+`<div class="things text">${list.map(w=>`<button type="button" class="item" aria-pressed="${picked.has(w)}">${w}</button>`).join('')}</div>`+dock('Check the notepad',!picked.size)
      $$('.item',main).forEach(b=>b.onclick=()=>{const w=b.textContent,on=!picked.has(w);on?picked.add(w):picked.delete(w);S.words=[...picked];b.setAttribute('aria-pressed',on);go().disabled=!picked.size});go().onclick=next
    },
    ()=>{
      const fell=S.words.includes('sleep')
      main.innerHTML=head(fell?'“Sleep” was never there':'You left “sleep” out')+web('sleep',WEBS[0][1],'draw')+`<p class="lede">${fell?'Every word on the list leans towards it, so your mind may have added the one they all point to.':'It wasn’t on the list, but every word leans towards it. Some people feel sure they read it.'}</p>`+dock('Why does that happen?');go().onclick=next
    },
    ()=>{
      let i=1
      main.innerHTML=head(esc(L.idea))+`<div class="slot"></div><p class="lede">Here’s another list. Guess the missing middle, then tap it.</p>${how()}`+dock('Use the idea')
      const slot=$('.slot',main),draw=()=>{const [mid,ring]=WEBS[i];slot.innerHTML=web(`<button type="button" class="mid">?</button>`,ring)+`<button type="button" class="textlink">Try another list</button>`
        $('.mid',slot).onclick=e=>{e.target.textContent=mid;e.target.classList.add('open')};$('.textlink',slot).onclick=()=>{i=i===1?2:1;draw()}}
      draw();go().onclick=next
    },
    ...L.play.slice(2).map(q=>question(q)),
    keep(`<div class="in pillow"><img src="art/pillow.webp" alt=""></div>`),
  ],

  // ---- 3. Who Told You That? ----
  'mind1.3':()=>[
    opening('Who Told You That?','It’s a busy morning in the study. News keeps arriving.',room(dash),'Hear the news'),
    ...NEWS.map(([t,s],i)=>page(head(t,'',`${FROM[s]}, ${i+1} of 6`)+`<div class="large"><img src="art/${s}.webp" alt="${FROM[s]}"></div>`,i<5?'Next':'That’s all of it')),
    page(head('Now give your mind something else','Count the tiles on the wall that are darker than the rest. A rough count is fine.','A short break')+`<div class="view"><div class="tiles" aria-hidden="true">${[...Array(48)].map((_,i)=>`<i class="${[2,5,11,14,19,22,24,29,33,38,41,43,46].includes(i)?'on':''}"></i>`).join('')}</div></div>`,'I’ve counted'),
    ()=>{
      main.className='battleMiddle wide';main.innerHTML=head('How many were darker?','','A short break')+`<div class="quote pairup">${[9,11,13,16].map(k=>`<button type="button" class="option" data-k="${k}">${k}</button>`).join('')}</div><div class="after"></div>`+dock('Continue',true)
      const b=$$('.option',main);b.forEach(x=>x.onclick=()=>{const k=+x.dataset.k;b.forEach(y=>{y.disabled=true;y.classList.add(+y.dataset.k===13?'yes':y===x?'no':'quiet')});settle(told(k===13,k===13?'Thirteen it is':'It was 13','Counting was only there to fill the gap. Now, back to the news.'))})
    },
    ()=>{
      const order=[3,0,5,1,4,2];S.from??={};main.className='battleMiddle wide'
      const draw=()=>{
        const k=order.find(i=>S.from[i]===undefined);if(k===undefined)return next()
        main.innerHTML=head(NEWS[k][0],'Where did you get this? This part isn’t scored.',`${Object.keys(S.from).length+1} of 6`)+`<div class="things three">${Object.keys(FROM).map(s=>`<button type="button" class="item" data-s="${s}"><img src="art/${s}.webp" alt="">${FROM[s]}</button>`).join('')}</div>`
        $$('.item',main).forEach(b=>b.onclick=()=>{S.from[k]=b.dataset.s;save();draw()})
        $('h1',main).focus({preventScroll:true})
      };draw()
    },
    ()=>{
      const n=NEWS.filter(([,s],i)=>S.from[i]===s).length;main.className='battleMiddle wide'
      main.innerHTML=head(n===6?'All six in the right place':`You placed ${n} of 6`,n===6?'That was minutes ago, and you were ready for a test. Leave it a week, and where you heard it can fade while the news stays.':'You knew every bit of news. The part that slipped was where it came from.')
        +`<ul class="rows">${NEWS.map(([t,s],i)=>`<li><span>${t}</span>${S.from[i]===s?'':`<em>You said ${FROM[S.from[i]].toLowerCase()}</em>`}<img src="art/${s}.webp" alt="${FROM[s]}" class="${S.from[i]===s?'ok':'off'}"></li>`).join('')}</ul>`+dock('Why does that happen?');go().onclick=next
    },
    ()=>{
      main.className='battleMiddle wide'
      main.innerHTML=head(esc(L.idea))+`<ul class="rows fade" style="--f:0">${NEWS.slice(0,4).map(([t,s])=>`<li><span>${t}</span><img src="art/${s}.webp" alt=""></li>`).join('')}</ul><div class="gauge estimate small"><div class="slider glass"><input type="range" min="0" max="100" value="0" aria-label="Time passing"></div><div class="ends"><span>Today</span><span>Weeks later</span></div></div><p class="lede">Drag the time along. The news stays. The label that says <b>who told you</b> can fade first. This shows the pattern, not exact numbers.</p>${how()}`+dock('Use the idea')
      $('input',main).oninput=e=>$('.fade',main).style.setProperty('--f',e.target.value/100);go().onclick=next
    },
    ...L.play.slice(2).map(q=>question(q)),
    keep('<div class="in trio"><img src="art/newspaper.webp" alt=""><img src="art/radio.webp" alt=""><img src="art/phone.webp" alt=""></div>'),
  ],

  // ---- 4. Sure Isn't the Same as Right ----
  'mind1.4':()=>[
    opening('Sure Isn’t the Same as Right','Dash’s red wall clock has gone for repair. You’ve seen it in every lesson so far.',roomOf(['kite','plant','lamp','bat'],dash),'I remember it'),
    ()=>{
      main.className='battleMiddle wide'
      main.innerHTML=head('Which one is Dash’s clock?','This part isn’t scored.')+`<div class="things pairup">${['clocknumbers','clockdots','clocklines','clockroman'].map(n=>`<button type="button" class="item" aria-pressed="${S.clock===n}" data-n="${n}"><img src="art/${n}.webp" alt="">${CLOCKS[n]}</button>`).join('')}</div>`+dock('That one',!S.clock)
      const b=$$('.item',main);b.forEach(x=>x.onclick=()=>{S.clock=x.dataset.n;b.forEach(y=>y.setAttribute('aria-pressed',y===x));go().disabled=false});go().onclick=next
    },
    ()=>{
      main.innerHTML=head('How sure are you?')+`<div class="large"><img src="art/${S.clock}.webp" alt="The clock you picked: ${CLOCKS[S.clock]}"></div><div class="gauge estimate"><output>50% sure</output><div class="slider glass"><input type="range" min="0" max="100" step="5" value="50" aria-label="How sure you are, in percent"></div><div class="ends"><span>Just guessing</span><span>Certain</span></div></div>`+dock('Bring the clock back')
      const r=$('input',main);r.oninput=()=>{$('output',main).textContent=r.value+'% sure'};go().onclick=()=>{S.sure=+r.value;next()}
    },
    ()=>{
      const ok=S.clock==='clocklines',high=S.sure>=60;main.className='battleMiddle wide'
      main.innerHTML=head(ok?'That’s the one':'It has plain lines')+`<div class="faces"><figure><img src="art/${S.clock}.webp" alt=""><figcaption>You picked, ${S.sure}% sure</figcaption></figure>${ok?'':'<figure class="real"><img src="art/clocklines.webp" alt=""><figcaption>The real one</figcaption></figure>'}</div>
        <p class="lede">${ok?(high?'Sure and right this time. But the feeling came before you checked, and it would have felt the same if you were wrong.':'Right, and you weren’t sure. The feeling and the fact don’t always travel together.'):high?'You were fairly sure. That feeling was real, but it wasn’t a check. Seeing something often isn’t the same as looking at it.':'You had your doubts, and they were fair. Seeing something often isn’t the same as looking at it.'}</p>`+dock('Why does that happen?');go().onclick=next
    },
    ()=>{
      main.className='battleMiddle wide'
      main.innerHTML=head(esc(L.idea))+`<div class="jars" style="--f:0"><div class="jar a"><i></i><b>Details that still match</b></div><div class="jar b"><i></i><b>How sure people feel</b></div></div><div class="gauge estimate small"><div class="slider glass"><input type="range" min="0" max="100" value="0" aria-label="Time passing"></div><div class="ends"><span>The next day</span><span>Months later</span></div></div><p class="lede">This is what happened with memories of a shocking news day. Drag the time along. This shows the pattern, not exact numbers.</p>${how()}`+dock('Use the idea')
      $('input',main).oninput=e=>$('.jars',main).style.setProperty('--f',e.target.value/100);go().onclick=next
    },
    ...L.play.slice(2).map(q=>question(q)),
    keep('<div class="in solo"><img src="art/clocklines.webp" alt=""></div>'),
  ],

  // ---- 5. The Detail That Slipped In ----
  'mind1.5':()=>[
    opening('The Detail That Slipped In','You hear a crash from the study. You get there first.',roomOf(['clock','kite','lamp','batonly']),'Go in'),
    page(head('What happened here?','Have a good look. There’s no timer.')+`<div class="view">${roomOf(['clock','kite','lamp','batonly','broken','ballred'],'','The study. A plant pot lies broken on the rug, with a red cricket ball beside it.')}</div>`,'I’ve seen enough'),
    page(head('Dash writes it down','Read Dash’s note about the accident.')+'<div class="pad jotted"><img src="art/notepad.webp" alt=""><p>I was in the kitchen when I heard it. The pot had fallen off the shelf and broken. There was soil on the rug, and the blue ball had stopped next to it. The window was shut. I’ll buy a new pot on Saturday.</p></div>','I’ve read it'),
    ()=>{
      main.className='battleMiddle wide'
      main.innerHTML=head('What did you see on the rug?','Think of the room itself. Which ball was beside the pot? This part isn’t scored.')+`<div class="things pairup">${['biggreen','bigblue','bigyellow','bigred'].map(n=>`<button type="button" class="item" aria-pressed="${S.ball===n}" data-n="${n}"><img src="art/${n}.webp" alt="">${BALLS[n]}</button>`).join('')}</div>`+dock('Go back and check',!S.ball)
      const b=$$('.item',main);b.forEach(x=>x.onclick=()=>{S.ball=x.dataset.n;b.forEach(y=>y.setAttribute('aria-pressed',y===x));go().disabled=false});go().onclick=next
    },
    ()=>{
      const ok=S.ball==='bigred',blue=S.ball==='bigblue'
      main.innerHTML=head(ok?'Red it was':'The ball was red')+`<div class="view">${roomOf(['clock','kite','lamp','batonly','broken','ballred'],`<i class="ring" style="${at('ballred',2.4)};--n:0"></i>`,'The study again, with a red ball beside the broken pot.')}</div><p class="lede">${blue?'“The blue ball” was only in Dash’s note. One small word, and it got into your picture of the room.':ok?'Dash’s note said “the blue ball”. You kept your own picture. With more time in between, that gets harder.':'Dash’s note said “the blue ball”, which can blur what you saw, even if you don’t pick blue.'}</p>`+dock('Why does that happen?');go().onclick=next
    },
    ()=>{
      let told_=false
      const draw=()=>{main.innerHTML=head(esc(L.idea))+`<div class="view">${roomOf(['clock','kite','lamp','batonly','broken',told_?'ballblue':'ballred'])}<span class="tag l">${told_?'What you may remember':'What you saw'}</span></div><button type="button" class="switch" aria-pressed="${told_}">${told_?'Take Dash’s note away':'Add Dash’s note'}</button><p class="lede">Things you hear <b>afterwards</b> can join what you saw. Your memory doesn’t mark which part came later.</p>${how()}`+dock('Use the idea')
        $('.switch',main).onclick=()=>{told_=!told_;draw();$('.switch',main).focus()};go().onclick=next};draw()
    },
    ...L.play.slice(2).map(q=>question(q)),
    keep(`<div class="in low">${roomOf(['clock','kite','lamp','batonly','broken','ballred'])}</div>`),
  ],

  // ---- 6. The Case of the Missing Laddoos ----
  'mind1.6':()=>[
    opening('The Case of the Missing Laddoos','At four, Dash’s steel box was full. By five it’s empty. Dash wants the thief found.',roomOf([...ROOM,'emptybox'],dash),'Take the case'),
    ()=>{
      const SAID=[['Tara','“Just the box, with the usual teacup beside it.”'],['Yusuf','“The delivery note said laddoo.” The note reads: round, sweet, ghee, festival.'],['Wangchuk','“A cat was about. Now, was it the guard who told me, or the radio?”'],['Leela','“I saw a stranger in a scarf.” Later, after talking to Yusuf: “A green scarf.”'],['Dash','“I never touched them. I’m completely sure.”']]
      const heard=new Set(S.heard??=[]);main.className='battleMiddle wide'
      main.innerHTML=head('Hear all five statements','Tap a name to listen.')+`<div class="quote quotes">${SAID.map(([n,t],i)=>`<button type="button" class="option" aria-expanded="${heard.has(i)}"><span><b>${n}</b><span class="strand"${heard.has(i)?'':' hidden'}>${t}</span></span></button>`).join('')}</div>`+dock('Look round the room',heard.size<5)
      $$('.option',main).forEach((b,i)=>b.onclick=()=>{heard.add(i);S.heard=[...heard];b.setAttribute('aria-expanded',true);$('.strand',b).hidden=false;go().disabled=heard.size<5});go().onclick=next
    },
    ()=>{
      const ITEMS={kite:'A kite. It has been on that wall since lesson 1.',clock:'The clock works. It can’t say who was here.',bat:'The bat hasn’t moved.',lamp:'The lamp is on, as it always is.',plant:'The plant is where it should be.',emptybox:'Empty. It proves they’re gone, not who took them.'}
      main.innerHTML=head('Find something left behind','Five people have told you things. Look for a clue that isn’t a memory.')+`<div class="view hunt">${roomOf([...ROOM,'emptybox','feather'],Object.keys({...ITEMS,feather:1}).map(n=>`<button data-n="${n}" style="${at(n,1)}" aria-label="${{emptybox:'Steel box',feather:'Something orange on the rug',bat:'Cricket bat'}[n]??NAMES[n]}"></button>`).join(''))}</div><div class="after" aria-live="polite"></div>`+dock('Continue',true)
      $$('.hunt button',main).forEach(b=>b.onclick=()=>{const n=b.dataset.n
        if(n!=='feather'){$('.after',main).innerHTML=told(false,'Not much help',ITEMS[n]);return}
        $$('.hunt button',main).forEach(x=>x.disabled=true);b.insertAdjacentHTML('afterend',`<i class="ring" style="${at('feather',1.5)};--n:0"></i>`)
        settle(told(true,'An orange feather','Interesting. But this is Dash’s own study, so it could have dropped on any day.'))})
    },
    ()=>{
      const WHO=['Dash','The stranger in the scarf','The cat','One of the four witnesses'];main.className='battleMiddle wide'
      main.innerHTML=head('Who ate the laddoos?','Make your guess. This part isn’t scored.')+`<div class="quote">${WHO.map((w,i)=>`<button type="button" class="option" aria-pressed="${S.who===i}">${w}</button>`).join('')}</div>`+dock('Check the camera',S.who===undefined)
      const b=$$('.option',main);b.forEach((x,i)=>x.onclick=()=>{S.who=i;b.forEach(y=>y.setAttribute('aria-pressed',y===x));go().disabled=false});go().onclick=next
    },
    ()=>{
      main.innerHTML=head(S.who===0?'You had it. It was Dash':'It was Dash','The camera on the shelf took this at 4:20.')+`<div class="photo"><div><img src="art/q/mind1.6.2.webp" alt="Dash’s desk at 4:20. A steel box with three laddoos left, an open book, and an orange wing holding a laddoo. No teacup."></div></div><p class="lede">No teacup, no cat, no stranger. Dash was reading and ate them without noticing. Nobody lied, not even Dash: you had <b>five honest memories and one photo</b>.</p>`+dock('Work out what went wrong');go().onclick=next
    },
    ...L.play.map((q,i)=>question(q,{kicker:i<4?'What went wrong?':''})),
    keep('<div class="in solo"><img src="art/laddoos.webp" alt=""></div>'),
  ],
}

/** Cards to sort into two piles. a and b: [name, small print, said when right, said when wrong]. */
function sorting(title,say,a,b,cards){return()=>{
  main.className='battleMiddle wide';let i=0,right=0
  main.innerHTML=head(title,say)+`<div class="deck"></div><div class="after" aria-live="polite"></div><div class="piles">${[['a',a],['b',b]].map(([k,p])=>`<button type="button" class="pile ${k}" data-p="${k}">${p[0]}<small>${p[1]}</small></button>`).join('')}</div>`
  const deck=$('.deck',main),after=$('.after',main),box=$('.piles',main),piles=$$('.pile',main)
  const deal=()=>{deck.innerHTML=(i<cards.length-1?'<div class="card next" aria-hidden="true"></div>':'')+`<div class="card" role="status">${cards[i][0]}</div>`};deal()
  piles.forEach(p=>p.onclick=()=>{
    const [,k,text]=cards[i],good=p.dataset.p===k,said=k==='a'?a:b;right+=good;i++
    deck.lastElementChild.classList.add(k==='a'?'toL':'toR');box.style.display='none'
    if(i===cards.length){S.used.sort=right===cards.length;marks[step]=S.used.sort}
    settle(told(good,said[good?2:3],text),i<cards.length?'Next card':'Continue',()=>{if(i===cards.length)return next();after.innerHTML='';box.style.display='';deal();piles[0].focus({preventScroll:true})})
  })
}}
