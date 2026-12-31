// The character studio: everything a character can do and wear, and how it feels when they walk up to the glass.
import React,{useEffect,useMemo,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {looks,dyes,pack} from '../../public/looks.js'
import {icons} from '../../public/icons.js'
import {alone,garment,feather} from '../../web/bird-art.js'
import {birdMood,birdEnding} from '../../web/live-bird.jsx'
import {cast,hatch,fresh} from '../duo/cast.js'
import {rig,views} from '../duo/rig.js'

const params=new URLSearchParams(location.search),$=s=>document.querySelector(s)
const feelings=['neutral','cool','happy','grin','laugh','proud','wink','wry','wow','think','oops','sad','angry','sleepy']
const moves=['wave','jump','clap','dance','spin','bow','pump','leap']
const label=s=>s[0].toUpperCase()+s.slice(1)
// How far he comes for each feeling: 1 is right up at the glass, below 0 he backs away. Anger is quick and heavy.
const reach={neutral:0,cool:.35,happy:.5,grin:.35,laugh:.6,proud:.55,wink:.7,wry:.4,wow:.75,think:.15,oops:-.12,sad:-.28,angry:1,sleepy:0}
const start={lens:9,close:1,hold:2.6,pace:1,speed:1,parallax:1,react:!matchMedia('(prefers-reduced-motion:reduce)').matches,over:true,shake:true,stay:false,walk:false,paused:false,reach}
const KEY='quizdash-studio-1'
const saved=(()=>{ try{ return JSON.parse(localStorage.getItem(KEY))??{} }catch{ return {} } })()
const settings={...start,...saved.settings,walk:false,paused:false,stay:false,reach:{...reach,...saved.settings?.reach}}
// Two that the icon set lacks, drawn to match it.
const extra={Camera:'<path d="M14.500 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',Pause:'<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>'}
const Icon=({name,size=20})=><svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{__html:icons[name]??extra[name]}}/>
const Art=({html,...p})=><span aria-hidden="true" {...p} dangerouslySetInnerHTML={{__html:html}}/>
const Chip=({on,children,...p})=><button type="button" className="chip" aria-pressed={!!on} {...p}>{children}</button>
const Switch=({on,set,name,about})=><button type="button" className="switch" role="switch" aria-checked={on} onClick={()=>set(!on)}><span>{name}{about&&<small>{about}</small>}</span><i/></button>
const Slider=({name,value,min,max,step=.01,show,set})=><label className="slide"><span>{name}<b>{show??''}</b></span><input type="range" {...{min,max,step,value}} style={{'--at':(value-min)/(max-min)*100+'%'}} onChange={e=>set(+e.target.value)}/></label>
const Group=({name,note,children,row='chips'})=><section><h3>{name}{note&&<span>{note}</span>}</h3><div className={row}>{children}</div></section>

/** The colours one thing comes in, each drawn as the thing itself, then any colour you like. */
function Dyes({name,list,value,own,art,set}) {
  const custom=value&&!list.some(d=>d&&d[1]===value)
  return <Group name={name} note={custom?'Your colour':list.find(d=>d&&d[1]===value)?.[0]??'Original'} row="dyes">
    {list.map((d,i)=><button type="button" key={i} aria-pressed={(d?.[1]??null)===(value??null)} aria-label={d?.[0]??'Original'} style={{color:d?.[1]??own}} onClick={()=>set(d?.[1]??null)}><Art html={art(!d)}/></button>)}
    <label className="any" data-on={!!custom} style={{'--c':value??own}}><Icon name="Paintbrush"/><input type="color" aria-label={'Any colour for '+name.toLowerCase()} value={value??own} onInput={e=>set(e.currentTarget.value)}/></label>
  </Group>
}
function Tiles({name,list,at,set,art}) {
  return <div className="tiles" role="radiogroup" aria-label={name}>{list.map((x,i)=><button type="button" role="radio" key={x.name+i} aria-checked={x.on??at===i} onClick={()=>set(i)}>{art(x,i)}<span>{x.name}</span></button>)}</div>
}
const None=()=><svg className="none" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="4" aria-hidden="true"><circle cx="20" cy="20" r="14"/><path d="M10 10l20 20"/></svg>

