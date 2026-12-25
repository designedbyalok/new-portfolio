// Fetches the 3D category pictures listed in content/category-art.json from Google's Noto Emoji.
// Writes public/art/category-<name>.webp at 512 pixels, and a -small copy for the home page row.
import sharp from 'sharp'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'

const {source,pictures}=JSON.parse(await readFile(new URL('../content/category-art.json',import.meta.url),'utf8'))
const raw=source.replace('github.com','raw.githubusercontent.com').replace('/tree/','/')
const out=fileURLToPath(new URL('../public/art/category-',import.meta.url))
await Promise.all(Object.entries(pictures).map(async([name,code])=>{
  const res=await fetch(`${raw}/emoji_u${code}.png`)
  if(!res.ok) throw new Error(res.status+' '+name)
  const png=Buffer.from(await res.arrayBuffer())
  await sharp(png).resize(512,512).webp({quality:88}).toFile(out+name+'.webp')
  await sharp(png).resize(160,160).webp({quality:88}).toFile(out+name+'-small.webp')
}))
console.log(Object.keys(pictures).length,'category pictures')
