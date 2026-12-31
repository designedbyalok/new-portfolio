// The new-style course, on the app's own screens: bun prototypes/learn-mind/server.ts, then open localhost:3246
// A file here wins; anything else comes from the app's public folder.
import {join} from 'node:path'
const here = import.meta.dir, app = join(here, '../../public')

/** The app doesn't know this course yet, so its colours and pictures are added while bundling. web/learn.jsx itself is not changed. */
const course = { name: 'course', setup(build: any) {
  build.onLoad({ filter: /web\/learn\.jsx$/ }, async ({ path }: { path: string }) => {
    const code = await Bun.file(path).text()
    if (!code.includes('const looks={')) throw new Error('web/learn.jsx has changed: no looks to add to')
    return { loader: 'jsx', contents: code.replace('const looks={', "const looks={\n  mind:{family:'Science',art:'psychology',units:['psychology','odd-one-out','money','sherlock-holmes','football','tea-coffee']},") + '\nexport {Why}\n' }
  })
} }
async function shell() {
  const pack = Bun.hash(await Bun.file(app + '/live-bird.qdb').arrayBuffer()).toString(36)
  const built = await Bun.build({ entrypoints: [here + '/shell.jsx'], target: 'browser', minify: true, external: ['/live-bird.js*'], plugins: [course],
    define: { 'process.env.NODE_ENV': '"production"', 'process.env.LIVE_BIRD': '"/live-bird.js"', 'process.env.LIVE_BIRD_PACK': JSON.stringify('/live-bird.qdb?v=' + pack) } })
  if (!built.success) throw new AggregateError(built.logs)
  return built.outputs[0].text()
}
let bundle = shell()
bundle.catch(e => console.error(e))

Bun.serve({ port: Number(process.env.PORT || 3246), hostname: '127.0.0.1', async fetch(r) {
  const url = new URL(r.url)
  let path = decodeURIComponent(url.pathname)
  if (path.includes('..')) return new Response('', { status: 404 })
  if (path === '/') path = '/index.html'
  if (path === '/shell.js') {
    if (url.searchParams.has('fresh')) bundle = shell()
    return new Response(await bundle, { headers: { 'content-type': 'text/javascript', 'cache-control': 'no-cache' } })
  }
  // The page the iPhone app plays tricks in, with phone.js standing in for the app.
  if (path === '/phone') return new Response((await Bun.file(here + '/../../ios/Quizdash/Resources/learn-trick.html').text()).replace('<body>', '<body><script src="/phone.js"></script>'), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' } })
  if (path.startsWith('/phone/')) return new Response(Bun.file(app + '/content/learn/v1/' + path.slice(7)), { headers: { 'cache-control': 'no-cache' } })
  const mine = Bun.file(here + path), theirs = Bun.file(app + path), file = await mine.exists() ? mine : theirs
  return await file.exists() ? new Response(file, { headers: { 'cache-control': 'no-cache' } }) : new Response('Not found', { status: 404 })
} })
