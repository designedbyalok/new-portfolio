import {info,library,colors,topics,title,icon,esc,avatar,art,btn,control,soundBtn,header,grid,lobby,footer} from './lobby.js'
import {unlock, chime} from './audio.js'
import {read, save, level, record} from './progress.js'

const $ = selector => document.querySelector(selector)
const root = $('#root'), sheet = $('#sheet')
const edge = window.edgeToEdge
let stopLayout = edge.start({park:false})
function scene(active) {
  stopLayout()
  document.body.classList.toggle('inMatch',active)
  window.scrollTo(0,0)
  stopLayout = edge.start({park:active})
}
const sound = id => { if(profile.sound) chime(id) }
let category='All'
let profile = read(), tab = 'Play', sort = 'Recommended', filter = ''
let topic = 'mixed', size = 7, pending, game, socket, deadline, reconnecting, retry, toastTimer
let readyCount, tickCount, joining = new URLSearchParams(location.search).get('room')
const displayName = () => profile.name || 'Player'
const toast = message => {
  $('#toast').textContent = message
  $('#toast').classList.add('on')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(()=>$('#toast').classList.remove('on'),3200)
}
const persist = () => { if (!save(profile)) toast('Browser storage is unavailable. Progress is temporary.') }

function progress() {
  const stats = Object.values(profile.stats)
  const sum = field => stats.reduce((n,s)=>n+s[field],0)
  return `<h1>Your progress</h1>
    <div class="metrics">
    ${[['Total XP',sum('xp')],['Correct',sum('correct')],['Accuracy',sum('total')?Math.round(100*sum('correct')/sum('total'))+'%':'–']].map(([label,value])=>`<div><strong>${value}</strong>${label}</div>`).join('')}
    </div><h2>Topic levels</h2><p class="muted">Each correct answer earns 10 XP. Answer first for 5 more. Level up every 100 XP.</p>
    <div class="grid full">${grid(profile,sort,'',true)}</div>`
}
function outcome(players,me) {
  const diff = players[me].score-players[1-me].score
  return diff === 0 ? 'Draw' : diff>0?'Win':'Loss'
}
function rival(p) { return esc(p.name)+(p.bot?' · Bot':'') }
function historyPage() {
  return `<h1>Match history</h1>${profile.history.length?`<p class="muted">Your last 50 matches on this device. Select a match to review the answers.</p>
    <div class="list">${profile.history.map(({topic,players,me,date},i)=>btn('review:'+i,`${art(topic)}
      <span class="grow"><strong>${title(topic)}</strong><small>vs ${rival(players[1-me])} · ${new Date(date).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</small></span>
      <strong class="${outcome(players,me)}">${outcome(players,me)} ${players[me].score}–${players[1-me].score}</strong>${icon('ChevronRight')}`,'row')).join('')}</div>`:
      `<div class="empty">${icon('History',40)}<h2>No matches yet</h2><p>Your scores and answers will appear here.</p>${btn('tab:Play','Pick a topic','pill light')}</div>`}`
}
function home() {
  filter = ''
  root.innerHTML = `<div class="wrap">${header(profile,tab)}<main class="page">${tab==='Play'?lobby(profile,sort,category):tab==='Progress'?progress():historyPage()}</main>
  ${footer()}</div>`
}
function modal(label,body,cls='') {
  sheet.className = cls+" e2e-scroll"
  sheet.innerHTML = `<div class="line"><h2 id="heading">${label}</h2>${control('close','X','Close')}</div>${body}`
  if (!sheet.open) sheet.showModal()
  sheet.scrollTop = 0
}
function settings() {
  modal('Player settings',`<form id="settings">
    <div class="faces">${Array.from({length:6},(_,i)=>`<label><input type="radio" name="avatar" value="${i}" ${profile.avatar===i?'checked':''} aria-label="Avatar ${i+1}">${avatar(i)}</label>`).join('')}</div>
    <label>Display name<input name="name" maxlength="18" value="${esc(profile.name)}" placeholder="Player" autocomplete="nickname"></label>
    <p class="muted">Your name and avatar are visible to opponents. Progress is saved in this browser.</p>
    <button class="pill light">Save changes</button></form>`)
}
function refreshLibrary() {
  if (!$('#library')) return
  $('#library').innerHTML=library(profile,sort,category,filter)
  for (const b of document.querySelectorAll('.chip'))
    b.setAttribute('aria-pressed',String(!filter.trim() && b.dataset.do==='category:'+category))
}
function saveButton(k) {
  const saved=profile.saved.includes(k)
  return btn('save:'+k,icon('Star',18),'round save',`aria-label="${saved?'Unsave':'Save'} ${title(k)}" aria-pressed="${saved}"`)
}
function choose(k) {
  topic = k
  const lv = level(profile.stats[k]?.xp)
  const p=info[k]
  modal(p.category,`${p.landscape?`<img alt="" class="wide-shot" src="/${p.cover}">`:''}<div class="selected ${p.landscape?'strip':''}"  style="--tone:${colors[k]}">${p.landscape?'':art(k)}<div class="grow"><h2>${title(k)}</h2>
    <small>Level ${lv.number} · ${lv.progress}/100 XP${p.spoilers?' · Spoilers':p.visual?' · Picture quiz':''}</small></div>${saveButton(k)}</div>
    <div class="line"><strong>Questions</strong><div class="segments">${[5,7,10].map(n=>btn('size:'+n,n,n===size?'active':'',`aria-pressed="${size===n}"`)).join('')}</div></div>
    <p class="muted">10 seconds each. First correct answer wins the point.</p>
    <div class="stack">${
    btn('start:random',icon('Globe')+'Find opponent','pill light')+btn('start:private',icon('UserRoundPlus')+'Invite friend')+btn('start:bot',icon('Bot')+'Practice with bot','link')}</div>`)
}
function join(code='',key='mixed',count=7) {
  modal('Join game',`${code && key?`<div class="selected">${art(key)}<div><h3>${title(key)}</h3><small>${count} questions${info[key]?.spoilers?' · Spoilers':''}</small></div></div>`:''}<form id="join" data-topic="${code && key!=='mixed'?key:''}">
    <label>Room code<input class="code" name="code" required pattern="[a-zA-Z2-9]{5}" autocomplete="off" placeholder="ABCDE" maxlength="5" value="${esc(code.slice(0,5))}"></label>
    <label>Display name<input name="name" maxlength="18" placeholder="Player" value="${esc(profile.name)}"></label>
    <p class="muted">The countdown starts as soon as you join.</p>
    <button class="pill light">Join game ${icon('ArrowRight')}</button></form>`)
  if (!code) $('#join input').focus({preventScroll:true})
}
function review(index) {
  const match = profile.history[index]
  if (!match) return
  const {results,me} = match
  modal('Answer review',results.map((q,i)=>{
    const choice = q.picks[me]?.choice, right = choice === q.key
    return `<article><small>${i+1} · ${title(q.topic)} · ${q.winner===me?'Point won':q.winner===-1?'No point':'Opponent’s point'}</small>
    <h3>${esc(q.prompt)}</h3>${clue(q)}<div class="Win">${icon('Check',17)} ${esc(q.options[q.key])}</div>
    ${right?'':`<div class="Loss">${icon('X',17)} ${esc(q.options[choice]??'Timed out')}</div>`}</article>`
  }).join(''),'review')
}
function rules() {
  modal('How to play',`<article><h3>Choose a duel</h3>Quick match covers seven topics. Pick a topic for a focused match of 5, 7 or 10 questions. Find a live player, send a room link or practice with Dash.</article>
  <article><h3>Be first and be right</h3>You get ten seconds and one try per question. The first correct answer to reach the server wins one point. Tap a choice or use keys 1–4. Equal scores end in a draw.</article>
  <article><h3>Level up</h3>Every correct answer earns 10 XP for its topic, plus 5 if you win the point. Finish the match to save XP on this device. Each 100 XP unlocks a level.</article>${btn('close','Got it','pill light') }`)
}

