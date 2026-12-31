// The five other places of the course, one for each unit. Same pastel crayon as Dash's study in room.js.
import { part, ink, st, fill, box, rr, ell, poly, cloud, range } from './kit.js'
import { plant, wood, marigold } from './props.js'
import { p, plank } from './room.js'
const f = n => +n.toFixed(1)
const sky = (c = '#cfe9ef', w = '#e2f3f5') => part(box(-10, -10, 420, 420), c, { ink: 0, wax: w })

// ---- a railway platform ----
const coachWindow = x => p(rr(x, 118, 46, 44, 6), '#fff3df', { lc: '#345f97', ink: 1.1, on: fill(box(x, 118, 46, 44), '#bfe5f2') + st(range(4, i => `M${x} ${126 + i * 10}H${x + 46}`), '#7f9fc4', 2.4) + st(`M${x + 6} 124l10 10`, '#ffffff', 3) })
const platformBare = () => sky() + fill(cloud(300, 40, 34, 12), '#ffffff', .9) + range(6, i => fill(cloud(i * 80, 104, 46, 28 + (i % 2) * 10), i % 2 ? '#a9d8b0' : '#bbe2bd'))
  + p(rr(-20, 92, 330, 146, 14), '#6fa3dc', { lc: '#345f97', ink: 1.6, wax: '#92bbe8', on: fill(box(-20, 176, 340, 15), '#ffe0a0') + fill(box(-20, 92, 340, 9), '#5688c4') }) + [14, 72, 214].map(coachWindow).join('')
  + p(rr(136, 112, 60, 122, 6), '#5a8fd0', { lc: '#345f97', ink: 1.3, on: fill(rr(146, 122, 40, 42, 4), '#bfe5f2') + st('M152 128l9 9', '#ffffff', 3) }) + st('M130 134V206M202 134V206', '#ffd46e', 4) + p(rr(280, 118, 22, 60, 4), '#fff3df', { lc: '#345f97', ink: 1 })
  + p(box(-20, 238, 340, 10), '#5d6b76', { lc: '#434f59', ink: 1 }) + [30, 90, 230, 284].map(x => p(ell(x, 254, 15), '#8b98a3', { lc: '#434f59', ink: 1.1, on: fill(ell(x, 254, 6), '#cfd8dd') })).join('')
  + part(box(-10, 262, 420, 150), '#efd9bd', { ink: 0, wax: '#f8e8d2' }) + part(box(-10, 262, 420, 15), '#ffd46e', { ink: 0, wax: '#ffe39a' }) + st('M-8 300H408M-8 340H408M60 277v23M170 277v23M290 277v23M20 300v40M120 300v40M230 300v40M340 300v40', '#dcbf9c', 1.8)
  + p(poly([-10, 14], [410, 14], [410, 34], [-10, 34]), '#c9705c', { lc: '#8f4534', ink: 1.4, hatch: 'b' }) + range(14, i => p(`M${-8 + i * 30} 34h30l-15 15Z`, '#f3ab95', { lc: '#a85a48', ink: .8 })) + [326].map(x => plank(x, 34, 14, 262, '#4fb0a6', { lc: '#256e69', ink: 1.3, hatch: 'r' }) + p(rr(x - 7, 286, 28, 14, 3), '#3f9a92', { lc: '#256e69' })).join('')
  + p(rr(342, 74, 4, 20, 1), '#5d6b76') + p(ell(362, 104, 25), '#f28a72', { lc: '#b4523f', ink: 1.3 }) + p(ell(362, 104, 19), '#fffaf0', { lc: '#b4523f', on: range(12, i => { const a = i * Math.PI / 6; return fill(ell(f(362 + Math.cos(a) * 15), f(104 + Math.sin(a) * 15), i % 3 ? .9 : 1.7), '#8a4b3f') }) }) + st('M362 104V92M362 104L371 109', '#5d3a44', 2.4)
  + p(rr(214, 54, 104, 32, 4), '#ffd46e', { lc: '#a8763c', ink: 1.4 }) + st('M232 62v16q12 0 12 -8t-12 -8M251 78l6 -16l6 16M253 73h8M280 64q-10 -4 -10 3q10 1 10 6q-1 7 -11 3M288 62v16M300 62v16M288 70h12', '#4a3a40', 2.6) + st('M232 50V54M300 50V54', '#5d6b76', 3)
