import React,{useState} from 'react'
import {icons} from '../public/icons.js'
import {asset,info,title} from '../public/lobby.js'
import {titleOf} from '../public/looks.js'
import {portrait,colour} from './bird-art.js'
import {paint,palette,shape,topicArt} from './shapes'

export function Symbol({name,size=20,fill}) {
  return <svg width={size} height={size} aria-hidden="true" viewBox="0 0 24 24" fill={fill?'currentColor':'none'} stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{__html:icons[name]}}/>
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
export function Avatar({n,className=''}) {
  return <span className={'avatar '+className} style={{'--fur':colour(n)}} aria-hidden="true" dangerouslySetInnerHTML={{__html:portrait(n)}}/>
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
  if(!poster||!quiz.scene) return <Drawing className="cover drawn" style={painted(family)} html={quiz?topicArt(id,family):shape('Mixed')}/>
  return <span className="cover photo poster"><img alt="" src={asset(quiz.cover.replace('art/','art/covers/'))} loading={eager?undefined:'lazy'} decoding="async"/></span>
}

/** A question's picture in a white frame. The frame takes the picture's own shape, so its edge is the same width all round. */
export function Clue({image,alt,className='clue',...props}) {
  const fit=el=>el?.naturalWidth&&el.parentNode.style.setProperty('--r',el.naturalWidth/el.naturalHeight)
  return <span className={className}><img ref={fit} onLoad={e=>fit(e.currentTarget)} src={asset(image)} alt={alt} {...props}/></span>
}
/** The bottom row, where a thumb rests: the main thing to do in the middle. Matches and results also leave from here, on the left. */
export function Reach({back,label,glyph='X',children,end}) {
  return <div className="reach">{back?<IconButton action={back} glyph={glyph} size={24} className="round back" label={label}/>:<i/>}<span className="mid">{children}</span>{end??<i/>}</div>
}
/** Leaves a screen you opened. A cross at the top right closes a page that stands alone. `back` is an arrow at the top left, above the title, for a page inside another: a category, a topic or a step. `end` sits across from it. */
export const Close=({action='back',back,label=back?'Back':'Close',end})=><div className={'corner'+(back?' before':'')}><IconButton action={back??action} glyph={back?'ChevronLeft':'X'} size={24} className="round back" label={label}/>{end}</div>
export const topicLine = (topic,size) => title(topic)+' · '+size+' questions'