const quiz=[['How many hearts does an octopus have?',['One','Two','Three','Eight'],2],['Which planet is closest to the Sun?',['Venus','Mercury','Mars','Earth'],1],['How many sides does a hexagon have?',['Six','Five','Seven','Eight'],0],['What is the capital of Australia?',['Sydney','Melbourne','Perth','Canberra'],3]]
/** A pretend match, to see him over the real thing: answers, score and clock. */
function Match({react,exit,name}) {
  const [turn,setTurn]=useState(0),[pick,setPick]=useState(null),[score,setScore]=useState(0),[misses,setMisses]=useState(0),[streak,setStreak]=useState(0)
  const [ask,answers,right]=quiz[turn%quiz.length],next=()=>{ setPick(null);setTurn(turn+1);react(['neutral'],true) }
  function choose(i){
    setPick(i)
    if(i===right){ setScore(score+10+streak*2);setStreak(streak+1);setMisses(0);react(birdMood({phase:'reveal',right:true,streak:streak+1})) }
    else { setStreak(0);setMisses(misses+1);react(i<0?birdMood({phase:'reveal',timedOut:true}):misses?['angry']:birdMood({phase:'reveal'})) }
  }
  return <div className="match">
    <div className="matchTop"><button type="button" className="round" aria-label="Leave the match" onClick={exit}><Icon name="X"/></button><b>Question {turn%7+1} of 7</b><button type="button" className="round" aria-label="Let the time run out" disabled={pick!=null} onClick={()=>choose(-1)}><Icon name="Timer"/></button></div>
    <div className="scores"><span><b>{name}</b>{score}</span><span><b>Rival</b>{turn*9}</span></div>
    <div id="matchSpot"/>
    <h2>{ask}</h2>
    <div className="answers">{answers.map((a,i)=><button type="button" key={turn+a} disabled={pick!=null} className={pick==null?'':i===right?'right':i===pick?'wrong':'dim'} onClick={()=>choose(i)}><i>{'ABCD'[i]}</i>{a}</button>)}</div>
    <button type="button" className="next" disabled={pick==null} onClick={next}>{pick==null?(misses?'One more miss and watch out':'Pick an answer'):'Next question'}</button>
  </div>
}