// luggage: a trunk, a suitcase, a rolled bed and a water bottle
const luggage = () => fill(ell(116, 372, 104, 11), '#d9b991', .7) + p(rr(30, 310, 116, 62, 5), '#c98a55', { lc: '#8f5836', ink: 1.6, hatch: 'r', on: wood(30, 310, 116, 62, '#b57447') + fill(box(30, 326, 116, 5), '#8f5836', .6) }) + p(rr(80, 320, 16, 15, 3), '#ffd46e', { lc: '#a8763c' }) + [32, 134].map(x => p(rr(x, 311, 10, 12, 2), '#ffe0a0', { lc: '#a8763c', ink: .9 })).join('')
  + p(rr(42, 280, 92, 31, 14), '#f59b86', { lc: '#b4523f', ink: 1.3, wax: '#fbb7a4', on: st('M62 278V312M112 278V312', '#8f5836', 5) }) + p(ell(128, 295.500, 9, 14), '#fbc4b4', { lc: '#b4523f', ink: 1 }) + st('M128 290q5 5 0 10', '#d9705c', 1.8)
  + st('M176 306V292H206V306', '#345083', 5) + p(rr(156, 304, 70, 68, 9), '#4fb0a6', { lc: '#256e69', ink: 1.5, wax: '#74c7be', hatch: 'r', on: st('M170 306V370M212 306V370', '#8fd0c8', 4) }) + p(rr(178, 326, 26, 18, 3), '#fff1d6', { lc: '#256e69', ink: .9, on: st('M183 332h15M183 338h9', '#9fb0ba', 2) }) + [170, 212].map(x => p(ell(x, 374, 4.5), '#434f59')).join('')
  + plank(262, 336, 110, 11, '#c27f50', { ink: 1.3 }) + plank(262, 310, 110, 10, '#cf8d5c', { ink: 1.2 }) + plank(272, 310, 8, 68, '#a86a43') + plank(354, 310, 8, 68, '#a86a43')
  + p(rr(300, 312, 14, 24, 4), '#bfe5f2', { lc: '#5aa6c0', on: fill(box(300, 321, 14, 16), '#8fd0ee') }) + p(rr(303, 306, 8, 6, 2), '#5a8fd0', { lc: '#345f97', ink: .8 })

const platform = () => platformBare() + luggage()

