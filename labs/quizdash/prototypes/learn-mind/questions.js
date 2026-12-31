// The pictures that unit 1's questions ask about. The scene is the middle three quarters of the square (y 50 to 350).
import { part, ink, st, fill, box, rr, ell, poly, range } from './kit.js'
import { wood } from './props.js'
import { p, plank, laddoo, clock } from './room.js'
const STEEL = { lc: '#7f93a0', hc: '#7f93a0' }

// ---- 1.1.2 a kitchen shelf: cooker, plates, rolling pin, toy dinosaur, and no glasses ----
const shelfWall = () => fill(box(-10, 40, 420, 320), '#d6ebe4') + range(40, i => part(box(-6 + (i % 8) * 52, 46 + Math.floor(i / 8) * 52, 49, 49), i % 3 ? '#e4f3ec' : '#d9eee6', { ink: 0, wax: '#f1faf5' }))
const cooker = () => p('M40 176H134L130 248Q128 258 87 259Q46 258 44 248Z', '#cfd8dd', { ...STEEL, ink: 1.8, wax: '#e6edf0', hatch: 'r', on: st('M56 184V246M68 184V250', '#ffffff', 5) }) + p('M34 176Q36 156 87 153Q138 156 140 176Z', '#dfe7ea', { ...STEEL, ink: 1.6, on: st('M52 170q8 -9 24 -10', '#ffffff', 4) }) + p(rr(74, 134, 26, 20, 4), '#5d4a52', { ink: 1.2 }) + p(rr(81, 118, 12, 18, 3), '#aebcc5', { ...STEEL }) + p('M136 164L196 158Q203 164 196 172L138 178Z', '#5d4a52', { ink: 1.3, on: st('M146 168L188 164', '#8a7580', 3) }) + p(rr(28, 188, 16, 26, 5), '#5d4a52', { ink: 1.1 })
const plates = () => range(7, i => p(`M${206 - i % 2} ${252 - i * 9}Q250 ${264 - i * 9} ${294 + i % 2} ${252 - i * 9}L${286} ${257 - i * 9}Q250 ${268 - i * 9} 214 ${257 - i * 9}Z`, i % 2 ? '#dfe7ea' : '#c6d1d7', { ...STEEL, ink: 1.1 })) + p(ell(250, 197, 45, 9), '#e6edf0', { ...STEEL, ink: 1.4, on: st(ell(250, 197, 33, 5.500), '#b3c0c8', 1.8) + st('M218 195q10 -5 24 -5', '#ffffff', 3) })
const dino = () => p('M322 259Q318 236 328 226Q318 214 326 204Q318 184 334 172Q352 162 366 172L380 180Q386 188 376 192L360 194Q356 200 360 210Q376 218 378 236L390 259H366L364 248H346L344 259Z', '#7fc088', { lc: '#3f7d55', ink: 1.7, wax: '#a6d9a4', hatch: 'r', on: fill(ell(352, 236, 13, 16), '#d9efc4') }) + [[327, 180], [320, 196], [321, 214], [319, 232]].map(([x, y]) => p(poly([x + 4, y - 7], [x - 9, y - 1], [x + 4, y + 7]), '#ffd46e', { lc: '#b98a3a', ink: .9 })).join('') + fill(ell(357, 178, 3), '#3b2b30') + st('M368 187h9', '#3f7d55', 2) + st('M362 216l10 6', '#3f7d55', 3)
const kitchenShelf = () => shelfWall() + p(poly([62, 278], [80, 278], [62, 318]), '#b57447', { ink: 1.2 }) + p(poly([338, 278], [320, 278], [338, 318]), '#b57447', { ink: 1.2 }) + plank(14, 260, 372, 18, '#d99a68', { ink: 1.6, hatch: 'b' }) + cooker() + plates()
  + dino()
  // the rolling pin stands on its end between the plates and the dinosaur
  + p(rr(303, 238, 9, 21, 4), '#a86a43', { ink: 1 }) + p(rr(303, 136, 9, 22, 4), '#a86a43', { ink: 1 }) + p(rr(298, 156, 19, 84, 6), '#e2a673', { lc: '#8f5836', ink: 1.5, hatch: 'r', on: wood(298, 156, 19, 84, '#c98a58') + st('M303 164V230', '#f6d3ad', 3) })

