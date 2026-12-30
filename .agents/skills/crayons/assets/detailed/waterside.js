// Rich, on water: a houseboat on the Kerala backwaters, side on. The scene stands on `lake`, not on a strip.
import { move, part, ink, st, fill, box, rr, ell, poly, cloud, range, R } from './kit.js'
import { leaf } from './props.js'
import { bush, raptor, drift, lake, mirror, palm, banana, hyacinth, egret, kingfisher } from './scenery.js'
export const detail = 3
export const tiles = { 'Kerala backwaters': ['#ffffff', 0] }
/** One idea: a slow swell passes under the boats. The canoe is lighter, so it rocks more and a little later. */
export const motion = `
.t:hover .swell{animation:swell 4s steps(8) infinite}
.t:hover .rock{animation:rock 4s steps(8) infinite}
@keyframes swell{0%,100%{transform:none}25%{transform:translateY(-2px) rotate(-.7deg)}50%{transform:none}75%{transform:translateY(1.5px) rotate(.7deg)}}
@keyframes rock{0%,100%{transform:none}35%{transform:translateY(-1.5px) rotate(-1.8deg)}60%{transform:none}85%{transform:translateY(1px) rotate(1.8deg)}}
`
const n1 = n => +n.toFixed(1)

// ---- the far bank ----
const house = () => {
  const roof = 'M206 184Q222 176 229 161H272Q279 176 296 184Q297 187 294 187H208Q205 187 206 184Z'
  return part(box(215, 185, 72, 24), '#fdf3df', { ink: 1, wax: '#f6e6c8', hatch: [.7, 0, 1, 1], on: fill(box(215, 185, 72, 6), '#e6cfae') })
    + part(rr(241, 190, 12, 19, 1), '#8a4f35', { ink: .8, on: st('M247 190v19', '#6b3c2a', .8) }) + [222, 262].map(x => part(rr(x, 192, 12, 9, 1), '#fbd57c', { ink: .8, lc: '#8a4f35', on: st(`M${x + 6} 192v9M${x} 196.5h12`, '#a8663a', .9) })).join('')
    + [217, 237, 257, 284].map(x => st(`M${x} 187V208`, '#a8663a', 2)).join('') + part(rr(211, 207, 80, 4.5, 1.5), '#d98b62', { ink: .7, lc: '#8a4f35' })
    + part(roof, '#d9694a', { ink: 1.2, lc: '#7d3a2c', hatch: [.7, .1, 1, 1], on: range(27, i => { const u = i / 13 - 1; return st(`M${n1(250.5 + u * 21)} 161Q${n1(251 + u * 29)} 176 ${n1(251 + u * 46)} 187`, i % 2 ? '#e88563' : '#c5573c', 1.5) }) + st('M224 172H277M216 179.500H286', '#c5573c', .8) })
    + part(rr(226, 158.500, 49, 4, 2), '#c5573c', { ink: .8, lc: '#7d3a2c' }) }
const washing = () => st('M133 183V209M190 182V209', '#9c7357', 1.5) + ink('M133 184Q158 190 190 183', .8, { twice: false, c: '#8a7a70' }) + [[139, 185.500, 10, 14, '#ec6a8c', '#ffd36b'], [152, 187, 8, 10, '#fffaf0', '#e2a13c'], [163, 187, 11, 15, '#3f8fc0', '#cfe9f2'], [177, 185.500, 7, 9, '#f2b944', '#fff1d6']].map(([x, y, w, h, c, b]) => part(`M${x} ${y}L${x + w} ${y}Q${x + w - 1} ${y + h * .5} ${x + w + .5} ${y + h}Q${x + w * .5} ${y + h - 1.5} ${x - .5} ${y + h}Q${x + 1} ${y + h * .5} ${x} ${y}Z`, c, { ink: .7, on: st(`M${x - 1} ${y + h - 3}h${w + 2}`, b, 1.4) })).join('')
const bank = () => part('M24 214Q20 207 36 206Q90 201 160 204Q240 201 320 204Q362 202 374 208Q380 213 370 216Q300 219 230 217Q140 221 70 218Q34 219 24 214Z', '#a9cc86', { ink: 0, wax: '#c0dc9c' })
  + part('M30 214Q90 219 160 217Q240 214 300 217Q350 217 372 213Q374 219 362 220Q300 224 230 221Q140 225 70 222Q34 223 30 214Z', '#c98a62', { ink: 0, wax: '#dba57d', on: range(26, i => st(`M${n1(36 + i * 13 + R(-3, 3))} ${n1(219 + R(-1, 2))}h${n1(R(3, 7))}`, '#b27450', 1)) })
  + range(4, i => part(rr(238.5 - i * 1.5, 211 + i * 3, 17 + i * 3, 3.6, 1), i % 2 ? '#e6dac6' : '#d8cab3', { ink: .7, lc: '#8d7a6a' }))

