import React,{useState} from 'react'
import {icons} from '../public/icons.js'
import {asset,info,title} from '../public/lobby.js'
import {titleOf} from '../public/looks.js'
import {portrait,colour} from './bird-art.js'
import {paint,palette,shape,topicArt} from './shapes'

export function Symbol({name,size=20,fill}) {
  return <svg width={size} height={size} aria-hidden="true" viewBox="0 0 24 24" fill={fill?'currentColor':'none'} stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{__html:icons[name]}}/>
}
/** Points always look like this: a coin and the number. */
export function Points({n,size=18,className=''}) {
  return <span className={'pts '+className}><svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="11" fill="#d98a00"/><circle cx="12" cy="11" r="11" fill="#ffc526"/><circle cx="12" cy="11" r="8.4" fill="#ffd95c"/><path d="M12 5.2l1.75 3.6 3.95.55-2.87 2.77.7 3.93L12 14.2l-3.53 1.85.7-3.93L6.3 9.35l3.95-.55z" fill="#b86b00" stroke="#b86b00" strokeWidth="1" strokeLinejoin="round"/></svg><b>{n.toLocaleString()}</b><span className="sr">{n===1?' point':' points'}</span></span>
}
/** Everything the player can press. The controller in public/app.js reads data-do. With href it is a real link. */
export function Action({action,glyph,fill,size,children,className='pill',href,...props}){
  const inside=<>{glyph&&<Symbol name={glyph} fill={fill} size={size}/>}{children}</>
  return href?<a href={href} data-do={action} className={className} {...props}>{inside}</a>
    :<button type="button" data-do={action} className={className} {...props}>{inside}</button>
}
export function IconButton({label,...props}) {
  return <Action className="round" aria-label={label} title={label} {...props}/>
}
/** A player's bird. */
export function Avatar({n,className='',...props}) {
  return <span {...props} className={'avatar '+className} style={{'--fur':colour(n)}} aria-hidden="true" dangerouslySetInnerHTML={{__html:portrait(n)}}/>
}
/** The title a player has chosen, under their name. */
export function Title({n}) {
  const name=titleOf(n)
  return name?<small className="playerTitle">{name}</small>:null
}
export function Bar({value}) {
  return <span className="bar"><i style={{width:value+'%'}}/></span>
}
export const topicURL = id => '/quiz/'+id+'/'

/** Which category a topic is painted in. */
export const familyOf = id => palette[info[id]?.category]?info[id].category:'Mixed'
/** The page's colours for a category, as a style. */
export const painted = name => Object.fromEntries(paint(name).split(';').map(p=>p.split(':')))
export const Drawing = ({html,...props}) => <span {...props} aria-hidden="true" dangerouslySetInnerHTML={{__html:html}}/>

/** Posters this copy of the game doesn't have. They are fetched by scripts/fetch-posters.ts and never in git. */
const missing=new Set()
/** A topic's picture: its poster if it is a film or show, otherwise its own drawing on its category's colour. */
export function Cover({id,eager}) {
  const [,lost]=useState(0)
  const quiz=info[id],family=familyOf(id),poster=quiz?.format==='poster'
  const gone=()=>{ missing.add(id); lost(n=>n+1) }
  // In a page drawn by the server, the picture can fail before React is listening.
  if(poster&&!missing.has(id)) return <span className="cover photo poster"><img key={id} alt="" src={asset(`art/posters/${id}.jpg`)} loading={eager?undefined:'lazy'} decoding="async" onError={gone} ref={img=>{ if(img?.complete&&img.src&&!img.naturalWidth&&!(img.loading==='lazy'&&!img.currentSrc)) gone() }}/></span>
  if(!poster||!quiz.scene) return <Drawing className="cover drawn" style={painted(family)} html={quiz?eager?topicArt(id,family).replace('loading="lazy"',''):topicArt(id,family):shape('Mixed')}/>
  return <span className="cover photo poster"><img alt="" src={asset(quiz.cover.replace('art/','art/covers/'))} loading={eager?undefined:'lazy'} decoding="async"/></span>
}

/** The address of a backdrop's picture. */
export const backPicture=name=>asset(`art/scenes/back-${name}.webp`)
/** The crayon hills a bird stands on, in the page's own colour. */
export const Hills=()=>['back','front'].map(n=><i key={n} className={'hill '+n} aria-hidden="true" style={{'--hill':`url(${asset(`art/scenes/hill-${n}.webp`)})`}}/>)

const at=name=>asset(`art/scenes/at-${name}.webp`)
/** The place a page is set in, behind its hills: fair, kites, dusk, summit, letter or start. What floats is a picture of its own. Drawn in crayons/backdrops. */
const Backdrop=({name})=><React.Fragment key={name}><img className="at" src={at(name)} alt="" draggable="false"/><img className={'at air at-'+name} src={at(name+'-air')} alt="" draggable="false"/></React.Fragment>
/** The scene for how a game went: ahead, level or behind. */
export const sceneFor=diff=>diff>0?'fair':diff<0?'dusk':'kites'
/** Behind a game: hills that rise just above the answers. Put it first inside .arena. */
export const Scenery=({scene})=><div className="scenery" aria-hidden="true">{scene==='lights'?<i key="lights" className="lights" style={{backgroundImage:`url(${at('lights')})`}}/>:scene&&<Backdrop name={scene}/>}<Hills/></div>
/** The hill a bird stands on at the top of a result. Put it right after the bird: the page below is that hill's ground. */
export const Footing=({scene})=><div className="footing" aria-hidden="true"><div>{scene&&<Backdrop name={scene}/>}<Hills/></div></div>
/** The stage a course's medal hangs over: curtains at the page's edges, and spotlights. Put it first inside .arena. */
export const Theatre=()=><div className="theatre" aria-hidden="true"><img className="beams" src={at('beams')} alt=""/>{['left','right'].map(side=><img key={side} className={'curtain '+side} src={at('curtain')} alt=""/>)}<i style={{backgroundImage:`url(${at('valance')})`}}/></div>

/** A question's picture in a white frame. The frame takes the picture's own shape, so its edge is the same width all round. */
export function Clue({image,alt,className='clue',...props}) {
  const fit=el=>el?.naturalWidth&&el.parentNode.style.setProperty('--r',el.naturalWidth/el.naturalHeight)
  return <span className={className}><img ref={fit} onLoad={e=>fit(e.currentTarget)} src={asset(image)} alt={alt} {...props}/></span>
}
/** The bottom row, where a thumb rests: the main thing to do in the middle, and `end` beside it. The way out is never here: see Close, and Leave in match.jsx. */
export function Reach({children,end}) {
  return <div className={'reach'+(end?' ended':'')}>{!end&&<i/>}<span className="mid">{children}</span>{end??<i/>}</div>
}
/**
 * The way out of a page is always at the top left. `back` is an arrow, above the title, for a page you stepped into from another:
 * a category, a topic, rankings, a profile or a step. Games leave with a cross in the same corner (Leave in match.jsx), and a sheet
 * closes with the cross in its own header. `end` sits across from the arrow.
 */
export const Close=({action='back',back,label=back?'Back':'Close',end})=><div className={'corner'+(back?' before':'')}><IconButton action={back??action} glyph={back?'ChevronLeft':'X'} size={24} className="round back" label={label}/>{end}</div>
export const topicLine = (topic,size) => title(topic)+' · '+size+' questions'
