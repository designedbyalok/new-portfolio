import { questionId, questionHash, seenHashes, visible as shown, readPick, isCorrect, points, maxPoints, faster, roundWinner, CLASSIC, ALL_KINDS, type Topic, type Pick, type Dealt } from './questions'
import { difficultyChoice, type DifficultyChoice } from './difficulty'
import type { Bank } from './question-bank'
import { Recall } from './recall'
import { reactions } from '../public/reactions.js'
import { PROTOCOL, MIN_PROTOCOL, AVATARS, REACT_MS, type ExitKind } from './protocol'
import { limiter } from './session'

type Send = (msg: unknown) => void
export interface Client {
  send: Send
  /** From the session. Lets the server recall what this player was already asked. */
  device?: string
  /** Two letters, from the connection. */
  country?: string
  /** How other clients refer to this player, see src/ids.ts. */
  pid?: string
  /** Players they should not meet: blocked by either side. */
  barred?: string[]
  player?: Player
  close?: () => void
  limit?: ReturnType<typeof limiter>
  /** A create waiting for topics to load, or a socket that closed meanwhile. */
  pending?: boolean
  gone?: boolean
}
type Player = {
  name: string, avatar: number, token: string, client?: Client, room: Room,
  away?: number, bot?: boolean, again?: boolean, score: number,
  /** Protocol the player's client speaks; 2 and up can answer the new question formats. */
  v: number
  /** When this player last sent a reaction. */
  reacted?: number
  /** Kept from the client, which is gone after a disconnect. */
  device?: string
  country?: string
  pid?: string
}
/** True when either has blocked the other. */
const barred = (a: Client, b?: Client) => !!(a.device && b?.device && (a.barred?.includes(b.device) || b.barred?.includes(a.device)))
/** Told about every finished match between two people that used the current scoring. */
export type Finished = (topic: string, results: { player?: string, country?: string, name: string, avatar: number, points: number }[]) => void
type Round = Dealt & { picks: (Pick | null)[], winner: number, points?: number[] }
interface Room {
  id: string
  code: string
  topic: Topic | 'mixed'
  size: number
  /** easy, medium, hard, or climb. People only meet others who picked the same one. */
  difficulty: DifficultyChoice
  mode: 'random' | 'private' | 'bot'
  phase: 'waiting' | 'ready' | 'play' | 'reveal' | 'end'
  players: Player[]
  until: number
  botAt: number
  turn: number
  rounds: Round[]
  /** Compact hashes and IDs seen by players in this room so repeats are avoided across matches and rematches. */
  seen: Set<string>
  closed?: boolean
  /** Fetching the next deck. Nobody can join or start the room meanwhile. */
  loading?: boolean
}
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const code = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), v => alphabet[v % 32]).join('')
const duration = 10000

export class Arena {
  rooms = new Map<string, Room>()
  /** Question fetches in flight. */
  pending = new Set<Promise<void>>()
  constructor(private bank: Bank, private now = Date.now, private recall = new Recall(), private finished?: Finished) {}

  /** Resolves once no fetch is in flight. */
  async settled() {
    while (this.pending.size) await Promise.all(this.pending)
  }

  private track(job: Promise<void>) {
    this.pending.add(job)
    job.finally(() => this.pending.delete(job))
  }

  private add(room: Room, client: Client | undefined, name: string, avatar: number, v = PROTOCOL) {
    const player: Player = { name, avatar, token: crypto.randomUUID(), client, room, score: 0, bot: !client, v,
      device: client?.device, country: client?.country, pid: client?.pid }
    room.players.push(player)
    if (client) client.player = player
  }

  /** Apps before protocol 3 draw the score as questions won, so a match with one keeps that scoring for both players. */
  private scored(room: Room) {
    return room.players.every(p => p.bot || p.v >= 3)
  }

  private start(room: Room) {
    if (room.loading) return
    room.loading = true
    for (const q of room.rounds) { room.seen.add(questionId(q)); room.seen.add(questionHash(q)) }
    // A new room knows nothing of earlier ones, and not every app sends what it has seen.
    for (const { client } of room.players) for (const h of this.recall.get(client?.device)) room.seen.add(h)
    // New formats only when every person in the room has an app that can answer them.
    const kinds = room.players.every(p => p.bot || p.v >= 2) ? ALL_KINDS : CLASSIC
    // The room may be gone, or closed after a rematch request, by the time the questions arrive.
    const current = () => this.rooms.get(room.code) === room
    this.track(this.bank.deck(room.topic, room.size, [...room.seen], kinds, room.difficulty).then(questions => {
      room.loading = false
      if (current() && !room.closed) this.play(room, questions)
    }).catch(error => {
      console.error('Could not load questions:', error)
      room.loading = false
      if (current()) this.drop(room, 'busy', 'Questions are not loading right now. Please try again.')
    }))
  }

