const dir = import.meta.dir + '/site'
Bun.serve({port: 3240, async fetch(r) { const p = new URL(r.url).pathname; const f = Bun.file(dir + (p === '/' ? '/index.html' : p.replaceAll('..', ''))); return await f.exists() ? new Response(f, {headers: {'cache-control': 'no-store'}}) : new Response('Not found', {status: 404}) }})
console.log('http://localhost:3240')
