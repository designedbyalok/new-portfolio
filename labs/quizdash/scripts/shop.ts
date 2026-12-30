// What players can wear, for the iPhone app: the list of it (looks.json, from public/looks.js) and pictures for the bird editor. Draws the hats and glasses for the iPhone app's bird editor, from the same drawings the web shop shows (web/bird-art.js).
// Things that come as gifts are left out, because the app doesn't have those yet.
//   bun scripts/shop.ts      needs Playwright's headless Chromium
import {rm} from 'node:fs/promises'
import {homedir,tmpdir} from 'node:os'
import {join} from 'node:path'
import sharp from 'sharp'
import {alone} from '../web/bird-art.js'
import {MASCOTS,eyeLevel,looks,parts,room} from '../public/looks.js'

const root=join(import.meta.dir,'..'),out=join(root,'ios/Quizdash/Resources/Art'),SIZE=360,PAD=14,ACROSS=5
const grain=(await Bun.file(join(root,'public/index.html')).text()).match(/<svg[^>]*><defs><filter id="crayon[^]*?<\/svg>/)?.[0]
if(!grain)throw new Error('No crayon texture in index.html. Run scripts/site.ts first')
const browser=(await Array.fromAsync(new Bun.Glob('chromium_headless_shell-*/*/*headless*shell').scan({cwd:join(homedir(),'Library/Caches/ms-playwright'),absolute:true}))).sort().at(-1)
if(!browser)throw new Error('No headless Chromium found')
const things=(['head','eyes'] as const).flatMap(part=>(looks as any)[part].filter((x:any)=>x&&!x.need?.gifts).map((x:any)=>[part,x.id] as [string,string]))
const file=join(tmpdir(),'quizdash-shop'),down=Math.ceil(things.length/ACROSS)
await Bun.write(file+'.html',`<!doctype html><meta charset="utf-8"><style>body{margin:0;display:grid;grid-template-columns:repeat(${ACROSS},${SIZE}px)}div{width:${SIZE}px;height:${SIZE}px;padding:${PAD}px;box-sizing:border-box}div svg{width:100%;height:100%;overflow:visible;filter:url(#crayon-small)}</style>${grain}${things.map(([part,id])=>`<div>${alone(part,id,0)}</div>`).join('')}`)
const run=Bun.spawn([browser,'--headless','--hide-scrollbars','--default-background-color=00000000','--force-device-scale-factor=1',`--user-data-dir=${file}-profile`,`--window-size=${ACROSS*SIZE},${down*SIZE}`,`--screenshot=${file}.png`,'file://'+file+'.html'],{stdout:'ignore',stderr:'ignore'})
if(await run.exited)throw new Error('Chromium failed')
const sheet=await Bun.file(file+'.png').bytes()
await Promise.all(things.map(async([,id],i)=>sharp(await sharp(sheet).extract({left:i%ACROSS*SIZE,top:Math.floor(i/ACROSS)*SIZE,width:SIZE,height:SIZE}).png().toBuffer())
  // Each fills its square, whatever its shape.
  .trim().resize(SIZE,SIZE,{fit:'contain',background:'#0000'}).webp({quality:84,alphaQuality:90,effort:6}).toFile(join(out,`look-${id}.webp`))))
await Bun.write(join(root,'ios/Quizdash/Resources/looks.json'),JSON.stringify({mascots:MASCOTS,room,eyeLevel,...Object.fromEntries((parts as string[]).map(p=>[p,(looks as any)[p].filter((x:any)=>!x?.need?.gifts)]))},null,1)+'\n')
if(process.argv[2])await Bun.write(process.argv[2],sheet)
await Promise.all(['.html','.png','-profile'].map(e=>rm(file+e,{recursive:true,force:true})))
console.log(things.length,'shop pictures')