// ---- 1.2.3 four trays from above ----
const tray = (x, y) => fill(ell(x + 3, y + 7, 74, 71), '#e0b793', .6) + p(ell(x, y, 72, 69), '#cfd8dd', { ...STEEL, ink: 1.8, wax: '#e6edf0' }) + p(ell(x, y, 60, 57), '#e9eff1', { ...STEEL, ink: 1.1, wax: '#f8fbfb' })
const garland = (x, y) => range(15, i => { const a = .5 + i / 14 * 2.9; return p(ell(x - Math.cos(a) * 45, y + 4 - Math.sin(a) * 42, 7), i % 3 ? '#ffa63d' : '#ffd046', { lc: '#c9701f', ink: .9, on: st(`M${x - Math.cos(a) * 45 - 3} ${y + 4 - Math.sin(a) * 42}h6`, '#fff0b8', 1.6) }) })
const lemon = (x, y, r = 14) => p(`M${x - r * 1.35} ${y}Q${x - r} ${y - r} ${x} ${y - r}Q${x + r} ${y - r} ${x + r * 1.35} ${y}Q${x + r} ${y + r} ${x} ${y + r}Q${x - r} ${y + r} ${x - r * 1.35} ${y}Z`, '#ffdf57', { lc: '#b98a3a', ink: 1.3, wax: '#fff0a0', hatch: 'r', on: st(`M${x - r * .6} ${y - r * .4}q${r * .3} ${-r * .3} ${r * .7} ${-r * .3}`, '#fffbe0', 3) })
const bangles = (x, y) => [[0, 0], [13, 7]].map(([a, b]) => st(ell(x + a, y + b, 15), '#a8332e', 7) + st(ell(x + a, y + b, 15), '#e0524a', 4.500) + range(8, i => fill(ell(x + a + Math.cos(i * .785) * 15, y + b + Math.sin(i * .785) * 15, 1.700), '#ffe08a'))).join('')
const shehnai = (x, y) => p(poly([x - 30, y - 12], [x - 28, y - 16], [x + 20, y + 4], [x + 15, y + 13]), '#8f5836', { ink: 1.2, on: st(`M${x - 24} ${y - 12}L${x + 16} ${y + 7}`, '#c98a58', 2) }) + range(5, i => fill(ell(x - 17 + i * 7, y - 7 + i * 3.1, 1.500), '#3b2b30')) + p(poly([x + 20, y + 2], [x + 36, y + 2], [x + 27, y + 24], [x + 14, y + 14]), '#f5c84c', { lc: '#a8763c', ink: 1.2, wax: '#ffe08a' }) + st(`M${x - 30} ${y - 14}l-7 -3`, '#f5c84c', 3)
const cone = (x, y) => p(poly([x - 9, y - 22], [x + 9, y - 20], [x - 4, y + 20]), '#5fa874', { lc: '#2f6b45', ink: 1.2, wax: '#8fcf96', on: st(`M${x - 8} ${y - 12}l16 2M${x - 7} ${y - 4}l12 2`, '#ffe08a', 2.6) }) + st(`M${x - 4} ${y + 21}q-2 6 4 8`, '#7a3f28', 3)
const spanner = (x, y) => st(`M${x - 20} ${y + 16}L${x + 14} ${y - 12}`, '#7f93a0', 11) + st(`M${x - 20} ${y + 16}L${x + 14} ${y - 12}`, '#b9c6cd', 7) + p(poly([x + 8, y - 20], [x + 18, y - 28], [x + 19, y - 17], [x + 28, y - 13], [x + 20, y - 3], [x + 8, y - 6]), '#b9c6cd', { ...STEEL, ink: 1.2 })
const sock = (x, y) => p(`M${x - 9} ${y - 22}H${x + 9}V${y + 2}Q${x + 26} ${y + 6} ${x + 24} ${y + 16}Q${x + 20} ${y + 22} ${x + 6} ${y + 20}Q${x - 11} ${y + 17} ${x - 9} ${y + 2}Z`, '#7fabe0', { lc: '#345f97', ink: 1.3, wax: '#b5d2f2', on: st(`M${x - 9} ${y - 17}h18M${x - 9} ${y - 3}h18`, '#fff8ee', 3.4) })
const ticket = (x, y) => p(poly([x - 22, y - 8], [x + 19, y - 15], [x + 22, y + 6], [x - 19, y + 13]), '#ffd9a0', { lc: '#b8792e', ink: 1.2, on: st(`M${x - 14} ${y - 3}l22 -4M${x - 13} ${y + 5}l16 -3`, '#a86a43', 2.2) + st(`M${x + 12} ${y - 12}l2 16`, '#b8792e', 1.3) })
const map = (x, y) => p(poly([x - 26, y - 14], [x - 9, y - 19], [x + 8, y - 14], [x + 25, y - 19], [x + 26, y + 14], [x + 9, y + 19], [x - 8, y + 14], [x - 25, y + 19]), '#e9f3d8', { lc: '#6f9b6a', ink: 1.3, on: st(`M${x - 22} ${y + 8}q14 -20 24 -8t20 -10`, '#dc5a4c', 2.6) + st(`M${x - 9} ${y - 19}v33M${x + 8} ${y - 14}v33`, '#a9c79a', 1.6) + fill(ell(x + 16, y + 6, 7, 5), '#a9dcec') })
const suitcase = (x, y) => st(`M${x - 8} ${y - 17}v-8h16v8`, '#256e69', 4) + p(rr(x - 25, y - 17, 50, 36, 6), '#4fb0a6', { lc: '#256e69', ink: 1.5, wax: '#8fd0c8', hatch: 'r', on: st(`M${x - 13} ${y - 17}v36M${x + 13} ${y - 17}v36`, '#ffe08a', 4) })
const bottle = (x, y) => p(rr(x - 9, y - 18, 18, 42, 6), '#8fd0ee', { lc: '#32758c', ink: 1.4, wax: '#c3e6f5', on: st(`M${x - 4} ${y - 10}v26`, '#ffffff', 3) + fill(box(x - 9, y - 1, 18, 10), '#fff8ee') }) + p(rr(x - 6, y - 28, 12, 10, 2), '#dc5a4c', { ink: 1.1 })
const T = [[104, 126], [296, 126], [104, 274], [296, 274]]
const cloth = () => part(box(-10, 40, 420, 320), '#f7dcc0', { ink: 0, wax: '#fdeadb' }) + range(9, i => st(`M${i * 50} 40V360`, '#f3cfae', 5)) + range(7, i => st(`M-10 ${50 + i * 50}H410`, '#f3cfae', 5))
const trays = () => { const [a, b, c, d] = T; return cloth() + T.map(q => tray(...q)).join('')
  + garland(...a) + bangles(a[0] - 24, a[1] + 10) + cone(a[0] + 6, a[1] - 8) + shehnai(a[0] + 10, a[1] + 34)
  + garland(...b) + spanner(b[0] - 20, b[1] + 14) + sock(b[0] + 14, b[1] - 4) + lemon(b[0] + 14, b[1] + 36, 12)
  + lemon(c[0] - 24, c[1] - 22, 17) + lemon(c[0] + 24, c[1] - 18, 17) + lemon(c[0] - 21, c[1] + 22, 17) + lemon(c[0] + 25, c[1] + 24, 17)
  + map(d[0] - 20, d[1] - 27) + suitcase(d[0] + 26, d[1] - 16) + ticket(d[0] - 24, d[1] + 25) + bottle(d[0] + 20, d[1] + 32) }

