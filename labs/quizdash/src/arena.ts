import { clockOf, questionId, questionHash, seenHashes, visible as shown, readPick, isCorrect, points, maxPoints, faster, roundWinner, CLASSIC, ALL_KINDS, type Topic, type Pick, type Dealt } from './questions'
import { answersOf, type Answer } from './question-stats'
import { difficultyChoice, type Difficulty, type DifficultyChoice } from './difficulty'
import type { Bank } from './question-bank'
import { HIDDEN, showsTopic, type Platform } from './logo-pictures'
import { Recall } from './recall'
import { characters, pack, recolor, tidy, unpack } from '../public/looks.js'
import { reactions } from '../public/reactions.js'
import { PROTOCOL, MIN_PROTOCOL, AVATARS, REACT_MS, PARTY, TEAM, PARTY_AWAY_MS, LAG_SPARE, LAG_MAX, TRIP_SPARE, TRIP_MAX, type ExitKind } from './protocol'
import { limiter } from './session'

type Send = (msg: unknown) => void
export interface Client {
  send: Send
  /** From the session. Lets the server recall what this player was already asked. */
  device?: string
  /** Two letters, from the connection. */
  country?: string
  /** Website or app, from the connection. */
  platform?: Platform
  /** How other clients refer to this player, see src/ids.ts. */
  pid?: string
  /** Players they should not meet: blocked by either side. */
  barred?: string[]
  player?: Player
  close?: () => void
  limit?: ReturnType<typeof limiter>
  /** How long a message there and back takes, once the client has asked for the time. */
  rtt?: number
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
  barred?: string[]
  /** Parties only: a number that stays the same while others come and go. */
  seat?: number
  /** Parties only: how they appear, so two people never look the same. */
  look?: { name: string, avatar: number }
  /** 0 or 1 when the party plays in teams. */
  team?: number
  /** Left during a game. Their place in the picks stays. */
  left?: boolean
}
/** True when either has blocked the other. */
const barred = (a: Client, b?: { device?: string, barred?: string[] }) => !!(a.device && b?.device && (a.barred?.includes(b.device) || b.barred?.includes(a.device)))
/** Told about every finished match between two people that used the current scoring. */
export type Finished = (topic: string, results: { player?: string, country?: string, name: string, avatar: number, points: number }[]) => void
/** Told how the people in a finished game answered each question. */
export type Answered = (answers: Answer[]) => void
/** Told who finished any game, practice included. */
export type Played = (players: string[]) => void
type Round = Dealt & { picks: (Pick | null)[], winner: number, points?: number[] }
interface Room {
  id: string
  code: string
  topic: Topic | 'mixed'
  size: number
  /** easy, medium, hard, or climb. People only meet others who picked the same one. */
  difficulty: DifficultyChoice
  mode: 'random' | 'private' | 'bot' | 'party' | 'solo'
  /** Solo only: see Solo below. */
  solo?: Solo
  /** When everyone's screen shows the current phase. */
  at?: number
  /** Parties only. */
  teams?: boolean
  seats?: number
  /** Devices the host removed. */
  removed?: Set<string>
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
/**
 * Playing alone. The next question is picked after each answer: two right in a row step up a level,
 * a miss steps down, and two misses in a row go back to easy. `pool` holds a match's worth at every level.
 */
type Solo = { level: Difficulty, run: number, misses: number, timed: boolean, pool: Record<Difficulty, Dealt[]> }
const LEVELS: Difficulty[] = ['easy', 'medium', 'hard']
/** With the clock off, a question still closes after this long, so a forgotten game ends. */
export const UNTIMED_MS = 300000
/** With the clock off there is no speed to reward: every right answer scores this, and the last one double. */
export const CALM_POINTS = 10
/** A solo player can step away this long before the game closes. Nobody else is waiting. */
export const SOLO_AWAY_MS = 120000
/** The level after an answer. */
export function soloStep(solo: { level: Difficulty, run: number, misses: number }, right: boolean) {
  const at = LEVELS.indexOf(solo.level)
  if (right) {
    solo.misses = 0
    if (++solo.run >= 2) { solo.run = 0; solo.level = LEVELS[Math.min(2, at + 1)] }
  } else {
    solo.run = 0
    solo.level = ++solo.misses >= 2 ? 'easy' : LEVELS[Math.max(0, at - 1)]
  }
}
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const code = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), v => alphabet[v % 32]).join('')

