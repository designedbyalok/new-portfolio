// Generate the iOS and web asset catalogs from the same full-bleed master.
import sharp from 'sharp'
import {fileURLToPath} from 'node:url'
const base=fileURLToPath(new URL('../',import.meta.url))
const ios=base+'ios/Quizdash/',assets=ios+'Assets.xcassets/',web=base+'public/'
import {sunshine} from './sunshine.mjs'
const day=await sunshine(1024,1024), night=await sunshine(1024,1024,true)
const master=sharp(base+'brand/dash.png').removeAlpha().resize(1024,1024)
for(const [key,params] of Object.entries({
  light:{}, dark:{}, tinted:{saturation:0}, Midnight:{brightness:0.62,hue:-20},
  Violet:{hue:325},Mint:{hue:240},Candy:{hue:41},Mono:{saturation:0}
})){
  const primary=key===key.toLowerCase()
  const source=primary?(key==='light'?day:night):master
  const img=await source.clone().modulate(params).png().toBuffer()
  await sharp(img).png().toFile(assets+(primary?'AppIcon.appiconset/icon-'+key:'AppIcon-'+key+'.appiconset/icon')+'.png')
  if(!primary||key==='light') await sharp(img).resize(180).toFile(ios+'Resources/IconPreviews/icon-'+(primary?'sunshine':key.toLowerCase())+'.png')
}
for(const n of [64,180,192,512])
  await day.clone().resize(n,n).toFile(web+(n===64?'favicon':n===180?'apple-touch-icon':'icon-'+n)+'.png')