// ---- 1.3.3 the board of who said what. The radio, phone and newspaper are laid on by export.ts ----
const paper = (x, y, w, h, on = '') => p(rr(x, y, w, h, 3), '#fffaf0', { lc: '#b98a72', ink: 1.3, wax: '#fff3e2', on }) 
const tack = (x, y) => p(ell(x, y, 6), '#dc5a4c', { lc: '#9a3328', ink: 1, on: st(`M${x - 2} ${y - 2}h1`, '#ffc3b3', 2.4) })
const board = () => p(rr(6, 54, 388, 292, 10), '#a86a43', { lc: '#7a4a2e', ink: 2, on: wood(6, 54, 388, 292, '#8f5836') }) + p(box(20, 68, 360, 264), '#e8bf8d', { ink: 1, wax: '#f1d0a5', on: range(70, i => fill(ell(24 + (i * 67) % 352, 72 + (i * 41) % 256, 1.700), '#cf9f68')) })
  + [32, 148, 264].map(x => paper(x, 82, 104, 100) + paper(x, 220, 104, 98)).join('')
  // a train, a mango and a bridge
  + p(rr(40, 250, 88, 40, 8), '#5a8fd0', { lc: '#345f97', ink: 1.5, wax: '#8fb6e4', on: st('M40 276H128', '#ffd46e', 5) }) + [48, 68, 88].map(x => p(rr(x, 256, 14, 13, 2), '#d6eefb', { lc: '#345f97', ink: 1 })).join('') + p(rr(108, 256, 15, 30, 2), '#3f6fb0', { lc: '#345f97', ink: 1 }) + [54, 74, 96, 114].map(x => p(ell(x, 293, 6.500), '#5d5560', { ink: 1 })).join('') + st('M38 302H130', '#9c8672', 3.4)
  + p('M170 286Q160 262 180 248Q202 236 222 252Q236 270 220 290Q198 312 180 300Q172 296 170 286Z', '#ffb43d', { lc: '#b8792e', ink: 1.6, wax: '#ffd46e', hatch: 'r', on: fill(ell(184, 270, 15, 19), '#f58b52', .55) + st('M196 254q12 0 18 10', '#ffe6a8', 5) }) + st('M205 246q2 -8 8 -11', '#8f5836', 4) + p('M212 238Q226 226 238 236Q228 248 212 238Z', '#6fb583', { lc: '#3f7d55', ink: 1.1 })
  + fill(box(268, 292, 96, 16), '#a9dcec') + st('M272 298h16M300 303h20M332 297h20', '#eafaff', 2.6) + p('M266 270H366V282H358Q350 268 334 282H330Q316 262 302 282H298Q282 268 274 282H266Z', '#d9a878', { lc: '#8f5836', ink: 1.4 }) + [[270, 280], [294, 280], [330, 280], [354, 280]].map(([x, y]) => p(box(x, y, 8, 22), '#c98f60', { lc: '#8f5836', ink: 1.1 })).join('') + st('M266 263H366', '#8f5836', 2.4) + st(range(8, i => `M${269 + i * 13.500} 263v7`), '#8f5836', 2)
  // red string: radio to train, phone to mango, newspaper to bridge
  + [[84, 84], [200, 200], [316, 316]].map(([x, X]) => st(`M${x} 178Q${x + 8} 202 ${X} 226`, '#d9534a', 3.4) + tack(x, 178) + tack(X, 226)).join('')

