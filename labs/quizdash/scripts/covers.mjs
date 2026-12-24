// Run with Node from the portfolio checkout, like cards.mjs. Crops our own landscape art into
// vertical covers around its subject, and makes a lighter copy of the rivals for the web.
// Never add studio posters or book covers here: see "Covers" in README.md.
import sharp from 'sharp'
import {mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {info,topics,focus} from '../public/lobby.js'

const art=fileURLToPath(new URL('../public/art/',import.meta.url))
await mkdir(art+'covers',{recursive:true})
for(const file of new Set(topics.filter(id=>info[id].scene).map(id=>info[id].cover.slice(4)))) {
  const {width,height}=await sharp(art+file).metadata()
  const w=Math.round(height*2/3)
  const left=Math.round(Math.min(width-w,Math.max(0,width*focus(file)-w/2)))
  await sharp(art+file).extract({left,top:0,width:w,height}).resize(360,540).webp({quality:80}).toFile(art+'covers/'+file)
}
await sharp(art+'duel.webp').resize(1200).webp({quality:80}).toFile(art+'rivals.webp')
