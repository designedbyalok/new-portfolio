// Rich, with something that runs into the distance: the Bandra-Worli Sea Link at dusk, from a photo.
// `away` in scenery.js gives the perspective; everything drawn on it is still a flat shape, back to front.
import { move, part, ink, st, fill, box, ell, cloud, range } from './kit.js'
import { path, shape, away, strip, water, sun, glow, drift, skyline, bush, tuft, coconut, toddy, boat, raptor, car as auto } from './scenery.js'
export const detail = 3
export const tiles = { 'Bandra-Worli Sea Link': ['#ffffff', 0] }
/** One idea: the evening breeze. The kite circles on it, and the fishing boat rides the swell. */
export const motion = `
.t:hover .soar{animation:soar 6s steps(12) infinite}
.t:hover .rock{animation:rock 3s steps(8) infinite}
@keyframes soar{0%,100%{transform:none}25%{transform:translate(14px,-10px) rotate(-7deg)}50%{transform:translate(30px,0px) rotate(3deg)}75%{transform:translate(15px,10px) rotate(8deg)}}
@keyframes rock{0%,100%{transform:none}25%{transform:translateY(-1px) rotate(-4deg)}75%{transform:translateY(1px) rotate(4deg)}}
`
const n1 = n => +n.toFixed(1), DECK = 22

const PLAN = [[-67, 122], [-54, 142], [-30, 176], [6, 214], [33, 256], [36, 300], [12, 370], [-42, 500], [-340, 1230]]
const TOWER = 5                                   // the towers stand at the sixth point of the plan
const apart = t => 10.5 + 10.5 * Math.exp(-(((t - TOWER) / 2.3) ** 2))   // the two roads part around the towers
const view = away(PLAN, { eye: 63 }), { size } = view, lane = (side, off) => t => side * apart(t) + off
const spot = (t, side, off, z = DECK) => view.spot(t, lane(side, off), z), band = (a, b, side, o0, z0, o1, z1) => view.band(a, b, lane(side, o0), z0, lane(side, o1), z1), edge = (a, b, side, o, z) => view.edge(a, b, lane(side, o), z)
// where each road comes out of the trees
const START = side => { let t = 0; while (spot(t, side, 0)[0] < 40) t += .02; return t }

const SAND = '#f0c9a0', SHADE = '#cf9f86', LIT = '#fbe0bf', ROAD = '#8594a8', PEN = '#6e5560'
const pier = (t, side) => { const w = size(t), [x, top] = spot(t, side, 0, DECK - 3), foot = spot(t, side, 0, 0)[1], a = 2.9 * w, b = 5.4 * w, f = top + (foot - top) * .3
  const d = `M${n1(x - b)} ${n1(top)}Q${n1(x - a)} ${n1(top + (f - top) * .5)} ${n1(x - a)} ${n1(f)}L${n1(x - a)} ${n1(foot)}Q${n1(x)} ${n1(foot + a * .5)} ${n1(x + a)} ${n1(foot)}L${n1(x + a)} ${n1(f)}Q${n1(x + a)} ${n1(top + (f - top) * .5)} ${n1(x + b)} ${n1(top)}Z`
  return range(4, i => st(`M${n1(x - a * (1.2 - i * .2))} ${n1(foot + (1.6 + i * 2.2) * w)}h${n1(a * (2.2 - i * .4))}`, '#5a9fae', n1(.75 * w)))
    + part(d, SAND, { ink: w > 1.4 ? 1.1 : .8, lc: PEN, hatch: w > 1.4 ? [.6, .1, 1, 1] : undefined, on: fill(box(n1(x + a * .15), top, b, foot - top + 9), SHADE, .8) + (w > 1.4 ? st(`M${n1(x - a * .55)} ${n1(f)}L${n1(x - a * .55)} ${n1(foot - 5)}`, LIT, n1(a * .22)) : '') }) }
