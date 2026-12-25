// Fetches the 3D pictures listed in content/noto-art.json from Google's Noto Emoji, at 512 pixels.
//   node scripts/noto-art.mjs          every category and topic
//   node scripts/noto-art.mjs chess …  just these topics
// Categories become public/art/category-<name>.webp, with a -small copy for the home page row.
// Topics become public/art/<id>.webp, and their cover and credit are updated to match.
import sharp from 'sharp'
import {createHash} from 'node:crypto'
import {readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'

const file=path=>fileURLToPath(new URL('../'+path,import.meta.url))
const read=async path=>JSON.parse(await readFile(file(path),'utf8'))
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const {source,author,license,changes,pictures,topics}=await read('content/noto-art.json')
const raw=source.replace('github.com','raw.githubusercontent.com').replace('/tree/','/')
const commit=source.match(/tree\/([0-9a-f]+)/)[1]
const credits=await read('content/published-covers.json')
const only=process.argv.slice(2)

async function picture(code) {
  for(let i=0;;i++) {
    const res=await fetch(`${raw}/emoji_u${code}.png`).catch(e=>({ok:false,status:e.message}))
    if(res.ok) return Buffer.from(await res.arrayBuffer())
    if(i===3) throw new Error(res.status+' '+code)
    await new Promise(r=>setTimeout(r,1000*(i+1)))
  }
}
const webp=(png,size)=>sharp(png).resize(size,size,{fit:'contain',background:'#0000'}).webp({quality:88}).toBuffer()

const jobs=[
  ...(only.length?[]:Object.entries(pictures)).map(([name,code])=>async()=>{
    const png=await picture(code)
    await writeFile(file(`public/art/category-${name}.webp`),await webp(png,512))
    await writeFile(file(`public/art/category-${name}-small.webp`),await webp(png,160))
  }),
  ...Object.entries(topics).filter(([id])=>!only.length||only.includes(id)).map(([id,code])=>async()=>{
    const png=await picture(code), bytes=await webp(png,512), cover=`art/${id}.webp`
    await writeFile(file('public/'+cover),bytes)
    const title=`Noto Emoji 3D, ${code.split('_').map(c=>'U+'+c.toUpperCase()).join(' ')}`
    credits[id]={title,author,source:`${raw}/emoji_u${code}.png`,license,
      licenseURL:`https://github.com/googlefonts/noto-emoji/blob/${commit}/LICENSE`,changes,
      obtained:new Date().toISOString().slice(0,10),originalSHA256:sha(png),coverSHA256:sha(bytes)}
    // Replace two lines rather than reformat the whole question file.
    const path=file(`content/live/${id}.json`), text=await readFile(path,'utf8'), pack=JSON.parse(text)
    const credit=`${title} by ${author} (${license})`
    let next=text
    for(const [key,value] of [['cover',cover],['credit',credit]]) {
      const old=`"${key}": ${JSON.stringify(pack[key])}`
      if(next.split(old).length!==2) throw new Error(`Cannot update ${key} in ${id}`)
      next=next.replace(old,()=>`"${key}": ${JSON.stringify(value)}`)
    }
    JSON.parse(next)
    if(next!==text) await writeFile(path,next)
  })
]
const total=jobs.length
await Promise.all(Array.from({length:8},async()=>{ while(jobs.length) await jobs.shift()() }))
await writeFile(file('content/published-covers.json'),JSON.stringify(credits,null,2)+'\n')
console.log(total,'pictures ready')
