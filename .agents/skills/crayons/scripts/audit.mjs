// usage: bun audit.mjs <absolute app folder>. After porting: finds motions that lost their styles or keyframes, still pictures and clashing clip ids.
import {readFileSync} from 'node:fs'
const root=process.argv[2]
const {topicCrayons}=await import(root+'/web/crayon-topics.js'),{crayons}=await import(root+'/web/crayon.js')
const css=readFileSync(root+'/public/crayon-motion.css','utf8')
const frames=new Set([...css.matchAll(/@keyframes ([\w-]+)/g)].map(m=>m[1]))
const used=new Set([...css.matchAll(/animation(?:-name)?:\s*([\w-]+)/g)].map(m=>m[1]).filter(n=>n!='none'))
const styled=new Set([...css.replace(/@keyframes[^\n]*/g,'').matchAll(/\.(k-[\w-]+)/g)].map(m=>m[1]))
console.log('animations with no keyframes:',[...used].filter(n=>!frames.has(n)).join(' ')||'none')
const missing={},still=[]
for(const [id,svg] of [...Object.entries(topicCrayons),...Object.entries(crayons)]){
  const cls=[...svg.matchAll(/class="([^"]+)"/g)].flatMap(m=>m[1].split(/\s+/)).filter(c=>c&&c!='crayon')
  const bad=[...new Set(cls.filter(c=>!styled.has(c)))]; if(bad.length) missing[id]=bad
  const moving=cls.filter(c=>c!='k-boil'&&c!='k-vb'&&new RegExp('live [^{]*\\.'+c+'(?![\\w-])[^{]*\\{[^}]*animation').test(css)); if(!moving.length) still.push(id)
  if(/undefined|NaN/.test(svg)) console.log('undefined/NaN in',id)
}
console.log('classes with no style:',JSON.stringify(missing)); console.log('pictures with no motion:',still.join(' ')||'none')
const ids={}; for(const [id,svg] of Object.entries(topicCrayons)) for(const m of svg.matchAll(/ id="([^"]+)"/g)) if(!/^cr\d$/.test(m[1])) (ids[m[1]]??=new Set).add(id)
console.log('shared clip ids:',Object.entries(ids).filter(([,s])=>s.size>1).map(([k,s])=>k+':'+[...s]).join(' ')||'none')
