// Unit 3 of Big Questions, What Is Real?: a boatyard by a river. Only the six questions of a lesson are scored.
import {$,$$,main,S,L,calm,dock,esc,go,head,next,page,save} from './core.js'
import {how} from './unit1.js'
import {wide} from './unit4.js'
import {either,where,pick} from './big.js'
import {view,ask,idea,sort} from './big2.js'

const top=(n,cls='',css='')=>`<img src="/art/big/${n}.webp" alt="" class="full ${cls}" style="${css}">`
/** From the drawing's 400 units to the part of it the app shows. */
const pct=v=>(v-4)/3.92
/** A row of tries. Each is [label, what happens]; the way on opens when all have been tried. */
const tries=(title,lede,picture,list,key,label,act)=>()=>{
  const seen=new Set(S[key]??[])
  main.innerHTML=head(title,lede)+picture()+`<div class="helps6 tests2">${list.map(([t])=>`<button type="button" class="switch" aria-pressed="false">${t}</button>`).join('')}</div><p class="lede said1" aria-live="polite"></p>`+dock(label,seen.size<list.length)
  const b=$$('.tests2 .switch',main)
  b.forEach((x,n)=>x.onclick=()=>{seen.add(n);S[key]=[...seen];save();b.forEach((y,i)=>y.setAttribute('aria-pressed',i===n));$('.said1',main).innerHTML=list[n][1];go().disabled=seen.size<list.length;act(n,seen)})
  seen.forEach(n=>act(n,seen,true));go().onclick=next
}
const choose=(title,lede,picture,pairs,key='first',after)=>()=>{main.innerHTML=head(title,lede)+picture()+'<div class="quote pairup"></div>';either(Object.entries(pairs),k=>{S[key]=k;next()});after?.()}

// ---- 1. the boat ----
const BOAT='An old wooden boat on stands beside a river',TWO='A boat with bright new planks on the water, and one made of old grey planks on the shore',SAME={yes:'Yes, the same boat',no:'No, a new boat'}
/** Each plank, as prototypes/learn-mind/boat-things.js draws it: [row, first column, last column]. */
const PLANKS=[0,1,2,3].flatMap(j=>(j%2?[0,1,3,5,7,8]:[0,2,4,6,8]).slice(0,-1).map((c,i,a)=>[j,c,a[i+1]??8])),ORDER=PLANKS.map((_,i)=>i*7%PLANKS.length)
const rise=(a,j)=>(Math.abs(a)/171)**3*-(30-j*5),plank=([j,from,to])=>{const at=(c,d)=>{const a=-171+c*42.75;return `${201+a} ${239+j*21+d+rise(a,j)-(j||d?0:16)}`},n=to-from+1,run=g=>Array.from({length:n},(_,k)=>g(k)).join('L');return `M${run(k=>at(from+k,0))}L${run(k=>at(to-k,21))}Z`}
const repaired=n=>ORDER.slice(0,n).map(i=>plank(PLANKS[i])).join('')
const newPlanks='<svg class="full planks3" viewBox="4 4 392 392" aria-hidden="true"><clipPath id="new3"><path d=""/></clipPath><image href="/art/big/boatnew.webp" x="4" y="4" width="392" height="392" clip-path="url(#new3)"/></svg>'

// ---- 2. the river ----
const RIVER='Someone stands on the sand and looks out over a wide blue river',flow=calm=>top('in/drift',calm?'':'drift3')+(calm?'':top('in/drift','drift3 late3')),SAMER={yes:'Yes, the same river',no:'No, a new river'}
const LASTS=[
  ['A candle flame','flow','It burns new wax all the time. Stop that, and it’s gone.'],
  ['A clay brick','put','It just sits there. Nothing has to come or go.'],
  ['A queue at a ticket window','flow','People leave at the front and join at the back.'],
  ['A brass key','put','It keeps the same metal for years.'],
]

