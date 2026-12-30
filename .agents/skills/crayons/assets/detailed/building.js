// Jaipur: the Hawa Mahal, measured from a front-on photo, with its bazaar wings and Sankranti kites. Medium detail.
import { part, ink, st, fill, box, ell, range, R } from './kit.js'
import { limb, foliage, LEAVES } from './props.js'
import { strip, bush, tuft, blade, paperKite, jug, pigeon, awning, WIND } from './scenery.js'
export const detail = 2
export const tiles = { Jaipur: ['#ff9422', 0] }
/** The kites are tied to the rooftops, so each swings round its own knot when the wind blows, then rests. */
export const motion = WIND
const WALL = '#d9636f', WALL2 = '#e57b83', DEEP = '#b9475a', BAY = '#f3a29c', BAY2 = '#f9bbb1', DOME = '#ec8a88', DOME2 = '#f8b0a6', LINE = '#8c3448'
const CREAM = '#fff3e4', TEAL = '#1f8f86', GOLD = '#f5c234', PLUM = '#7d3a4e', LIT = '#ffd97a', FAR = '#f0aaa0', FAR2 = '#f7bfb3', C = 200, f = n => +n.toFixed(1)

const arch = (x, y, w, h) => `M${f(x - w)} ${y}V${f(y - h * .6)}Q${f(x - w)} ${f(y - h * .92)} ${x} ${f(y - h)}Q${f(x + w)} ${f(y - h * .92)} ${f(x + w)} ${f(y - h * .6)}V${y}Z`
const finial = (x, y, k = 1) => st(`M${x} ${y + 1}v${f(-5 * k)}`, GOLD, 1.5) + fill(ell(x, f(y - 2.4 * k), 1.6 * k), GOLD)

/** A wide bay: corbel, latticed window, curved Bengal roof. y: its foot, h: total height. */
const big = (x, y, h, w = 14, lit = R(0, 1) < .3) => { const e = f(y - h * .66), b = f(y - h * .16)
  return finial(x, f(y - h + 1)) + part(`M${x - w} ${b}H${x + w}Q${x + w * .8} ${y - 1} ${x + w * .45} ${y}H${x - w * .45}Q${x - w * .8} ${y - 1} ${x - w} ${b}Z`, DOME, { ink: .9, lc: LINE })
    + part(box(x - w, e - 5, w * 2, b - e + 5), BAY, { ink: 1.1, lc: LINE, wax: BAY2, on: fill(arch(x, b - 2, w * .66, b - e + 3), CREAM) })
    + part(arch(x, b - 3.500, w * .5, b - e), lit ? LIT : PLUM, { ink: 0, on: st(range(4, i => `M${f(x - w * .5)} ${f(e - 3 + i * 5)}l${w} ${w * .72}M${f(x + w * .5)} ${f(e - 3 + i * 5)}l${-w} ${w * .72}`), lit ? '#e79a5a' : '#e9b3a8', .8) + fill(arch(x, b - 3.500, w * .24, (b - e) * .5), TEAL) })
    + part(`M${x - w - 3} ${e + 1}Q${x - w * .9} ${f(y - h * .98)} ${x} ${f(y - h)}Q${x + w * .9} ${f(y - h * .98)} ${x + w + 3} ${e + 1}Q${x} ${f(e - 10)} ${x - w - 3} ${e + 1}Z`, DOME, { ink: 1.1, lc: LINE, on: st(`M${x - w} ${e - 3}Q${x} ${f(e - 14)} ${x + w} ${e - 3}`, CREAM, 1.8) }) }
/** A narrow turret bay with a small dome. */
const small = (x, y, h, w = 6.2) => { const e = f(y - h * .66), b = f(y - h * .18)
  return finial(x, f(y - h + 1), .8) + part(`M${f(x - w)} ${b}H${f(x + w)}L${x + 2} ${y}H${x - 2}Z`, DOME, { ink: .8, lc: LINE })
    + part(box(f(x - w), e, w * 2, f(b - e)), BAY, { ink: .9, lc: LINE, on: fill(arch(x, b - 2, 3.4, b - e - 4), CREAM) + fill(arch(x, b - 2, 2, b - e - 6), R(0, 1) < .25 ? TEAL : PLUM) })
    + part(`M${f(x - w - 1.5)} ${e + 1}Q${f(x - w - 1)} ${f(y - h * .88)} ${x} ${f(y - h)}Q${f(x + w + 1)} ${f(y - h * .88)} ${f(x + w + 1.5)} ${e + 1}Z`, DOME, { ink: .9, lc: LINE, on: st(`M${f(x - w - 1)} ${e - 1}h${f(w * 2 + 2)}`, CREAM, 1.8) + st(`M${f(x - 2.500)} ${f(e - 4)}q.5 -4 2.500 -5`, DOME2, 1.500) }) }
