import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import {carryOn,current,dueOn,nextInPath,wayInto,PASS} from '../public/learn.js'
import {dayKey} from '../public/daily.js'
import {asset} from '../public/lobby.js'
import {findPath,findStep,findSubject,findUnit,reason} from './lesson.js'
import topicCourses from '../content/learn/topics.json'
import medals from '../content/learn/courses.json'
import {PoseCut} from './pose'
import {Symbol,Action,Close,Drawing,painted,Scenery,Footing,Theatre} from './ui'
import {shape,topicArt} from './shapes'
import {Options} from './topic'
import {LiveBird,birdFinale} from './live-bird.jsx'
import {Confetti,Leave,Progress,QuestionStage,Segments} from './match'
import {Empty} from './home'
import {CourseMedal} from './awards'
import {Trick} from './tricks.jsx'

/**
 * How a path looks: its colours (from the palette in shapes.js), its drawing, and one picture for each unit.
 * `image` is a course with a drawing of its own, in its own folder: public/art/<path>.
 * A drawing or picture is a topic's, or a yoga pose by number (it must be in `cut` in scripts/poses.ts). A path that isn't listed gets the plain look.
 */
const looks={
  poses:{family:'Lifestyle',art:'yoga-fitness',units:['007','017','022','033','045','057','063','070']},
  ai:{family:'Tech',art:'artificial-intelligence',units:['smartphones','odd-one-out','computer-science','math-computing','photography','languages','true-false-myths','cybersecurity']},
  logic:{family:'Gaming',art:'chess',units:['sherlock-holmes','computer-science','odd-one-out','chess','board-games','social-media']},
  mind:{family:'Science',art:'psychology',units:['psychology','odd-one-out','money','sherlock-holmes','football','tea-coffee']},
  maths:{family:'Science',art:'math-computing',units:['math-computing','brands','money','tea-coffee','football','board-games']},
  money:{family:'Business',art:'money',units:['brands','money','history','currencies','weather','cybersecurity']},
  yoga:{family:'India',art:'yoga-fitness',units:['021','history','012','046','nature','medicine']},
  hatha:{family:'Challenges',art:'030',units:['books','fruits-spices','waterways','013','023','022']},
  texts:{family:'Arts',art:'indian-books',units:['books','indian-books','varanasi','ramayana-mahabharata','021','psychology','026','022']},
  body:{family:'Food',art:'human-body',units:['013','human-body','indian-food','biology','psychology','fruits-spices']},
  big:{family:'Arts',image:'machine',units:['tea-coffee','true-false-myths','waterways','psychology','odd-one-out','books','chess','psychology']},
  health:{family:'Science',art:'medicine',units:['medicine','nature','odd-one-out','030','021','chemistry']}}
/** A path's own drawing, to stand behind the bird at Home. A figure's head would show above the bird's, so those get the yoga drawing. */
export const pathBack=id=>{ const {art='mixed',family}=looks[id]??{family:'Mixed'}; return topicArt(/^\d/.test(art)?'yoga-fitness':art,family) }
export const pathFamily=id=>looks[id]?.family??'Mixed'
const PathArt=({id})=>{ const look=looks[id]; return look?.image?<img className="tileArt" src={asset(`art/${id}/${look.image}.webp`)} alt=""/>:look?/^\d/.test(look.art)?<PoseCut id={look.art}/>:<Drawing className="tileArt" html={topicArt(look.art,look.family)}/>:<Drawing className="tileArt" html={shape('Mixed')}/> }
const UnitArt=({path,n})=>{ const art=looks[path]?.units[n]; return art?/^\d/.test(art)?<PoseCut id={art}/>:<Drawing className="tileArt" html={topicArt(art,pathFamily(path))}/>:n===0?<PathArt id={path}/>:null }
/** A unit or a course in the list of challenges. Units are numbered: ai3 is the third in ai. */
export const LearnPicture=({id,path})=><span className="cover drawn" style={painted(pathFamily(path))}>{id===path?<PathArt id={path}/>:<UnitArt path={path} n={id.slice(path.length)-1}/>}</span>
/** The colours of the units along a path: its own first, then the others in turn. */
const lands=['Lifestyle','Science','Food','India','Arts','Gaming']
const landOf=(path,n)=>{ const own=pathFamily(path),rest=lands.filter(l=>l!==own); return n%(rest.length+1)?rest[n%(rest.length+1)-1]:own }
const pathURL=id=>'/?path='+id,subjectURL=id=>'/?subject='+id

