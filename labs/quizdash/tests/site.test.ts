import {test, expect} from 'bun:test'
import {topics as all} from './bank'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import {showsTopic} from '../src/logo-pictures'
import {art} from '../public/art.js'
import {asset} from '../public/lobby.js'
import {fingerprints} from '../scripts/art'

const topics = all.filter(id=>showsTopic('web',id))
const domain = 'https://quizdash.designedbyalok.com'
const files = join(import.meta.dir,'../public')
async function get(path:string) {
  if (process.env.TEST_LIVE) {
    const res = await fetch(domain+path)
    expect(res.status).toBe(200)
    expect(new URL(res.url).pathname).toBe(path)
    return res.text()
  }
  return Bun.file(join(files,path,path.endsWith('/')?'index.html':'')).text()
}

test('a topic the web does not show has no page',()=>{
  for(const id of all) expect([id,existsSync(join(files,'quiz',id,'index.html'))]).toEqual([id,showsTopic('web',id)])
})

test('sitemap, titles, topic links, structured data and share image',async()=>{
  const paths = ['/',...topics.map(k=>'/quiz/'+k+'/')]
  const sitemap = await get('/sitemap.xml')
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
  expect(urls).toEqual(paths.map(path=>domain+path))
  expect(await get('/robots.txt')).toContain('Sitemap: '+domain+'/sitemap.xml')
  const titles = new Set(), descriptions = new Set()
  const html = await Promise.all(paths.map(get))
  html.forEach((source,i)=>{
    const url = domain+paths[i]
    const title=source.match(/<title>([^<]+)<\/title>/)?.[1]
    const description=source.match(/name="description" content="([^"]+)"/)?.[1]
    expect(title).toBeTruthy()
    expect(description).toBeTruthy()
    titles.add(title)
    descriptions.add(description)
    expect(source).toContain('rel="canonical" href="'+url+'"')
    expect(source).toContain('property="og:image" content="'+url+'share.jpg"')
    expect(source).not.toInclude(String.fromCharCode(0x2014))
    const json = source.match(/application\/ld\+json">([^<]+)</)?.[1]
    expect(JSON.parse(json!).url).toBe(url)
    if (i) {
      expect(html[0]).toContain('href="'+paths[i]+'"')
      expect(source).toContain('href="/?topic='+topics[i-1]+'"')
    }
  })
  expect(titles.size).toBe(paths.length)
  expect(descriptions.size).toBe(paths.length)
  if (!process.env.TEST_LIVE) for (const path of paths) {
    expect(Bun.file(join(files,path,'share.jpg')).size).toBeGreaterThan(10000)
  }
  if (process.env.TEST_LIVE) {
    const res = await fetch(domain+'/share.jpg')
    expect(res.headers.get('content-type')).toContain('image/jpeg')
    expect((await res.arrayBuffer()).byteLength).toBeGreaterThan(10000)
  }
},30000)

test('every picture address carries the fingerprint of the current file',async()=>{
  // A failure here means a picture changed after the last build: run bun scripts/art.ts and bun scripts/site.ts.
  expect(await fingerprints()).toEqual(art)
  expect(asset('art/flags/001.webp')).toBe('/art/flags/001.webp?v='+art['flags/001'])
  for(const path of ['/','/quiz/pune/','/quiz/flags/']) {
    const used=[...(await get(path)).matchAll(/(?:src|href)="\/(art\/[^"?]+)(\?v=[0-9a-f]{8})?"/g)]
    // Topic pictures are flat files from scripts/tiles.ts, so every page loads at least one.
    expect(used.length).toBeGreaterThan(0)
    for(const [,file,v] of used) expect('/'+file+v).toBe(asset(file))
  }
})

test('the page has every fixed part its scripts look for',async()=>{
  const page = await get('/')
  // These are read once, when the file loads. A missing one breaks opening a topic or category.
  for (const file of ['app.js','zoom.js']) {
    const source = await Bun.file(join(files,file)).text()
    const ids = [...source.matchAll(/^const .*$/gm)].filter(([line])=>!line.includes('=>')).flatMap(([line])=>[...line.matchAll(/(?:querySelector|\$)\('#([\w-]+)'\)/g)].map(m=>m[1]))
    expect(ids.length).toBeGreaterThan(0)
    for (const id of ids) expect(page,file+' needs #'+id).toContain(`id="${id}"`)
  }
})