// ---- 3. behind the sheet ----
const SHEET='A big blue sheet with four round holes, hung between two poles',WHOLE='An elephant with a pink cloth on its back, standing by the river',HOLES=[[100,322],[248,168],[166,228],[44,236]]
const peep=on=>HOLES.map(([x,y],i)=>`<img src="/art/big/elephant.webp" alt="" class="full peep3 ${on.has(i)?'open3':''}" style="--at:${pct(x)}% ${pct(y)}%">`).join('')
const FRIENDS=[['Joseph','“It’s a <b>pillar</b>. Thick and round.”'],['Farah','“It’s a <b>fan</b>. Wide and flat.”'],['Tenzin','“It’s a <b>wall</b>. It goes on and on.”'],['Meher','“It’s a <b>rope</b>, with a brush at the end.”']]
const CLAIMS=[
  ['“From here, it’s like a pillar.”','side','Joseph names the side. From that hole, it’s true.'],
  ['“It’s a pillar, and nothing else.”','false','Now one part is taken for the whole.'],
  ['“Seen through my hole, it’s like a fan.”','side','That’s the ear, and it’s described well.'],
  ['“There’s nothing behind the sheet.”','false','No hole shows that. Many sides doesn’t mean anything goes.'],
]

// ---- 4. the red boat ----
const REDB='A bright red boat on the river in sunshine',RED={yes:'Yes, it’s still red',no:'No, not in the dark'},red=(alt=REDB,cls='')=>view('redboat',alt,top('in/sun3','sun3'),cls)
/** `v` runs from 0 at noon to 1 at midnight. The sun sinks and is gone by dusk. */
const nightfall=v=>{$$('.view img',main).forEach(i=>i.style.filter=`saturate(${1-v*.93}) brightness(${1-v*.68})`);Object.assign($('.sun3',main).style,{transform:`translateY(${v*24}%)`,opacity:Math.max(0,1-v*1.7)})}
const WHOSE=[
  ['The length of the boat','thing','Locke: it’s the same length, whoever looks.'],
  ['The smell of the paint','us','Locke: with no nose about, there’s no smell, only tiny bits in the air.'],
  ['The number of seats','thing','Locke: you could count them by eye or by hand.'],
  ['How warm the wood feels','us','Locke: it can feel warm to one hand and cool to the other.'],
]

// ---- 5. carrom ----
const BOARD='A carrom board from above, with a striker and one dark coin',carrom=()=>view('carrom',BOARD,top('in/striker','striker3')+top('in/carromcoin','coin3')),POT='A wet clay pot on a potter’s wheel, with a lump of clay beside it',CLAY={in:'Yes, hidden in it',new:'No, the pot is new'}
const by=(x,y,o={})=>({transform:`translate(${x/3.92}%,${y/3.92}%)`,...o})
/** [striker, coin] for each way the shot could go. */
const SHOTS={hit:[[by(0,0),by(86,-86)],[by(0,0),by(122,-122),by(122,-122,{opacity:0})]],still:[[by(0,0),by(86,-86)],[by(0,0),by(0,0)]],back:[[by(0,0),by(86,-86),by(-10,10)],[by(0,0),by(0,0)]],odd:[[by(0,0),by(86,-86)],[by(0,0),by(-120,-20)]]}
const shoot=name=>{const [a,b]=SHOTS[name],s=$('.striker3',main),c=$('.coin3',main);[s,c].forEach(x=>x.getAnimations().forEach(y=>y.cancel()));const t=calm?1:380;s.animate(a,{duration:t*(a.length-1),easing:'linear',fill:'forwards'});return c.animate(b,{duration:t*1.6,delay:t,easing:'ease-out',fill:'both'}).finished.catch(()=>{})}
const INSTEAD=[['Both stop','You can picture it. Nothing in your head goes wrong.','still'],['It bounces back','That’s easy to picture too.','back'],['The coin goes left','Odd, but you can see it in your mind.','odd']]

// ---- 6. the box ----
const BOX='A wooden box, nailed shut and locked, on a wooden deck by the river',box=()=>view('yard3',BOX,top('in/crate3','box3')+top('in/magnet3','magnet3')),THERE={yes:'Yes, it’s really there',works:'I only know it works'}
const TESTS=[['Tilt it','Something <b>rolls</b>, then knocks against the side.'],['Shake it','<b>One</b> thud each time. So there’s one thing, not many.'],['Hold a magnet to it','It <b>drags along the wall</b> after the magnet.']]
const poke=n=>{const v=$('.view',main),MOVE=[[{transform:'none'},{transform:'rotate(-9deg)'},{transform:'rotate(-9deg)'},{transform:'none'}],[0,-2,2,-2,2,-1,0].map(x=>({transform:`translate(${x}%)`})),[{transform:'none'},{transform:'translate(-.8%)'},{transform:'none'}]];v.dataset.test=n;if(!calm)$('.box3',v).animate(MOVE[n],{duration:[1300,600,500][n],easing:'ease-in-out'})}
const OLD=[
  ['Heat is an invisible fluid that flows from hot things to cold ones.','dropped','It explained a great deal, and was still dropped in the 1800s.'],
  ['Everything is made of atoms, too small for any eye.','kept','Many doubted it. Tiny grains jiggling in water helped to win them over.'],
  ['The wind is moving air, though nobody can see air.','kept','One simple idea explains sails, kites and cool cheeks.'],
]

