import {looks,pack,titleOf} from '../../public/looks.js'
import {birds,scenery,backdrop} from '../../web/bird-art.js'
import {birdMood,birdEnding} from '../../web/live-bird.jsx'
import {make} from './dash'
import {createBird} from '../blender-bird/bird.js'
const blue=new URLSearchParams(location.search).get('bird')==='blue'
import {moods} from './motion'
const $=s=>document.querySelector(s)
const title=s=>s[0].toUpperCase()+s.slice(1)
function button(id,text,click){
  const el=document.createElement('button')
  el.textContent=text; el.onclick=()=>click(el); $(id).append(el);return el
}
function field(id,text,el){
  const l=document.createElement('label')
  l.append(text,el);$(id).append(l);return el
}
function select(id,text,items,fn){
  const e=field(id,text,document.createElement('select'))
  items.forEach((a,i)=>e.add(new Option(a.name??a,i)))
  e.onchange=()=>fn(+e.value)
  return e
}
function dye(id,text,hex,fn){
  const c=field(id,text,document.createElement('input'))
  c.type='color';c.value=hex;c.oninput=()=>fn(c.value)
  return c
}
const press=(el,on)=>el.setAttribute('aria-pressed',on)
document.querySelectorAll('nav button').forEach((el,i)=>el.onclick=()=>{
  $('#animate').hidden=!!i;$('#customize').hidden=!i
  document.querySelectorAll('nav button').forEach(b=>press(b,b===el))
})
async function start(){
  let pause=false,walk=false
  const build=blue ? opts=>createBird(document.createElement('canvas'),{...opts,pack:'/live-bird.qdb',clear:true}) : make
  const b=await build({controls:true,changed({mood,out,up,action}){
    document.querySelectorAll('[data-move]').forEach(x=>press(x,x.dataset.move===action))
    if(pause)resume()
    document.querySelectorAll('#moods button').forEach(x=>press(x,x.dataset.mood===mood))
    hands.textContent=out?'Hands in pockets':'Hands out'
    hood.textContent=up?'Lower hood':'Raise hood'
  }})
  $('#viewport').append(b.canvas)
  const name=blue?'Bluebird':'Dash'
  $('h1').textContent=name
  document.title=name+' · Quizdash'
  $('#switch').href=blue?'/':'/?bird=blue'
  $('#switch').textContent=blue?'Show Dash':'Show Bluebird'
  b.canvas.setAttribute('aria-label',name+'. Drag to turn.')
  if(blue){
    for(const el of [$('#styles'),$('#styles').previousElementSibling,$('#face').parentElement])el.hidden=true
    b.looks.unshift({name:'No glasses',parts:[]})
    b.see(0)
  }
  for(const [label,on] of [['Beak',true],['Original smile',false]]){
    const el=button('#styles',label,()=>{
      resume()
      b.variant.beak(on)
      document.querySelectorAll('#styles button').forEach(x=>press(x,x===el))
    })
    press(el,on)
  }
  for(const m of moods){
    const el=button('#moods',m==='cool'?name:title(m),()=>b.feel(m))
    el.dataset.mood=m;press(el,m==='cool')
  }
  for(const a of ['wave','jump','clap','dance','spin'])button('#moves',title(a),()=>b.play(a)).dataset.move=a
  function react([feeling,move]){
    if(walk)walking.click()
    b.feel(feeling)
    if(move)b.play(move)
  }
  for(const [label,state] of Object.entries({
    'Opening':{first:true},'Waiting':{},'Thinking':{answered:true},'Correct':{phase:'reveal',right:true},'Miss':{phase:'reveal'},
    'Timeout':{phase:'reveal',timedOut:true},'Streak':{phase:'reveal',right:true,streak:3}
  }))button('#reactions',label,()=>react(birdMood(state)))
  for(const [label,diff] of [['Win',1],['Draw',0],['Loss',-1]])button('#reactions',label,()=>react(birdEnding(diff)))
  const walking=button('#moves','Walk',el=>{
    resume();walk=!walk;b.walk(walk);press(el,walk)
    hands.disabled=walk
  })
  const hands=button('#pose','Hands out',()=>b.play('hands')),hood=button('#pose','Raise hood',()=>b.play('hood'))
  const front=()=>b.view(-1.24,2.8,11.81,2.17)
  button('#view','Full body',front);button('#view','Face',()=>b.view(0,3.11,5.35,3))
  button('#view','Side',()=>b.view(11.79,2.7,0,2.17))
  button('#view','Sneakers',()=>b.view(-3.27,1.28,4.02,.54))
  function resume(){pause=false;b.start();toggle.textContent='Pause'}
  const toggle=button('#view','Pause',()=>{if(pause)return resume();pause=true;b.stop();toggle.textContent='Resume'})
  b.orbit.addEventListener('change',()=>{if(pause)b.renderer.render(b.scene,b.camera)})
  if(!blue){
  const presets=[['Dash','#ff6806','#73c21e'],...birds]
  const pal=select('#clothes','Palette',presets.map(x=>x[0]),i=>{
    feathers.value=presets[i][1];jacket.value=presets[i][2];color()
  })
  const feathers=dye('#clothes','Feathers ','#ff6806',()=>color()),jacket=dye('#clothes','Hoodie ','#73c21e',()=>color())
  const color=()=>{b.variant.dye(feathers.value,jacket.value)
    const i=presets.findIndex(x=>x[1]===feathers.value&&x[2]===jacket.value)
    pal.selectedIndex=i<0?presets.length:i
  }
  const mixed=new Option('Custom');mixed.disabled=true;pal.add(mixed)
  }
  dye('#clothes','Shorts ','#45464c',c=>b.meshes.shorts.material.color.set(c))
  if(!blue)select('#clothes','Headwear',looks.head.map(x=>x?.name??'No hat'),i=>{
    if(i&&b.hood.s>.5)b.play('hood')
    b.variant.hat(i)
  })
  select('#extras','Backdrop',looks.back.map(x=>x?.name??'Sunshine'),i=>{
    const avatar=pack({back:i})
    $('#scene').innerHTML=scenery(avatar)
    $('main').style.color=i?backdrop(avatar)['--ink']:''
  })
  select('#extras','Title',looks.title.map(x=>x?.name??'No title'),i=>$('#badge').textContent=titleOf(pack({title:i})))
  for(const [id,text,min,val,max=1] of [['open','Opening',0,0],['curve','Smile',-1,0],['round','Roundness',0,0],
    ['gaze','Look across',-.58,0,.58],['up','Look up',-.42,0,.42],
    ['browL','Left brow',-.09,0,.1],['browR','Right brow',-.09,0,.1],
    ['lidL','Left blink',0,0],['lidR','Right blink',0,0]]){
    const e=field('#face',text,document.createElement('input'))
    Object.assign(e,{type:'range',min,max,step:.01,value:val})
    e.oninput=()=>{resume();b.variant.custom[id]=Number(e.value)}
    e.dataset.start=val
  }
  function release(){
    if(blue)return
    for(const k in b.variant.custom)delete b.variant.custom[k]
    document.querySelectorAll('#face input').forEach(e=>e.value=e.dataset.start)
  }
  button('#face','Reset expression',release)
  $('#reactions').addEventListener('click',e=>{
    document.querySelectorAll('#reactions button').forEach(el=>press(el,el===e.target))
  })
  $('#moods').addEventListener('click',()=>document.querySelectorAll('#reactions button').forEach(el=>press(el,false)))
  for(const id of ['#moods','#reactions'])$(id).addEventListener('click',release,true)
  document.querySelector('aside').addEventListener('input',()=>{if(pause)resume()})
  front();b.feel('neutral');b.run(.6);b.start()
  $('#status').textContent='Drag to rotate · Scroll to zoom'
  await Promise.allSettled([b.addGlasses('/glasses-test.glb'),b.addShoes('High-top','/shoes-test.glb'),b.addShoes('Low-top','/shoes-test2.glb')])
  // Fit the original glasses to the new nose bridge. Downloaded styles are local only.
  if(!blue)for(const entry of b.looks.slice(2+looks.eyes.length-1))for(const part of entry.parts){
    part.position.z+=.049
    part.position.y+=.049
  }
  b.see(0);b.wear(0)
  select('#clothes','Frames',b.looks,i=>b.see(i))
  const pair=select('#shoes','Style',b.pairs,i=>{b.wear(i);visibleDyes(i)})
  function visibleDyes(i){
    const name=b.pairs[i].name
    for(const e of document.querySelectorAll('#dyes input'))e.parentElement.hidden=name==='High-top'||(e.dataset.part==='straps'&&name!=='Low-top')
  }
  for(const [p,c] of Object.entries(b.paintJob))dye('#dyes',title(p)+' ',c,v=>b.dyeShoe(p,v)).dataset.part=p
  visibleDyes(+pair.value)
}
start().catch(e=>{$('#status').textContent=e.message;console.error(e)})
