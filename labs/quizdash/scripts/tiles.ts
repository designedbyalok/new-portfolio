// Exports the crayon pictures as flat images, so a list of cards never runs the crayon texture live.
// Run it after changing a drawing: bun scripts/tiles.ts, then bun scripts/art.ts and bun scripts/site.ts
//   public/art/tiles/<name>.webp   what every card shows on the web
//   public/art/tiles/<name>.svg    the live drawing, fetched when a card is pointed at (see web/live-crayon.js)
//   ios/…/Resources/Art/tile-<name>.webp   the same picture, larger, for the iPhone app
//   web/crayon-tiles.js            the names that have a picture, and a version for the live drawings
// A topic's name is its id. A category's is category-<title>. Needs Playwright's headless Chromium.
// CHROMIUM names another headless Chromium when Playwright's is not installed.
// With names after it (bun scripts/tiles.ts car-logos), only those pictures are drawn and the rest are left alone.
import {mkdir,readdir,rm} from 'node:fs/promises'
import {homedir,tmpdir} from 'node:os'
import {join} from 'node:path'
import sharp from 'sharp'
import {crayons} from '../web/crayon.js'
import {topicCrayons} from '../web/crayon-topics.js'
import {palette} from '../web/shapes.js'
import {catalog} from '../public/catalog.js'

const root=join(import.meta.dir,'..'),web=join(root,'public/art/tiles'),ios=join(root,'ios/Quizdash/Resources/Art')
const SIDE=512,WEB=384,ACROSS=6,DOWN=4
const slug=(title:string)=>'category-'+title.toLowerCase().replaceAll(' ','-')
const family=new Map<string,string>([...catalog.map(p=>[p.id,p.category] as [string,string]),
  // The app's own cards. The match options sit on any colour, so theirs is only a stand-in.
  ...Object.entries({party:'Party',challenges:'Challenges',join:'Join',gift:'Gift',rankings:'Rankings',saved:'Saved',mixed:'Mixed',level:'Mixed',streak:'Comedy',wins:'Rankings',matches:'Matches',awards:'Music',climb:'Sports',easy:'Sports',medium:'Sports',hard:'Sports',offline:'Offline',friends:'Friends',hidden:'Hidden'}).map(([k,v])=>['ui-'+k,v] as [string,string])])
const all=[...Object.entries(crayons).map(([title,inside])=>({name:slug(title),inside,family:title})),
  // The Logos category uses its first topic's picture, which shows no brand.
  {name:'category-logos',inside:topicCrayons.logos,family:'Logos'},
  ...Object.entries(topicCrayons).map(([id,inside])=>({name:id,inside,family:family.get(id)??(id.endsWith('-logos')?'Logos':'')}))] as {name:string,inside:string,family:string}[]
for(const t of all)if(!palette[t.family])throw new Error(`No colours for ${t.name}`)

const cache=join(homedir(),'Library/Caches/ms-playwright'),glob=new Bun.Glob('chromium_headless_shell-*/*/*headless*shell')
const browser=process.env.CHROMIUM??(await Array.fromAsync(glob.scan({cwd:cache,absolute:true}))).sort().at(-1)
if(!browser)throw new Error('No headless Chromium in '+cache)

const names=process.argv.slice(2),chosen=names.length?all.filter(t=>names.includes(t.name)):all
for(const n of names)if(!all.some(t=>t.name===n))throw new Error('No picture called '+n)
if(!names.length){
  await rm(web,{recursive:true,force:true}); await mkdir(web,{recursive:true})
  for(const f of await readdir(ios))if(f.startsWith('tile-'))await rm(join(ios,f))
}
const svg=(inside:string)=>`<svg class="shape" viewBox="0 0 200 200" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${inside}</svg>`
// Parts that only show during a motion are hidden by the stylesheet, so the sheets need it too.
const css=await Bun.file(join(root,'public/crayon-motion.css')).text()
const sheets=Array.from({length:Math.ceil(chosen.length/(ACROSS*DOWN))},(_,i)=>chosen.slice(i*ACROSS*DOWN,(i+1)*ACROSS*DOWN))
let empty:string[]=[]
async function sheet(group:typeof all,n:number) {
  const page=join(tmpdir(),`quizdash-tiles-${n}.html`),shot=page.replace('.html','.png'),profile=join(tmpdir(),`quizdash-tiles-profile-${n}`)
  await Bun.write(page,`<!doctype html><style>${css}
*{animation:none!important}html,body{margin:0;background:transparent}body{display:grid;grid-template-columns:repeat(${ACROSS},${SIDE}px)}div{width:${SIDE}px;height:${SIDE}px;overflow:hidden}svg{display:block;width:100%;height:100%}</style>
${group.map(t=>`<div style="--bg1:${palette[t.family][0]}">${svg(t.inside)}</div>`).join('')}`)
  const run=Bun.spawn([browser!,'--headless','--hide-scrollbars','--default-background-color=00000000','--force-device-scale-factor=1',`--user-data-dir=${profile}`,`--window-size=${ACROSS*SIDE},${DOWN*SIDE}`,`--screenshot=${shot}`,'file://'+page],{stdout:'ignore',stderr:'ignore'})
  if(await run.exited)throw new Error('Chromium failed on sheet '+n)
  const image=await Bun.file(shot).bytes()
  await Promise.all(group.map(async(t,i)=>{
    const cut=await sharp(image).extract({left:i%ACROSS*SIDE,top:Math.floor(i/ACROSS)*SIDE,width:SIDE,height:SIDE}).png().toBuffer()
    if((await sharp(cut).stats()).channels[3]!.mean<5)empty.push(t.name)
    await sharp(cut).resize(WEB).webp({quality:82,alphaQuality:90,effort:6}).toFile(join(web,t.name+'.webp'))
    await sharp(cut).webp({quality:84,alphaQuality:90,effort:6}).toFile(join(ios,`tile-${t.name}.webp`))
    await Bun.write(join(web,t.name+'.svg'),svg(t.inside))
  }))
  await Promise.all([page,shot,profile].map(f=>rm(f,{recursive:true,force:true})))
}
for(let i=0;i<sheets.length;i+=3)await Promise.all(sheets.slice(i,i+3).map((g,k)=>sheet(g,i+k)))
if(empty.length)throw new Error('Came out blank: '+empty.join(' '))
// Five topics are their whole category and share its picture. The app looks each topic up by its own id.
for(const p of catalog)if(!topicCrayons[p.id]&&p.id===p.category.toLowerCase())await Bun.write(join(ios,`tile-${p.id}.webp`),Bun.file(join(ios,`tile-${slug(p.category)}.webp`)))
const version=new Bun.CryptoHasher('sha256').update(all.map(t=>t.name+t.inside).join('')+css).digest('hex').slice(0,8)
await Bun.write(join(root,'web/crayon-tiles.js'),`// Generated by scripts/tiles.ts.
export const version='${version}'
export const tiles=new Set(${JSON.stringify(all.map(t=>t.name).sort())})
`)
console.log(chosen.length,'pictures exported')
