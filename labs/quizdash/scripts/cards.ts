// Makes the pictures people see when a Quizdash link is shared: public/share.jpg for the game, and
// public/quiz/<id>/share.jpg for every topic, in that topic's own colour with its own crayon drawing.
//   bun scripts/cards.ts [id…]   makes every one, or just these ("game" is the game's own)
// Run it after scripts/tiles.ts and scripts/scenes.ts. Needs Playwright's headless Chromium.
//
// A topic about one show, film or person shows its category's drawing. We never draw those ourselves, and their
// posters belong to the studios, so they stay out of anything kept in git: see scripts/fetch-posters.ts.
import {rm} from 'node:fs/promises'
import {homedir,tmpdir} from 'node:os'
import {join} from 'node:path'
import sharp from 'sharp'
import {contender,ringside} from '../web/bird-art.js'
import {tiles} from '../web/crayon-tiles.js'
import {palette} from '../web/shapes.js'
import {topicCrayons} from '../web/crayon-topics.js'
import {info,topics} from '../public/lobby.js'
import {unpack} from '../public/looks.js'

const root=join(import.meta.dir,'..'),pub=join(root,'public'),W=1200,H=630,ACROSS=2,DOWN=6
const file=(p:string)=>'file://'+encodeURI(join(pub,p))
const esc=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;')
const slug=(c:string)=>'category-'+c.toLowerCase().replaceAll(' ','-')
const hills=(['back','front'] as const).map(n=>`<i class="hill ${n}" style="--m:url('${file(`art/scenes/hill-${n}.webp`)}')"></i>`).join('')
// The texture the page puts on the birds it draws live.
const grain=(await Bun.file(join(pub,'index.html')).text()).match(/<svg[^>]*><defs><filter id="crayon[^]*?<\/svg>/)?.[0]
if(!grain)throw new Error('No crayon texture in index.html. Run scripts/site.ts first')
const word='<b class="word">Quizdash</b>'

function topic(id:string) {
  const p=(info as any)[id],[bg,ink]=(palette as any)[p.category]??(palette as any).Mixed
  const name=p.format!=='poster'&&(topicCrayons as any)[id]?id:slug(p.category)
  if(!tiles.has(name))throw new Error('No drawing for '+id)
  const long=p.title.length,longest=Math.max(...p.title.split(' ').map((w:string)=>w.length))
  // The longest word has to stop short of the drawing.
  const size=Math.round(Math.min(long>24?74:long>16?84:long>10?98:116,900/longest))
  return `<section style="--bg:${bg};--ink:${ink}">${hills}<img class="art" src="${file(`art/tiles/${name}.webp`)}">
    <div class="copy">${word}<div><small>${esc(p.category)}</small><h1 style="font-size:${size}px">${esc(p.title)}</h1></div><span class="pill">Play a friend</span></div></section>`
}
/** Dash and Zip squaring up, for the game itself. */
function game() {
  const zip=12*32*16*32*128
  if(unpack(zip).kind!==1)throw new Error('Zip has a new number: see public/looks.js')
  const bird=(n:number,red:boolean)=>[...(contender(n,red,false) as string).matchAll(/<svg class="([^"]+)"[^]*?<\/svg>/g)].filter(m=>['trunk','mad','jab back','jab lead'].includes(m[1]!)).map(m=>m[0]).join('')
  const side=(n:number,red:boolean,c:string)=>`<div class="side ${c}" style="--band:${(ringside(n) as any)['--band']}"><i class="rays"></i><i class="crowd"></i><i class="ropes"></i><div class="bird">${bird(n,red)}</div></div>`
  return `<section class="game">${side(0,true,'left')}${side(zip,false,'right')}<i class="flags"></i><b class="burst">VS</b><div class="title">${word}<small>Head-to-head trivia</small></div></section>`
}
const scene=(n:string)=>`url('${file(`art/scenes/bout-${n}.webp`)}')`
const css=`@font-face{font-family:Geist;src:url('${file('geist.woff2')}');font-weight:100 900}
*{box-sizing:border-box;margin:0}body{display:grid;grid-template-columns:repeat(${ACROSS},${W}px);font-family:Geist}
section{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:var(--bg);color:var(--ink)}
.word{font-weight:880;letter-spacing:-.07em;transform:skew(-8deg);display:block;width:max-content;line-height:1}
.hill{position:absolute;inset:auto 0 0;height:300px;-webkit-mask:var(--m) 50% 100%/100% auto no-repeat}
.hill.back{background:color-mix(in oklab,var(--bg) 84%,#fff);bottom:56px}.hill.front{background:color-mix(in oklab,var(--bg) 86%,#000)}
.art{position:absolute;right:44px;top:50%;width:540px;height:540px;translate:0 -50%;object-fit:contain}
.copy{position:absolute;inset:56px auto 56px 64px;width:560px;display:flex;flex-direction:column;justify-content:space-between;align-items:start}
.copy .word{font-size:46px}.copy small{font-size:32px;font-weight:650;letter-spacing:-.02em;opacity:.8}
h1{font-weight:850;letter-spacing:-.055em;line-height:.98;margin-top:10px;text-wrap:balance}
.pill{background:#fff;color:#15141a;font-size:31px;font-weight:750;letter-spacing:-.03em;padding:19px 34px 20px;border-radius:99px;box-shadow:0 7px 0 color-mix(in oklab,var(--bg) 62%,#000)}
.game{background:#15141a;color:#fff}.side{position:absolute;inset:0;background:var(--band);overflow:hidden}
.left{clip-path:polygon(0 0,54% 0,46% 100%,0 100%)}.right{clip-path:polygon(54.6% 0,100% 0,100% 100%,46.6% 100%)}
.side i{position:absolute;inset:0}.rays{background:color-mix(in oklab,var(--band) 62%,#fff);-webkit-mask:${scene('rays')} 50% 50%/900px no-repeat}
.left .rays{translate:-300px 20px}.right .rays{translate:300px 20px}.side .rays{inset:-140px 0}
.crowd{background:color-mix(in oklab,var(--band) 82%,#1a1030);-webkit-mask:${scene('crowd')} 0 330px/1400px auto repeat-x}
.crowd::after{content:'';position:absolute;inset:550px 0 0;background:inherit}
.ropes{background:${scene('ropes')} 0 420px/760px auto repeat-x}
.flags{position:absolute;inset:0;background:${scene('flags')} 0 -6px/720px auto repeat-x}
.bird{position:absolute;bottom:-34px;width:470px;height:487px}.bird svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;filter:url(#crayon-large)}.left .bird{left:12px}.right .bird{right:12px;scale:-1 1}
.burst{position:absolute;left:50%;top:352px;width:190px;height:190px;translate:-50% -50%;display:grid;place-items:center;font-size:66px;font-weight:900;letter-spacing:-.06em;background:${scene('burst')} 50%/contain no-repeat;rotate:7deg}
.title{position:absolute;left:50%;top:84px;translate:-50% 0;display:grid;justify-items:center;gap:10px;background:#15141a;padding:24px 44px 26px;border-radius:38px;rotate:-2deg}.title .word{font-size:92px}.title small{font-size:29px;font-weight:650;letter-spacing:-.02em;color:#ffd23f}`

const cache=join(homedir(),'Library/Caches/ms-playwright'),glob=new Bun.Glob('chromium_headless_shell-*/*/*headless*shell')
// CHROMIUM names another headless Chromium when Playwright's is not installed.
const browser=process.env.CHROMIUM??(await Array.fromAsync(glob.scan({cwd:cache,absolute:true}))).sort().at(-1)
if(!browser)throw new Error('No headless Chromium in '+cache)
const only=process.argv.slice(2),all=['game',...topics].filter(id=>!only.length||only.includes(id))
async function sheet(ids:string[],n:number) {
  const page=join(tmpdir(),`quizdash-cards-${n}.html`),shot=page.replace('.html','.png'),profile=join(tmpdir(),`quizdash-cards-profile-${n}`)
  await Bun.write(page,`<!doctype html><meta charset="utf-8"><style>${css}</style>${grain}${ids.map(id=>id==='game'?game():topic(id)).join('')}`)
  const run=Bun.spawn([browser!,'--headless','--hide-scrollbars','--allow-file-access-from-files','--force-device-scale-factor=1',`--user-data-dir=${profile}`,`--window-size=${ACROSS*W},${DOWN*H}`,'--virtual-time-budget=4000',`--screenshot=${shot}`,'file://'+page],{stdout:'ignore',stderr:'ignore'})
  if(await run.exited)throw new Error('Chromium failed on sheet '+n)
  const image=await Bun.file(shot).bytes()
  await Promise.all(ids.map((id,i)=>sharp(image).extract({left:i%ACROSS*W,top:Math.floor(i/ACROSS)*H,width:W,height:H})
    .jpeg({quality:86,mozjpeg:true,chromaSubsampling:'4:4:4'}).toFile(join(pub,id==='game'?'share.jpg':`quiz/${id}/share.jpg`))))
  await Promise.all([page,shot,profile].map(f=>rm(f,{recursive:true,force:true})))
}
const sheets=Array.from({length:Math.ceil(all.length/(ACROSS*DOWN))},(_,i)=>all.slice(i*ACROSS*DOWN,(i+1)*ACROSS*DOWN))
for(let i=0;i<sheets.length;i+=3)await Promise.all(sheets.slice(i,i+3).map((s,k)=>sheet(s,i+k)))
console.log(all.length,'share pictures')
