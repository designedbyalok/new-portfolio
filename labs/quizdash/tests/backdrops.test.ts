import {expect,test} from 'bun:test'
import {art} from '../crayons/backdrops/art.js'

const read=(path:string)=>Bun.file(new URL('../'+path,import.meta.url)).text()
const ui=await read('web/ui.jsx'), swift=await read('ios/Quizdash/Views/New/Scenery.swift')
const settings=swift.match(/enum Setting: String \{\s*case ([^\n]+)/)![1]!.split(',').map(s=>s.trim())
const scenes=Object.keys(art).filter(n=>n.endsWith('-air')).map(n=>n.slice(0,-4))

test('every scene is drawn for the web and the iPhone app',async()=>{
  for(const name of Object.keys(art)) for(const file of [`public/art/scenes/at-${name}.webp`,`ios/Quizdash/Resources/Art/scene-at-${name}.webp`]) expect(await Bun.file(new URL('../'+file,import.meta.url)).exists(),file).toBe(true)
  for(const name of scenes) expect(settings).toContain(name)
})
test('the screens only ask for scenes that exist',async()=>{
  const sources=(await Promise.all(['match','solo','challenge','learn','ui'].map(f=>read(`web/${f}.jsx`)))).join('\n')
  const asked=[...sources.matchAll(/<(?:Scenery|Footing) scene=(?:"(\w+)"|\{([^\n]*?)\}\/>)/g)].flatMap(m=>m[1]?[m[1]]:[...m[2]!.matchAll(/[?:]'(\w+)'/g)].map(x=>x[1]!))
  expect(asked.length).toBeGreaterThan(4)
  for(const name of asked) expect(['lights',...scenes]).toContain(name)
  for(const name of sources.match(/sceneFor=diff=>.*/)![0].match(/'(\w+)'/g)!) expect(scenes).toContain(name.slice(1,-1))
})
test('a scene’s class cannot pick up the style of something else on the page',()=>{
  // The answer tiles own .letter, which once painted a block over the letter scene.
  expect(ui).toContain("'at air at-'+name")
})
