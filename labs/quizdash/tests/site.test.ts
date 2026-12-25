import {test, expect} from 'bun:test'
import {topics} from '../src/questions'
import {join} from 'node:path'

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
