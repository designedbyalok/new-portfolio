// Renders the larger crayon pictures: bun scripts/scenes.ts, then bun scripts/art.ts and bun scripts/site.ts
//   crayons/scenes/scenes.js  -> public/art/scenes/<name>.webp         behind the bird at Home and the Daily Quiz walk
//   crayons/scenes/start.js  -> ios Resources/Art/scene-<name>.webp   the opening, sign-in and Dash's questions
//                              and public/art/scenes/<name>.webp
//   crayons/scenes/backs.html -> public/art/scenes/back-<name>.webp    the backgrounds a player can pick
import {mkdir,rm} from 'node:fs/promises'
import {homedir,tmpdir} from 'node:os'
import {join} from 'node:path'
import sharp from 'sharp'
import {scenes} from '../crayons/scenes/scenes.js'
import {start} from '../crayons/scenes/start.js'

type Scene={w:number,h:number,px:number,strip?:boolean,mask?:boolean,draw:()=>string}
const root=join(import.meta.dir,'..'),ios=join(root,'ios/Quizdash/Resources/Art'),out=join(root,'public/art/scenes'),only=process.argv.slice(2)
const all:Record<string,Scene>={...scenes,...start}
const page=Bun.file(join(root,'crayons/scenes/backs.html'))
if(await page.exists()){
  const html=await page.text(),from=html.indexOf('// helpers'),to=html.indexOf('// end backs')
  if(from<0||to<0)throw new Error('backs.html needs its "// helpers" and "// end backs" lines')
  const backs=new Function(html.slice(from,to)+'\nreturn backs')() as Record<string,()=>string>
  for(const [name,draw] of Object.entries(backs))all['back-'+name]={w:400,h:400,px:900,draw}
}
const browser=(await Array.fromAsync(new Bun.Glob('chromium_headless_shell-*/*/*headless*shell').scan({cwd:join(homedir(),'Library/Caches/ms-playwright'),absolute:true}))).sort().at(-1)
if(!browser)throw new Error('No headless Chromium found')
await mkdir(out,{recursive:true})
const texture=(x:number,y:number,w:number,h:number,holes:boolean)=>`<filter id="t" filterUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}">
<feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="3" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="4" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feTurbulence type="fractalNoise" baseFrequency=".28" numOctaves="2" seed="4" result="g"/><feDisplacementMap in="d" in2="g" scale="2.4" xChannelSelector="G" yChannelSelector="R" result="e"/>
${holes?`<feTurbulence type="fractalNoise" baseFrequency=".25 .4" numOctaves="2" seed="5"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 10 -7.3" result="h"/><feComposite in="e" in2="h" operator="out"/>`:''}</filter>`
const JOIN=40
async function shot(name:string,s:Scene) {
  const k=s.px/s.w,wide=s.strip?s.w+JOIN*2:s.w,W=Math.round(wide*k),H=Math.round(s.h*k),file=join(tmpdir(),`qd-scene-${name}`)
  const inside=s.strip?[-1,0,1].map(i=>`<g transform="translate(${i*s.w} 0)">${s.draw()}</g>`).join(''):s.draw()
  const x=s.strip?-JOIN:0
  await Bun.write(file+'.html',`<!doctype html><style>html,body{margin:0;background:transparent;overflow:hidden}svg{display:block}</style><svg width="${W}" height="${H}" viewBox="${x} 0 ${wide} ${s.h}" xmlns="http://www.w3.org/2000/svg"><defs>${texture(x-20,-20,wide+40,s.h+40,!s.mask)}</defs>
${name.startsWith('back-')?inside.match(/^\s*<rect[^>]*>/)?.[0]??'':''}<g filter="url(#t)">${inside}</g></svg>`)
  const run=Bun.spawn([browser!,'--headless','--hide-scrollbars','--default-background-color=00000000','--force-device-scale-factor=1',`--user-data-dir=${file}-profile`,`--window-size=${W},${H}`,`--screenshot=${file}.png`,`file://${file}.html`],{stdout:'ignore',stderr:'ignore'})
  if(await run.exited)throw new Error('Chromium failed on '+name)
  let picture=sharp(await Bun.file(file+'.png').bytes())
  if(s.strip){
    // The texture differs at the two ends, so the last stretch fades into what comes before the start.
    const j=Math.round(JOIN*k),w=Math.round(s.w*k),{data,info}=await picture.ensureAlpha().raw().toBuffer({resolveWithObject:true}),n=info.width,body=Buffer.alloc(w*H*4)
    for(let y=0;y<H;y++)for(let i=0;i<w;i++){
      const a=(y*n+j+i)*4,to=(y*w+i)*4,m=i-(w-j),t=m<0?0:m/j
      const b=t?(y*n+i-w+j)*4:a,aa=data[a+3]!*(1-t),ba=data[b+3]!*t,sum=aa+ba
      for(let c=0;c<3;c++)body[to+c]=sum?Math.round((data[a+c]!*aa+data[b+c]!*ba)/sum):0
      body[to+3]=Math.round(sum)
    }
    picture=sharp(body,{raw:{width:w,height:H,channels:4}})
  }
  await picture.webp({quality:80,alphaQuality:90,effort:6}).toFile(name in start?join(ios,`scene-${name}.webp`):join(out,name+'.webp'))
  await Promise.all(['.html','.png','-profile'].map(e=>rm(file+e,{recursive:true,force:true})))
}
const names=Object.keys(all).filter(n=>!only.length||only.some(o=>n.startsWith(o)))
for(let i=0;i<names.length;i+=5)await Promise.all(names.slice(i,i+5).map(n=>shot(n,all[n]!)))
// The web uses the same ones.
await Promise.all(names.filter(n=>n in start).map(n=>Bun.write(join(out,n+'.webp'),Bun.file(join(ios,`scene-${n}.webp`)))))
// The iPhone app has the face-off too. It makes its own crayon grain, from noise: how far to push each point (red and green), and where the paper shows through.
await Promise.all(names.filter(n=>n.startsWith('bout-')).map(n=>Bun.write(join(ios,n+'.webp'),Bun.file(join(out,n+'.webp')))))
if(names.some(n=>n.startsWith('bout-'))){
  const S=512
  let seed=7
  const random=()=>(seed=(seed*16807)%2147483647)/2147483647
  // Noise that repeats at the edges, `cell` points between its values.
  const noise=(cell:number)=>{ const n=S/cell,v=Array.from({length:n*n},random),ease=(t:number)=>t*t*(3-2*t)
    return (x:number,y:number)=>{ const i=x/cell|0,j=y/cell|0,u=ease(x/cell-i),w=ease(y/cell-j),at=(a:number,b:number)=>v[(b%n)*n+a%n]!; return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-w)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*w } }
  const [a,b,c,d,h1,h2]=[noise(64),noise(64),noise(8),noise(8),noise(8),noise(4)] as const,bend=Buffer.alloc(S*S*3),holes=Buffer.alloc(S*S*4)
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){ const k=y*S+x
    bend[k*3]=Math.round(255*(a(x,y)*.62+c(x,y)*.38)); bend[k*3+1]=Math.round(255*(b(x,y)*.62+d(x,y)*.38)); bend[k*3+2]=128
    holes[k*4+3]=Math.round(255*Math.max(0,Math.min(1,(h1(x,y)*.4+h2(x,y)*.6-.83)*9))) }
  await sharp(bend,{raw:{width:S,height:S,channels:3}}).webp({quality:88}).toFile(join(ios,'bout-bend.webp'))
  await sharp(holes,{raw:{width:S,height:S,channels:4}}).webp({quality:80}).toFile(join(ios,'bout-holes.webp'))
}
console.log(names.length,'scenes rendered')