const ways=[{id:'new',title:'New to This',note:'Each step opens with a short scene.'},{id:'basics',title:'Know the Basics',note:'Each step goes straight to the questions.'},{id:'test',title:'Test Me',note:'Take a unit check first. It shows which steps you need.'}]
const doneIn=(unit,{ideas})=>unit.steps.filter(s=>ideas[s.id]?.done).length
const plural=(n,one,many=one+'s')=>n+' '+(n===1?one:many)

/** While the list of paths loads, or when it can't. */
function Waiting({failed}) {
  return failed?<Empty art="Offline" title="Learn didn’t load" action={<Action action="reloadLearn" className="pill primary">Try again</Action>}>Check your connection, then try again.</Empty>
    :<p className="learnWait" role="status">Loading…</p>
}

// ---------- Learn, a subject and a path ----------

const stepsIn=(path,progress)=>({all:path.units.reduce((n,u)=>n+u.steps.length,0),done:path.units.reduce((n,u)=>n+doneIn(u,progress),0)})
const progressLine=(path,progress)=>{ const {all,done}=stepsIn(path,progress); return done?`${done} of ${all} steps`:plural(path.units.length,'unit') }

/** Whether a match topic has a course or a subject in Learn: content/learn/topics.json. */
export const taught=topic=>topic in topicCourses
/** On a topic's page: the way to its course. It keeps its place while the list of paths loads, so nothing jumps. */
export function LearnRow({topic,learn:{index,failed},progress}) {
  if(!taught(topic))return null
  const [kind,id]=topicCourses[topic].split(':'),many=kind==='subject',found=(many?findSubject:findPath)(index,id)
  if(index&&!found)return null
  return <Action action={topicCourses[topic]} href={many?subjectURL(id):pathURL(id)} className="alsoPlay learnRow"><Symbol name="BookOpen" size={22}/><span className="grow"><strong>Learn</strong><small>{found?many?plural(found.courses.length,'course'):progressLine(found,progress):failed?'Short lessons':'\u00a0'}</small></span><Symbol name="ChevronRight" size={20}/></Action>
}

/** The next lesson, ready to start. */
function CarryOn({path,unit,next,begun,progress}) {
  const step=unit.steps.find(s=>s.id===next)
  return <section className="carryCard" style={painted(pathFamily(path.id))}>
    <div className="carryPic" aria-hidden="true"><UnitArt path={path.id} n={path.units.indexOf(unit)}/></div>
    <p>{path.title}</p><h2>{step?step.title:'Unit check'}</h2>
    <div className="stepPips" role="img" aria-label={`${doneIn(unit,progress)} of ${unit.steps.length} steps done in ${unit.title}`}>{unit.steps.map(s=><i key={s.id} className={s.id===next?'on':progress.ideas[s.id]?.done?'done':undefined}/>)}</div>
    <Action action={step?'lesson:'+next:'check:'+unit.id} className="go">{begun?'Carry on':'Start'}</Action>
  </section>
}

export function Learn({learn,progress}) {
  const {index,failed}=learn,due=index?dueOn(index,progress,dayKey()).length:0,next=index&&carryOn(index,progress)
  return <main className="plain learnHome" tabIndex="-1">
    <h1 className="tabTitle">Learn</h1>
    {!index?<Waiting failed={failed}/>:<>
      {next&&<CarryOn {...next} progress={progress}/>}
      {due>0&&<Action action="recall" className="dueCard"><i><Symbol name="RotateCcw" size={24}/></i><span className="grow"><strong>{plural(due,'idea')} to review</strong><small>A question on each, so they stick</small></span><Symbol name="ChevronRight"/></Action>}
      <h2 className="learnSub">Subjects</h2>
      <div className="bento">{index.subjects.map((s,i)=>{
        // One course needs no page in between.
        const many=s.courses.length>1,path=!many&&findPath(index,s.courses[0].id),face=many?'poses':path.id
        return <Action key={s.id} action={(many?'subject:':'path:')+(many?s.id:path.id)} href={many?subjectURL(s.id):pathURL(path.id)} className={'subjectTile'+(i===0?' wide':i===1?' tall':i===index.subjects.length-1&&i%2===0&&i>3?' long':i>3?' half':'')} style={painted(many?'Lifestyle':pathFamily(face))}>
          <b>{s.title}</b><small>{many?plural(s.courses.length,'course'):progressLine(path,progress)}</small>{s.id==='yoga'?<PoseCut id="007"/>:<PathArt id={face}/>}
        </Action>
      })}</div>
    </>}
  </main>
}

