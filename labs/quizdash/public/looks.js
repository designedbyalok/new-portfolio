// What Dash can wear, and how each item is earned. The website, the server and the app all follow this list.
// scripts/looks.mjs fetches the pictures and writes a copy for the app. After an edit, run it again.
//
// A look travels inside the player's avatar number, so it shows everywhere an avatar does:
//   avatar = mascot + 12 × (head + 32 × (eyes + 16 × (back + 32 × (title + 128 × (kind + 8 × (hoodie + 16 × (shorts + 16 × shoes)))))))
// The last three are colours from `dyes`. Everyone has them all.
// `mascot` is the colour and `kind` the character: Dash, who everyone starts with, or Zip. Apps that don't know `kind` or the clothes ignore them.
// The numbers are positions in these lists. Only ever add to the end, never reorder or remove.
// Older apps take the number modulo 12, so they still show the right mascot.

export const MASCOTS = 12
/** Who you play as, in the order of `kind`. Only ever add to the end. */
export const characters = [{id:'dash',name:'Dash',about:'Quick off the mark'},{id:'zip',name:'Zip',about:'Cool under pressure'}]
/** Colours for the clothes, in the order they are stored. The first is how each piece comes. Only ever add to the end, up to 16. */
export const dyes = [null,['Cherry','#e8432f'],['Tangerine','#ff8a1f'],['Sunny','#ffd23f'],['Lime','#8fd11f'],['Forest','#2f8f4a'],['Teal','#12a39a'],
  ['Sky','#2ea7f2'],['Navy','#1f3b73'],['Grape','#7a3be8'],['Pink','#ff5e99'],['Cream','#f3ead8'],['Charcoal','#2b2b33']]
export const cloth = ['hoodie','shorts','shoes']
const KINDS = 8, DYES = 16
/** How many positions each part has room for. */
export const room = {head:32, eyes:16, back:32, title:128}
export const parts = ['head','eyes','back','title']

