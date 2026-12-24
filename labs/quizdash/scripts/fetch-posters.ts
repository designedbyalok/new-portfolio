// Downloads real covers: TMDB posters for films and shows, Open Library covers for books.
// A topic about one title gets its poster. A broad topic gets a grid of four.
// Run: bun --env-file=<your .env> scripts/fetch-posters.ts   (needs TMDB_API_KEY, either kind)
//
// Running it again only fetches what is missing; delete a file to replace it.
//
// The files stay out of git: the studios own them, and TMDB's free API is for non-commercial
// use. Without them the app shows its own art. The key is only used here, never in the app.
import { mkdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'

const TITLES: Record<string, ['tv' | 'movie', number, string]> = {
  'breaking-bad': ['tv', 1396, 'Breaking Bad'],
  'game-of-thrones': ['tv', 1399, 'Game of Thrones'],
  'ted-lasso': ['tv', 97546, 'Ted Lasso'],
  'bojack-horseman': ['tv', 61222, 'BoJack Horseman'],
  'brooklyn-nine-nine': ['tv', 48891, 'Brooklyn Nine-Nine'],
  friends: ['tv', 1668, 'Friends'],
  'modern-family': ['tv', 1421, 'Modern Family'],
  'new-girl': ['tv', 1420, 'New Girl'],
  pluribus: ['tv', 225171, 'Pluribus'],
  'rick-and-morty': ['tv', 60625, 'Rick and Morty'],
  seinfeld: ['tv', 1400, 'Seinfeld'],
  severance: ['tv', 95396, 'Severance'],
  shrinking: ['tv', 136311, 'Shrinking'],
  silo: ['tv', 125988, 'Silo'],
  'big-bang-theory': ['tv', 1418, 'The Big Bang Theory'],
  'office-us': ['tv', 2316, 'The Office'],
  simpsons: ['tv', 456, 'The Simpsons'],
  'star-wars': ['movie', 11, 'Star Wars'],
}

/** Broad topics: four titles each, as [name, year of release]. */
const MIXES: Record<string, ['tv' | 'movie', [string, number][]]> = {
  movies: ['movie', [['Jurassic Park', 1993], ['Inception', 2010], ['Titanic', 1997], ['The Dark Knight', 2008]]],
  hollywood: ['movie', [['Pulp Fiction', 1994], ['Forrest Gump', 1994], ['La La Land', 2016], ['Top Gun', 1986]]],
  bollywood: ['movie', [['Sholay', 1975], ['Dilwale Dulhania Le Jayenge', 1995], ['3 Idiots', 2009], ['Lagaan: Once Upon a Time in India', 2001]]],
  'indian-cinema': ['movie', [['RRR', 2022], ['Bāhubali: The Beginning', 2015], ['Pather Panchali', 1955], ['Dangal', 2016]]],
  directors: ['movie', [['Psycho', 1960], ['Jaws', 1975], ['The Shining', 1980], ['Oppenheimer', 2023]]],
  'film-cast': ['movie', [['Iron Man', 2008], ['The Matrix', 1999], ['Gladiator', 2000], ['Joker', 2019]]],
  oscars: ['movie', [['The Godfather', 1972], ['Parasite', 2019], ['Casablanca', 1943], ['Moonlight', 2016]]],
  'movie-sagas': ['movie', [['Skyfall', 2012], ['Star Wars', 1977], ['Goldfinger', 1964], ['The Empire Strikes Back', 1980]]],
  sitcoms: ['tv', [['Seinfeld', 1989], ['Friends', 1994], ['Frasier', 1993], ['Cheers', 1982]]],
  'tv-rewind': ['tv', [['The X-Files', 1993], ['Lost', 2004], ['The Sopranos', 1999], ['Knight Rider', 1982]]],
  anime: ['tv', [['Naruto', 2002], ['Attack on Titan', 2013], ['One Piece', 1999], ['Death Note', 2006]]],
  cartoons: ['tv', [['SpongeBob SquarePants', 1999], ['Scooby-Doo, Where Are You!', 1969], ['The Powerpuff Girls', 1998], ['Adventure Time', 2010]]],
  'indian-shows': ['tv', [['Sacred Games', 2018], ['The Family Man', 2019], ['Panchayat', 2020], ['Mirzapur', 2018]]],
}

/** Book topics: [title, author]. */
const BOOKS: Record<string, [string, string][]> = {
  'indian-books': [['The God of Small Things', 'Arundhati Roy'], ["Midnight's Children", 'Salman Rushdie'], ['The White Tiger', 'Aravind Adiga'], ['Malgudi Days', 'R. K. Narayan']],
  comics: [['Watchmen', 'Alan Moore'], ['Persepolis', 'Marjane Satrapi'], ['Akira', 'Katsuhiro Otomo'], ['Bone', 'Jeff Smith']],
}

const key = process.env.TMDB_API_KEY?.trim()
if (!key) throw new Error('Set TMDB_API_KEY first.')
const out = fileURLToPath(new URL('../ios/Quizdash/Resources/Posters/', import.meta.url))
await mkdir(out, { recursive: true })

/** Connections to these services sometimes hang, so give up quickly and try again. */
async function request(url: string | URL, init: RequestInit = {}): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { ...init, signal: AbortSignal.timeout(20_000) })
      if (res.status < 500 && res.status !== 429) {
        // Read the body inside the timeout too.
        return new Response(await res.arrayBuffer(), { status: res.status, headers: res.headers })
      }
      if (attempt === 5) return res
    } catch (error) {
      if (attempt === 5) throw new Error(`gave up after 5 tries (${(error as Error).name})`)
    }
    await Bun.sleep(700 * attempt)
  }
}
const have = (file: string) => Bun.file(out + file).exists()