export class Arena {
  rooms = new Map<string, Room>()
  /** Question fetches in flight. */
  pending = new Set<Promise<void>>()
  constructor(private bank: Bank, private now = Date.now, private recall = new Recall(), private finished?: Finished, private played?: Played, private answered_?: Answered) {}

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
      device: client?.device, country: client?.country, pid: client?.pid, barred: client?.barred }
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
    const { solo } = room
    const deal = solo
      ? Promise.all(LEVELS.map(level => this.bank.deck(room.topic, room.size, [...room.seen], kinds, level))).then(decks => {
          LEVELS.forEach((level, i) => { solo.pool[level] = decks[i] })
          solo.run = solo.misses = 0
          room.rounds = []
          return [this.draw(room)!]
        })
      : this.bank.deck(room.topic, room.size, [...room.seen], kinds, room.difficulty)
    this.track(deal.then(questions => {
      room.loading = false
      if (!current() || room.closed) return
      // Someone may have left the party meanwhile.
      if (room.mode === 'party' && !this.canBegin(room)) return this.lobby(room)
      this.play(room, questions)
    }).catch(error => {
      console.error('Could not load questions:', error)
      room.loading = false
      if (current()) this.drop(room, 'busy', 'Questions are not loading right now. Please try again.')
    }))
  }

  /** Solo: an unused question at the player's level, or the nearest level that has one. */
  private draw(room: Room): Dealt | undefined {
    const solo = room.solo!, used = new Set(room.rounds.map(questionId)), at = LEVELS.indexOf(solo.level)
    for (const level of [...LEVELS].sort((a, b) => Math.abs(LEVELS.indexOf(a) - at) - Math.abs(LEVELS.indexOf(b) - at))) {
      const q = solo.pool[level].find(q => !used.has(questionId(q)))
      if (q) return q
    }
  }

  /**
   * Starts a phase at one moment for everyone, just after the slowest player should have heard of it.
   * Nobody waits when there is nobody to keep in step with.
   */
  private begin(room: Room, phase: Room['phase'], ms: number) {
    const trips = room.players.flatMap(p => p.client ?? []), known = trips.flatMap(c => c.rtt ?? [])
    const lag = trips.length > 1 && known.length ? Math.min(LAG_MAX, Math.ceil(Math.max(...known) / 2) + LAG_SPARE) : 0
    room.phase = phase
    room.at = this.now() + lag
    room.until = room.at + ms
  }

  /** How long an answer from this player may have been on its way. */
  private trip(client?: Client) { return client?.rtt === undefined ? 0 : Math.min(TRIP_MAX, client.rtt + TRIP_SPARE) }

  private play(room: Room, questions: Dealt[]) {
    room.id = crypto.randomUUID()
    room.rounds = questions.map(q => ({ ...q, picks: room.players.map(() => null), winner: -1 }))
    for (const q of room.rounds) { room.seen.add(questionId(q)); room.seen.add(questionHash(q)) }
    for (const { client } of room.players) this.recall.add(client?.device, room.rounds.map(questionHash))
    room.turn = 0
    this.begin(room, 'ready', 3200)
    for (const p of room.players) {
      p.again = false
      p.score = 0
      // A phone that was away in the lobby gets the usual time to come back.
      if (p.away != null) p.away = this.now()
    }
    this.update(room)
  }

  private update(room: Room) {
    const { phase, size, topic, turn, players, id, mode, until } = room
    const q = room.rounds[turn]
    const visible = phase === 'play' || phase === 'reveal'
    const party = mode === 'party'
    const summary = players.map(({name, avatar, score, bot, again, away, pid, look, seat, team, left}) =>
      ({ name, avatar, score, bot, again, away: away != null, pid, ...(party && { ...look, seat, team, left }) }))
    players.forEach((p, me) => p.client?.send({
      type: 'state', v: PROTOCOL, id, phase, mode, size, topic, turn, players: summary, me,
      code: room.code, token: p.token, left: until - this.now(),
      ...(phase !== 'waiting' && { at: room.at, until }),
      locked: visible ? q.picks.map(Boolean) : [],
      preload: phase==='ready' ? (room.solo ? Object.values(room.solo.pool).flat() : room.rounds).flatMap(q=>q.image ? [q.image] : []).sort() : undefined,
      choice: visible ? q.picks[me]?.choice : undefined,
      answered: visible ? Boolean(q.picks[me]) : undefined,
      question: visible ? shown(q) : undefined,
      results: room.rounds.slice(0, turn + Number(phase === 'reveal' || phase === 'end')),
      max: room.solo?.timed === false ? CALM_POINTS * (size + 1) : this.scored(room) ? maxPoints(size) : size,
      closed: room.closed,
      ...(room.solo && { solo: { level: visible ? q.difficulty : room.solo.level, next: room.solo.level, timed: room.solo.timed } }),
      ...(party && { host: this.host(room), teams: !!room.teams })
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
    if (room.mode === 'party') {
      if (quit) return this.depart(room, p)
      p.away = this.now()
      return this.update(room)
    }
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
    if (msg.action === 'sync') {
      if (!Number.isFinite(msg.t)) return
      if (Number.isFinite(msg.rtt) && msg.rtt >= 0) client.rtt = msg.rtt
      return client.send({ type: 'sync', t: msg.t, now: this.now() })
    }
    if (client.pending) return
    // The web client ships with the server and sends no version. Apps must send v.
    if (msg.v !== undefined && !(Number.isInteger(msg.v) && msg.v >= MIN_PROTOCOL))
      return fail('update', 'Please update Quizdash to keep playing.')
    const player = client.player
    if (!player) {
      const name = String(msg.name || '').trim().slice(0,18) || 'Player'
      const version = Number.isInteger(msg.v) ? msg.v : 1
      const avatar = tidy(msg.avatar)
      if (msg.action === 'resume') {
        const room = this.rooms.get(msg.code)
        const p = room?.players.find(p => !p.bot && !p.left && p.token === msg.token)
        if (!p || !room) return fail('unavailable', 'This match is no longer available.')
        if (p.client) p.client.player = undefined
        client.player = p
        p.client = client
        p.away = undefined
        return this.update(room)
      }
      if (msg.action === 'join') {
        const room = this.rooms.get(msg.code)
        if (room && !showsTopic(client.platform ?? 'web', room.topic)) return fail('unavailable', HIDDEN)
        if (room?.mode === 'party') {
          if (version < 5) return fail('update', 'This is a party. Update Quizdash to join it.')
          if (client.device && room.removed?.has(client.device)) return fail('removed', 'The host removed you from this party.')
          if (room.players.some(p => barred(client, p))) return fail('unavailable', 'Room unavailable. Check the code or ask for a new link.')
          if (room.phase !== 'waiting' || room.loading) return fail('playing', 'This party is in the middle of a game. Try again when it ends.')
          if (room.players.length >= this.capacity(room)) return fail('unavailable', 'This party is full.')
          for (const h of seenHashes(msg.seen)) room.seen.add(h)
          this.enter(room, client, name, avatar, version)
          room.until = this.now() + 600000
          return this.update(room)
        }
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
      if (known && !showsTopic(client.platform ?? 'web', topic)) return fail('unavailable', HIDDEN)
      const difficulty = difficultyChoice(msg.difficulty)
      if (!['random','private','bot','party','solo'].includes(mode) || ![5,7,10].includes(size) || !known) return fail('invalid', 'Choose a topic and match length.')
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
      if (mode === 'party') {
        room.teams = msg.teams === true
        this.enter(room, client, name, avatar, version)
        return this.update(room)
      }
      this.add(room,client,name,avatar,version)
      if (mode === 'solo') {
        // The level they reached last time on this topic, if the app remembers it.
        room.solo = { level: LEVELS.includes(msg.level) ? msg.level : 'easy', run: 0, misses: 0, timed: msg.timed !== false, pool: { easy: [], medium: [], hard: [] } }
        return this.start(room)
      }
      if (mode === 'bot') return this.practice(room)
      return this.update(room)
    }

    const {room} = player
    if (msg.action === 'leave') return this.disconnect(client,true)
    if (msg.id !== room.id) return
    if (room.mode === 'party' && this.party(room, player, msg)) return
    if (msg.action === 'practice' && room.phase === 'waiting' && room.mode === 'random' && !room.loading)
      return this.practice(room)
    if (msg.action === 'cancelAgain' && room.mode !== 'party' && room.phase === 'end' && !room.closed && !room.loading) {
      player.again = false
      return this.update(room)
    }
    if (msg.action === 'again' && room.mode !== 'party' && room.phase === 'end' && !room.closed && !room.loading) {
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
    if (msg.action === 'friend' && room.mode !== 'party' && room.phase === 'end') {
      const other = room.players[1 - room.players.indexOf(player)]
      if (this.now() - (player.reacted ?? -Infinity) < REACT_MS) return
      player.reacted = this.now()
      if (other?.client && other.v >= 4 && player.pid && !barred(client, other.client)) other.client.send({ type: 'friend', v: PROTOCOL, id: room.id })
      return
    }
    if (msg.action === 'pick' && room.phase === 'play' && msg.turn === room.turn) {
      const q = room.rounds[room.turn], trip = this.trip(client), arrived = Math.max(0, this.now() - room.at!)
      // Timed when it was given, not when it got here, within what the trip can explain.
      const time = trip && Number.isFinite(msg.ms) ? Math.round(Math.min(arrived, Math.max(0, msg.ms, arrived - trip))) : arrived
      const pick = time < room.until - room.at! ? readPick(q, msg, time) : null
      if (pick) this.pick(room, room.players.indexOf(player), pick)
    }
  }

  // ---------- Parties ----------

  private capacity(room: Room) { return room.teams ? TEAM * 2 : PARTY }

  /** The first player who is connected, so a party never waits for someone who has gone. */
  private host(room: Room) { return Math.max(0, room.players.findIndex(p => p.client)) }

  private enter(room: Room, client: Client, name: string, avatar: number, v: number) {
    const looks = room.players.map(p => p.look!)
    let shown = name
    for (let n = 2; looks.some(l => l.name === shown); n++) shown = `${name.slice(0, 16)} ${n}`
    let mascot = avatar % AVATARS
    for (let n = 1; n < AVATARS && looks.some(l => l.avatar % AVATARS === mascot); n++) mascot = (avatar + n) % AVATARS
    this.add(room, client, name, avatar, v)
    const player = room.players.at(-1)!
    player.look = { name: shown, avatar: recolor(avatar, mascot) }
    player.seat = room.seats = (room.seats ?? 0) + 1
    if (room.teams) this.balance(room)
  }

  /** Gives everyone without a team a place on the smaller one. */
  private balance(room: Room) {
    const size = (team: number) => room.players.filter(p => p.team === team).length
    for (const p of room.players) p.team ??= size(1) < size(0) ? 1 : 0
  }

  private canBegin(room: Room) {
    if (!room.teams) return room.players.filter(p => p.client).length > 1
    return [0, 1].every(team => room.players.filter(p => p.team === team && p.client).length === TEAM) && room.players.length === TEAM * 2
  }

  private lobby(room: Room) {
    room.phase = 'waiting'
    room.until = this.now() + 600000
    room.players = room.players.filter(p => !p.left)
    for (const p of room.players) p.score = 0
    this.update(room)
  }

  /** What players of a party can do between games. True when the message was one of these. */
  private party(room: Room, player: Player, msg: any): boolean {
    const hosting = room.players[this.host(room)] === player
    const between = room.phase === 'waiting' && !room.loading
    switch (msg.action) {
      case 'begin':
        if (hosting && between && this.canBegin(room)) this.start(room)
        return true
      case 'teams':
        if (!hosting || !between || typeof msg.teams !== 'boolean' || msg.teams && room.players.length > TEAM * 2) return true
        room.teams = msg.teams
        for (const p of room.players) p.team = undefined
        if (room.teams) this.balance(room)
        this.update(room)
        return true
      case 'side':
        if (!between || !room.teams || ![0, 1].includes(msg.team)) return true
        player.team = msg.team
        this.update(room)
        return true
      case 'remove': {
        const other = room.players.find(p => p.seat === msg.seat)
        if (!hosting || !between || !other || other === player) return true
        if (other.device) (room.removed ??= new Set()).add(other.device)
        if (other.client) {
          other.client.player = undefined
          other.client.send({ type: 'exit', kind: 'removed', reason: 'The host removed you from this party.', v: PROTOCOL })
          other.client = undefined
        }
        this.depart(room, other)
        return true
      }
      case 'again':
        if (hosting && room.phase === 'end') this.lobby(room)
        return true
    }
    return false
  }

  /** Someone is gone for good. The others play on while there is still a contest. */
  private depart(room: Room, player: Player) {
    if (room.phase === 'waiting') {
      room.players = room.players.filter(p => p !== player)
      if (!room.players.length) this.rooms.delete(room.code)
      else this.update(room)
      return
    }
    player.left = true
    player.client = undefined
    player.away = undefined
    const here = room.players.filter(p => !p.left)
    if (!here.length) { this.rooms.delete(room.code); return }
    if (room.phase === 'end') return this.update(room)
    if (here.length < 2 || room.teams && new Set(here.map(p => p.team)).size < 2)
      return this.drop(room, 'opponent-left', room.teams ? 'The other team left the match.' : 'Everyone else left the party.')
    if (room.phase === 'play' && this.answered(room)) this.reveal(room)
    else this.update(room)
  }

  private answered(room: Room) {
    return room.rounds[room.turn].picks.every((p, i) => p || room.players[i].left)
  }

  private report(room: Room) {
    const players = room.players.filter(p => !p.left), devices = players.flatMap(p => p.device ?? [])
    if (devices.length) this.played?.(devices)
    if (this.answered_) {
      const seats = room.players.flatMap((p, i) => p.bot || p.left ? [] : [i])
      this.answered_(seats.flatMap(i => answersOf(room.rounds, room.rounds.map(q => q.picks[i]))))
    }
    // Practice and solo are not ranked, and neither is playing yourself in two windows.
    if (room.solo || players.some(p => p.bot) || !this.scored(room) || new Set(devices).size < devices.length) return
    this.finished?.(room.topic, players.map(p => ({ player: p.device, country: p.country, name: p.name, avatar: p.avatar, points: p.score })))
  }

  /** Flashes on everyone else's screen. Nothing is stored. */
  private react(room: Room, from: number, reaction: keyof typeof reactions) {
    for (const [i, other] of room.players.entries()) if (i !== from && other.client && other.v >= 3) other.client.send({ type: 'react', v: PROTOCOL, id: room.id, from, reaction })
  }

  private practice(room: Room) {
    room.mode = 'bot'
    // You meet the character you didn't pick, in its own colour.
    const kind = unpack(room.players[0].avatar).kind ? 0 : 1
    this.add(room, undefined, characters[kind].name, pack({ kind }))
    this.start(room)
  }

  private pick(room: Room, index: number, pick: Pick) {
    const q = room.rounds[room.turn]
    if (q.picks[index] || !pick) return
    q.picks[index] = pick
    // First correct arrival wins, except estimates, which go to the closest guess at reveal.
    if (q.kind !== 'estimate' && q.winner === -1 && isCorrect(q, pick)) q.winner = index
    if (this.answered(room)) this.reveal(room)
    else this.update(room)
  }

  private reveal(room: Room) {
    const q = room.rounds[room.turn]
    if (this.scored(room)) {
      const last = room.turn === room.size - 1
      q.points = room.solo?.timed === false ? [isCorrect(q, q.picks[0]) ? CALM_POINTS * (last ? 2 : 1) : 0] : q.picks.map(p => points(q, p, last))
      // Alone there is nobody to be faster than.
      q.winner = room.solo ? -1 : faster(q, ...q.picks)
      room.players.forEach((p, i) => { p.score += q.points![i] })
    } else {
      if (q.kind === 'estimate') q.winner = roundWinner(q, q.picks[0], q.picks[1])
      if (q.winner >= 0) room.players[q.winner].score++
    }
    if (room.solo) soloStep(room.solo, isCorrect(q, q.picks[0]))
    this.begin(room, 'reveal', 2200)
    // The wait for the slowest player comes out of this pause, so a match takes no longer.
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
      if (room.mode === 'party') {
        const limit = room.phase === 'waiting' || room.phase === 'end' ? PARTY_AWAY_MS : 15000
        for (const p of [...room.players]) if (p.away != null && now - p.away > limit && this.rooms.get(room.code) === room) this.depart(room, p)
        if (this.rooms.get(room.code) !== room) continue
      } else if (room.phase !== 'end' && room.players.some(p => p.away != null && now - p.away > (room.solo ? SOLO_AWAY_MS : 15000))) {
        this.drop(room,'disconnected',room.solo ? 'Your solo game closed while you were away.' : 'A player disconnected. Match cancelled.')
        continue
      }
      if (room.phase === 'play' && now >= room.botAt && now < room.until) {
        room.botAt = Infinity
        const q = room.rounds[room.turn]
        this.pick(room, 1, botPick(q, clockOf(q) - (room.until - now)))
      }
      if (now < room.until || room.loading) continue
      // An answer given in the last moment may still be on its way.
      if (room.phase === 'play' && now < room.until + Math.max(0, ...room.players.map((p, i) => room.rounds[room.turn].picks[i] ? 0 : this.trip(p.client)))) continue
      if (room.phase === 'waiting' || room.phase === 'end') {
        this.drop(room,'expired','Room expired.')
      } else if (room.phase === 'play') {
        this.reveal(room)
      } else if (room.phase === 'reveal' && room.turn === room.size - 1) {
        this.begin(room, 'end', 300000)
        this.update(room)
        this.report(room)
        if (room.mode === 'bot') this.react(room, 1, 'played')
      } else {
        if (room.phase === 'reveal') {
          if (room.solo) {
            const q = this.draw(room)!
            room.rounds.push({ ...q, picks: [null], winner: -1 })
            this.recall.add(room.players[0].client?.device, [questionHash(q)])
          }
          room.turn++
        }
        const clock = clockOf(room.rounds[room.turn])
        this.begin(room, 'play', room.solo?.timed === false ? UNTIMED_MS : clock)
        room.botAt = room.mode === 'bot' ? room.at! + clock * (.19 + Math.random() * .37) : Infinity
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