  private play(room: Room, questions: Dealt[]) {
    room.id = crypto.randomUUID()
    room.rounds = questions.map(q => ({ ...q, picks: [null,null], winner: -1 }))
    for (const q of room.rounds) { room.seen.add(questionId(q)); room.seen.add(questionHash(q)) }
    for (const { client } of room.players) this.recall.add(client?.device, room.rounds.map(questionHash))
    room.turn = 0
    room.phase = 'ready'
    room.until = this.now() + 3200
    for (const p of room.players) { p.again = false; p.score = 0 }
    this.update(room)
  }

  private update(room: Room) {
    const { phase, size, topic, turn, players, id, mode, until } = room
    const q = room.rounds[turn]
    const visible = phase === 'play' || phase === 'reveal'
    const summary = players.map(({name, avatar, score, bot, again, away, pid}) =>
      ({ name, avatar, score, bot, again, away: away != null, pid }))
    players.forEach((p, me) => p.client?.send({
      type: 'state', v: PROTOCOL, id, phase, mode, size, topic, turn, players: summary, me,
      code: room.code, token: p.token, left: until - this.now(),
      locked: visible ? q.picks.map(Boolean) : [],
      preload: phase==='ready' ? room.rounds.flatMap(q=>q.image ? [q.image] : []).sort() : undefined,
      choice: visible ? q.picks[me]?.choice : undefined,
      answered: visible ? Boolean(q.picks[me]) : undefined,
      question: visible ? shown(q) : undefined,
      results: room.rounds.slice(0, turn + Number(phase === 'reveal' || phase === 'end')),
      max: this.scored(room) ? maxPoints(size) : size,
      closed: room.closed
    }))
  }

  private drop(room: Room, kind: ExitKind, reason: string) {
    this.rooms.delete(room.code)
    for (const p of room.players) {
      if (p.client) {
        p.client.player = undefined
        p.client.send({type:'exit', kind, reason, v:PROTOCOL})
      }
    }
  }

  disconnect(client: Client, quit = false) {
    // Quitting or closing while a create waits for topics cancels it.
    client.gone = true
    const p = client.player
    if (!p || p.client !== client) return
    client.player = undefined
    p.client = undefined
    const room = p.room
    if (room.phase === 'end') {
      room.closed = true
      if (room.players.every(other => !other.client)) this.rooms.delete(room.code)
      else this.update(room)
    } else if (quit || room.phase === 'waiting' && room.mode === 'random') {
      this.drop(room, 'opponent-left', 'Your opponent left the match.')
    } else {
      p.away = this.now()
      this.update(room)
    }
  }

  receive(client: Client, raw: string) {
    const fail = (kind: ExitKind, reason: string) => client.send({type:'exit', kind, reason, v:PROTOCOL})
    if (client.limit && !client.limit.take()) {
      if (client.limit.abusive) {
        this.disconnect(client, true)
        fail('rate', 'Too many messages. Please reconnect.')
        client.close?.()
      }
      return
    }
    if (raw.length > 2048) return
    let msg
    try { msg = JSON.parse(raw) } catch { return }
    if (!msg || typeof msg !== 'object') return
    this.handle(client, msg)
  }

