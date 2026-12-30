import {describe,expect,test} from 'bun:test'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {addRecent,findTopics,near} from '../public/search.js'
import {title,topics} from '../public/lobby.js'
import {Topics,ideas} from '../web/home.jsx'
import {Welcome} from '../web/me.jsx'
import {AccountPanel} from '../web/account.jsx'
import {Ask} from '../web/ask.jsx'

const profile = {name:'Player',avatar:0,saved:[],stats:{},topics:{}}
const html = (part:any,props:any) => renderToStaticMarkup(createElement(part,props))
const pictures = (markup:string) => [...markup.matchAll(/src="\/?(art\/scenes\/[^"?]+)/g)].map(m=>m[1]!)

describe('search',()=>{
  test('the name itself comes first, then names that start with it',()=>{
    for(const id of topics) expect(title(findTopics(title(id))[0])).toBe(title(id))
    expect(title(findTopics('cricket')[0])).toBe('Cricket')
  })
  test('words can come in any order, and accents and case do not matter',()=>{
    expect(findTopics('CUPS cricket').map(title)).toContain('Cricket World Cups')
    expect(findTopics('crícket')).toEqual(findTopics('cricket'))
  })
  test('a slip or two still finds the topic, but a different word does not',()=>{
    expect(findTopics('crickt').map(title)).toContain('Cricket')
    expect(near('geografy','geography')).toBe(true)
    expect(near('chess','cheese')).toBe(true)
    expect(near('music','movie')).toBe(false)
    expect(findTopics('zxqwv')).toEqual([])
    expect(findTopics('  ')).toEqual([])
  })
  test('recent topics are newest first, once each, and eight at most',()=>{
    const list = topics.slice(0,10).reduce((l:string[],id:string)=>addRecent(l,id),[])
    expect(list).toHaveLength(8)
    expect(addRecent(list,list[5])[0]).toBe(list[5])
    expect(new Set(addRecent(list,list[5])).size).toBe(8)
  })
  test('the ideas are eight topics, never one you just looked for, and change by the day',()=>{
    const day = ideas({today:'2026-12-30'})
    expect(day).toHaveLength(8)
    expect(ideas({today:'2026-12-31'})).not.toEqual(day)
    expect(ideas({today:'2026-12-30',seen:day}).some((id:string)=>day.includes(id))).toBe(false)
  })
  test('the field stays on the page, and nothing found says so',()=>{
    expect(html(Topics,{profile,searching:true,recent:[],likes:[],today:'2026-12-30'})).toContain('Try These')
    expect(html(Topics,{profile,q:'zxqwv',recent:[]})).toContain('Nothing called')
  })
})

describe('the first run',()=>{
  test('has five steps, each with a way on and a way back',()=>{
    for(let step=0;step<5;step++) {
      const page = html(Welcome,{profile,step,likes:[]})
      expect(page).toContain(`data-do="step:${step+1}"`)
      if(step) expect(page).toContain(`data-do="step:${step-1}"`)
    }
  })
  test('choosing what you like is optional',()=>{
    expect(html(Welcome,{profile,step:3,likes:[]})).toContain('Skip')
    expect(html(Welcome,{profile,step:3,likes:['Movies']})).toContain('Continue')
  })
})

describe('Dash’s scenes',()=>{
  test('every picture they use is there',()=>{
    const used = [html(Welcome,{profile,step:0}),html(AccountPanel,{}),html(AccountPanel,{start:'email'}),...['sad','think','wow'].map(face=>html(Ask,{face,title:'?',note:''}))].flatMap(pictures)
    expect(used.length).toBeGreaterThan(15)
    for(const file of new Set(used)) expect(existsSync(join(import.meta.dir,'../public',file)),file).toBe(true)
  })
  test('a question has two answers, and news has one',()=>{
    expect(html(Ask,{title:'Sign out?',note:'',yes:'Sign out',no:'Stay',act:'logoutConfirmed'})).toMatch(/logoutConfirmed.*Sign out.*close.*Stay/)
    expect(html(Ask,{title:'Match ended',note:''}).match(/<button/g)).toHaveLength(1)
  })
})
