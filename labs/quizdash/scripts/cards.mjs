// Run with Node from the portfolio checkout, using its installed graphics tools.
//   node scripts/cards.mjs [id…]   make every share image, or just these
import sharp from 'sharp'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {Resvg} from '@resvg/resvg-js'
import satori from 'satori'
const path = fileURLToPath(new URL('../public/',import.meta.url))
const font = async weight => readFile(new URL(`../../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-${weight}-normal.woff`,import.meta.url))
const el=(style,children)=>({type:'div',props:{style:{display:'flex',...style},children}})
import {catalog} from '../public/catalog.js'
const fonts=await Promise.all([500,700].map(async weight=>({name:'Plex',weight,data:await font(weight)})))
const only=process.argv.slice(2)
for(const p of catalog.filter(p=>!only.length||only.includes(p.id))) {
  // A photo framed as a square sits whole on the right; wide art fills the card.
  const size=await sharp(path+p.cover).metadata(), square=p.landscape&&size.width===size.height
  const copy=await satori(el({width:1200,height:630,flexDirection:'column',padding:'55px 68px',fontFamily:'Plex',color:'#fff'},[
    el({fontWeight:700,fontSize:52,letterSpacing:-3,transform:'skewX(-9deg)'},'Quizdash'),
    el({flexGrow:1,justifyContent:'center',flexDirection:'column'},[
      el({fontWeight:500,fontSize:32,color:p.color},p.category+'  ·  1v1 trivia'),
      el({fontWeight:700,fontSize:p.title.length>20?68:86,lineHeight:1.04,letterSpacing:-4,width:640,marginTop:10},p.title)
    ]),
    el({fontWeight:500,color:'#e0daff',fontSize:34,letterSpacing:-1},'Challenge a friend')
  ]),{width:1200,height:630,fonts})
  const base=Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><defs>
    <linearGradient id="shade"><stop stop-color="#141026"/><stop offset=".32" stop-color="#141026" stop-opacity=".97"/><stop offset=".82" stop-color="#141026" stop-opacity="0"/></linearGradient>
    <linearGradient id="edge"><stop offset=".475" stop-color="#141026"/><stop offset=".8" stop-color="#141026" stop-opacity="0"/></linearGradient>
    <radialGradient id="glow" cx=".77" cy=".48" r=".65"><stop stop-color="${p.color}" stop-opacity=".42"/><stop offset="1" stop-color="#141026"/></radialGradient>
    </defs><rect width="1200" height="630" fill="url(#${square?'edge':p.landscape?'shade':'glow'})"/></svg>`)
  const picture=await sharp(path+p.cover).resize(square?630:p.landscape?1200:492,p.landscape?630:492).png().toBuffer()
  const art={input:picture,top:p.landscape?0:69,left:square?570:p.landscape?0:656}
  const shade={input:base}
  await sharp({create:{width:1200,height:630,channels:3,background:'#141026'}})
    .composite([...(p.landscape?[art,shade]:[shade,art]),{input:new Resvg(copy).render().asPng()}])
    .jpeg({quality:90,chromaSubsampling:'4:4:4'}).toFile(path+'quiz/'+p.id+'/share.jpg')
}
