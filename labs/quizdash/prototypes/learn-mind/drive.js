// Plays lessons in the real app, for testing. Open localhost:3244/?path=mind, load this script and call drive(ids, answerWrongly).
window.drive=async(ids,wrong,stop)=>{ // `stop` ends at the first screen whose title has these words, to look at it
  const real=window.__st??=window.setTimeout.bind(window),wait=t=>new Promise(r=>real(r,t)),out={lessons:0,screens:0,problems:[]}
  if(!window.__fast){window.__fast=1;window.setTimeout=(f,t,...a)=>real(f,(t||0)/25,...a);const an=Element.prototype.animate;Element.prototype.animate=function(k,o){return an.call(this,k,this.closest('#mind')&&o?.duration?{...o,duration:o.duration/25,delay:(o.delay??0)/25}:o)};window.confirm=()=>true}
  window.__out=out
  for(const id of ids){
    const at=()=>document.querySelector(`[data-do="${id}"]`)
    for(let k=0;k<80&&!at();k++)await wait(50)
    if(!at()){out.problems.push([id,'no way in']);break}
    at().click();await wait(80);let n=0,seen=''
    for(;n<260;n++){
      const d=document,q=s=>d.querySelector('#mind '+s)??d.querySelector('.lesson '+s),qa=s=>{const a=[...d.querySelectorAll('#mind '+s)];return a.length?a:[...d.querySelectorAll('.lesson '+s)]},open=s=>qa(s).filter(x=>!x.disabled)
      const h=d.querySelector('main h1'),title=h?.textContent??''
      if(title!==seen){seen=title;out.screens++
        if(d.documentElement.scrollWidth>innerWidth)out.problems.push([id,'sideways: '+title])
        if(/undefined|NaN|\[object/.test(d.querySelector('main')?.textContent))out.problems.push([id,'text: '+title])}
      for(const i of d.querySelectorAll('main img'))if(i.complete&&!i.naturalWidth)out.problems.push([id,'picture: '+i.getAttribute('src')])
      if(stop&&title.includes(stop)){out.done=true;return out}
      if(d.querySelector('.lessonEnd'))break
      if(d.querySelector('[data-do=retryLesson]')){out.problems.push([id,'did not load']);break}
      const on=d.querySelector('main [data-do=onward]');if(on){on.click();await wait(30);continue}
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
    if(n>=260){out.problems.push([id,'stuck at: '+seen]);break}
    out.lessons++
    if(document.querySelector('link[href*="tricks.css"]')&&n>0){await wait(50);if(document.querySelector('link[href*="tricks.css"]'))out.problems.push([id,'styles left behind'])}
    document.querySelector('.topbar button').click();await wait(150)
  }
  out.done=true;return out
}
// Opens one lesson and stops at a screen, ready to be looked at.
window.__see=async(id,stop,wrong,then)=>{localStorage.removeItem('quizdash.tricks');const o=await drive([id],wrong,stop);if(then)await then();await new Promise(r=>__st(r,1700));return JSON.stringify(o)+scrollY+'/'+document.documentElement.scrollHeight}
