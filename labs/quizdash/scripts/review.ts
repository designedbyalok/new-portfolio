// Offline editorial review. Keep the answer key outside public/.
import {library,readPacks} from './library'
import {esc} from '../public/lobby.js'
import {join,relative,resolve} from 'node:path'
import {writeFile} from 'node:fs/promises'

const root=resolve(import.meta.dir,'..')
const draft=process.argv[2]
const out=draft?resolve(draft):join(root,'content')
if(draft&&!out.startsWith(join(root,'content/drafts')+'/')) throw Error('Use a dated content/drafts folder')
const packs=await library(draft)
const batch=draft?await readPacks(out):packs
const image=(file:string,alt='')=>`<img loading="lazy" src="${esc(relative(out,join(root,'public',file)))}" alt="${esc(alt)}">`
const items=batch.map(data=>{
  const pack=packs.find(p=>p.id===(data.extends??data.id))!
  return `<details>
    <summary>${pack.cover?image(pack.cover):''}<span>${esc(pack.title)}<small>${esc(pack.category)} · ${data.questions.length} ${data.extends?'additions':'questions'}${pack.spoilers?' · Spoilers':''}</small></span></summary>
    <section><p>${esc(pack.intro)}</p><p>${esc(pack.credit??data.coverConcept)}</p>
    ${(data.sources??[]).map((s:string)=>`<a href="${esc(s)}" rel="noreferrer">${esc(s)}</a>`).join('')||'<small>Original collection. Source links pending.</small>'}
    ${data.extends?'':pack.examples.map(([q,a])=>`<p>Warm-up · ${esc(q)} <b>${esc(a)}</b></p>`).join('')}
    <ol>${data.questions.map((q:any)=>{
      const [prompt,right,...others]=Array.isArray(q)?q:q.kind==='order'?[q.prompt,q.items.join(' → ')]:q.kind==='truefalse'?[q.prompt,String(q.answer)]:q.kind==='estimate'?[q.prompt,q.answer+' '+(q.unit??''),'Tolerance '+(q.tolerance??0)]:[q.prompt,...q.options]
      return `<li>${esc(prompt)}${q.image?image(q.image,q.alt)+'<small>'+esc(q.alt)+'</small>':''}
        <b>${esc(right)}</b><small>${others.map(esc).join(' · ')}</small></li>`
    }).join('')}</ol></section></details>`
})
const count=batch.reduce((n,p)=>n+p.questions.length,0)
await writeFile(join(out,'review.html'),`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Quizdash content review</title>
<style>
body{font:16px/1.45 system-ui;margin:42px auto;padding:0 18px;max-width:760px;background:#100f17;color:white}
h1{letter-spacing:-.05em;margin:0}p,small{color:#bdbaca}details{background:#201e2b;border-radius:16px;margin-bottom:10px}
summary{cursor:pointer;display:flex;gap:16px;align-items:center;font-size:19px;font-weight:650;padding:12px 16px}
summary:after{content:'+';margin-left:auto}details[open] summary:after{content:'−'}
section{padding:0 18px 14px}img{object-fit:cover;width:72px;height:68px;border-radius:12px}
li img{display:block;margin-top:10px;width:120px;height:auto;border-radius:4px}
li{padding:13px 0;border-top:1px solid #ffffff18}small,b,a{display:block;font-size:14px;font-weight:450}
b{color:#8fe9c1;font-weight:600;margin-top:6px}a{overflow-wrap:anywhere;color:#ccbfff;padding-block:4px}
</style><body><h1>Quizdash review</h1>
<p>${batch.length} quizzes · ${count} questions · Private answer key</p>
<p>Expand a quiz to check its artwork, sources and answer choices. Correct answers are in green.</p>
${items.join('')}</body></html>`)
console.log('Review written to',join(out,'review.html'))
