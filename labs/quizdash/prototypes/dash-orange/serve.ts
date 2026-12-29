import {join} from 'node:path'
const base=import.meta.dir,shared=join(base,'../blender-bird/site')
const files:Record<string,string>={'/':join(base,'index.html'),'/dash/face.glb':join(base,'face.glb'),'/dash/down.bin':join(base,'down.bin'),'/live-bird.qdb':join(base,'../../public/live-bird.qdb'),'/font.woff2':join(base,'../../public/geist.woff2')}
for(const part of ['shoes-test.glb','shoes-test2.glb','glasses-test.glb'])files['/'+part]=join(shared,part)
Bun.serve({hostname:'127.0.0.1',port:3246,async fetch(req){
  const path=new URL(req.url).pathname
  if(path==='/main.js'){
    const build=await Bun.build({entrypoints:[join(base,'main.js')],target:'browser'})
    if(!build.success)return new Response(build.logs.join('\n'),{status:500})
    return new Response(build.outputs[0],{headers:{'Content-Type':'text/javascript','Cache-Control':'no-store'}})
  }
  return files[path]?new Response(Bun.file(files[path]),{headers:{'Cache-Control':'no-store'}}):new Response('Not found',{status:404})
}})
console.log('Dash on http://127.0.0.1:3246')
