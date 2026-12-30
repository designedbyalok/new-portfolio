// Rich, as a landscape, and gentle: one landmark, what stands behind it, and trees beside it. scene.js is the rich example for a stall or shop.
// Everything rests on one pale strip and thins out at its ends, so nothing is cut off.
import { move, part, ink, st, fill, box, rr, ell, poly, cloud, range, R } from './kit.js'
import { limb, sakura, foliage, BLOSSOM, LEAVES, petals, tiledRoof, sparrow } from './props.js'
import { house, shrub, strip, lantern, bench, petal, tuft } from './scenery.js'
export const detail = 3
export const tiles = { 'Mount Fuji and pagoda': ['#ffffff', 0] }
/** One idea: a breeze shakes petals off the tree. Each falls, fades near the ground, and a new one leaves the tree. */
export const motion = `
.t:hover .fall{animation:fall 5s steps(9) infinite}
@keyframes fall{0%{transform:none;opacity:1}25%{transform:translate(12px,14px) rotate(50deg);opacity:1}50%{transform:translate(6px,34px) rotate(10deg);opacity:1}68%{transform:translate(18px,50px) rotate(80deg);opacity:1}74%{transform:translate(20px,54px) rotate(90deg);opacity:0}76%{transform:translate(-14px,-20px) rotate(-40deg);opacity:0}84%{transform:translate(-9px,-13px) rotate(-26deg);opacity:1}100%{transform:none;opacity:1}}
`
const RED = '#df5a3f', DEEP = '#c4462f', CREAM = '#fdf0d6', WARM = '#fbd57c', GOLD = '#efbb4d', C = 284
const n1 = n => +n.toFixed(1)

const fuji = () => {
  const snow = 'M137 217Q144 220 150 216Q157 221 164 216Q174 230 190 243Q184 244 180 242Q180 250 174 255Q169 250 167 246Q164 258 158 264Q153 256 152 248Q147 258 142 260Q138 254 137 246Q131 253 124 254Q124 248 126 244Q118 247 110 246Q127 232 137 217Z'
  return part('M76 328Q66 322 78 304Q104 272 118 240Q130 224 137 216Q144 220 150 216Q157 221 164 216Q178 234 204 254Q256 296 330 314Q342 324 320 328Q180 334 76 328Z', '#86a3cd', { ink: 0, wax: '#9db6da', on:
      fill('M156 214L164 215Q190 252 350 324H238Q184 268 156 214Z', '#7794c2', .8)
      + range(18, i => { const u = (i + .5) / 18, x = 46 + u * 260, t = 150 + (x - 160) * .34, k = Math.abs(u - .42); return st(`M${n1(t)} ${n1(262 + k * 24)}Q${n1((t + x) / 2)} ${n1(284 + k * 10)} ${n1(x)} ${n1(R(300, 316))}`, i % 2 ? '#9fb8dc' : '#7390bf', 1.8) })
      + fill(snow, '#ffffff') + fill('M157 221L164 216Q174 230 190 243Q184 244 180 242Q180 250 174 255Q169 250 167 246Q164 258 160 262Q156 240 157 221Z', '#dde7f5')
      + range(6, i => st(`M${141 + i * 4} ${224 + i % 2 * 3}Q${138 + i * 5} ${232} ${131 + i * 8} ${241 - i % 2 * 3}`, '#cfdcf0', 1.200)) })
    + ink('M108 256Q114 248 118 240Q130 224 137 216Q144 220 150 216Q157 221 164 216Q178 234 204 254', 1.500, { c: '#4f688f' })
}
// a low hill that thins to nothing at both ends, with the town tucked into its trees
const hill = () => part('M26 358Q18 350 34 340Q74 318 132 314Q206 307 286 314Q336 320 368 342Q380 352 366 358Q200 364 26 358Z', '#bcd3a0', { ink: 0, wax: '#cbdfb1' })
  + [[132, 326, 12, 8, '#d9806a'], [150, 323, 11, 9, '#7f9cbd'], [168, 325, 13, 8, '#b98466'], [142, 338, 13, 9, '#7f9cbd'], [162, 337, 12, 10, '#d99a5e']].map(h => house(...h)).join('')
  + [[121, 328, 8, 6, 1], [136, 341, 5, 4, 2], [158, 340, 4, 3, 1], [182, 339, 6, 4.500, 1], [44, 346, 9, 6, 1], [57, 342, 7, 6, 2], [34, 350, 6, 4, 0], [352, 346, 8, 6, 1], [340, 342, 7, 5, 0], [366, 351, 6, 4, 2]].map(([x, y, a, b, t]) => shrub(x, y, a, b, t)).join('')

