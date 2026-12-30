import {expect,test} from 'bun:test'
import {feats,featProgress,held,giveFeats} from '../public/awards.js'

const right=[true,true,true,true,true]
test('feats are won once, and only for what they ask',()=>{
  const p:any={stats:{},earned:{}}
  giveFeats(p,{marks:[true,false,true,true,true],won:false,mode:'random'},1)
  expect(p.earned).toEqual({})
  giveFeats(p,{marks:right,won:true,mode:'private',bot:true},2)
  expect(p.earned).toEqual({'feat-win.1':2,'feat-perfect.1':2})
  giveFeats(p,{marks:right,won:true,mode:'private'},3)
  giveFeats(p,{marks:right.slice(1),won:true,mode:'party'},4)
  expect(p.earned).toEqual({'feat-win.1':2,'feat-perfect.1':2,'feat-friend.1':3,'feat-party.1':4})
})
test('counted feats follow the daily run and the topics played',()=>{
  const p:any={stats:Object.fromEntries(Array.from({length:9},(_,i)=>['t'+i,{xp:0,total:1,correct:0}])),daily:{count:6},earned:{}}
  const of=(id:string)=>featProgress(feats.find(f=>f.id===id)!,p)
  expect([of('week').have,of('explorer').have]).toEqual([6,9])
  giveFeats(p,{}); expect(p.earned).toEqual({})
  p.daily.count=7; p.stats.t9={xp:0,total:1,correct:0}
  giveFeats(p,{},5); expect(p.earned).toEqual({'feat-explorer.1':5,'feat-week.1':5})
  p.daily.count=1
  expect(of('week').done).toBe(true)
})
test('awards are listed newest first, and their keys pass the account check',()=>{
  const p:any={stats:{space:{xp:120,total:9,correct:9},gone:{xp:50,total:5,correct:5}},earned:{'space.15':10,'space.100':30,'feat-win.1':20}}
  expect(held(p,id=>id!=='gone')).toEqual(['space.100','feat-win.1','space.15'])
  for(const f of feats) expect('feat-'+f.id+'.1').toMatch(/^[a-z][a-z0-9-]*\.[0-9]+$/)
})