export const BIG3={
  // ---- 1. The Boat With New Planks ----
  'big3.1':()=>[
    ()=>{
      const all=PLANKS.length
      main.innerHTML=head('Mend the boat','Swap the rotten planks for new ones. Slide until the last one is done.')+view('boatold',BOAT,newPlanks)+`<div class="gauge estimate small"><output class="real2" aria-live="polite"></output><div class="slider glass"><input type="range" min="0" max="${all}" value="0" aria-label="Planks changed"></div><div class="ends"><span>All old</span><span>All new</span></div></div>`+dock('That’s the last one',true)
      const r=$('input',main),set=()=>{$('#new3 path',main).setAttribute('d',repaired(+r.value));$('.real2',main).textContent=`${r.value} of ${all} planks are new`;if(+r.value>=all)go().disabled=false}
      r.oninput=set;set();go().onclick=next
    },
    choose('Is it still the same boat?','Meher sailed it all along. Not one old plank is left.',()=>view('boatnew','The same boat, now with bright new planks'),SAME),
    ()=>{
      main.innerHTML=head('But somebody kept the old planks','They’ve built them into a boat again. So which one is Meher’s <b>first</b> boat?')+view('twoboats',TWO)+'<div class="quote four1"></div>'
      either([['new','The mended one'],['old','The one of old planks'],['both','Both of them'],['none','Neither of them']],k=>{S.pick=k;next()})
    },
    ()=>idea(view('twoboats',TWO,'','talk1'),[
      ['History','The mended boat is the first one. It was never out of use, whatever it’s made of.','<b>But:</b> then the very same wood, in the same shape, isn’t the same boat.'],
      ['Matter','The boat of old planks is the first one. Every piece of the first boat is in it.','<b>But:</b> then one new plank already gives you a different boat.'],
      ['It depends','“Same” has more than one meaning. Say which one you mean, and the puzzle gets smaller.','<b>But:</b> who gets to sail it home? Sometimes we have to choose.'],
    ],{new:0,both:2,none:2,old:1}[S.pick]??0)(),
    ...ask(),
    where(()=>({...SAME,depends:'It depends what “same” means'}),()=>view('boatnew','The boat with its new planks','','spare1')),
    ()=>page(head(S.now===S.first?'You kept your answer':'You changed your answer',S.now==='depends'?'Then you owe us one more thing: which “same” matters when it’s your boat?':S.now==='yes'?'So for you, a thing can outlive all of its parts. What about a person?':'So for you, the parts matter. How many new planks were too many?')+view('twoboats',TWO),'Finish')(),
  ],

  // ---- 2. The Same River Twice ----
  'big3.2':()=>[
    page(head('Put one foot in','Watch what floats past while you stand there.')+view('riverside',RIVER,flow(calm)),'Step out again'),
    page(head('Now step in again','The water you touched is already far down the river. This is new water.')+view('riverside',RIVER,flow(calm)),'I’m in'),
    choose('Is it the same river?','You stepped in twice.',()=>view('riverside',RIVER,flow(calm)),SAMER),
    ...sort('How does it last?',{flow:'By changing',put:'By staying put'},LASTS,'lasts','And the river?','A river is like the flame and the queue. Stop the flow, and there’s no river.'),
    ()=>idea(view('riverside',RIVER,flow(calm),'talk1'),[
      ['Heraclitus','The rivers are the same, and the waters are always other. A river lasts because it flows.','<b>But:</b> what is “the river”, if it isn’t the water?'],
      ['Buddhist moments','Everything lasts only a moment, and leads to the next. “The river” is our name for the chain.','<b>But:</b> then who is it that stepped in twice?'],
      ['Cratylus','You can’t step into the same river even once. It changes while your foot goes down.','<b>But:</b> then what are we even talking about?'],
    ],S.first==='yes'?0:1)(),
    ...ask(),
    where(()=>({...SAMER,flow:'The same, because it flows'}),()=>view('riverside',RIVER,flow(calm),'spare1')),
    ()=>page(head(S.now===S.first?'You kept your answer':'You changed your answer',S.now==='flow'?'That’s close to the line scholars trust most: the same rivers, and other waters.':S.now==='no'?'Then try it on yourself. Your body keeps taking in new matter too.':'Now you can say what stays, even though the water doesn’t.')+view('riverside',RIVER,flow(calm)),'Finish')(),
  ],

  // ---- 3. One Elephant, Many Stories ----
  'big3.3':()=>[
    choose('What’s behind the sheet?','You get one hole. Take a guess.',()=>view('sheet',SHEET,peep(new Set([0]))),{pillar:'A pillar',tree:'A tree trunk'}),
    tries('Your friends look too','Ask all four what they see.',()=>view('sheet',SHEET,peep(new Set([0]))),FRIENDS,'friends','Take the sheet down',n=>$$('.peep3',main)[n].classList.add('open3')),
    page(head('It’s an elephant','Every one of them saw something real. Nobody saw all of it.')+view('elephant',WHOLE),'So who was right?'),
    ...sort('Is this claim all right?',{side:'True from one side',false:'False'},CLAIMS,'claims','How do you say it well?','The first and third say where they’re looking from. That small step is the Jain idea.'),
    ()=>{
      const V=[
        ['Many sides','Real things have many sides. Each true claim shows one of them. Jain thinkers call this anekantavada.','<b>So:</b> when you disagree, first ask, “Where are you looking from?”','elephant',WHOLE],
        ['In one way','A new pot: in one way it was there before, as clay. In one way it wasn’t, as a pot.','<b>So:</b> two claims that seem to clash can both be true.','potter',POT],
        ['The worry','If every view is partial, is this one partial too?','<b>Perhaps:</b> and it may still be a good way to hold a view.','sheet',SHEET],
      ]
      wide(head(esc(L.idea))+`<div class="swap2"></div><div class="helps6">${V.map(([t])=>`<button type="button" class="switch">${t}</button>`).join('')}</div><div class="broke6 says8" aria-live="polite"></div>${how()}`+dock('Test your reasoning'))
      pick('.helps6 .switch',n=>{const [,a,b,image,alt]=V[n];$('.swap2',main).innerHTML=view(image,alt,'','talk1');$('.says8',main).innerHTML=`<p>${a}</p><p class="hard8">${b}</p>`})
    },
    ...ask(),
  ],

  // ---- 4. Is Colour Out There? ----
  'big3.4':()=>[
    ()=>{
      main.innerHTML=head('Watch the sun go down','Keep an eye on the red.')+red()+'<div class="gauge estimate small"><div class="slider glass"><input type="range" min="0" max="100" value="0" aria-label="Time of day"></div><div class="ends"><span>Noon</span><span>Midnight</span></div></div>'+dock('Where did the red go?',true)
      const r=$('input',main);r.oninput=()=>{nightfall(r.value/100);if(+r.value>=96)go().disabled=false};go().onclick=next
    },
    choose('Is the boat still red?','It’s midnight. Nobody has touched the paint.',()=>red('The same boat at midnight. It looks grey'),RED,'first',()=>nightfall(1)),
    ...sort('In the boat, or in us?',{thing:'In the boat',us:'Needs someone'},WHOSE,'whose','What about the red?','That’s where Locke draws the line. For him, colour belongs with smell and warmth.'),
    ()=>idea(red(REDB,'talk1'),[
      ['Locke','Shape and size are in the boat. Red is what the boat does to your eyes, when there’s light.','<b>But:</b> the shape you see changes too, as you walk round it.'],
      ['Berkeley','Then colour and shape are in the same boat. All we ever meet is what we perceive.','<b>But:</b> is the boat there when nobody looks? He said yes: God always perceives it.'],
      ['The paint','“Red” means how this paint treats light. The paint is there at midnight too.','<b>But:</b> is that what you meant by red, before you thought about it?'],
    ],S.first==='yes'?2:0)(),
    ...ask(),
    where(()=>({...RED,word:'It depends what “red” means'}),()=>red(REDB,'spare1')),
    ()=>page(head(S.now===S.first?'You kept your answer':'You changed your answer',S.now==='word'?'The paint is there all night. The look of red isn’t. One word was doing two jobs.':S.now==='yes'?'Then red is something about the paint. What would you say to a bee, who sees it differently?':'Then colour needs an eye and some light. What else might need one?')+red(),'Finish')(),
  ],

  // ---- 5. Must Everything Have a Cause? ----
  'big3.5':()=>[
    ()=>{
      main.innerHTML=head('Take the shot','Watch closely. You’ll be asked what you saw.')+carrom()+'<div class="quote pairup"></div>'+dock('Shoot')
      $('.quote',main).remove()
      go().onclick=()=>{go().disabled=true;shoot('hit').then(()=>{if(!go())return;go().disabled=false;go().textContent='I saw it';go().onclick=next})}
    },
    choose('What did you see?','Be strict. Only what your eyes met.',carrom,{made:'It made the coin move',then:'A hit, then a movement'}),
    tries('Now picture it going wrong','You know these won’t happen. But can you imagine them?',carrom,INSTEAD,'instead','So what tied them together?',(n,_,again)=>{if(!again)shoot(INSTEAD[n][2])}),
    choose('Now try a different question','A potter makes a pot. Was the pot already in the clay?',()=>view('potter',POT),CLAY,'clay'),
    ()=>{
      const V=[
        ['Hume','We see one thing, then another. “It had to” comes from seeing it many times, not from the coin itself.','<b>But:</b> night always follows day, and day doesn’t cause night.','carrom'],
        ['Samkhya','The pot was hidden in the clay. If it weren’t, why can’t you make a pot from water?','<b>But:</b> then what did the potter do?','potter'],
        ['Nyaya','The pot is new. The clay was there, and the pot wasn’t. Causes bring about something that didn’t exist.','<b>But:</b> how can something come from where it wasn’t?','potter'],
      ]
      wide(head(esc(L.idea))+`<div class="swap2"></div><div class="helps6">${V.map(([t])=>`<button type="button" class="switch">${t}</button>`).join('')}</div><div class="broke6 says8" aria-live="polite"></div>${how()}`+dock('Test your reasoning'))
      pick('.helps6 .switch',n=>{const [,a,b,image]=V[n];$('.swap2',main).innerHTML=(image==='carrom'?carrom():view('potter',POT)).replace('class="view ','class="view talk1 ');$('.says8',main).innerHTML=`<p>${a}</p><p class="hard8">${b}</p>`})
    },
    ...ask(),
  ],

  // ---- 6. Things Nobody Has Seen ----
  'big3.6':()=>[
    tries('What’s in the box?','You can’t open it. Try all three tests.',box,TESTS,'tests','I have a theory',(n,_,again)=>{if(!again)poke(n)}),
    choose('Your theory: one iron ball','You tip the box the other way. What does your theory say you’ll hear?',box,{roll:'A roll, then a knock',none:'Nothing at all'},'guess'),
    ()=>{main.innerHTML=head(S.guess==='roll'?'A roll, then a knock':'You hear a roll and a knock',S.guess==='roll'?'Your theory got it right again. So is there a ball in there?':'That’s what a ball would do. The theory works. So is there a ball in there?')+box()+'<div class="quote pairup"></div>';either(Object.entries(THERE),k=>{S.first=k;next()});if(!calm)poke(0)},
    ...sort('Did this idea last?',{kept:'We kept it',dropped:'We dropped it'},OLD,'old','So what should we believe?','All three worked, and all three are about things you can’t see. Only two of them lasted.'),
    ()=>idea(box().replace('class="view ','class="view talk1 '),[
      ['Realists','The theory works because it’s about right. If it weren’t, its success would be a miracle.','<b>But:</b> old theories worked too, and were dropped.'],
      ['Van Fraassen','Accept the theory and use it. You only need to believe what it says about things we can observe.','<b>But:</b> where exactly does “can observe” stop?'],
      ['A careful reply','Old theories fell, but parts of them lasted. Believe the parts that do the work.','<b>But:</b> can you tell today which parts those are?'],
    ],S.first==='yes'?0:1)(),
    ...ask(),
    where(()=>({...THERE,likely:'It’s very likely there'}),()=>box().replace('class="view ','class="view spare1 ')),
    ()=>page(head('The box stays shut',S.now==='likely'?'So you can believe something firmly and still leave the door open.':S.now==='yes'?'You trust the best explanation. Realists do the same with atoms.':'You trust what you can test, and stop there. Van Fraassen would nod.')+box(),'Finish')(),
  ],
}
