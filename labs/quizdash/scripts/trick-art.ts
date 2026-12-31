// Which pictures a unit's tricks show, so the iPhone app can keep them with the unit and play it without a connection.
// The names are read from the tricks' own code. A name that is also an ordinary word brings a spare picture along, which does no harm.
import {readdir} from 'node:fs/promises'
import {join} from 'node:path'

const root=join(import.meta.dir,'..'),folderOf=(path:string)=>join(root,'public/art',path)
/** Each course keeps its pictures in a folder of its own, named after its path. */
export const trickPictures=async(path='mind')=>['','in/'].reduce(async(all,sub)=>[...await all,...(await readdir(join(folderOf(path),sub))).filter(f=>f.endsWith('.webp')).map(f=>sub+f.slice(0,-5))],Promise.resolve([] as string[]))
/** The part of a unit's code that names pictures: its own file, and Dash's study when it is used. */
async function code(unit:string) {
  const file=Bun.file(join(root,`web/tricks/${unit.replace(/^mind/,'unit')}.js`))
  if(!await file.exists()) return null
  const own=await file.text()
  return /\broom(Of)?\(/.test(own)?own+"'room','clock','kite','plant','lamp','bat'":own
}
export async function trickArt(unit:string):Promise<string[]> {
  const text=await code(unit),path=unit.replace(/\d+$/,'')
  if(text===null) return []
  // A name may be put together from parts: in/wing${colour}, or ${thing}one.
  const starts=[...text.matchAll(/(\w{3,})\$\{/g)].map(m=>m[1]!),ends=[...text.matchAll(/\$\{[^}]*\}(\w{3,})/g)].map(m=>m[1]!)
  return (await trickPictures(path)).filter(name=>{
    const word=name.split('/').at(-1)!
    return new RegExp(`(?<![A-Za-z])${word}(?![A-Za-z0-9])`).test(text)||starts.some(s=>word.startsWith(s)&&word!==s)||ends.some(s=>word.endsWith(s)&&word!==s)
  }).map(name=>`art/${path}/${name}.webp`).sort()
}
