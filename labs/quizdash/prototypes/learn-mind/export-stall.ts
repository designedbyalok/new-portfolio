// Puts the drawings for Asking Better Questions in the app, without touching the rest: see export.ts.
// bun prototypes/learn-mind/export-stall.ts <folder of rich renders> <folder of soft renders>
import sharp from 'sharp'
import {mkdir} from 'node:fs/promises'
const [,,rich,soft]=process.argv,to=import.meta.dir+'/../../public/art/big/',inner={left:14,top:14,width:1372,height:1372}
await mkdir(to+'q',{recursive:true});await mkdir(to+'in',{recursive:true})
const flat=async(n:string)=>sharp(await sharp(`${rich}/${n}.png`).resize(1400,1400).flatten({background:'#fffaf0'}).png().toBuffer()).extract(inner)
for(const n of ['teastall','crowded','phones','lastone','round','lecture']) await (await flat(n)).resize(1400,1400).webp({quality:82}).toFile(to+n+'.webp')
await sharp(await sharp(`${rich}/walker.png`).resize(1400,1400).png().toBuffer()).extract(inner).resize(1100).webp({quality:86}).toFile(to+'in/walker.webp')
for(const n of ['chair','office','stool','longbench','cycle','carseat']) await sharp(await sharp(`${soft}/${n}.png`).trim({threshold:8}).png().toBuffer()).resize({width:400,height:400,fit:'inside'}).webp({quality:88}).toFile(to+n+'.webp')
const u=3.43,svg=(body:string)=>({input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1372" height="1372" font-family="Geist, Avenir Next" font-weight="800">${body}</svg>`),left:0,top:0})
const at=(x:number,y:number,size:number,t:string,o='')=>`<text x="${x*u}" y="${y*u}" font-size="${size*u}" fill="#fffaf0" ${o}>${t}</text>`
const save=async(n:string,id:string,over:any[],top=0,h=400)=>{const b=await (await flat(n)).composite(over).png().toBuffer();await sharp(b).extract({left:0,top:Math.round(top*u),width:1372,height:Math.min(1372,Math.round(h*u))}).resize(1200).webp({quality:84}).toFile(`${to}q/${id}.webp`)}
await save('bq113','big1.1.3',[svg(at(80,128,32,'Tea')+at(316,128,32,'₹12','text-anchor="end"')+at(80,174,32,'Samosa')+at(316,174,32,'₹18','text-anchor="end"')+`<path d="M${80*u} ${196*u}H${316*u}" stroke="#ffd84a" stroke-width="${3*u}"/>`+at(198,230,22,'Open 6 in the morning','text-anchor="middle"').replace('#fffaf0','#ffd84a')+at(198,258,22,'to 10 at night','text-anchor="middle"').replace('#fffaf0','#ffd84a'))],40,345)
await save('bq123','big1.2.3',[svg(['DOGS','MUST BE','CARRIED'].map((t,i)=>at(127,112+i*48,39,t,'text-anchor="middle"')).join(''))],20,376)
await save('bq133','big1.3.3',[],20,376)
const tag=(t:string,x:number,y:number)=>`<circle cx="${x*u}" cy="${y*u}" r="${14*u}" fill="#fffdf8"/><text x="${x*u}" y="${(y+5.6)*u}" text-anchor="middle" font-size="${16*u}" fill="#37232f">${t}</text>`
await save('bq143','big1.4.3',[svg(tag('A',25,72)+tag('B',222,72)+tag('C',25,224)+tag('D',222,224))],44,310)
