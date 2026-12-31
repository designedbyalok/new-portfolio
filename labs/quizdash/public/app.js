// The game's controller: state, navigation, the match socket and everything a button can do.
// Views live in web/ and are drawn from S by draw().
import {solution,responseText,correct} from './answers.js'
import {start as startViews,mount,clear} from '../web/mount.jsx'
import {blank,birdOn,bouting,inMatch,tint} from '../web/app.jsx'
import {dressBird} from '../web/live-bird.jsx'
import {picks} from '../web/home.jsx'
import {taught} from '../web/learn.jsx'
import {paint,palette} from '../web/shapes.js'
import {backdrop} from '../web/bird-art.js'
import {tiers,feats,giveFeats,giveCourses} from './awards.js'
import courses from '../content/learn/courses.json'
import {user,restore,authenticate,logout,push} from '../web/sync.js'
import {asset,info,topics,groups,title,titled,icon,esc,btn,control,tone,AVATARS} from './lobby.js'
import {characters,dyes,looks,MASCOTS,pack,progressTo,recolor,unlocked,unpack} from './looks.js'
import {categoryOf} from '../web/dress.jsx'
import {unlock,chime} from './audio.js'
import {reactions} from './reactions.js'
import {read,save,record,award,attend,attendOnce,seenFor,headToHead} from './progress.js'
import {blankLearn,chooseWay,lately,mergeLearn,sameProgress} from './learn.js'
import {syncLearn} from '../web/learn-sync.js'
import {addRecent} from './search.js'
import {createLesson,loadIndex,findPath,findSubject,subjectOf,findUnit} from '../web/lesson.js'
import {track,openGift} from './goals.js'
import {createDuel,listChallenges} from '../web/duel.js'
import {api,hasDevice,tokenSoon} from '../web/session.js'
import {matchClock} from './clock.js'
import {dayKey,quizDay,shieldNews} from './daily.js'
import {zoom,flow,slide,settle} from './zoom.js'

const $ = selector => document.querySelector(selector)
const root = $('#root'), sheet = $('#sheet')
const edge = window.edgeToEdge, page = document.documentElement
const still = matchMedia('(prefers-reduced-motion: reduce)')

// ---------- State ----------

/** Today's Daily Quiz result on this browser, so the home page can show it without asking. */
function quizToday() { try { const q=JSON.parse(localStorage.getItem('quizdash.quiz')); return q?.day===quizDay()?q:null } catch { return null } }
const stored = key => { try { return JSON.parse(localStorage.getItem(key)) } catch { return null } }
const S = {...blank(), profile:read(), quiz:quizToday(), today:quizDay(), likes:stored('quizdash.likes')??[], recent:(stored('quizdash.recent')??[]).filter(id=>topics.includes(id))}
let render, duel, lesson, socket, reconnecting, retry, toastTimer, cues=[]
/** The match server's clock, and the state waiting for its moment. */
const clock = matchClock()
let held
const sound = id => { if(S.profile.sound) chime(id) }
const displayName = () => S.profile.name || 'Player'
const persist = () => { push(S.profile,toast); if(!save(S.profile)) toast('Browser storage is unavailable. Progress is temporary.') }
function toast(message) {
  $('#toast').textContent = message
  $('#toast').classList.add('on')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(()=>$('#toast').classList.remove('on'),3200)
}

const names = {topic:v=>title(v.id), category:v=>titled(v.id), topics:()=>'Topics', learn:()=>'Learn', subject:v=>findSubject(S.learn.index,v.id)?.title??'Learn', path:v=>findPath(S.learn.index,v.id)?.title??'Learn', unit:v=>findUnit(S.learn.index,v.id)?.unit.title??'Learn', history:()=>'Match history', awards:()=>'Awards', challenges:()=>'Challenges', rankings:()=>'Rankings', friends:()=>'Friends', player:()=>S.person?.name??'Player', profile:()=>'Profile', bird:()=>'Your bird', settings:()=>'Settings', welcome:()=>'Welcome'}
const homeTitle = document.title
const tabs = ['home','topics','learn','friends']
const learnViews = ['learn','subject','path','unit']
/** Fills the page with a category's colour, or clears it for the plain pages. */
function paintPage() {
  const face = bouting(S), name = !face&&tint(S), bird = birdOn(S), colours = bird!=null?Object.entries(backdrop(bird)):name?paint(name).split(';').map(p=>p.split(':')):[]
  page.toggleAttribute('data-bout',face)
  page.toggleAttribute('data-tint',colours.length>0)
  for(const key of ['--bg1','--ink','--sa','--sb','--sc']) page.style.removeProperty(key)
  for(const [key,value] of colours) page.style.setProperty(key,value)
  window.setQuizdashTint(colours[0]?.[1]??'')
  const dock = $('#dock'), at = tabs.indexOf(S.view.name)
  if(at>=0) dock.style.setProperty('--at',at)
  ;[...dock.children].forEach((b,i)=>i===at?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))
}
function draw() {
  if(!render) return
  // Hold on to the suggestion on screen, so it doesn't change under you when others arrive.
  if(!picks(S).some(p=>p.key===S.pick)) S.pick = picks(S)[0].key
  S.user = user
  dressBird(!inMatch(S)&&S.view.name==='bird'?S.trying??S.profile.avatar:S.profile.avatar)
  S.look = page.dataset.mode
  page.dataset.view = inMatch(S)?'match':S.view.name
  paintPage()
  document.title = S.view.name==='home' ? homeTitle : names[S.view.name](S.view)+' | Quizdash'
  render(S)
}

// ---------- Navigation ----------
// The page is parked from first paint on iPhone (see edge-to-edge.css), so there #root scrolls. Elsewhere the window does.

const scrollTop = () => edge.active() ? root.scrollTop : window.scrollY
function scrollTo(y) { root.scrollTop=y; if(!edge.active()) window.scrollTo(0,y) }
function urlFor({name,id}) {
  return ['home','welcome'].includes(name)?'/':name==='topic'?'/?topic='+id:name==='category'?'/?category='+encodeURIComponent(id):['player','subject','path','unit'].includes(name)?`/?${name}=${id}`:'/?view='+name
}
function viewFrom(params) {
  const topic=params.get('topic'), category=params.get('category'), view=params.get('view')
  if(topics.includes(topic)) return {name:'topic',id:topic}
  if(/^[\w-]{40,160}$/.test(params.get('player')??'')) return {name:'player',id:params.get('player')}
  // The list of paths arrives later. One that isn't in it says so on its page.
  for(const name of ['unit','path','subject']) if(/^[a-z][a-z0-9-]{0,40}$/.test(params.get(name)??'')) return {name,id:params.get(name)}
  if(category==='Saved'||groups.some(g=>g.title===category)) return {name:'category',id:category}
  return {name:['history','awards','challenges','rankings','friends','topics','learn','profile','bird','settings'].includes(view)?view:view==='search'?'topics':'home'}
}
const depth = () => history.state?.depth ?? 0
// Rows that scroll sideways come back where you left them, too.
const rows = () => [...root.querySelectorAll('.squares,.overviews')]
function remember() { history.replaceState({...history.state,view:S.view,scroll:scrollTop(),rows:rows().map(r=>r.scrollLeft)},'') }
/** Which way the last step went. Going forward opens a card, going back closes it. */
let at = depth()
function show(view,{scroll=0,rows:along=[],swiped,depth:to}={}) {
  const inward = to==null||to>=at
  at = depth()
  const from = S.view
  const change = () => {
    S.view = view
    if(view.name!=='topic') S.notice = ''
    draw()
    scrollTo(scroll)
    rows().forEach((r,i)=>{ if(along[i]) r.scrollLeft=along[i] })
  }
  if(view.name==='challenges') loadChallenges()
  if(view.name==='rankings') loadBoard()
  if(['friends','profile','settings'].includes(view.name)) loadFriends(view.name==='friends')
  if(['friends','profile'].includes(view.name)) loadLeaders()
  if(view.name==='player') loadPerson(view)
  if(learnViews.includes(view.name)) loadLearn()
  if(view.name==='home') loadHomeLearn()
  if(view.name==='topic' && taught(view.id)) loadPaths()
  if(view.name==='home') { S.quiz = quizToday(); S.today = quizDay(); S.way = 0 }
  // Going in, the new screen's picture travels. Coming back out, the old one's does.
  const inner = inward?view:from, moved = !swiped && from.name!==view.name, key = inner.id?inner.name+':'+inner.id:inner.name, next = ()=>{ change(); land(from) }
  // Coming back, everything is already in its place.
  page.toggleAttribute('data-back',!inward)
  if(moved && ['rankings','player'].includes(inner.name)) flow(key,inward,next)
  else zoom(moved && ['topic','category'].includes(inner.name) && key,inward,next)
}
/** Moves focus with the screen: into the new one, or back to the link that opened the last one. */
function land(from) {
  const opener = from.id && $(`#root [data-do="${from.name}:${CSS.escape(from.id)}"]`)
  ;(opener||root.querySelector('main'))?.focus({preventScroll:true})
}
function go(view) {
  settle()
  sheet.close()
  remember()
  history.pushState({depth:depth()+1,view},'',urlFor(view))
  show(view)
}
function back() {
  if(depth()) return history.back()
  // Opened from a link, so there is nothing behind it: go one level up.
  settle()
  // A path sits inside its subject, when that has a page of its own. A unit is a place on its path's map.
  const subject = ['path','unit'].includes(S.view.name)&&subjectOf(S.learn.index,S.view.name==='unit'?findUnit(S.learn.index,S.view.id)?.path.id:S.view.id)
  const up = S.view.name==='topic'?{name:'category',id:info[S.view.id].category}:subject?{name:'subject',id:subject.id}:{name:['subject','path','unit'].includes(S.view.name)?'learn':S.view.name==='category'?'topics':S.view.name==='player'?'friends':'home'}
  history.replaceState({depth:0,view:up},'',urlFor(up))
  show(up,{depth:-1})
}
window.addEventListener('popstate',event=>{
  settle()
  const live = inMatch(S)
  if(live && !event.state?.match) {
    if(busy()) {
      history.pushState({depth:depth(),view:S.view,match:1},'')
      return askToLeave()
    }
    endMatch()
  }
  sheet.close()
  const view = event.state?.view ?? viewFrom(new URLSearchParams(location.search))
  if(live || JSON.stringify(view)!==JSON.stringify(S.view)) show(view,{...event.state,swiped:event.hasUAVisualTransition})
})

