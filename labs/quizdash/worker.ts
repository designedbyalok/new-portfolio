import { DurableObject } from 'cloudflare:workers'
import { Arena, type Client } from './src/arena'
interface Env {
  ARENA: DurableObjectNamespace<QuizArena>
  ASSETS: Fetcher
}
export default {
  fetch(req: Request, env: Env) {
    if (new URL(req.url).pathname !== '/ws') return env.ASSETS.fetch(req)
    return env.ARENA.get(env.ARENA.idFromName('quizdash')).fetch(req)
  }
}
export class QuizArena extends DurableObject<Env> {
  arena = new Arena()
  clock?: ReturnType<typeof setInterval>
  fetch(req: Request) {
    if (req.headers.get('Upgrade') !== 'websocket') return new Response(null,{status:426})
    if (req.headers.get('Origin') !== new URL(req.url).origin) return new Response(null,{status:403})
    const [browser, socket] = Object.values(new WebSocketPair())
    const client: Client = { send: msg => { if (socket.readyState === 1) socket.send(JSON.stringify(msg)) } }
    socket.accept()
    socket.addEventListener('message', e => {
      if (typeof e.data === 'string') this.arena.receive(client,e.data)
      if (!this.clock && this.arena.rooms.size) {
        this.clock = setInterval(() => {
          this.arena.tick()
          if (!this.arena.rooms.size) {
            clearInterval(this.clock)
            this.clock = undefined
          }
        }, 50)
      }
    })
    const close = () => this.arena.disconnect(client)
    socket.addEventListener('close', close)
    socket.addEventListener('error', close)
    return new Response(null, {status:101,webSocket:browser})
  }
}