// ---- 1.4.3 two sheets for the clocks, which export.ts lays on ----
const sheets = () => cloth() + paper(16, 78, 178, 222) + paper(206, 78, 178, 222) + tack(105, 82) + tack(295, 82)

// ---- 1.5.4 the bench, as it was and as it was drawn ----
const bench = (X, lid, lc) => { const x = n => X + n; return paper(X, 72, 180, 226) + part(box(x(8), 82, 164, 176), '#d9eee9', { ink: 0, wax: '#eaf7f3' }) + part(box(x(8), 226, 164, 32), '#b9d99a', { ink: 0, wax: '#cfe7b4' })
  + plank(x(28), 206, 9, 42, '#a86a43', { hatch: 'r' }) + plank(x(142), 206, 9, 42, '#a86a43', { hatch: 'r' }) + plank(x(16), 196, 148, 12, '#d99a68', { ink: 1.5 })
  + p(rr(x(34), 150, 62, 45, 7), '#cfd8dd', { ...STEEL, ink: 1.6, wax: '#e6edf0', hatch: 'r', on: st(`M${x(45)} 156v32`, '#ffffff', 4.500) + st(`M${x(34)} 172h62`, '#9fb0ba', 2.4) }) + p(`M${x(30)} 151Q${x(32)} 131 ${x(65)} 130Q${x(98)} 131 ${x(100)} 151Z`, lid, { lc, ink: 1.6, on: st(`M${x(42)} 144q6 -7 18 -8`, '#ffffff', 3) }) + st(`M${x(56)} 130q9 -14 18 0`, lc, 4)
  + st(`M${x(150)} 106Q${x(148)} 96 ${x(140)} 100`, '#3f3a48', 5) + p(poly([x(147), 118], [x(154), 118], [x(128), 194], [x(121), 192]), '#4d4757', { lc: '#2b2733', ink: 1.4, wax: '#6d6679', on: st(`M${x(148)} 126L${x(127)} 186`, '#7f788c', 2) }) + st(`M${x(151)} 118L${x(152)} 104`, '#8a7580', 3.4) }