// `at` places a picture on the round avatar: center x, center y and width in percent, then degrees of tilt.
// A `hat` sits on the hair, so Dash is drawn without the part that would stick out above it.
// `need` is what earns an item: XP in all topics, in one category or in one topic, days in a row, or gifts opened.
// Gifts come from the daily goals (public/goals.js). Their items are only on the web so far, so they stay out of the app's copy.
// Without `need` everyone has it.
export const looks = {
  head:[
    null,
    {id:'straw-hat', name:'Straw hat', code:'1f452', at:[47,22,58,-4], hat:true},
    {id:'bow', name:'Bow', code:'1f380', at:[66,22,34,14]},
    {id:'cricket-cap', name:'Cricket cap', code:'1f9e2', at:[47,22,58,-6], hat:true, need:{xp:400,topic:'cricket'}},
    {id:'headphones', name:'Headphones', code:'1f3a7', at:[50,43,103,0], need:{xp:200,category:'Music'}},
    {id:'hibiscus', name:'Hibiscus', code:'1f33a', at:[68,25,34,10], need:{xp:200,category:'India'}},
    {id:'helmet', name:'Player helmet', code:'1fa96', at:[51,20,60,0], hat:true, need:{xp:300,category:'Gaming'}},
    {id:'top-hat', name:'Top hat', code:'1f3a9', at:[50,17,47,-5], hat:true, need:{xp:400,category:'Movies'}},
    {id:'graduation-cap', name:'Graduation cap', code:'1f393', at:[50,20,54,0], hat:true, need:{xp:600,category:'Science'}},
    {id:'crown', name:'Crown', code:'1f451', at:[50,18,43,0], hat:true, need:{xp:3000}},
    {id:'party-hat', name:'Party hat', hat:true, need:{gifts:1}},
    {id:'beanie', name:'Bobble hat', hat:true, need:{gifts:7}},
    {id:'chef-hat', name:'Chef’s hat', hat:true, need:{gifts:18}},
    {id:'propeller', name:'Propeller cap', hat:true, need:{gifts:34}}
  ],
  eyes:[
    null,
    {id:'glasses', name:'Glasses', code:'1f453', at:[50,54,66,0]},
    {id:'sunglasses', name:'Sunglasses', code:'1f576', at:[50,54,70,0], need:{days:3}},
    {id:'goggles', name:'Lab goggles', code:'1f97d', at:[50,54,74,0], need:{xp:200,category:'Science'}},
    {id:'dive-mask', name:'Dive mask', code:'1f93f', at:[52,52,72,0], need:{xp:300,category:'World'}},
    {id:'star-glasses', name:'Star glasses', need:{gifts:3}},
    {id:'heart-glasses', name:'Heart glasses', need:{gifts:14}}
  ],
  // A background is two colors, or a picture that fills the circle.
  back:[
    null,
    {id:'spotlight', name:'Spotlight', colors:['#ffe58a','#ff9a2b']},
    {id:'lagoon', name:'Lagoon', colors:['#8ff0e0','#1a8fd1']},
    {id:'sunset', name:'Sunset', code:'1f305', need:{xp:300}},
    {id:'skyline', name:'Skyline', code:'1f3d9', need:{xp:200,category:'TV shows'}},
    {id:'night-city', name:'Night city', code:'1f303', need:{xp:200,category:'Tech'}},
    {id:'sunrise', name:'Mountain sunrise', code:'1f304', need:{xp:200,category:'Sports'}},
    {id:'galaxy', name:'Galaxy', code:'1f30c', need:{xp:200,topic:'space'}},
    {id:'shooting-star', name:'Shooting star', code:'1f320', need:{xp:1000}},
    {id:'diwali', name:'Diwali sparkler', code:'1f387', need:{xp:600,category:'India'}},
    {id:'fireworks', name:'Fireworks', code:'1f386', need:{days:7}},
    {id:'confetti', name:'Confetti', need:{gifts:2}},
    {id:'candy', name:'Candy stripes', need:{gifts:10}},
    {id:'rainbow', name:'Rainbow', need:{gifts:28}}
  ],
  title:[
    null,
    {id:'rookie', name:'Rookie'},
    {id:'quick-thinker', name:'Quick thinker', need:{xp:500}},
    {id:'quizmaster', name:'Quizmaster', need:{xp:2000}},
    {id:'legend', name:'Legend', need:{xp:6000}},
    {id:'on-fire', name:'On fire', need:{days:7}},
    {id:'unstoppable', name:'Unstoppable', need:{days:30}},
    {id:'desi-at-heart', name:'Desi at heart', need:{xp:300,category:'India'}},
    {id:'bharat-expert', name:'Bharat expert', need:{xp:1500,category:'India'}},
    {id:'cricket-captain', name:'Cricket captain', need:{xp:900,topic:'cricket'}},
    {id:'football-fanatic', name:'Football fanatic', need:{xp:400,topic:'football'}},
    {id:'bollywood-star', name:'Bollywood star', need:{xp:400,topic:'bollywood'}},
    {id:'movie-buff', name:'Movie buff', need:{xp:600,category:'Movies'}},
    {id:'binge-watcher', name:'Binge watcher', need:{xp:600,category:'TV shows'}},
    {id:'music-maestro', name:'Music maestro', need:{xp:600,category:'Music'}},
    {id:'game-hero', name:'Game hero', need:{xp:600,category:'Gaming'}},
    {id:'lab-genius', name:'Lab genius', need:{xp:900,category:'Science'}},
    {id:'tech-wizard', name:'Tech wizard', need:{xp:600,category:'Tech'}},
    {id:'globetrotter', name:'Globetrotter', need:{xp:600,category:'World'}},
    {id:'foodie', name:'Foodie', need:{xp:300,category:'Food'}},
    {id:'art-lover', name:'Art lover', need:{xp:400,category:'Arts'}},
    {id:'trendsetter', name:'Trendsetter', need:{xp:400,category:'Lifestyle'}},
    {id:'the-boss', name:'The boss', need:{xp:400,category:'Business'}},
    {id:'poll-expert', name:'Poll expert', need:{xp:400,category:'Politics'}},
    {id:'class-clown', name:'Class clown', need:{xp:300,category:'Comedy'}},
    {id:'early-bird', name:'Early bird', need:{gifts:5}},
    {id:'regular', name:'The regular', need:{gifts:23}},
    {id:'goal-getter', name:'Goal getter', need:{gifts:40}}
  ]
}
/** Where the mascots' eyes sit, as a shift in percent for whatever covers them. */
export const eyeLevel = [0,-4]
/** Runs of days worth remembering once reached: see `keepRun` in progress.js. */
export const runs = [...new Set(parts.flatMap(p=>looks[p]).map(item=>item?.need?.days).filter(Boolean))].sort((a,b)=>a-b)

