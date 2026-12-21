import {icons} from './icons.js'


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
    ${btn('tab:Play','<img src="/favicon.png" alt="" class="brandIcon">'+'Quizdash','brand')}
    <nav aria-label="Main">${[['Play','Gamepad2'],['Progress','ChartNoAxesColumn'],['History','History']].map(([name,symbol])=>
    btn('tab:'+name,icon(symbol)+name,tab===name?'active':'',tab===name?'aria-current="page"':'')).join('')}</nav>
    <div class="tools">${btn('join',icon('Ticket',18)+'Join game','pill small')}${soundBtn(profile)}${btn('profile',avatar(profile.avatar),'profile','aria-label="Player settings"')}</div>
  </header>`
}

function footer(){return `<footer>${btn('rules',icon('CircleHelp',16)+'How to play','link')}<details><summary>Topic guides</summary>
  <p>Play 1v1 trivia with friends, meet a live opponent or practice with a bot. The first correct answer wins the point. Earn XP for every correct answer.</p>
  <div class="guides">${topics.map(k=>`<a href="/quiz/${k}/">${title(k)} quiz</a>`).join('')}</div></details></footer>`}

export {info,ranked,categories,colors,topics,title,icon,esc,avatar,art,btn,control,soundBtn,header,footer}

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
