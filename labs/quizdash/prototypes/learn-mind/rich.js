// The big scenes, and what stands in Dash's study, in rich crayon: ink line, wax streaks and hatching. Loose things shown on cards stay soft: all.js.
import { setRich, setSwap, sprig, bloom, raw, reset, R, big, part, st, fill, box, rr, ell, poly, range } from './kit.js'
import { plant, marigold, leaf, sparrow, wood } from './props.js'
import { p } from './room.js'
import { art as room } from './room.js'
import { art as places } from './places.js'
import { art as platform } from './platform-things.js'
import { art as market } from './market-things.js'
import { art as asked } from './questions.js'
import { SCENES } from './all.js'
import { art as casework } from './case-things.js'
import { art as matchday } from './stand-things.js'
import { art as morning } from './kitchen-things.js'
import { art as rooftop } from './rooftop-things.js'
import { art as teastall } from './stall-things.js'
import { art as hillroad } from './hill-things.js'
import { art as boatyard } from './boat-things.js'
setRich(true)
const every = { ...asked, ...room, ...places, ...platform, ...market, ...casework, ...matchday, ...morning, ...rooftop, ...teastall, ...hillroad, ...boatyard }
// ---- what a real one has besides the bare parts. The same in every version of a scene, so nothing gives a trick away. ----
const basket = (x, y) => st(`M${x} 34V${y}M${x} ${y - 8}L${x - 13} ${y + 8}M${x} ${y - 8}L${x + 13} ${y + 8}`, '#8f5836', 1.4) + range(9, i => leaf(x - 14 + i * 3.500, y + 8, 1 + i * .15, 13, 5)) + p(`M${x - 17} ${y + 8}H${x + 17}Q${x + 14} ${y + 24} ${x} ${y + 24}Q${x - 14} ${y + 24} ${x - 17} ${y + 8}Z`, '#c98a55', { lc: '#7a4a2e', ink: 1.2, on: wood(x - 17, y + 8, 34, 16, '#8f5836') }) + [-13, -5, 4, 12].map((a, i) => marigold(x + a, y + (i % 2) * 5, 5.4, i % 2 ? '#ec5b8f' : '#f58a1f', i % 2 ? '#f79ab9' : '#ffb93b', i % 2 ? '#c23f6f' : '#d9641a')).join('')
const lantern = (x, y) => st(`M${x} ${y - 16}V${y}`, '#8f6a2c', 1.6) + p(poly([x - 8, y], [x + 8, y], [x + 11, y + 20], [x - 11, y + 20]), '#ffe28a', { lc: '#8f6a2c', ink: 1.3, on: st(`M${x} ${y}V${y + 20}M${x - 10} ${y + 10}H${x + 10}`, '#d9a83e', 1.8) }) + p(rr(x - 9, y - 4, 18, 5, 2), '#d9a83e', { lc: '#8f6a2c', ink: 1 }) + p(rr(x - 12, y + 19, 24, 5, 2), '#d9a83e', { lc: '#8f6a2c', ink: 1 })
const crate = (x, y, w, h) => p(box(x, y, w, h), '#dcab74', { lc: '#7a4a2e', ink: 1.4, on: wood(x, y, w, h, '#a86a43') + st(`M${x} ${y + h / 3}h${w}M${x} ${y + h * 2 / 3}h${w}`, '#8f5836', 1.6) })
const bowl = (x, y, c) => p(`M${x - 13} ${y - 12}H${x + 13}Q${x + 10} ${y} ${x} ${y}Q${x - 10} ${y} ${x - 13} ${y - 12}Z`, '#cfd8dd', { lc: '#5d6b76', ink: 1.2 }) + p(ell(x, y - 12, 13, 4), c, { lc: '#5d6b76', ink: 1 })
const stones = () => range(16, i => fill(ell(14 + (i * 97) % 374, 380 + (i * 29) % 22, 3 + i % 3, 1.6), i % 2 ? '#d3ad84' : '#e3c39b'))
/** Flowers and leaves climbing along a line of points, as on a shop front. */
const climb = (points, gap = 9, thick = 11, size = 6.5) => { const at = []; points.slice(1).forEach(([x, y], i) => { const [a, b] = points[i], n = Math.max(1, Math.round(Math.hypot(x - a, y - b) / gap)); for (let k = 0; k < n; k++) at.push([a + (x - a) * k / n, b + (y - b) * k / n]) })
  return at.map(([x, y]) => range(4, () => sprig(x + R(-thick, thick) * .6, y + R(-thick, thick) * .6, R(0, 6.28), R(9, 14), Math.floor(R(0, 4.9))))).join('') + at.map(([x, y], i) => bloom(+(x + R(-thick, thick) * .6).toFixed(1), +(y + R(-thick, thick) * .6).toFixed(1), R(size * .8, size * 1.25), i * 3 + Math.floor(R(0, 3)))).join('') }