// ---- a street market ----
const mango = (x, y, c = '#ffc24b') => p(`M${x - 11} ${y + 2}Q${x - 10} ${y - 10} ${x + 1} ${y - 9}Q${x + 12} ${y - 7} ${x + 10} ${y + 3}Q${x + 6} ${y + 11} ${x - 3} ${y + 9}Q${x - 10} ${y + 8} ${x - 11} ${y + 2}Z`, c, { ink: .9, lc: '#b8792e', wax: '#ffdc8c', on: fill(ell(x + 6, y - 4, 6, 5), '#f59b5a', .6) })
const round = (c, l, g) => (x, y) => p(ell(x, y, 10, 9), c, { ink: .9, lc: l }) + st(`M${x - 5} ${y - 3}q2 -3 5 -3`, '#ffffff', 1.8) + (g ? st(`M${x} ${y - 9}l3 -4M${x - 4} ${y - 8}l4 1l4 -1`, '#5fa874', 1.8) : '')
const heap = (cx, y, n, draw) => range(n, r => range(n - r, i => draw(cx + (i - (n - r - 1) / 2) * 19, y - r * 14)))
const slate = (x, y, s) => plank(x + 13, y + 20, 4, 24, '#c27f50') + p(rr(x, y, 34, 24, 3), '#4f6d68', { lc: '#a86a43', ink: 1.6 }) + st(s, '#fff8ee', 2.4)
const rupee = (x, y) => `M${x} ${y}h8M${x} ${y + 4}h8M${x + 1} ${y}q6 0 5 4q-1 4 -5 4l6 6`
const market = () => sky() + fill(cloud(80, 34, 30, 11), '#ffffff', .9) + range(4, i => p(box(-6 + i * 106, 40 + (i % 2) * 20, 100, 260), ['#f7d9c0', '#d6e8dc', '#f3dfe6', '#fbe7bd'][i], { ink: .8, lc: '#cda58c', on: range(4, j => fill(rr(8 + i * 106 + (j % 2) * 46, 62 + Math.floor(j / 2) * 54, 26, 34, 4), '#a9cfd9')) }))
  + part(box(-10, 316, 420, 100), '#f0d3ab', { ink: 0, wax: '#f8e2c4' }) + st('M20 388h60M300 392h70M180 396h40', '#dcb98a', 3)
  + part(box(40, 118, 320, 130), '#e7c39c', { ink: 0, wax: '#f0d3b2' }) + [34, 352].map(x => plank(x, 92, 13, 280, '#c27f50', { ink: 1.3, hatch: 'r' })).join('')
  + range(9, i => p(`M${14 + i * 41.500} 62H${55.5 + i * 41.500}V104Q${34.7 + i * 41.500} 124 ${14 + i * 41.500} 104Z`, i % 2 ? '#fff6e6' : '#7fc4bd', { ink: 1, hatch: 'b', hc: '#6d9c97', lc: '#4f8f89', wax: i % 2 ? '#ffffff' : '#a3d8d2' })) + plank(10, 54, 380, 10, '#c27f50', { ink: 1.3 })
  + range(15, i => marigold(f(48 + i * 21.700), f(122 + Math.sin(i / 14 * Math.PI * 3) ** 2 * 16), 6, i % 2 ? '#f5a34a' : '#ffd46e', i % 2 ? '#ffc98a' : '#ffe9a8', i % 2 ? '#dd7f35' : '#e0b04a'))
  // the scale hangs in the middle
  + st('M200 118V146M152 148H248M152 148L136 186M152 148L168 186M248 148L232 178M248 148L264 178', '#7f93a0', 2.4) + p(poly([194, 140], [206, 140], [200, 156]), '#ffd46e', { lc: '#a8763c' }) + mango(146, 182) + mango(159, 183, '#ffce66') + p('M130 186H174Q170 202 152 202Q134 202 130 186Z', '#cfd8dd', { lc: '#7f93a0', ink: 1.2 }) + p(rr(240, 164, 16, 14, 3), '#8b98a3', { lc: '#5d6b76' }) + p('M226 178H270Q266 194 248 194Q230 194 226 178Z', '#cfd8dd', { lc: '#7f93a0', ink: 1.2 })
  + heap(92, 256, 5, mango) + heap(200, 256, 5, round('#ef7f6c', '#a8443a', 1)) + heap(308, 256, 5, round('#a8cf7a', '#5f8f45'))
  + plank(26, 262, 348, 14, '#e2a673', { ink: 1.5, hatch: 'b' }) + part(box(38, 276, 324, 96), '#f7c46a', { ink: 1.3, lc: '#b8853a', wax: '#ffd98f', on: range(7, i => fill(poly([62 + i * 46, 292], [80 + i * 46, 324], [62 + i * 46, 356], [44 + i * 46, 324]), i % 2 ? '#f28a72' : '#7fc4bd') + fill(ell(62 + i * 46, 324, 6), '#fff1d6')) })
  + slate(74, 236, rupee(80, 241) + 'M94 241l-4 8h8M97 245v10') + slate(182, 236, rupee(188, 241) + 'M200 242h6q-1 5 -5 6q6 0 4 6q-3 2 -6 0') + slate(290, 236, rupee(296, 241) + 'M308 243q6 -4 6 1q0 4 -7 10h8')
  // rolled carpets lean at the side
  + [[338, '#d9705c', '#ffe0a0'], [362, '#5a7fc0', '#fff1d6']].map(([x, c, d]) => p(rr(x, 246, 24, 134, 9), c, { lc: '#7a4a4a', ink: 1.3, hatch: 'r', on: range(5, i => st(`M${x} ${270 + i * 24}l12 9l12 -9`, d, 3)) }) + p(ell(x + 12, 250, 11, 6), '#f3dcc8', { lc: '#7a4a4a', ink: 1, on: st(`M${x + 6} 250q6 -4 11 0q-3 4 -7 1`, c, 1.8) })).join('')
  + p('M18 384L28 342H84L94 384Z', '#dcab74', { lc: '#8f5836', ink: 1.3, on: st(range(3, i => `M20 ${352 + i * 11}H92`), '#b98350', 2.2) }) + range(6, i => p(`M${32 + i * 9} 344Q${26 + i * 10} 326 ${34 + i * 9} 316Q${42 + i * 9} 328 ${40 + i * 9} 344Z`, i % 2 ? '#b58bc4' : '#c9a3d6', { ink: .8, lc: '#7c4a86' }))

