// A clickable idea for a game-like home. Not part of the game: run `bun prototypes/game-home/server.ts`, then open localhost:3245
const here=import.meta.dir,pub=here+'/../../public'
Bun.serve({port:Number(process.env.PORT||3245),hostname:'localhost',async fetch(r){
  const path=new URL(r.url).pathname
  if(path==='/')return new Response(Bun.file(here+'/index.html'))
  if(path==='/home.js'){const b=await Bun.build({entrypoints:[here+'/home.js'],target:'browser'});return b.success?new Response(b.outputs[0]):new Response(String(b.logs),{status:500})}
  if(path==='/me.png')return new Response(Bun.file(here+'/me.png'))
  if(path==='/local/shoes.glb')return new Response(Bun.file(here+'/../blender-bird/site/shoes-test2.glb'))
  if(path.includes('..'))return new Response('',{status:404})
  const file=Bun.file(pub+decodeURIComponent(path))
  return await file.exists()?new Response(file):new Response('Not found',{status:404})
}})
