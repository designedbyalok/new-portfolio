// Run with Node from the portfolio checkout, using its installed graphics tools.
import sharp from 'sharp'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {Resvg} from '@resvg/resvg-js'
import satori from 'satori'
const path = fileURLToPath(new URL('../public/',import.meta.url))
const font = async weight => readFile(new URL(`../../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-${weight}-normal.woff`,import.meta.url))
const el=(style,children)=>({type:'div',props:{style:{display:'flex',...style},children}})
const title = await satori(el({width:1200,height:630,flexDirection:'column',justifyContent:'center',paddingLeft:62,color:'white',fontFamily:'Plex'},[
  el({fontWeight:700,fontSize:114,letterSpacing:-8,transform:'skewX(-9deg)'},'Quizdash'),
  el({fontSize:40,letterSpacing:-1.8,fontWeight:500,color:'#ded6ff',paddingLeft:7},'Head-to-head trivia')
]),{width:1200,height:630,fonts:[{name:'Plex',weight:700,data:await font(700)},{name:'Plex',weight:500,data:await font(500)}]})
const logo = await readFile(path+'favicon.svg','utf8')
const overlay=Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="shade"><stop stop-color="#170a38"/><stop offset=".27" stop-color="#170a38" stop-opacity=".97"/><stop offset=".65" stop-color="#170a38" stop-opacity="0"/></linearGradient></defs><rect width="1200" height="630" fill="url(#shade)"/></svg>`)
await sharp(path+'art/duel.webp').resize(1890,630).extract({left:464,top:0,width:1200,height:630})
  .composite([{input:overlay},{input:new Resvg(title).render().asPng()}]).jpeg({quality:93,chromaSubsampling:'4:4:4'}).toFile(path+'share.jpg')
for (const size of [180,192,512]) {
  const icon=Buffer.from(logo.replace('viewBox="0 0 24 24"',`width="${size}" height="${size}" viewBox="-5 -5 34 34"`))
  await sharp(icon).flatten({background:'#190d39'}).png().toFile(path+(size===180?'apple-touch-icon.png':`icon-${size}.png`))
}
