import { expect, test } from 'bun:test'
import { creditsPage, licence, needsCredit, type Credit } from '../scripts/credits'
import { esc } from '../public/lobby.js'
import credits from '../content/logo-credits.json'
import { packs } from './bank'

const page = await Bun.file(new URL('../public/credits/index.html', import.meta.url)).text()
const all = credits as Credit[]

test('every credit is for a picture in the game, once', () => {
  const live = new Set(packs.flatMap(p => p.questions.map((q: any) => q.image)))
  expect(all.filter(c => !live.has(c.picture)).map(c => c.picture)).toEqual([])
  expect(new Set(all.map(c => c.picture)).size).toBe(all.length)
})

test('the page names, links and licenses every picture that needs a credit', () => {
  expect((page.match(/<li>/g) ?? []).length).toBe(all.length)
  for (const c of all) {
    expect(page).toContain(`<a href="${esc(c.source)}" rel="noreferrer">${esc(c.brand)}</a>${c.author ? ' by ' + esc(c.author) : ''}`)
    if (!needsCredit(c)) continue
    const [name, url] = licence(c)
    expect([c.brand, url.startsWith('https://')]).toEqual([c.brand, true])
    expect(page).toContain(`<a href="${esc(url)}" rel="noreferrer">${esc(name)}</a>`)
  }
})

test('the page shows no logo, and one licence has one name', () => {
  expect([...page.matchAll(/<img src="([^"]+)"/g)].map(m => m[1])).toEqual(['/art/sunny.webp'])
  const of = (name: string) => licence({ brand: '', picture: '', licence: name, source: 'https://example.com' })
  expect(of('CC-BY-SA-4.0')).toEqual(of('CC BY-SA 4.0'))
  expect(of('CC BY-SA 4.0')[1]).toBe('https://creativecommons.org/licenses/by-sa/4.0/')
})

test('the page has the TMDB notice and says where to ask for a logo to be removed', () => {
  expect(page).toContain('This product uses the TMDB API but is not endorsed or certified by TMDB.')
  expect(page).toContain('href="mailto:designedbyalok@gmail.com"')
})

test('text from a source cannot add markup', () => {
  const bad = { brand: '<b>x</b>', picture: 'p', licence: 'MIT', author: '"><script>', source: 'https://example.com/"x' }
  const html = creditsPage([bad], [{ id: 't', title: 'T', questions: [{ image: 'p' }] as any }])
  expect(html).not.toContain('<b>x')
  expect(html).not.toContain('"><script>')
})
