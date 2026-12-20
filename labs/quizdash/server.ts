import { Arena, type Client } from './src/arena'
import { networkInterfaces } from 'node:os'

export function serve(port = Number(process.env.PORT || 3220)) {
  const arena = new Arena()
  const clock = setInterval(() => arena.tick(), 50)
  clock.unref()
  const server = Bun.serve<Client>({
    port,
    fetch(req, srv) {
      const url = new URL(req.url)
      if (url.pathname === '/lan' && ['localhost','127.0.0.1','[::1]'].includes(url.hostname)) {
        const local = Object.values(networkInterfaces()).flat().find(ip =>
          ip?.family === 'IPv4' && !ip.internal && /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip.address))
        return Response.json({address:local?.address})
      }
      if (url.pathname === '/ws') {
        if (req.headers.has('origin') && req.headers.get('origin') !== url.origin)
          return new Response('Invalid origin', {status:403})
        if (srv.upgrade(req, {data:{send: () => {}}})) return
        return new Response('WebSocket required',{status:426})
      }
      const path = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname
      if (!/^\/[\w.\/-]+$/.test(path) || path.includes('..')) return new Response(null,{status:404})
      const file = Bun.file(import.meta.dir + '/public' + path)
      return new Response(file,{headers:{'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}})
    },
    websocket: {
      idleTimeout: 120, maxPayloadLength: 1024,
      open(ws) { ws.data.send = msg => { ws.send(JSON.stringify(msg)) } },
      message(ws, msg) { arena.receive(ws.data,String(msg)) },
      close(ws) { arena.disconnect(ws.data) }
    }
  })
  return { server, clock }
}
if (import.meta.main) {
  const {server} = serve()
  console.log('Quizdash http://localhost:' + server.port)
  for (const ip of Object.values(networkInterfaces()).flat())
    if (ip?.family === 'IPv4' && !ip.internal) console.log('LAN http://' + ip.address + ':' + server.port)
}