/** Ends the welcome, for good on this browser. */
function begun() {
  try { localStorage.setItem('quizdash.met','true'); localStorage.setItem('quizdash.likes',JSON.stringify(S.likes)) } catch {}
  history.replaceState({depth:0,view:{name:'home'}},'','/')
  S.pick = null
  show({name:'home'})
}
async function loadDetails() {
  if(S.details) return
  try {
    const {quizzes} = await (await fetch('/content/v1/catalog.json')).json()
    S.details = Object.fromEntries(quizzes.map(q=>[q.id,q]))
  } catch { S.details = false } // The page works without its warm-up.
  drawWarmUp()
}
async function loadChallenges() {
  // A browser that never made or accepted a challenge has nothing to ask for.
  if(!hasDevice()) { S.challenges=[]; return draw() }
  try {
    const list = await listChallenges()
    S.challenges = Array.isArray(list) ? list : list.challenges
    S.turns = S.challenges.filter(c=>c.status==='play'||c.status==='join').length
  } catch { S.challenges = null }
  draw()
}

/** Fetches the board on screen. An answer that arrives after another board was picked is dropped. */
/** Lists already fetched, so going back to one is immediate. Each is still checked again. */
const answers = new Map()
const boardURL = ({by,scope,period,topic}) => by==='topics'?'rankings/topics?'+new URLSearchParams({scope,period}):'rankings?'+new URLSearchParams({scope,period,topic})
async function askBoard(board) {
  const url = boardURL(board), data = await api('GET',url)
  answers.set(url,data)
  return data
}
async function loadBoard(picked) {
  if(S.board.scope==='friends' && !S.social) loadFriends()
  const asked = {}
  S.board = {...S.board,asked,loading:true,failed:null}
  draw()
  try {
    const data = await askBoard(S.board)
    if(S.board.asked!==asked) return
    S.board = {...S.board,data,place:data.place,loading:false,...(picked===true&&{seq:(S.board.seq??0)+1,turned:false})}
    // The other side is likely next, so have it ready.
    if(S.board.by==='players') askBoard({...S.board,by:'topics'}).catch(()=>{})
  } catch(e) {
    if(S.board.asked!==asked) return
    S.board = {...S.board,loading:false,failed:e.message}
  }
  draw()
}
/** The top three on the Friends page. An older answer stays while a new one loads. */
async function loadLeaders() {
  try { S.leaders = await api('GET','rankings?scope=world&period=all&topic=all&limit=3') } catch { S.leaders ||= false }
  draw()
}
function pickBoard(change) {
  // The old list stays, dimmed, until the new one is here.
  S.board = {...S.board,...change,kept:null,tab:null}
  loadBoard(true)
}
/** Goes between Players and By topic. The button moves at once; the page follows when its list is ready. */
async function turnBoard(change,top) {
  const now = S.board, next = {...now,...change}, url = boardURL(next), asked = {}
  if(url===boardURL(now)) { S.board = {...now,tab:null,asked,loading:false}; return draw() }
  S.board = {...now,tab:next.by,asked,loading:true,failed:null}
  draw()
  let data = answers.get(url), failed = null
  const held = !!data
  if(!data) try { data = await askBoard(next) } catch(e) { failed = e.message }
  if(S.board.asked!==asked) return
  const swap = () => {
    S.board = {...S.board,...change,data:data??null,kept:next.by==='topics'?now.data:null,place:data?.place??now.place,loading:false,failed,tab:null,turned:true}
    draw()
    if(top) scrollTo(0)
  }
  if(S.view.name!=='rankings') return swap()
  slide('.rankPage .catBody',next.by==='topics'?1:-1,swap)
  if(held) loadBoard()
}
async function setPlace(body) {
  const place = await api('PUT','rankings/me',{...body,name:displayName(),avatar:S.profile.avatar})
  answers.clear()
  S.board = {...S.board,data:null,kept:null,place}
  loadBoard()
}

// ---------- Friends ----------

/** Friends and requests. On the Friends page this also makes the player's link the first time. */
async function loadFriends(open=S.view.name==='friends') {
  if(S.view.name==='friends') loadLeaders()
  if(!hasDevice() && !open) return
  try {
    const social = await api('GET','friends')
    if(!social.code && open) Object.assign(social,await api('POST','friends/link',me()))
    S.social = social
  } catch { S.social ??= null }
  draw()
}
const me = () => ({name:displayName(),avatar:S.profile.avatar})
/** Fills in a player's page. What the last screen already knew about them shows at once. */
async function loadPerson({id,known}) {
  if(S.person?.pid!==id) S.person = {pid:id,...known}
  try {
    const person = await api('GET','friends/player?full=1&pid='+id)
    if(S.person.pid===id) S.person = person
  } catch(e) { if(S.person.pid===id && !S.person.relation) S.person = {...S.person,failed:e.message} }
  draw()
}
/** Everyone on screen lately, so a page can open with their name and bird already on it. */
const known = pid => {
  const p = [S.board.data?.rows,S.leaders?.rows,S.social?.friends,S.social?.asking,S.social?.asked,S.social?.blocked].flatMap(list=>list||[]).find(p=>p.pid===pid)
  return p && {name:p.name,avatar:p.avatar}
}
const openPerson = (pid,who=known(pid)) => go({name:'player',id:pid,known:who})
/** One change to a friend. Everything on screen that shows them follows. */
async function befriend(path,body) {
  const player = await api('POST','friends'+path,{...body,...me()})
  if(S.met && (S.met.pid===player.pid)) {
    S.met = {...S.met,relation:player.relation}
    if(['asked','friend'].includes(player.relation)) send({action:'friend'})
  }
  if(S.person?.pid===player.pid) { S.person = {...S.person,streak:null,...player}; if(S.view.name==='player') loadPerson(S.view) }
  loadFriends()
  if(S.view.name==='rankings' && !inMatch(S)) loadBoard()
  return player
}
function playerSheet(player,code,menu) {
  modal(menu?esc(player.name):'','<div id="playerBox"></div>',menu?'':'ask')
  mount('#playerBox','PlayerCard',{player,code,menu,async act(path,body) {
    const next = await befriend(path,body)
    if(next.relation==='blocked') {
      const inRoom = S.game?.mode==='party' ? S.game.players.some(p=>p.pid===next.pid) : S.met?.pid===next.pid && S.game
      sheet.close()
      if(inRoom) leave()
      toast(path==='/report'?'Reported and blocked. Thank you.':next.name+' is blocked')
    } else if(code) toast('You and '+next.name+' are friends')
    else if(menu) sheet.close()
    return next
  },challenge:challengeTopic})
}
function challengeTopic(friend) {
  modal('Challenge '+esc(friend.name),'<div id="challengeBox"></div>')
  mount('#challengeBox','ChallengeTopic',{friend,start(topic) {
    sheet.close()
    restart(()=>startDuel({mode:'friend',topic,size:7,difficulty:S.difficulty,to:friend.pid}))
  }})
}
const quietly = job => job.catch(e=>toast(e.message))

