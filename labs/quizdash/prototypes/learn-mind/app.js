// The course page, the unit pages and the way into a lesson. #mind1 opens a unit, #mind1.2 a lesson, #mind1.2/4 its fourth screen.
const lessons=COURSE.units.flatMap(u=>u.steps),unitOf=id=>COURSE.units.find(u=>u.id===id.split('.')[0]),nextOf=id=>lessons[lessons.findIndex(l=>l.id===id)+1]
const PLACES={mind1:'room',mind2:'platform',mind3:'market',mind4:'detective',mind5:'stand',mind6:'kitchen'}
const place=u=>`<div class="crop">${u.id==='mind1'?room():`<img src="art/${PLACES[u.id]}.webp" class="full" alt="">`}</div>`
/** Units without their own openings yet: the scene, two guesses, the idea, then using it. */
const plain=l=>{const u=unitOf(l.id);return [
  opening(l.title,l.scene),
  ...l.play.slice(0,2).map(q=>question(q,{scored:false})),
  page(head(esc(l.idea),esc(l.explain.text))+`<div class="view">${place(u)}</div>`+(L=l,how()),'Use the idea','wide'),
  ...l.play.slice(2).map(q=>question(q)),
  keep(),
]}
/** For someone who knows the basics: straight to the questions, as in the app's other courses. */
const quick=l=>[opening(l.title,l.scene),...l.play.map(q=>question(q)),keep()]
function route(){
  const [id,n]=location.hash.slice(1).split('/'),l=lessons.find(x=>x.id===id),u=COURSE.units.find(x=>x.id===id),test=COURSE.units.find(x=>'check-'+x.id===id)
  AppUI.stop();L=null
  if(!l){
    AppUI.clear(main);arena.hidden=true;course.hidden=false;document.title=COURSE.title
    if(test)AppUI.check(course,test.id);else{scrollTo(0,0);AppUI.path(course,u?.id)}
    return
  }
  document.title=l.title;L=l;marks={}
  const basics=AppUI.way()!=='new',was=basics?null:saved.at[id];S=was?.S??{used:{}};S.used??={}
  screens=basics?quick(l):(UNIT1[id]??UNIT2[id]??(()=>plain(l)))()
  screens.forEach((s,i)=>{if(s.id in S.used)marks[i]=S.used[s.id]})
  show(Math.min(Math.max(n?n-1:was?.step??(basics?1:0),0),screens.length-1))
}
const open_=hash=>{if(location.hash.slice(1)===hash)route();else location.hash=hash}
const unitNow=()=>(L?.id??location.hash.slice(1).replace('check-','')).split('.')[0]
/** The app's buttons say what they do in data-do. These are the ones its Learn screens use. */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');if(!b)return
  const [what,id]=b.dataset.do.split(/:(.*)/);e.preventDefault()
  if(what==='way')AppUI.setWay(id,course)
  else if(what==='lesson')open_(id)
  else if(what==='check')open_('check-'+id)
  else if(what==='onward')L?next():AppUI.onward()
  else if(what==='retryLesson')AppUI.retry()
  else if(what==='leave'||what==='exit')open_(unitNow())
  else if(what==='back')history.back()
})
$('.close').innerHTML=icon('X');$('.close').onclick=()=>open_(unitNow())
AppUI.setup(COURSE,{saved,save})
addEventListener('hashchange',route);route()
