// Puts the units in course/ into course.js for the page: bun prototypes/learn-mind/course.ts
// A question whose picture isn't drawn yet gives its place to the reserve question nearest its level, as in the app.
import {existsSync} from 'node:fs'
const dir=import.meta.dir,levels=['easy','medium','hard'],units:any[]=[];let waiting=0
for(let n=1;n<=6;n++){
  const f=`${dir}/course/unit${n}.json`;if(!existsSync(f)){console.log('No unit '+n+' yet');continue}
  const u=JSON.parse(await Bun.file(f).text())
  for(const s of u.steps){
    const has=(q:any)=>{if(q.kind!=='picture')return true;if(existsSync(`${dir}/art/q/${q.id}.webp`)){q.image=`art/q/${q.id}.webp`;q.alt=q.picture;q.kind='choice';return true}waiting++;return false}
    s.reserve=s.reserve.filter(has)
    s.play=s.play.map((q:any)=>{if(has(q))return q;const at=levels.indexOf(q.level),b=s.reserve.toSorted((a:any,b:any)=>Math.abs(levels.indexOf(a.level)-at)-Math.abs(levels.indexOf(b.level)-at))[0];if(!b)throw Error('Nothing in reserve for '+q.id);s.reserve.splice(s.reserve.indexOf(b),1);return b})
    delete s.trick
  }
  units.push(u)
}
// The app's unit checks load a unit's file, with the reserve questions, by this address.
const entry=({answer,wrong,ends,items,...q}:any)=>({...q,...(q.kind==='truefalse'||q.kind==='estimate'?{answer}:{}),...(items&&{items,labels:ends})})
for(const u of units)await Bun.write(`${dir}/content/learn/v1/${u.id}.json`,JSON.stringify({id:u.id,path:'mind',title:u.title,steps:u.steps.map((s:any)=>({id:s.id,title:s.title,idea:s.idea,scene:s.scene,play:s.play.map(entry),reserve:s.reserve.map(entry)}))}))
for(const u of units)for(const s of u.steps)delete s.reserve
await Bun.write(dir+'/course.js','// Written by course.ts from the files in course/.\nconst COURSE='+JSON.stringify({title:'How Your Mind Tricks You',promise:'Catch your own mind in the act, and use what you find.',units})+'\n')
console.log(units.length,'units,',units.flatMap(u=>u.steps).length,'lessons,',waiting,'pictures still to draw')
