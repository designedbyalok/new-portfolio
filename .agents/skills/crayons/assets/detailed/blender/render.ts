// The finished pictures: draws an art file with Blender's Grease Pencil, on a clear background.
// bun blender/render.ts <art.js> <out folder> [--only "Name,Name"] [--px 1000] [--motion] [--blend]
//   --motion  one loop of the hover motion as <name>-motion.png (animated) and <name>-rest.png, plus hover.html to play them (needs ffmpeg)
//   --blend   also saves a .blend file, to open and retouch by hand
// Also prints the faults it can measure, and makes sheets to judge by eye:
//   <name>-review.png  whole on white, on its card colour, and at 130 and 80 px.   <name>-zoom-1.png to -4.png  the four quarters at double size
import { existsSync, mkdirSync } from 'fs'
import { resolve } from 'path'
import { strokes } from './strokes.ts'
import { setDetail } from '../kit.js'
import { check, compare, report } from '../check.ts'
const args = process.argv.slice(2), flag = (n: string) => { const i = args.indexOf(n); return i >= 0 && !!args.splice(i, 1) }, value = (n: string) => { const i = args.indexOf(n); return i < 0 ? undefined : args.splice(i, 2)[1] }
const only = value('--only')?.split(','), px = +(value('--px') ?? 0), moving = flag('--motion'), blend = flag('--blend')
const { art, tiles = {}, motion = '', detail = 2 } = await import(resolve(args[0])), out = resolve(args[1] ?? '.')
setDetail(detail)
mkdirSync(out, { recursive: true })
const blender = ['/Applications/Blender.app/Contents/MacOS/Blender', Bun.which('blender') ?? ''].find(p => p && existsSync(p))
if (!blender) throw Error('Blender is not installed. preview.ts still works without it.')
const names = Object.keys(art).filter(n => !only || only.includes(n)), file = (n: string) => `${out}/${n.toLowerCase().replace(/[^a-z0-9]+/g, '-')}${moving ? '-motion' : ''}`
const t0 = Date.now()
await Promise.all(names.map(async n => {
  const { frames, fps } = strokes(art[n], 7 + Object.keys(art).indexOf(n), motion, moving), size = Math.ceil(frames.length / (moving ? 4 : 1))
  // a loop is shared out among four Blenders
  await Promise.all(Array.from({ length: Math.ceil(frames.length / size) }, async (_, k) => {
  const job = `${file(n)}.${process.pid}.${k}.job.json`
  await Bun.write(job, JSON.stringify([{ out: file(n), px: px || (moving ? 480 : detail === 3 ? 1600 : 1000), frames: frames.slice(k * size, (k + 1) * size), first: k * size, moving, blend, detail }]))
  const p = Bun.spawn([blender, '-b', '--factory-startup', '-P', import.meta.dir + '/draw.py', '--', job], { stdout: 'pipe', stderr: 'pipe' }), log = await new Response(p.stdout).text() + await new Response(p.stderr).text()
  await Bun.file(job).delete()
  if (!log.includes('DREW')) throw Error(n + ': ' + log.split('\n').filter(l => /Error|line \d/.test(l)).slice(-4).join('\n'))
  }))
  if (moving) {
    // APNG keeps the clear background and every ffmpeg can write it
    const r = Bun.spawnSync(['ffmpeg', '-v', 'error', '-y', '-framerate', String(fps), '-i', file(n) + '-%03d.png', '-plays', '0', '-f', 'apng', file(n) + '.png'])
    await Bun.write(file(n).replace(/-motion$/, '-rest.png'), Bun.file(file(n) + '-000.png'))
    for (let i = 0; i < frames.length; i++) await Bun.file(`${file(n)}-${String(i).padStart(3, '0')}.png`).delete()
    if (!r.success) throw Error(`${n}: the frames are ready, but the animated file failed: ${r.stderr.toString() || 'is ffmpeg installed?'}`)
  }
  else {
    const c = '0x' + (/^#[0-9a-f]{6}$/i.test(tiles[n]?.[0] ?? '') && tiles[n][0].toLowerCase() !== '#ffffff' ? tiles[n][0].slice(1) : 'f1e9dc'), f = file(n), bg = (col: string, w: number, h: number) => ['-f', 'lavfi', '-i', `color=${col}:s=${w}x${h}`]
    const run = (a: string[]) => Bun.spawnSync(['ffmpeg', '-v', 'error', '-y', ...a]), a = run([...bg('white', 1500, 1000), ...bg(c, 500, 1000), '-i', f + '.png', '-filter_complex', '[0][1]overlay=1000:0[b];[2]split=4[p][q][r][s];[p]scale=1000:1000:flags=area[p1];[q]scale=460:460:flags=area[q1];[r]scale=130:130:flags=area[r1];[s]scale=80:80:flags=area[s1];[b][p1]overlay=0:0[x];[x][q1]overlay=1020:60[y];[y][r1]overlay=1080:640[z];[z][s1]overlay=1310:665', '-frames:v', '1', f + '-review.png'])
    const z = run([...bg('white', 2000, 2000), '-i', f + '.png', '-filter_complex', '[1]scale=2000:2000:flags=lanczos[p];[0][p]overlay', '-frames:v', '1', f + '-zoom.png'])
    for (const [i, at] of ['0:0', '1000:0', '0:1000', '1000:1000'].entries()) run(['-i', f + '-zoom.png', '-vf', 'crop=1000:1000:' + at, '-frames:v', '1', `${f}-zoom-${i + 1}.png`])
    await Bun.file(f + '-zoom.png').delete().catch(() => {})
    if (!a.success || !z.success) console.log('The picture is ready, but the review sheets need ffmpeg.')
  }
  console.log(n.padEnd(20), frames.length, moving ? 'frames' : 'picture', ((Date.now() - t0) / 1000).toFixed(0) + 's')
}))
if (moving) {
  // a page to hover over: every picture still, moving only under the pointer
  const list = `${out}/hover.json`, all = existsSync(list) ? await Bun.file(list).json() : {}
  for (const n of names) all[file(n).split('/').pop()!.replace(/-motion$/, '')] = [n, /^#[0-9a-f]{6}$/i.test(tiles[n]?.[0] ?? '') ? tiles[n][0] : '#ffffff', tiles[n]?.[1] ? '#ffffff' : '#2b2130']
  await Bun.write(list, JSON.stringify(all))
  await Bun.write(`${out}/hover.html`, `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Hover to play</title><style>body{margin:0;padding:32px;background:#f4efe6;font:700 20px ui-rounded,system-ui,sans-serif}main{display:grid;gap:24px;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));max-width:1200px;margin:auto}figure{margin:0;padding:20px;border-radius:28px}img{width:100%;display:block}</style><main>${Object.entries<string[]>(all).map(([f, [n, c, t]]) => `<figure tabindex="0" style="background:${c};color:${t}" data-f="${f}"><figcaption>${n}</figcaption><img src="${f}-rest.png" alt="${n}"></figure>`).join('')}</main><script>for(const f of document.querySelectorAll('figure')){const i=f.querySelector('img'),n=f.dataset.f;new Image().src=n+'-motion.png';const on=()=>i.src=n+'-motion.png?'+Date.now(),off=()=>i.src=n+'-rest.png';f.onmouseenter=f.onfocus=on;f.onmouseleave=f.onblur=off}</script>`)
  console.log('Hover page:', `${out}/hover.html`)
}
if (!moving) for (const n of names) {
  const c = check(art[n], 7 + Object.keys(art).indexOf(n), detail), raw = Bun.spawnSync(['ffmpeg', '-v', 'error', '-i', file(n) + '.png', '-vf', 'scale=400:400:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'])
  if (raw.success) compare(c, raw.stdout)
  report(n, c)
}
