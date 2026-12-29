import {test,expect} from 'bun:test'
import {features,moods} from './motion'

test('every reaction settles, even across a slow frame',()=>{
  const next=features()
  for(const m of moods){
    const p=next(m,.4,.1,0,.013,.5)
    expect(Object.values(p).flat(3).every(Number.isFinite)).toBe(true)
    expect(p.face[0]).toBeWithin(-.001,1.001)
    expect(p.face[1]).toBeWithin(-1.001,1.001)
  }
})
test('manual eyelids, gaze, brows and mouth can be set independently',()=>{
  const pose=features()('cool',0,0,0,0,1/60,{open:.4,curve:-.7,round:.8,lidR:1,browL:.1,gaze:.39})
  expect(pose.face).toEqual([.4,-.7,.8])
  expect(pose.UpperR[0][0]).toBeCloseTo(-.112)
  expect(pose.UpperL[0][0]).toBeCloseTo(-1.23)
  expect(pose.LookR[0][1]).toBeCloseTo(.434)
  expect(pose.BrowL[1][1]).toBeCloseTo(.492)
})
test('crest spring converges at different frame rates',()=>{
  function run(fps){
    const next=features()
    next('cool',0,0,0,0,.1)
    let p
    for(let i=0;i<fps/5;i++)p=next('wow',0,0,0,.03,1/fps)
    return p.Crown[0][2]
  }
  expect(run(30)).toBeCloseTo(run(120),5)
})

test('neutral closes both hinges and removes the smile after a laugh',()=>{
  const next=features()
  const laugh=next('laugh',0,0,0,0,1/30)
  expect(laugh.Maxilla[0][0]).toBeLessThan(0)
  expect(laugh.Mandible[0][0]).toBeGreaterThan(0)
  const rest=next('neutral',0,0,0,0,1)
  for(const channel of [...rest.face,rest.Maxilla[0][0],rest.Mandible[0][0]]){
    expect(channel).toBeCloseTo(0,5)
  }
  expect(rest.BrowL[1][1]).toBeCloseTo(rest.BrowR[1][1],5)
})
