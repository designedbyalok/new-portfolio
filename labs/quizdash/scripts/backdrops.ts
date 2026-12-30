// Exports the scenes behind results, invitations, countdowns and parties, from crayons/backdrops/art.js: bun scripts/backdrops.ts [name ...], then bun scripts/art.ts and bun scripts/site.ts
//   public/art/scenes/at-<name>.webp   and the same picture as scene-at-<name>.webp in the iPhone app
// Blender's Grease Pencil draws them in greys (see art.js), and this turns the greys into white and shade that suit any page colour. Needs Blender.
import {mkdir,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import sharp from 'sharp'
import {setDetail} from '../crayons/backdrops/kit.js'
import {strokes} from '../crayons/backdrops/blender/strokes.ts'
import {art,strips} from '../crayons/backdrops/art.js'

const root=join(import.meta.dir,'..'),SIZE=1400,DETAIL=1,all=Object.keys(art),asked=process.argv.slice(2),names=asked.length?all.filter(n=>asked.some(a=>n===a||n.startsWith(a+'-'))):all
const work=join(tmpdir(),'quizdash-backdrops-'+process.pid),blender=Bun.which('blender')??'/Applications/Blender.app/Contents/MacOS/Blender'
await mkdir(work,{recursive:true}); setDetail(DETAIL)
const ease=(a:number,b:number,x:number)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
async function scene(name:string) {
  const {frames}=strokes((art as Record<string,()=>string>)[name]!,21+all.indexOf(name)),out=join(work,name),job=out+'.job.json'
  await Bun.write(job,JSON.stringify([{out,px:SIZE,frames,moving:false,blend:false,detail:DETAIL}]))
  const run=Bun.spawn([blender,'-b','--factory-startup','-P',join(root,'crayons/backdrops/blender/draw.py'),'--',job],{stdout:'pipe',stderr:'pipe'})
  const log=await new Response(run.stdout).text()+await new Response(run.stderr).text()
  if(!log.includes('DREW')) throw new Error(name+': '+log.slice(-600))
  const {data:d,info}=await sharp(out+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true})
  let seen=0
  for(let i=0;i<d.length;i+=4){
    const a=d[i+3]!/255; if(!a) continue
    const c=[d[i]!,d[i+1]!,d[i+2]!],real=ease(16,60,Math.max(...c)-Math.min(...c)),t=(c[0]!*.3+c[1]!*.59+c[2]!*.11-128)/127
    const tone=t>0?255:16,cover=t>0?t*.7:-t*.5,k=cover*(1-real)+.8*real
    for(let j=0;j<3;j++) d[i+j]=Math.round(k?(tone*cover*(1-real)+c[j]!*.8*real)/k:0)
    d[i+3]=Math.round(255*a*k); seen+=a*k
  }
  if(seen<SIZE*SIZE*.004) throw new Error('Blank scene: '+name)
  let picture=sharp(d,{raw:{width:info.width,height:info.height,channels:4}})
  const tall=(strips as Record<string,number>)[name]
  if(tall) picture=picture.extract({left:0,top:0,width:SIZE,height:Math.round(tall*SIZE/400)})
  const file=await picture.webp({quality:72,alphaQuality:82,effort:6}).toBuffer()
  await Promise.all([Bun.write(join(root,`public/art/scenes/at-${name}.webp`),file),Bun.write(join(root,`ios/Quizdash/Resources/Art/scene-at-${name}.webp`),file)])
  return `${name} ${Math.round(file.length/1024)} KB`
}
for(let i=0;i<names.length;i+=5) console.log((await Promise.all(names.slice(i,i+5).map(scene))).join(', '))
await rm(work,{recursive:true,force:true})