// ---------- Sheets ----------

function modal(label,body,cls='') {
  clear(sheet)
  sheet.className = cls+' e2e-scroll'
  sheet.innerHTML = `<div class="sheetHead"><h2 id="heading">${label}</h2>${control('close','X','Close')}</div>${body}`
  if(!sheet.open) sheet.showModal()
  // Start on the sheet itself, or the browser focuses and rings the close button.
  sheet.focus({preventScroll:true})
  sheet.scrollTop = 0
}
const drawSetup = () => { if($('#setupBox')) mount('#setupBox','Setup',{id:S.view.id,size:S.size,difficulty:S.difficulty,profile:S.profile}) }
const drawWarmUp = () => { if($('#warmBox')) mount('#warmBox','WarmUp',{details:S.details?.[S.view.id],failed:S.details===false}) }
/** Notes what a finished game added to the wardrobe, and which of today's goals it finished. */
function earning(play,game) {
  const run = S.profile.daily
  const had = new Set(unlocked(S.profile,categoryOf)), before = new Set(Object.keys(S.profile.earned??{})), fresh = game?.topic && !S.profile.stats[game.topic]?.total
  const result = play(), goals = game && result ? track(S.profile,{...game,fresh,...(result.players?.[1]&&{won:result.players[result.me].score>result.players[1-result.me].score})},categoryOf) : []
  if(goals.length && S.profile.ready) S.pick = 'gift'
  let prizes = []
  if(game && result) {
    const {party,players,me,mode} = result, them = players?.[1-me]
    giveFeats(S.profile,{marks:game.marks,mode,bot:them?.bot,won:party ? party.place===1&&players[me].score>0 : !!them&&players[me].score>them.score})
    prizes = Object.keys(S.profile.earned??{}).filter(key=>!before.has(key) && (key.startsWith('feat-')||info[key.split('.')[0]]))
    S.prizes = prizes
    if(prizes.length) S.prizeTimer = setTimeout(present,1900)
  }
  // The server counts the day for streaks with friends as the game ends, so ask just after.
  if(game && result) setTimeout(()=>loadFriends(false),1200)
  return {result, goals, prizes, shield:game&&result?shieldNews(run,S.profile.daily):undefined, items:unlocked(S.profile,categoryOf).filter(key=>!had.has(key))}
}
/** Hands over what the game won, once the score has had its moment. */
function present() {
  if(!S.prizes?.length || S.game?.phase!=='end' && !S.duel) return
  if(sheet.open) return void (S.prizeTimer = setTimeout(present,1200))
  S.cheer = true
  draw()
  modal('','<div id="prizeBox"></div>','giftSheet prizeSheet')
  mount('#prizeBox','Prize',{profile:S.profile,ids:S.prizes})
  sound('level')
}
function join(code='',key='mixed',count=7,party) {
  modal(party?'Join the party':'Join a friend',`<form id="join" data-topic="${code && key!=='mixed'?esc(key):''}">
    ${code && key?`<p><strong>${esc(title(key))}</strong> · ${count} questions${info[key]?.spoilers?' · Spoilers':''}</p>`:''}
    <label>Room code<input class="codeField" name="code" required pattern="[a-zA-Z2-9]{5}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE" maxlength="5" value="${esc(code.slice(0,5))}"></label>
    <label>Your name<input name="name" maxlength="18" placeholder="Player" autocomplete="nickname" value="${esc(S.profile.name)}"></label>
    <p>${party?'The host starts when everyone is in.':code?'The countdown starts as soon as you join.':'A match starts as soon as you join. A party waits for its host.'}</p>
    <button class="pill primary">Join</button></form>`)
  if(!code) $('#join input').focus({preventScroll:true})
}
function review(index) {
  const match = S.profile.history[index]
  if(!match) return
  const {results,me} = match
  modal('Your answers',results.map((q,i)=>{
    const right = correct(q,me)
    return `<article><small>${i+1} · ${esc(title(q.topic))} · ${q.points?q.points[me]+(q.points[me]===1?' point':' points'):q.winner===me?'You won the point':q.winner===-1?'No point':'Their point'}</small>
    <h3>${esc(q.prompt)}</h3>${q.image?`<img class="clue" src="${esc(asset(q.image))}" alt="${esc(q.alt)}">`:''}<div class="win">${icon('Check',17)} ${esc(solution(q))}</div>
    ${right?'':`<div class="loss">${icon('X',17)} ${esc(responseText(q,q.picks[me]))}</div>`}</article>`
  }).join(''),'review')
}
function rules() {
  modal('How to play',`<article><h3>Pick a match</h3>Quick match mixes seven topics. Open a topic to play 5, 7 or 10 questions on it. Meet a live opponent, send a friend a room code or practise against a bot.</article>
  <article><h3>Play solo</h3>Play any topic alone. Two right answers in a row make the next question harder, and a miss makes it easier. Solo earns XP and counts for your streak and daily goals, but not for rankings. You can switch its clock off in a topic’s match options.</article>
  <article><h3>Bring a party</h3>Two to eight people can share a room and play the same questions together. With four, you can also play 2 against 2: a team’s score is both players’ points added up.</article>
  <article><h3>Be right, and be quick</h3>You get one try per question, and at least 10 seconds. Longer and harder questions give you more. A correct answer scores 20 points if you’re quick, down to 11 as the clock runs out. The last question counts double. On a keyboard, use 1–4 or A–D. In estimates, a guess close to the answer is correct. In ordering rounds, tap the items in order.</article>
  <article><h3>Level up</h3>Every correct answer earns 10 XP for its topic, plus 5 if you were faster. Every 100 XP is a new level. Finish the match to keep your XP.</article>
  <article><h3>Play every day</h3>Finish a game on days in a row to multiply your XP: 1.2× on day two, up to 2× from day six. A shield covers a day you miss. Everyone starts with one, and every 7 days in a row earns another, up to 2.</article>
  <article><h3>Dress up your bird</h3>Play as Dash or Zip. Your XP and days in a row unlock hats, glasses, backdrops and titles. Find them under Customise in your profile.</article>
  <article><h3>Climb the rankings</h3>Points from live matches, finished challenges and the Daily Quiz count in your city, state, country and the world. A new week starts every Monday.</article>
  <article><h3>Challenges</h3>No one around? Send a challenge. You both answer the same questions at different times.</article>${btn('close','Got it','pill primary')}`,'review')
}
/** Dash asks, or tells you something. `act` is the action behind `yes`. */
function ask(question) {
  modal(esc(question.title),'<div id="askBox"></div>')
  mount('#askBox','Ask',question)
}
function askToLeave() {
  if(lesson) return ask({face:'sad',paint:'Challenges',title:lesson.state.kind==='check'?'Leave the check?':lesson.state.kind==='step'?'Leave this step?':'Leave your reviews?',note:'These answers won’t be saved, so you’ll start from the first question next time.',yes:'Leave',no:'Keep going',act:'leave'})
  const mode = S.game?.mode
  ask({face:'sad',paint:'Challenges',title:mode==='solo'?'Leave this game?':'Leave this match?',note:mode==='party'?'The others can keep playing, but you won’t earn XP for this game.':mode==='solo'?'This game won’t earn XP if you leave now.':'The match ends for both of you, and this game won’t earn XP.',yes:'Leave',no:'Keep playing',act:'leave'})
}

