import {test,expect} from 'bun:test'
import {mkdtemp,mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {checkEvidence,digest} from '../scripts/evidence'
import {coverPath} from '../scripts/library'

test('screened replacements need both search evidence and retired source attribution',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'quizdash-review-'))
  await mkdir(join(dir,'sources'))
  const save=(name:string,data:unknown)=>writeFile(join(dir,'sources',name+'.json'),JSON.stringify(data))
  const entry=['Replacement?','One','Two','Three','Four']
  const quiz={extends:'demo',questions:[entry]}
  const ref={reviewId:'0-2',source:0,line:2,prompt:entry[0],edited:true,superseded:true}
  const sources={sources:['https://example.org/import'],topics:{demo:{warmups:[],questions:[ref]}}}
  const record={topic:'demo',status:'screened',reason:'Check context',reference:'https://example.org/reference',
    previous:{status:'hold',reason:'Ambiguous'},original:['Old prompt','A','B','C','D'],action:'replacement',
    terms:['One'],sourceDigest:digest('source text'),fingerprint:digest(JSON.stringify(entry))}
  await save('attribution',sources)
  await save('verification',{'0-2':record})
  await checkEvidence(dir,[quiz])
  await save('verification',{'0-2':{...record,terms:[]}})
  await expect(checkEvidence(dir,[quiz])).rejects.toThrow('Missing reference terms')
  await save('verification',{'0-2':{...record,sourceDigest:''}})
  await expect(checkEvidence(dir,[quiz])).rejects.toThrow('Missing source digest')
  await save('verification',{'0-2':record})
  ref.superseded=false
  await save('attribution',sources)
  await expect(checkEvidence(dir,[quiz])).rejects.toThrow('Mismatched replacement attribution')
})

test('changes to answers or private covers invalidate a previous review',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'quizdash-evidence-'))
  await mkdir(join(dir,'art'))
  await mkdir(join(dir,'sources'))
  const save=(name:string,data:unknown)=>writeFile(join(dir,'sources',name+'.json'),JSON.stringify(data))
  const entry=['Sample?','One','Two','Three','Four']
  const quiz={id:'demo',cover:'art/demo.webp',questions:[entry]}
  const path=join(dir,quiz.cover)
  await writeFile(path,'sample image')
  await save('covers',{demo:{author:'Team',title:'Demo',changes:'Resized',license:'Original project art',coverSHA256:digest('sample image')}})
  await save('attribution',{sources:['https://example.org'],topics:{demo:{warmups:[],questions:[{reviewId:'0-1',source:0,line:1,prompt:entry[0]}]}}})
  await save('verification',{'0-1':{topic:'demo',reason:'Needs review',status:'hold',fingerprint:digest(JSON.stringify(entry))}})
  expect(await coverPath(quiz.cover,dir)).toBe(path)
  expect(await coverPath(quiz.cover)).not.toBe(path)
  await expect(coverPath('art/../demo.webp',dir)).rejects.toThrow('Expected a local art file')
  await checkEvidence(dir,[quiz])
  entry[1]='Changed'
  await expect(checkEvidence(dir,[quiz])).rejects.toThrow('Recheck edited question')
  entry[1]='One'
  await writeFile(path,'replacement')
  await expect(checkEvidence(dir,[quiz])).rejects.toThrow('Recheck cover credit')
})
