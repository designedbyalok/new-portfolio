// Stands in for the iPhone app, to test the page it plays tricks in: open localhost:3246/phone, then call run(units, answerWrongly).
let said=[],asked=null,ended=null
globalThis.webkit={messageHandlers:{trick:{postMessage(text){ const m=JSON.parse(text); said.push(m); if(m.screen)asked=m.ask??null; if(m.used)ended=m.used; if(m.failed)ended={failed:m.failed} }}}}
window.run=async(units,wrong,stop)=>{
  const real=window.__st??=window.setTimeout.bind(window),wait=t=>new Promise(r=>real(r,t)),out=window.__out={lessons:0,screens:0,questions:0,problems:[]}
  if(!window.__fast){window.__fast=1;window.setTimeout=(f,t,...a)=>real(f,(t||0)/25,...a);const an=Element.prototype.animate;Element.prototype.animate=function(k,o){return an.call(this,k,o?.duration?{...o,duration:o.duration/25,delay:(o.delay??0)/25}:o)}}
  const colours='--bg1:#1fc8b4;--ink:#00312c;--sa:#c4fff3;--sb:#ff6b57;--sc:#00514a;background:#1fc8b4!important'
  for(const unit of units){
    const file=await (await fetch(`/phone/${unit}.json`)).json(),art=new Set(file.art)
    for(const step of file.steps){
      const id=step.id; localStorage.removeItem('quizdash.tricks'); asked=ended=null; said=[]
      trick.play(step,colours)
      let n=0,seen=''
      for(;n<260&&!ended;n++){
        if(asked){ const own=[...step.play,...step.reserve].some(e=>e.id===asked.id); if(!own)out.problems.push([id,'question not found: '+asked.id]); out.questions++; asked=null; (wrong?trick.wrong:trick.right)(); trick.next(); continue }
        const d=document,q=s=>d.querySelector('#mind '+s),qa=s=>[...d.querySelectorAll('#mind '+s)],open=s=>qa(s).filter(x=>!x.disabled)
        const title=q('h1')?.textContent??''
        if(title!==seen){ seen=title;out.screens++
          if(d.documentElement.scrollWidth>innerWidth)out.problems.push([id,'sideways: '+title])
          if(/undefined|NaN|\[object/.test(d.getElementById('mind').textContent))out.problems.push([id,'text: '+title])
          const b=q('.dock .go')?.getBoundingClientRect()
          if(b)for(const el of qa('h1,.lede,p,.why')){ const r=el.getBoundingClientRect(); if(!el.closest('.dock')&&el.checkVisibility()&&!el.closest('details:not([open])')&&r.height&&r.bottom>b.top+2&&r.top<b.bottom)out.problems.push([id,'behind the button: '+title+' | '+el.textContent.slice(0,40)]) } }
        for(const i of qa('img')){ const src=i.getAttribute('src'); if(i.complete&&!i.naturalWidth)out.problems.push([id,'picture: '+src]); if(src&&!art.has(src.slice(1))&&!file.steps.some(s=>s.play.concat(s.reserve).some(e=>'/'+e.image===src)))out.problems.push([id,'not kept with the unit: '+src]) }
        if(stop&&title.includes(stop)){out.done=true;return out}
      const g=q('.go')
      if(q('.spot')&&!wrong&&!/^No trains|^Nothing/.test(q('.tally').textContent))q('.spot [data-hit]').click()
      else if(q('.spot')&&!wrong)q('.spot [data-k=jars]').click()
      else if(g&&!g.disabled)g.click()
      else if(q('.tea6'))q(`.tea6 [data-k="${q('.tea6').dataset.want}"]`)?.click()
      else if(q('.sort6'))q(`.both [data-k="${q('.sort6').dataset.want}"]`)?.click()
      else if(q('.tins6'))q(wrong?'.far6':'.near6').click()
      else if(open('.spot6').length)open('.spot6')[wrong?4:0].click()
      else if(q('.hunt')){const b=q('.hunt [data-n=feather]');b&&!b.disabled&&b.click()}
      else if(open('.piles .pile').length)open('.piles .pile')[0].click()
      else if(q('.tapyard'))(wrong&&n%5===0?q('.tapyard button:not(:disabled)'):q(`.tapyard [data-k="${q('.tapyard').dataset.next}"]`))?.click()
      else if(open('.belt [data-hit]').length){if(wrong)open('.belt button')[0].click();open('.belt [data-hit]')[0]?.click()}
      else if(q('.ask2'))open('.lid')[wrong?0:1].click()
      else if(open('.orderList .answer:not(.picked)').length)open('.orderList .answer:not(.picked)')[0].click()
      else if(q('.estimate output.unset')){const r=q('.estimate input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(r,wrong?r.min:r.max);r.dispatchEvent(new Event('input',{bubbles:true}))}
      else if(open('.questionStage .pill.primary').length)open('.questionStage .pill.primary')[0].click()
      else if(open('.answer').length)open('.answer')[wrong?1:0].click()
      else if(q('.quotes'))open('.option').forEach(x=>x.click())
      else if(d.querySelector('#mind.stall'))open('.option').slice(0,2).forEach(x=>x.click())
      else if(open('.tickets .tix').length)open('.tickets .tix')[wrong?0:1].click()
      else if(open('.group:not(.set) .option').length)open('.group:not(.set) .option')[wrong?1:0].click()
      else if(open('.clueSpot').length)open('.clueSpot').slice(wrong?5:0,wrong?6:3).forEach(x=>x.click())
      else if(open('.strings4 button').length)open('.strings4 button').forEach(x=>x.click())
      else if(q('.trios')&&!q('.shown'))open('.trios .option')[0].click()
      else if(open('.reviews .option').length)open('.reviews .option')[wrong?0:1].click()
      else if(open('.item').length)open('.item')[wrong?1:0].click()
      else if(open('.option').length)open('.option')[wrong?1:0].click()
        await wait(q('.pad')?200:30)
      }
      if(!ended){out.problems.push([id,'stuck at: '+seen]);continue}
      if(ended.failed)out.problems.push([id,ended.failed])
      const marks=said.filter(m=>m.screen).at(-1).marks; if(marks.at(-1)!=='on')out.problems.push([id,'progress did not reach the end'])
      out.lessons++
    }
  }
  out.done=true;return out
}
