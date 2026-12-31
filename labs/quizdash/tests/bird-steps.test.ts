import {test,expect} from 'bun:test'
import {readFileSync} from 'node:fs'
import {birdFinale} from '../web/live-bird.jsx'

const read=(file:string)=>readFileSync(new URL('../web/'+file,import.meta.url),'utf8')
test('the bird walks up on finish screens only, never over a question',()=>{
  for(const file of ['match.jsx','solo.jsx','challenge.jsx','learn.jsx']){
    const birds=read(file).match(/<LiveBird[^>]*>/g)??[],walking=birds.filter(b=>b.includes('steps='))
    expect(walking.length).toBeGreaterThan(0)
    for(const b of walking){ expect(b).toContain('birdFinale('); expect(b).not.toContain('turn=') }
  }
})
test('a good result brings it all the way, any other part of the way',()=>{
  expect(birdFinale(true).near).toBe(1)
  expect(birdFinale(false).near).toBeLessThan(.7)
})
test('its walking classes are its own',()=>{
  // `.behind` is the back of a flashcard: sharing it once turned the bird upside down on white.
  for(const [,names] of read('walk-up.js').matchAll(/classList\.\w+\(([^)]*)\)/g))for(const name of names.split(','))expect(name.trim()).toMatch(/^'bird[A-Z]/)
})
test('the iPhone app walks it up on its finish screens only',()=>{
  const views=import.meta.dir+'/../ios/Quizdash/Views/',using:string[]=[]
  for(const file of new Bun.Glob('**/*.swift').scanSync(views))for(const line of readFileSync(views+file,'utf8').split('\n'))if(/BirdView\(.*finale:/.test(line))using.push(file.split('/').pop()!)
  expect(using.sort()).toEqual(['ChallengeView.swift','DailyQuizViews.swift','LessonView.swift','MatchView.swift','SoloViews.swift'])
})
test('the iPhone app carries the bodies and the page the website has',()=>{
  // The scripts are rebuilt with the site, so only the parts that are made by hand or exported are compared.
  const at=(path:string)=>readFileSync(new URL('../'+path,import.meta.url))
  for(const file of ['bird.html','bird-embed.js','dash/dash.body','dash/zip.body','dash/face.glb'])expect(Buffer.compare(at('ios/Quizdash/Resources/Bird/'+file.split('/').pop()),at('public/'+file)),file+': run bun scripts/ios-art.ts').toBe(0)
})
