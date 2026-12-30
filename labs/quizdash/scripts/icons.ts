// Makes every picture of Dash that stands for the game itself, from his crayon drawing in web/bird-art.js:
// the iPhone app icons and their previews, the web icons, and the bust on the start-up screens (public/art/sunny.webp).
//   bun scripts/icons.ts      needs Playwright's headless Chromium. Run scripts/site.ts once before, for the texture.
import {rm} from 'node:fs/promises'
import {homedir,tmpdir} from 'node:os'
import {join} from 'node:path'
import sharp from 'sharp'
import {palette,posing} from '../web/bird-art.js'

const root=join(import.meta.dir,'..'),ios=join(root,'ios/Quizdash'),assets=join(ios,'Assets.xcassets'),pub=join(root,'public'),S=256,SCALE=4
const grain=(await Bun.file(join(pub,'index.html')).text()).match(/<svg[^>]*><defs><filter id="crayon[^]*?<\/svg>/)?.[0]
if(!grain)throw new Error('No crayon texture in index.html. Run scripts/site.ts first')
const browser=(await Array.fromAsync(new Bun.Glob('chromium_headless_shell-*/*/*headless*shell').scan({cwd:join(homedir(),'Library/Caches/ms-playwright'),absolute:true}))).sort().at(-1)
if(!browser)throw new Error('No headless Chromium found')

/** What is behind him, the rays, and which of Dash's colours he wears. */
const icons={
  light:['#7a3be8','#9159f2','Flame'],dark:['#1d1236','#2f1f58','Flame'],
  Violet:['#7fd4ff','#a8e2ff','Grape'],Midnight:['#17204d','#25326f','Night'],Candy:['#8ff0dc','#b6f7ea','Berry'],Mint:['#ff9d3d','#ffb566','Mint'],Mono:['#2b2b33','#3b3b46','Snow']
} as const
const colour=(name:string)=>{ const i=palette(0).findIndex((b:string[])=>b[0]===name); if(i<0)throw new Error('Dash has no colour called '+name); return i }
const rays=(c:string)=>Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30+8} 100 118)" d="M100 118L78-110H122z" fill="${c}"/>`).join('')
// The drawing hangs over the edges, so the texture never leaves them ragged. The system does the rounding.
const face=([bg,ray,who]:readonly [string,string,string])=>`<div style="background:${bg}"><svg viewBox="-10 -10 220 220" style="inset:-5%;width:110%;height:110%" filter="url(#crayon-large)"><rect x="-10" y="-10" width="220" height="220" fill="${bg}"/>${rays(ray)}<g transform="translate(0 20)">${posing(colour(who),'smug')}</g></svg></div>`
// Rounded off below the shoulders, so he can stand anywhere.
const bust=`<div><svg viewBox="-6 -8 212 212" style="inset:0;width:100%;height:100%" filter="url(#crayon-large)"><clipPath id="b"><path d="M-20-40H220V150C220 186 176 200 100 200S-20 186-20 150z"/></clipPath><g clip-path="url(#b)">${posing(0)}</g></svg></div>`
const all=[...Object.values(icons).map(face),bust],file=join(tmpdir(),'quizdash-icons')
await Bun.write(file+'.html',`<!doctype html><meta charset="utf-8"><style>body{margin:0;display:grid;grid-template-columns:repeat(4,${S}px)}div{position:relative;width:${S}px;height:${S}px;overflow:hidden}div svg{position:absolute}</style>${grain}${all.join('')}`)
const run=Bun.spawn([browser,'--headless','--hide-scrollbars','--default-background-color=00000000',`--force-device-scale-factor=${SCALE}`,`--user-data-dir=${file}-profile`,`--window-size=${4*S},${2*S}`,`--screenshot=${file}.png`,'file://'+file+'.html'],{stdout:'ignore',stderr:'ignore'})
if(await run.exited)throw new Error('Chromium failed')
const sheet=await Bun.file(file+'.png').bytes(),N=S*SCALE
const cell=(i:number)=>sharp(sheet).extract({left:i%4*N,top:Math.floor(i/4)*N,width:N,height:N}).png().toBuffer()
for(const [i,name] of Object.keys(icons).entries()) {
  const png=await sharp(await cell(i)).removeAlpha().png({compressionLevel:9}).toBuffer(),primary=name===name.toLowerCase()
  await Bun.write(join(assets,primary?`AppIcon.appiconset/icon-${name}.png`:`AppIcon-${name}.appiconset/icon.png`),png)
  // iOS colours the tinted one itself, from its lightness.
  if(name==='dark')await sharp(png).greyscale().toFile(join(assets,'AppIcon.appiconset/icon-tinted.png'))
  else await sharp(png).resize(180).toFile(join(ios,`Resources/IconPreviews/icon-${name==='light'?'sunshine':name.toLowerCase()}.png`))
  if(name==='light')for(const n of [64,180,192,512])await sharp(png).resize(n,n).toFile(join(pub,(n===64?'favicon':n===180?'apple-touch-icon':'icon-'+n)+'.png'))
}
const dash=await sharp(await cell(all.length-1)).resize(640).webp({quality:86,alphaQuality:92,effort:6}).toBuffer()
await Bun.write(join(pub,'art/sunny.webp'),dash)
await Bun.write(join(ios,'Resources/Art/sunny.webp'),dash)
await Promise.all(['.html','.png','-profile'].map(e=>rm(file+e,{recursive:true,force:true})))
console.log(Object.keys(icons).length+1,'app icons, 4 web icons and the bust')
