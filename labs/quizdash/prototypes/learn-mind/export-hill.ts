// Puts the drawings for What Do You Really Know? in the app, without touching the rest.
// bun prototypes/learn-mind/export-hill.ts <folder of rich renders>
import sharp from 'sharp'
const rich=process.argv[2],to=import.meta.dir+'/../../public/art/big/',inner={left:14,top:14,width:1372,height:1372},u=3.43
const flat=async(n:string)=>sharp(await sharp(`${rich}/${n}.png`).resize(1400,1400).flatten({background:'#fffaf0'}).png().toBuffer()).extract(inner)
for(const n of ['fork','busdusk','busdark','coildark','smokehill','stranger','hut','butterfly']) await (await flat(n)).resize(1200).webp({quality:82}).toFile(to+n+'.webp')
// Lamplight fades out softly, which crayon shapes can't do.
const light=(y:number,rx:number,ry:number,o:number,i:number)=>`<radialGradient id="g${i}"><stop offset="0" stop-color="#fff2a8" stop-opacity="${o}"/><stop offset="1" stop-color="#ffd45a" stop-opacity="0"/></radialGradient><ellipse cx="${200*u}" cy="${y*u}" rx="${rx*u}" ry="${ry*u}" fill="url(#g${i})"/>`
await sharp(await (await flat('coillamp')).composite([{input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1372" height="1372">${light(180,230,210,.5,1)+light(66,95,90,.75,2)}</svg>`),left:0,top:0}]).png().toBuffer()).resize(1200).webp({quality:82}).toFile(to+'coillamp.webp')
for(const n of ['smoke','flames']) await sharp(await sharp(`${rich}/${n}.png`).resize(1400,1400).png().toBuffer()).extract(inner).resize(1000).webp({quality:86}).toFile(`${to}in/${n}.webp`)
const tag=(t:string,x:number,y:number)=>`<circle cx="${x*u}" cy="${y*u}" r="${14*u}" fill="#fffdf8"/><text x="${x*u}" y="${(y+5.6)*u}" text-anchor="middle" font-size="${16*u}" fill="#37232f">${t}</text>`
const tags=[{input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1372" height="1372" font-family="Geist, Avenir Next" font-weight="800">${tag('A',25,72)+tag('B',222,72)+tag('C',25,224)+tag('D',222,224)}</svg>`),left:0,top:0}]
const save=async(n:string,id:string,over:any[],top:number,h:number)=>{const b=await (await flat(n)).composite(over).png().toBuffer();await sharp(b).extract({left:0,top:Math.round(top*u),width:1372,height:Math.round(h*u)}).resize(1200).webp({quality:84}).toFile(`${to}q/${id}.webp`)}
await save('k213','big2.1.3',tags,44,310)
await save('k223','big2.2.3',[],24,340)
await save('k233','big2.3.3',[],30,360)
await save('k243','big2.4.3',tags,44,310)