const FAR = 5.7
const road = (a, b, side) => { const near = size(a)
  return fill(band(a, b, side, -8.6, DECK, -8.6, DECK - 3), SHADE) + part(band(a, b, side, 8.6, DECK, 8.6, DECK - 3), SAND, { ink: 0, wax: LIT })
    + part(band(a, b, side, -8.6, DECK, 8.6, DECK), ROAD, { ink: 0, wax: '#98a6b8' })
    + range(near > 1.2 ? Math.floor((Math.min(b, 5.6) - a) * 3.6) : 0, i => { const t = a + (i + .3) / 3.6; return st(path([spot(t, side, 0), spot(t + .1, side, 0)]), '#fdf1dc', n1(.42 * size(t))) })
    + fill(band(a, b, side, -8.6, DECK, -8.6, DECK + 1.2), LIT) + fill(band(a, b, side, 8.6, DECK, 8.6, DECK + 1.2), LIT)
    + (near > 1.2 ? ink(edge(a, Math.min(b, FAR), side, 8.6, DECK - 3), 1.3, { c: PEN }) + ink(edge(a, Math.min(b, FAR), side, 8.6, DECK + 1.2), 1.1, { c: PEN }) + ink(edge(a, Math.min(b, FAR), side, -8.6, DECK + 1.2), .9, { c: PEN, twice: false }) : '')
    // far away one pale line is enough: more of them close up and turn dark
    + (b > FAR ? ink(edge(Math.max(a, FAR), b, side, -8.6, DECK - 3), .8, { c: '#a98479', twice: false }) : '') }
const car = (t, side, off, c) => { const [x, y] = spot(t, side, off), q = spot(t + .05, side, off); return auto(x, y, size(t) * .62, c, Math.atan2(q[1] - y, q[0] - x)) }
// ---- a tower: legs that lean together into one tall shaft, and its fan of cables ----
const BLUE = '#8fb2c6', DIM = '#6f95ad', TOP = 198, JOIN = 142
const under = side => { const p = (o, z) => spot(TOWER, side, o, z); return [[-1, 3], [1, 3], [-1, 0], [1, 0]].map(([s, k]) => part(shape([p(s * 13 + k - 2.4, 0), p(s * 14.5 + k - 2.2, DECK + 2), p(s * 14.5 + k + 2.2, DECK + 2), p(s * 13 + k + 2.4, 0)]), k ? DIM : BLUE, { ink: 0 }) + [-1, 1].map(e => ink(path([p(s * 14.5 + k + e * 2.2, DECK + 2), p(s * 13 + k + e * 2.4, 0)]), .8, { c: '#4f6679', twice: false })).join('')).join('') + part(shape([p(-15, DECK - 2), p(15, DECK - 2), p(15, DECK - 6), p(-15, DECK - 6)]), BLUE, { ink: .8, lc: '#4f6679' }) }
const tower = side => { const T = TOWER, p = (o, z) => spot(T, side, o, z)
  const leg = (s, k, c) => part(shape([p(s * 14.5 + k - 2.2, DECK), p(s * 1.6 + k * .2 - 1.8, JOIN), p(s * 1.6 + k * .2 + 1.8, JOIN), p(s * 14.5 + k + 2.2, DECK)]), c, { ink: 0, on: st(path([p(s * 14 + k - 1, DECK), p(s * 1.6 - .8, JOIN)]), '#b3cedb', .9) }) + [-1, 1].map(e => ink(path([p(s * 14.5 + k + e * 2.2, DECK), p(s * 1.6 + k * .2 + e * 1.8, JOIN)]), k ? .7 : .95, { c: '#4f6679', twice: !k })).join('')
  return leg(-1, 3, DIM) + leg(1, 3, DIM) + leg(-1, 0, BLUE) + leg(1, 0, BLUE)
    + part(shape([p(-3.6, JOIN - 5), p(-2.5, TOP - 6), p(-1, TOP), p(1, TOP), p(2.5, TOP - 6), p(3.6, JOIN - 5)]), BLUE, { ink: 1, lc: '#4f6679', hatch: [.55, 0, 1, 1], on: st(path([p(-1.6, JOIN), p(-1, TOP - 8)]), '#c4dbe5', 1.1) }) }
const cables = (side, dir) => range(12, i => { const z = 96 + i * 8.2, h = Math.max(0, (JOIN - z) / (JOIN - DECK)); return [-8.6, 8.6].map(e => st(path([spot(TOWER, side, Math.sign(e) * (1.4 + 12.5 * h), z), spot(TOWER + dir * (.16 + i * .098), side, e, DECK + 2)]), e < 0 ? '#b9cfda' : '#9dbaca', .55)).join('') })
const lamp = (t, side) => { const o = side * 8.6, [x, y] = spot(t, side, o, DECK + 2), [X, Y] = spot(t, side, o, DECK + 12), q = spot(t, side, o - side * 3.2, DECK + 12.6); return ink(path([[x, y], [X, Y], q]), .95, { twice: false, c: '#6b6f80' }) + fill(ell(n1(q[0]), n1(q[1] + .6), n1(.75 * size(t)), n1(.5 * size(t))), '#ffc968') }

