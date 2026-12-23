import {icons} from './icons.js'


import {catalog} from './catalog.js'
const info = Object.fromEntries(catalog.map(p=>[p.id,p]))
const topics = catalog.map(p=>p.id)
const colors = {...Object.fromEntries(catalog.map(p=>[p.id,p.color])),mixed:'#b7a3ff'}
// Each content category is a folder. `broad` topics survey the folder; everything else is a specific topic.
// Keep this list in step with TopicGroup.folders in ios/Quizdash/Views/LobbyView.swift.
const folders=[
  {title:'TV shows',subtitle:'Sitcoms, dramas and the shows you rewatch',broad:['tv-rewind','sitcoms','anime','cartoons']},
  {title:'Movies',subtitle:'Films, franchises and the people who make them',broad:['movies','hollywood','bollywood','directors','film-cast','oscars']},
  {title:'Music',subtitle:'Artists, albums and the decades',broad:['music']},
  {title:'Gaming',subtitle:'Consoles, series and the games you know',broad:['gaming']},
  {title:'Sports',subtitle:'The games, the teams and the records',broad:['sports','us-sports']},
  {title:'World',subtitle:'Flags, places, history and myth',broad:['geography','history']},
  {title:'Politics',subtitle:'Leaders and how countries are run',broad:['world-politics']},
  {title:'Science',subtitle:'Space, nature and how things work',broad:['science','nature']},
  {title:'Comedy',subtitle:'Stand-up and the people on stage',broad:[]},
  {title:'Arts',subtitle:'Comics and drawn worlds',broad:[]},
  {title:'Lifestyle',subtitle:'Cars, fame and the rest of the week',broad:[]}
]
const knownCategories=new Set(folders.map(f=>f.title))
const extraCategories=[...new Set(catalog.map(p=>p.category))].filter(c=>!knownCategories.has(c))
const categories=['All','Saved',...folders.map(f=>f.title),...extraCategories]
const groups=[
  ...folders.map(f=>({title:f.title,subtitle:f.subtitle,categories:[f.title],broad:f.broad})),
  ...extraCategories.map(title=>({title,subtitle:'',categories:[title],broad:[]}))
]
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
    ${btn('tab:Play','<img src="/art/sunny.webp" alt="" class="brandIcon">'+'Quizdash','brand')}
    <nav aria-label="Main">${[['Play','Gamepad2'],['Progress','ChartNoAxesColumn'],['History','History']].map(([name,symbol])=>
    btn('tab:'+name,icon(symbol)+name,tab===name?'active':'',tab===name?'aria-current="page"':'')).join('')}</nav>
    <div class="tools">${btn('join',icon('Ticket',18)+'Join game','pill small')}${soundBtn(profile)}${btn('profile',avatar(profile.avatar),'profile','aria-label="Player settings"')}</div>
  </header>`
}

function footer(){return `<footer>${btn('rules',icon('CircleHelp',16)+'How to play','link')}<details><summary>Topic guides</summary>
  <p>Play 1v1 trivia with friends, meet a live opponent or practice with a bot. The first correct answer wins the point. Earn XP for every correct answer.</p>
  <div class="guides">${topics.map(k=>`<a href="/quiz/${k}/">${title(k)} quiz</a>`).join('')}</div></details><a class="link" href="/privacy/">Privacy policy</a></footer>`}

export {info,ranked,folders,groups,grouped,categories,colors,topics,title,icon,esc,avatar,art,btn,control,soundBtn,header,footer}

function ranked(profile,sort,filter='',group='All') {
  const needle=filter.trim().toLowerCase()
  const keys=topics.filter(k=>{
    const p=info[k]
    if(needle) return [p.title,k,p.category,...(p.keywords??[]),p.visual?'pictures images':''].join(' ').toLowerCase().includes(needle)
    const row=groups.find(g=>g.title===group)
    return group==='All'||(group==='Saved'?profile.saved?.includes(k):row?row.categories.includes(p.category):group===p.category)
  })
  if(sort==='A–Z') keys.sort((a,b)=>title(a).localeCompare(title(b)))
  if(sort==='Most XP') keys.sort((a,b)=>(profile.stats[b]?.xp??0)-(profile.stats[a]?.xp??0))
  return keys
}

/** One folder per category. Wide surveys come first, then the specific topics. A new category is its own folder. */
function grouped(keys){
  return groups.map(g=>{
    const ids=keys.filter(k=>g.categories.includes(info[k].category))
    const wide=g.broad.filter(id=>ids.includes(id))
    const specific=ids.filter(id=>!wide.includes(id))
    return {...g,ids:[...wide,...specific],wide,specific}
  }).filter(g=>g.ids.length)
}
