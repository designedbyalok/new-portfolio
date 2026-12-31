// Writes what Learn needs inside the iPhone app: its rules, the list of courses for a first launch without a connection,
// and the pictures on its own screens. Units are downloaded when one is opened. Run after scripts/learn.ts: bun scripts/ios-learn.ts
import {join} from 'node:path'
import {palette,paint} from '../web/shapes.js'

const root=join(import.meta.dir,'..'),app=join(root,'ios/Quizdash/Resources')
export async function rules() {
  const built=await Bun.build({entrypoints:[join(root,'web/ios-learn.js')],target:'browser',format:'iife',minify:true})
  if(!built.success)throw new AggregateError(built.logs)
  return built.outputs[0]!.text()
}
const styles=['styles','crayon','game','home','edge-to-edge','parked','tricks']
const mark=(cut:string)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><mask id="m"><path fill="#fff" d="M0 0h24v24H0z"/><path d="${cut}" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></mask><circle cx="12" cy="12" r="11" mask="url(#m)"/></svg>`)}")`
/** The answer card as the app draws it (Why in LessonView.swift): a filled mark and the yellow button. */
const card=`.why h2 svg{display:none} .why h2::before{content:'';width:22px;height:22px;background:currentColor;-webkit-mask:var(--mark) center/contain no-repeat} .why.right{--mark:${mark('m7.5 12.5 3 3 6-6.5')}} .why.missed{--mark:${mark('m8.5 8.5 7 7m0-7-7 7')}} .why.missed h2{color:#c4283c} .arena .why .pill.primary{min-height:56px;font-size:20px;font-weight:700;background:#ffc93a;color:#15141a;box-shadow:0 5px 0 #e08a12}`
/** The page that plays the tricks (web/ios-trick.js), in one file: the site's own styles, with the phone's font. */
export async function tricks() {
  const built=await Bun.build({entrypoints:[join(root,'web/ios-trick.js')],target:'browser',format:'iife',minify:true})
  if(!built.success)throw new AggregateError(built.logs)
  let css=(await Promise.all(styles.map(name=>Bun.file(join(root,`public/${name}.css`)).text()))).join('\n').replace(/@font-face\{[^}]*\}/g,'')
  for(const [,file] of css.matchAll(/url\((\/art\/mind\/[\w.]+\.svg)\)/g))css=css.replace(file!,'data:image/svg+xml;base64,'+Buffer.from(await Bun.file(join(root,'public',file!)).arrayBuffer()).toString('base64'))
  css+='\n:root{font-family:-apple-system,system-ui;background:none!important;--e2e-height:100vh;--safe-t:0px} body{background:none!important;min-height:0} #root{padding:0} .arena.play{padding:4px 20px calc(16px + var(--safe-b));max-width:600px}\n'+card
  return `<!doctype html>
<html lang="en" data-view="match" data-tint>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no"><title>Quizdash</title>
<style>${css}</style></head>
<body><div id="root"><div class="arena play"><main class="battle lesson" tabindex="-1"><div class="battleMiddle" id="mind"></div></main></div></div>
<script>${(await built.outputs[0]!.text()).replaceAll('</script','<\\/script')}</script></body>
</html>
`
}
/** The colours of each family of topics, as the page takes them. */
export const colours=()=>JSON.stringify(Object.fromEntries(Object.keys(palette).map(name=>[name,paint(name)])))
if(import.meta.main) {
  await Bun.write(join(app,'learn-trick.html'),await tricks())
  await Bun.write(join(app,'learn-colours.json'),colours())
  await Bun.write(join(app,'learn-rules.js'),await rules())
  await Bun.write(join(app,'learn-index.json'),Bun.file(join(root,'public/content/learn/v1/index.json')))
  await Bun.write(join(app,'pose-names.json'),Bun.file(join(root,'content/pose-names.json')))
  await Bun.write(join(app,'learn-courses.json'),Bun.file(join(root,'content/learn/courses.json')))
  const poses=join(root,'public/art/yoga-poses')
  for(const file of new Bun.Glob('*.webp').scanSync(join(poses,'cut')))await Bun.write(join(app,'Art/pose-cut-'+file),Bun.file(join(poses,'cut',file)))
  // The three on the course's card: keep in step with poseStrip in web/learn.jsx.
  for(const id of ['017','034','041'])await Bun.write(join(app,`Art/pose-${id}.webp`),Bun.file(join(poses,id+'.webp')))
  // A course with a drawing of its own (`image` in web/learn.jsx), under the name LearnLook gives it.
  await Bun.write(join(app,'Art/tile-course-big.webp'),Bun.file(join(root,'public/art/big/machine.webp')))
  await Bun.write(join(app,'Art/dash-3d.webp'),Bun.file(join(root,'public/art/dash-3d.webp')))
  console.log('Wrote the Learn rules, course list and pictures for the iPhone app')
}