// ---- a detective's desk ----
const card = (x, y, w, h, on, a = '#dc5a4c') => p(rr(x, y, w, h, 3), '#fffaf0', { lc: '#b98a72', ink: 1.1, on }) + p(ell(x + w / 2, y + 3, 4.4), a, { ink: .8, lc: '#7a3a3a' })
const paw = (x, y, s = 1) => fill(ell(x, y, 6 * s, 5 * s), '#8a6a5c') + [[-7, -6], [-2.500, -10], [3, -10], [7.5, -6]].map(([a, b]) => fill(ell(x + a * s, y + b * s, 2.3 * s, 2.8 * s), '#8a6a5c')).join('')
const detective = () => part(box(-10, -10, 420, 300), '#cfe3dc', { ink: 0, wax: '#dff0ea' }) + st(range(9, i => `M${20 + i * 46} -8V250`), '#bcd6cd', 2)
  + p(rr(44, 26, 268, 184, 6), '#a86a43', { ink: 1.6, lc: '#7a4a2e' }) + p(box(55, 37, 246, 162), '#e8bf8d', { ink: .9, wax: '#f1d0a5', on: range(40, i => fill(ell(60 + (i * 67) % 236, 42 + (i * 41) % 152, 1.3), '#cf9f68')) })
  + card(70, 52, 58, 52, fill(box(75, 60, 48, 39), '#bfe5f2') + fill('M75 99V84Q92 70 104 84Q114 76 123 86V99Z', '#7fc088') + fill(ell(112, 69, 4.5), '#ffd46e')) + card(150, 46, 54, 62, paw(177, 84, 1.7), '#5a8fd0') + card(230, 56, 54, 48, st('M238 70h36M238 78h30M238 86h34M238 94h18', '#b3a18f', 2.8), '#6fb583')
  + card(96, 130, 62, 52, fill(rr(108, 146, 38, 26, 4), '#4fb0a6') + st('M119 146V139H135V146', '#256e69', 3) + st('M116 148V171M138 148V171', '#8fd0c8', 2.4), '#ffd46e') + card(200, 126, 66, 58, st('M212 172V142M212 172H256', '#8a6a5c', 2.4) + fill(box(218, 156, 8, 15), '#f28a72') + fill(box(231, 148, 8, 23), '#ffd46e') + fill(box(244, 162, 8, 9), '#6db4c9'))
  + st('M99 55L177 49L257 59L233 129L127 133L99 55M177 49L127 133', '#d9534a', 1.9)
  + part(box(-10, 268, 420, 142), '#cf8d5c', { ink: 0, wax: '#dea172', on: wood(-10, 268, 420, 142, '#b57447') }) + p(box(-10, 260, 420, 12), '#e2a673', { ink: 1.2, lc: '#8f5836' })
  // desk lamp
  + fill(poly([296, 176], [352, 178], [388, 318], [230, 318]), '#fff0b4', .4) + p(ell(356, 322, 33, 9), '#d9705c', { lc: '#8f3f33', ink: 1.4 }) + st('M356 318L376 238L338 178', '#d9705c', 7) + st('M354 312L373 239', '#f7a08f', 2) + p(ell(376, 238, 6.5), '#ffd46e', { lc: '#8f3f33' }) + p('M352 154Q318 138 300 164L292 184L346 196Q362 178 352 154Z', '#ef7f6c', { lc: '#8f3f33', ink: 1.6, wax: '#f7a08f', on: st('M308 168q6 -13 20 -14', '#fcd0c5', 4) }) + fill(ell(318, 189, 20, 5), '#fff3bf')
  // case notebook, pencil, cup, magnifying glass
  + p(poly([36, 296], [176, 288], [192, 372], [44, 382]), '#fffaf0', { lc: '#9c8672', ink: 1.5, wax: '#fff3e2', on: st('M112 290L118 378', '#d9c7b0', 2.6) + st('M52 312l46 -3M53 325l46 -3M55 338l34 -2M56 351l44 -3', '#b3a18f', 3) + st('M126 308h40M128 322h42M130 336h26', '#b3a18f', 3) + st('M130 352l8 8l18 -20', '#5fa874', 5) })
  + st('M176 392L246 356', '#ffc24b', 8) + st('M176 389L244 354', '#ffe0a0', 2.4) + st('M247 356l9 -4.500', '#f6dcb4', 6) + st('M256 351l3 -1.500', '#5d3a44', 3) + st('M172 394l6 -3', '#f59b86', 8)
  + p(ell(262, 306, 38), '#a86a43', { lc: '#7a4a2e', ink: 1.6 }) + p(ell(262, 306, 30), '#dff2f4', { lc: '#7a4a2e', ink: 1.1, on: paw(262, 312, 1.9) + st('M242 296q5 -12 16 -15', '#ffffff', 5) }) + st('M290 334L322 366', '#a86a43', 13) + st('M292 333L320 361', '#cf8d5c', 4)
  + plant(22, 268, 2, '#f0a65e', 'spiky')