/** A course at a glance: a short walk towards its drawing, with a stone for each unit. Stones fill as steps are done, and Dash stands where the player is. */
const rise=[56,40,60,34,50,30,52,34]
function UnitWalk({path,progress,tail=true}) {
  const n=path.units.length,at=path.units.findIndex(u=>doneIn(u,progress)<u.steps.length),begun=stepsIn(path,progress).done>0
  const points=path.units.map((_,k)=>[(k+.5)/n*100,rise[k%rise.length]])
  const trail=points.map(([x,y],k)=>{ if(!k)return `M${x} ${y}`; const [a,b]=points[k-1],m=(a+x)/2; return `C${m} ${b} ${m} ${y} ${x} ${y}` }).join('')
  return <span className="unitWalk" role="img" aria-label={progressLine(path,progress)}>
    <svg viewBox="0 0 100 80" preserveAspectRatio="none" aria-hidden="true"><path d={trail+(tail?`C100 ${points.at(-1)[1]} 101 48 106 48`:'')} vectorEffect="non-scaling-stroke"/></svg>
    {path.units.map((u,k)=>{ const part=doneIn(u,progress)/u.steps.length; return <i key={u.id} className={part===1?'done':undefined} style={{left:points[k][0]+'%',top:points[k][1],'--part':part*100+'%','--n':k}}>
      {part===1?<Symbol name="Check" size={14}/>:part===0&&k+1}{begun&&k===at&&<img src={asset('art/dash-3d.webp')} alt=""/>}
    </i> })}
  </span>
}

/** Several courses on one subject, easiest first. One that isn't ready says so, and can't be opened. */
export function Subject({id,learn,progress}) {
  if(!learn.index)return <Frame title="Learn"><Waiting failed={learn.failed}/></Frame>
  const subject=findSubject(learn.index,id)
  if(!subject)return <Missing/>
  return <div className="cat subjectPage" style={painted('Lifestyle')}>
    <Close back="back"/>
    <main tabIndex="-1">
      <header className="subjectTop"><h1>{subject.title}</h1>{id==='yoga'?<PoseCut id="019"/>:<PathArt id={subject.courses[0].id}/>}</header>
      <div className="courseSheet">{subject.courses.map(c=>{
        const path=findPath(learn.index,c.id)
        const inside=<><span className="courseLevel">{c.soon?'Coming soon':c.level}</span><h2>{c.title}</h2><p>{c.about}</p>
          {c.id==='poses'?<span className="poseStrip" aria-hidden="true">{['017','034','041'].map(n=><img key={n} src={asset(`art/yoga-poses/${n}.webp`)} alt="" loading="lazy"/>)}</span>:<PathArt id={c.id}/>}
          {path&&<UnitWalk path={path} progress={progress} tail={c.id!=='poses'}/>}</>
        return path?<Action key={c.id} action={'path:'+c.id} href={pathURL(c.id)} className="course" style={painted(pathFamily(c.id))}>{inside}</Action>
          :<div key={c.id} className="course soon" style={painted(pathFamily(c.id))}>{inside}</div>
      })}</div>
    </main>
  </div>
}

function Frame({title,children}) {
  return <div className="cat learnPage"><Close back="back"/><main tabIndex="-1"><header className="catHead"><div className="column"><h1>{title}</h1></div></header><div className="column catBody">{children}</div></main></div>
}
const Missing=()=><Frame title="Learn"><Empty art="Hidden" title="That isn’t here" action={<Action action="tab:learn" className="pill primary">See all subjects</Action>}>It may have moved, or it isn’t ready yet.</Empty></Frame>

