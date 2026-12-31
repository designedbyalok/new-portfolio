// Writes the small drawings the iPhone app shows natively (clothes and a feather for the bird editor) from the same code that draws them on the web.
// Run it after changing those drawings in web/bird-art.js: bun scripts/ios-art.ts
import {feather,garment} from '../web/bird-art.js'

type Layer={d:string,fill:string,stroke:string,width:number,opacity:number,round:boolean}
const attr=(tag:string,name:string)=>tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]
function layers(svg:string):{box:number[],layers:Layer[]} {
  const box=svg.match(/viewBox="([^"]+)"/)![1].split(' ').map(Number)
  const out=[...svg.matchAll(/<path\b[^>]*>/g)].map(([tag])=>{
    const stroke=attr(tag,'stroke')
    // The feather's outline is drawn by the page's styles: a thick edge in the page colour.
    if(attr(tag,'class')==='edge')return {d:attr(tag,'d')!,fill:'none',stroke:'edge',width:5,opacity:1,round:true}
    return {d:attr(tag,'d')!,fill:attr(tag,'fill')??(stroke?'none':'#000'),stroke:stroke??'none',width:Number(attr(tag,'stroke-width')??1),opacity:Number(attr(tag,'opacity')??1),round:attr(tag,'stroke-linecap')==='round'}
  })
  return {box,layers:out}
}
const colour=(c:string)=>c==='currentColor'?'.tint':c==='none'?'.none':c==='edge'?'.edge':`.hex(${JSON.stringify(c)})`
const swift=(name:string,svg:string)=>{ const {box,layers:all}=layers(svg); return `    static let ${name} = BirdDrawing(width: ${box[2]}, height: ${box[3]}, layers: [\n${all.map(l=>`        .init(${JSON.stringify(l.d)}, fill: ${colour(l.fill)}, stroke: ${colour(l.stroke)}, width: ${l.width}, opacity: ${l.opacity}, round: ${l.round})`).join(',\n')}\n    ])` }
const file=`// Written by scripts/ios-art.ts from web/bird-art.js. Don't edit by hand.
import Foundation

extension BirdDrawing {
${['hoodie','shorts','shoes'].map(k=>swift(k,garment(k,false))).join('\n')}
${swift('feather',feather)}
}
`
await Bun.write(import.meta.dir+'/../ios/Quizdash/Views/New/BirdArt.swift',file)
// The whole portrait depends on what a bird wears, so the app runs the web's own code for it and draws the result (see BirdPortrait.swift).
const entry=await Bun.build({entrypoints:[import.meta.dir+'/ios-portrait.ts'],target:'browser',format:'iife',minify:true})
if(!entry.success)throw new AggregateError(entry.logs)
await Bun.write(import.meta.dir+'/../ios/Quizdash/Resources/bird-portrait.js',entry.outputs[0])
// The larger crayon pictures: behind the bird at Home, on a profile and on the Daily Quiz walk. The versus screen's are ios-portrait's.
const scenes=import.meta.dir+'/../public/art/scenes/',art=import.meta.dir+'/../ios/Quizdash/Resources/Art/'
for(const file of new Bun.Glob('*.webp').scanSync(scenes))if(!/^(bout-|gift|challenges)/.test(file))await Bun.write(art+'scene-'+file,Bun.file(scenes+file))
// How categories are laid out, and each illustration's moving version for the top of its page (LiveTile.swift).
import {shelves} from '../web/shelves.js'
const plans=Object.fromEntries(Object.entries(shelves).map(([name,list])=>[name,(list as string[][]).map(([head,look,ids])=>({head,look,topics:ids.split(' ').filter(Boolean)}))]))
await Bun.write(import.meta.dir+'/../ios/Quizdash/Resources/shelves.json',JSON.stringify(plans))
const tiles=import.meta.dir+'/../public/art/tiles/',live=import.meta.dir+'/../ios/Quizdash/Resources/Live/'
for(const file of new Bun.Glob('*.svg').scanSync(tiles))if(!file.startsWith('ui-'))await Bun.write(live+'live-'+file,Bun.file(tiles+file))
await Bun.write(live+'crayon-motion.css',Bun.file(import.meta.dir+'/../public/crayon-motion.css'))
// The live 3D bird travels inside the app: no waiting for a download, and it works offline. Run scripts/site.ts first.
import {mkdir} from 'node:fs/promises'
const pub=import.meta.dir+'/../public/',nest=import.meta.dir+'/../ios/Quizdash/Resources/Bird/'
await mkdir(nest,{recursive:true})
for(const file of ['bird.html','bird-embed.js','looks.js','live-bird.js','live-bird.qdb','dash/face.glb','dash/down.bin','dash/dash.body','dash/zip.body'])await Bun.write(nest+file.split('/').pop(),Bun.file(pub+file))
console.log('Wrote BirdArt.swift, bird-portrait.js and the live bird')
