import React from 'react'
import {asset} from '../public/lobby.js'

// The crayon pictures are drawn in crayons/scenes/start.js. Each is placed by its left and top edge, in the units of the drawing (--k).
const Piece=({name,x=0,y=0,w,cls='',style})=><img className={'piece '+cls} src={asset(`art/scenes/${name}.webp`)} alt="" draggable="false" style={{'--x':x,'--y':y,'--w':w,...style}}/>
const Dash=({x,y,w})=><img className="piece dash" src={asset('art/sunny.webp')} alt="" draggable="false" style={{'--x':x,'--y':y,'--w':w}}/>

/** The place the game opens on: rings of sunrise over a fairground, and the hill Dash comes out from behind. The iPhone app opens on it too. */
export const DashWorld=()=><div className="dashWorld" aria-hidden="true"><div className="horizon">
  <Piece name="start-sky" cls="sky"/>
  <div className="aloft">
    {[[-41,-380,26],[36,-402,20],[13,-356,16],[-10,-420,18],[22,-440,14]].map(([at,y,w],i)=><Piece key={i} name="start-star" cls="twinkle near" y={y} w={w} style={{left:at+'vw',animationDelay:-i*.42+'s'}}/>)}
    <Piece name="start-cloud" cls="drift" y={-254} w={120}/><Piece name="start-cloud" cls="drift late" y={-176} w={92}/>
    <Piece name="start-balloon" cls="balloon near" x={-174} y={-374} w={104}/>
    {[5,4,3,2,1].map(i=><Piece key={i} name="start-puff" cls="puff near" x={153-8-i*3.5} y={60} w={16+i*7} style={{animationDelay:i*.2+'s','--fade':.95-i*.15}}/>)}
    <Piece name="start-rocket" cls="rocket near" x={112} y={-70} w={66}/>
  </div>
  <div className="rise a"><Piece name="start-far" x={-300} y={-178} w={600}/><Piece name="start-wheel" cls="wheel" x={-223} y={-201} w={150}/></div>
  <div className="rise b"><Piece name="start-mid" x={-300} y={-92} w={600}/></div>
  <div className="pop"><Piece name="start-wing" cls="wing near" x={-130} y={-122} w={112}/><Piece name="start-wing" cls="wing other near" x={18} y={-122} w={112}/><Dash x={-108} y={-186} w={216}/></div>
  <div className="rise c"><i/><Piece name="start-near" x={-300} y={-8} w={600}/></div>
</div></div>

/** Dash at home, leaning out of the window. What is outside changes with what you are doing: waving, post, key or letter. */
export const DashHouse=({outside='waving'})=><div className="dashHouse" aria-hidden="true"><div className="yard">
  <Piece name="home-back" x={-380} y={-398} w={760}/>
  {[0,1,2].map(i=><Piece key={i} name="home-puff" cls="smoke" x={70} y={-368} w={26} style={{animationDelay:-i*1.2+'s'}}/>)}
  {[[-94,-338,17],[120,-306,13],[-148,-280,14],[186,-270,16]].map(([x,y,w],i)=><Piece key={i} name="start-star" cls="twinkle" x={x} y={y} w={w} style={{animationDelay:-i*.43+'s'}}/>)}
  <div className="lean"><Dash x={-92} y={-284} w={184}/><Piece name="start-wing" cls={'greet'+(outside==='waving'?' wave':'')} x={41} y={-237} w={74}/></div>
  <Piece name="home-box" x={-110} y={-162} w={220}/>
  {outside==='letter'&&<Piece name="home-flag" cls="appear" x={-129} y={-182} w={34}/>}
  <Piece name="home-post" x={-190} y={-172} w={92}/>
  {outside==='letter'&&<Piece name="home-letter" cls="appear letter" x={-190} y={-190} w={52}/>}
  {outside==='key'&&<Piece name="home-key" cls="appear key" x={89} y={-235} w={62}/>}
</div></div>
