import {icons} from './icons.js'


import {catalog} from './catalog.js'
import {art} from './art.js'
const info = Object.fromEntries(catalog.map(p=>[p.id,p]))
const topics = catalog.map(p=>p.id)
// Each content category is a folder. `broad` topics survey the folder; everything else is a specific topic.
// `icon` is a picture from content/noto-art.json. `tone` is the topic whose color the folder takes.
// Keep this list in step with TopicGroup.folders in ios/Quizdash/Game/TopicGroup.swift.
const folders=[
  {title:'India',icon:'category-india',tone:'india-gk',subtitle:'Cities, states, festivals and stories from home',broad:['india-gk','indian-states']},
  {title:'TV shows',icon:'category-tv-shows',tone:'indian-shows',subtitle:'Sitcoms, dramas and the shows you rewatch',broad:['tv-rewind','sitcoms','anime','cartoons']},
  {title:'Movies',icon:'category-movies',tone:'movies',subtitle:'Films, franchises and the people who make them',broad:['movies','hollywood','bollywood','directors','film-cast','oscars']},
  {title:'Music',icon:'category-music',tone:'music',subtitle:'Artists, albums and the decades',broad:['music']},
  {title:'Gaming',icon:'category-gaming',tone:'gaming',subtitle:'Consoles, series and the games you know',broad:['gaming']},
  {title:'Sports',icon:'category-sports',tone:'football',subtitle:'The games, the teams and the records',broad:['sports','us-sports']},
  {title:'World',icon:'category-world',tone:'geography',subtitle:'Flags, places, history and myth',broad:['general-knowledge','geography','history']},
  {title:'Politics',icon:'category-politics',tone:'world-politics',subtitle:'Leaders and how countries are run',broad:['world-politics']},
  {title:'Science',icon:'category-science',tone:'science',subtitle:'Space, nature and how things work',broad:['science','nature']},
  {title:'Tech',icon:'category-tech',tone:'gadgets',subtitle:'Phones, gadgets, code and who invented what',broad:['gadgets','inventions']},
  {title:'Business',icon:'category-business',tone:'brands',subtitle:'Brands, founders, money and slogans',broad:['brands','companies-ceos']},
  {title:'Logos',icon:'category-business',tone:'logos',subtitle:'Cars, apps, food, fashion and more: name the brand',broad:['logos','indian-logos','car-logos'].filter(id=>info[id])},
  {title:'Food',icon:'category-food',tone:'indian-food',subtitle:'Street food, sweets and world kitchens',broad:['indian-food','world-food']},
  {title:'Comedy',icon:'category-comedy',tone:'indian-comedians',subtitle:'Stand-up and the people on stage',broad:[]},
  {title:'Arts',icon:'category-arts',tone:'comics',subtitle:'Books, words, cameras and drawn worlds',broad:[]},
  {title:'Lifestyle',icon:'category-lifestyle',tone:'cars',subtitle:'Cars, fame and the rest of the week',broad:[]}
]
const knownCategories=new Set(folders.map(f=>f.title))
const extraCategories=[...new Set(catalog.map(p=>p.category))].filter(c=>!knownCategories.has(c))
const groups=[
  ...folders.map(f=>({title:f.title,subtitle:f.subtitle,icon:f.icon,tone:f.tone,categories:[f.title],broad:f.broad})),
  ...extraCategories.map(title=>({title,subtitle:'',icon:'',tone:'',categories:[title],broad:[]}))
]

const small=new Set(['a','an','and','at','by','for','from','in','of','on','or','the','to','vs','with'])
/** Title Case for names of topics and categories. Words with a capital inside, such as iPhone, stay as they are. */
const titled = text => text.split(' ').map((w,i,all)=>/\w[A-Z]/.test(w)||i&&i<all.length-1&&small.has(w)?w:w.replace(/(^|-)([a-z])/g,(_,d,c)=>d+c.toUpperCase())).join(' ')
for(const quiz of catalog) quiz.title=titled(quiz.title)
const title = k => k === 'mixed' ? 'Mixed Topics' : info[k]?.title ?? k
const icon = (name,size=18) => `<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`
const esc = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn = (action,label,cls='pill',extra='') => `<button type="button" data-do="${action}" class="${cls}" ${extra}>${label}</button>`
const control = (action,glyph,label) => btn(action,icon(glyph,20),'round',`aria-label="${label}" title="${label}"`)