// The trail winds down a strip 375 wide. Each stone has a place across it, and the next is ROW lower.
const across=[84,196,286,214,104,150,262],ROW=84
function Land({path,unit,n,progress,now}) {
  const check=progress.checks[unit.id],stops=[...unit.steps,null]
  // The trail opens up before the next step, so Dash can stand there without covering a name.
  const next=stops.findIndex(step=>now===(step?step.id:'check:'+unit.id)),room=next>0?66:0
  const points=stops.map((_,k)=>[across[k%across.length],36+k*ROW+(k>=next?room:0)]),height=stops.length*ROW+room
  const trail=points.map(([x,y],k)=>k?`C${points[k-1][0]} ${y-34} ${x} ${y-50} ${x} ${y}`:`M${x} ${y}`).join('')
  return <section className="land" id={'unit-'+unit.id} style={painted(landOf(path.id,n))} aria-labelledby={'title-'+unit.id}>
    {n>0&&<svg className="shore" viewBox="0 0 375 46" preserveAspectRatio="none" aria-hidden="true"><path d={n%2?'M0 30C70 0 150 6 210 24S330 44 375 16V47H0z':'M0 14C60 44 130 40 190 20S310 2 375 30V47H0z'}/></svg>}
    <div className="landIn">
      <header><small>Unit {n+1}</small><h2 id={'title-'+unit.id}>{unit.title}</h2><UnitArt path={path.id} n={n}/></header>
      <div className="stoneTrail" style={{height}}><svg viewBox={`0 0 375 ${height}`} preserveAspectRatio="none" aria-hidden="true"><path d={trail}/></svg><ol>
        {stops.map((step,k)=>{
          const idea=step&&progress.ideas[step.id],done=step?idea?.done:check?.passed,here=now===(step?step.id:'check:'+unit.id),[x,y]=points[k]
          const note=step?idea?.learned?'Learned':done?'Done':idea?.missed?'Missed in a check':null:check?check.passed?`Passed, ${check.best} of 10`:`Best ${check.best} of 10`:null
          return <li key={step?.id??'check'} className={'stone'+(done?' done':'')+(here?' now':'')+(step?'':' exam')+(x<190?'':' left')} style={{left:x/3.75+'%',top:y}}>
            <Action action={step?'lesson:'+step.id:'check:'+unit.id} className="" aria-current={here?'step':undefined}>
              {here&&<img className="stoneDash" src={asset('art/dash-3d.webp')} alt=""/>}
              <i aria-hidden="true">{idea?.learned?<Symbol name="Star" size={24} fill/>:done?<Symbol name="Check" size={26}/>:step?k+1:<Symbol name="Flag" size={24}/>}</i>
              <span><strong>{step?step.title:'Unit check'}</strong>{note&&<small>{note}</small>}</span>
            </Action>
          </li>
        })}
      </ol></div>
    </div>
  </section>
}

/** A whole path as one walk: a land for each unit, and Dash on the next step. Everything is open. `unit` opens it at that unit. */
export function Path({id,unit,learn,progress}) {
  const ready=!!learn.index
  useLayoutEffect(()=>{
    // Go to where the player is: after the app has put the page at the top, but before it is painted. Coming back keeps the old place.
    let gone=false
    queueMicrotask(()=>{
      if(gone||window.scrollY||document.getElementById('root')?.scrollTop)return
      const spot=unit?document.getElementById('unit-'+unit):document.querySelector('.stone.done')&&document.querySelector('.stone.now')
      spot?.scrollIntoView({block:unit?'start':'center'})
    })
    return ()=>{ gone=true }
  },[ready,unit])
  if(!ready)return <Frame title="Learn"><Waiting failed={learn.failed}/></Frame>
  const path=findPath(learn.index,id)
  if(!path)return <Missing/>
  const note=learn.index.subjects.find(s=>s.courses.some(c=>c.id===id))?.note
  const way=wayInto(progress,id),at=nextInPath(path,progress),now=at&&(at.next==='check'?'check:'+at.unit.id:at.next)
  return <div className="cat learnMap" style={painted(pathFamily(id))}>
    <Close back="back"/>
    <main tabIndex="-1">
      <header className="mapTop"><h1>{path.title}</h1><div className="wayIn"><Options name="way" label="How much you know" options={ways} value={way}/><p>{ways.find(w=>w.id===way).note}</p></div></header>
      {path.units.map((u,n)=><Land key={u.id} path={path} unit={u} n={n} progress={progress} now={now}/>)}
      {note&&<p className="mapNote" style={painted(landOf(id,path.units.length-1))}>{note}</p>}
    </main>
  </div>
}
export function Unit({id,learn,progress}) {
  const found=findUnit(learn.index,id)
  if(learn.index&&!found)return <Missing/>
  return <Path id={found?.path.id} unit={id} learn={learn} progress={progress}/>
}

