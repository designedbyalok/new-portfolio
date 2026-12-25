// Run with Node from the portfolio checkout, like cards.mjs. Crops our own art into cards around its
// subject, vertical for TV and movies and square for the rest, and makes a lighter copy of the rivals for the web.
// Never add studio posters or book covers here: see "Covers" in README.md.
import sharp from 'sharp'
import {mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {info,topics,focus} from '../public/lobby.js'

const art=fileURLToPath(new URL('../public/art/',import.meta.url))
await mkdir(art+'covers',{recursive:true})
const posters=new Set(topics.filter(id=>info[id].format==='poster').map(id=>info[id].cover.slice(4)))
for(const file of new Set(topics.filter(id=>info[id].scene).map(id=>info[id].cover.slice(4)))) {
  const {width,height}=await sharp(art+file).metadata()
  const w=posters.has(file)?Math.round(height*2/3):Math.min(width,height)
  const left=Math.round(Math.min(width-w,Math.max(0,width*focus(file)-w/2)))
  await sharp(art+file).extract({left,top:0,width:w,height}).resize(360,posters.has(file)?540:360).webp({quality:80}).toFile(art+'covers/'+file)
}
await sharp(art+'duel.webp').resize(1200).webp({quality:80}).toFile(art+'rivals.webp')