// The colour at the top of a category gives way to the page once you scroll past it.
// And once anything has moved, it blurs away under the status bar.
document.addEventListener('scroll',()=>page.toggleAttribute('data-moved',scrollTop()>2),{capture:true,passive:true})
document.addEventListener('scroll',()=>page.toggleAttribute('data-past',scrollTop()>($('.catHead,.me .stage')?.offsetHeight??1e9)-60),{capture:true,passive:true})

// ---------- Live matches ----------

/** A question is on screen, so leaving would cost something. */
const busy = () => ['play','reveal'].includes(S.game?.phase) || S.lesson?.run?.at>0 && S.lesson.stage!=='end'
const send = data => {
  if(socket?.readyState !== WebSocket.OPEN) return false
  socket.send(JSON.stringify({v:6,id:S.game?.id,...data}))
  return true
}
const clearCues = () => { for(const t of cues) clearTimeout(t); cues=[] }
/** Ticks for the last three seconds. */
function cue(left,when) {
  clearCues()
  for(const n of when) if(left>n*1000) cues.push(setTimeout(()=>{ if(!S.pending && !S.game?.answered) sound('tick') },left-n*1000))
}
function noPrizes() { clearTimeout(S.prizeTimer); S.prizes = []; S.cheer = false }
function enterMatch() {
  sheet.close()
  noPrizes()
  if(history.state?.match) return
  remember()
  history.pushState({depth:depth()+1,view:S.view,match:1},'')
}
/** Drops the match without touching history. */
function endMatch() {
  noPrizes()
  clearTimeout(retry)
  clearTimeout(held)
  clearCues()
  send({action:'leave'})
  const old = socket
  socket = reconnecting = null
  S.game = S.pending = S.connecting = null
  S.flashes = {}
  S.tray = false
  old?.close()
  if(lesson) { lesson.stop(); lesson = S.lesson = null }
  if(duel) { duel.stop(); duel = S.duel = null; loadChallenges() }
  sheet.close()
}
function leave(reason='') {
  const back = history.state?.scroll
  endMatch()
  show(S.view,{scroll:back})
  if(history.state?.match) history.back()
  if(reason) toast(reason)
}
function connect(request) {
  if(!S.game) {
    enterMatch()
    S.connecting = true
    S.mode = request.mode
    S.wanted = request.size
    S.topic = request.topic || 'mixed'
    draw()
    scrollTo(0)
  }
  // Stands in for the socket until we know who is playing, so leaving meanwhile still works.
  const opening = socket = {readyState:-1,close(){}}
  tokenSoon().then(token=>{ if(socket===opening) open(request,token) })
}
/** Asks the server for the time a few times in a row. The quickest answer is the one that counts. */
const sync = (ws,times) => { for(let i=0;i<times;i++) setTimeout(()=>{ if(ws===socket) send(clock.ask()) },i*90) }
function open(request,token) {
  clock.reset()
  const ws = new WebSocket(location.origin.replace(/^http/,'ws')+'/ws',token?['quizdash',token]:[])
  socket = ws
  const timeout = setTimeout(()=>{ if(socket===ws) ws.close() },6000)
  ws.onopen = () => { if(socket===ws) { send({...request,name:displayName(),avatar:S.profile.avatar}); sync(ws,5) } }
  ws.onmessage = event => {
    if(ws !== socket) return
    clearTimeout(timeout)
    const next = JSON.parse(event.data)
    if(next.type === 'sync') return clock.hear(next)
    // Every state is complete, so a newer one replaces one still waiting for its moment.
    if(next.type !== 'react' && next.type !== 'friend') clearTimeout(held)
    const wait = next.type==='state' && next.at && clock.ready ? clock.local(next.at)-performance.now() : 0
    if(wait>2) held = setTimeout(()=>{ if(ws===socket) hear(next) },wait)
    else hear(next)
  }
  const hear = next => {
    const old = S.game
    if(next.type === 'exit') {
      if(old?.phase==='end') {
        S.game = {...old,closed:true}
        socket = null
        ws.close()
        draw()
      } else {
        // A closed room still leaves you on its topic, ready to start another.
        if(request.action==='join' && topics.includes(request.topic)) S.notice=['playing','removed','update'].includes(next.kind)?next.reason:'That room has closed. You can start a fresh match here.'
        leave(S.notice && S.view.name==='topic'?'':next.reason)
      }
      return
    }
    if(next.type === 'react') {
      if(next.id===old?.id && S.profile.reactions) { flash(old.mode==='party'?'seat'+old.players[next.from]?.seat:'them',next.reaction); sound('react') }
      return
    }
    if(next.type === 'friend') {
      if(next.id===old?.id) meet(old).then(()=>{ if(S.met?.relation==='asking') sound('react') })
      return
    }
    if(next.type !== 'state') return
    const back = reconnecting
    reconnecting = null
    // Give identical birds contrasting colors in the local player's view.
    if(next.players.length===2 && next.players[0].avatar%AVATARS===next.players[1].avatar%AVATARS && unpack(next.players[0].avatar).kind===unpack(next.players[1].avatar).kind) {
      const them = next.players[1-next.me]
      them.avatar = recolor(them.avatar,them.avatar%AVATARS^1)
    }
    const change = !old || old.id!==next.id || next.phase!==old.phase || next.turn!==old.turn
    const party = next.mode==='party'
    if(party && next.phase==='waiting' && next.players.length>old?.players.length) sound('ready')
    if(next.phase==='end' && next.players[1-next.me]?.again && !old?.players[1-next.me]?.again) sound('ready')
    S.game = next
    S.connecting = false
    S.deadline = next.until && clock.ready ? clock.local(next.until) : performance.now()+Math.max(0,next.left)
    // The connection dropped with an answer on its way.
    if(!change && back && S.pending && next.phase==='play' && !next.answered) send({action:'pick',...S.pending,turn:next.turn,ms:S.tapped})
    if(change) {
      S.pending = null
      S.seen = performance.now()
      if(next.phase!=='reveal') S.tray = false
      clearCues()
      if(next.phase==='ready') {
        sync(ws,3)
        sheet.close()
        for(const path of next.preload??[]) { const image=new Image(); image.src=asset(path) }
        sound('ready')
        cue(next.left,[2,1])
      }
      if(next.phase==='waiting') sound('queue')
      if(next.phase==='play') { sound('go'); if(next.solo?.timed!==false) cue(next.left,[3,2,1]) }
      if(next.phase==='reveal') {
        const q = next.results.at(-1)
        // Stepping up a difficulty in solo gets the bigger sound.
        const harder = next.solo && ['easy','medium','hard'].indexOf(next.solo.next)>['easy','medium','hard'].indexOf(next.solo.level)
        sound(harder?'level':(q.points?q.points[next.me]>0:q.winner===next.me)?'right':correct(q,next.me)?'close':'wrong')
      }
      if(next.phase==='end') {
        sheet.close()
        if(party||next.solo) S.met = null; else meet(next)
        S.profile = read()
        const {result,items,goals,shield,prizes} = earning(()=>record(S.profile,next),{marks:next.results.map(q=>correct(q,next.me)),topic:info[next.topic]?next.topic:null,last:next.results.at(-1)?.topic})
        if(result) Object.assign(result,{items,goals,shield,prizes})
        persist()
        if(next.solo) {
          // The score to beat and the level to start from next time, kept on this device.
          const kept = (S.profile.solo ??= {})[next.topic] ??= {best:{}}, score = next.players[0].score, key = next.size+(next.solo.timed===false?'-calm':'')
          S.soloWas = kept.best[key] ?? 0
          kept.best[key] = Math.max(S.soloWas,score)
          kept.level = next.solo.next
          persist()
        }
        const two = headToHead(next), mine = two.players[two.me].score, theirs = next.solo ? next.max*.6 : two.players[1-two.me].score
        sound(items.length||result?.awards.length||result?.upgrades.length?'level':mine>theirs?'win':'end')
      }
    }
    draw()
    if(!old || old.phase!==next.phase && next.phase!=='reveal') { scrollTo(0); if(next.phase!=='play') root.querySelector('main').focus({preventScroll:true}) }
  }
  ws.onclose = () => {
    clearTimeout(timeout)
    if(ws!==socket) return
    // A party keeps your seat for its next game.
    if(S.game?.phase==='end' && (S.game.closed || S.game.mode!=='party')) {
      S.game = {...S.game,closed:true}
      return draw()
    }
    const first = !reconnecting
    reconnecting ??= Date.now()
    if(S.game?.phase==='end' && Date.now()-reconnecting>12000) { S.game={...S.game,closed:true}; return draw() }
    if(!S.game || Date.now()-reconnecting>12000) { leave(); return void setTimeout(()=>{ if(!inMatch(S)&&!sheet.open) ask({face:'sad',paint:'Offline',title:'Match ended',note:'The connection was lost. Please try again.'}) },500) }
    toast('Connection lost. Rejoining…')
    // Most drops are a change of network, so the first try comes at once.
    retry = setTimeout(()=>connect({action:'resume',code:S.game.code,token:S.game.token}),first?150:900)
  }
}
setInterval(()=>{ if(S.game && !reconnecting) send(clock.ask()) },25000)
function start(mode,topic=S.view.id,size=S.size) {
  // Solo carries on from the level you reached on this topic.
  const solo = mode==='solo' && {level:S.profile.solo?.[topic]?.level,timed:S.profile.soloClock!==false}
  connect({action:'create',mode,size,topic,difficulty:S.difficulty,seen:seenFor(S.profile,topic),...solo})
}
function submit(pick) {
  if(lesson) return lesson.submit(pick)
  if(duel) return duel.submit(pick)
  const {game} = S
  if(game?.phase!=='play' || S.pending || game.answered || performance.now()>=S.deadline) return
  // From when this player saw the question, if it got here late.
  const ms = game.at && clock.ready ? Math.max(0,Math.round(performance.now()-Math.max(S.seen,clock.local(game.at)))) : undefined
  if(!send({action:'pick',...pick,turn:game.turn,ms})) return
  S.tapped = ms
  S.pending = pick
  sound('lock')
  navigator.vibrate?.(15)
  draw()
}

