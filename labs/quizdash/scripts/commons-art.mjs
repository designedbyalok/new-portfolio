// Two topic icons that Noto Emoji has no good picture for, made from Wikimedia Commons files.
//   node scripts/commons-art.mjs
// Writes public/art/<id>.webp and updates the topic's credit to match.
import sharp from 'sharp'
import {createHash} from 'node:crypto'
import {readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'

const file=path=>fileURLToPath(new URL('../'+path,import.meta.url))
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const clear={r:0,g:0,b:0,alpha:0}

// The render comes with a soft shadow on a clear background. Tiles add their own, so keep only the brick.
async function brick(bytes) {
  const {data,info}=await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  for(let i=3;i<data.length;i+=4) data[i]=Math.max(0,Math.min(255,(data[i]-170)*3))
  return sharp(data,{raw:info}).png().toBuffer()
}

// Cut out the sea, make state borders readable at tile size and give the map a raised edge.
// The sea is a shape drawn over the states, so it can't just be deleted. Rendering it once in black
// and once in white shows exactly how much of each pixel is sea.
async function map(bytes) {
  const svg=bytes.toString().replaceAll('stroke-width:2;','stroke-width:4;')
  const render=sea=>sharp(Buffer.from(svg.replaceAll('#F9F9F9',sea)),{density:110}).resize(1200,1300,{fit:'inside'})
    .flatten({background:sea}).removeAlpha().raw().toBuffer({resolveWithObject:true})
  const [{data:dark,info},{data:light}]=await Promise.all([render('#000000'),render('#FFFFFF')])
  const rgba=Buffer.alloc(info.width*info.height*4)
  for(let i=0;i<dark.length/3;i++) {
    const alpha=255-(light[i*3]-dark[i*3]+light[i*3+1]-dark[i*3+1]+light[i*3+2]-dark[i*3+2])/3
    if(alpha<=0) continue
    for(let c=0;c<3;c++) rgba[i*4+c]=Math.min(255,dark[i*3+c]*255/alpha)
    rgba[i*4+3]=alpha
  }
  const top=await sharp(rgba,{raw:{width:info.width,height:info.height,channels:4}}).png().toBuffer()
  const {width,height}=await sharp(top).metadata(), depth=26
  const side=await sharp(top).modulate({brightness:.62}).png().toBuffer()
  const layers=Array.from({length:depth},(_,i)=>({input:side,left:0,top:depth-i}))
  return sharp({create:{width,height:height+depth,channels:4,background:clear}})
    .composite([...layers,{input:top,left:0,top:0}]).png().toBuffer()
}

const art={
  lego:{url:'https://upload.wikimedia.org/wikipedia/commons/c/cd/Red_lego_brick.png',page:'Red_lego_brick.png',
    title:'Red lego brick.png',author:'BoxOfNotes',license:'CC0',licenseURL:'https://creativecommons.org/publicdomain/zero/1.0/',
    changes:'Shadow removed, cropped, resized and encoded as WebP',make:brick},
  'indian-states':{url:'https://upload.wikimedia.org/wikipedia/commons/f/f1/Six_regions_of_India.svg',page:'Six_regions_of_India.svg',
    title:'Six regions of India.svg',author:'Filpro (original), Sbb1413 (derived work)',license:'CC BY-SA 4.0',licenseURL:'https://creativecommons.org/licenses/by-sa/4.0',
    changes:'Sea removed, borders thickened, raised edge added, resized and encoded as WebP',make:map}
}

const credits=JSON.parse(await readFile(file('content/published-covers.json'),'utf8'))
for(const [id,{url,page,make,...credit}] of Object.entries(art)) {
  const res=await fetch(url,{headers:{'User-Agent':'quiz-cover-finder/1.0'}})
  if(!res.ok) throw new Error(res.status+' '+url)
  const original=Buffer.from(await res.arrayBuffer())
  const trimmed=await sharp(await make(original)).trim().png().toBuffer()
  const bytes=await sharp(trimmed).resize(488,488,{fit:'contain',background:clear}).extend({top:12,bottom:12,left:12,right:12,background:clear}).webp({quality:88}).toBuffer()
  await writeFile(file(`public/art/${id}.webp`),bytes)
  credits[id]={title:credit.title,author:credit.author,source:'https://commons.wikimedia.org/wiki/File:'+page,license:credit.license,licenseURL:credit.licenseURL,
    changes:credit.changes,obtained:new Date().toISOString().slice(0,10),originalSHA256:sha(original),coverSHA256:sha(bytes)}
  const path=file(`content/live/${id}.json`), text=await readFile(path,'utf8')
  const old=`"credit": ${JSON.stringify(JSON.parse(text).credit)}`
  if(text.split(old).length!==2) throw new Error('Cannot update credit in '+id)
  await writeFile(path,text.replace(old,()=>`"credit": ${JSON.stringify(`${credit.title} by ${credit.author} (${credit.license})`)}`))
  console.log(id,Math.round(bytes.length/1024)+' KB')
}
await writeFile(file('content/published-covers.json'),JSON.stringify(credits,null,2)+'\n')
