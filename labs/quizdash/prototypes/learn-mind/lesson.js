// A playable trial of the new Learn lesson. Nothing is saved or sent. Add #4 to the address to open the fourth screen.
const PLACE={lamp:[17.42,40.96,15.09,19.02],clock:[4.96,14.5,15.74,15.89],kite:[71.94,4.66,18.29,31.27],plant:[84.4,28.57,12.68,12.39],bat:[80.76,50.22,14.94,38.85],books:[75.87,31.85,11.44,9.33],pencils:[63.56,44.53,7.14,14.72],steam:[75,26.46,6.63,10.57]}
const NAMES={clock:'Clock',books:'Books',kite:'Kite',umbrella:'Umbrella',pencils:'Pencils',lamp:'Lamp',bat:'Cricket bat',plant:'Plant'}
const REAL=['clock','kite','plant','lamp','bat'],main=document.querySelector('main'),bar=document.querySelector('.bar'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches
const at=(n,grow=0)=>{const [x,y,w,h]=PLACE[n];return `left:${x-grow}%;top:${y-grow}%;width:${w+grow*2}%;height:${h+grow*2}%`}
const layer=(n,cls='')=>`<img src="art/${n}.webp" alt="" class="${n} ${cls}" style="${at(n)}">`
const things=REAL.map(n=>layer(n)).join(''),room=(extra='',alt='A study with a desk, a chair and a window')=>`<img src="art/room.webp" class="full" alt="${alt}">${things}${extra}`
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1)
const low=n=>NAMES[n].toLowerCase(),picked=new Set(),used=[]
let step=0
const told=(good,title,text)=>`<div class="told ${good?'good':'miss'}" role="status"><b>${title}</b><p>${text}</p></div>`
const dock=(label,off)=>`<div class="dock"><button class="go"${off?' disabled':''}>${label}</button></div>`
const go=()=>main.querySelector('.go')