  private handle(client: Client, msg: any) {
    const fail = (kind: ExitKind, reason: string) => client.send({type:'exit', kind, reason, v:PROTOCOL})
    if (client.pending) return
    // The web client ships with the server and sends no version. Apps must send v.
    if (msg.v !== undefined && !(Number.isInteger(msg.v) && msg.v >= MIN_PROTOCOL))
      return fail('update', 'Please update Quizdash to keep playing.')
    const player = client.player
    if (!player) {
      const name = String(msg.name || '').trim().slice(0,18) || 'Player'
      const version = Number.isInteger(msg.v) ? msg.v : 1
      const avatar = Number.isInteger(msg.avatar) && msg.avatar >= 0 && msg.avatar < AVATARS ? msg.avatar : 0
      if (msg.action === 'resume') {
        const room = this.rooms.get(msg.code)
        const p = room?.players.find(p => !p.bot && p.token === msg.token)
        if (!p || !room) return fail('unavailable', 'This match is no longer available.')
        if (p.client) p.client.player = undefined
        client.player = p
        p.client = client
        p.away = undefined
        return this.update(room)
      }
      if (msg.action === 'join') {
        const room = this.rooms.get(msg.code)
        if (!room || room.mode !== 'private' || room.phase !== 'waiting' || room.players.length > 1 || !room.players[0].client || barred(client, room.players[0].client))
          return fail('unavailable', 'Room unavailable. Check the code or ask for a new link.')
        if (msg.topic && msg.topic!==room.topic) return fail('mismatch', 'This link no longer matches the room.')
        for (const h of seenHashes(msg.seen)) room.seen.add(h)
        this.add(room,client,name,avatar,version)
        return this.start(room)
      }
      if (msg.action !== 'create') return
      const {mode,topic,size} = msg
      const known = topic === 'mixed' ? true : typeof topic === 'string' ? this.bank.knows(topic) : false
      if (known === undefined) {
        // First create since the server started: load the topics, then handle it again.
        client.pending = true
        client.gone = false
        return this.track(this.bank.ready().then(() => {
          client.pending = false
          if (!client.gone) this.handle(client, msg)
        }).catch(error => {
          console.error('Could not load topics:', error)
          client.pending = false
          fail('busy', 'Questions are not loading right now. Please try again.')
        }))
      }
      const difficulty = difficultyChoice(msg.difficulty)
      if (!['random','private','bot'].includes(mode) || ![5,7,10].includes(size) || !known) return fail('invalid', 'Choose a topic and match length.')
      if (mode === 'random') {
        const matches = [...this.rooms.values()].filter(r => r.phase === 'waiting' &&
          r.mode === mode && r.topic === topic && r.size === size && r.difficulty === difficulty && r.players.length === 1 && r.players[0].client && !barred(client, r.players[0].client))
        if (matches.length) {
          const room = matches[Math.floor(Math.random() * matches.length)]
          this.add(room,client,name,avatar,version)
          return this.start(room)
        }
      }
      if (this.rooms.size >= 500) return fail('busy', 'All rooms are busy. Try again shortly.')
      let key = code()
      while (this.rooms.has(key)) key = code()
      const room: Room = { id: crypto.randomUUID(), code:key, phase:'waiting', mode, topic, size, difficulty,
        turn:0, players:[], rounds:[], seen: new Set(), until:this.now()+600000, botAt:Infinity }
      for (const h of seenHashes(msg.seen)) room.seen.add(h)
      this.rooms.set(key,room)
      this.add(room,client,name,avatar,version)
      if (mode === 'bot') return this.practice(room)
      return this.update(room)
    }

    const {room} = player
    if (msg.action === 'leave') return this.disconnect(client,true)
    if (msg.id !== room.id) return
    if (msg.action === 'practice' && room.phase === 'waiting' && room.mode === 'random' && !room.loading)
      return this.practice(room)
    if (msg.action === 'cancelAgain' && room.phase === 'end' && !room.closed && !room.loading) {
      player.again = false
      return this.update(room)
    }
    if (msg.action === 'again' && room.phase === 'end' && !room.closed && !room.loading) {
      player.again = true
      if (room.players.every(p => p.again || p.bot)) return this.start(room)
      return this.update(room)
    }
    if (msg.action === 'react' && ['play', 'reveal', 'end'].includes(room.phase) && Object.hasOwn(reactions, msg.reaction)) {
      if (this.now() - (player.reacted ?? -Infinity) < REACT_MS) return
      player.reacted = this.now()
      return this.react(room, room.players.indexOf(player), msg.reaction)
    }
    // Only tells the other screen there is a request to look at. The request itself goes through /api/friends.
    if (msg.action === 'friend' && room.phase === 'end') {
      const other = room.players[1 - room.players.indexOf(player)]
      if (this.now() - (player.reacted ?? -Infinity) < REACT_MS) return
      player.reacted = this.now()
      if (other?.client && other.v >= 4 && player.pid && !barred(client, other.client)) other.client.send({ type: 'friend', v: PROTOCOL, id: room.id })
      return
    }
    if (msg.action === 'pick' && room.phase === 'play' && msg.turn === room.turn && this.now() < room.until) {
      const q = room.rounds[room.turn]
      const pick = readPick(q, msg, duration - (room.until - this.now()))
      if (pick) this.pick(room, room.players.indexOf(player), pick)
    }
  }

