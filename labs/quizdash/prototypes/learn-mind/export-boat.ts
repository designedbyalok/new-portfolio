// Puts the drawings for What Is Real? in the app, without touching the rest.
// bun prototypes/learn-mind/export-boat.ts <folder of rich renders>
import sharp from 'sharp'
const rich=process.argv[2],to=import.meta.dir+'/../../public/art/big/',inner={left:14,top:14,width:1372,height:1372},u=3.43
const flat=async(n:string)=>sharp(await sharp(`${rich}/${n}.png`).resize(1400,1400).flatten({background:'#fffaf0'}).png().toBuffer()).extract(inner)
await Promise.all(['boatold','boatnew','twoboats','riverside','sheet','elephant','redboat','carrom','potter','yard3'].map(async n=>(await flat(n)).resize(1200).webp({quality:82}).toFile(to+n+'.webp')))
await Promise.all(['drift','sun3','striker','carromcoin','crate3','magnet3'].map(async n=>sharp(await sharp(`${rich}/${n}.png`).resize(1400,1400).png().toBuffer()).extract(inner).resize(1000).webp({quality:86}).toFile(`${to}in/${n}.webp`)))
const mark=(t:string,x:number,y:number)=>`<circle cx="${x*u}" cy="${y*u}" r="${14*u}" fill="#fffdf8"/><text x="${x*u}" y="${(y+5.6)*u}" text-anchor="middle" font-size="${16*u}" fill="#37232f">${t}</text>`
const tags=(list:[string,number,number][])=>[{input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1372" height="1372" font-family="Geist, Avenir Next" font-weight="800">${list.map(a=>mark(...a)).join('')}</svg>`),left:0,top:0}]
const four=tags([['A',25,72],['B',222,72],['C',25,224],['D',222,224]])
const save=async(n:string,id:string,over:any[],top:number,h:number)=>{const b=await (await flat(n)).composite(over).png().toBuffer();await sharp(b).extract({left:0,top:Math.round(top*u),width:1372,height:Math.round(h*u)}).resize(1200).webp({quality:84}).toFile(`${to}q/${id}.webp`)}
await save('k313','big3.1.3',four,44,310)
await save('k323','big3.2.3',four,44,310)
await save('k333','big3.3.3',[],30,360)
await save('k343','big3.4.3',tags([['A',66,320],['B',196,320],['C',326,320]]),60,300)
await save('k353','big3.5.3',[],120,240)
