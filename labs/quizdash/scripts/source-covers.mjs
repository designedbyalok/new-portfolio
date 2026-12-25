// Finds openly licensed covers for content/topic-plan.tsv. Nothing is generated.
//   node scripts/source-covers.mjs search   download candidates and build contact sheets in .data/covers
//   node scripts/source-covers.mjs lead     take the free lead photo of each Wikipedia article in .data/covers/articles.json
//   node scripts/source-covers.mjs use [id…]  apply .data/covers/picks.json and the emoji covers, for all topics or just these
// content/cover-crops.json frames a photo by hand: [left, top, size] of a square, left and size as
// shares of the width and top as a share of the height. Use it when the automatic crop loses the subject.
import { createRequire } from 'node:module'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const root = new URL('..', import.meta.url).pathname.replaceAll('%20', ' ')
const sharp = createRequire(join(root, '../../package.json'))('sharp')
const dir = join(root, '.data/covers'), art = join(root, 'public/art')
mkdirSync(dir, { recursive: true })
const rows = readFileSync(join(root, 'content/topic-plan.tsv'), 'utf8').trim().split('\n').map(l => l.split('\t'))
const agent = { 'User-Agent': 'quiz-cover-tool/1.0' }
const sleep = ms => new Promise(r => setTimeout(r, ms))
const sha = b => createHash('sha256').update(b).digest('hex')
const text = s => (s ?? '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&#0?39;|&quot;/g, "'").replace(/\s+/g, ' ').trim()
async function get(url, json) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(url, { headers: agent })
    if (r.ok && !json) return Buffer.from(await r.arrayBuffer())
    if (r.ok) {
      // Commons reports rate limits inside a 200 response.
      const body = await r.json()
      if (!body.error) return body
      await sleep(4000 * (i + 1))
      continue
    }
    if (r.status !== 429 && r.status < 500) throw new Error(r.status + ' ' + url)
    await sleep(Number(r.headers.get('retry-after') || 5) * 1000 * (i + 1))
  }
  throw new Error('gave up ' + url)
}
const mode = process.argv[2], only = process.argv.slice(3)
if (mode === 'search') {
  const file = join(dir, 'candidates.json')
  const found = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
  const one = async ([id, , , cover]) => {
    const [, custom] = (only.find(o => o.startsWith(id + '=')) ?? '').split('=')
    if (!cover.startsWith('c:') && !custom) return
    if (found[id]?.length && !custom) return
    const q = new URLSearchParams({ action: 'query', format: 'json', generator: 'search', gsrnamespace: '6', gsrlimit: '24',
      gsrsearch: (custom || cover.slice(2)) + ' filetype:bitmap', prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '960' })
    const pages = Object.values((await get('https://commons.wikimedia.org/w/api.php?' + q, true)).query?.pages ?? {}).sort((a, b) => a.index - b.index)
    const ok = pages.map(p => ({ p, i: p.imageinfo[0], m: p.imageinfo[0].extmetadata })).filter(({ i, m }) =>
      /^image\/(jpeg|png)$/.test(i.mime) && i.width >= 800 && i.width / i.height > 1.1 && i.width / i.height < 2.4 &&
      /^(cc0|public domain|cc by(-sa)? \d)/i.test(text(m.LicenseShortName?.value)))
    found[id] = []
    for (const { p, i, m } of ok.slice(0, 5)) {
      const n = found[id].length, bytes = await get(i.thumburl)
      writeFileSync(join(dir, `${id}-${n}.img`), bytes)
      found[id].push({ title: p.title.replace(/^File:/, ''), author: text(m.Artist?.value).slice(0, 80) || 'Unknown', source: i.descriptionurl,
        license: text(m.LicenseShortName.value), licenseURL: m.LicenseUrl?.value ?? '' })
      await sleep(250)
    }
    writeFileSync(file, JSON.stringify(found, null, 1))
    console.log(id, found[id].length)
  }
  // Three topics at a time keeps this quick without straining Commons.
  const queue = [...rows]
  await Promise.all([0, 1, 2].map(async () => { while (queue.length) await one(queue.shift()).catch(e => console.log('failed', e.message)) }))
  const ids = Object.keys(found).filter(id => !only.length || only.some(o => o.startsWith(id + '=')))
  const W = 230, H = 125, L = 22
  for (let s = 0; s * 10 < ids.length; s++) {
    const layers = []
    for (const [r, id] of ids.slice(s * 10, s * 10 + 10).entries()) {
      layers.push({ input: Buffer.from(`<svg width="1150" height="${L}"><text x="4" y="16" font-family="Arial" font-size="15" fill="#000">${id}</text></svg>`), left: 0, top: r * (H + L) })
      for (let n = 0; n < found[id].length; n++) layers.push({ input: await sharp(join(dir, `${id}-${n}.img`)).resize(W - 4, H).toBuffer(), left: n * W, top: r * (H + L) + L })
    }
    await sharp({ create: { width: 1150, height: 10 * (H + L), channels: 3, background: '#fff' } }).composite(layers).jpeg({ quality: 80 }).toFile(join(dir, `sheet${only.length ? '-again' : ''}-${s}.jpg`))
  }
} else if (mode === 'lead') {
  const file = join(dir, 'candidates.json'), found = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
  const articles = Object.entries(JSON.parse(readFileSync(join(dir, 'articles.json'), 'utf8'))).filter(([id]) => !found[id]?.length)
  const api = (host, q) => get(`https://${host}/w/api.php?` + new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', ...q }), true)
  for (let i = 0; i < articles.length; i += 40) {
    const part = articles.slice(i, i + 40)
    const { query } = await api('en.wikipedia.org', { titles: part.map(a => a[1]).join('|'), prop: 'pageimages', piprop: 'name', pilimit: '50', pilicense: 'free', redirects: '1' })
    const alias = new Map([...(query.normalized ?? []), ...(query.redirects ?? [])].map(r => [r.from, r.to]))
    const image = new Map(query.pages.map(p => [p.title, p.pageimage?.replaceAll('_', ' ')]))
    const wanted = part.map(([id, t]) => { let to = t; while (alias.has(to)) to = alias.get(to); return { id, name: image.get(to) } })
    for (const w of wanted) if (!w.name) console.log('no free lead photo:', w.id)
    const names = wanted.filter(w => w.name)
    const info = await api('commons.wikimedia.org', { titles: names.map(w => 'File:' + w.name).join('|'), prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '960' })
    const byName = new Map(info.query.pages.map(p => [p.title, p]))
    await Promise.all([0, 1].map(async () => {
      while (names.length) {
        const w = names.shift(), p = byName.get('File:' + w.name), n = p?.imageinfo?.[0], license = text(n?.extmetadata?.LicenseShortName?.value)
        if (!n || !/^(cc0|public domain|cc by(-sa)? \d|pd)/i.test(license)) { console.log('licence not usable:', w.id, license); continue }
        writeFileSync(join(dir, `${w.id}-0.img`), await get(n.thumburl ?? n.url))
        found[w.id] = [{ title: w.name, author: text(n.extmetadata.Artist?.value).slice(0, 80) || 'Unknown', source: n.descriptionurl, license, licenseURL: n.extmetadata.LicenseUrl?.value ?? '', size: [n.width, n.height] }]
        writeFileSync(file, JSON.stringify(found, null, 1))
      }
    }))
  }
  // One contact sheet of every first choice.
  const ids = Object.keys(JSON.parse(readFileSync(join(dir, 'articles.json'), 'utf8'))).filter(id => found[id]?.length)
  const W = 230, H = 115, L = 18, cols = 6, layers = []
  for (const [k, id] of ids.entries()) {
    const left = (k % cols) * W, top = Math.floor(k / cols) * (H + L)
    layers.push({ input: Buffer.from(`<svg width="${W}" height="${L}"><text x="3" y="14" font-family="Arial" font-size="13">${id}</text></svg>`), left, top })
    layers.push({ input: await sharp(join(dir, `${id}-0.img`)).rotate().resize(W - 4, H, { position: 'top' }).toBuffer(), left, top: top + L })
  }
  await sharp({ create: { width: cols * W, height: Math.ceil(ids.length / cols) * (H + L), channels: 3, background: '#fff' } }).composite(layers).jpeg({ quality: 80 }).toFile(join(dir, 'lead.jpg'))
  console.log(ids.length, 'photos ready')
} else if (mode === 'use') {
  const found = existsSync(join(dir, 'candidates.json')) ? JSON.parse(readFileSync(join(dir, 'candidates.json'), 'utf8')) : {}
  const picks = existsSync(join(dir, 'picks.json')) ? JSON.parse(readFileSync(join(dir, 'picks.json'), 'utf8')) : {}
  const manifestFile = join(root, 'content/published-covers.json'), manifest = JSON.parse(readFileSync(manifestFile, 'utf8'))
  const crops = JSON.parse(readFileSync(join(root, 'content/cover-crops.json'), 'utf8'))
  const rev = '1ffb34c752ecf5d402f04cfb4b392c77f57c54bc', today = '2026-12-24'
  for (const [id, , , cover] of rows) {
    if (only.length && !only.includes(id)) continue
    const out = join(art, id + '.webp')
    const emoji = typeof picks[id] === 'string' ? picks[id] : picks[id] === undefined && cover.startsWith('e:') ? cover.slice(2) : null
    if (emoji === null && picks[id] === undefined) { console.log('no pick for', id); continue }
    let original, info, webp
    if (emoji) {
      if (manifest[id] && existsSync(out)) continue
      // People emoji keep each skin tone in its own folder.
      const file = emoji.toLowerCase().replaceAll(' ', '_') + '_3d', base = `https://raw.githubusercontent.com/microsoft/fluentui-emoji/${rev}/assets/${encodeURIComponent(emoji)}/`
      let source = base + `3D/${file}.png`
      try { original = await get(source) } catch { source = base + `Default/3D/${file}_default.png`; original = await get(source) }
      info = { title: emoji + ' (Fluent Emoji 3D)', author: 'Microsoft Corporation', source, license: 'MIT',
        licenseURL: `https://github.com/microsoft/fluentui-emoji/blob/${rev}/LICENSE`, changes: 'Resized and encoded as WebP' }
      webp = await sharp(original).resize(256, 256, { fit: 'inside' }).webp({ quality: 86 }).toBuffer()
    } else {
      original = readFileSync(join(dir, `${id}-${picks[id]}.img`))
      info = { ...found[id][picks[id]], changes: 'Cropped, resized and encoded as WebP', landscape: true }
      // Portraits of people keep the face when cropped from the top.
      const { width, height } = await sharp(original).metadata(), tall = height > width
      if (crops[id]) {
        const [x, y, size] = crops[id], side = Math.floor(width * size)
        const at = { left: Math.min(width - side, Math.round(width * x)), top: Math.min(height - side, Math.round(height * y)) }
        webp = await sharp(original).extract({ ...at, width: side, height: side }).resize(800, 800).webp({ quality: 74 }).toBuffer()
      } else webp = await sharp(original).rotate().resize(800, 400, { fit: 'cover', position: tall ? 'top' : 'attention' }).webp({ quality: 74 }).toBuffer()
    }
    writeFileSync(out, webp)
    manifest[id] = { ...info, obtained: today, originalSHA256: sha(original), coverSHA256: sha(webp) }
    writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + '\n')
  }
  console.log(Object.keys(manifest).length, 'covers recorded')
}