/** Shows a reaction beside whoever sent it for a moment. */
let flashed = 0
function flash(who,reaction) {
  if(!Object.hasOwn(reactions,reaction)) return
  const key = ++flashed
  S.flashes = {...S.flashes,[who]:{reaction,key}}
  draw()
  setTimeout(()=>{ if(S.flashes[who]?.key===key) { S.flashes = {...S.flashes,[who]:null}; draw() } },2600)
}

/** Finds out who you just played, for the buttons under the score. */
async function meet({id,players,me}) {
  const {pid} = players[1-me]
  if(!pid || pid===players[me].pid) return S.met = null
  if(S.met?.pid===pid && S.met.relation==='friend') return S.met = {...S.met,id}
  try {
    const player = await api('GET','friends/player?pid='+pid)
    if(S.game?.id!==id) return
    S.met = {...player,name:players[1-me].name,id}
    draw()
  } catch {} // The result is complete without it.
}

// ---------- Challenges ----------

function startDuel(launch) {
  enterMatch()
  if(launch.daily) launch = {...launch,played({day,score}) {
    S.quiz = {day,score}
    try { localStorage.setItem('quizdash.quiz',JSON.stringify(S.quiz)) } catch {}
  }}
  S.goals = []
  S.shield = null
  duel = createDuel(launch,{
    name:displayName(), avatar:S.profile.avatar, sound,
    seen:launch.learn ? launch.seen : launch.topic ? seenFor(S.profile,launch.topic) : undefined,
    award(id,results,learn) {
      S.profile = read()
      if(learn) { attendOnce(S.profile,id); persist(); setTimeout(()=>loadFriends(false),1200); return }
      const topic = results.every(q=>q.topic===results[0].topic) ? results[0]?.topic : null
      const {items,goals,shield} = earning(()=>award(S.profile,id,results),{marks:results.map(q=>q.correct),topic,last:results.at(-1)?.topic})
      S.goals = goals
      S.shield = shield
      persist()
      if(items.length) toast('New for '+characters[unpack(S.profile.avatar).kind].name+': '+items.map(key=>{const [part,i]=key.split('.');return looks[part][i].name}).join(', '))
    },
    change() { S.duel={...duel.state}; draw() }
  })
  S.duel = {...duel.state}
  draw()
  scrollTo(0)
  duel.begin()
}

// ---------- Learn ----------

/** Shares Learn progress with the account, when there is one. */
const shareLearn = () => syncLearn(learned,progress=>{
  const now = mergeLearn(S.profile.learn,progress)
  if(sameProgress(now,learned())) return
  S.profile = {...S.profile,learn:now}
  const held = Object.keys(S.profile.earned??{}).length
  giveCourses(S.profile,courses)
  if(Object.keys(S.profile.earned??{}).length>held) persist()
  else save(S.profile)
  draw()
})
const learning = () => learnViews.includes(S.view.name)
document.addEventListener('visibilitychange',()=>{ if(!document.hidden && learning() && !inMatch(S)) shareLearn() })
/** The list of paths, once a visit. */
function loadLearn() { shareLearn(); return loadPaths() }
/** Home needs the list only for someone who has been learning, so it stays quick for everyone else. */
function loadHomeLearn() { if(lately(learned(),dayKey())) loadPaths() }
async function loadPaths() {
  if(S.learn.index || S.learn.loading) return
  S.learn = {loading:true}
  try { S.learn = {index:await loadIndex()} } catch { S.learn = {failed:true} }
  draw()
}
const learned = () => ({...blankLearn(),...S.profile.learn})
function startLesson(launch) {
  enterMatch()
  lesson = createLesson(launch,{
    index:S.learn.index, progress:learned, day:()=>dayKey(), sound, tricks:true,
    save(progress) {
      S.profile = read()
      S.profile.learn = progress
      giveCourses(S.profile,courses)
      attend(S.profile)
      persist()
      shareLearn()
    },
    change() {
      const stage = S.lesson?.stage, item = S.lesson?.item
      S.lesson = {...lesson.state}
      if(!stage || stage==='loading') for(const path of S.lesson.pictures??[]) { const image=new Image(); image.src=asset(path) }
      draw()
      if(S.lesson.stage!==stage && S.lesson.stage!=='why' || S.lesson.item!==item) scrollTo(0)
    }
  })
  S.lesson = {...lesson.state}
  draw()
  scrollTo(0)
  lesson.begin()
}

// ---------- Sharing ----------

let inviteOrigin = location.origin
if(['localhost','127.0.0.1','[::1]'].includes(location.hostname)) {
  fetch('/lan').then(res=>res.json()).then(({address})=>{
    if(!address) return
    const url = new URL(location.origin)
    url.hostname = address
    inviteOrigin = url.origin
    S.local = true
  }).catch(()=>{})
}
function gameURL(topic,params) {
  const link = new URL(topic==='mixed'?'/':'/quiz/'+topic+'/',inviteOrigin)
  for(const [key,value] of Object.entries(params)) link.searchParams.set(key,value)
  return link.href
}
Object.defineProperty(S,'inviteURL',{enumerable:true,get:()=>S.game?gameURL(S.game.topic,{room:S.game.code,n:S.game.size,...(S.game.mode==='party'&&{party:1})}):''})
async function share(text,url,name='Quizdash') {
  try {
    if(navigator.share) await navigator.share({title:name,text,url})
    else await copy(text+' '+url)
  } catch(e) { if(e.name!=='AbortError') await copy(text+' '+url) }
}
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    toast('Copied to clipboard')
    sound('close')
  } catch {
    const field = $('#awardCopy')??$('#invite')
    if(!field) return
    field.value = text
    field.hidden = false
    field.select()
    if(document.execCommand('copy')) toast('Copied to clipboard')
  }
}

// ---------- Everything you can press ----------

