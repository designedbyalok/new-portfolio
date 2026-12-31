import {expect,test} from 'bun:test'
import {birdMood,birdEnding} from '../../web/live-bird.jsx'
import {MOODS} from '../blender-bird/face.js'
import {features} from '../dash-orange/motion.js'
import {stride,cycle,flourish,applause,hits,clapStops,reveal,duration,soleProfile} from '../blender-bird/choreography.js'
import {Arm,POSE} from '../blender-bird/arms.js'
test('ten match states give ten different faces on both birds',()=>{
  const reveal={phase:'reveal'}
  const states=[{first:true},{},{answered:true},reveal,{...reveal,timedOut:true},{...reveal,right:true},{...reveal,right:true,streak:3}]
  const moods=[...states.map(birdMood),...[1,0,-1].map(birdEnding)].map(([k])=>k)
  expect(new Set(moods).size).toBe(10)
  const zip=moods.map(m=>JSON.stringify(MOODS[m]))
  const dash=moods.map(m=>JSON.stringify(features()(m,0,0,0,0,1/30)))
  expect(new Set(zip).size).toBe(10)
  expect(new Set(dash).size).toBe(10)
})
function wrist(){
  const a=Object.create(Arm.prototype)
  Object.assign(a,{now:{},vel:{},lag:0,lv:0});a.set(POSE.hang)
  return a
}
test('wrists swing opposite the advancing shoe after spring delay',()=>{
  const left=wrist(),right=wrist()
  let corr=0,steps=0
  for(let i=0;i<500;i++){
    const v=stride(i/(120*cycle))
    left.go(v.left,1/120,1.94);right.go(v.right,1/120,1.94)
    if(i>130){
      corr+=(v.feet[0].z-v.feet[1].z)*(left.now.w[2]-right.now.w[2])
      steps++
    }
  }
  expect(corr/steps).toBeLessThan(-.17)
})
test('applause reaches each palm contact without crossing',()=>{
  const a=wrist()
  a.stop=clapStops
  let count=0,contact=false
  for(let i=0;i<310;i++){
    a.go(applause(i/120).left,1/120,3.55)
    expect(a.now.w[0]).toBeGreaterThanOrEqual(.138)
    const at=a.now.w[0]===.138
    if(at&&!contact) count++
    contact=at
  }
  expect(count).toBe(hits.length)
})
test('turn starts behind and ends facing front, gestures settle at floor level',()=>{
  expect(reveal(0).yaw).toBeCloseTo(-Math.PI)
  expect(reveal(duration.spin).yaw).toBeCloseTo(0)
  for(const move of ['leap','bow','pump']){
    const p=flourish(move,duration[move])
    expect(p.height).toBe(0)
    expect(p.crouch).toBeCloseTo(0,3)
  }
  const sole=soleProfile([[0,-.38],[0,.52],[.05,.69]])
  expect(sole(0)).toBeCloseTo(0)
  expect(sole(.25)).toBeGreaterThan(.1)
  expect(sole(-.2)).toBeGreaterThan(.04)
})