/** A pot full of flowers. `c` is the pot. */
const pot = (x, y, s, c, k) => range(12, i => sprig(x + R(-9, 9) * s, y - 20 * s, -1.57 + R(-1.1, 1.1), R(16, 27) * s, Math.floor(R(1, 4.9)))) + raw.part(poly([x - 11 * s, y - 21 * s], [x + 11 * s, y - 21 * s], [x + 8 * s, y], [x - 8 * s, y]), c, { ink: 1.6, lc: '#33232b', hatch: 'r', on: raw.st(`M${x - 10 * s} ${y - 15 * s}H${x + 10 * s}`, '#fff3df', 2.4) }) + range(5, i => bloom(+(x + (i - 2) * 7 * s).toFixed(1), +(y - (30 + (i % 2) * 9) * s).toFixed(1), 6 * s, k + (i % 2) * 2))
const fallen = () => range(16, i => raw.fill(ell(12 + (i * 97) % 378, 378 + (i * 29) % 20, 3.2, 2.2), ['#e0307a', '#ff8a1f', '#7d4fd0', '#ffc928'][i % 4]))
const stallSides = () => climb([[16, 210], [12, 150], [14, 96], [22, 54], [70, 46], [128, 47]]) + climb([[388, 112], [386, 70], [372, 50], [318, 46]]) + pot(22, 394, 1.35, '#2f55d4', 0) + pot(382, 394, 1.35, '#e2362f', 2) + fallen()
const snackBits = food => () => stallSides() + sparrow(250, 43, 1, -1) + (food ? [70, 330].map(x => lantern(x, 146)).join('') + bowl(148, 205, '#4e9a3b') + bowl(250, 205, '#e2362f') : '')
const train = () => range(17, i => fill(ell(8 + i * 18, 107, 1.6), '#1b2468')) + [40, 104, 236].map(x => p(rr(x, 86, 26, 8, 3), '#8b98a3', { ink: 1.1 })).join('') + p(rr(182, 172, 8, 14, 2), '#ffd46e', { ink: 1 }) + climb([[-4, 40], [50, 44], [120, 38], [190, 42]], 10, 9, 6) + climb([[333, 40], [331, 90], [335, 140], [332, 176]], 11, 8, 5.5) + pot(300, 306, .9, '#7d4fd0', 1) + sparrow(268, 54, .9) + range(20, i => raw.fill(ell(10 + (i * 53) % 384, 290 + (i * 37) % 106, 2.4, 1.6), ['#e0307a', '#ffc928', '#d9a066'][i % 3]))
const SKY = { '#cfe9ef': '#7fd2f2', '#e2f3f5': '#a5e1f7' }
const LOOK = {
  platform: { ...SKY, '#6fa3dc': '#2453c9', '#92bbe8': '#3f70e0', '#5688c4': '#1b2f86', '#5a8fd0': '#1b3aa0', '#ffe0a0': '#ffc928', '#efd9bd': '#f0cf9f', '#dcbf9c': '#b98652', '#c9705c': '#d4274f', '#f3ab95': '#ffb81f', '#4fb0a6': '#0f8f83', '#ffd46e': '#ffc21f' },
  market: { ...SKY, '#f7d9c0': '#ff8d55', '#d6e8dc': '#1fa093', '#f3dfe6': '#ec5b94', '#fbe7bd': '#ffc83d', '#a9cfd9': '#24508f', '#7fc4bd': '#d8276f', '#a3d8d2': '#ee5a96', '#e7c39c': '#ffd37a', '#f7c46a': '#22409c', '#ffd98f': '#3a5cc0', '#f28a72': '#ff5a3c', '#f0d3ab': '#f3cb90' },
  stall: { ...SKY, '#d9eee9': '#a9e3f0', '#e6f5f1': '#c4eef7' },
  snacka: { ...SKY, '#7fc4bd': '#0f9a8c', '#a3d8d2': '#35b8aa', '#f7c46a': '#ff9d1f', '#ffd98f': '#ffb84d' }, snackb: { ...SKY, '#ef7f6c': '#e0307a', '#f7a08f': '#f45f9b', '#fbe3b4': '#ff86ae', '#fff0cf': '#ffa6c4' },
  snackc: { ...SKY, '#ffc93f': '#ffb300', '#ffdf8a': '#ffcb47', '#b9dcc0': '#23864c', '#d3ecd6': '#3da063' }, snackd: { ...SKY },
  carpetshop: { '#f3dcc8': '#0f7f86', '#fbeadb': '#2499a0', '#dcb99b': '#ffc928', '#7fb8ad': '#e0307a', '#a3d2c8': '#f3629c', '#5f9d92': '#a81d58', '#cfe9ef': '#8edaf4', '#d9705c': '#d4274f', '#5a7fc0': '#2446b8', '#6fa88f': '#2f9a55' },
  detective: { '#cfe3dc': '#1f5f86', '#dff0ea': '#2f78a2', '#bcd6cd': '#2a6e96', '#e8bf8d': '#f0b35e', '#cf8d5c': '#dd9a55' },
  kitchen: { '#fdeecb': '#ffd25a', '#fff6df': '#ffe08a', '#d5ece4': '#1fa093', '#c5e3da': '#0f8579', '#e2f3ec': '#5cc4b6' },
}
// the study's wall is turquoise, so its lamp is pink
LOOK.lamp = { '#3f9a92': '#d8276f', '#8fd0c8': '#ff8fbc', '#4fb0a6': '#e0307a', '#74c7be': '#f3629c', '#c9efe9': '#ffd3e4' }
LOOK.platformbare = LOOK.found = LOOK.platform; LOOK.stallblue = LOOK.stall
const more = {
  platformbare: train, platform: train, snacka: snackBits(1), snackd: snackBits(1), snackb: snackBits(0), snackc: snackBits(0), stall: () => stallSides() + sparrow(250, 54, 1, -1), stallblue: () => stallSides() + sparrow(250, 54, 1, -1),
  market: () => climb([[14, 150], [10, 100], [18, 54], [80, 46], [150, 48]]) + climb([[392, 130], [388, 80], [372, 50], [300, 46]]) + sparrow(220, 54, 1) + fallen(),
  carpetshop: () => range(5, i => p(rr(98 - (i % 2) * 3, 250 - i * 11, 62 + (i % 2) * 5, 12, 5), ['#5a7fc0', '#ef7f6c', '#ffd46e', '#6fa88f', '#b58bc4'][i], { ink: 1.2, on: st(`M${104} ${256 - i * 11}h50`, '#fff1d6', 1.8) })) + range(11, i => raw.fill(poly([16 + i * 38, 14], [28 + i * 38, 30], [16 + i * 38, 46], [4 + i * 38, 30]), ['#ffc928', '#e0307a', '#ff7a3c'][i % 3]) + raw.fill(ell(16 + i * 38, 30, 4), '#fff3df')) + climb([[4, 262], [2, 190], [6, 120], [16, 78], [46, 60], [80, 84]], 10, 9, 6),
}
const HILLS = { '#8fb0cf': '#5f7fd0', '#6f93b8': '#3f5fb0', '#9fd08c': '#58b84e', '#b7df9f': '#7bcc62' }
Object.assign(LOOK, {
  puzzlebox: { '#7ea6c9': '#2a4f9c', '#94b8d6': '#3a63b4', '#6d97bd': '#35599f', '#cf8d5c': '#d98a4a' }, hotela: { ...SKY, ...HILLS }, hotelb: { ...SKY, ...HILLS, '#a9d3e8': '#5fd0c0', '#8fc0da': '#3fb0a2' },
  cork: { '#e8bf8d': '#f0b86a', '#cf8d5c': '#a9552c' }, beacha: { ...SKY, '#7fc4dd': '#1fa6d8', '#a3d8ea': '#45bce6', '#f7dba0': '#ffd98a' }, beachb: { ...SKY, '#7fc4dd': '#1fa6d8', '#a3d8ea': '#45bce6', '#f7dba0': '#ffd98a' },
  hilla: { ...SKY, '#8fbf9f': '#3f9f8a', '#8fcf74': '#6fc04a' }, hillb: { ...SKY, '#7f9fd0': '#5f7fd0', '#6fb583': '#3f9a55', '#9fd070': '#7cc84a', '#7fc4dd': '#2fb0e0' }, shopgate: { '#ffdf9a': '#ffd05a', '#ffe9b8': '#ffdc80', '#e3a878': '#d9703f' },
  forks: { ...SKY, '#9fd08c': '#6cc458', '#8bc77a': '#52b04c', '#a6d98f': '#74c862' }, clubroom: { '#6fae9f': '#0f8579', '#86c0b2': '#1f9a8c', '#a6d6c8': '#35ae9f' }, q423: { '#8fc0b4': '#1f9a8c', '#a6d0c5': '#35ae9f' }, q442: { '#a6d6dc': '#5cc8d8', '#bfe4e8': '#84d8e4', '#e3a878': '#d9703f' },
})
Object.assign(more, {
  hotela: () => climb([[84, 340], [80, 280], [86, 214], [92, 164]], 10, 9, 6) + pot(56, 398, 1.1, '#2f55d4', 0) + pot(346, 398, 1.1, '#e2362f', 2) + sparrow(150, 94, .9),
  hotelb: () => climb([[316, 340], [320, 280], [314, 214], [308, 164]], 10, 9, 6) + pot(56, 398, 1.1, '#2f9a55', 4) + pot(346, 398, 1.1, '#7d4fd0', 1) + sparrow(150, 94, .9),
  puzzlebox: () => plant(368, 316, 1.1, '#e0714a', 'spiky'), shopgate: () => pot(60, 398, 1.2, '#2f55d4', 0) + pot(344, 398, 1.2, '#7d4fd0', 3), clubroom: () => pot(22, 398, 1.4, '#2f55d4', 0) + pot(380, 398, 1.4, '#ffb81f', 1),
  forks: () => range(26, i => bloom(12 + (i * 83) % 376, 236 + (i * 47) % 156, 5.5, i)), hillb: () => range(14, i => bloom(120 + (i * 53) % 190, 352 + (i * 19) % 44, 6, i)),
})
Object.assign(more, {
  bigboard: () => range(9, i => bloom(24 + i * 45, 328 + (i % 2) * 8, 6, i)), seatsun: () => pot(30, 266, .8, '#2f55d4', 0) + pot(372, 266, .8, '#e2362f', 2), seatshade: () => climb([[47, 246], [46, 190], [47, 130]], 11, 9, 6) + climb([[359, 246], [359, 190], [359, 124]], 11, 9, 6),
  wetsteps: () => pot(24, 92, .8, '#e2362f', 2) + pot(376, 92, .8, '#ffb81f', 1),
})
/** A plucked chicken is pale, not the full strength of everything round it. */
LOOK.lecture = { '#ffb49a': '#ffc4b0', '#ffc4ac': '#ffd6c6', '#e0785f': '#e58a78' }
const draw = n => () => { reset(n.startsWith('stall') ? 41 : 60 + n.length, n); setSwap(LOOK[n] ?? {}); try { return every[n]() + (more[n]?.() ?? '') } finally { setSwap({}) } }
/** Loose things that are seen standing in a big scene, so they share its line. */
export const INSIDE = ['clock', 'kite', 'plant', 'lamp', 'bat', 'batonly', 'books', 'pencils', 'umbrella', 'ballred', 'ballblue', 'broken', 'steam', 'bagyellow', 'sack', 'goat', 'pour', 'jar', 'radio', 'phone', 'newspaper', 'clocklines', 'clocknumbers', 'stairs', 'bench', 'trolley', 'casenavy', 'cover', 'emptybox', 'feather', 'coin', 'note', 'palm', 'pocket', 'scalepost', 'beam', 'pan', 'mangotray', 'ticketmagic', 'ticketmusic', 'ticketpuppet'].filter(n => every[n])
export const detail = 3
export const art = Object.fromEntries([...[...SCENES, ...Object.keys(casework), ...Object.keys(matchday), ...Object.keys(morning), ...Object.keys(rooftop), ...Object.keys(teastall), ...Object.keys(hillroad), ...Object.keys(boatyard)].filter(n => every[n]).map(n => [n, draw(n)]), ...INSIDE.map(n => [n, () => { setSwap(LOOK[n] ?? {}); try { return big(every[n])() } finally { setSwap({}) } }])])
export const tiles = Object.fromEntries(Object.keys(art).map(n => [n, ['#1fc8b4', 0]]))
