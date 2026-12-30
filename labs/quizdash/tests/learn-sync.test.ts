import {test,expect} from 'bun:test'
import {sqlite} from '../src/sqlite'
import {Accounts} from '../src/accounts'
import {LearnSync,routeLearn,clean} from '../src/learn-sync'
import {blankLearn,chooseWay,mark,mergeLearn,mergePath,partOf,pathOf,pathsIn,sameProgress,wayInto} from '../public/learn.js'
import {issue} from '../src/session'

const now=Date.parse('2027-01-10T12:00:00Z'), secret='test-secret'
const idea=(...days:[string,boolean][])=>days.reduce((i:any,[d,right])=>mark(i,right,d),undefined)
const at=(ideas:any,more:any={})=>({...blankLearn(),ideas,...more}) as any
async function player(db=sqlite(),name='a') {
  const accounts=new Accounts(db,secret,undefined,()=>now)
  const {user}=await accounts.identify('test:'+name,{name:'Test'})
  return {db,accounts,id:user.id,learn:new LearnSync(db,()=>now)}
}

test('ids lead back to their path',()=>{
  expect(['maths1','maths1.2','maths1.2.10','web-2-go3.1','maths','maths1.x','__proto__'].map(pathOf)).toEqual(['maths','maths','maths','web-2-go',undefined,undefined,undefined] as any)
  const p=at({'maths1.1':{},'ai2.3':{}},{checks:{poses1:{}},ways:{logic:{id:'test',at:1}}})
  expect(pathsIn(p).sort()).toEqual(['ai','logic','maths','poses'])
  expect(Object.keys(partOf(p,'maths').ideas)).toEqual(['maths1.1'])
})

test('merging: the last day asked decides, and a miss wins a tie',()=>{
  const step=idea(['2027-01-01',true]), missed=idea(['2027-01-01',true],['2027-01-05',false]), sameDay=idea(['2027-01-05',true])
  expect(mergeLearn(at({'ai1.1':missed}),at({'ai1.1':step})).ideas['ai1.1']).toMatchObject({missed:true,due:'2027-01-06',ok:'2027-01-01'})
  expect(mergeLearn(at({'ai1.1':missed}),at({'ai1.1':sameDay})).ideas['ai1.1']).toMatchObject({missed:true,due:'2027-01-06'})
  // Right on one device, then on another device on a later day, is right on two days.
  expect(mergeLearn(at({'ai1.1':step}),at({'ai1.1':sameDay})).ideas['ai1.1']).toMatchObject({ok:'2027-01-01',learned:'2027-01-05'})
  // Learned is never lost.
  const learned=idea(['2027-01-01',true],['2027-01-08',true])
  expect(mergeLearn(at({'ai1.1':learned}),at({'ai1.1':idea(['2027-01-09',false])})).ideas['ai1.1']).toMatchObject({missed:true,learned:'2027-01-08'})
  const checks=mergeLearn(at({},{checks:{ai1:{best:9,tries:1,passed:'2027-01-02'}}}),at({},{checks:{ai1:{best:5,tries:3}}})).checks
  expect(checks.ai1).toEqual({best:9,tries:3,passed:'2027-01-02'})
  const ways=mergeLearn(chooseWay(blankLearn(),'ai','test',5),chooseWay(blankLearn(),'ai','basics',9))
  expect(wayInto(ways,'ai')).toBe('basics')
})

test('merging gives one result in any order, and repeating it changes nothing',()=>{
  let seed=7
  const random=()=>(seed=seed*16807%2147483647)/2147483647, pick=(n:number)=>Math.floor(random()*n)
  const device=()=>{
    const p:any=blankLearn()
    for(const id of ['ai1.1','ai1.2','maths2.3']) {
      let day=1
      for(let i=pick(5);i>0;i--) { day+=pick(4); p.ideas[id]=mark(p.ideas[id],random()<.6,'2027-01-'+String(day).padStart(2,'0')); if(random()<.4) p.ideas[id].used=[...new Set([...p.ideas[id].used??[],id+'.'+(7+pick(4))])] }
    }
    if(random()<.5) p.checks.ai1={best:pick(11),tries:1+pick(3),...(random()<.5&&{passed:'2027-01-0'+(1+pick(8))})}
    if(random()<.5) p.ways.ai={id:['new','basics','test'][pick(3)],at:pick(4)}
    return p
  }
  const plain=(p:any)=>({...p,ideas:Object.fromEntries(Object.entries<any>(p.ideas).map(([k,v])=>[k,{...v,used:[...v.used??[]].sort()}]))})
  for(let i=0;i<3000;i++) {
    const [a,b,c]=[device(),device(),device()], ab=mergeLearn(a,b)
    expect(sameProgress(ab,mergeLearn(b,a))).toBe(true)
    expect(sameProgress(mergeLearn(ab,b),ab)).toBe(true)
    expect(sameProgress(plain(mergeLearn(ab,c)),plain(mergeLearn(a,mergeLearn(b,c))))).toBe(true)
  }
})

