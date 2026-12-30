// Renders every drawing in an art file: large, on a card with its title, and small.
// Run: bun preview.ts [art.js] [out folder] [--hover ms]
import { readdirSync } from 'fs'
import { homedir } from 'os'
import { resolve } from 'path'
import { reset, setDetail, grain } from './kit.js'
import { check, report } from './check.ts'
const args = process.argv.slice(2), h = args.indexOf('--hover'), at = h < 0 ? null : +args.splice(h, 2)[1]
const { art, tiles, motion = '', detail = 2 } = await import(resolve(args[0] ?? import.meta.dir + '/art.js')), out = resolve(args[1] ?? '.')
const names = Object.keys(art)
setDetail(detail)
const svg = (n: string, i: number, set: string) => { reset(7 + i, set + i); return `<svg viewBox="0 0 400 400"><g class="boil" filter="url(#ink0)">${art[n]()}</g></svg>` }
const tile = (n: string, i: number, c: string) => `<div class="t ${c}" style="background:${tiles[n][0]};color:${tiles[n][1] ? '#fff' : '#1c1a1f'}">${c === 'card' ? `<b>${n}</b>` : ''}${svg(n, i, c)}</div>`
const boil = `@keyframes boil{0%,100%{filter:url(#ink0)}33%{filter:url(#ink1)}66%{filter:url(#ink2)}}.t:hover .boil{animation:boil .6s steps(1) infinite}@media(prefers-reduced-motion:reduce){.t *{animation:none!important}}`
const page = (live: boolean) => `<!doctype html><meta charset="utf-8"><title>Crayons</title><style>body{margin:0;padding:20px;font:750 18px system-ui;background:#fff}.r{display:flex;flex-wrap:wrap;gap:16px;margin-bottom:20px}.t{position:relative;overflow:hidden;border-radius:22px}.t svg{display:block;width:100%;height:100%}
.big{width:420px;height:420px}.card{width:200px;height:155px}.card b{position:absolute;left:14px;top:11px}.card svg{position:absolute;right:4px;bottom:2px;width:118px;height:118px}.small{width:80px;height:80px;border-radius:18px}
${live ? boil + motion : (boil + motion).replaceAll('.t:hover', '.t')}</style><svg style="position:absolute" width="0" height="0">${grain}</svg>
${['big', 'card', 'small'].map(c => `<div class="r">${names.map((n, i) => tile(n, i, c)).join('')}</div>`).join('')}${live ? '' : `<script>document.getAnimations().forEach(a=>{a.pause();a.currentTime=${at}})</script>`}`
const file = out + '/crayons.html', shot = out + (at === null ? '/crayons.png' : `/crayons-${at}.png`), frame = out + '/.frame.html'
await Bun.write(file, page(true)); await Bun.write(frame, page(at === null))
const cache = homedir() + '/Library/Caches/ms-playwright/', dirs = readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell')).sort()
const bin = [...new Bun.Glob(dirs.at(-1) + '/*/*headless*shell').scanSync({ cwd: cache })][0]
const rows = Math.ceil(names.length / 4)
Bun.spawnSync([cache + bin, '--headless', '--hide-scrollbars', `--window-size=1790,${40 + rows * 440 + Math.ceil(names.length / 8) * 175 + 100}`, '--screenshot=' + shot, 'file://' + (at === null ? file : frame)], { stderr: 'ignore' })
await Bun.file(frame).delete()
console.log('page  ', file, '\npicture', shot)
for (const [i, n] of names.entries()) report(n, check(art[n], 7 + i, detail))
