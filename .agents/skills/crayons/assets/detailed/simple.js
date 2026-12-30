// Detail 1: a few bold shapes, chunky strokes, no line and no hatching. The standard is references/simple-*.jpg.
import { move, part, st, fill, box, rr, ell, poly, range } from './kit.js'
export const detail = 1
export const tiles = { 'Street food': ['#f04a80', 1], 'Mumbai': ['#ff9422', 0], 'MotoGP': ['#0b8040', 1], 'Chess': ['#0a7245', 1] }
export const motion = `
.t:hover .hot{animation:hot 2.4s steps(6) infinite}
.t:hover .sail{animation:sail 4s steps(8) infinite}
.t:hover .nod{animation:nod 2.4s steps(4) infinite}
.t:hover .hop{animation:hop 2.4s steps(5) infinite}
@keyframes hot{0%,50%,100%{transform:none}10%{transform:scale(1.08,.88)}26%{transform:translateY(-15px) scale(.96,1.05)}40%{transform:scale(1.06,.92)}}
@keyframes sail{0%,100%{transform:none}25%{transform:translate(12px,1px) rotate(4deg)}75%{transform:translate(-16px,-1px) rotate(-4deg)}}
@keyframes nod{0%,60%,100%{transform:none}20%,40%{transform:rotate(7deg)}}
@keyframes hop{0%,55%,100%{transform:none}18%{transform:translateY(-38px)}36%{transform:translate(14px,0)}}
`
const K = '#1f1a1e', CREAM = '#fff4de', RED = '#e2362f', Y = '#f7bd2e'
const puri = (x, y, r) => part(ell(x, y, r, r * .94), '#eba03f', { on: fill(`M${x - r} ${y + r * .25}Q${x} ${y + r * .85} ${x + r} ${y}V${y + r}H${x - r}Z`, '#cf7d28') }) + st(`M${x - r * .5} ${y - r * .35}Q${x - r * .2} ${y - r * .7} ${x + r * .25} ${y - r * .62}`, '#ffe3a8', 5)
export const art = {
  'Street food': () => {
    const w = 62, aw = [RED, CREAM, RED, CREAM, RED]
    return part(box(80, 128, 18, 120), '#8a4a2c') + part(box(302, 128, 18, 120), '#8a4a2c')
      + [[128, 214], [170, 214]].map(p => puri(p[0], p[1], 23)).join('')
      + part('M212 236C196 208 206 180 226 174H270C290 180 300 208 284 236Z', '#cb5f35', { on: st('M206 208Q248 224 292 208', CREAM, 7) + st('M216 196q3 -10 10 -13', '#f0a07a', 6) }) + part(rr(218, 162, 60, 17, 7), Y)
      + part(rr(56, 234, 288, 24, 8), '#8a4a2c') + st('M74 242H214', '#b56b42', 5)
      + part(box(70, 258, 260, 66), '#138a86', { on: st('M84 270H190', '#3db0a6', 6) }) + range(3, i => part(ell(152 + i * 48, 288, 16), Y) + fill(ell(152 + i * 48, 288, 7), RED))
      + [124, 276].map(x => part(ell(x, 338, 37), K) + part(ell(x, 338, 23), CREAM) + st(`M${x - 19} 338H${x + 19}M${x} 319V357M${x - 13} 325L${x + 13} 351M${x + 13} 325L${x - 13} 351`, '#8a4a2c', 5) + fill(ell(x, 338, 7), RED)).join('')
      + range(5, i => part(`M${66 + i * 53.600} 58H${66 + (i + 1) * 53.600}L${45 + (i + 1) * w} 118V134Q${45 + (i + .5) * w} 160 ${45 + i * w} 134V118Z`, aw[i]))
      + st('M88 74L74 108M196 74L190 108', '#ff8a7a', 7) + st('M52 122H348', '#b5231f', 6) + part(rr(58, 44, 284, 19, 8), '#8a4a2c')
      + move('hot', puri(149, 180, 23), 149, 203)
  },
  'Mumbai': () => {
    const s = '#f3cf92', d = '#c98f47', arch = (x, b, w, h) => `M${x - w} ${b}V${b - h * .55}Q${x - w} ${b - h * .86} ${x} ${b - h}Q${x + w} ${b - h * .86} ${x + w} ${b - h * .55}V${b}Z`
    return part(rr(20, 316, 360, 58, 22), '#2467c9') + st('M48 348q14 -11 28 0t28 0M262 352q14 -11 28 0t28 0', '#a9d8f7', 7)
      + [[122, 1], [164, .8], [236, .8], [278, 1]].map(([x, k]) => part(box(x - 14 * k, 104 - 40 * k, 28 * k, 60 * k), s) + part(`M${x - 17 * k} ${104 - 38 * k}Q${x} ${104 - 68 * k} ${x + 17 * k} ${104 - 38 * k}Z`, d) + st(`M${x} ${104 - 26 * k}V${104 - 12 * k}`, '#7a4a25', 7 * k)).join('')
      + part(box(42, 192, 80, 132), s) + part(box(278, 192, 80, 132), s) + part(rr(34, 180, 92, 18, 6), d) + part(rr(274, 180, 92, 18, 6), d)
      + part(arch(80, 324, 20, 86), '#7a4a25') + part(arch(320, 324, 20, 86), '#7a4a25')
      + part(box(104, 112, 192, 212), '#fadfae', { on: fill(box(268, 112, 30, 212), '#e8bd78') }) + part(rr(94, 98, 212, 20, 7), d)
      + range(7, i => fill(poly([124 + i * 25.300, 139], [133 + i * 25.300, 129], [142 + i * 25.300, 139], [133 + i * 25.300, 149]), RED))
      + part(arch(200, 324, 60, 162), d) + part(arch(200, 324, 46, 142), '#8fd3f2', { on: fill(box(150, 282, 100, 50), '#2467c9') + st('M172 236h26M184 226h14', '#ffffff', 7) + move('sail', fill('M184 292H226L218 306H192Z', RED) + fill('M204 288V254L224 288Z', CREAM), 205, 300) })
      + st('M120 172V222M120 238V262', '#ffffff', 6) + part(rr(28, 316, 344, 16, 6), d)
  },
  'MotoGP': () => move('nod', part('M72 216C62 116 128 52 214 52C304 52 352 118 344 206C340 262 330 312 292 338Q206 366 128 338C94 318 76 268 72 216Z', RED, { on: fill('M176 40H236L250 190H168Z', CREAM) + fill('M194 40H218L224 190H190Z', '#1d3fae') + fill('M60 262Q210 300 360 250V286Q210 334 60 300Z', '#1d3fae') + fill('M60 252Q210 290 360 240V256Q210 304 60 268Z', Y)  })
    + part('M92 178Q206 138 336 172Q352 204 334 242Q212 272 96 246Q80 212 92 178Z', K) + part('M110 192Q208 160 318 186Q328 206 318 230Q212 252 112 232Q102 210 110 192Z', '#49b6e8', { on: fill('M100 222Q212 214 330 212V260H100Z', '#1f79c4') }) + st('M138 200L126 222M164 194L148 224', '#ffffff', 9)
    + part(ell(94, 212, 15), '#c9ced6') + fill(ell(94, 212, 6), K) + st('M110 108Q132 80 158 72', '#ff9a8c', 11) + st('M178 314V332M206 317V336M234 314V332', K, 10) + st('M134 344Q208 368 286 342', K, 12), 206, 340),
  'Chess': () => part(ell(204, 358, 118, 15), '#06502f') + move('hop', part('M112 354Q108 322 136 316H268Q300 322 296 354Q204 370 112 354Z', CREAM, { on: fill(box(246, 300, 60, 70), '#e2bd80') }) + part(rr(126, 288, 154, 32, 14), RED) + st('M144 299H206', '#ff8f7e', 7)
    + part('M136 290C138 248 170 232 176 206Q150 212 128 224Q104 228 96 206Q90 190 104 178L152 120Q158 96 178 82L182 42L212 74C282 84 306 158 270 290Z', CREAM, { on: fill('M214 66Q262 140 226 214Q208 250 232 300H320V60Z', '#ecc98f') })
    + st('M222 82Q250 88 262 108M250 104Q276 122 280 148M264 146Q286 168 284 194M266 190Q284 214 278 240M262 234Q276 254 272 274', '#b9793a', 11) + st('M186 86L188 62', '#b9793a', 8)
    + fill(ell(168, 136, 10, 11), K) + fill(ell(164.500, 132, 3.200), '#ffffff') + st('M148 116Q162 104 180 112', K, 7) + fill(ell(112, 194, 5.500, 4.500), K) + st('M112 214Q130 212 144 202', '#b9793a', 7) + st('M176 206Q196 194 200 172', '#b9793a', 7) + st('M156 280Q160 254 180 238', '#ffffff', 9), 204, 350)
}
