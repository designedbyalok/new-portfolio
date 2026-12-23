import sharp from 'sharp'
import {fileURLToPath} from 'node:url'

const portrait = fileURLToPath(new URL('../public/art/sunny.webp',import.meta.url))

// Full bleed background. Leave rounding and masking to the operating system.
export async function sunshine(width,height,night=false) {
  const icon=width===height
  const size=icon?824:460
  const x=icon?(width-size)/2:666
  const y=icon?(height-size)/2:82
  const colors=icon ? (night?['#39260e','#17120f','#080706']:['#ffed98','#ffba43','#fc6227']) :
    ['#fff9ec','#ffda61','#ff5828']
  const base=Buffer.from(`<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sun" x2="1" y2="${icon?1:0}">
        <stop stop-color="${colors[0]}"/><stop offset="${icon?.55:.57}" stop-color="${colors[1]}"/><stop offset="1" stop-color="${colors[2]}"/>
      </linearGradient>
      <linearGradient id="glass"><stop stop-color="white" stop-opacity=".16"/><stop offset="1" stop-color="#aa3100" stop-opacity=".05"/></linearGradient>
      <radialGradient id="shade"><stop stop-color="#9b2b08" stop-opacity=".60"/><stop offset="1" stop-color="#ce4e16" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#sun)"/>
    ${icon?'':Array.from({length:8},(_,i)=>`<rect x="${480+i*90}" width="90" height="630" fill="url(#glass)"/>`).join('')}
    <ellipse cx="${x+size*.5}" cy="${y+size*.76}" rx="${size*.56}" ry="${size*.38}" fill="url(#shade)"/>
  </svg>`)
  const art=await sharp(portrait).resize(size,size).png().toBuffer()
  const rendered=await sharp(base).composite([{input:art,left:x,top:y}]).png().toBuffer()
  return sharp(rendered).removeAlpha()
}
