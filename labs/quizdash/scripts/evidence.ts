import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
import {join} from 'node:path'

export const labels={checked:'Direct check',screened:'Source screened',matched:'Reference match',hold:'On hold'}
export const actions={replacement:'Replacement',repair:'Revised',verified:'Kept'}
export const digest=(data:string|Uint8Array)=>createHash('sha256').update(data).digest('hex')

export async function evidence(folder:string){
  async function read(name:string){
    const f=Bun.file(join(folder,'sources',name+'.json'))
    return await f.exists()?await f.json():null
  }
  return {verification:await read('verification'),covers:await read('covers'),attribution:await read('attribution')}
}

// Each manifest is optional for early drafts. Once present it must account for the entire batch.
export async function checkEvidence(folder:string,files:any[]){
  const {verification,covers,attribution}=await evidence(folder)
  const seen=new Set<string>()
  const credited=new Set<string>()
  for(const pack of files){
    const id=pack.extends??pack.id
    if(covers&&!pack.extends){
      const credit=covers[id]
      assert(credit?.author && credit.title && credit.license && credit.changes,'Missing art credit for '+id)
      if(credit.license!=='Original project art'){
        assert(new URL(credit.source).protocol==='https:' && new URL(credit.licenseURL).protocol==='https:','Missing art links for '+id)
      }
      assert(/^art\/[a-z0-9-]+\.(webp|jpg|png)$/.test(pack.cover),'Invalid draft cover')
      const bytes=await Bun.file(join(folder,pack.cover)).bytes()
      assert.equal(digest(bytes),credit.coverSHA256,'Recheck cover credit for '+id)
      credited.add(id)
    }
    if(!verification)continue
    const topic=attribution?.topics[id]
    assert(topic,'Missing import record for '+id)
    for(const [field,key] of [['examples','warmups'],['questions','questions']]){
      const entries=pack[field]??[]
      assert.equal(entries.length,topic[key].length,'Source count changed for '+id)
      const refs=new Map<string,any>(topic[key].map((ref:any)=>[ref.prompt,ref]))
      for(const entry of entries){
        const prompt=Array.isArray(entry)?entry[0]:entry.prompt
        const ref=refs.get(prompt)
        const rid=ref?.reviewId
        const record=verification[rid]
        assert(rid&&!seen.has(rid)&&record?.topic===id,'Check review ID for '+prompt)
        assert(Object.hasOwn(labels,record.status)&&record.reason,'Missing review status for '+rid)
        if(record.previous){
          assert(Object.hasOwn(actions,record.action)&&Object.hasOwn(labels,record.previous.status),'Missing review history for '+rid)
          assert(!!ref.superseded===(record.action==='replacement'),'Mismatched replacement attribution for '+rid)
          if(record.action!=='verified')assert(record.original&&ref.edited,'Missing original for '+rid)
        }
        if(record.status==='screened'){
          assert(record.reference&&record.terms?.length&&record.terms.every((s:unknown)=>typeof s==='string'&&s.trim()),'Missing reference terms for '+rid)
          assert(/^[0-9a-f]{64}$/.test(record.sourceDigest),'Missing source digest for '+rid)
        }
        assert(new URL(attribution.sources[ref.source]).protocol==='https:' && ref.line>0,'Missing import source for '+rid)
        if(record.reference)assert(new URL(record.reference).protocol==='https:','Invalid reference for '+rid)
        assert.equal(record.fingerprint,digest(JSON.stringify(entry)),'Recheck edited question '+rid)
        seen.add(rid)
      }
    }
  }
  if(covers)assert.equal(credited.size,Object.keys(covers).length,'Orphaned cover credit')
  if(verification)assert.equal(seen.size,Object.keys(verification).length,'Orphaned question check')
}
