// Exports the medals for finishing a Learn course, from crayons/detailed/medals.js: bun scripts/medals.ts [id ...], then bun scripts/art.ts and bun scripts/site.ts
//   public/art/medal-course-<id>.webp   and the same picture in the iPhone app
// Blender's Grease Pencil draws them (crayons/detailed/blender, from the crayons skill). A figure from the yoga poses is laid on top. Needs Blender, and Playwright's headless Chromium for the ones with a figure.
import {mkdir,rm} from 'node:fs/promises'
import {homedir,tmpdir} from 'node:os'
import {join} from 'node:path'
import sharp from 'sharp'
import {setDetail} from '../crayons/detailed/kit.js'
import {strokes} from '../crayons/detailed/blender/strokes.ts'
import {draw,looks} from '../crayons/detailed/medals.js'

const root=join(import.meta.dir,'..'),SIZE=800,DETAIL=2,all=Object.keys(looks),ids=process.argv.length>2?process.argv.slice(2):all
const work=join(tmpdir(),'quizdash-medals'),blender=Bun.which('blender')??'/Applications/Blender.app/Contents/MacOS/Blender'
const chromium=(await Array.fromAsync(new Bun.Glob('chromium_headless_shell-*/*/*headless*shell').scan({cwd:join(homedir(),'Library/Caches/ms-playwright'),absolute:true})).catch(()=>[] as string[])).sort().at(-1)
await rm(work,{recursive:true,force:true}); await mkdir(work,{recursive:true})
setDetail(DETAIL)
/** The figure on a medal, with the same dark line round it as everything else. */
async function figure(id:string,svg:string) {
  if(!chromium) throw new Error('No headless Chromium')
  const [,place,image]=svg.match(/<g (transform="[^"]*")>(?:(?!<g transform).)*?(<image[^>]*>)/s)!,name=join(work,id+'-figure')
  const line='<filter id="line" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="1.3" result="d"/><feFlood flood-color="#2b1c1a"/><feComposite in2="d" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
  await Bun.write(name+'.html',`<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block}</style><svg width="${SIZE}" height="${SIZE}" viewBox="0 0 400 400">${line}<g ${place}>${image!.replace(/POSE:(\d+)/,(_:string,n:string)=>'file://'+join(root,'public/art/yoga-poses/cut',n+'.webp'))}</g></svg>`)
  await Bun.spawn([chromium,'--headless','--hide-scrollbars','--allow-file-access-from-files','--force-device-scale-factor=1','--default-background-color=00000000','--virtual-time-budget=2000','--user-data-dir='+name,`--window-size=${SIZE},${SIZE}`,'--screenshot='+name+'.png','file://'+name+'.html'],{stdout:'ignore',stderr:'ignore'}).exited
  return name+'.png'
}
async function medal(id:string) {
  let svg=''
  const {frames}=strokes(()=>svg=draw(id),11+all.indexOf(id)),out=join(work,id),job=out+'.job.json'
  await Bun.write(job,JSON.stringify([{out,px:SIZE,frames,moving:false,blend:false,detail:DETAIL}]))
  const run=Bun.spawn([blender,'-b','--factory-startup','-P',join(root,'crayons/detailed/blender/draw.py'),'--',job],{stdout:'pipe',stderr:'pipe'})
  const log=await new Response(run.stdout).text()+await new Response(run.stderr).text()
  if(!log.includes('DREW')) throw new Error(id+': '+log.slice(-600))
  const picture=await sharp(out+'.png').composite(svg.includes('<image')?[{input:await figure(id,svg)}]:[]).webp({quality:74,alphaQuality:90,effort:6}).toBuffer()
  if((await sharp(picture).stats()).channels[0]!.stdev<5) throw new Error('Blank medal: '+id)
  for(const folder of ['public/art','ios/Quizdash/Resources/Art']) await Bun.write(join(root,folder,`medal-course-${id}.webp`),picture)
}
for(let i=0;i<ids.length;i+=4) await Promise.all(ids.slice(i,i+4).map(medal))
await rm(work,{recursive:true,force:true})
console.log(ids.length,'medals exported')