/** One storey, from its eave line y down by d. w: half the roof, b: half the walls, t: half the roof's top, h: roof height. */
const storey = (y, w, b, t, h, d, ground) => {
  const under = `M${C - w + 2} ${y - 3}Q${C - w * .6} ${y + 4} ${C} ${y + 4}Q${C + w * .6} ${y + 4} ${C + w - 2} ${y - 3}L${C + b + 4} ${y + 11}H${C - b - 4}Z`, bw = 2 * b / 3, end = y + d, rb = b + 6
  return part(box(C - b, y + 9, 2 * b, d - (ground ? 9 : 11)), CREAM, { ink: 1.300, wax: '#fff8e8', hatch: [.72, 0, 1, 1], on:
      fill(box(C - bw / 2 + 2, y + 15, bw - 4, d), WARM) + st(`M${C} ${y + 15}v${d}M${n1(C - bw / 2 + 2)} ${n1(y + 15 + (d - 15) * .42)}h${n1(bw - 4)}`, '#fffaf0', 1.300) + st(`M${n1(C - bw / 2 + 5)} ${end - 9}l5 -6`, '#fdeab8', 1.500) })
    + range(4, i => fill(box(n1(C - b + i * bw - 1.700), y + 10, 3.400, d - 10), RED)) + st(`M${C - b} ${y + 13.500}H${C + b}`, RED, 2.200)
    + part(under, DEEP, { ink: .8, on: range(15, i => { const u = i / 7 - 1; return st(`M${n1(C + u * (b + 3))} ${y + 11}L${n1(C + u * w)} ${y - 4}`, '#d6573d', 1.800) }) })
    + tiledRoof(C, y, w, t, h) + st(`M${C - w + 1} ${y - 3}Q${n1(C - w * .6)} ${y + 4} ${C} ${y + 4}Q${n1(C + w * .6)} ${y + 4} ${C + w - 1} ${y - 3}`, '#ea7355', 2.200)
    + [-1, 1].map(s => ink(`M${C + s * (w - 1)} ${y - 2}v4`, .8, { twice: false }) + fill(`M${C + s * (w - 1) - 2} ${y + 6.500}Q${C + s * (w - 1)} ${y - 2} ${C + s * (w - 1) + 2} ${y + 6.500}Z`, GOLD)).join('')
    + (ground ? '' : st(`M${C - rb} ${end - 1.500}H${C + rb}`, DEEP, 2.600) + st(`M${C - rb - 1} ${end - 7}H${C + rb + 1}`, RED, 1.800) + range(9, i => st(`M${n1(C - rb + i * rb / 4)} ${end - 7}v5`, RED, 1.500)) + ink(`M${C - rb - 1} ${end - 8}H${C + rb + 1}`, .8, { twice: false }))
}
const finial = () => st(`M${C} 26V66`, '#8a96a3', 2) + range(7, i => part(ell(C, 34 + i * 4.300, 3.600 + i * .4, 1.500), i % 2 ? '#a9b4bf' : '#93a0ad', { ink: .7 })) + fill(`M${C} 14Q${C + 3.500} 20 ${C} 25Q${C - 3.500} 20 ${C} 14Z`, GOLD) + ink(`M${C} 14Q${C + 3.500} 20 ${C} 25Q${C - 3.500} 20 ${C} 14Z`, .7, { twice: false }) + part(`M${C - 7} 68Q${C - 5} 63 ${C} 63Q${C + 5} 63 ${C + 7} 68Z`, '#93a0ad', { ink: .8 })
const E = [[98, 49, 24], [150, 55, 28], [204, 61, 32], [259, 68, 36], [315, 75, 40]]
const crown = (list, t) => list.map(p => foliage(...p, BLOSSOM[t], t ? '#cf6a94' : '', true, petals)).join('')