// ---------- Playing ----------

function Scene({s}) {
  return <><Leave action="leave"/><main className="waiting sceneStep" tabIndex="-1">
    <LiveBird mood="happy" move="wave" whole/>
    <small>{s.title}</small>
    <h1>{s.step.scene}</h1>
    <div className="stack"><Action action="onward" className="pill primary">Start</Action></div>
  </main></>
}

/** The reason, once a question is answered. It waits for the player: nothing here is timed. */
export function Why({s}) {
  const button=useRef(null)
  useEffect(()=>{
    const card=button.current,answer=document.querySelector('.lesson .answers .right,.lesson .verdicts .right')
    card.querySelector('button').focus({preventScroll:true})
    // On a small phone this card can cover the right answer.
    if(!answer)return
    answer.style.scrollMarginBottom=card.offsetHeight+24+'px'
    answer.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
  },[])
  const {sources}=s.entry,last=!current(s.run)
  return <section className={'why '+(s.right?'right':'missed')} ref={button}>
    <div role="status"><h2><Symbol name={s.right?'CircleCheck':'X'} size={22}/>{s.right?'That’s right':'Not quite'}</h2><p>{reason(s.entry,s.q,s.mine,s.right)}</p></div>
    {sources.length>0&&<p className="from">{sources.length===1?'Source: ':'Sources: '}{sources.map((x,i)=><React.Fragment key={x.url}>{i>0&&', '}<a href={x.url} target="_blank" rel="noreferrer">{x.name}</a></React.Fragment>)}</p>}
    <Action action="onward" className="pill primary">{last?'See how you did':'Continue'}</Action>
  </section>
}

function Playing({s,index,submit}) {
  const {run,q,stage,mine,result,item}=s,why=stage==='why',at=why?run.at-1:run.at,older=s.kind==='check'&&!s.unit.steps.some(x=>x.id===item.idea)
  const caption=item.retry?'One more try':older?'From another unit':`Question ${at+1} of ${s.kind==='step'?6:run.queue.length}`
  return <>
    <Progress><Segments count={run.queue.length} color={i=>i<run.marks.length?(run.marks[i]?'win':'loss'):i===at?'on':''}/></Progress>
    <main className={'battle lesson'+(why?' answered':'')} tabIndex="-1"><div className="battleMiddle">
      <QuestionStage key={at} q={q} turn={at} name={s.kind==='step'?s.title:s.kind==='check'?'Unit check':findPath(index,s.path).title} caption={caption} unset enabled={!why} mine={mine} result={result} submit={submit}/>
      {why&&<Why key={'why'+at} s={s}/>}
    </div></main>
  </>
}

/** The medal drops in and the bird dances in front of it, then steps aside. The dance ends with an arm held out towards the medal, so everyone sees it. Then it claps. */
function Honour({id}) {
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
  const [on,setOn]=useState(false),[aside,setAside]=useState(calm),[claps,setClaps]=useState(0)
  useEffect(()=>{
    if(!on||calm)return
    const at=[setTimeout(()=>setAside(true),2500),...[5100,8300,11500].map((t,i)=>setTimeout(()=>setClaps(i+1),t))]
    return ()=>at.forEach(clearTimeout)
  },[on])
  return <div className={'honour'+(aside?' aside':'')}><div className="hanging"><CourseMedal id={id}/></div><LiveBird mood={claps?'grin':'happy'} move={claps?'clap':'dance'} turn={claps} whole stay onReady={()=>setOn(true)}/></div>
}

/** Seven questions from what was just finished, for a friend to answer too. */
/** A course still being written has no medal and can't be sent to a friend: only a local preview shows one. */
const published=id=>medals.some(c=>id.replace(/\d+$/,'')===c.id)
const Dare=({id})=>published(id)&&<Action action={'dare:'+id} glyph="Send" className="pill glass">Challenge a friend</Action>