const send = data => {
  if (socket?.readyState !== WebSocket.OPEN) return false
  socket.send(JSON.stringify({id:game?.id,...data}))
  return true
}
function leave(reason='') {
  clearTimeout(retry)
  send({action:'leave'})
  const old = socket
  socket = game = pending = reconnecting = null
  old?.close()
  sheet.close()
  tab = 'Play'
  scene(false)
  home()
  if (reason) toast(reason)
}
function connect(request) {
  sheet.close()
  if (!game) {
    scene(true)
    root.innerHTML = `<div class="center"><h2>Connecting…</h2>${btn('leave','Cancel','link')}</div>`
  }
  const ws = new WebSocket(location.origin.replace(/^http/,'ws')+'/ws')
  socket = ws
  const timeout = setTimeout(()=>{ if (socket===ws) ws.close() },6000)
  ws.onopen = () => {
    if (socket===ws) send({...request,name:displayName(),avatar:profile.avatar})
  }
  ws.onmessage = event => {
    if (ws !== socket) return
    clearTimeout(timeout)
    const next = JSON.parse(event.data)
    if (next.type === 'exit') {
      if (game?.phase==='end') {
        game.closed = true
        renderMatch()
        socket=null
        ws.close()
      } else {
        leave(next.reason)
        if (request.action==='join' && topics.includes(request.topic)) {
          choose(request.topic)
          $('#heading').textContent='Room unavailable'
          sheet.querySelector('p').textContent='That room has closed. You can start a fresh match here.'
        }
      }
      return
    }
    reconnecting = null
    // Give identical avatars contrasting colors in the local player's view.
    if (next.players.length===2 && next.players[0].avatar===next.players[1].avatar)
      next.players[1-next.me].avatar ^= 1
    const change = !game || game.id!==next.id || next.phase!==game.phase || next.turn!==game.turn
    game = next
    deadline = performance.now() + Math.max(0,next.left)
    if (change) {
      readyCount = tickCount = 0
      pending = null
      if (game.phase === 'ready') {
        sheet.close()
        for (const path of game.preload??[]) { const image=new Image(); image.src='/'+path }
        sound('ready')
      }
      if (game.phase === 'waiting') sound('queue')
      if (game.phase === 'play') sound('go')
      if (game.phase === 'reveal') {
        const q = game.results.at(-1)
        sound(q.winner===game.me?'right':q.picks[game.me]?.choice===q.key?'close':'wrong')
      }
      if (game.phase === 'end') {
        sheet.close()
        profile = read()
        const result = record(profile,game)
        persist()
        sound(result?.upgrades.length?'level':outcome(game.players,game.me)==='Win'?'win':'end')
      }
    }
    // An opponent locking in must never replace a button under a finger.
    if (!change && game.phase==='play' && (game.choice ?? null)===pending) {
      const scores = document.querySelectorAll('.score')
      scores[0].outerHTML=score(game.me)
      scores[1].outerHTML=score(1-game.me)
      return
    }
    renderMatch()
    if (change && game.phase==='play') $('.battle').classList.add('newTurn')
    if (change && game.phase==='end' && outcome(game.players,game.me)==='Win') celebrate()
  }
  ws.onclose = () => {
    clearTimeout(timeout)
    if (ws!==socket) return
    if (game?.phase === 'end') {
      game.closed = true
      return renderMatch()
    }
    reconnecting ??= Date.now()
    if (!game || Date.now()-reconnecting>12000) return leave('Connection lost. Please try again.')
    toast('Connection lost. Rejoining…')
    retry = setTimeout(()=> {
      pending = null
      connect({action:'resume',code:game.code,token:game.token})
    },900)
  }
}
setInterval(()=>{ if (game && !reconnecting) send({action:'ping'}) },25000)
function start(mode) { connect({action:'create',mode,size,topic}) }
let inviteOrigin = location.origin
if (['localhost','127.0.0.1','[::1]'].includes(location.hostname)) {
  fetch('/lan').then(res=>res.json()).then(({address})=>{
    if (!address) return
    const url = new URL(location.origin)
    url.hostname = address
    inviteOrigin = url.origin
  }).catch(()=>{})
}
function matchURL(room=false) {
  const link = new URL(game.topic==='mixed'?'/':'/quiz/'+game.topic+'/',inviteOrigin)
  if(room) link.searchParams.set('room',game.code)
  else link.searchParams.set('play','1')
  link.searchParams.set('n',game.size)
  return link.href
}
const inviteURL = () => matchURL(true)
async function share(result=false) {
  const url=matchURL(!result)
  const name=title(game.topic)
  const match=profile.history.find(m=>m.id===game.id)
  const text=result && match ? `I got ${match.correct}/${game.size} right in ${name} on Quizdash. Can you beat that?`
    : `Join my ${game.size}-question ${name} duel on Quizdash. Room ${game.code}.`
  try {
    if (navigator.share) await navigator.share({title:name+' · Quizdash',text,url})
    else await copy(text+' '+url)
  } catch (e) { if(e.name!=='AbortError') await copy(text+' '+url) }
}
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    toast('Copied to clipboard')
    sound('close')
  } catch {
    const field = $('#invite')
    if (!field) return
    field.value=text
    field.hidden = false
    field.select()
    if(document.execCommand('copy')) toast('Copied to clipboard')
  }
}
function waitRoom() {
  const privateGame = game.mode==='private'
  return `<div class="center">
    <div class="radar">${privateGame&&game.topic==='mixed'?avatar(profile.avatar):art(game.topic)}</div>
    <h1>${privateGame?'Invite a friend':'Finding an opponent…'}</h1>
    <p>${title(game.topic)} · ${game.size} questions · 10s each</p>
    ${privateGame?`<div class="room"><small>Room code</small><strong>${game.code}</strong></div>
      <div class="actions">${btn('copy',icon('Copy')+'<span id="copy">Copy link</span>','pill light')}${btn('share',icon('Share2')+'Share')}</div>
      <input readonly id="invite" hidden value="${esc(inviteURL())}">
      <p>Waiting for your friend to join…</p>${inviteOrigin!==location.origin?'<small>Local game · Use the same Wi-Fi</small>':''}`:
      `<p class="hint">Looking for a live player with the same topic and match length.</p>
      ${btn('practice',icon('Bot')+'Play a bot instead','pill glass')}`}
    ${btn('leave','Cancel','link')}
  </div>`
}
function fighter(index) {
  const p = game.players[index]
  return `<div class="fighter">${avatar(p.avatar)}<strong>${index===game.me?'You':rival(p)}</strong></div>`
}
function ready() {
  return `<div class="center ready">
    <div class="eyebrow">${title(game.topic)} · ${game.size} questions</div>
    <div class="versus">${fighter(game.me)}<i>VS</i>${fighter(1-game.me)}</div>
    <h1 id="count"></h1>
    <p>First correct answer wins the point.</p>
  </div>`
}
function score(index) {
  const p = game.players[index]
  return `<div class="score">${avatar(p.avatar)}<div><strong>${index===game.me?'You':rival(p)}</strong>
    <small>${p.away?'Rejoining…':game.phase==='reveal'?time(game.results.at(-1).picks[index]):game.locked[index]?'Locked in':'Thinking…'}</small></div>
    <b>${p.score}</b></div>`
}
const time = pick => pick ? (pick.time/1000).toFixed(2)+'s' : 'Time’s up'
function clue(q) {
  return q.image?`<img class="clue" src="/${esc(q.image)}" alt="${esc(q.alt)}">`:''
}
function question() {
  const {turn, size, me, question:q, results, phase} = game
  const reveal = phase==='reveal', result = reveal && results.at(-1)
  const chosen = game.choice ?? pending, key = result?.key
  const point = result?.winner===me
  let streak=0
  for(const round of results.slice().reverse()){
    if(round.picks[me]?.choice!==round.key) break
    streak++
  }
  const status = !reveal ? (chosen!=null?'Answer locked in':'') :
    point?'First correct!  +15 XP':chosen===key?'Correct!  +10 XP':result.winner===-1?'No point this time':'Opponent wins the point'
  return `<div class="battle">
    <div class="scores">${score(me)}<div id="clock"></div>${score(1-me)}</div>
    <div class="segmentsLine">${Array.from({length:size},(_,i)=>`<i class="${results[i]?(results[i].winner===me?'won':results[i].winner===-1?'tied':'lost'):i===turn?'playing':''}"></i>`).join('')}</div>
    <div class="prompt ${q.image?'visual':''}">
      <div class="caption">${art(q.topic)} ${title(q.topic)} <b>·</b> ${turn+1} / ${size}</div>
      <h1>${esc(q.prompt)}</h1>${clue(q)}
    </div>
    <div class="answers">${q.options.map((opt,i)=>{
      const state = reveal ? (i===key?'right':chosen===i?'wrong':'dim') : chosen===i?'locked':''
      const mark = state==='right'?'Check':state==='wrong'?'X':state==='locked'?'Lock':null
      const other = reveal && result.picks[1-me]?.choice===i
      return btn('pick:'+i,`<span>${mark?icon(mark,17):i+1}</span><strong>${esc(opt)}</strong>${other?avatar(game.players[1-me].avatar):''}`,'answer '+state,(reveal||chosen!=null)?'disabled':'')
    }).join('')}</div>
    <div role="status" class="feedback ${point||chosen===key&&reveal?'Win':''}">${status}${reveal&&streak>=3?`<span class="streak">${icon('Flame',15)} ${streak} in a row</span>`:''}</div>
  </div>`
}
function finish() {
  const {players,me,closed,topic,id} = game
  const won = outcome(players,me)
  const match = profile.history.find(m=>m.id===id)
  const index = profile.history.indexOf(match)
  return `<div class="center result">
    <div class="eyebrow">${icon('Trophy',18)} ${title(topic)}</div>
    <h1>${won==='Win'?'You won!':won==='Draw'?'It’s a draw':'So close!'}</h1>
    <div class="versus">${fighter(me)}<b>${players[me].score} – ${players[1-me].score}</b>${fighter(1-me)}</div>
    ${match?`<h3>${match.correct} / ${game.size} correct <b>·</b> <span>+${match.xp} XP</span></h3>
    ${match.upgrades.map(k=>`<div class="Win">${title(k)} reached level ${level(profile.stats[k].xp).number}!</div>`).join('')}
    ${match.streak>=3?`<span class="streak">${icon('Flame',16)} Best run · ${match.streak} correct</span>`:''}
    <div class="actions">${btn('review:'+index,icon('ListChecks')+'Review','link')}${btn('resultShare',icon('Share2')+'Share score','link')}</div>
    <input id="invite" readonly hidden aria-label="Share your score">`:''}
    <div class="stack">${closed?'<small>Opponent left the room</small>':players[me].again?'<p>Waiting for a rematch…</p>':
    btn('again',icon('RotateCcw')+(players[1-me].again?'Accept rematch':'Rematch'),'pill light')}
    ${btn('newInvite',icon('UserRoundPlus')+'Invite a friend')}${btn('leave','Back to quizzes','link')}</div></div>`
}
function renderMatch() {
  const phase = game.phase
  const body = phase==='waiting'?waitRoom():phase==='ready'?ready():phase==='end'?finish():question()
  root.innerHTML = `<main class="arena"><div class="line">${control('exit','X','Leave match')}<span class="word">${icon('Zap')}Quizdash</span>${soundBtn(profile)}</div>${body}</main>`
  cancelAnimationFrame(frame)
  if (phase==='play' || phase==='ready') runClock()
  else clock()
}
function clock() {
  if (!game) return
  const left = Math.max(0,deadline-performance.now())
  const seconds = Math.ceil(left/1000)
  if (game.phase==='ready') {
    const count = Math.min(3,seconds)
    if (readyCount!==count || !$('#count').textContent) {
      if (count!==readyCount && count<3 && count>0) sound('tick')
      readyCount = count
      $('#count').textContent = count || 'Go!'
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
        $('#count').animate([{transform:'scale(.85)',opacity:.4},{transform:'scale(1)',opacity:1}],{duration:180})
    }
  }
  if (game.phase==='play'||game.phase==='reveal') {
    const dial = $('#clock'), active = game.phase==='play'
    dial.style.setProperty('--fill',(active?left/10000:1)*360+'deg')
    dial.classList.toggle('short',active && seconds<=3)
    const label = active?String(seconds):'VS'
    if (dial.textContent!==label) dial.textContent = label
    if (active && seconds<=3 && seconds>0 && tickCount!==seconds && game.choice==null) {
      tickCount = seconds
      sound('tick')
    }
  }
}
// Only refresh a visible dial. Deadline calculations survive background tabs.
let frame
function runClock() {
  if (game?.phase!=='play' && game?.phase!=='ready') return
  clock()
  frame = requestAnimationFrame(runClock)
}
function pick(n) {
  if (game?.phase!=='play'||pending!=null||game.choice!=null||performance.now()>=deadline) return
  if (!send({action:'pick',choice:n,turn:game.turn})) return
  pending=n
  sound('lock')
  navigator.vibrate?.(15)
  renderMatch()
}
function celebrate() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  for(let i=0;i<45;i++) {
    const dot = document.createElement('i')
    dot.className='confetti e2e-fixed'
    dot.style.background=Object.values(colors)[i%10]
    root.append(dot)
    const x = (Math.random()-.5)*Math.min(innerWidth,800)
    const flight = dot.animate([
      {transform:'translate(0,0) rotate(0)',opacity:1},
      {transform:`translate(${x*.7}px,${-90-Math.random()*200}px) rotate(230deg)`,offset:.4},
      {transform:`translate(${x}px,250px) rotate(600deg)`,opacity:0}
    ],{duration:1100+Math.random()*600,easing:'ease-out'})
    flight.onfinish=()=>dot.remove()
  }
}