// ---- a cricket stand ----
const seat = (x, y, c, l) => p(`M${x - 10} ${y}V${y - 12}Q${x} ${y - 18} ${x + 10} ${y - 12}V${y}Z`, c, { ink: .8, lc: l }) + p(rr(x - 11, y - 2, 22, 6, 2), c, { ink: .8, lc: l })
const flag = (x, y, c, d = 1) => st(`M${x} ${y}V${y - 46}`, '#8f5836', 2.6) + p(`M${x} ${y - 46}Q${x + 12 * d} ${y - 52} ${x + 20 * d} ${y - 44}T${x + 36 * d} ${y - 44}V${y - 26}Q${x + 24 * d} ${y - 22} ${x + 18 * d} ${y - 27}T${x} ${y - 28}Z`, c, { ink: 1, lc: '#8f5836' })
const tower = x => st(`M${x - 6} 172L${x} 44L${x + 6} 172M${x - 5} 150L${x + 4} 124L${x - 3} 100L${x + 2} 76`, '#9fb0ba', 3) + p(rr(x - 24, 20, 48, 28, 4), '#8b98a3', { lc: '#5d6b76', ink: 1.2 }) + range(8, i => fill(ell(x - 16 + (i % 4) * 10.700, 28 + Math.floor(i / 4) * 12, 4), '#fff3bf'))
const stand = () => sky('#c4e4f1', '#dcf0f6') + fill(cloud(120, 40, 34, 12), '#ffffff', .9) + fill(cloud(262, 66, 26, 9), '#ffffff', .85) + tower(36) + tower(364)
  + p(rr(132, 76, 136, 74, 5), '#4f6d68', { lc: '#33504b', ink: 1.6, hatch: 'r' }) + st('M146 92h26M182 92h16M146 106h40M218 90v16h12v-16ZM240 92l5 -3v17M150 126h16l-8 14M176 126h12v7h-12v7h12M204 126v14M214 126v14M226 126h12v14h-12Z', '#fff1d6', 2.8) + plank(150, 150, 7, 30, '#9fb0ba') + plank(243, 150, 7, 30, '#9fb0ba')
  + part(poly([-10, 178], [410, 178], [410, 300], [-10, 300]), '#f3dfc4', { ink: 1, lc: '#c9a888', wax: '#fbeedd' })
  + [200, 228, 256, 284].map((y, r) => st(`M-8 ${y + 5}H408`, '#d9bd9c', 3) + range(15, i => seat(6 + i * 28 + (r % 2) * 6, y, ...[['#f28a72', '#b4523f'], ['#7fc4bd', '#4f8f89'], ['#ffd46e', '#b98a3a'], ['#8fb6e6', '#4f77ab']][(i + r) % 4]))).join('')
  + flag(70, 222, '#f59b86') + flag(178, 250, '#ffd46e') + flag(318, 226, '#7fc088', -1) + p(rr(-10, 296, 420, 24, 2), '#fff8ee', { lc: '#b98a72', ink: 1.3, on: range(8, i => fill(rr(2 + i * 54, 301, 40, 14, 3), ['#6fa3dc', '#f28a72', '#7fc088', '#ffd46e'][i % 4])) })
  + part(box(-10, 320, 420, 92), '#9fd08f', { ink: 0, wax: '#b7deaa' }) + range(5, i => fill(poly([-10 + i * 92, 320], [36 + i * 92, 320], [20 + i * 100, 410], [-34 + i * 100, 410]), '#8cc47c', .5)) + part(poly([164, 332], [236, 332], [262, 404], [138, 404]), '#ecd0a0', { ink: 0, wax: '#f6e0ba' }) + st('M158 346H242M144 390H256', '#fffaf0', 3)
  + [190, 200, 210].map(x => st(`M${x} 384V348`, '#cf8d5c', 4.4)).join('') + st('M189 346h9M201 346h10', '#8f5836', 3) + p(ell(288, 376, 9), '#dc5a4c', { lc: '#9a3328', on: st('M283 369q6 7 1 14', '#fff1d6', 1.8) })
  // what was left on one seat
  + p(rr(92, 232, 22, 26, 3), '#fff8ee', { lc: '#b4523f', ink: 1.1, on: st('M96 232V258M103 232V258M110 232V258', '#f28a72', 3) }) + [94, 101, 108, 98, 106].map((x, i) => fill(cloud(x + 1, 229 - (i > 2 ? 5 : 0), 5, 4, 5), i % 2 ? '#fff3cf' : '#ffe39a')).join('')