const tabs={feel:'Feelings',move:'Moves',near:'Distance',colour:'Colours',hats:'Hats',eyes:'Glasses',scene:'Backdrop',face:'Face'}
function Studio() {
  const [id,setId]=useState(()=>params.get('bird')==='blue'?'zip':cast.some(c=>c.id===params.get('bird'))?params.get('bird'):cast.some(c=>c.id===saved.id)?saved.id:cast[0].id)
  const c=cast.find(x=>x.id===id)
  const [worn,setWorn]=useState(()=>Object.fromEntries(cast.map(c=>{ const l={...fresh(c),...saved.worn?.[c.id]};if(params.has('base'))l.on={Hoodie:false,Shorts:false,Sneakers:false};return [c.id,l] })))
  const [tab,setTab]=useState('feel'),[match,setMatch]=useState(params.has('match')),[low,setLow]=useState(false)
  const [s,setS]=useState(settings),[scene,setScene]=useState(saved.scene??{back:0,title:0})
  const [live,setLive]=useState({mood:'neutral'}),[cam,setCam]=useState({near:0,zoom:0,going:false}),[error,setError]=useState(''),[ready,setReady]=useState(null),[pull,setPull]=useState({}),[again,setAgain]=useState(false),[tour,setTour]=useState(false)
  const bird=useRef(null),stage=useRef(null),frame=useRef(null),spot=useRef(null),back=useRef(null),held=useRef({}),repeat=useRef(null),feel_=useRef('neutral')
  const look=worn[id],b=ready===id?bird.current:null
  Object.assign(settings,s);repeat.current=again
  const set=change=>setS(s=>({...s,...change})),wear=change=>setWorn(w=>({...w,[id]:{...w[id],...change}}))
  const camera=useMemo(()=>rig({s:settings,layer:$('#layer'),scenery:()=>back.current,spot:()=>$('#matchSpot')??spot.current,screen:()=>matchMedia('(min-width:900px)').matches&&$('.match')||document.documentElement,
    moved:setCam,thud:p=>$('#app').animate([{transform:'none'},{transform:`translateY(${5*p}px)`},{transform:`translateY(${-2*p}px)`},{transform:'none'}],{duration:260,easing:'ease-out'})}),[])

  // One character is on stage at a time: a phone has no room for two.
  useEffect(()=>{
    let gone=false,mine
    setReady(null);setError('');setPull({})
    document.title=c.name+' · Quizdash studio'
    hatch(c,{rig:camera,changed(x){ if(gone)return;setLive(x);if(!x.action&&repeat.current&&held.current.move)setTimeout(()=>!gone&&repeat.current&&mine?.play(held.current.move),350) }}).then(b=>{
      mine=b
      if(gone)return b.leave()
      bird.current=b;b.apply(worn[id]);$('#layer').replaceChildren(b.canvas)
      camera.settle();b.feel('neutral');b.run(.6);b.start();b.canvas.classList.add('here');setReady(id)
      window.studio={b,camera,settings}
    }).catch(e=>{ console.error(e);if(!gone)setError(e.message) })
    return ()=>{ gone=true;if(mine){ bird.current=null;mine.leave() } }
  },[id])
  useEffect(()=>{ b?.apply(look) },[b,look])
  useEffect(()=>{ try{ localStorage.setItem(KEY,JSON.stringify({id,worn,scene,settings:s})) }catch{} },[id,worn,scene,s])
  useEffect(()=>{ camera.walk() },[s.walk])

  function step(m){ const to=s.reach[m]*s.close;if(s.react||settings.stay)camera.approach(to,{quick:m==='angry'?1.5:m==='sad'?.7:1,stomp:m==='angry'}) }
  function feel(m){ if(!b)return;release();set({paused:false});feel_.current=m;b.feel(m);setLive(l=>({...l,mood:m}));step(m) }
  function play(a){ held.current.move=a;set({paused:false,walk:false});b?.play(a) }
  function react([m,a],quiet){ feel(m);if(quiet)camera.approach(0);else if(a)setTimeout(()=>bird.current?.play(a),s.react&&s.reach[m]>.2?750:0) }
  function release(){ if(b)for(const k in pull)c.pull(b,k,null);if(Object.keys(pull).length)setPull({}) }
  useEffect(()=>{ if(!tour||!b)return
    let i=0;const go=()=>{ feel(feelings[++i%feelings.length]);if(i===feelings.length)setTour(false) }
    go();const t=setInterval(go,(s.hold+3)*1000);return ()=>clearInterval(t) },[tour,b])
  function shuffle(){
    const any=a=>a[Math.floor(Math.random()*a.length)],dye=()=>any(dyes)?.[1]??null
    wear({fur:any([null,...c.colours.map(x=>x[1])]),hoodie:dye(),shorts:dye(),shoes:{upper:dye()},head:Math.floor(Math.random()*looks.head.length),eyes:any(b.looks).name,on:{Hoodie:true,Shorts:true,Sneakers:true}})
    setScene({...scene,back:Math.floor(Math.random()*looks.back.length)});play(any(moves))
  }
  function photo(){ b.renderer.render(b.scene,b.camera);b.canvas.toBlob(x=>{ const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(x),download:`${c.name}.png`});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000) }) }

  // Drag to turn, pinch or scroll to zoom, tap to say hi. A tap also sends him back when he is close.
  useEffect(()=>{
    const el=stage.current,on=new Map();let far=0,gap=0,taps=0
    const mid=()=>{ const p=[...on.values()];return [(p[0].x+p[1].x)/2,(p[0].y+p[1].y)/2,Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)] }
    const down=e=>{ if(e.target.closest('button,a,input,label'))return;el.setPointerCapture(e.pointerId);on.set(e.pointerId,{x:e.clientX,y:e.clientY});far=on.size>1?99:0;if(on.size===2)gap=mid()[2] }
    const move=e=>{ const p=on.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;on.set(e.pointerId,{x:e.clientX,y:e.clientY});far+=Math.abs(dx)+Math.abs(dy)
      if(on.size===2){ const [x,y,g]=mid();if(gap)camera.zoom(g/gap,x,y);gap=g }else if(far>5)camera.turn(dx,dy) }
    const up=e=>{ if(!on.delete(e.pointerId))return;gap=0;if(far<6&&e.type==='pointerup'){ if(camera.near>.02){ set({stay:false});settings.stay=false;return camera.approach(0) } const [m,a]=[['happy','wave'],['laugh','jump'],['wink','spin'],['happy','dance']][taps++%4];bird.current?.feel(m);bird.current?.play(a) } }
    const wheel=e=>{ if(e.target.closest('.panel'))return;e.preventDefault();camera.zoom(Math.exp(-e.deltaY*(e.ctrlKey?.012:.0022)),e.clientX,e.clientY) }
    const lean=e=>camera.lean(e.pointerType==='mouse'?e.clientX/innerWidth*2-1:0)
    const key=e=>{ if(e.key==='Escape'){ settings.stay=false;set({stay:false});camera.approach(0) } }
    el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('wheel',wheel,{passive:false});addEventListener('pointermove',lean);addEventListener('keydown',key)
    return ()=>{ el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);el.removeEventListener('wheel',wheel);removeEventListener('pointermove',lean);removeEventListener('keydown',key) }
  },[])

  const scenes=looks.back,place=scenes[scene.back],mine=c.colours.find(x=>x[1]===look.fur)??c.colours[0],glasses=b?.looks??[]
  const colours=[null,...c.colours.filter(x=>x[1]!==c.fur&&x!==c.colours[0])],all=Object.values(look.on).every(Boolean),bare=!Object.values(look.on).some(Boolean)
  const naked=on=>wear({on:{Hoodie:on,Shorts:on,Sneakers:on}})
  const dressed={feel:()=><>
      <div className="chips three">{feelings.map(m=><Chip key={m} on={live.mood===m} onClick={()=>feel(m)}>{m==='cool'?'Cool':label(m)}</Chip>)}</div>
      <Group name="Match moments">{Object.entries({Opening:[birdMood({first:true})],Thinking:[birdMood({answered:true})],Correct:[birdMood({phase:'reveal',right:true})],Streak:[birdMood({phase:'reveal',right:true,streak:3})],Miss:[birdMood({phase:'reveal'})],'Time’s up':[birdMood({phase:'reveal',timedOut:true})],Win:[birdEnding(1)],Draw:[birdEnding(0)],Loss:[birdEnding(-1)]}).map(([n,[r]])=><Chip key={n} onClick={()=>react(r)}>{n}</Chip>)}</Group>
      <Switch name="Comes closer with feelings" about="Angry walks right up, sad backs away" on={s.react} set={react=>set({react})}/>
      <Switch name="Play through them all" on={tour} set={setTour}/></>,
    move:()=><>
      <div className="chips three">{moves.map(a=><Chip key={a} on={live.action===a} onClick={()=>play(a)}>{label(a)}</Chip>)}<Chip on={s.walk} onClick={()=>set({walk:!s.walk,paused:false})}>Walk</Chip></div>
      <Group name="Hands and hood"><Chip disabled={!look.on.Hoodie||s.walk} on={!live.out&&look.on.Hoodie} onClick={()=>b.play('hands')}>Hands in pockets</Chip><Chip disabled={!look.on.Hoodie} on={live.up} onClick={()=>{ if(look.head)wear({head:0});b.play('hood') }}>Hood up</Chip></Group>
      <Slider name="Speed" value={s.speed} min={.1} max={2} step={.05} show={s.speed.toFixed(2)+'×'} set={speed=>set({speed,paused:false})}/>
      <Switch name="Keep repeating" about="Plays the last move again and again" on={again} set={v=>{ setAgain(v);repeat.current=v;if(v)play(held.current.move??'wave') }}/></>,
    near:()=><>
      <div className="chips"><Chip on={cam.going&&camera.near>.9} onClick={()=>{ settings.stay=true;set({stay:true});camera.approach(s.close) }}>Up to the glass</Chip><Chip onClick={()=>{ settings.stay=true;set({stay:true});camera.approach(.5*s.close) }}>Halfway</Chip><Chip onClick={()=>{ settings.stay=false;set({stay:false});camera.approach(0) }}>Back to his place</Chip><Chip onClick={()=>feel('angry')}>Storm over</Chip></div>
      <Slider name="How close" value={s.close} min={.2} max={1.3} show={Math.round(s.close*100)+'%'} set={close=>{ set({close});if(camera.near>.02)camera.approach(close) }}/>
      <Slider name="Stays for" value={s.hold} min={.5} max={8} step={.1} show={s.hold.toFixed(1)+' s'} set={hold=>set({hold})}/>
      <Slider name="Walking pace" value={s.pace} min={.4} max={2.2} show={s.pace.toFixed(1)+'×'} set={pace=>set({pace})}/>
      <Slider name="Depth" value={21-s.lens} min={5} max={16} step={.1} show={s.lens>14?'Flat':s.lens<7?'Deep':'Natural'} set={v=>set({lens:21-v})}/>
      <Slider name="Follows your pointer" value={s.parallax} min={0} max={3} step={.1} show={s.parallax?s.parallax.toFixed(1)+'×':'Off'} set={parallax=>set({parallax})}/>
      <Switch name="Steps over the interface" about="Off keeps him behind the buttons" on={s.over} set={over=>set({over})}/>
      <Switch name="Heavy steps shake the screen" on={s.shake} set={shake=>set({shake})}/>
      <Switch name="Stay close" about="Tap him to send him back" on={s.stay} set={stay=>{ settings.stay=stay;set({stay});if(!stay)camera.approach(0) }}/>
      <details><summary>How far for each feeling</summary>{feelings.map(m=><Slider key={m} name={label(m)} value={s.reach[m]} min={-.5} max={1.3} show={s.reach[m]<0?'Backs away':s.reach[m]?Math.round(s.reach[m]*100)+'%':'Stays'} set={v=>set({reach:{...s.reach,[m]:v}})}/>)}</details></>,
    colour:()=><>
      <Dyes name={c.coat} list={colours} value={look.fur} own={c.fur} art={()=>feather} set={fur=>wear({fur})}/>
      <Group name="Wearing"><Chip on={all} onClick={()=>naked(true)}>Everything</Chip><Chip on={bare} onClick={()=>naked(false)}>Nothing</Chip>{Object.keys(look.on).map(k=><Chip key={k} on={look.on[k]} onClick={()=>wear({on:{...look.on,[k]:!look.on[k]}})}>{k}</Chip>)}</Group>
      <Dyes name="Hoodie" list={dyes} value={look.hoodie} own={c.hoodie} art={p=>garment('hoodie',p)} set={hoodie=>wear({hoodie})}/>
      <Dyes name="Shorts" list={dyes} value={look.shorts} own="#45464c" art={p=>garment('shorts',p)} set={shorts=>wear({shorts})}/>
      <Dyes name="Shoes" list={dyes} value={look.shoes.upper} own="#f7f7f4" art={p=>garment('shoes',p)} set={v=>wear({shoes:v?{...look.shoes,upper:v,straps:'#ffffff'}:{}})}/>
      {b?.pairs.length>1&&<Group name="Shoe style">{b.pairs.map((p,i)=><Chip key={p.name} on={look.pair===i} onClick={()=>wear({pair:i,on:{...look.on,Sneakers:true}})}>{p.name}</Chip>)}</Group>}
      {b&&<Group name="Shoe parts" row="parts">{Object.keys(b.paint).map(k=><label key={k}>{label(k)}<input type="color" value={look.shoes[k]??hex(b.paint[k])} onInput={e=>wear({shoes:{...look.shoes,[k]:e.currentTarget.value}})}/></label>)}</Group>}</>,
    hats:()=><Tiles name="Hats" list={looks.head.map(x=>x??{name:'No hat'})} at={look.head} set={head=>wear({head})} art={x=>x.id?<Art className="pic" html={alone('head',x.id)}/>:<None/>}/>,
    eyes:()=><Tiles name="Glasses" list={glasses.map(x=>({...x,on:x.name===look.eyes||!glasses.some(g=>g.name===look.eyes)&&x===glasses[0]}))} set={i=>wear({eyes:glasses[i].name})} art={x=>{ const g=looks.eyes.find(e=>e?.name===x.name);return g?<Art className="pic" html={alone('eyes',g.id)}/>:x.parts?.length?<Art className="pic" html={alone('eyes','plain')}/>:<None/> }}/>,
    scene:()=><><Tiles name="Backdrops" list={scenes.map(x=>x??{name:'Hills'})} at={scene.back} set={back=>setScene({...scene,back})} art={x=>x.id?<img className="view" src={`/art/scenes/back-${x.id}.webp`} alt="" loading="lazy"/>:<i className="view" style={{background:mine[3]}}/>}/>
      <Group name="Title">{looks.title.map((x,i)=><Chip key={i} on={scene.title===i} onClick={()=>setScene({...scene,title:i})}>{x?.name??'No title'}</Chip>)}</Group></>,
    face:()=><>{c.mouths&&<Group name="Mouth">{c.mouths.map(([n,v])=><Chip key={n} on={look.mouth===v} onClick={()=>wear({mouth:v})}>{n}</Chip>)}</Group>}
      {c.face.map(([k,n,min,max,v])=><Slider key={k} name={n} value={pull[k]??v} min={min} max={max} show={k in pull?'Held':''} set={v=>{ if(!b)return;c.pull(b,k,v);setPull(p=>({...p,[k]:v})) }}/>)}
      <button type="button" className="wide" disabled={!Object.keys(pull).length} onClick={release}>Let the face move again</button></>}

  return <div ref={stage} className={'studio'+(match?' playing':'')+(low?' low':'')} style={{'--bg1':mine[3]}}>
    <div ref={back} className="scenery">{place?<img key={place.id} src={`/art/scenes/back-${place.id}.webp`} alt=""/>:['back','front'].map(n=><i key={n} className={'hill '+n} style={{'--hill':`url(/art/scenes/hill-${n}.webp)`}}/>)}</div>
    <div className="floor">
      {match?<Match name={c.name} react={react} exit={()=>{ setMatch(false);camera.approach(0) }}/>:<div ref={spot} className="spot"/>}
      {!ready&&<p className="wait" role="status">{error?`${c.name} couldn’t load. ${error}`:`${c.name} is on the way`}</p>}
    </div>
    <header>
      <div className="roster" role="radiogroup" aria-label="Character">{cast.map(x=><button type="button" role="radio" key={x.id} aria-checked={x.id===id} onClick={()=>setId(x.id)}><img src={x.picture} alt=""/><span><b>{x.name}</b><small>{x.about}</small></span></button>)}</div>
      {!match&&scene.title>0&&<span className="nameTag" key={scene.title}>{looks.title[scene.title].name}</span>}
      <div className="tools">
        <button type="button" className="round" aria-label={s.paused?'Play':'Freeze'} title={s.paused?'Play':'Freeze'} onClick={()=>set({paused:!s.paused})}><Icon name={s.paused?'Play':'Pause'}/></button>
        <button type="button" className="round" aria-label="Surprise me" title="Surprise me" disabled={!b} onClick={shuffle}><Icon name="Shuffle"/></button>
        <button type="button" className="round" aria-label="Save a picture" title="Save a picture" disabled={!b} onClick={photo}><Icon name="Camera"/></button>
        <button type="button" className="round" aria-label="Start over" title="Start over" onClick={()=>{ if(live.up)b?.play('hood');setWorn(w=>({...w,[id]:fresh(c)}));setScene({back:0,title:0});setS({...start});setAgain(false);setTour(false);camera.view('Full body');feel('neutral') }}><Icon name="RotateCcw"/></button>
      </div>
    </header>
    {!match&&<div className="dock">
      <div className="viewsRow">{Object.keys(views).map(v=><button type="button" key={v} onClick={()=>{ set({stay:false});camera.view(v) }}>{v}</button>)}</div>
      <div className="zoom"><button type="button" aria-label="Zoom out" onClick={()=>camera.zoom(1/1.35)}><Icon name="Minus" size={18}/></button><input type="range" aria-label="Zoom" min="-.7" max="2.1" step=".01" value={cam.zoom} onChange={e=>camera.zoomTo(+e.target.value)}/><button type="button" aria-label="Zoom in" onClick={()=>camera.zoom(1.35)}><Icon name="Plus" size={18}/></button></div>
    </div>}
    <aside className="panel">
      <button type="button" className="handle" aria-expanded={!low} aria-label={low?'Show the controls':'Hide the controls'} onClick={()=>setLow(!low)}><i/></button>
      <div className="mode" role="group" aria-label="Where"><button type="button" aria-pressed={!match} onClick={()=>setMatch(false)}>Studio</button><button type="button" aria-pressed={match} onClick={()=>setMatch(true)}>In a match</button></div>
      <div className="tabs" role="group" aria-label="What to change">{Object.entries(tabs).map(([k,n])=><button type="button" key={k} aria-pressed={tab===k} onClick={e=>{ setTab(k);setLow(false);e.currentTarget.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'}) }}>{n}</button>)}</div>
      <div className="body" key={tab+id}>{dressed[tab]()}</div>
    </aside>
  </div>
}
const hex=c=>typeof c==='string'?c:'#'+(c?.getHexString?.()??'ffffff')
createRoot($('#app')).render(<Studio/>)