/** An avatar number as {mascot, head, eyes, back, title}. Items this version doesn't know read as 0. */
export function unpack(avatar) {
  let rest = Number.isSafeInteger(avatar)&&avatar>=0 ? avatar : 0
  const out = {mascot:rest%MASCOTS}
  rest = Math.floor(rest/MASCOTS)
  for(const part of parts) {
    const at = rest%room[part]
    out[part] = looks[part][at] ? at : 0
    rest = Math.floor(rest/room[part])
  }
  out.kind = characters[rest%KINDS] ? rest%KINDS : 0
  rest = Math.floor(rest/KINDS)
  for(const part of cloth) {
    out[part] = dyes[rest%DYES] ? rest%DYES : 0
    rest = Math.floor(rest/DYES)
  }
  return out
}
export function pack(look) {
  let n = 0
  for(const part of [...cloth].reverse()) n = n*DYES+(look[part]??0)
  n = n*KINDS+(look.kind??0)
  for(const part of [...parts].reverse()) n = n*room[part]+(look[part]??0)
  return n*MASCOTS+(look.mascot??0)
}
/** A valid avatar number, or `fallback` for anything else. Unknown items are dropped. */
export const tidy = (avatar,fallback=0) =>
  Number.isSafeInteger(avatar)&&avatar>=0&&avatar<DYES**cloth.length*KINDS*MASCOTS*parts.reduce((n,p)=>n*room[p],1) ? pack(unpack(avatar)) : fallback
/** The same clothes on another mascot. */
export const recolor = (avatar,mascot) => avatar-avatar%MASCOTS+mascot
export const titleOf = avatar => looks.title[unpack(avatar).title]?.name ?? ''

/** The pictures that make up a dressed Dash, back to front. Null when nothing is worn: that is the close-up portrait. */
export function layers(avatar) {
  const {mascot,...worn} = unpack(avatar), of = part => looks[part][worn[part]]
  const head = of('head'), eyes = of('eyes'), back = of('back'), side = mascot%2
  if(!head&&!eyes&&!back) return null
  const [x,y,w,tilt] = eyes?.at??[]
  return {colors:back?.colors, back:back?.code&&`art/look-${back.id}.webp`, body:`art/dash${side}${head?.hat?'-hat':''}.webp`,
    worn:[eyes&&{src:`art/look-${eyes.id}.webp`,at:[x,y+eyeLevel[side],w,tilt]}, head&&{src:`art/look-${head.id}.webp`,at:head.at}].filter(Boolean)}
}
/** How many gifts a player has opened, up to the last one that holds an item. */
export const gifts = ({earned}={}) => Object.keys(earned??{}).filter(key=>key.startsWith('gift.')).length
/** How far a player is toward an item, as {have, need, done}. `categoryOf` gives a topic's category. */
export function progressTo(item,{stats={},earned={},daily}={},categoryOf) {
  const {need} = item??{}
  if(!need) return {have:0,need:0,done:true}
  if(need.gifts) { const have=Math.min(need.gifts,gifts({earned})); return {have,need:need.gifts,done:have===need.gifts} }
  if(need.days) {
    const done = !!earned['days.'+need.days]
    return {have:done?need.days:Math.min(need.days,daily?.count??0),need:need.days,done:done||(daily?.count??0)>=need.days}
  }
  let have = 0
  for(const [topic,{xp=0}] of Object.entries(stats))
    // Logos was a Business topic until it became a category. Its XP still counts there, so nobody loses a title.
    if(need.topic?topic===need.topic:!need.category||categoryOf(topic)===need.category||need.category==='Business'&&topic==='logos') have += xp
  return {have:Math.min(have,need.xp),need:need.xp,done:have>=need.xp}
}
/** Every earned item that isn't free, as 'head.3' and so on. */
export const unlocked = (profile,categoryOf) =>
  parts.flatMap(part=>looks[part].flatMap((item,i)=>item?.need&&progressTo(item,profile,categoryOf).done?[part+'.'+i]:[]))
