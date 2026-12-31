// Puts the drawings for The Happiness Machine in the app, without touching the rest: see export.ts.
// bun prototypes/learn-mind/export-rooftop.ts <folder of rich renders>
import sharp from 'sharp'
const [,,rich]=process.argv,to=import.meta.dir+'/../../public/art/big/',inner={left:14,top:14,width:1372,height:1372}
const flat=async(n:string)=>sharp(await sharp(`${rich}/${n}.png`).resize(1400,1400).flatten({background:'#27348f'}).png().toBuffer()).extract(inner)
for(const n of ['roof','roofhome','dream','homeroom']) await (await flat(n)).resize(1400,1400).webp({quality:82}).toFile(to+n+'.webp')
await sharp(await sharp(`${rich}/bulbson.png`).resize(1400,1400).png().toBuffer()).extract(inner).resize(1100).webp({quality:86}).toFile(to+'in/bulbson.webp')
await sharp(await sharp(`${rich}/machine.png`).trim({threshold:8}).png().toBuffer()).resize({width:700,height:700,fit:'inside'}).webp({quality:88}).toFile(to+'machine.webp')
const u=3.43,tag=(t:string,x:number,y:number)=>({input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="110" height="110"><circle cx="52" cy="52" r="46" fill="#fffdf8"/><text x="52" y="71" text-anchor="middle" font-family="Geist, Avenir Next" font-weight="800" font-size="54" fill="#37232f">${t}</text></svg>`),left:Math.round(x*u),top:Math.round(y*u)})
const whole=await (await flat('q813')).composite([tag('A',18,62),tag('B',346,158),tag('C',18,210),tag('D',210,210)]).png().toBuffer()
await sharp(whole).extract({left:0,top:Math.round(50*u),width:1372,height:Math.round(300*u)}).resize(1200).webp({quality:84}).toFile(to+'q/big8.4.3.webp')
