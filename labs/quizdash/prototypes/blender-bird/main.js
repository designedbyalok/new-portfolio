// The test page: every mood, movement, pair of shoes and glasses, one button each.
import {createBird} from './bird.js'
const $ = q => document.querySelector(q), press = (b, on) => b.setAttribute('aria-pressed', on)
const bird = window.bird = await createBird($('canvas'), {controls: true, keep: true, pack: new URLSearchParams(location.search).has('small') ? 'dash.qdb' : null,
  changed({mood, out, up}) { document.querySelectorAll('[data-m]').forEach(b => press(b, b.dataset.m === mood)); $('[data-a=hands]').textContent = out ? 'Hands in pocket' : 'Hands out'; $('[data-a=hood]').textContent = up ? 'Hood down' : 'Hood up' },
  fps(n, strands) { $('#info').textContent = `${n} fps · ${strands / 1000 | 0}k strands` }})
bird.start()
// Downloaded pairs to compare with, on this computer only: the files are not in Git and carry other brands' designs.
const swap = $('[data-a=shoes]'), specs = $('[data-a=glasses]'), tray = $('#tray'), opener = $('[data-a=dye]')
const SWATCH = ['#f7f7f4', '#17171b', '#8b8f98', '#2aa9f5', '#1b3fd6', '#7ecb1f', '#ffd21f', '#ff7a14', '#ef3340', '#ff7fb6', '#7b46e0', '#c9a27a']; let part = 'straps', worn = 0, look = 0
function shoes(i) { worn = i; bird.wear(i); swap.textContent = `Shoes: ${bird.pairs[i].name}`; colours() }
function colours() { const name = bird.pairs[worn].name, can = name === 'Low-top' ? ['upper', 'straps', 'laces', 'sole'] : name === 'Ours' ? ['upper', 'laces', 'sole'] : []; opener.hidden = !can.length; if (!can.length) tray.hidden = true; if (!can.includes(part)) part = 'upper'; opener.setAttribute('aria-expanded', !tray.hidden)
  tray.innerHTML = `<div class="row">${can.map(p => `<button data-p="${p}" aria-pressed="${p === part}">${p[0].toUpperCase() + p.slice(1)}</button>`).join('')}</div><div class="row">${SWATCH.map(c => `<button class="dot" data-c="${c}" aria-label="${c}" aria-pressed="${bird.paintJob[part] === c}" style="background:${c}"></button>`).join('')}</div>` }
function glasses(i) { look = i; bird.see(i); specs.textContent = `Glasses: ${bird.looks[i].name}` }
tray.onclick = e => { const {p, c} = e.target.dataset; if (p) part = p; if (c) bird.dyeShoe(part, c); if (p || c) colours() }
opener.onclick = e => { e.stopPropagation(); tray.hidden = !tray.hidden; colours() }
swap.onclick = e => { e.stopPropagation(); shoes((worn + 1) % bird.pairs.length) }
specs.onclick = e => { e.stopPropagation(); glasses((look + 1) % bird.looks.length) }
$('nav').onclick = e => { const {a, m} = e.target.dataset; if (a) bird.play(a); if (m) bird.feel(m) }
for (const [name, file] of [['High-top', 'shoes-test.glb'], ['Low-top', 'shoes-test2.glb']]) await bird.addShoes(name, file).catch(() => {})
swap.hidden = bird.pairs.length < 2; shoes(bird.pairs.length - 1)
bird.addGlasses('glasses-test.glb').then(() => { specs.hidden = false; glasses(0) }).catch(() => {})
