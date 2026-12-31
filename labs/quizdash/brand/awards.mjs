import {readFile,writeFile} from 'node:fs/promises'
import {Resvg} from '@resvg/resvg-js'
import sharp from 'sharp'
const data=await readFile('brand/awards.json','utf8')
const ios='ios/Quizdash/Resources/'
await writeFile(ios+'awards.json',data)
// Only the tiers come from here. The rest of public/awards.js is written by hand, so it must survive a build.
const file='public/awards.js',code=await readFile(file,'utf8'),block=/^export const tiers=\[[\s\S]*?^\]\n/m
if(!block.test(code))throw new Error(file+' has no list of tiers to replace')
await writeFile(file,code.replace(block,()=>'export const tiers='+data.trim()+'\n'))
const shapes={
 bolt:'<path d="M299 99 139 276 Q131 288 146 288 H226 L200 388 Q199 405 214 392 L371 204 Q378 193 362 193 H286 L313 107 Q317 91 299 99Z"/>',
 spark:'<path d="M256 91 Q281 223 407 248 Q282 270 256 402 Q229 271 105 248 Q230 222 256 91Z"/><path d="M360 109Q366 143 400 149Q366 156 360 190Q352 156 320 149Q352 142 360 109Z"/>',
 orbit:'<circle cx="256" cy="246" r="96"/><ellipse cx="256" cy="246" rx="170" ry="48" fill="none" stroke-width="17" transform="rotate(-32 256 246)"/><circle cx="145" cy="145" r="16"/>',
 crown:'<path d="M108 181 191 229 256 135 321 229 404 181 362 315 150 315Z M158 343H354L343 367H169Z"/><circle cx="256" cy="104" r="13"/>'}
for(const {xp,symbol,color} of JSON.parse(data)){
  const svg=`<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <defs>
   <linearGradient id="steel" x1="0" y1="0" x2=".84" y2="1">
   ${['#281d35','#fff','#ac92ac','#fff','#fef1d4','#766677','#2a2032','#fff','#a5968e','#fff','#493442','#e9d4a1'].map((c,i)=>`<stop offset="${i/11}" stop-color="${c}"/>`).join('')}
   </linearGradient>
   <linearGradient id="pearl" x2=".68" y2="1"><stop stop-color="white"/><stop offset=".45" stop-color="#fff5dc"/><stop offset=".51" stop-color="#bcacc0"/><stop offset=".96" stop-color="#fff"/></linearGradient>
   <radialGradient id="enamel" cx=".35" cy=".14" r=".92"><stop stop-color="#fff" stop-opacity=".65"/><stop offset=".46" stop-color="#fff" stop-opacity=".03"/><stop offset=".85" stop-color="#27032b" stop-opacity=".56"/><stop offset=".98" stop-color="white" stop-opacity=".2"/></radialGradient>
   <path id="hex" d="M235 27 Q256 15 277 27 L437 119Q458 132 458 156V349Q458 374 436 387L277 478Q256 490 235 478L76 387Q54 374 54 349V156Q54 132 75 119Z"/>
  </defs>
  <g stroke-linejoin="round">
   <use href="#hex" transform="translate(0 7)" fill="#544351" stroke="url(#steel)" stroke-width="19"/>
   <use href="#hex" fill="${color}" stroke="url(#steel)" stroke-width="18"/>
   <use href="#hex" fill="url(#enamel)" stroke="white" stroke-opacity=".72" stroke-width="3" transform="translate(12.8 12.8) scale(.95)"/>
   <circle cx="256" cy="252" r="175" fill="${color}" stroke="url(#steel)" stroke-width="7"/>
   <circle cx="256" cy="252" r="170" fill="url(#enamel)"/>
   <path d="M91 211 A170 170 0 0 1 399 161 Q256 128 91 267Z" fill="#fff" opacity=".16"/>
   <g transform="translate(0 10)" fill="#110333" stroke="#180629" opacity=".52" stroke-width="8">${shapes[symbol]}</g>
   <g fill="url(#pearl)" stroke="url(#steel)" stroke-width="9">${shapes[symbol]}</g>
  </g></svg>`
  const png=new Resvg(svg).render().asPng()
  await writeFile(ios+'award-'+xp+'.png',png)
  await sharp(png).webp({quality:94}).toFile('public/art/award-'+xp+'.webp')
}
