// What the units of Big Questions share: short ways to write a question, the writing rules, and saving into content/learn/drafts.json.
export type Q={kind:string,level:string,prompt:string,why:string,sources:{name:string,url:string}[],options?:string[],answer?:number|boolean,wrong?:string[],picture?:string,items?:string[],ends?:string[]}
export type Lesson<K>={title:string,idea:string,scene:string,opening:string,explain:string,study:[string,...K[]],try:string,play:Q[],reserve:Q[]}
/** The right option comes first; the app mixes them. */
export const writer=<K extends string>(src:Record<K,[string,string]>)=>{
  const S=(...k:K[])=>k.map(x=>({name:src[x][0],url:src[x][1]}))
  return {S,
    c:(level:string,prompt:string,options:string[],wrong:string[],why:string,...k:K[]):Q=>({kind:'choice',level,prompt,options,answer:0,wrong,why,sources:S(...k)}),
    pic:(level:string,prompt:string,options:string[],wrong:string[],why:string,picture:string,...k:K[]):Q=>({kind:'picture',level,prompt,options,answer:0,wrong,why,sources:S(...k),picture}),
    tf:(level:string,prompt:string,answer:boolean,why:string,...k:K[]):Q=>({kind:'truefalse',level,prompt,answer,why,sources:S(...k)}),
    order:(level:string,prompt:string,items:string[],ends:string[],why:string,...k:K[]):Q=>({kind:'order',level,prompt,items,ends,why,sources:S(...k)}),
  }
}
export const save=async<K extends string>(number:number,title:string,lessons:Lesson<K>[],S:(...k:K[])=>Q['sources'])=>{
  const id=`big${number}`,unit={id,number,title,steps:lessons.map((l,i)=>{
    const sid=`${id}.${i+1}`,[text,...k]=l.study
    const q=(x:Q,n:number)=>{const qid=`${sid}.${n}`,{kind,level,...rest}=x;return {id:qid,kind,level,...rest,...(kind==='picture'&&{image:`art/big/q/${qid}.webp`})}}
    return {id:sid,number:i+1,title:l.title,idea:l.idea,scene:l.scene,opening:l.opening,explain:l.explain,study:{text,sources:S(...k as K[])},try:l.try,play:l.play.map((x,n)=>q(x,n+1)),reserve:l.reserve.map((x,n)=>q(x,n+7))}
  })}
  const bad:string[]=[],say=(at:string,m:string)=>bad.push(at+': '+m);let longest=0,choices=0
  const cap=(at:string,f:string,v:string,m:number)=>{if(!v?.trim())say(at,'missing '+f);else{if(v.length>m)say(at,`${f} is ${v.length}, limit ${m}: ${v}`);if(/[—<>"]|(^|\s)'|'/.test(v))say(at,f+' has a dash, straight quote or bracket')}}
  for(const s of unit.steps){cap(s.id,'title',s.title,34);cap(s.id,'idea',s.idea,90);cap(s.id,'scene',s.scene,175);cap(s.id,'opening',s.opening,150);cap(s.id,'explain',s.explain,320);cap(s.id,'study',s.study.text,320);cap(s.id,'try',s.try,140)
    if(s.play.length!==6||s.reserve.length!==4)say(s.id,'needs 6 and 4 questions')
    for(const q of [...s.play,...s.reserve] as any[]){cap(q.id,'prompt',q.prompt,140);cap(q.id,'why',q.why,190);if(q.options){choices++;if(q.options.length!==4||q.wrong.length!==3)say(q.id,'options');q.options.forEach((o:string)=>cap(q.id,'option',o,48));const L=q.options.map((o:string)=>o.length);if(L[0]>Math.max(...L.slice(1))){longest++;console.log('longest',q.id,L.join(' '))}q.wrong.forEach((w:string)=>cap(q.id,'wrong',w,110))}}}
  console.log(`right option longest in ${longest} of ${choices}`);if(longest/choices>.27)say(id,'the right option is the longest too often')
  if(bad.length){console.log(bad.join('\n'));process.exit(1)}
  const file=import.meta.dir+'/../../../../content/learn/drafts.json',d=await Bun.file(file).json(),big=d.paths.find((p:any)=>p.id==='big')
  big.units=[...big.units.filter((u:any)=>u.id!==id),unit].sort((a:any,b:any)=>a.number-b.number)
  await Bun.write(file,JSON.stringify(d,null,1)+'\n');console.log('Written')
}
