import { afterEach, expect, test } from 'bun:test'
import { HIDDEN, LOGO_PICTURES, isLogoTopic, platformOf } from '../src/logo-pictures'
import { appCatalog } from '../scripts/library'
import { Arena, type Client } from '../src/arena'
import { Challenges } from '../src/challenges'
import { QuestionBank } from '../src/question-bank'
import { sqlite } from '../src/sqlite'
import { looks, progressTo } from '../public/looks.js'
import { bank, packs, questionDb } from './bank'

const chosen = { ...LOGO_PICTURES }
afterEach(() => { Object.assign(LOGO_PICTURES, chosen) })
const topic = 'app-logos'
function player(arena: Arena, platform: 'web' | 'ios') {
  let last: any
  const client: Client = { platform, send: msg => { last = structuredClone(msg) } }
  return { get last() { return last }, async act(action: string, extra = {}) {
    arena.receive(client, JSON.stringify({ action, name: platform, id: last?.id, turn: last?.turn, v: 5, ...extra }))
    await arena.settled()
    return last
  } }
}

test('browsers and apps are told apart by headers only a browser sends', () => {
  const from = (headers: Record<string, string>) => platformOf(new Request('https://quizdash.test/ws', { headers }))
  expect(from({ Origin: 'https://quizdash.test' })).toBe('web')
  expect(from({ 'Sec-Fetch-Site': 'same-origin' })).toBe('web')
  expect(from({ Authorization: 'Bearer x' })).toBe('ios')
})

test('switching the app off takes picture topics out of its list and keeps the word quiz', () => {
  LOGO_PICTURES.ios = true
  expect(appCatalog(packs).quizzes.some(q => q.id === topic)).toBe(true)
  LOGO_PICTURES.ios = false
  const ids = appCatalog(packs).quizzes.map(q => q.id)
  expect(ids.filter(isLogoTopic)).toEqual([])
  expect(ids).toContain('logos')
})

test('a platform that is switched off cannot start, join or be sent a picture topic', async () => {
  Object.assign(LOGO_PICTURES, { web: true, ios: false })
  const arena = new Arena(bank, () => 0), web = player(arena, 'web'), phone = player(arena, 'ios')
  expect(await phone.act('create', { mode: 'solo', topic, size: 5 })).toMatchObject({ type: 'exit', reason: HIDDEN })
  await web.act('create', { mode: 'private', topic, size: 5 })
  expect(web.last.phase).toBe('waiting')
  expect(await phone.act('join', { code: web.last.code })).toMatchObject({ type: 'exit', reason: HIDDEN })
  expect(web.last.phase).toBe('waiting')

  const ch = new Challenges(sqlite(), bank), body = { mode: 'friend', topic, size: 5, name: 'Ada', avatar: 1 }
  await expect(ch.create('phone', body, 'ios')).rejects.toThrow(HIDDEN)
  const { id } = await ch.create('ada', body, 'web')
  await expect(ch.join('phone', id, {}, 'ios')).rejects.toThrow(HIDDEN)
  // The same account may start on the web and open the phone.
  await expect(ch.next('ada', id, null, 'ios')).rejects.toThrow(HIDDEN)
  expect((await ch.next('ada', id, null, 'web')).done).toBe(false)
})

test('mixed games and the Daily Quiz hold no logo pictures unless both platforms show them', async () => {
  const drawn = async () => {
    const fresh = new QuestionBank(questionDb), seen = new Set<string>()
    for (let i = 0; i < 40; i++) for (const q of await fresh.deck('mixed', 10)) seen.add(q.topic)
    return [...seen].filter(isLogoTopic).length
  }
  for (const off of [{ web: false, ios: true }, { web: true, ios: false }]) {
    Object.assign(LOGO_PICTURES, off)
    expect(await drawn()).toBe(0)
  }
  Object.assign(LOGO_PICTURES, { web: true, ios: true })
  expect(await drawn()).toBeGreaterThan(0)
})

test('XP earned in Logos while it was a Business topic still counts towards The boss', () => {
  const boss = looks.title.find((t: any) => t?.id === 'the-boss'), category = (id: string) => packs.find(p => p.id === id)?.category
  expect(category('logos')).toBe('Logos')
  expect(progressTo(boss, { stats: { logos: { xp: 400 } } }, category).done).toBe(true)
})