test('two devices end up with the same progress, and an unchanged save writes nothing',async()=>{
  const {db,id,learn}=await player()
  const phone={ideas:{'ai1.1':idea(['2027-01-02',true])},checks:{}}, laptop={ideas:{'ai1.1':idea(['2027-01-04',false]),'ai1.2':idea(['2027-01-04',true])},checks:{ai1:{best:8,tries:1,passed:'2027-01-04'}}}
  await learn.save(id,'ai',phone)
  const both=await learn.save(id,'ai',laptop)
  expect(both.ideas['ai1.1']).toMatchObject({missed:true,ok:'2027-01-02'})
  expect(await learn.save(id,'ai',mergePath(phone,both))).toEqual(both)
  expect((await learn.all(id)).ai).toEqual(both)
  let writes=0
  const counting=new LearnSync({...db,run:(...a:any)=>{ writes++; return (db.run as any)(...a) }} as any,()=>now)
  await counting.save(id,'ai',laptop)
  await counting.save(id,'maths',{})
  expect(writes).toBe(0)
  await counting.save(id,'ai',{ideas:{'ai1.3':idea(['2027-01-05',true])}})
  expect(writes).toBe(1)
})

test('two devices saving at the same moment both count',async()=>{
  const {id,learn}=await player()
  await Promise.all(['ai1.1','ai1.2','ai1.3'].map(k=>learn.save(id,'ai',{ideas:{[k]:idea(['2027-01-02',true])}})))
  expect(Object.keys((await learn.all(id)).ai.ideas).sort()).toEqual(['ai1.1','ai1.2','ai1.3'])
})

test('only what a real app could send is kept',()=>{
  const good=idea(['2027-01-02',false])
  const kept=clean('ai',{way:{id:'test',at:now},ideas:{'ai1.1':{...good,used:['ai1.1.7','maths1.1.7',5],extra:'x'},'maths1.1':good,'ai1':good,'ai1.2':{...good,at:'2099-01-01'},'ai1.3':{...good,at:'2027-02-31'},'ai1.4':null,'ai1.5':{...good,due:'2030-01-01'}},checks:{ai1:{best:11,tries:1},ai2:{best:8,tries:1,passed:'2027-01-02'}}},now)
  expect(kept.ideas).toEqual({'ai1.1':{...good,used:['ai1.1.7']},'ai1.5':(({due,...rest}:any)=>rest)(good)})
  expect(kept.checks).toEqual({ai2:{best:8,tries:1,passed:'2027-01-02'}})
  expect(kept.way).toEqual({id:'test',at:now})
  for(const bad of [null,5,'x',[],{ideas:5,checks:'x'}]) expect(clean('ai',bad,now)).toEqual({ideas:{},checks:{}})
  // Everything the rules can produce over many reviews passes unchanged.
  let i:any; for(let d=2;d<=10;d++) { i=mark(i,d!==4,'2027-01-'+String(d).padStart(2,'0')); expect(clean('ai',{ideas:{'ai1.1':i}},now).ideas['ai1.1']).toEqual(i) }
})

test('the address needs an account, and players never see each other',async()=>{
  const db=sqlite(),one=await player(db,'one'),two=await player(db,'two')
  const call=(method:string,path:string,device?:string,body?:any)=>routeLearn(new Request('http://x'+path,{method,body:body===undefined?undefined:typeof body==='string'?body:JSON.stringify(body)}),path,device,one.learn)
  const guest=await issue(secret)
  expect((await call('GET','/api/learn')).status).toBe(401)
  expect((await call('PUT','/api/learn/ai',guest.device,{})).status).toBe(401)
  expect((await call('PUT','/api/learn/ai','u_'+one.id,{ideas:{'ai1.1':idea(['2027-01-02',true])}})).status).toBe(200)
  expect(Object.keys((await (await call('GET','/api/learn','u_'+one.id)).json()).paths)).toEqual(['ai'])
  expect(await (await call('GET','/api/learn','u_'+two.id)).json()).toEqual({paths:{}})
  expect((await call('PUT','/api/learn/ai','u_'+one.id,'{')).status).toBe(400)
  expect((await call('PUT','/api/learn/AI','u_'+one.id,{})).status).toBe(400)
  expect((await call('PUT','/api/learn/ai','u_'+one.id,' '.repeat(100001))).status).toBe(413)
  expect((await call('DELETE','/api/learn/ai','u_'+one.id)).status).toBe(404)
})

test('deleting an account removes its Learn progress, and a late save cannot bring it back',async()=>{
  const db=sqlite(),one=await player(db,'one'),two=await player(db,'two'),part={ideas:{'ai1.1':idea(['2027-01-02',true])}}
  await one.learn.save(one.id,'ai',part)
  await two.learn.save(two.id,'ai',part)
  await one.accounts.remove('u_'+one.id)
  expect(await one.learn.all(one.id)).toEqual({})
  expect(Object.keys(await two.learn.all(two.id))).toEqual(['ai'])
  await expect(one.learn.save(one.id,'ai',part)).rejects.toThrow('Could not save')
  expect(db.raw.query('SELECT COUNT(*) AS n FROM learn').get()).toEqual({n:1})
})
