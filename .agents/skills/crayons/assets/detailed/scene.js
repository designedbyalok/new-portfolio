// The full standard: one scene, drawn to the level of the pictures in references/. Study this before drawing.
import { move, part, ink, st, fill, box, rr, ell, poly, range, R, INK } from './kit.js'
import { leaf, plant, flower, marigold, garland, jar, tiles as tiling, wood, sparrow } from './props.js'
const WOOD = '#a5633a', DARK = '#7a4326', CREAM = '#fff1d6', RED = '#e2403c'
const wheel = (x, y, r) => part(ell(x, y, r), '#3b2a29', { ink: 2 }) + part(ell(x, y, r - 5), '#b0693c', { ink: 1.3, wax: '#c8834f', hatch: 'r' }) + part(ell(x, y, r - 11), '#5b3423', { ink: 1.1 })
  + range(10, i => { const a = i * Math.PI / 5 + .15, c = Math.cos(a), s = Math.sin(a); return part(poly([x + c * 5 - s * 1.7, y + s * 5 + c * 1.7], [x + c * (r - 9) - s * 1.4, y + s * (r - 9) + c * 1.4], [x + c * (r - 9) + s * 1.4, y + s * (r - 9) - c * 1.4], [x + c * 5 + s * 1.7, y + s * 5 - c * 1.7]), '#e0a24f', { ink: .7 }) })
  + part(ell(x, y, 7.5), '#f5c234', { ink: 1.2 }) + part(ell(x, y, 3.6), RED, { ink: .9 }) + range(8, i => fill(ell(x + Math.cos(i * .785) * (r - 8), y + Math.sin(i * .785) * (r - 8), 1.1), '#f5c234')) + st(`M${x - r * .75} ${y - r * .5}Q${x - r * .5} ${y - r * .84} ${x - r * .1} ${y - r * .92}`, '#8d7570', 1.6)
const puri = (x, y, r) => part(ell(x, y, r, r * .93), '#e39a3b', { ink: .9, on: fill(`M${x - r} ${y + r * .2}Q${x} ${y + r * .7} ${x + r} ${y}L${x + r} ${y + r}L${x - r} ${y + r}Z`, '#cb7c28') + st(`M${x - r * .55} ${y - r * .3}Q${x - r * .2} ${y - r * .75} ${x + r * .3} ${y - r * .65}`, '#ffd994', 1.5) + range(3, () => fill(ell(x + R(-.5, .6) * r, y + R(-.3, .5) * r, .7), '#a45a1a')) })
const dabba = (x, y, w, n) => range(n, i => part(rr(x - w / 2, y - (i + 1) * 9, w, 9, 2), '#c5ccd4', { ink: 1, hatch: 'r', on: st(`M${x - w * .3} ${y - i * 9 - 7}v5`, '#ffffff', 1.6) + ink(`M${x - w / 2} ${y - i * 9 - 6.5}h${w}`, .6, { twice: false }) })) + part(`M${x - w * .4} ${y - n * 9}Q${x} ${y - n * 9 - 6} ${x + w * .4} ${y - n * 9}Z`, '#dfe4e9', { ink: 1 }) + fill(ell(x, y - n * 9 - 4, 1.6), INK)
const crate = (x, y, w, h, fillIt) => part(box(x + 2, y - h - 2, w - 4, 8), '#4a2b20', { ink: .7 }) + fillIt + range(3, i => part(box(x, y - h + i * h / 3 + .8, w, h / 3 - 1.6), i % 2 ? '#c98a55' : '#bb7a47', { ink: .8, on: wood(x, y - h + i * h / 3, w, h / 3), hatch: [.75, 0, 1, 1] })) + part(box(x, y - h, 4, h), '#d79a63', { ink: .7 }) + part(box(x + w - 4, y - h, 4, h), '#a5633a', { ink: .7 })