/** The last check of a course: its medal, and what the course came to. */
function Finished({s}) {
  const {id,title,checks,steps,learned}=s.course,sums=[[checks,'check passed','checks passed'],[steps,'step done','steps done'],[learned,'idea learned','ideas learned']].filter(([n])=>n)
  return <><Theatre/><Leave action="leave" label="Done"/><main className="result duelEnd lessonEnd courseEnd" tabIndex="-1">
    <section className="outcome">
      <Honour id={id}/><Footing/>
      <h1 className="won">Course finished</h1>
      <p className="which">{title}</p>
      <ul className="sums">{sums.map(([n,one,many])=><li key={one}><b>{n}</b>{n===1?one:many}</li>)}</ul>
    </section>
    <div className="dock"><Dare id={id}/><Action action="subjects" className="pill primary">See other subjects</Action></div>
    <Confetti/>
  </main></>
}

function End({s,index}) {
  const {result,kind,next,onward}=s,{score,of,missed,learned,passed}=result
  const good=kind==='check'?passed:score/of>=.7
  const title=id=>findStep(index,id)?.step.title
  const step=next&&next!=='check'?next:null
  const nextUp=kind==='review'?s.left>0&&<Action action="recall" className="pill primary">{`Review ${plural(s.left,'more','more')}`}</Action>
    :onward?<Action action={onward.next==='check'?'check:'+onward.unit.id:'lesson:'+onward.next} className="pill primary said">Next unit<small>{onward.unit.title}</small></Action>
    :step?<Action action={'lesson:'+step} className="pill primary">Next: {title(step)}</Action>
    :next&&<Action action={'check:'+s.unit.id} className="pill primary">{kind==='check'?'Try the check again':'Take the unit check'}</Action>
  return <><Leave action="leave" label="Done"/><main className="result duelEnd lessonEnd" tabIndex="-1">
    <section className="outcome">
      <LiveBird mood={good?'happy':'grin'} move={good?'dance':'clap'} whole steps={birdFinale(good)}/><Footing scene="summit"/>
      <h1 className={good?'won':''}>{kind==='check'?passed?'Passed!':'Not yet':score===of?'Perfect!':good?'Nicely done':'Good try'}</h1>
      <p>{kind==='check'?`${score} of ${of} right${passed?'':`. You need ${PASS} to pass.`}`:kind==='review'?`${score} of ${of} right`:`${score} of ${of} right first time`}</p>
      {kind==='step'&&<div className="ideaCard"><small>The idea</small><p>{s.step.idea}</p></div>}
      {kind==='step'&&s.step.try&&<div className="ideaCard tryIt"><small>Try it today</small><p>{s.step.try}</p></div>}
      {learned.length>0&&<p className="gained"><Symbol name="Star" size={18} fill/>{learned.length===1?`You’ve learned “${title(learned[0])}”`:`You’ve learned ${learned.length} ideas`}</p>}
      {kind==='step'?<p className="fine">{missed.length?'You’ll get a question on this again tomorrow.':'You’ll get a question on this again in a week.'}</p>
        :missed.length>0&&<div className="ideaCard goOver"><small>{kind==='check'?'Worth going over':'Back again tomorrow'}</small><ul>{missed.map(id=><li key={id}><Action action={'lesson:'+id} className="">{title(id)}<Symbol name="ChevronRight" size={18}/></Action></li>)}</ul></div>}
    </section>
    <div className="dock">{kind==='check'&&passed&&<Dare id={s.unit.id}/>}{nextUp||<Action action="leave" className="pill primary">Done</Action>}</div>
    {kind==='check'&&passed&&<Confetti/>}
  </main></>
}

export function Lesson({lesson:s,learn,submit}) {
  return <div className={'arena '+(['ask','why','trick'].includes(s.stage)?'play':s.stage==='end'?'end':'waiting')}>{s.stage!=='end'&&<Scenery/>}
    {s.stage==='loading'?<><Leave action="leave"/><main className="waiting" tabIndex="-1"><span className="spinner"/><h1>Getting your questions…</h1></main></>
    :s.stage==='failed'?<><Leave action="leave"/><main className="waiting" tabIndex="-1"><h1>Those questions didn’t load</h1><p role="alert">Check your connection, then try again.</p><div className="stack"><Action action="retryLesson" className="pill primary">Try again</Action></div></main></>
    :s.stage==='scene'?<Scene s={s}/>:s.stage==='trick'?<Trick key={s.step.id} s={s}/>:s.stage==='end'?s.course&&published(s.course.id)?<Finished s={s}/>:<End s={s} index={learn.index}/>:<Playing s={s} index={learn.index} submit={submit}/>}
  </div>
}