// ---- the houseboat ----
const T = '#dfb77c', TL = '#f0d09c', TD = '#c79a5f', ROPE = '#a8743f', PEN = '#6b4a35', DECK = 301
/** Palm-leaf matting: level courses, with short upright ties set like bricks. */
const weave = (x0, x1, y0, y1, bow = 0) => range(Math.ceil((y1 - y0) / 6), j => { const y = y0 + j * 6, k = u => y + bow - bow * 4 * u * (1 - u)
  return st(range(Math.floor((x1 - x0) / 2.7), i => { const u = (i + .5) / Math.floor((x1 - x0) / 2.7), x = x0 + (x1 - x0) * u, f = j % 2 ? 1 : -1; return `M${n1(x - f * 1.1)} ${n1(k(u) + 1.3)}l${n1(f * 2.2)} ${n1(R(3, 3.9))}` }), j % 2 ? '#d0a368' : '#eecd97', .75) + st(`M${x0} ${n1(y + bow)}Q${(x0 + x1) / 2} ${n1(y - bow)} ${x1} ${n1(y + bow)}`, '#c0935a', .8) })
const arch = (x, y, w, h) => `M${x - w / 2} ${y}V${n1(y - h + w * .5)}Q${x - w / 2} ${n1(y - h)} ${x} ${n1(y - h)}Q${x + w / 2} ${n1(y - h)} ${x + w / 2} ${n1(y - h + w * .5)}V${y}Z`
const win = (x, y, w, h, door, open) => part(arch(x, y + (door ? 0 : 1.5), w + 5, h + 4), '#c08a50', { ink: .9, lc: PEN, on: range(16, i => st(`M${x} ${y - h * .4}l${n1(Math.cos(i / 16 * 6.28) * 24)} ${n1(Math.sin(i / 16 * 6.28) * 24)}`, '#d9a86c', .9)) })
  + part(arch(x, y, w, h), door ? '#9a5236' : '#ffdf8f', { ink: .9, lc: PEN, on: door ? st(`M${x} ${y - h}V${y}`, '#74392a', 1) + [-1, 1].map(s => st(box(x + s * w * .25 - w * .13, y - h * .62, w * .26, h * .22) + box(x + s * w * .25 - w * .13, y - h * .3, w * .26, h * .2), '#c2744e', .8)).join('') + fill(ell(x + 1.8, y - h * .36, .8), '#f5c234')
    : open ? fill(box(x - w / 2, y - h, w, h * .34), '#d2503f') + st(range(4, i => `M${n1(x - w / 2 + (i + .5) * w / 4)} ${n1(y - h * .68)}v1.5`), '#d2503f', 2) + fill(box(x - w / 2, y - 3, w, 3), '#a8663a') + range(3, i => leaf(x, y - 5, -1.57 + (i - 1) * .7, 6, 2.4, '#3f9455', '#6fb858', 0)) + fill(box(x - 2, y - 5.500, 4, 3.500), '#d9694a')
    : fill(`M${x - w / 2} ${y - h}H${x - w * .08}Q${x - w * .12} ${y - h * .4} ${x - w / 2} ${y - h * .22}Z`, '#d2503f') + fill(`M${x + w / 2} ${y - h}H${x + w * .08}Q${x + w * .12} ${y - h * .4} ${x + w / 2} ${y - h * .22}Z`, '#c14436') + st(`M${x} ${y - h}V${y}M${x - w / 2} ${y - h * .3}h${w}`, '#8a4f35', 1) })