const screens=[
  function open(){
    main.innerHTML=`<h1 tabindex="-1">The Room You Remember</h1><p class="say">Dash has to step out. Wait in the study and have a look around.</p>
      <div class="scene">${room('<img src="art/dash-3d.webp" alt="Dash" class="dash">')}</div>${dock('Look around')}`
    go().onclick=()=>{main.querySelector('.scene').classList.add('away');go().disabled=true;setTimeout(next,calm?0:700)}
  },
  function look(){
    main.innerHTML=`<h1 tabindex="-1">Take it all in</h1><p class="say">There’s no timer. Leave when you’re ready.</p><div class="scene">${room('','A study. On the wall, a red clock and a kite with a tail. On a shelf, a small framed picture and a plant. On the desk, a green lamp, a steel tiffin box and a mug. A cricket bat and ball are on the right.')}</div>${dock('I’ve seen enough')}`
    go().onclick=next
  },
  function recall(){
    picked.clear();main.classList.add('wide')
    main.innerHTML=`<h1 tabindex="-1">What was in the room?</h1><p class="say">Tap everything you remember. This part isn’t scored.</p>
      <div class="things">${Object.keys(NAMES).map(n=>`<button class="thing" aria-pressed="false" data-n="${n}"><img src="art/${n}.webp" alt="">${NAMES[n]}</button>`).join('')}</div>${dock('Go back and check',true)}`
    main.querySelectorAll('.thing').forEach(b=>b.onclick=()=>{const n=b.dataset.n,on=!picked.has(n);on?picked.add(n):picked.delete(n);b.setAttribute('aria-pressed',on);go().disabled=!picked.size})
    go().onclick=next
  },
  function reveal(){
    const added=[...picked].filter(n=>!REAL.includes(n)),right=REAL.filter(n=>picked.has(n)),lure=added.filter(n=>n!=='umbrella')
    const marks=right.map((n,i)=>`<i class="mark" style="${at(n,1)};--n:${i}"></i>`).join('')+lure.map((n,i)=>`<i class="mark not" style="${at(n,1)};--n:${right.length+i}"></i>${layer(n,'ghost')}`).join('')
    const title=added.length?`There ${added.length===1&&added[0]==='umbrella'?'was no umbrella':'were no '+added.map(n=>n==='umbrella'?'umbrellas':low(n)).join(' or ').replace(/ or (?=.* or )/g,', ')}`:'You added nothing'
    const text=lure.length?`A study usually has ${list(lure.map(low))}, so your mind put ${lure.length>1?'them':'some'} in. In a 1981 experiment, 9 of 30 people remembered books from an office that had none.`
      :added.length?'That one was a guess. The usual trap is something a study is expected to have, such as books. In a 1981 experiment, 9 of 30 people remembered books from an office that had none.'
      :'Books and pencils weren’t there, and you didn’t fall for them. In a 1981 experiment, 9 of 30 people remembered books from an office that had none.'
    main.innerHTML=`<h1 tabindex="-1">${title}</h1><div class="scene">${room(marks,`The study again. You remembered ${list(right.map(low))||'none of the real things'}.`)}</div>
      <div class="key">${right.length?'<span>You remembered</span>':''}${lure.length?'<span class="add">Your mind added</span>':''}</div><p class="say">${text}</p>${dock('Why does that happen?')}`
    go().onclick=next
  },
  function idea(){
    main.innerHTML=`<h1 tabindex="-1">Memory rebuilds. It doesn’t replay.</h1>
      <div class="scene wipe" style="--at:62%">${room()}<div class="mind"><img src="art/room.webp" class="tint" alt="">${things}${layer('books')}${layer('pencils')}</div><span class="tag l">What was there</span><span class="tag r">What you rebuild</span><i class="line"></i><input type="range" min="4" max="96" value="62" aria-label="Compare the room with the remembered room"></div>
      <p class="say">You keep a few real pieces. Your mind fills the gaps with <b>what is usually there</b>, and both feel just as real. Drag to compare.</p>${dock('Try it somewhere new')}`
    const w=main.querySelector('.wipe'),r=w.querySelector('input'),set=()=>{w.style.setProperty('--at',r.value+'%');w.querySelector('.l').style.opacity=r.value<40?0:1;w.querySelector('.r').style.opacity=r.value>58?0:1};r.oninput=set;set()
    go().onclick=next
  },
  function stall(){
    main.classList.add('stall')
    const lines=[['Three jars of biscuits',0],['A tray of tea glasses',1],['A blue kettle',0],['A can of milk',1]],on=new Set()
    main.innerHTML=`<h1 tabindex="-1">Which two did Dash’s mind add?</h1><p class="say">Dash told you about this chai stall from memory.</p>
      <div class="scene"><img src="art/stall.webp" class="full" alt="A chai stall with a striped awning. On the counter are three jars of biscuits and a blue kettle on a stove. A green bench stands in front.">${layer('steam')}</div>
      <div class="quote">${lines.map(([t],i)=>`<button class="pick" aria-pressed="false" data-i="${i}">${t}</button>`).join('')}</div><div class="after"></div>${dock('Check',true)}`
    const b=[...main.querySelectorAll('.pick')]
    b.forEach((x,i)=>x.onclick=()=>{on.has(i)?on.delete(i):on.size<2&&on.add(i);b.forEach((y,j)=>y.setAttribute('aria-pressed',on.has(j)));go().disabled=on.size!==2})
    go().onclick=()=>{
      const good=[...on].every(i=>lines[i][1]);used.push(good)
      b.forEach((x,i)=>{x.disabled=true;x.removeAttribute('aria-pressed');x.classList.add(lines[i][1]?'yes':on.has(i)?'no':'quiet')})
      const wrong=[...on].find(i=>!lines[i][1])
      settle(told(good,good?'You spotted both':'Look again',good?'Chai stalls nearly always have glasses and milk, so nobody notices they’re missing.':`${lines[wrong][0]} ${wrong===0?'are':'is'} on the counter. The glasses and the milk aren’t. They’re so usual that they’re easy to “see”.`))
    }
  },
  function sort(){
    main.classList.add('wide')
    const cards=[['A photo from that day','b','A photo doesn’t fill its own gaps. It only shows one angle, though.'],['A story told at every family dinner','a','Each telling can add a detail, and the new version is what gets remembered.'],['“It was years ago, but I’m certain”','a','Feeling sure isn’t proof. Rebuilt details can feel exactly like real ones.'],['Notes written an hour later','b','Written early, before the gaps had much time to fill.']]
    let i=0,right=0
    main.innerHTML=`<h1 tabindex="-1">How far would you trust it?</h1><p class="say">You want to know what really happened.</p><div class="deck"></div><div class="after" aria-live="polite"></div>
      <div class="piles"><button class="pile a" data-p="a">Check it first<small>Gaps may be filled</small></button><button class="pile b" data-p="b">A good record<small>Made early</small></button></div>`
    const deck=main.querySelector('.deck'),after=main.querySelector('.after'),piles=[...main.querySelectorAll('.pile')]
    const deal=()=>{deck.innerHTML=(i<cards.length-1?'<div class="card next" aria-hidden="true"></div>':'')+`<div class="card" role="status">${cards[i][0]}</div>`}
    deal()
    piles.forEach(p=>p.onclick=()=>{
      const good=p.dataset.p===cards[i][1];right+=good;piles.forEach(x=>x.disabled=true)
      deck.lastElementChild.classList.add(cards[i][1]==='a'?'toL':'toR')
      piles.find(x=>x.dataset.p===cards[i][1]).animate(calm?[]:[{scale:1},{scale:1.07},{scale:1}],{duration:450,delay:200,easing:'ease-out'})
      const text=cards[i][2];i++
      after.innerHTML=told(good,cards[i-1][1]==='a'?(good?'Yes, check it first':'Better to check this first'):good?'Yes, a good record':'This one is a good record',text)
      main.querySelector('.piles').hidden=true;main.querySelector('.piles').style.display='none'
      if(i===cards.length)used.push(right===cards.length)
      after.insertAdjacentHTML('afterend',dock(i<cards.length?'Next card':'Continue'));go().focus({preventScroll:true})
      go().onclick=()=>{if(i===cards.length)return next();main.querySelector('.dock').remove();after.innerHTML='';const q=main.querySelector('.piles');q.hidden=false;q.style.display='';piles.forEach(x=>x.disabled=false);deal();piles[0].focus({preventScroll:true})}
    })
  },
  function real(){
    main.classList.add('wide')
    const o=[['Go with whoever feels more certain','Feeling certain comes with rebuilt memories too. It can’t settle this.'],['Look for photos from the day','A photo was made at the time, so nobody’s mind has had a chance to add to it.'],['Go with whoever is older','Age doesn’t help here. Older memories have had just as long to be rebuilt.'],['Decide that one of you is lying','You can both be honest and both be wrong. Added details feel real.']]
    main.innerHTML=`<h1 tabindex="-1">You and your sister remember the same wedding differently</h1><p class="say">Both of you are sure. What’s the best next step?</p><div class="quote">${o.map(([t],i)=>`<button class="pick" data-i="${i}">${t}</button>`).join('')}</div><div class="after"></div>${dock('Finish',true)}`
    const b=[...main.querySelectorAll('.pick')]
    b.forEach((x,i)=>x.onclick=()=>{const good=i===1;used.push(good);b.forEach((y,j)=>{y.disabled=true;y.classList.add(j===1?'yes':j===i?'no':'quiet')});settle(told(good,good?'That settles it kindly':'Not the best way',o[i][1]+(good?'':' Photos from the day would tell you more.')))})
  },
  function keep(){
    const n=used.slice(-3).filter(Boolean).length
    main.innerHTML=`<h1 tabindex="-1">One idea to keep</h1>
      <div class="keep"><div class="scene"><div class="in">${room(layer('books')+layer('pencils'))}</div></div><h2>Memory rebuilds. It doesn’t replay.</h2><p>When a detail matters, look for something made at the time.</p></div>
      <div class="today"><b>Try it today</b>Name five things on your kitchen shelf without looking. Then go and check what your mind added.</div>
      <p class="say">${n===3?'You used the idea right all three times.':n?`You used the idea right ${n===1?'once':'twice'} out of three. It comes back tomorrow, with a new place.`:'This one comes back tomorrow, with a new place.'}</p>
      ${dock('Play it again')}<p class="src">Based on <a href="https://doi.org/10.1016/0010-0285(81)90008-6" target="_blank" rel="noreferrer">Brewer and Treyens, 1981</a></p>`
    go().onclick=()=>show(0)
  },
]
/** After an answer: the reason, and the button that waits for the player. */
function settle(html){const a=main.querySelector('.after');a.innerHTML=html;const g=go();g.disabled=false;if(g.textContent==='Check')g.textContent='Continue';g.onclick=next;g.focus({preventScroll:true});a.scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'})}
function show(n){step=n;if(!n)used.length=0;main.className='';screens[n]();bar.innerHTML=screens.map((_,i)=>`<i class="${i<n?'on':''}"></i>`).join('');requestAnimationFrame(()=>requestAnimationFrame(()=>bar.children[n]?.classList.add('on')));bar.setAttribute('aria-label',`Screen ${n+1} of ${screens.length}`);scrollTo(0,0);main.querySelector('h1').focus({preventScroll:true})}
const next=()=>show(Math.min(step+1,screens.length-1))
document.querySelector('.close').onclick=()=>show(0)
for(const n of ['stall','umbrella','books','pencils'])new Image().src=`art/${n}.webp`
show(Math.min(Math.max((+location.hash.slice(1)||1)-1,0),screens.length-1))