const benches = () => cloth() + bench(14, '#6fb583', '#3f7d55') + bench(206, '#ffd046', '#a8763c')

// ---- 1.6.2 the camera's picture: a box, three laddoos, an orange wing ----
const photo = () => fill(box(-10, 40, 420, 230), '#fbe0cb') + range(15, i => part(box(-10 + i * 28, 40, 14, 226), '#fdeadb', { ink: 0, wax: '#fff3e8' })) + clock(['M54 92L62 99', 'M54 92L69 100'])
  + p(rr(138, 44, 178, 128, 4), '#fff8ee', { ink: 1.6 }) + p(box(148, 54, 158, 108), '#bfe5f2', { ink: 1, on: fill(ell(274, 78, 12), '#ffd46e') + fill('M140 162V136Q180 104 222 134Q262 112 310 138V162Z', '#7fc088') + fill(ell(196, 76, 20, 8), '#ffffff', .9) }) + p(box(223, 54, 8, 108), '#fff8ee', { ink: 1 }) + p(box(148, 104, 158, 7), '#fff8ee', { ink: 1 }) + p(rr(219, 114, 16, 6, 3), '#d9a050', { ink: .9 }) + p(rr(132, 168, 190, 10, 3), '#fff8ee', { ink: 1.2, hatch: 'b' })
  + part(box(-10, 262, 420, 100), '#d99a68', { ink: 0, wax: '#e8b487', on: wood(-10, 262, 420, 100, '#c08354') }) + p(box(-10, 256, 420, 9), '#e8b487', { ink: 1.1 })
  // an open book
  + p('M18 300Q48 282 78 298Q108 282 138 296L146 336Q112 324 80 340Q46 326 10 340Z', '#5a8fd0', { lc: '#345f97', ink: 1.5 }) + p('M24 296Q50 280 78 296Q106 280 132 292L139 328Q110 318 80 332Q48 320 16 332Z', '#fffaf0', { lc: '#9c8672', ink: 1.4, on: st('M78 297L80 330', '#d9c7b0', 2.6) + st('M32 302q18 -8 38 -1M30 311q20 -8 41 -1M27 320q22 -7 45 0M88 300q18 -8 36 -4M89 309q18 -7 38 -4M90 318q18 -6 40 -3', '#b3a18f', 2.4) })
  // the box, open, with three left
  + fill(ell(236, 330, 82, 9), '#a86a43', .4) + p(ell(236, 262, 74, 18), '#8d9fa9', { ...STEEL, ink: 1.4 }) + laddoo(204, 252, 22) + laddoo(250, 249, 23) + laddoo(228, 238, 21)
  + p('M162 262Q168 282 236 286Q304 282 310 262L304 318Q300 334 236 336Q172 334 168 318Z', '#cfd8dd', { ...STEEL, ink: 1.8, wax: '#e6edf0', hatch: 'r', on: st('M180 282V318M190 285V322', '#ffffff', 5) + st('M166 296Q236 318 306 296', '#9fb0ba', 2.6) }) + p(ell(354, 322, 34, 11), '#dfe7ea', { ...STEEL, ink: 1.5, on: st('M332 320q8 -6 22 -6', '#ffffff', 3) }) + p(ell(354, 319, 7, 3.4), '#aebcc5', { ...STEEL, ink: 1 })
  // Dash's wing
  + p('M412 178Q372 168 342 184Q322 190 314 200Q306 208 314 212Q324 212 332 208Q322 218 330 222Q340 222 348 216Q342 228 352 230Q366 230 376 224Q392 238 412 240Z', '#f47b3a', { lc: '#a8461b', ink: 2, wax: '#ffa56c', hatch: 'b', on: st('M396 188Q368 184 344 196M398 204Q376 204 356 212M402 220Q388 220 376 224', '#d95f22', 3) + st('M390 180q-20 -4 -36 4', '#ffc49a', 3.4) }) + laddoo(305, 194, 19) + p('M322 196Q312 200 308 208Q314 214 324 208Z', '#f47b3a', { lc: '#a8461b', ink: 1.2 })

const list = { q112: kitchenShelf, q123: trays, q133: board, q143: sheets, q154: benches, q162: photo }
export const detail = 1
export const tiles = Object.fromEntries(Object.keys(list).map(k => [k, ['#fbe0cb', 0]]))
export const art = list