let reactedAt = -Infinity
S.reacted = !!stored('quizdash.reacted')
// A tap anywhere else puts the reactions away.
addEventListener('pointerdown',e=>{ if(S.tray && !e.target.closest?.('.reactions,[data-do=tray]')) { S.tray=false; draw() } })
const keepRecent = () => { try { localStorage.setItem('quizdash.recent',JSON.stringify(S.recent)) } catch {} }
const actions = {
  back,
  tap(){},
  tab(name) { if(name!==S.view.name) go({name}); else if(name==='topics') { S.view={name}; if($('#q')) $('#q').value=''; draw(); scrollTo(0) } },
  pick(key) { const list=picks(S), n=list.length, step=list.findIndex(p=>p.key===key)-list.findIndex(p=>p.key===S.pick); S.way=((step+n)%n)<=n/2?1:-1; S.pick=key; draw() },
  play:topic=>start('random',topic),
  setup() { modal('Match Options','<div id="setupBox"></div>','painted'); drawSetup() },
  warmup() { S.details ||= null; modal('Warm Up','<div id="warmBox"></div>','painted'); drawWarmUp(); loadDetails() },
  together() { modal('Play with Friends','<div id="togetherBox"></div>','painted'); mount('#togetherBox','Together',{}) },
  search() { if(S.view.name!=='topics') go({name:'topics'}); $('#q').focus() },
  endSearch() { S.view={name:'topics'}; $('#q').value=''; $('#q').blur(); remember(); draw(); scrollTo(0) },
  clearRecent() { S.recent=[]; keepRecent(); draw() },
  view:name=>go({name}),
  ranks(topic) { S.board = {...S.board,by:'players',topic,data:null,kept:null,tab:null,turned:false}; go({name:'rankings'}) },
  boardBy(by) { if(by!==(S.board.tab??S.board.by)) turnBoard({by,topic:by===S.board.by?S.board.topic:'all'}) },
  topicBoard(topic) { turnBoard({by:'players',topic},true) },
  reloadBoard:()=>loadBoard(),
  choose(what) {
    modal({scope:'Ranked against',period:'Points from',topic:'Topic'}[what],'<div id="chooseBox"></div>',what==='topic'?'chooser tall':'chooser')
    mount('#chooseBox','Choose',{what,value:S.board[what],place:S.board.place,pick(value) {
      sheet.close()
      if(value!==S.board[what]) pickBoard({[what]:value})
    }})
  },
  confirmPlace() { setPlace({place:S.board.place.suggested,hidden:false}).catch(e=>toast(e.message)) },
  showMe() { setPlace({hidden:false}).catch(e=>toast(e.message)) },
  async place() {
    if(!S.board.place) await loadBoard()
    const {place} = S.board
    if(!place) return toast('Rankings didn’t load. Try again.')
    modal('Your place','<div id="placeBox"></div>')
    mount('#placeBox','PlacePicker',{place,me:{name:displayName(),avatar:S.profile.avatar},async save(at,hidden) {
      await setPlace({place:at,hidden})
      sheet.close()
      toast(hidden?'You’re hidden from rankings':'Place saved')
    }})
  },
  // After a match, a sheet keeps the result on screen.
  player(pid) { if(inMatch(S)) quietly(api('GET','friends/player?pid='+pid).then(p=>playerSheet(p))); else openPerson(pid) },
  reloadPerson() { S.person=null; draw(); loadPerson(S.view) },
  morePerson() { playerSheet(S.person,null,true) },
  challengePerson() { challengeTopic(S.person) },
  accept(pid) { quietly(befriend('',{pid}).then(p=>{ if(p.relation==='friend') toast('You and '+p.name+' are friends') })) },
  decline(pid) { quietly(befriend('/remove',{pid})) },
  unblock(pid) { quietly(befriend('/unblock',{pid}).then(p=>toast(p.name+' is unblocked'))) },
  reloadFriends() { S.social=undefined; draw(); loadFriends() },
  /** The best players anywhere, ever. */
  leaders() {
    // The three on the card are already here. The rest follow.
    const first = S.leaders?.rows?.length ? {...S.leaders,brief:true} : null
    S.board = {...S.board,by:'players',scope:'world',period:'all',topic:'all',data:first,kept:null,tab:null,turned:false,place:S.leaders?.place??S.board.place}
    go({name:'rankings'})
  },
  ranksFriends() { S.board = {...S.board,by:'players',scope:'friends',period:'all',topic:'all',data:null,kept:null,tab:null,turned:false}; go({name:'rankings'}) },
  shareFriend() { share('Be my friend on Quizdash, then play me.',new URL('/?friend='+S.social.code,inviteOrigin).href,'Quizdash') },
  newFriendLink:()=>ask({face:'think',paint:'Friends',title:'Replace your friend link?',note:'The link you shared before stops working. Your friends stay.',yes:'Replace link',act:'friendLinkConfirmed',danger:false}),
  friendLinkConfirmed() { quietly(api('POST','friends/link',me()).then(({code})=>{ S.social={...S.social,code}; sheet.close(); draw(); toast('Your new link is ready to share') })) },
  addFriend() { modal('Add a friend','<div id="addBox"></div>'); mount('#addBox','AddFriend',{social:S.social}) },
  name() {
    modal('Name and username','<div id="nameBox"></div>')
    const was = S.social?.username ?? ''
    mount('#nameBox','EditName',{name:S.profile.name,username:was,async save(name,username) {
      S.profile = {...S.profile,name}
      if(username!==was) S.social = {...S.social,...await api('POST','friends/me',{...me(),username})}
      persist()
      // So the rankings and friends see it now, not after the next game.
      if(hasDevice()) await api('PUT','rankings/me',me()).then(()=>answers.clear(),()=>{})
      sheet.close()
      draw()
      if(S.view.name==='rankings') loadBoard()
      toast('Saved')
    }})
  },
  bird(part='kind') {
    const open = () => { S.trying=S.profile.avatar; S.worn=[]; S.part=part; go({name:'bird'}) }
    if(!inMatch(S)) return open()
    // Leaving the match steps back in history first.
    addEventListener('popstate',()=>setTimeout(open),{once:true})
    leave()
  },
  /** From a finished course to Learn. */
  subjects() {
    addEventListener('popstate',()=>setTimeout(()=>go({name:'learn'})),{once:true})
    leave()
  },
  dress:part=>actions.bird(part),
  gift() {
    modal('','<div id="giftBox"></div>','giftSheet')
    mount('#giftBox','Gift',{avatar:S.profile.avatar,open() {
      S.profile = read()
      const {result,items} = earning(()=>openGift(S.profile))
      if(!result) return null
      persist()
      sound('level')
      draw()
      return {...result,item:items[0],profile:S.profile}
    }})
  },
  /** Puts on one item, like 'head.10', wherever you are. */
  putOn(key) {
    const [part,i] = key.split('.')
    S.profile = {...S.profile,avatar:pack({...unpack(S.profile.avatar),[part]:+i})}
    persist()
    sheet.close()
    sound('ready')
    draw()
  },
  part(part) { S.part=part; draw(); $('.fitTabs [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'}) },
  /** Plays as Dash or Zip from now on. */
  playAs(kind) {
    const field = $('#hello'), now = unpack(S.profile.avatar)
    if(now.kind===+kind) return
    // Each comes in its own colours; the rest of the outfit stays on.
    S.profile = {...S.profile,...field&&{name:field.value.trim().slice(0,18)},avatar:pack({...now,kind:+kind,mascot:0})}
    persist()
    sound('ready')
    draw()
  },
  streak() {
    modal('Your streak','<div id="streak"></div>')
    mount('#streak','Week',{profile:S.profile,social:S.social})
  },
  try(n) { if(+n!==S.trying) S.worn=[...S.worn??[],S.trying].slice(-30); S.trying=+n; sound('tap'); draw(); $('.rail [aria-checked=true]')?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'}) },
  undoLook() { if(!S.worn?.length) return; S.trying=S.worn.at(-1); S.worn=S.worn.slice(0,-1); sound('tap'); draw() },
  shuffleBird() {
    const any = part => { const own=looks[part].flatMap((item,i)=>progressTo(item,S.profile,categoryOf).done?[i]:[]); return own[Math.floor(Math.random()*own.length)] }
    const dyed = () => Math.random()<.5?0:Math.floor(Math.random()*dyes.length)
    S.worn = [...S.worn??[],S.trying??S.profile.avatar].slice(-30)
    S.trying = pack({kind:unpack(S.trying??S.profile.avatar).kind,hoodie:dyed(),shorts:dyed(),shoes:dyed(),mascot:Math.floor(Math.random()*MASCOTS),head:any('head'),eyes:any('eyes'),back:any('back'),title:any('title')})
    draw()
  },
  wear() {
    S.profile = {...S.profile,avatar:S.trying??S.profile.avatar}
    persist()
    sound('ready')
    back()
  },
  flip(id) { S.profile={...S.profile,[id]:!S.profile[id]}; persist(); sound('ready'); draw() },
  step(n) {
    const field = $('#hello')
    if(field) { S.profile={...S.profile,name:field.value.trim().slice(0,18)}; persist() }
    if(+n>4 || +n===4&&user) return begun()
    // Signing in with Google leaves the page, so what they like is kept now.
    if(+n===4) try { localStorage.setItem('quizdash.likes',JSON.stringify(S.likes)) } catch {}
    S.step = +n
    draw()
    scrollTo(0)
  },
  hatch(i) { S.profile={...S.profile,name:$('#hello').value.trim().slice(0,18),avatar:recolor(S.profile.avatar,+i)}; draw() },
  like(name) { S.likes = S.likes.includes(name)?S.likes.filter(n=>n!==name):[...S.likes,name]; draw() },
  challengeFriend(pid) { challengeTopic(S.social.friends.find(p=>p.pid===pid)) },
  declineChallenge() { const {id}=duel; quietly(api('POST','challenges/'+id+'/decline',{}).then(()=>leave('Challenge declined'))) },
  daily:()=>startDuel({daily:true}),
  dailyRanks() {
    // Leaving steps back in history first.
    addEventListener('popstate',()=>setTimeout(()=>actions.ranks('daily')),{once:true})
    leave()
  },
  shareDaily() { share(`I scored ${S.duel.summary.score} in today’s Quizdash Daily Quiz. Can you beat that?`,new URL('/?daily=1',inviteOrigin).href,'Quizdash Daily Quiz') },
  subject:id=>go({name:'subject',id}),
  path:id=>go({name:'path',id}),
  unit:id=>go({name:'unit',id}),
  reloadLearn:()=>{ S.learn={}; draw(); loadLearn() },
  way(id) { S.profile={...S.profile,learn:chooseWay(learned(),S.view.name==='unit'?findUnit(S.learn.index,S.view.id).path.id:S.view.id,id,Date.now())}; persist(); draw(); shareLearn() },
  lesson:step=>restart(()=>startLesson({step})),
  check:unit=>restart(()=>startLesson({check:unit})),
  recall:()=>restart(()=>startLesson({reviews:true})),
  retryLesson() { const {launch}=S.lesson; restart(()=>startLesson(launch)) },
  onward:()=>lesson?.next(),
  category:id=>go({name:'category',id}),
  topic(id) {
    if(S.view.name==='topics' && S.view.searching) { S.recent=addRecent(S.recent,id); keepRecent() }
    go({name:'topic',id})
  },
  quick:mode=>start(mode,'mixed',7),
  start:mode=>start(mode),
  size(n) { S.size=+n; draw(); drawSetup() },
  difficulty(id) { S.difficulty=id; draw(); drawSetup() },
  soloClock(id) { S.profile.soloClock=id!=='off'; persist(); drawSetup() },
  save(id) {
    const {profile} = S, saved = profile.saved.includes(id)
    S.profile = {...profile,saved:saved?profile.saved.filter(k=>k!==id):[id,...profile.saved]}
    persist()
    draw()
    drawSetup()
  },
  join:()=>join(),
  rules, close:()=>sheet.close(),
  review:i=>review(+i),
  mode(value) { window.setQuizdashMode(value); draw() },
  sound() {
    S.profile = {...S.profile,sound:!S.profile.sound}
    persist()
    sound('close')
    draw()
  },

  tray() { S.tray=!S.tray; draw() },
  react(reaction) {
    if(performance.now()-reactedAt<1300 || !send({action:'react',reaction})) return
    reactedAt = performance.now()
    if(!S.reacted) { S.reacted = true; try { localStorage.setItem('quizdash.reacted','1') } catch {} }
    S.tray = false
    const {mode,players,me} = S.game
    flash(mode==='party'?'seat'+players[me].seat:'me',reaction)
  },
  muteReactions() {
    S.profile = {...S.profile,reactions:!S.profile.reactions}
    if(!S.profile.reactions) S.flashes = {...S.flashes,them:null}
    persist()
    draw()
  },
  practice:()=>send({action:'practice'}),
  again:()=>send({action:'again'}),
  begin:()=>send({action:'begin'}),
  teams:value=>send({action:'teams',teams:value==='on'}),
  side:team=>send({action:'side',team:+team}),
  kick:seat=>send({action:'remove',seat:+seat}),
  newParty() { const {topic,size}=S.game; restart(()=>start('party',topic,size)) },
  cancelAgain:()=>send({action:'cancelAgain'}),
  soloAgain() { const {topic,size}=S.game; restart(()=>start('solo',topic,size)) },
  another() { const {topic,size}=S.game; restart(()=>start('random',topic,size)) },
  newInvite() { const {topic,size}=S.game; restart(()=>start('private',topic,size)) },
  share() { const {topic,size,code,mode}=S.game; share(mode==='party'?`Join my ${title(topic)} party on Quizdash. Room ${code}.`:`Join my ${size}-question ${title(topic)} match on Quizdash. Room ${code}.`,S.inviteURL,title(topic)+' · Quizdash') },
  copy:()=>copy(S.inviteURL),
  resultShare() {
    const {topic,size,id} = S.game, match = S.profile.history.find(m=>m.id===id)
    share(match?`I got ${match.correct}/${size} right in ${title(topic)} on Quizdash. Can you beat that?`:`Play me at ${title(topic)} on Quizdash.`,gameURL(topic,{play:1,n:size}),title(topic)+' · Quizdash')
  },
  leave:()=>leave(),
  exit:()=>busy()?askToLeave():leave(),

  challenge(mode) {
    // From the waiting room this gives up the live search and plays the same settings alone.
    const topic = S.game?.topic ?? S.view.id, size = S.game?.size ?? S.size
    const start = friend => restart(()=>startDuel({mode,topic,size,difficulty:S.difficulty,to:friend?.pid}))
    if(mode!=='friend' || !S.social?.friends.length) return start()
    modal('Who do you want to challenge?','<div id="challengeBox"></div>')
    mount('#challengeBox','ChallengeWho',{friends:S.social.friends,start(friend) { sheet.close(); start(friend) }})
  },
  /** Sends a friend seven questions from a Learn unit, or from a whole course. */
  dare(id) {
    const {index} = S.learn, at = findUnit(index,id), path = at?.path??findPath(index,id)
    const learn = {id,path:path.id,title:(at?.unit??path).title}, seen = S.lesson?.asked
    const start = friend => restart(()=>startDuel({mode:'friend',learn,size:7,seen,to:friend?.pid}))
    if(!S.social?.friends.length) return start()
    modal('Who do you want to challenge?','<div id="challengeBox"></div>')
    mount('#challengeBox','ChallengeWho',{friends:S.social.friends,start(friend) { sheet.close(); start(friend) }})
  },
  openChallenge:id=>startDuel({id}),
  playChallenge:()=>duel.play(),
  shareChallenge() {
    const {topic,learn} = S.duel, name = learn?.title??title(topic)
    share(`Beat my score in ${name} on Quizdash. Same questions, same clock.`,gameURL(topic,{challenge:duel.id}),name+' · Quizdash')
  },
  reloadChallenges() { S.challenges=undefined; draw(); loadChallenges() },

  account(start) {
    modal(user?'Your account':'Sign in','<div id="account"></div>',user?'':'doorSheet')
    mount('#account','AccountPanel',{user,start,submit:async(mode,data)=>{
      await authenticate(mode,data,displayName())
      if(mode==='verify'||mode==='signin') {
        S.profile = await restore(S.profile)
        persist()
        shareLearn()
        sheet.close()
        if(S.view.name==='welcome') begun()
        draw()
        loadFriends()
        toast('Progress synced')
      }
    }})
  },
  removeAccount:()=>ask({face:'sad',paint:'Gift',title:'Delete your account?',note:'This removes your account, synced progress, friends, username and challenges for good.',yes:'Delete account',no:'Keep it',act:'deleteConfirmed'}),
  deleteConfirmed:()=>signOut(true),
  logout:()=>ask({face:'sad',paint:'Offline',title:'Sign out?',note:'Everything is saved. Sign in again to pick up where you left off.',yes:'Sign out',no:'Stay',act:'logoutConfirmed',danger:false}),
  logoutConfirmed:()=>signOut(false),
  award(id) {
    modal('','<div id="award"></div>','giftSheet')
    mount('#award','AwardDetail',{profile:S.profile,id})
  },
  shareAward(id) {
    const [topic,n] = id.split('.')
    const course = courses.find(c=>'course-'+c.id===topic)
    if(course) return share('I finished the '+course.title+' course on Quizdash. Can you?',gameURL('mixed',{}))
    const feat = feats.find(f=>'feat-'+f.id===topic)
    if(feat) return share('I won '+titled(feat.name)+' on Quizdash. Can you match it?',gameURL('mixed',{}))
    share('I earned '+titled(tiers.find(t=>t.xp===+n).name)+' in '+title(topic)+' on Quizdash. Can you match it?',gameURL(topic,{play:1}))
  }
}
/** Swaps one match for another in the same history entry. */
function restart(next) { if(inMatch(S)) endMatch(); next() }
function signOut(remove) {
  logout(remove).then(guest=>{
    S.profile = guest
    S.social = undefined
    sheet.close()
    draw()
    toast('Back to guest mode')
  }).catch(e=>toast(e.message))
}