  private report(room: Room) {
    const [a, b] = room.players
    // Practice is not ranked, and neither is playing yourself in two windows.
    if (room.players.some(p => p.bot) || !this.scored(room) || a.device && a.device === b.device) return
    this.finished?.(room.topic, room.players.map(p => ({ player: p.device, country: p.country, name: p.name, avatar: p.avatar, points: p.score })))
  }

  /** Flashes on the other player's screen. Nothing is stored. */
  private react(room: Room, from: number, reaction: keyof typeof reactions) {
    const other = room.players[1 - from]
    if (other?.client && other.v >= 3) other.client.send({ type: 'react', v: PROTOCOL, id: room.id, from, reaction })
  }

  private practice(room: Room) {
    room.mode = 'bot'
    this.add(room,undefined,'Dash',room.players[0].avatar === 1 ? 0 : 1)
    this.start(room)
  }

  private pick(room: Room, index: number, pick: Pick) {
    const q = room.rounds[room.turn]
    if (q.picks[index] || !pick) return
    q.picks[index] = pick
    // First correct arrival wins, except estimates, which go to the closest guess at reveal.
    if (q.kind !== 'estimate' && q.winner === -1 && isCorrect(q, pick)) q.winner = index
    if (q.picks.every(Boolean)) this.reveal(room)
    else this.update(room)
  }

  private reveal(room: Room) {
    const q = room.rounds[room.turn]
    if (this.scored(room)) {
      q.points = q.picks.map(p => points(q, p, room.turn === room.size - 1))
      q.winner = faster(q, q.picks[0], q.picks[1])
      room.players.forEach((p, i) => { p.score += q.points![i] })
    } else {
      if (q.kind === 'estimate') q.winner = roundWinner(q, q.picks[0], q.picks[1])
      if (q.winner >= 0) room.players[q.winner].score++
    }
    room.phase = 'reveal'
    room.until = this.now() + 2200
    this.update(room)
    if (room.mode === 'bot' && Math.random() < 0.3 && q.picks[0]) {
      const [me, dash] = q.picks.map(p => isCorrect(q, p))
      this.react(room, 1, me && !dash ? 'nice' : !me && dash ? 'cool' : me ? 'wow' : 'think')
    }
  }

  tick() {
    const now = this.now()
    for (const room of this.rooms.values()) {
      if (room.phase !== 'end' && room.players.some(p => p.away != null && now - p.away > 15000)) {
        this.drop(room,'disconnected','A player disconnected. Match cancelled.')
        continue
      }
      if (room.phase === 'play' && now >= room.botAt && now < room.until) {
        room.botAt = Infinity
        this.pick(room, 1, botPick(room.rounds[room.turn], duration - (room.until - now)))
      }
      if (now < room.until || room.loading) continue
      if (room.phase === 'waiting' || room.phase === 'end') {
        this.drop(room,'expired','Room expired.')
      } else if (room.phase === 'play') {
        this.reveal(room)
      } else if (room.phase === 'reveal' && room.turn === room.size - 1) {
        room.phase = 'end'
        room.until = now + 300000
        this.update(room)
        this.report(room)
        if (room.mode === 'bot') this.react(room, 1, 'played')
      } else {
        if (room.phase === 'reveal') room.turn++
        room.phase = 'play'
        room.until = now + duration
        room.botAt = room.mode === 'bot' ? now + 1900 + Math.random()*3700 : Infinity
        this.update(room)
      }
    }
  }
}

/** Dash's answer: right about two times in three, with plausible misses for each format. */
function botPick(q: Round, time: number): Pick {
  const right = Math.random() < 0.65
  switch (q.kind) {
    case 'choice':
    case 'truefalse': {
      const n = q.options.length, key = q.key as number
      return { choice: right ? key : (key + 1 + Math.floor(Math.random() * (n - 1))) % n, time }
    }
    case 'estimate': {
      const range = q.max! - q.min!, key = q.key as number
      const miss = (Math.random() - 0.5) * range * (right ? 0.04 : 0.35)
      const value = Math.min(q.max!, Math.max(q.min!, Math.round((key + miss) / q.step!) * q.step!))
      return { value, time }
    }
    case 'order': {
      const order = [...(q.key as number[])]
      if (!right) { const i = Math.floor(Math.random() * (order.length - 1)); [order[i], order[i + 1]] = [order[i + 1], order[i]] }
      return { order, time }
    }
  }
}