async function get(path: string) {
  const url = new URL(`https://api.themoviedb.org/3/${path}`)
  const token = key!.startsWith('eyJ')
  if (!token) url.searchParams.set('api_key', key!)
  const res = await request(url, token ? { headers: { Authorization: `Bearer ${key}` } } : {})
  if (!res.ok) throw new Error(`TMDB answered ${res.status} for ${path}`)
  return res.json() as Promise<any>
}

async function save(file: string, path: string, size: string) {
  const res = await request(`https://image.tmdb.org/t/p/${size}${path}`)
  if (!res.ok || !res.headers.get('content-type')?.startsWith('image/')) throw new Error(`No image for ${file}`)
  await Bun.write(out + file, res)
}

const plainText = (s: string) => s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '')
const same = (a: string, b: string) => plainText(a) === plainText(b)

/** The poster of the title with exactly this name, from within a year of `year`. */
async function find(kind: 'tv' | 'movie', name: string, year: number): Promise<string> {
  const { results } = await get(`search/${kind}?query=${encodeURIComponent(name)}`)
  const hit = results.find((r: any) => r.poster_path && same(r.name ?? r.title, name) &&
    Math.abs(Number((r.first_air_date ?? r.release_date ?? '').slice(0, 4)) - year) <= 1)
  if (!hit) throw new Error(`no match for "${name}" (${year}); saw ${results.slice(0, 3).map((r: any) => r.name ?? r.title).join(', ')}`)
  return `https://image.tmdb.org/t/p/w342${hit.poster_path}`
}

async function findBook(title: string, author: string): Promise<string> {
  const q = new URLSearchParams({ title, author, fields: 'title,cover_i,edition_count', limit: '10' })
  const res = await request(`https://openlibrary.org/search.json?${q}`)
  if (!res.ok) throw new Error(`Open Library answered ${res.status} for ${title}`)
  const { docs } = await res.json() as any
  const hit = docs.find((d: any) => d.cover_i && same(d.title, title)) ?? docs.find((d: any) => d.cover_i)
  if (!hit) throw new Error(`no cover for ${title}`)
  return `https://covers.openlibrary.org/b/id/${hit.cover_i}-L.jpg`
}

/** Four covers in a 2 x 2 grid with the shape of one. */
async function grid(topic: string, urls: string[]) {
  const dir = `${tmpdir()}/quizdash-covers-${process.pid}`
  await mkdir(dir, { recursive: true })
  try {
    const files = await Promise.all(urls.map(async (url, i) => {
      const res = await request(url)
      if (!res.ok || !res.headers.get('content-type')?.startsWith('image/')) throw new Error(`no image ${i + 1}`)
      await Bun.write(`${dir}/${i}.jpg`, res)
      return `${dir}/${i}.jpg`
    }))
    const fit = files.map((_, i) => `[${i}]scale=300:450:force_original_aspect_ratio=increase,crop=300:450,setsar=1[p${i}]`).join(';')
    const run = Bun.spawnSync(['ffmpeg', '-y', '-loglevel', 'error', ...files.flatMap(f => ['-i', f]),
      '-filter_complex', `${fit};[p0][p1]hstack[a];[p2][p3]hstack[b];[a][b]vstack`, '-frames:v', '1', '-q:v', '3', `${out}mix-${topic}.jpg`])
    if (run.exitCode) throw new Error(run.stderr.toString())
  } finally { await rm(dir, { recursive: true, force: true }) }
}

let failed = 0
for (const [topic, [kind, id, name]] of Object.entries(TITLES)) {
  if (await have(`poster-${topic}.jpg`)) continue
  try {
    const info = await get(`${kind}/${id}`)
    // An id that names something else must never put the wrong poster on a topic.
    if ((info.name ?? info.title) !== name) throw new Error(`id ${id} is "${info.name ?? info.title}"`)
    const { posters } = await get(`${kind}/${id}/images`)
    const best = (lang: string | null) => posters.filter((p: any) => p.iso_639_1 === lang).sort((a: any, b: any) => b.vote_average - a.vote_average)[0]
    const cover = info.poster_path ?? best('en')?.file_path
    // Textless art for the full-screen page, which sets the title itself.
    const plain = best(null)?.file_path
    if (plain) await save(`scene-${topic}.jpg`, plain, 'w780')
    // Last, because a finished poster is what marks the topic as done.
    await save(`poster-${topic}.jpg`, cover, 'w500')
    console.log(`${topic}: poster${plain ? ' + textless' : ''}`)
  } catch (error) {
    failed++
    console.error(`${topic}: ${(error as Error).message}`)
  }
}
const mixes: [string, () => Promise<string[]>][] = [
  ...Object.entries(MIXES).map(([t, [kind, list]]) => [t, () => Promise.all(list.map(([n, y]) => find(kind, n, y)))] as [string, () => Promise<string[]>]),
  ...Object.entries(BOOKS).map(([t, list]) => [t, () => Promise.all(list.map(([n, a]) => findBook(n, a)))] as [string, () => Promise<string[]>]),
]
for (const [topic, urls] of mixes) {
  if (await have(`mix-${topic}.jpg`)) continue
  try {
    await grid(topic, await urls())
    console.log(`${topic}: grid of four`)
  } catch (error) {
    failed++
    console.error(`${topic}: ${(error as Error).message}`)
  }
}
if (failed) process.exit(1)
