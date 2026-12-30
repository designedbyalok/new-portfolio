// Exports the pictures in Learn questions from crayons/learn. Run it after changing one: bun scripts/drawings.ts [id ...], then bun run build:learn, bun scripts/ios-learn.ts and bun scripts/site.ts
//   public/art/learn/<question id>.webp
// A question appears in the app once its picture is here (scripts/learn.ts). Needs Playwright's headless Chromium.
import {mkdir,rm,readdir} from 'node:fs/promises'
import {homedir,tmpdir} from 'node:os'
import {join} from 'node:path'
import sharp from 'sharp'
import {texture} from '../crayons/poses/draw.js'
import {W,H} from '../crayons/learn/kit.js'

const root=join(import.meta.dir,'..'),out=join(root,'public/art/learn'),folder=join(root,'crayons/learn'),WIDTH=960,TALL=WIDTH*H/W,EACH=8
export const pictures:Record<string,[string,string]>=Object.assign({},...await Promise.all((await readdir(folder)).filter(f=>f!=='kit.js').map(async f=>(await import(join(folder,f))).default??{})))
if(import.meta.main) {
  const wanted=process.argv.slice(2),ids=wanted.length?wanted:Object.keys(pictures)
  const {paths}=await Bun.file(join(root,'content/learn/library.json')).json(),known=new Set(paths.flatMap((p:any)=>p.units.flatMap((u:any)=>u.steps.flatMap((s:any)=>[...s.play,...s.reserve]))).filter((q:any)=>q.kind==='picture'&&!q.image).map((q:any)=>q.id))
  for(const id of ids) if(!pictures[id]||!known.has(id)) throw new Error('No picture question or no drawing for '+id)
  const browser=(await Array.fromAsync(new Bun.Glob('chromium_headless_shell-*/*/*headless*shell').scan({cwd:join(homedir(),'Library/Caches/ms-playwright'),absolute:true}))).sort().at(-1)
  if(!browser) throw new Error('No headless Chromium')
  if(!wanted.length) await rm(out,{recursive:true,force:true})
  await mkdir(out,{recursive:true})
  const groups=Array.from({length:Math.ceil(ids.length/EACH)},(_,i)=>ids.slice(i*EACH,i*EACH+EACH))
  for(let i=0;i<groups.length;i+=4) await Promise.all(groups.slice(i,i+4).map(async(group,k)=>{
    const name=join(tmpdir(),`quizdash-learn-art-${i+k}`)
    await rm(name+'.png',{force:true})
    // Each picture twice: the shapes under the crayon texture, then only the lettering, crisp.
    await Bun.write(name+'.html',`<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Geist;src:url("file://${join(root,'crayons/geist.woff2')}");font-weight:100 900}html,body{margin:0}svg{display:block;width:${WIDTH}px;height:${TALL}px;font-family:Geist,"Kohinoor Devanagari",system-ui,sans-serif}.art text{visibility:hidden}.words{visibility:hidden}.words text{visibility:visible}</style><svg style="position:absolute;width:0;height:0"><defs>${texture('crayon')}</defs></svg>`
      +group.map(id=>{const [back,inside]=pictures[id]!;return `<svg viewBox="0 0 ${W} ${H}" style="background:${back}"><g class="art" filter="url(#crayon)">${inside}</g><g class="words">${inside}</g></svg>`}).join(''))
    const run=Bun.spawn([browser,'--headless','--hide-scrollbars','--allow-file-access-from-files','--force-device-scale-factor=1','--virtual-time-budget=2000','--user-data-dir='+name,`--window-size=${WIDTH},${group.length*TALL}`,'--screenshot='+name+'.png','file://'+name+'.html'],{stdout:'ignore',stderr:'ignore'})
    if(await run.exited) throw new Error('Chromium failed')
    const image=await Bun.file(name+'.png').bytes()
    await Promise.all(group.map((id,n)=>sharp(image).extract({left:0,top:n*TALL,width:WIDTH,height:TALL}).webp({quality:78,effort:6}).toFile(join(out,id+'.webp'))))
    await Promise.all([name,name+'.html',name+'.png'].map(f=>rm(f,{recursive:true,force:true})))
  }))
  console.log(ids.length,'pictures exported')
}
