// Fetches the logo pictures that are still missing, from Wikimedia Commons, and moves their questions into the live topics.
// Run from labs/quizdash, in three steps:
//   node fetch-logos.mjs get   [waiting folder]   asks Commons for each file and its licence, saves the pictures and contact sheets in .data/logos/
//   (look at .data/logos/sheet-*.png and fill in .data/logos/marks.json, see below)
//   node fetch-logos.mjs merge [waiting folder]   adds the good pictures and their questions to a topic, in content/live or, until it is ready, content/logos-waiting
// marks.json: one word for each picture number. "name" = the picture spells the brand's name (keep the question as written),
//   "symbol" = no name in the picture, "drop" = wrong, old, photo or unreadable. Pictures without a mark are never merged.
//   For "symbol", also write "alt": a description that doesn't give the answer away.
//   When the picture prints its own answer ("Burgers and fries"), add "ask": {"prompt","options"}, another question with the right answer first.
// Run get again to retry only the pictures that failed.
// Only files with a free licence, or marked public domain (too simple for copyright), are saved. That says nothing about trademarks.
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import sharp from 'sharp'
const [step,folder='waiting']=process.argv.slice(2),API=process.env.COMMONS_API??'https://commons.wikimedia.org/w/api.php',out='.data/logos'
const read=async f=>JSON.parse(await readFile(f,'utf8')),save=(f,d)=>writeFile(f,JSON.stringify(d,null,1)+'\n')
const agent={'User-Agent':'quiz-logo-fetcher/1.0'},wait=ms=>new Promise(r=>setTimeout(r,ms))
const get=async(url,tries=4)=>{for(let i=1;;i++){const r=await fetch(url,{headers:agent}).catch(e=>({ok:false,status:e.message}));if(r.ok)return r;if(i===tries)throw new Error(r.status+' '+url);await wait(i*2000)}}
const plain=t=>(t??'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim()
const free=l=>/^(public domain|pd|cc0|cc[ -]by([ -]sa)?[ -]\d|cc[ -]by([ -]sa)?$|mit|apache|gpl|lgpl|bsd|ofl|fal|attribution)/i.test(l)&&!/\bn[cd]\b/i.test(l)
const topics=(await readdir(folder)).filter(f=>f.endsWith('-logos.json')).sort()
const items=(await Promise.all(topics.map(async f=>(await read(join(folder,f))).map(x=>({...x,topic:f.slice(0,-5)}))))).flat()
if(step==='get'){
  await mkdir(join(out,'art'),{recursive:true})
  const report=[],before=new Map((await read(join(out,'report.json')).catch(()=>[])).filter(r=>!r.problem).map(r=>[r.image,r]))
  for(let i=0;i<items.length;i+=40){
    const part=items.slice(i,i+40);if(part.every(x=>before.has(x.image))){report.push(...part.map(x=>before.get(x.image)));continue}
    const q=new URLSearchParams({action:'query',format:'json',redirects:'1',prop:'imageinfo',iiprop:'url|extmetadata|mime',iiurlwidth:'640',titles:part.map(x=>'File:'+x.commons_file).join('|')})
    const {query}=await(await get(API+'?'+q)).json(),step=n=>[...(query.normalized??[]),...(query.redirects??[])].reduce((t,m)=>m.from===t?m.to:t,n)
    const pages=new Map(Object.values(query.pages).map(p=>[p.title,p]))
    for(const x of part){
      if(before.has(x.image)&&existsSync(join(out,x.image))){report.push(before.get(x.image));continue}
      const info=pages.get(step('File:'+x.commons_file))?.imageinfo?.[0],m=info?.extmetadata,row={image:x.image,brand:x.brand,page:x.commons_page,licence:plain(m?.LicenseShortName?.value),licenceURL:m?.LicenseUrl?.value??'',author:plain(m?.Artist?.value).slice(0,120),restrictions:plain(m?.Restrictions?.value),problem:''}
      report.push(row)
      if(!info){row.problem='not on Commons';continue}
      if(!free(row.licence)){row.problem='licence not free';continue}
      try{
        const logo=await sharp(Buffer.from(await(await get(info.thumburl??info.url)).arrayBuffer())).resize(400,240,{fit:'inside'}).png().toBuffer()
        row.pale=(await sharp(logo).flatten({background:'#fff'}).greyscale().stats()).channels[0].min>200 // a white logo: look, and drop it or find a dark version
        const file=join(out,x.image);await mkdir(join(file,'..'),{recursive:true})
        await sharp({create:{width:480,height:320,channels:4,background:'#fff'}}).composite([{input:logo,gravity:'center'}]).flatten({background:'#fff'}).webp({quality:85}).toFile(file)
        await wait(100)
      }catch(e){row.problem=String(e.message).slice(0,120)}
    }
    console.log(Math.min(i+40,items.length)+' of '+items.length)
  }
  await save(join(out,'report.json'),report)
  const good=report.filter(r=>!r.problem),cols=6,rows=6
  for(let s=0;s*cols*rows<good.length;s++){
    const cells=await Promise.all(good.slice(s*cols*rows,(s+1)*cols*rows).flatMap((r,i)=>{const left=i%cols*250,top=Math.floor(i/cols)*200
      return [sharp(join(out,r.image)).resize(240,160).png().toBuffer().then(input=>({input,left,top})),{input:Buffer.from(`<svg width="240" height="30"><text x="4" y="20" font-size="15" font-family="sans-serif">${r.image.slice(4,-5)}</text></svg>`),left,top:top+162}]}))
    await sharp({create:{width:cols*250,height:rows*200,channels:3,background:'#fff'}}).composite(cells).png().toFile(join(out,`sheet-${String(s+1).padStart(2,'0')}.png`))
  }
  const marks=await read(join(out,'marks.json')).catch(()=>({}))
  for(const r of good)marks[r.image]??={brand:r.brand,mark:'',alt:''}
  await save(join(out,'marks.json'),marks)
  console.log(good.length,'pictures saved,',report.length-good.length,'refused or missing. See',join(out,'report.json'))
}else if(step==='merge'){
  const marks=await read(join(out,'marks.json')),report=new Map((await read(join(out,'report.json'))).map(r=>[r.image,r])),credits=[];let added=0
  for(const t of topics){
    const id=t.slice(0,-5),live=existsSync(`content/live/${id}.json`),file=`content/${live?'live':'logos-waiting'}/${id}.json`,base=live?'public':'content/logos-waiting',pack=await read(file),have=new Set(pack.questions.map(q=>q.image))
    for(const x of items.filter(x=>x.topic===t.slice(0,-5))){
      const {mark,alt,ask}=marks[x.image]??{};if(!['name','symbol'].includes(mark)||have.has(x.image))continue
      let entry=x.entry
      if(mark==='symbol'){if(!alt)throw new Error('Write an alt text for '+x.image);entry={...(x.if_no_name_in_picture??x.entry),alt}}
      if(ask)entry={...entry,...ask}
      await mkdir(join(base,x.image,'..'),{recursive:true});await writeFile(join(base,x.image),await readFile(join(out,x.image)))
      pack.questions.push(entry);added++
      const r=report.get(x.image);credits.push({brand:x.brand,picture:x.image,licence:r.licence,licenceURL:r.licenceURL,author:r.author,source:r.page})
    }
    await writeFile(file,JSON.stringify(pack,null,2)+'\n')
  }
  await save(join(out,'credits.json'),credits);console.log(added,'questions added')
}else console.log('Say get or merge')