// ---------- Covers. Keep in step with ios/Quizdash/Views/Art.swift. ----------

/** The horizontal center of interest in landscape art, so a vertical crop keeps its subject. */
const centers={'breaking-bad':.72,'game-of-thrones':.66,'ted-lasso':.68,'big-bang-theory':.62,'seinfeld':.5,'bojack-horseman':.3,
  'shrinking':.62,'star-wars':.42,'new-girl':.7,'bollywood':.62,'tv-mix':.37}
/** The address of a picture such as 'art/pune.webp', with its fingerprint so a changed picture is fetched again. */
const asset = path => { const v=art[path.replace(/^art\/|\.webp$/g,'')]; return '/'+path+(v?'?v='+v:'') }
const focus = file => centers[file.replace(/^art\/|\.webp$/g,'')] ?? .5
// Marked landscape in the library, but the art is a cut-out icon.
const cutouts=new Set(['anime','cartoons'])
// Topics about one person show their portrait.
const people=new Set(['christopher-nolan','shah-rukh-khan'])
// Film and TV topics about many titles. They have our own drawing, never one title's poster.
const collections=new Set(['tv-rewind','sitcoms','anime','cartoons','kids-cartoons-india','sherlock-crime-tv','indian-shows','k-dramas',
  'movies','hollywood','bollywood','directors','film-cast','oscars','bollywood-90s','bollywood-dialogues','bollywood-golden','movie-sagas',
  'dc','disney-pixar','indian-cinema','james-bond','marvel','south-cinema'])

/** HSB to hex, the way the app shades its topic colors. */
function hsb(h,s,b) {
  const f=n=>{ const k=(n+h/60)%6; return b-b*s*Math.max(0,Math.min(k,4-k,1)) }
  return '#'+[5,3,1].map(n=>Math.round(f(n)*255).toString(16).padStart(2,'0')).join('')
}
/** Shades of one topic color, dark enough for white text on full-screen pages. */
function shades(hex) {
  const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
  const max=Math.max(r,g,b), d=max-Math.min(r,g,b), s=max&&d/max
  const h=!d?0:60*(max===r?((g-b)/d+6)%6:max===g?(b-r)/d+2:(r-g)/d+4)
  const shade=(k,v)=>hsb(h,Math.min(1,s*k),v)
  return {'--tone':hex,'--rich':shade(1.35,.82),'--deep':shade(1.4,.42),'--night':shade(1.3,.13)}
}
const mixedTone=shades('#7a3be8')
for(const id of topics) {
  const quiz=info[id]
  quiz.scene=!!quiz.landscape && !cutouts.has(id)
  quiz.tone=shades(quiz.color)
  // A topic about one show, film or person has a vertical poster or portrait; everything else is a square tile.
  quiz.format=people.has(id)||['TV shows','Movies'].includes(quiz.category)&&!collections.has(id)?'poster':'tile'
}
const tone = id => info[id]?.tone ?? mixedTone

// Twelve avatars: two mascots in six hues, the same palette as the server and the app.
const AVATARS=12
const hues=[0,115,230,55,170,290]
const hue = n => hues[Math.floor(n/2)%6]
const fur = n => hsb(((n%2?22:262)+hue(n))%360,.78,.92)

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

const difficulties=[
  {id:'climb',title:'Climb',icon:'TrendingUp',note:'Starts easier, gets harder'},
  {id:'easy',title:'Easy',icon:'Leaf',note:'Well-known facts'},
  {id:'medium',title:'Medium',icon:'Flame',note:'A fair test'},
  {id:'hard',title:'Hard',icon:'Zap',note:'Years, counts and fine detail'}
]

export {info,ranked,folders,groups,grouped,topics,title,titled,icon,esc,btn,control,focus,asset,shades,tone,hsb,fur,hue,AVATARS,difficulties}
