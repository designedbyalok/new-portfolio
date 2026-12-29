// Prepares everything Dash can wear (public/looks.js).
//   node scripts/looks.mjs           fetch missing pictures, then copy everything to the app
//   node scripts/looks.mjs --all     fetch every picture again
// Items come from Google's Noto Emoji 3D set (SIL Open Font License 1.1, public/noto-emoji-license.txt).
// Dash is our own art: brand/dash-cutout.webp and public/art/sunny.webp.
import sharp from 'sharp'
import {access,copyFile,mkdir,readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {looks,parts,room,MASCOTS,eyeLevel} from '../public/looks.js'

const file=path=>fileURLToPath(new URL('../'+path,import.meta.url))
const {source}=JSON.parse(await readFile(file('content/noto-art.json'),'utf8'))
const raw=source.replace('github.com','raw.githubusercontent.com').replace('/tree/','/')
const all=process.argv.includes('--all')
const names=[]

async function fetched(code) {
  for(let i=0;;i++) {
    const res=await fetch(`${raw}/emoji_u${code}.png`,{signal:AbortSignal.timeout(20000)}).catch(e=>({ok:false,status:e.message}))
    if(res.ok) return Buffer.from(await res.arrayBuffer())
    if(i===3) throw new Error(res.status+' '+code)
    await new Promise(r=>setTimeout(r,1000*(i+1)))
  }
}
const cut=(png,left,top,width,height)=>sharp(png).extract({left,top,width,height})
/** Small alterations, because these were drawn to stand alone rather than be worn. */
const fit={
  // A wider band, so the cups sit on Dash's sides and not over the eyes.
  async headphones(png) {
    const {width:w,height:h}=await sharp(png).metadata(), side=Math.round(w*.46), middle=Math.round(w*.85)
    const band=await cut(png,side,0,w-2*side,h).resize(middle,h,{fit:'fill'}).png().toBuffer()
    return sharp({create:{width:2*side+middle,height:h,channels:4,background:'#0000'}}).composite([
      {input:await cut(png,0,0,side,h).png().toBuffer(),left:0,top:0},{input:band,left:side,top:0},
      {input:await cut(png,w-side,0,side,h).png().toBuffer(),left:side+middle,top:0}]).png().toBuffer()
  },
  // Without the chin strap, which would hang over an eye.
  async helmet(png) {
    const {width:w,height:h}=await sharp(png).metadata()
    return cut(png,0,0,w,Math.round(h*.73)).png().toBuffer()
  }
}
const jobs=parts.flatMap(part=>looks[part].filter(item=>item?.code).map(item=>async()=>{
  const name=`look-${item.id}.webp`, path=file('public/art/'+name)
  names.push(name)
  if(!all&&await access(path).then(()=>true,()=>false)) return
  const png=await fetched(item.code)
  // Scenes have rounded corners that a round avatar would show, so take the middle.
  const image=part==='back' ? sharp(png).extract({left:34,top:34,width:444,height:444}).resize(320,320)
    : sharp(await (fit[item.id]??(x=>x))(await sharp(png).trim().png().toBuffer())).resize({width:360,withoutEnlargement:true})
  await writeFile(path,await image.webp({quality:88}).toBuffer())
}))
await Promise.all(Array.from({length:6},async()=>{ while(jobs.length) await jobs.shift()() }))

// Dash facing front. The body is 82% of the avatar's width with its middle at 60% of the height, on both mascots.
const SIZE=448, body={size:.82,x:.5,y:.6}
// Each cut-out's body as a circle, in fractions of the trimmed picture's width: center x, center y, diameter.
const fronts=[{from:'brand/dash-cutout.webp',circle:[.503,.645,1]},{from:'public/art/sunny.webp',circle:[.487,.575,.955]}]
for(const [i,{from,circle:[cx,cy,d]}] of fronts.entries()) {
  const {data,info}=await sharp(file(from)).trim().png().toBuffer({resolveWithObject:true})
  const scale=SIZE*body.size/(info.width*d), width=Math.round(info.width*scale), height=Math.round(info.height*scale)
  const left=Math.round(SIZE*body.x-cx*width), top=Math.round(SIZE*body.y-cy*width)
  const small=await sharp(data).resize(width,height).png().toBuffer()
  // The picture can hang over the edge, so place it on a wide canvas and cut the avatar out.
  const pad=SIZE, canvas=await sharp({create:{width:SIZE*3,height:SIZE*3,channels:4,background:'#0000'}}).composite([{input:small,left:left+pad,top:top+pad}]).png().toBuffer()
  const front=await sharp(canvas).extract({left:pad,top:pad,width:SIZE,height:SIZE}).png().toBuffer()
  const r=SIZE*body.size/2
  const round=Buffer.from(`<svg width="${SIZE}" height="${SIZE}"><defs><filter id="s"><feGaussianBlur stdDeviation="3"/></filter></defs><rect y="${SIZE*.5}" width="${SIZE}" height="${SIZE}"/><circle cx="${SIZE*body.x}" cy="${SIZE*body.y}" r="${r-3}" filter="url(#s)"/></svg>`)
  const hat=await sharp(front).composite([{input:round,blend:'dest-in'}]).png().toBuffer()
  for(const [suffix,png] of [['',front],['-hat',hat]]) {
    const name=`dash${i}${suffix}.webp`
    names.push(name)
    await writeFile(file('public/art/'+name),await sharp(png).webp({quality:90}).toBuffer())
  }
}
const app=file('ios/Quizdash/Resources/Art')
await mkdir(app,{recursive:true})
await Promise.all(names.map(name=>copyFile(file('public/art/'+name),app+'/'+name)))
await writeFile(file('ios/Quizdash/Resources/looks.json'),JSON.stringify({mascots:MASCOTS,room,eyeLevel,...Object.fromEntries(parts.map(p=>[p,looks[p].filter(item=>!item?.need?.gifts)]))},null,1)+'\n')
console.log(names.length,'pictures ready')
