// Run with Node from the portfolio checkout, using its installed graphics tools.
import {sunshine} from '../brand/sunshine.mjs'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {Resvg} from '@resvg/resvg-js'
import satori from 'satori'
const path = fileURLToPath(new URL('../public/',import.meta.url))
const font = async weight => readFile(new URL(`../../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-${weight}-normal.woff`,import.meta.url))
const el=(style,children)=>({type:'div',props:{style:{display:'flex',...style},children}})
const title = await satori(el({width:1200,height:630,flexDirection:'column',justifyContent:'center',paddingLeft:62,color:'#2a180a',fontFamily:'Plex'},[
  el({fontWeight:700,fontSize:114,letterSpacing:-8,transform:'skewX(-9deg)'},'Quizdash'),
  el({fontSize:40,letterSpacing:-1.8,fontWeight:500,color:'#653311',paddingLeft:7},'Head-to-head trivia')
]),{width:1200,height:630,fonts:[{name:'Plex',weight:700,data:await font(700)},{name:'Plex',weight:500,data:await font(500)}]})
const scene=await sunshine(1200,630)
await scene.composite([{input:new Resvg(title).render().asPng()}]).jpeg({quality:93,chromaSubsampling:'4:4:4'}).toFile(path+'share.jpg')
await import('../brand/icon.mjs')
