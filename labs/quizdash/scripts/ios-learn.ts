// Writes what Learn needs inside the iPhone app: its rules, the list of courses for a first launch without a connection,
// and the pictures on its own screens. Units are downloaded when one is opened. Run after scripts/learn.ts: bun scripts/ios-learn.ts
import {join} from 'node:path'

const root=join(import.meta.dir,'..'),app=join(root,'ios/Quizdash/Resources')
export async function rules() {
  const built=await Bun.build({entrypoints:[join(root,'web/ios-learn.js')],target:'browser',format:'iife',minify:true})
  if(!built.success)throw new AggregateError(built.logs)
  return built.outputs[0]!.text()
}
if(import.meta.main) {
  await Bun.write(join(app,'learn-rules.js'),await rules())
  await Bun.write(join(app,'learn-index.json'),Bun.file(join(root,'public/content/learn/v1/index.json')))
  await Bun.write(join(app,'pose-names.json'),Bun.file(join(root,'content/pose-names.json')))
  await Bun.write(join(app,'learn-courses.json'),Bun.file(join(root,'content/learn/courses.json')))
  const poses=join(root,'public/art/yoga-poses')
  for(const file of new Bun.Glob('*.webp').scanSync(join(poses,'cut')))await Bun.write(join(app,'Art/pose-cut-'+file),Bun.file(join(poses,'cut',file)))
  // The three on the course's card: keep in step with poseStrip in web/learn.jsx.
  for(const id of ['017','034','041'])await Bun.write(join(app,`Art/pose-${id}.webp`),Bun.file(join(poses,id+'.webp')))
  await Bun.write(join(app,'Art/dash-3d.webp'),Bun.file(join(root,'public/art/dash-3d.webp')))
  console.log('Wrote the Learn rules, course list and pictures for the iPhone app')
}