const tyre = (x, y) => ink(`M${x} ${y - 9}V${y - 3}`, .8, { twice: false, c: '#d8b98a' }) + st(ell(x, y, 3.6, 4), '#8d7f80', 2.2)
const boat = () => {
  const hull = `M34 288Q36 285 40 287Q62 301 92 ${DECK}H306Q340 300 358 281Q361 276 367 277Q370 279 367 283Q354 311 326 324H84Q50 318 34 288Z`
  const body = 'M88 302V276Q88 254 104 252Q180 246 262 249Q268 249 268 256V302Z'
  // the open front room, seen through its posts
  const front = part('M262 302V256H322V302Z', '#f3c987', { ink: 0, wax: '#f9d99f', on: fill(box(262, 255, 62, 8), '#c98f55') + fill(box(262, 286, 62, 16), '#e0ab69') })
  const chair = (x, f) => part(`M${x - 5 * f} 283Q${x - 7 * f} 279 ${x - 3 * f} 279L${x - 1 * f} 291H${x + 6 * f}V294H${x - 3 * f}Z`, '#b9713f', { ink: .8, lc: PEN }) + st(`M${x - 2 * f} 294V300M${x + 5 * f} 294V300`, '#8a4f35', 1.3) + fill(rr(Math.min(x - 1 * f, x + 6 * f), 289, 7, 2.6, 1), '#2f9a8a')
  return part(hull, '#54434a', { ink: 1.5, wax: '#66535a', on: fill('M34 312H370V326H34Z', '#43353c', .8) + st('M44 297Q66 309 94 309H306Q338 308 354 295', '#7a6468', 1.2) + st('M60 308Q76 315 96 315H306Q330 314 344 306', '#3b2e35', .9) })
    + front
    + ink('M292 258V266', .8, { twice: false }) + part('M288 271L290 266H294L296 271Q292 273 288 271Z', '#ffd36b', { ink: .7 }) + fill(ell(292, 274, 6, 3.6), '#fff0b8', .45)
    + chair(277, 1) + chair(307, -1) + part(rr(286, 288, 12, 2.4, 1), '#a8663a', { ink: .7 }) + st('M292 290.500V300', '#8a4f35', 1.6) + part(ell(290, 285, 2.7, 2.9), '#7dbb55', { ink: .6 }) + st('M290.500 283L292.500 278.500', '#e2362f', .9) + part('M293.500 284.500h3.400l-.5 3.300h-2.400Z', '#fffaf0', { ink: .6 })
    // rail of the front room
    + st('M266 292H322', '#8a4f35', 1.5) + range(12, i => st(`M${268 + i * 4.8} 292.500V300`, '#a8663a', 1.1))
    // raised upper room
    + part('M112 262V244Q113 226 140 225Q170 224 178 240Q181 248 180 262Z', T, { ink: 1.3, lc: PEN, wax: TL, hatch: [.72, 0, 1, 1], on: weave(110, 182, 227, 264, 1.5) })
    + part(body, T, { ink: 1.4, lc: PEN, wax: TL, on: fill('M86 250H270V262Q180 256 86 266Z', TL, .55) + fill('M86 290H270V304H86Z', TD, .35) + weave(86, 270, 253, 303, 1), hatch: [.8, 0, 1, 1] })
    // front canopy: the roof runs on, over posts, and flares at its lip
    + part('M258 249Q300 249 328 254Q334 256 333 262Q332 266 326 265Q296 260 260 263Z', T, { ink: 1.3, lc: PEN, wax: TL, on: weave(256, 336, 252, 266, 1) }) + st('M262 263Q296 260 328 265', ROPE, 1.8)
    + [[270, 263], [300, 262], [321, 264]].map(([x, y]) => part(box(x - 1.3, y, 2.6, 302 - y), '#a8663a', { ink: .7, lc: PEN })).join('')
    // ridge vent
    + part('M190 251Q190 243 198 243L244 241Q296 242 304 246Q308 248 306 251Q250 247 190 251Z', '#d3a669', { ink: 1.1, lc: PEN, wax: TL, on: weave(186, 310, 243, 253, 0) })
    + st('M192 252Q250 247.500 306 252', ROPE, 1.3)
    // upper balcony
    + part(arch(146, 262, 38, 31), '#c08a50', { ink: 1, lc: PEN, on: range(20, i => st(`M146 250l${n1(Math.cos(i / 20 * 6.28) * 34)} ${n1(Math.sin(i / 20 * 6.28) * 34)}`, '#d9a86c', 1)) }) + part(arch(146, 262, 31, 26), '#ffdf8f', { ink: .9, lc: PEN, on: fill('M129 235H141Q140 252 129 256Z', '#d2503f') + fill('M163 235H151Q152 252 163 256Z', '#c14436') })
    + st('M130 254H162', '#8a4f35', 1.8) + range(9, i => st(`M${132 + i * 3.6} 254.500V262`, '#a8663a', 1.1)) + st('M128 262.500H164', ROPE, 2)
    + win(101, 292, 10, 21) + win(122, 292, 10, 21) + win(146, 301, 15, 30, true) + win(171, 292, 10, 21, false, true) + win(191, 292, 10, 21) + win(214, 301, 13, 29, true) + win(236, 292, 10, 21) + win(255, 292, 10, 21, false, true)
    // gunwale, its lashings, the brass of the stem
    + st(`M42 290Q64 302 92 ${DECK + 1}H306Q338 301 356 284`, '#b9713f', 2.8) + ink(`M42 291.500Q64 303.500 92 ${DECK + 2.6}H306Q338 302.500 357 285`, .8, { c: PEN, twice: false })
    + [350, 355.500].map((x, i) => fill(ell(x, [293, 287, 281.500][i], 1.5), '#f5c234')).join('') + part('M360 280Q362 275 368 276Q372 279 368 283Q364 284 360 280Z', '#e9b43c', { ink: .8 })
    + [112, 158, 204, 246, 292].map(x => tyre(x, 314)).join('')
    // on the back deck: water pot, coil of rope, a palm-leaf hat
    + part('M70 299Q65 292 72 289V286.500H79V289Q86 292 81 299Z', '#d9804f', { ink: .9, on: st('M71 293Q70 295 72 297', '#f3b48a', 1.2) })
}

