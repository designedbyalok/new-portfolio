import React from 'react'
import {icons} from '../public/icons.js'
import {asset,info,title,tone,fur,hue} from '../public/lobby.js'
import {layers,titleOf} from '../public/looks.js'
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
const place = ([x,y,w,tilt]) => ({left:x+'%',top:y+'%',width:w+'%',transform:`translate(-50%,-50%) rotate(${tilt}deg)`})
export function Avatar({n,className=''}) {
  const look=layers(n)
  if(look) return <span className={'avatar worn '+className} style={{'--fur':fur(n),...(look.colors&&{background:`radial-gradient(circle at 50% 35%,${look.colors.join()})`})}}>
    {look.back&&<img alt="" src={asset(look.back)}/>}
    <img alt="" src={asset(look.body)} style={{filter:hue(n)?`hue-rotate(${hue(n)}deg)`:undefined}}/>
    {look.worn.map(({src,at})=><img key={src} alt="" className="item" src={asset(src)} style={place(at)}/>)}
  </span>
  return <img className={'avatar '+className} alt="" src={asset('art/player'+n%2+'.webp')} width="224" height="224" style={{filter:hue(n)?`hue-rotate(${hue(n)}deg)`:undefined,'--fur':fur(n)}}/>
}
/** The title a player has chosen, under their name. */
export function Title({n}) {
  const name=titleOf(n)
  return name?<small className="playerTitle">{name}</small>:null
}
/** A mascot inside a ring that fills toward the next level. */
export function LevelRing({n,progress}) {
  return <span className="ring" style={{'--at':Math.max(3,progress)+'%'}}><Avatar n={n}/></span>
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

/** A topic's picture: its photo or poster, or a flat drawing on its category's colour. */
export function Cover({id,eager}) {
  const quiz=info[id],family=familyOf(id)
  if(!quiz?.scene) return <Drawing className="cover drawn" style={painted(family)} html={quiz?topicArt(id,family):shape('Mixed')}/>
  return <span className={'cover photo'+(quiz.format==='poster'?' poster':'')}><img alt="" src={asset(quiz.cover.replace('art/','art/covers/'))} loading={eager?undefined:'lazy'} decoding="async"/></span>
}

/** Close or back at the leading edge, in the same place on every screen. */
export function TopBar({back,label='Back',glyph='ChevronLeft',children,heading,end}) {
  return <header className="topbar">
    {back&&<IconButton action={back} glyph={glyph} size={24} label={label}/>}
    {heading&&<strong className="barTitle">{heading}</strong>}
    {children}
    {end&&<span className="end">{end}</span>}
  </header>
}
export const topicLine = (topic,size) => title(topic)+' · '+size+' questions'