export const detail = 3
export const tiles = { 'Street food': ['#f04a80', 1] }
export const motion = `
.t:hover .steam{animation:steam 2.4s steps(6) infinite}
.t:hover .glow{animation:glow 2.4s steps(6) infinite}
.t:hover .sway{animation:sway 2.4s steps(5) infinite}
.t:hover .peck{animation:peck 2.4s steps(2) infinite}
@keyframes steam{0%,100%{transform:none}50%{transform:translate(2px,-4px) scale(1.04,1.12)}}
@keyframes glow{0%,100%{transform:none}50%{transform:scale(1.35)}}
@keyframes sway{0%,100%{transform:none}25%{transform:rotate(7deg)}75%{transform:rotate(-7deg)}}
@keyframes peck{0%,30%,60%,100%{transform:none}38%,50%{transform:rotate(24deg)}44%{transform:rotate(8deg)}}
`
export const art = {
  'Street food': () => {
    const n = 11, x0 = 42, x1 = 358, w = (x1 - x0) / n
    return ''
      // ---- pavement ----
      + part(rr(6, 350, 388, 30, 14), '#dcc7a0', { ink: 0, wax: '#cbb288' }) + ink('M70 352l-7 26M150 352l-3 27M236 352l3 27M322 352l8 26', .7, { twice: false, c: '#a88c62' })
      // ---- inside the stall: lit back wall, shelf, jars ----
      + part(box(70, 96, 252, 130), '#f6cd74', { ink: 1.4, wax: '#fbdc92', hatch: [.8, 0, 1, 1], on: fill(box(70, 96, 252, 22), '#b9793a', .45) })
      + ink('M133 118V226M196 118V226M259 118V226', .7, { twice: false, c: '#b5823c' })
      + [[92, '#d9343a', '#f5c234'], [110, '#e8a02c', '#d9343a', '#a45a1a'], [128, '#4e9a3b', '#1b2468', '#2f6b2a'], [146, '#8a4a2c', '#f5c234'], [250, '#f0d9a0', '#138a86', '#b98a4a'], [268, '#c0392f', '#1b2468'], [286, '#e8a02c', '#d9343a', '#8a4a2c'], [303, '#4e9a3b', '#f5c234']].map((j, i) => jar(j[0], 153, 14.5, 19 + i % 3 * 2, j[1], j[2], j[3])).join('')
      + part(rr(172, 124, 56, 28, 2), '#2c4a43', { ink: 1.5, on: st('M179 131h20M179 137h26M179 143h17', '#e9efe2', 1.3) + st('M213 131h9M213 137h9M213 143h9', '#ffd76a', 1.3) }) + ink('M180 124L200 116L220 124', .8, { twice: false })
      + part(box(74, 153, 244, 5), WOOD, { ink: 1.2, on: wood(74, 153, 244, 5) }) + [96, 200, 302].map(x => part(poly([x - 2, 158], [x + 2, 158], [x + 2, 166]), DARK, { ink: .8 })).join('')
      // ---- posts ----
      + [62, 320].map(x => part(box(x, 94, 10, 132), WOOD, { ink: 1.7, hatch: 'r', on: wood(x, 94, 10, 132) + range(5, i => fill(box(x, 104 + i * 24, 10, 4), i % 2 ? '#f5c234' : '#138a86')) })).join('')
      // ---- lamps ----
      + [112, 200, 288].map((x, i) => ink(`M${x} 104V113`, 1, { twice: false }) + move('glow', fill(ell(x, 124, 12, 10), '#fff0ae', .6), x, 122, i * .3) + part(`M${x - 8} 121Q${x - 7} 112 ${x} 112Q${x + 7} 112 ${x + 8} 121Z`, '#1f7f79', { ink: 1.1, hatch: 'r' }) + fill(ell(x, 122.500, 4, 3), '#fff7d1')).join('')
      // ---- glass case of puris ----
      + part(box(80, 174, 84, 50), '#d9eef0', { ink: 0 }) + range(5, r => range(7 - r, i => puri(88 + i * 11.3 + r * 5.6, 217 - r * 8.8, 6)))
      + st('M88 218L116 176M97 219L126 176', '#ffffff', 2.6) + ink(box(80, 174, 84, 50), 1.9) + part(box(77, 169, 90, 6), WOOD, { ink: 1.2, on: wood(77, 169, 90, 6) }) + ink('M122 175V224', 1)
      + part(rr(103, 160, 13, 9, 1), CREAM, { ink: .9, on: st('M106 163h7M106 166h5', RED, 1) })
      // ---- stove and kadhai with frying kachoris ----
      + part(box(174, 211, 46, 13), '#59616d', { ink: 1.2, hatch: 'b' }) + [183, 197, 211].map(x => part(ell(x, 218, 2.600), '#c5ccd4', { ink: .8 })).join('') + range(5, i => fill(`M${181 + i * 7.500} 211q-2.500 -4 0 -7q3 3 2.500 7Z`, i % 2 ? '#4aa8f0' : '#8fd0ee'))
      + part('M170 188H224Q222 206 208 207H186Q172 206 170 188Z', '#3f4550', { ink: 1.6, hatch: 'r', on: st('M178 194q3 7 9 9', '#8b95a1', 1.8) }) + part(ell(197, 188, 27, 5.500), '#d98a2b', { ink: 1.2 }) + [[181, 187], [191, 189], [201, 186.500], [211, 189]].map(p => part(ell(p[0], p[1], 5.500, 3.300), '#efb155', { ink: .8, on: st(`M${p[0] - 3} ${p[1] - 1}q3 -2 6 0`, '#ffe0a0', 1) })).join('')
      + part(ell(166, 190, 4, 3), '#3f4550', { ink: 1 }) + part(ell(228, 190, 4, 3), '#3f4550', { ink: 1 })
      + move('steam', st('M187 180q-5 -6 0 -11t0 -10M203 180q-5 -6 0 -11t0 -10', '#fffdf4', 2), 196, 180)
      // ---- clay matka on a ring, red cloth, ladle ----
      + part('M240 224C228 208 231 190 248 184H270C287 190 290 208 278 224Z', '#cb6a3e', { ink: 1.7, wax: '#dd8656', hatch: 'r', on: st('M235 203q24 8 49 0', CREAM, 1.8) + st('M236 208l4 4l4 -4l4 5l4 -4l4 5l4 -4l4 5l4 -5l4 4l4 -4l4 4', CREAM, 1.2) + range(8, i => fill(ell(240 + i * 5.500, 217, 1.100), '#f5c234')) + st('M240 196q3 -6 8 -8', '#f0a884', 2) })
      + part('M243 186Q259 179 275 186L281 197Q275 201 272 196Q267 203 262 197Q257 203 252 197Q247 202 243 197Q240 200 237 197Z', RED, { ink: 1.200, hatch: 'r', on: range(6, i => fill(ell(244 + i * 6.300, 192 + i % 2 * 2, 1), CREAM)) }) + part(rr(245, 177, 28, 6, 2.500), '#cb6a3e', { ink: 1.200 }) + st('M265 178L276 160', '#aab3bd', 2.600) + ink('M264 178L275 159', .8) + part(ell(277, 158, 3.200), '#c5ccd4', { ink: .9 })
      // ---- steel tiffin, chutneys, leaf bowls ----
      + dabba(303, 224, 19, 3)
      + range(4, i => part(`M${224} ${221 - i * 3.400}q7 6 14 0Z`, i % 2 ? '#6da647' : '#568f38', { ink: .7 }))
      + [[288, '#3f9a4a'], [296, '#b4302f']].map(([x, c]) => part(`M${x - 4} 218h8l-1.500 6h-5Z`, '#dfe4e9', { ink: .9 }) + fill(ell(x, 218, 4, 1.500), c)).join('')
      // ---- counter ----
      + part(box(46, 224, 308, 12), WOOD, { ink: 1.900, wax: '#bd7a4b', on: wood(46, 224, 308, 12), hatch: 'b' })
      // ---- painted, tiled body ----
      + part(box(58, 236, 284, 72), '#1f8d84', { ink: 2, hatch: [.86, 0, 1, 1], on: tiling(58, 236, 284, 72, 12, ['#1f8d84', '#248f80', '#2ea091', '#187a74', '#1f8d84', '#39ab98']) })
      + part(rr(120, 243, 160, 57, 4), '#1b2f7a', { ink: 1.700, wax: '#26409a' }) + ink(rr(124, 247, 152, 49, 3), 1.300, { twice: false, c: '#f5c234' })
      + st('M151 262q-13 -3 -13 10q0 13 13 9M160 260v23M175 260v23M160 271h15M184 283l8 -23l8 23M187 276h10M208 283l8 -23l8 23M211 276h10M229 260h18M238 260v23', '#ffdf83', 4.200)
      + [130, 262].map(x => [0, 1, 2, 3, 4].map(i => leaf(x + 1, 288, -2.700 + i * .57, 9, 2.600, i % 2 ? '#ec5b8f' : '#f58fb0', '#ffc2d4', .5)).join('')).join('')
      + [66, 288].map(x => part(rr(x, 243, 46, 57, 3), '#f5c234', { ink: 1.500, hatch: x > 200 ? 'r' : 0, on: fill(box(x + 4, 247, 38, 49), RED) + range(8, i => leaf(x + 23, 271, i * .785, 17, 4.600, i % 2 ? '#f5c234' : CREAM, i % 2 ? '#ffe07a' : '#ffffff', .6)) + [[8, 252], [38, 252], [8, 291], [38, 291]].map(p => fill(ell(x + p[0], p[1], 2.200), '#8fd0ee')).join('') }) + part(ell(x + 23, 271, 5.500), '#138a86', { ink: 1 }) + fill(ell(x + 23, 271, 2), '#f5c234')).join('')
      + part(box(54, 304, 292, 7), DARK, { ink: 1.600, on: wood(54, 304, 292, 7, '#4a2718') })
      // ---- under the cart: gas cylinder ----
      + part(rr(184, 316, 32, 38, 7), '#d9423b', { ink: 1.700, wax: '#ea6156', hatch: 'r', on: st('M191 322v24', '#ffb3a6', 2.500) + ink('M184 336h32', .8, { twice: false }) }) + part(rr(190, 310, 20, 7, 2), '#a92f2f', { ink: 1.200 }) + part(rr(196, 306, 8, 5, 1), '#c5ccd4', { ink: .9 })
      + wheel(112, 324, 32) + wheel(288, 324, 32)
      // ---- awning ----
      + range(n, i => part(poly([62 + i * 25.100, 50], [62 + (i + 1) * 25.100, 50], [x0 + (i + 1) * w, 92], [x0 + i * w, 92]), i % 2 ? CREAM : RED, { ink: 1.200, wax: i % 2 ? '#f3dcb0' : '#f0605a', hatch: i > 7 ? true : [0, .72, 1, 1] }))
      + range(n, i => part(`M${x0 + i * w} 91H${x0 + (i + 1) * w}V100Q${x0 + (i + .5) * w} 113 ${x0 + i * w} 100Z`, i % 2 ? '#f6e0b6' : '#c5312f', { ink: 1.400 }) + st(`M${x0 + i * w + 3} 102Q${x0 + (i + .5) * w} 110 ${x0 + (i + 1) * w - 3} 102`, i % 2 ? RED : '#f5c234', 1.200))
      + part(rr(54, 43, 292, 9, 3), WOOD, { ink: 1.600, on: wood(54, 43, 292, 9) })
      // ---- roof sign with bulbs ----
      + part(poly([134, 43], [138, 43], [146, 20], [142, 20]), DARK, { ink: .9 }) + part(poly([262, 43], [266, 43], [258, 20], [254, 20]), DARK, { ink: .9 })
      + part('M136 40V21Q200 2 264 21V40Z', '#138a86', { ink: 1.800, wax: '#25a39d', hatch: 'r' }) + ink('M141 36.500V24Q200 7 259 24V36.500Z', 1.100, { twice: false, c: '#f5c234' })
      + part(ell(200, 27, 8.500), '#e39a3b', { ink: 1.100, on: fill('M190 29Q200 34 210 28V38H190Z', '#cb7c28') + st('M195 23q3 -4 8 -3', '#ffd994', 1.500) }) + part('M194.500 23Q200 18 205.500 23Q200 27 194.500 23Z', '#4e9a3b', { ink: .8 }) + [[178, 0], [160, 1], [222, 0], [240, 1]].map(([x, k]) => k ? marigold(x, 30, 4.500) : flower(x, 28, 5.500, '#f58fb0')).join('')
      + range(13, i => { const x = 138 + i * 10.300; return fill(ell(x, 21 - Math.sin(i / 12 * Math.PI) * 10, 2.100), i % 2 ? '#ffe28a' : CREAM) })
      // ---- marigold garlands, lemon and chillies ----
      + garland(68, 104, 134, 104, 8, 11, 3.300) + garland(134, 104, 200, 104, 8, 11, 3.300) + garland(200, 104, 266, 104, 8, 11, 3.300) + garland(266, 104, 332, 104, 8, 11, 3.300)
      + move('sway', ink('M345 104V122', .9) + range(4, i => part(`M${342 + i * 2} 134q${i * 3 - 6} 7 ${i * 3.600 - 6} 17q${4 - i} -6 ${7 - i * 2} -16Z`, i % 2 ? '#3f9a4a' : '#2f7f3f', { ink: .7 })) + part(ell(345, 128, 6.500, 6), '#f7da3f', { ink: 1, on: st('M341 126q2 -3 5 -3', '#fff6bd', 1.400) }), 345, 104)
      // ---- crates of onions, tomatoes and coriander ----
      + crate(8, 356, 44, 24, range(9, i => leaf(16 + i * 3.600, 334, -1.570 + (i - 4) * .25, R(12, 18), 3, i % 2 ? '#2f8f4e' : '#4e9a3b', '#83bd55', .5)) + [[15, 330], [25, 328], [35, 329], [45, 331]].map((p, i) => part(ell(p[0], p[1], 5.800, 5.400), i % 2 ? '#e2403c' : '#c4557d', { ink: .9, on: st(`M${p[0] - 3} ${p[1] - 2}q2 -3 4 -2`, '#ffd0cf', 1.300) }) + (i % 2 ? leaf(p[0], p[1] - 5, -.6, 4, 1.300, '#2f8f4e', '#57ad5c', .4) : ink(`M${p[0]} ${p[1] - 5}q1 -4 3 -5`, .8, { twice: false }))).join(''))
      // ---- stool with a plate of chaat and a glass of chai ----
      + part(poly([352, 326], [356, 326], [352, 358], [348, 358]), DARK, { ink: 1 }) + part(poly([382, 326], [386, 326], [390, 358], [386, 358]), DARK, { ink: 1 }) + ink('M352 344H387', 1.400) + part(rr(344, 319, 50, 7, 3), '#4aa8c9', { ink: 1.300, hatch: 'b' })
      + part('M349 313H377Q374 320 368 320H357Q351 320 349 313Z', '#6da647', { ink: 1 }) + [[355, 311], [363, 309], [371, 311]].map(p => puri(p[0], p[1], 4.600)).join('') + st('M354 309l4 -1M362 307l4 1M369 309l4 0', '#ffffff', 1.300) + [[357, 308], [366, 307], [371, 308]].map((p, i) => fill(ell(p[0], p[1], 1), i % 2 ? '#d9343a' : '#2f8f4e')).join('')
      + part('M380 306H391L389 319H382Z', '#e8f4f4', { ink: 1, on: fill(box(378, 309, 16, 12), '#b9713b') + st('M383 309v8', '#ffffff', 1.200) })
      // ---- plants at the foot, sparrow, petals ----
      + plant(68, 360, .95, '#2f56b0', 'flowers', '#ec5b8f') + plant(160, 361, .85, '#e0714a', 'spiky') + plant(330, 362, .9, '#f0e2c6', 'bush')
      + sparrow(92, 43, .95, 1) + move('peck', sparrow(236, 362, .95, -1), 236, 360) + sparrow(318, 43, .85, -1)
      + [[24, 368], [46, 372], [102, 370], [132, 366], [190, 371], [262, 368], [292, 373], [356, 370], [380, 367]].map((p, i) => fill(ell(p[0], p[1], 1.900, 1.500), ['#f58a1f', '#f5c234', '#ec5b8f'][i % 3])).join('')
  }
}
