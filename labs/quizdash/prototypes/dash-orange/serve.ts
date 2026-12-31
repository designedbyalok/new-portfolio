import {join,normalize} from 'node:path'
const base=import.meta.dir,shared=join(base,'../blender-bird/site'),open=join(base,'../../public')
const files:Record<string,string>={'/':join(base,'index.html'),'/studio.css':join(base,'studio.css'),'/dash/face.glb':join(base,'face.glb'),'/dash/down.bin':join(base,'down.bin'),'/live-bird.qdb':join(open,'live-bird.qdb'),'/font.woff2':join(open,'geist.woff2')}
for(const part of ['shoes-test.glb','shoes-test2.glb','glasses-test.glb'])files['/'+part]=join(shared,part)
Bun.serve({hostname:'127.0.0.1',port:Number(process.env.PORT)||3246,async fetch(req){
  const path=normalize(decodeURIComponent(new URL(req.url).pathname))
  if(path==='/main.js'){
    const build=await Bun.build({entrypoints:[join(base,'studio.jsx')],target:'browser',define:{'process.env.NODE_ENV':'"production"'}}).catch(e=>e)
    if(!build.success)return new Response(String(build.errors??build.logs?.join('\n')??build),{status:500})
    return new Response(build.outputs[0],{headers:{'Content-Type':'text/javascript','Cache-Control':'no-store'}})
  }
  // The game's own pictures: hats, backdrops and hills.
  const file=files[path]??(path.startsWith('/art/')?join(open,path):null)
  return file&&await Bun.file(file).exists()?new Response(Bun.file(file),{headers:{'Cache-Control':'no-store'}}):new Response('Not found',{status:404})
}})
console.log('Studio on http://127.0.0.1:'+(process.env.PORT||3246))