// ---- in the near water ----
const canoe = (x, y) => st(`M${x - 40} ${y + 6}h30M${x + 4} ${y + 7}h34M${x - 18} ${y + 9.500}h30`, '#6aa7a4', 1.6)
  + [[-12, -3], [-5, -3.500], [2, -3.500], [9, -3], [-8, -8], [-1, -8.500], [6, -8]].map(([a, b], i) => part(ell(x + a, y + b, 4.1, 4), i % 3 ? '#86bf5a' : '#e0a043', { ink: .8, lc: '#5b6b3a', on: st(`M${x + a - 1.800} ${y + b - 1.500}q1 -1 2 -1`, '#d3eaa0', 1) })).join('')
  + part(`M${x - 52} ${y - 9}Q${x - 26} ${y - 1} ${x} ${y - 1}Q${x + 30} ${y - 1} ${x + 54} ${y - 10}Q${x + 44} ${y + 7} ${x + 28} ${y + 7}H${x - 28}Q${x - 44} ${y + 6} ${x - 52} ${y - 9}Z`, '#9a5f3f', { ink: 1.200, wax: '#b0744f', hatch: 'b', on: st(`M${x - 50} ${y - 6}Q${x - 26} ${y + 2} ${x} ${y + 2}Q${x + 30} ${y + 2} ${x + 52} ${y - 7}`, '#c98d62', 1.500) })
  + st(`M${x + 18} ${y - 2}L${x + 40} ${y - 14}`, '#d9a86c', 1.800) + part(ell(x + 42, y - 15, 4, 2), '#d9a86c', { ink: .7 })
const post = (x, y, h) => st(`M${x - 5} ${y + 1}h11`, '#6aa7a4', 1.6) + part(box(x - 2, y - h, 4, h), '#9c7357', { ink: .9, lc: PEN, on: st(`M${x - .8} ${y - h}v${h}`, '#bb9173', 1) })

export const art = {
  'Kerala backwaters': () => drift(214, 74, 24, '#e3eef0') + drift(236, 80, 17, '#eef5f5') + lake(12, 205, 388, 372)
    // the bank and its trees, broken up in the still water
    + mirror(200, 224, 150, 20, ['#6fae98', '#7cbbad', '#a3b792'])
    // far, pale
    + palm(92, 206, 84, 128, 30, true) + palm(150, 206, 156, 122, 32, true) + palm(206, 206, 200, 134, 27, true) + palm(292, 206, 286, 126, 30, true) + palm(340, 206, 346, 130, 26, true)
    + [[60, 198, 24, 13], [104, 194, 26, 16], [150, 196, 24, 13], [196, 192, 22, 15], [304, 194, 24, 15], [340, 198, 22, 12]].map(([x, y, a, b]) => fill(cloud(x, y, a, b, 9), '#a3cda6')).join('')
    + bank()
    + bush(48, 200, 19, 13, 0) + bush(112, 198, 17, 12, 0) + bush(196, 199, 13, 11, 0) + bush(310, 197, 17, 13, 0) + bush(348, 202, 17, 11, 1)
    + palm(66, 210, 52, 100, 40) + palm(126, 211, 124, 70, 42) + palm(318, 211, 336, 66, 43) + palm(350, 212, 360, 140, 25)
    + house() + banana(304, 210, 1.1) + banana(204, 210, .9) + washing() + bush(80, 207, 13, 8, 1) + bush(31, 211, 14, 8, 1) + bush(368, 210, 14, 8, 2) + bush(132, 210, 10, 6, 2) + bush(334, 211, 12, 6, 1)
    + mirror(206, 325, 112) + move('swell', boat(), 206, 320)
    + hyacinth(116, 345, .75, 6, [[-3, 12], [6, 15]]) + egret(50, 354, .85, 1) + hyacinth(62, 355, .95, 9, [[19, 17], [26, 12]]) + hyacinth(182, 358, .75, 6, [[-3, 14], [5, 11]])
    + move('rock', canoe(272, 352), 272, 356) + post(361, 352, 19) + kingfisher(361, 333) + st('M325 343Q342 351 359 342M358.500 341h5', '#d8b98a', 1.2) + hyacinth(359, 353, .7, 5, [])
    + raptor(226, 40, .6, -.25)
}