document.addEventListener('click',e=>{
  if (e.target===sheet) {
    const r=sheet.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) sheet.close()
  }
  const button=e.target.closest('[data-do]')
  if (!button) return
  const [action,param]=button.dataset.do.split(':')
  unlock()
  if (!['pick','sound'].includes(action)) sound('tap')
  switch(action) {
    case 'tab': tab=param; home(); window.scrollTo(0,0); break
    case 'close': sheet.close(); break
    case 'join': join(); break
    case 'profile': settings(); break
    case 'rules': rules(); break
    case 'review': review(+param); break
    case 'sound':
      profile.sound=!profile.sound
      persist()
      button.outerHTML=soundBtn(profile)
      sound('close')
      break
    case 'save': {
      const saved=profile.saved.includes(param)
      profile.saved=saved?profile.saved.filter(k=>k!==param):[param,...profile.saved]
      persist()
      refreshLibrary()
      if(sheet.open) {
        button.outerHTML=saveButton(param)
        sheet.querySelector('.save').focus({preventScroll:true})
      } else toast(saved?'Removed from saved':'Saved to your quizzes')
      if(tab==='Progress') $('.grid').innerHTML=grid(profile,sort,'',true)
      break
    }
    case 'category': {
      category=param
      filter=''
      $('#searchbox').hidden=true
      refreshLibrary()
      const row=$('.categories'), target=row.querySelector('[aria-pressed=true]')
      row.scrollLeft=target.offsetLeft-(row.clientWidth-target.clientWidth)/2
      break
    }
    case 'search': {
      const box=$('#searchbox')
      box.hidden=!box.hidden
      const input=box.querySelector('input')
      input.value=filter=''
      refreshLibrary()
      if (!box.hidden) {
        input.focus({preventScroll:true})
        window.scrollBy({top:box.getBoundingClientRect().top-76})
      }
      input.oninput=()=>{filter=input.value; refreshLibrary()}
      break
    }
    case 'sort':
      modal('Sort topics',['Recommended','A–Z','Most XP'].map(s=>btn('order:'+s,s+(sort===s?icon('Check'):''),'row')).join(''))
      break
    case 'order':
      sort=param
      sheet.close()
      refreshLibrary()
      $('.sort').innerHTML=icon('ArrowUpDown',16)+sort
      break
    case 'topic': size=7; choose(param); break
    case 'size':
      size=+param
      for(const b of sheet.querySelectorAll('.segments button')) {
        b.classList.toggle('active',b===button)
        b.setAttribute('aria-pressed',String(b===button))
      }
      break
    case 'quick': topic='mixed';size=7;start('random');break
    case 'invite': topic='mixed';size=7;start('private');break
    case 'start': start(param); break
    case 'practice': send({action:'practice'}); break
    case 'again': send({action:'again'}); break
    case 'share': share();break
    case 'resultShare': share(true);break
    case 'newInvite':
      topic=game.topic
      size=game.size
      leave()
      start('private')
      break
    case 'copy': copy(inviteURL());break
    case 'pick': pick(+param);break
    case 'leave': leave();break
    case 'exit':
      if (['end','waiting'].includes(game.phase)) leave()
      else modal('Leave match?',`<p>The match will end for both players. This game won’t earn XP.</p><div class="stack">${btn('close','Keep playing','pill light')}${btn('leave','Leave match')}</div>`)
      break
  }
})
document.addEventListener('keydown',e=>{
  if (sheet.open || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
  if (/^[1-4]$/.test(e.key)) pick(+e.key-1)
  if (e.key==='Escape' && game) $('[data-do="exit"]')?.click()
})
sheet.addEventListener('submit',e=>{
  e.preventDefault()
  unlock()
  const form = new FormData(e.target)
  profile.name = form.get('name').trim().slice(0,18)
  if (e.target.id==='settings') profile.avatar=Number(form.get('avatar'))
  persist()
  sheet.close()
  if (e.target.id==='join') connect({action:'join',code:form.get('code').toUpperCase(),topic:e.target.dataset.topic})
  else { home();sound('close') }
})
window.addEventListener('storage',event=>{
  if (event.key==='quizdash.v1' && !socket && !game && !sheet.open) { profile=read();home() }
})
home()
const params = new URLSearchParams(location.search)
const selected = params.get('topic')
const number = Number(params.get('n'))
if ([5,7,10].includes(number)) size=number
if (joining || selected || params.has('play')) {
  history.replaceState(null,'',location.pathname)
  if(joining) join(joining,topics.includes(selected)?selected:params.has('n')?'mixed':'',size)
  else if(topics.includes(selected)) choose(selected)
  else if(params.has('play')) {
    topic='mixed'
    size=7
    modal('Mixed topics',`<p>Take the seven-question challenge. Play against a friend, a live player or Dash.</p><div class="stack">${btn('start:random','Find opponent','pill light')}${btn('start:private','Invite friend')}${btn('start:bot','Practice with bot','link')}</div>`)
  }
}