export const art = {
  'Mount Fuji and pagoda': () => fuji() + hill()
    // the pale strip that everything stands on, with rounded, uneven ends
    + strip(353) + ink('M150 361l-4 9M232 362l3 9', .8, { twice: false, c: '#bfa988' })
    // pagoda on its stone base
    + part(rr(C - 56, 351, 112, 8, 2), '#d9d2c4', { ink: 1, hatch: 'r' }) + part(rr(C - 48, 345, 96, 7, 2), '#e6dfd1', { ink: 1 })
    + [4, 3, 2, 1, 0].map(i => storey(...E[i], i ? E[i - 1][2] + 5 : 6, i ? 20 : 29, i < 4 ? E[i + 1][0] - 19 - E[i][0] : 31, i === 4)).join('') + finial()
    + part(rr(C - 15, 353, 30, 5, 1), '#efe9dd', { ink: .8 }) + part(rr(C - 19, 357.500, 38, 5, 1), '#e6dfd1', { ink: .8 })
    // the big cherry tree: far blossom, boughs, near blossom with gaps between
    + crown([[52, 262, 26, 20], [86, 250, 30, 22], [112, 270, 22, 18], [70, 280, 30, 16]], 0)
    + limb(77, 304, 60, 292, 44, 268, 5, 1.500) + limb(78, 296, 84, 272, 84, 246, 5, 1.500) + limb(76, 314, 98, 300, 112, 276, 4.500, 1.400) + limb(56, 287, 44, 286, 32, 280, 2.200, .9) + limb(83, 272, 94, 260, 100, 250, 2.200, .9) + limb(74, 364, 70, 326, 78, 290, 11, 5)
    + crown([[38, 266, 17, 13], [60, 246, 20, 14], [90, 234, 20, 13], [112, 256, 17, 14], [122, 276, 12, 9], [30, 284, 13, 9]], 1)
    + crown([[50, 272, 14, 9], [74, 258, 17, 11], [100, 248, 14, 9], [98, 276, 14, 9], [74, 236, 12, 7]], 2)
    + [[42, 258], [64, 242], [92, 230], [112, 262], [78, 262], [54, 276], [100, 280], [30, 278]].map(([x, y]) => sakura(x, y, 4.400, '#ffe9f0', '#ee93b4')).join('')
    // a young one on the far side
    + crown([[354, 312, 16, 13], [364, 319, 12, 9]], 0) + limb(356, 366, 354, 344, 357, 322, 5, 2) + limb(356, 340, 366, 332, 370, 322, 2.200, .9) + limb(355, 338, 346, 328, 342, 318, 2.200, .9) + crown([[346, 308, 12, 9], [364, 310, 12, 9], [356, 320, 10, 6]], 1) + [[350, 306], [366, 314]].map(([x, y]) => sakura(x, y, 4, '#ffe9f0', '#ee93b4')).join('')
    // small life along the strip
    + [[24, 362, 0], [92, 363, 1], [226, 362, 1], [340, 363, 0]].map(q => tuft(...q)).join('')
    + bench(98, 368, 56) + sparrow(136, 350.500, .8, 1) + lantern(196, 366)
    + [[48, 367], [62, 371], [88, 369], [108, 371], [128, 372], [168, 369], [212, 371], [252, 370], [330, 370], [348, 369], [368, 366]].map(([x, y], i) => petal(x, y, i * .9, i % 3 ? '#f7b3cb' : '#ef9dbd')).join('')
    + [[142, 286, .5], [158, 300, -.4], [136, 306, .9], [150, 268, 1.2], [172, 284, .2], [128, 292, -1], [184, 306, .7]].map((p, i) => move('fall', petal(...p), p[0], p[1], i * .7)).join('')
}