/** A blind arch on the ground floor. */
const niche = (x, y, w, h) => part(arch(x, y, w, h), BAY, { ink: 1, lc: LINE, wax: BAY2, on: st(arch(x, y + 3, w - 2.5, h - 1), CREAM, 1.3) + fill(arch(x, y - 7, w * .34, h * .42), DEEP) })


/** A small roof pavilion. */
const chhatri = (x, y, k) => part(box(x - 9 * k, y - 13 * k, 18 * k, 13 * k), FAR, { ink: .9, lc: LINE, on: fill(arch(x, y, 5.5 * k, 11 * k), DEEP) }) + finial(x, y - 24 * k, k) + part(`M${x - 13 * k} ${y - 12 * k}Q${x - 9 * k} ${y - 24 * k} ${x} ${y - 25 * k}Q${x + 9 * k} ${y - 24 * k} ${x + 13 * k} ${y - 12 * k}Z`, DOME, { ink: 1, lc: LINE, on: st(`M${x - 13 * k} ${y - 14 * k}h${26 * k}`, CREAM, 1.8) })
/** The bazaar wing: a run of small windows above, a shop with a striped awning below. */
const wing = (x, w, c, d, goods) => part(box(x, 262, w, 88), WALL2, { ink: 1.2, lc: LINE, wax: '#ee9296', on: st(`M${x} 266h${w}M${x} 298h${w}`, CREAM, 2.4) })
  + range(3, i => fill(arch(f(x + w * (.2 + i * .3)), 293, 5, 19), CREAM) + fill(arch(f(x + w * (.2 + i * .3)), 292, 3.2, 15), TEAL))
  + part(box(x + 3, 306, w - 6, 44), '#8d4a40', { ink: 1, on: fill(box(x + 3, 306, w - 6, 16), '#7a3b38') }) + goods
  + awning(x + 2, 303, w - 4, c, d)

const facade = () => {
  const B = [0, 46, 103], S = [23, 68, 82, 125], both = (l, fn) => l.map(q => q ? fn(C - q) + fn(C + q) : fn(C)).join('')
  const row = (y, h, drop = 0) => both(S, x => small(x, y, h - 1 - (Math.abs(x - C) > 110 ? drop * 2 : 0))) + both(B, x => big(x, y, h + 3 - (Math.abs(x - C) > 90 ? drop : 0)))
  return part(`M68 350V213L82 196Q88 189 98 187L108 184V160Q122 150 146 146Q168 140 200 139Q232 140 254 146Q278 150 292 160V184L302 187Q312 189 318 196L332 213V350Z`, WALL, { ink: 1.4, lc: LINE, wax: WALL2, hatch: [.86, .2, 1, 1] })
    // crown: turrets that step down from the middle
    + [[88, 162, 26], [77, 169, 34], [65, 172, 40], [17, 172, 45], [29, 172, 43]].reverse().map(([q, y, h]) => small(C - q, 173, h, 5.2) + small(C + q, 173, h, 5.2)).join('') + big(C - 46, 173, 44, 12) + big(C + 46, 173, 44, 12) + big(C, 173, 52, 12)
    + [175, 218, 259].map(y => st(`M${y < 180 ? 108 : 66} ${y}H${y < 180 ? 292 : 334}`, CREAM, 2.2)).join('')
    + row(216, 39, 4) + row(257, 38) + row(297, 38)
    // calm ground floor with blind arches
    + fill(box(66, 303, 268, 5), DEEP) + st('M65 301H335', CREAM, 5) + st('M66 305H334', '#f3c4b2', 1.4) + both(B, x => niche(x, 344, 15, 34)) + both([23, 75, 125], x => part(`M${x - 5} 344V322Q${x - 5} 315 ${x} 311Q${x + 5} 315 ${x + 5} 322V344Z`, DOME, { ink: .9, lc: LINE, on: st(`M${x - 5} 323h10M${x - 5} 338h10`, CREAM, 1.4) }))
    + part(box(62, 343, 276, 5), '#f6cdbb', { ink: 0 }) + part(box(58, 347, 284, 5), '#eab9a6', { ink: 0 }) + ink('M62 343H338M58 347.500H342M58 352H342', .9, { twice: false, c: '#a4604e' })
}

