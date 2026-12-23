// Offline editorial review. Keep the answer key outside public/.
import {coverReview} from './cover-review'
import {actions,evidence,labels} from './evidence'
import {coverPath,library,readPacks} from './library'
import {esc} from '../public/lobby.js'
import {join,relative,resolve} from 'node:path'
import {writeFile} from 'node:fs/promises'

const root=resolve(import.meta.dir,'..')
const draft=process.argv[2]
const out=draft?resolve(draft):join(root,'content')
if(draft&&!out.startsWith(join(root,'content/drafts')+'/')) throw Error('Use a dated content/drafts folder')
const packs=await library(draft)
const batch=draft?await readPacks(out):packs
const {attribution,verification,covers}=draft?await evidence(out):{attribution:null,verification:null,covers:null}
if(covers)await coverReview(out,batch.filter(p=>!p.extends))
const entries=Object.values<any>(verification??{})
const counts=Object.entries(labels).map(([key,title])=>[key,title+' · '+entries.filter(r=>r.status===key).length]).filter(([key])=>entries.some(r=>r.status===key))
const changes=[
  ['formerHold','Former holds',entries.filter(r=>r.previous?.status==='hold').length],
  ['replacement','Replacements',entries.filter(r=>r.action==='replacement').length],
  ['repair','Repairs',entries.filter(r=>r.action==='repair').length],
  ['edited','All edits',entries.filter(r=>r.original).length]
].filter(([, ,n])=>n)
const formatEntry=(row:any)=>esc((Array.isArray(row)?row:[row.prompt,String(row.answer)]).join(' · '))
const image=(file:string,alt='',local=false)=>`<img loading="lazy" src="${esc(local?file:relative(out,join(root,'public',file)))}" alt="${esc(alt)}">`
const link=(url:string,label:string)=>{
  if(new URL(url).protocol!=='https:')throw Error('Expected HTTPS source')
  return `<a href="${esc(url)}" target="_blank" rel="noreferrer">${esc(label)}</a>`
}
const categories=new Set<string>()
const items=await Promise.all(batch.map(async data=>{
  const pack=packs.find(p=>p.id===(data.extends??data.id))!
  categories.add(pack.category)
  const refs=attribution?.topics[pack.id]
  const art=covers?.[pack.id]
  const local=!!(draft&&!data.extends&&pack.cover&&await coverPath(pack.cover,out)===join(out,pack.cover))
  const attributionLine=art?`<p class="credits">${art.licenseURL?link(art.source,art.title):esc(art.title)} · ${esc(art.author)} · ${art.licenseURL?link(art.licenseURL,art.license):esc(art.license)}
      <small>${esc(art.changes)}</small></p>`:`<p>${esc(pack.credit??data.coverConcept)}</p>`
  const reference=(prompt:string,warmup=false)=>{
    const ref=refs?.[warmup?'warmups':'questions'].find((r:any)=>r.prompt===prompt)
    if(!ref)return {attrs:'',html:refs?'<strong>Source needs review</strong>':''}
    const label=(ref.source?'OpenTriviaQA':'Open Trivia DB')+' · '+ref.reviewId+(ref.edited?' · Edited':'')
    const source=link(attribution.sources[ref.source]+'#L'+ref.line,(ref.superseded?'Retired question · ':'')+label)
    const audit=verification?.[ref.reviewId]
    if(!audit)return {attrs:'',html:source}
    const status=labels[audit.status as keyof typeof labels]
    const action=actions[audit.action as keyof typeof actions]
    const held=audit.previous?.status==='hold'
    const revision=audit.intermediate??audit.original
    const history=revision||held?`<details class="before"><summary>${held?'Why it was on hold':'Previous wording'}</summary>
      ${held?`<small>${esc(audit.previous.reason)}</small>`:''}
      ${revision?`<small>${formatEntry(revision)}</small>`:''}
      ${audit.intermediate?`<small>Earlier draft · ${formatEntry(audit.original)}</small>`:''}
      ${audit.previous?.reference?link(audit.previous.reference,'Previous reference · '+audit.previous.title):''}
      ${source}</details>`:''
    return {attrs:`data-status="${audit.status}" data-edited="${!!audit.original}" data-action="${esc(audit.action??'')}" data-held="${held}"`,html:`
      <small class="reason"><strong>${status}${action?' · '+action:''}${held?' · Former hold':''}</strong> · ${esc(audit.reason)}</small>
      ${audit.reference?link(audit.reference,'Reference · '+audit.title):''}
      ${audit.terms?`<small>Search terms · ${audit.terms.map(esc).join(' · ')}</small>`:''}
      ${history||source}`}
  }
  return `<details id="${pack.id}" data-category="${esc(pack.category)}">
    <summary>${pack.cover?image(pack.cover,'',local):''}<span>${esc(pack.title)}<small>${esc(pack.category)} · ${data.questions.length} ${data.extends?'additions':'questions'}${pack.spoilers?' · Spoilers':''}</small></span></summary>
    <section><p>${esc(pack.intro)}</p>${attributionLine}
    ${refs?'':(data.sources??[]).map((s:string)=>link(s,s)).join('')||'<small>Original collection. Source links pending.</small>'}
    ${data.extends?'':pack.examples.map(([q,a])=>{
      const r=reference(q,true)
      return `<div class="sample" ${r.attrs}>Warm-up · ${esc(q)} <b>${esc(a)}</b>${r.html}</div>`
    }).join('')}
    <ol>${data.questions.map((q:any,i:number)=>{
      const [prompt,right,...others]=Array.isArray(q)?q:q.kind==='order'?[q.prompt,q.items.join(' → ')]:q.kind==='truefalse'?[q.prompt,String(q.answer)]:q.kind==='estimate'?[q.prompt,q.answer+' '+(q.unit??''),'Tolerance '+(q.tolerance??0)]:[q.prompt,...q.options]
      const r=reference(prompt)
      return `<li ${r.attrs} value="${i+1}">${esc(prompt)}${q.image?image(q.image,q.alt)+'<small>'+esc(q.alt)+'</small>':''}
        <b>${esc(right)}</b><small>${others.map(esc).join(' · ')}</small>${r.html}</li>`
    }).join('')}</ol></section></details>`
}))
const count=batch.reduce((n,p)=>n+p.questions.length,0)
const extensions=batch.filter(p=>p.extends).length
await writeFile(join(out,'review.html'),`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Quizdash content review</title>
<style>
:root{color-scheme:dark}body{font:16px/1.45 system-ui;margin:42px auto;padding:0 18px;max-width:760px;background:#100f17;color:white}
h1{letter-spacing:-.05em;margin:0}p,small{color:#bdbaca}details{background:#201e2b;border-radius:16px;margin-bottom:10px}
summary{cursor:pointer;display:flex;gap:16px;align-items:center;font-size:19px;font-weight:650;padding:12px 16px}
summary:after{content:'+';margin-left:auto}details[open]>summary:after{content:'−'}
section{padding:0 18px 14px}img{object-fit:cover;width:72px;height:68px;border-radius:12px}
li img{display:block;margin-top:10px;width:120px;height:auto;border-radius:4px}
li{padding:13px 0;border-top:1px solid #ffffff18}small,b,a{display:block;font-size:14px;font-weight:450}
b{color:#8fe9c1;font-weight:600;margin-top:6px}a{overflow-wrap:anywhere;color:#ffcb85;padding-block:4px}
header{display:flex;flex-wrap:wrap;gap:8px;position:sticky;top:0;background:#100f17f5;padding:12px 0}
input,select{font:inherit;border-radius:12px;border:1px solid #ffffff32;background:#252231;min-width:0;padding:10px}
input{flex:1 1 180px}output{width:100%;color:#bdbaca;font-size:14px}footer{margin:28px 0;font-size:14px;color:#bdbaca}
details{scroll-margin-top:160px}li,.sample{padding:16px 0;border-top:1px solid #ffffff21;overflow-wrap:anywhere}
.credits a{display:inline}.before{padding:10px;background:#ffffff09;border-radius:10px;margin-top:10px}
.reason{margin:8px 0 2px}.reason strong{color:#8fe9c1}
[data-status=hold] b,[data-status=hold] strong{color:#ffc571}
[data-status=screened] b,[data-status=screened] strong,[data-status=matched] b,[data-status=matched] strong{color:#b4cfff}
summary img{flex:none}summary span{overflow-wrap:anywhere;min-width:0}summary small{margin-top:3px}
@media(max-width:600px){header input{flex-basis:100%}select{flex:1;font-size:14px;padding:10px 5px}ol{padding-left:26px}details{scroll-margin-top:175px}}
.before summary{padding:0;font-size:14px;color:#dcd9ec}.before small{margin-top:8px}
header{z-index:1}select{max-width:100%}
</style><body><h1>Quizdash review</h1>
<p>${draft?batch.length-extensions+' new quizzes · '+extensions+' expanded':batch.length+' quizzes'} · ${count} timed questions · Private answer key</p>
${covers?'<a href="covers.html">Browse cover previews</a>':''}
${verification?`<p>${counts.map(([,label])=>label).join(' &nbsp; / &nbsp; ')} including warm-ups</p>
<p>Green marks a direct check. Blue means the source text was screened and the full claim still needs confirmation. All quizzes await approval.</p>`:`<p>Open a quiz to review the suggested answers in green. ${attribution?'Community answers need fact-checking. Each source link includes a review ID.':''}</p>`}
<header><input type="search" aria-label="Search quizzes, questions and answers" placeholder="Search questions or answers">
<select aria-label="Filter by category"><option value="">All categories</option>${[...categories].sort().map(c=>'<option>'+esc(c)+'</option>').join('')}</select>
${verification?`<select id="status" aria-label="Filter by review status"><option value="">All checks</option>${counts.map(([value,label])=>`<option value="${value}">${label}</option>`).join('')}${changes.map(([key,label,n])=>`<option value="${key}">${label} · ${n}</option>`).join('')}</select>`:''}
<output aria-live="polite"></output></header>
<main>${items.join('')}</main>
${attribution?`<footer>${esc(attribution.attribution)}${link(attribution.license,'CC BY-SA 4.0')}<a href="SOURCES.md">Source notes and review checklist</a></footer>`:''}
<script>
const input=document.querySelector('input'),category=document.querySelector('select')
const checks=document.querySelector('#status')
const normalize=text=>text.normalize('NFD').replace(/\\p{M}/gu,'').toLowerCase()
const quizzes=Array.from(document.querySelectorAll('main>details'),box=>({
  box,title:normalize(box.querySelector('summary').textContent),
  rows:Array.from(box.querySelectorAll('li,.sample'),row=>({row,text:normalize(row.textContent)}))
}))
function filter(){
  const query=normalize(input.value.trim())
  const status=checks?.value
  let visible=0,questions=0,warmups=0
  for(const {box,title,rows} of quizzes){
    const group=!category.value||category.value===box.dataset.category
    const whole=title.includes(query)
    let any=false
    for(const {row,text} of rows){
      const included=!status||row.dataset.status===status||row.dataset.action===status||
        (status==='formerHold'&&row.dataset.held==='true')||(status==='edited'&&row.dataset.edited==='true')
      row.hidden=!included||!(whole||text.includes(query))
      if(group&&!row.hidden){
        any=true
        if(row.tagName==='LI')questions++
        else warmups++
      }
    }
    box.hidden=!any
    box.open=any&&(!!status||query.length>=3&&!whole)
    if(any)visible++
  }
  document.querySelector('output').textContent=visible+(visible===1?' quiz':' quizzes')+' · '+questions+(questions===1?' timed question':' timed questions')+' · '+warmups+(warmups===1?' warm-up':' warm-ups')
  window.scrollTo(0,0)
}
input.addEventListener('input',filter)
category.addEventListener('change',filter)
checks?.addEventListener('change',filter)
function reveal(){
  const target=document.getElementById(location.hash.slice(1))
  if(target?.tagName==='DETAILS'){
    target.open=true
    target.scrollIntoView()
  }
}
filter()
reveal()
window.addEventListener('hashchange',reveal)
</script></body></html>`)
console.log('Review written to',join(out,'review.html'))
