// Turns a pose into a crayon picture: the mat, the figure, and on hover the frames of how the pose forms.
import {figure,between,line} from './figure.js'
import {poses} from './poses.js'

export const SKY='#45b8f5', W=160, H=120
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i))
// The house crayon texture, with the values from the crayons skill. Keep them as they are.
export const texture=id=>`<filter id="${id}" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="3" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="1.5" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="4" result="g"/><feDisplacementMap in="d" in2="g" scale="1" xChannelSelector="G" yChannelSelector="R" result="e"/><feTurbulence type="fractalNoise" baseFrequency=".5 .8" numOctaves="2" seed="5"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 10 -7.3" result="h"/><feComposite in="e" in2="h" operator="out"/></filter>`
/** The mat, seen a little from above, with its near edge, weave and a rolled lip. The same for every pose, so it gives nothing away. */
function mat(y) {
  return `<ellipse cx="80" cy="${y+7.5}" rx="71" ry="5" fill="#2b93cf"/><path d="M19 ${y-6}H141L154 ${y+5}H6z" fill="#8a3fc7"/><path d="M6 ${y+5}H154V${y+8.500}H6z" fill="#5b2491"/><path d="M19 ${y-6}H24L12 ${y+5}H6zM136 ${y-6}H141L154 ${y+5}H148z" fill="#f5c234"/>`
    +line(range(4,i=>`M${22-i*3} ${y-3.500+i*2.300}H${138+i*3}`).join(''),'#a765dd',.7,'stroke-dasharray="1.500 3"')+line(`M26 ${y-5}H92`,'#c795f0',1)
}
/** The same mat from straight above, for a pose that only reads from there. */
const matAbove=()=>`<path d="M5 24H155V99H5z" fill="#5b2491"/><path d="M5 22H155V95H5z" fill="#8a3fc7"/><path d="M5 22H12V95H5zM148 22H155V95H148z" fill="#f5c234"/>`+line(range(9,i=>`M16 ${30+i*7.500}H144`).join(''),'#a765dd',.7,'stroke-dasharray="1.500 3"')+line('M18 25H90','#c795f0',1)
const wall=(x,y)=>`<path d="M${x} 0H160V${y+1}H${x}z" fill="#ffe3bd"/><path d="M${x} 0H${x+3}V${y+1}H${x}z" fill="#f0bf86"/><path d="M${x} ${y-5}H160V${y+1}H${x}z" fill="#d99a5b"/>`+line(`M${x+14} 18h16M${x+30} 40h14M${x+12} 62h12`,'#f6cf9c',1.500)
const block=(x,y,h,k)=>`<path d="M${x-7*k} ${y}H${x+7*k}V${y+h}H${x-7*k}z" fill="#c96f1d"/><path d="M${x-7*k} ${y}H${x+4.500*k}V${y+h-2}H${x-7*k}z" fill="#ff9a3c"/>`+line(`M${x-5*k} ${y+2}H${x+2*k}`,'#ffc98f',1.200)
/** The stages with the steps between them: a slow start and finish to each move, and a held beat at each stage. */
export function frames(pose,steps=pose.stages.length>2?5:8) {
  const ease=t=>t*t*(3-2*t),{stages}=pose
  return stages.slice(1).flatMap((to,i)=>range(steps,k=>k?between(stages[i],to,ease(k/steps)):stages[i])).concat(stages.at(-1))
}
export function still(id,pose=poses[id],stage=pose.stages.at(-1)) {
  const [x,y]=pose.at,floor=y+pose.floor*pose.scale
  const props=(pose.wall?wall(x+pose.wall*pose.scale,floor):'')+(pose.turned?matAbove():mat(floor))+(pose.block?block(x+pose.block[0]*pose.scale,y+pose.block[1]*pose.scale,(pose.floor-pose.block[1])*pose.scale,pose.scale):'')
  return {ground:props,person:`<g transform="translate(${x} ${y}) scale(${pose.scale})${pose.turned?' rotate(-90)':''}">${figure(stage)}</g>`}
}