document.addEventListener('click',e=>{
  if(e.target===sheet && e.detail) {
    const r = e.target.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) e.target.close()
  }
  const button = e.target.closest('[data-do]')
  if(!button) return
  // Links keep opening in a new tab, copying and so on.
  if(button.href) {
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return
    e.preventDefault()
  }
  const at = button.dataset.do.indexOf(':'), whole = button.dataset.do
  const [action,param] = at<0?[whole]:[whole.slice(0,at),whole.slice(at+1)]
  unlock()
  if(action!=='sound') sound('tap')
  actions[action]?.(param,button)
})
// Answers aren't data-do buttons, but the first press anywhere should still unlock sound.
document.addEventListener('pointerdown',unlock,{once:true})
// Read on the way down: React puts a controlled menu back to its old value before the event comes up.
document.addEventListener('change',e=>{
},true)
document.addEventListener('submit',e=>{
  if(e.target.id!=='findFriend') return
  e.preventDefault()
  const username = new FormData(e.target).get('username')
  quietly(api('GET','friends/player?username='+encodeURIComponent(username)).then(p=>{ e.target.reset(); openPerson(p.pid,{name:p.name,avatar:p.avatar}) }))
})
// Going into the field turns Topics into search.
document.addEventListener('focusin',e=>{
  if(e.target.id!=='q' || S.view.searching) return
  S.view = {...S.view,searching:true}
  remember()
  draw()
})
document.addEventListener('input',e=>{
  if(e.target.id!=='q') return
  S.view = {...S.view,searching:true,q:e.target.value}
  remember()
  draw()
})
document.addEventListener('keydown',e=>{
  if(sheet.open || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
  const typing = e.target.matches('input:not([type=range]),select,textarea')
  if(inMatch(S)) {
    if(e.key==='Escape') return $('[data-do="exit"]')?.click()
    if(typing) return
    const n = /^[1-4]$/.test(e.key)?+e.key:'abcd'.indexOf(e.key.toLowerCase())+1
    if(n && e.key.length===1) $(`.answers .answer:nth-child(${n})`)?.click()
    const side = {ArrowLeft:'.no',f:'.no',ArrowRight:'.yes',t:'.yes'}[e.key]
    if(side) $('.verdicts '+side)?.click()
  } else if(e.key==='/' && !typing) {
    e.preventDefault()
    actions.search()
  } else if(e.key==='Escape' && S.view.searching) actions.endSearch()
  else if(e.key==='Escape' && S.view.name!=='home') back()
  else if(S.view.name==='home' && ['ArrowRight','ArrowLeft'].includes(e.key)) { const list=picks(S), n=list.length; actions.pick(list[(list.findIndex(p=>p.key===S.pick)+(e.key==='ArrowRight'?1:n-1))%n].key) }
})
sheet.addEventListener('submit',e=>{
  e.preventDefault()
  unlock()
  if(['email','place','findFriend'].includes(e.target.id)) return
  const form = new FormData(e.target)
  S.profile = {...S.profile,name:form.get('name').trim().slice(0,18)}
  persist()
  sheet.close()
  if(e.target.id==='join') {
    const topic = e.target.dataset.topic
    connect({action:'join',code:form.get('code').toUpperCase(),topic,seen:seenFor(S.profile,topic||'mixed')})
  } else {
    draw()
    sound('close')
  }
})
window.addEventListener('storage',event=>{
  if(event.key===(user?'quizdash.v1.'+user.id:'quizdash.v1') && !inMatch(S) && !sheet.open) { S.profile=read(); draw() }
})

// ---------- Start ----------

const params = new URLSearchParams(location.search)
const authResult = params.get('auth'), room = params.get('room'), invited = params.get('challenge'), friendCode = params.get('friend'), number = Number(params.get('n'))
if([5,7,10].includes(number)) S.size = number
S.view = viewFrom(params)
// Someone new who came to the front door. A link to a game or a topic goes straight there.
if(!location.search && S.view.name==='home' && !stored('quizdash.met') && !S.profile.name && !S.profile.history.length && !Object.keys(S.profile.stats).length) S.view = {name:'welcome'}
if(S.view.name==='topics') S.view = {name:'topics',searching:!!history.state?.view?.searching||params.get('view')==='search',q:history.state?.view?.q}
if(S.view.name==='player') { S.view.known = history.state?.view?.known; S.person = {pid:S.view.id,...S.view.known} }
// Browsers restore scroll before the page is drawn, so the game does it.
history.scrollRestoration = 'manual'
const scroll = history.state?.scroll
history.replaceState({depth:depth(),view:S.view},'',urlFor(S.view))

startViews(root,submit,set=>{
  render = set
  // Let React finish taking over the page first.
  queueMicrotask(()=>{
    draw()
    delete page.dataset.deep
    if(scroll) scrollTo(scroll)
    if(S.view.name==='challenges' || hasDevice()) loadChallenges()
    if(S.view.name==='rankings') loadBoard()
    if(S.view.name==='player') loadPerson(S.view)
    if(learnViews.includes(S.view.name)) loadLearn()
    if(S.view.name==='home') loadHomeLearn()
    if(S.view.name==='topic' && taught(S.view.id)) loadPaths()
    loadFriends()
    if(room) join(room,S.view.name==='topic'?S.view.id:params.has('n')?'mixed':'',S.size,params.has('party'))
    else if(/^[\w-]{4,64}$/.test(invited??'')) startDuel({id:invited})
    else if(params.has('daily')) startDuel({daily:true})
    else if(/^[a-z0-9]{10}$/i.test(friendCode??'')) quietly(api('GET','friends/player?code='+friendCode).then(p=>playerSheet(p,friendCode)))
    if(authResult==='failed') toast('Google sign-in didn’t finish. Try again or verify your email.')
  })
})
restore(authResult==='success'?S.profile:null).then(profile=>{
  S.profile = profile
  if(authResult==='success') { persist(); toast('Progress synced') }
  if(authResult==='success' || learning()) shareLearn()
  if(S.view.name==='home') loadHomeLearn()
  draw()
  // The page may have asked as a guest first.
  loadFriends()
  loadChallenges()
}).catch(()=>{ if(authResult==='success') toast('Unable to sync. Please sign in again.') })