// ---- a kitchen in the morning ----
const dabba = (x, y, w, h) => p(rr(x, y - h, w, h, 4), '#cfd8dd', { lc: '#7f93a0', ink: 1.1, hatch: 'r', on: st(`M${x + 6} ${y - h + 7}V${y - 5}`, '#ffffff', 3) }) + p(rr(x - 1, y - h - 6, w + 2, 8, 3), '#dfe7ea', { lc: '#7f93a0' }) + p(ell(x + w / 2, y - h - 8, 3.4), '#aebcc5', { lc: '#7f93a0', ink: .8 })
const tall = (x, y, c, lid) => p(rr(x, y - 36, 26, 36, 5), '#e6f4f3', { lc: '#6f9ba0', ink: 1.1, on: fill(box(x, y - 27, 26, 30), c) + st(`M${x + 5} ${y - 31}V${y - 6}`, '#ffffff', 2.6) }) + p(rr(x + 1, y - 44, 24, 10, 3), lid, { ink: 1, lc: '#8f5836' })
const kitchen = () => part(box(-10, -10, 420, 420), '#fdeecb', { ink: 0, wax: '#fff6df' }) + range(5, j => range(14, i => fill(box(-6 + i * 30, 166 + j * 20, 28, 18), ['#d5ece4', '#c5e3da', '#e2f3ec'][(i * 5 + j * 3) % 3])))
  + p(rr(136, 24, 128, 118, 5), '#fff8ee', { ink: 1.4, hatch: 'r' }) + part(box(146, 34, 108, 98), '#cfeaf2', { ink: 0, wax: '#e2f4f8', on: fill(ell(176, 78, 21), '#ffdf8a') + fill('M140 134V108Q170 88 196 110Q226 92 260 112V134Z', '#a9d8a0') + fill('M140 134V122Q190 108 260 124V134Z', '#7fc088') }) + p(box(197, 34, 6, 98), '#fff8ee', { ink: .8 }) + p(rr(128, 140, 144, 9, 2), '#fff8ee', { ink: 1.1 }) + plant(240, 141, 1.25, '#f28a72', 'bush')
  + plank(14, 92, 108, 9, '#d99a68', { ink: 1.2, hatch: 'b' }) + dabba(20, 92, 30, 42) + dabba(56, 92, 27, 34) + dabba(88, 92, 28, 28) + plank(284, 92, 104, 9, '#d99a68', { ink: 1.2, hatch: 'b' }) + tall(290, 92, '#ffb84d', '#f28a72') + tall(322, 92, '#c98a55', '#ffd46e') + tall(354, 92, '#8fc07a', '#6db4c9')
  + plank(18, 122, 92, 6, '#cf8d5c') + [30, 54, 78, 100].map((x, i) => st(`M${x} 128v7`, '#7f93a0', 2.4) + (i === 2 ? p(ell(x, 142, 7), '#ffd46e', { lc: '#a8763c' }) + fill(ell(x, 142, 3), '#fdeecb') + st(`M${x} 149v20M${x} 162h5M${x} 168h6`, '#e0ab3c', 3.6) : p(rr(x - 1.500, 135, 3, 26, 1), '#cfd8dd', { lc: '#7f93a0', ink: .8 }) + p(ell(x, 166, 7, 8), '#dfe7ea', { lc: '#7f93a0', ink: 1 }))).join('')
  + p(box(-10, 266, 420, 15), '#fff8ee', { lc: '#b98a72', ink: 1.3, hatch: 'b' }) + part(box(-10, 281, 420, 130), '#7fb8b0', { ink: 0, wax: '#98c9c2' }) + [6, 106, 206, 306].map(x => p(rr(x, 292, 90, 106, 4), '#8fc6be', { lc: '#4f8f89', ink: 1.2, wax: '#a8d6cf', on: st(rr(x + 11, 304, 68, 82, 3), '#6fada5', 2.4) }) + p(rr(x + 37, 314, 18, 6, 3), '#ffd46e', { lc: '#a8763c', ink: .9 })).join('')
  // stove with a pressure cooker and a pan of chai
  + p(rr(26, 246, 146, 20, 4), '#8b98a3', { lc: '#5d6b76', ink: 1.3, hatch: 'b' }) + [48, 98, 148].map(x => p(ell(x, 257, 5), '#e6ebee', { lc: '#5d6b76', ink: .9 })).join('') + [44, 120].map(x => range(5, i => fill(`M${x + i * 8} 246q-3 -5 0 -9q4 4 3 9Z`, i % 2 ? '#5aa6e0' : '#ffb45e'))).join('')
  + p('M32 206H92V228Q90 238 80 238H44Q34 238 32 228Z', '#cfd8dd', { lc: '#6d818d', ink: 1.5, wax: '#e6edf0', hatch: 'r', on: st('M41 212V230', '#ffffff', 4) }) + p('M28 206Q32 188 62 187Q92 188 96 206Z', '#dfe7ea', { lc: '#6d818d', ink: 1.3 }) + p(rr(56, 174, 12, 14, 3), '#5d6b76', { lc: '#434f59' }) + p(rr(92, 208, 38, 9, 4), '#5d3a44', { ink: 1, lc: '#3b2b30' })
  + p('M112 218H158L153 238H117Z', '#aebcc5', { lc: '#6d818d', ink: 1.3, hatch: 'r' }) + p(ell(135, 218, 23, 5), '#c98a55', { lc: '#6d818d', ink: 1 }) + st('M157 222L184 212', '#8f5836', 6)
  // matka, glasses, a bowl of bananas
  + p('M212 236Q204 262 226 266H262Q284 262 276 236Q270 214 256 210V202H232V210Q218 214 212 236Z', '#e08d62', { lc: '#a0552f', ink: 1.6, wax: '#eba57f', hatch: 'r', on: st('M212 232Q244 242 276 232', '#fff1d6', 3) + range(6, i => fill(ell(222 + i * 9, 246 - Math.abs(i - 2.5), 1.8), '#fff1d6')) }) + p(rr(227, 195, 34, 9, 4), '#eba57f', { lc: '#a0552f', ink: 1.2 }) + p(ell(244, 193, 21, 4.5), '#cfd8dd', { lc: '#7f93a0' }) + p(ell(244, 188, 4), '#aebcc5', { lc: '#7f93a0' })
  + p('M290 238h20l-3 28h-14Z', '#e6f4f3', { lc: '#6f9ba0', on: fill('M291 248h18l-2 18h-14Z', '#bfe5f2') + st('M296 243l1 18', '#ffffff', 2.4) })
  + p('M328 246Q330 222 346 224Q340 238 352 244Z', '#ffd46e', { lc: '#a8763c', ink: 1.1 }) + p('M342 246Q346 220 364 226Q354 238 366 246Z', '#ffe08c', { lc: '#a8763c', ink: 1.1 }) + p('M320 244H380Q376 266 350 266Q324 266 320 244Z', '#6db4c9', { lc: '#32758c', ink: 1.4, hatch: 'r', on: st('M326 252Q350 260 376 251', '#fff1d6', 2.6) })

export { platformBare }
export const detail = 1
const list = { platform, market, detective, stand, kitchen }
export const tiles = Object.fromEntries(Object.keys(list).map(k => [k, ['#fff3e8', 0]]))
export const art = list