const CARS = ['#e2634a', '#f6e8cf', '#f2b944', '#4f97a8', '#e9895c', '#f6e8cf']
export const art = {
  'Bandra-Worli Sea Link': () => sun(326, 190, 25) + drift(300, 178, 27, '#fbdccf') + drift(350, 187, 21, '#fde6d8') + drift(84, 128, 26) + drift(106, 134, 19, '#fbe0d8') + water(17, 206, 382, 352)
    + glow(326, 212, 336) + skyline(44, 209, [11, 17, 13, 27, 19, 14, 34, 22, 40, 18, 25, 15, 21, 12, 17, 10, 8]) + part('M34 212Q32 206 46 207Q60 203 78 206Q98 203 120 206Q146 204 168 207Q196 208 200 211Q120 216 34 212Z', '#a9c6a0', { ink: 0, wax: '#bdd4b0' }) + move('rock', boat(306, 238, .95, '#d2644a'), 306, 238) + boat(92, 229, .6, '#4b87a6')
    // the far side of the bridge, the feet of the towers, then each road coming home with its tower over it
    + [7.55, 7.2, 6.85, 6.5, 6.15, 5.75].map(t => pier(t, -1)).join('') + road(TOWER - .1, 8, 1) + cables(1, 1) + under(-1) + under(1)
    + [4.5, 4, 3.45, 2.8, 2.1].map(t => pier(t, -1)).join('') + cables(-1, 1) + road(START(-1), 8, -1) + [[100, 210.5, 9, 3.4], [116, 211.5, 8, 3]].map(([x, y, a, b]) => fill(cloud(x, y, a, b, 8), '#9dbf95')).join('') + tower(-1) + cables(-1, -1) + [1.5, 2.2, 2.9, 3.6].map(t => lamp(t, -1)).join('')
    + car(1.75, -1, -3.4, CARS[0]) + car(2.3, -1, 3.2, CARS[1]) + car(3, -1, -3.4, CARS[3])
    + [4.5, 4.05, 3.55, 2.95, 2.3, 1.6].map(t => pier(t, 1)).join('') + road(START(1), TOWER + .12, 1) + tower(1) + cables(1, -1)
    + car(1.35, 1, -3.4, CARS[2]) + car(1.9, 1, 3.2, CARS[5]) + car(2.6, 1, -3.4, CARS[4]) + car(3.15, 1, 3.2, CARS[0]) + [1.6, 2.4, 3.1, 3.7].map(t => lamp(t, 1)).join('') + move('soar', raptor(312, 88, .82, -.32), 312, 88)
    // the shore everything rests on
    + strip(350, { c: '#f1dcc0', wax: '#e6caa6' })
    + [[42, 284, 14, 15, 0], [30, 302, 15, 17, 0], [56, 304, 17, 18, 1], [40, 322, 20, 18, 0], [24, 334, 14, 15, 1], [60, 334, 21, 15, 1], [40, 344, 19, 10, 2], [86, 347, 15, 8, 2]].map(b => bush(...b)).join('')
    + coconut(88, 358, 82, 312, 20) + coconut(140, 359, 133, 314, 19) + coconut(157, 361, 166, 331, 15)
    + toddy(262, 358, 256, 286, 13) + toddy(334, 358, 329, 300, 14) + toddy(352, 360, 356, 322, 11)
    // clumps of different sizes with bare sand between them
    + [[130, 354, 15, 9, 0], [150, 356, 16, 7, 2], [170, 357, 8, 4, 1], [252, 354, 9, 6, 0], [270, 356, 15, 8, 1], [322, 353, 12, 8, 0], [342, 355, 17, 9, 1], [362, 357, 10, 6, 2]].map(b => bush(...b)).join('')
    + [[106, 365, 0], [199, 361, 1], [213, 364, 0], [300, 363, 1]].map(q => tuft(...q)).join('')
    + [[70, 367], [118, 370], [180, 368], [232, 371], [238, 368], [310, 369], [344, 368]].map(([x, y], i) => fill(ell(x, y, 1.3, .9), i % 2 ? '#f0a182' : '#dfb98f')).join('')
}
