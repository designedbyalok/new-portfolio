import {test,expect} from 'bun:test'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {History} from '../web/profile.jsx'

const bird={v:1}, person=(name:string,score:number)=>({name,score,avatar:bird})
const match=(id:string,players:any[])=>({id,topic:'chess',mode:'bot',me:0,players,date:Date.now(),results:[]})
test('a solo game sits in Matches beside a duel, with points and no winner',()=>{
  const html=renderToStaticMarkup(React.createElement(History,{profile:{history:[match('a',[person('Ada',70)]),match('b',[person('Ada',70),person('Bo',50)])]}} as any))
  expect(html).toContain('Solo ·')
  expect(html).toContain('<b>70</b><small>points</small>')
  expect(html).toContain('70–50')
  expect(html.match(/Won<|Lost<|Draw</g)).toEqual(['Won<'])
})
