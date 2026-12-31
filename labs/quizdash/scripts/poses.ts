// Exports the yoga poses in crayons/poses. Run it after changing one: bun scripts/poses.ts, then bun scripts/art.ts, bun scripts/learn.ts and bun scripts/site.ts
//   public/art/yoga-poses/<number>.webp        the finished pose, as questions show it
//   public/art/yoga-poses/form/<number>.webp   how it forms, one frame under another, fetched only when it plays (web/pose.jsx)
//   public/art/yoga-poses/cut/<number>.webp    the figure alone, for the Learn pages
// With --cut it draws only the figures in `cut`. With numbers (bun scripts/poses.ts 061 062) it draws only those and leaves the rest as they are.
// Needs Playwright's headless Chromium.
import {mkdir,rm} from 'node:fs/promises'
import {homedir,tmpdir} from 'node:os'
import {join} from 'node:path'
import sharp from 'sharp'
import {poses} from '../crayons/poses/poses.js'
import {still,frames,texture,SKY,W,H} from '../crayons/poses/draw.js'

const out=join(import.meta.dir,'../public/art/yoga-poses'),FRAME=640,REST=960
/** The poses that stand on a coloured page: the units of Name That Pose, the head of Yoga, and the other yoga courses in web/learn.jsx. */
export const cut=['007','017','022','033','045','057','019','012','013','021','023','026','030','046','063','070']
const browser=(await Array.fromAsync(new Bun.Glob('chromium_headless_shell-*/*/*headless*shell').scan({cwd:join(homedir(),'Library/Caches/ms-playwright'),absolute:true}))).sort().at(-1)
if(!browser)throw new Error('No headless Chromium')
const tall=(w:number)=>w*H/W
let sheets=0
/** Draws columns of pictures on one page and returns a function that cuts one out. */
async function draw(columns:string[][],width:number,sky:boolean) {
  const n=sheets++,page=join(tmpdir(),`quizdash-poses-${n}.html`),shot=page.replace('.html','.png'),profile=join(tmpdir(),`quizdash-poses-profile-${n}`)
  await Bun.write(page,`<!doctype html><style>html,body{margin:0;background:transparent}body{display:flex;align-items:flex-start}svg{display:block;width:${width}px;height:${tall(width)}px;${sky?'background:'+SKY:''}}</style><svg style="position:absolute;width:0;height:0"><defs>${texture('crayon')}</defs></svg>`
    +columns.map(c=>`<div>${c.map(inside=>`<svg viewBox="0 0 ${W} ${H}"><g filter="url(#crayon)">${inside}</g></svg>`).join('')}</div>`).join(''))
  const run=Bun.spawn([browser!,'--headless','--hide-scrollbars','--default-background-color=00000000','--force-device-scale-factor=1','--user-data-dir='+profile,`--window-size=${columns.length*width},${Math.max(...columns.map(c=>c.length))*tall(width)}`,'--screenshot='+shot,'file://'+page],{stdout:'ignore',stderr:'ignore'})
  if(await run.exited)throw new Error('Chromium failed')
  const image=await Bun.file(shot).bytes()
  await Promise.all([page,shot,profile].map(f=>rm(f,{recursive:true,force:true})))
  return (column:number)=>sharp(image).extract({left:column*width,top:0,width,height:columns[column]!.length*tall(width)})
}
const picked=import.meta.main?process.argv.slice(2).filter(a=>/^\d{3}$/.test(a)):[]
const chosen=(id:string)=>!picked.length||picked.includes(id)
const ids=(Object.keys(poses) as (keyof typeof poses)[]).filter(chosen),figures=cut.filter(chosen),groups=Array.from({length:Math.ceil(ids.length/5)},(_,i)=>ids.slice(i*5,i*5+5))
const picture=(s:{ground:string,person:string})=>s.ground+s.person
if(import.meta.main) {
  const only=process.argv.includes('--cut')
  for(const id of picked)if(!(id in poses))throw new Error('No pose '+id)
  if(!picked.length)await rm(only?join(out,'cut'):out,{recursive:true,force:true})
  await mkdir(join(out,'form'),{recursive:true}); await mkdir(join(out,'cut'),{recursive:true})
  if(!only)for(let i=0;i<groups.length;i+=4)await Promise.all(groups.slice(i,i+4).map(async group=>{
    const rest=await draw(group.map(id=>[picture(still(id))]),REST,true),film=await draw(group.map(id=>frames(poses[id]).map(s=>picture(still(id,poses[id],s)))),FRAME,true)
    await Promise.all(group.flatMap((id,k)=>[rest(k).webp({quality:80,effort:6}).toFile(join(out,id+'.webp')),film(k).webp({quality:62,effort:6}).toFile(join(out,'form',id+'.webp'))]))
  }))
  if(figures.length) {
    const alone=await draw(figures.map(id=>[still(id as '007').person]),REST,false)
    await Promise.all(figures.map(async(id,k)=>sharp(await alone(k).png().toBuffer()).trim().webp({quality:84,alphaQuality:90,effort:6}).toFile(join(out,'cut',id+'.webp'))))
  }
  console.log(only?figures.length+' figures exported':ids.length+' poses exported')
}