export const art = {
  Jaipur: () => paperKite(72, 80, 26, -.35, '#2f7fc4', '#8fd0ee', 48, 226) + paperKite(326, 64, 21, .3, '#e2362f', GOLD, 353, 182, .4)
    + strip(349)
    // plain blocks behind
    + part(box(38, 226, 46, 60), FAR, { ink: 1, lc: LINE, wax: FAR2 }) + st('M36 226H84', CREAM, 3) + range(6, i => fill(box(42 + i % 3 * 7, 238 + (i > 2 ? 9 : 0), 3, 4), DEEP))
    + chhatri(353, 206, 1) + part(box(328, 208, 44, 80), FAR, { ink: 1, lc: LINE, wax: FAR2, hatch: 'r' }) + st('M326 208H374', CREAM, 3) + range(2, i => fill(arch(346 + i * 14, 230, 4, 13), DEEP))
    + wing(27, 43, '#d92f3f', '#ea5a5c', range(3, i => { const x = 36 + i * 9.5, l = [21, 16, 19][i]; return part(`M${x} 312H${x + 8}L${x + 8.5} ${312 + l}q-2 2.500 -4.500 0t-4.500 0Z`, [GOLD, '#f04a80', '#2f7fc4'][i], { ink: .8, on: st(`M${x} ${305 + l}h10`, ['#e8923a', '#ffb3cf', '#8fd0ee'][i], 1.4) + st(`M${x} ${309 + l}h10`, ['#d9343a', CREAM, GOLD][i], 1.6) }) }) + st('M36 344H66', '#c58a5a', 3) + st('M40 346V350', '#a8663a', 2) + ['#2f9a55', GOLD].map((c, i) => st(`M${41 + i} ${341.500 - i * 2.700}h11`, c, 2.500)).join('') + ['#f04a80', '#8fd0ee'].map((c, i) => st(`M${58 + i} ${341.500 - i * 2.700}h7`, c, 2.500)).join(''))
    + wing(330, 48, '#138a86', '#2ba7a0', st('M333 328H375', '#c58a5a', 2.4) + jug(349, 348, 1.1, '#2f7fc4', CREAM) + jug(364, 348, .9, CREAM, '#2f7fc4') + jug(346, 327, .5, CREAM, '#2f7fc4') + jug(356, 327, .6, '#2f7fc4', CREAM) + jug(367, 327, .5, '#e8a13a', CREAM))
    + facade()
    // neem tree and bushes close the two ends
    + foliage(30, 278, 19, 14, LEAVES[0], '', true, blade) + foliage(18, 294, 11, 9, LEAVES[0], '', true, blade)
    + limb(24, 318, 16, 306, 15, 293, 3.500, 1.4) + limb(26, 306, 38, 294, 42, 280, 3.500, 1.4)
    + part('M17 360Q21 354 21 342Q20 322 25 306Q26 292 28 278L31 278Q31 296 30 308Q27 326 29 344Q29 354 34 360Q30 358 26 361Q21 358 17 360Z', '#6b3f35', { ink: 1.1, on: st('M23.500 354Q23 326 27 300', '#93604c', 2) })
    + foliage(20, 280, 11, 9, LEAVES[1], '', true, blade) + foliage(42, 276, 12, 10, LEAVES[1], '', true, blade) + foliage(29, 281, 11, 8, LEAVES[1], '', true, blade) + foliage(30, 266, 15, 10, LEAVES[2], '', true, blade) + foliage(15, 296, 8, 6, LEAVES[2], '', true, blade)
    + bush(383, 342, 8, 12, 0) + bush(376, 352, 10, 7, 1) + bush(386, 354, 6, 5, 2) + tuft(42, 359, 0) + tuft(354, 360, 1)
    + pigeon(140, 368, 1) + pigeon(165, 371, -.85) + pigeon(268, 369, .95)
}
