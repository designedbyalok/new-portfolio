import {join,relative} from 'node:path'
import {writeFile} from 'node:fs/promises'
import {esc,groups} from '../public/lobby.js'
import type {Pack} from './library'

export async function coverReview(out:string,topics:Pack[]){
  const assets=relative(out,join(import.meta.dir,'../public'))
  const known=new Set(groups.flatMap(g=>g.categories))
  const extra=[...new Set(topics.map(p=>p.category).filter(c=>!known.has(c)))].map(title=>({title,categories:[title],broad:[] as string[]}))
  const shelves=[...groups,...extra].map(g=>{
    const list=topics.filter(p=>g.categories.includes(p.category))
    const wide=g.broad.map(id=>list.find(p=>p.id===id)).filter((p): p is Pack => !!p)
    const rest=list.filter(p=>!g.broad.includes(p.id)).sort((a,b)=>Number(!!b.landscape)-Number(!!a.landscape))
    const ordered=[...wide,...rest]
    if(!ordered.length)return ''
    return `<section><h2>${esc(g.title)}</h2><div class="gallery covers">${ordered.map(p=>`
      <div class="slot${p.landscape?' wide':''}">
      <a class="tile${p.landscape?' poster':''}" href="review.html#${p.id}" style="--tone:${p.color}">
        <img class="art" src="${esc(p.cover)}" alt="">
        <span class="tiletext"><strong>${esc(p.title)}</strong><span class="lv">Level 1 · ${esc(p.category)}</span><span class="bar"></span></span>
      </a></div>`).join('')}</div></section>`
  }).join('')
  await writeFile(join(out,'covers.html'),`<!doctype html><html lang="en" data-scheme="light">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Quizdash · Cover review</title>
<link rel="stylesheet" href="${assets}/styles.css"><link rel="stylesheet" href="${assets}/sunshine.css">
<style>
@font-face{font-family:Geist;src:url(${assets}/geist.woff2) format("woff2");font-weight:100 900;font-display:swap}
body{padding:32px clamp(16px,4vw,48px) 56px;max-width:1200px;margin:auto}
.top{display:flex;align-items:center;justify-content:space-between;gap:12px}
.branding{display:flex;align-items:center;gap:9px;font-size:24px;letter-spacing:-.06em;font-weight:760}
.branding img{width:38px}button{padding:11px 16px;background:var(--panel);border:1px solid var(--border);border-radius:99px}
.intro{margin-top:10px;color:var(--muted)}.intro a{color:var(--lav)}
.gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(158px,45%),1fr));gap:12px}
.wide{grid-column:span 2}section{margin-top:30px}section h2{font-size:22px;letter-spacing:-.045em;margin-bottom:12px}
.gallery .slot a{display:flex;text-decoration:none;border-radius:21px;text-align:left}
.top button{color:var(--fg)}
@media(min-width:1000px){.gallery{grid-template-columns:repeat(6,minmax(0,1fr))}}
@media(min-width:700px) and (max-width:999px){.gallery{grid-template-columns:repeat(4,minmax(0,1fr))}}
.gallery .tile:not(.poster){flex-direction:column;align-items:flex-start;gap:10px;min-height:178px;padding:14px;color:var(--fg)}
.gallery .tile:not(.poster) .art{width:72px;height:72px;object-fit:contain}
.gallery .tiletext{flex:0 0 auto;margin-top:auto}
.gallery .tiletext strong{line-height:1.12;overflow-wrap:anywhere}
.gallery .lv{font-size:13px}.gallery .bar{width:100%}
.gallery .poster{min-height:178px}.gallery .poster .art{border-radius:0}
@media(max-width:360px){.gallery{gap:8px}.gallery .tile:not(.poster){padding:10px}.gallery .lv{font-size:12px}}
</style><body><div class="top"><div class="branding"><img src="${assets}/art/sunny.webp" alt="">Quizdash</div>
<button type="button">Dark mode</button></div>
<p class="intro">${topics.length} new covers · Choose a topic to review its questions and credits. <a href="review.html">All questions</a></p>
${shelves}
<script>
const button=document.querySelector('button'),root=document.documentElement
button.onclick=()=>{
  const dark=root.dataset.scheme==='light'
  root.dataset.scheme=dark?'dark':'light'
  button.textContent=dark?'Light mode':'Dark mode'
}
</script></body></html>`)
}
