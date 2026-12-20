import {icons} from './icons.js'
import {level} from './progress.js'

import {catalog} from './catalog.js'
const info = Object.fromEntries(catalog.map(p=>[p.id,p]))
const topics = catalog.map(p=>p.id)
const colors = {...Object.fromEntries(catalog.map(p=>[p.id,p.color])),mixed:'#b7a3ff'}
const categories = ['All','Saved',...new Set(catalog.map(p=>p.category))]
const title = k => k==='mixed' ? 'Mixed topics' : (info[k]?.title ?? 'Past quiz')
const icon = (name,size=19) => `<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`
const esc = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const avatar = n => `<img class="avatar" alt="" src="/art/player${n%2}.webp" style="filter:hue-rotate(${[0,115,230,55,170,290][Math.floor(n/2)%6]}deg)">`
const art = k => k === 'mixed' ? `<span class="mixed">${icon('Shuffle',30)}</span>` : `<img class="art${info[k]?.landscape?' landscape':''}" alt="" src="/${info[k]?.cover ?? "art/geography.webp"}">`
const btn = (action,label,cls='pill',extra='') => `<button type="button" data-do="${action}" class="${cls}" ${extra}>${label}</button>`
const control = (action,glyph,label) => btn(action,icon(glyph,20),'round',`aria-label="${label}" title="${label}"`)
const soundBtn = profile => control('sound', profile.sound?'Volume2':'VolumeX',profile.sound?'Mute sounds':'Enable sounds')

function header(profile,tab='Play') {
  return `<header>
    ${btn('tab:Play',icon('Zap',29)+'Quizdash','brand')}
    <nav aria-label="Main">${[['Play','Gamepad2'],['Progress','ChartNoAxesColumn'],['History','History']].map(([name,symbol])=>
    btn('tab:'+name,icon(symbol)+name,tab===name?'active':'',tab===name?'aria-current="page"':'')).join('')}</nav>
    <div class="tools">${btn('join',icon('Ticket',18)+'Join game','pill small')}${soundBtn(profile)}${btn('profile',avatar(profile.avatar),'profile','aria-label="Player settings"')}</div>
  </header>`
}

function lobby(profile,sort='Recommended',category='All') {
  return `<section class="hero">
    <div class="heroContent">
      <div class="eyebrow">${icon('Swords',17)} 1v1 trivia</div>
      <h1>Quick match</h1>
      <p>Mixed topics <b>·</b> 7 questions <b>·</b> 10s each</p>
      <div class="actions">${btn('quick',icon('Zap',19)+'Play now','pill light')}${btn('invite',icon('UserRoundPlus',19)+'Invite friend','pill glass')}</div>
    </div>
  </section>
  <section class="topiclist">
    <div class="line"><h2>Explore quizzes</h2>
      <div class="tools">${btn('sort',icon('ArrowUpDown',16)+sort,'sort')}${control('search','Search','Search topics')}</div>
    </div>
    <div class="categories" aria-label="Filter by category">${categories.map(c=>btn('category:'+c,(c==='Saved'?icon('Star',15):'')+c,'chip',`aria-pressed="${category===c}"`)).join('')}</div>
    <div id="searchbox" hidden><input type="search" placeholder="Search all quizzes and categories" aria-label="Search topics"></div>
    <div id="library">${library(profile,sort,category)}</div>
  </section>`
}

function footer(){return `<footer>${btn('rules',icon('CircleHelp',16)+'How to play','link')}<details><summary>Topic guides</summary>
  <p>Play 1v1 trivia with friends, meet a live opponent or practice with a bot. The first correct answer wins the point. Earn XP for every correct answer.</p>
  <div class="guides">${topics.map(k=>`<a href="/quiz/${k}/">${title(k)} quiz</a>`).join('')}</div></details></footer>`}

export {info,library,categories,colors,topics,title,icon,esc,avatar,art,btn,control,soundBtn,header,grid,lobby,footer}

function item(profile,k,full=false,poster=false) {
  const p=info[k], stats=profile.stats[k]??{xp:0,total:0,correct:0}, lv=level(stats.xp)
  const saved=profile.saved?.includes(k)
  const caption = full ? `Level ${lv.number} · ${lv.progress}/100 XP` :
    poster ? `Level ${lv.number} · ${p.count} questions` : `Level ${lv.number} · ${p.category}`
  const card=btn('topic:'+k,`${art(k)}<span class="tiletext">
      <strong>${title(k)}</strong><span class="lv">${caption}</span>
      <span class="bar"><i style="width:${lv.progress}%"></i></span>
      ${full?`<small>${stats.total?`${stats.correct} of ${stats.total} correct`:'No attempts yet'}</small>`:''}
    </span>${poster||saved? '':icon('ChevronRight',18)}`,'tile'+(poster?' poster':''),`style="--tone:${p.color}"`)
  const label=(saved?'Unsave ':'Save ')+title(k)
  return `<div class="slot">${card}${poster?btn('save:'+k,icon('Star',17),'bookmark',`aria-label="${label}" title="${label}" aria-pressed="${!!saved}"`):saved?'<span class="pin">'+icon('Star',15)+'</span>':''}</div>`
}
function ranked(profile,sort,filter='',group='All') {
  const needle=filter.trim().toLowerCase()
  const keys=topics.filter(k=>{
    const p=info[k]
    if(needle) return [p.title,k,p.category,p.visual?'pictures images':''].join(' ').toLowerCase().includes(needle)
    return group==='All'||(group==='Saved'?profile.saved?.includes(k):group===p.category)
  })
  if(sort==='A–Z') keys.sort((a,b)=>title(a).localeCompare(title(b)))
  if(sort==='Most XP') keys.sort((a,b)=>(profile.stats[b]?.xp??0)-(profile.stats[a]?.xp??0))
  return keys
}
function grid(profile,sort,filter='',full=false) {
  return ranked(profile,sort,filter).map(k=>item(profile,k,full)).join('')
}
function library(profile,sort,group,filter='') {
  const keys=ranked(profile,sort,filter,group)
  if(!keys.length) return `<div class="empty">${icon(filter?'Search':'Star',32)}<h3>${filter?'No quizzes found':'No saved quizzes yet'}</h3>
    <p>${filter?'Try another title or category.':'Open a quiz and tap the star to keep it here.'}</p>${btn('category:All','Browse all quizzes','pill')}</div>`
  const section=(label,ids,posters=false)=>ids.length?`<section class="shelf">
    ${label?`<h3>${label}</h3>`:''}<div class="grid${posters?' covers':''}">${ids.map(k=>item(profile,k,false,posters)).join('')}</div></section>`:''
  if(filter.trim() || sort!=='Recommended') return section(filter.trim()?'Search results':'',keys)
  const recent=[...new Set([...(profile.history??[]).map(h=>h.topic)])]
    .filter(id=>keys.includes(id)).slice(0,3)
  const personal=group==='All' && recent.length===3
  const rest=keys.filter(k=>info[k].landscape||!personal||!recent.includes(k))
  const posters=rest.filter(k=>info[k].landscape)
  const regular=rest.filter(k=>!info[k].landscape)
  return (personal?section('Play again',recent):'')+
    section(group==='All'&&posters.length?(new Set(posters.map(k=>info[k].category)).size===1?info[posters[0]].category:'Featured'): '',posters,true)+
    section(group==='All'?'More quizzes':'',regular)
}

