// Every drawing in the course, in one place. A scene keeps its square; anything loose is drawn to fill it, so it stays sharp.
import { art as room } from './room.js'
import { art as places } from './places.js'
import { art as platform } from './platform-things.js'
import { art as market } from './market-things.js'
import { art as asked } from './questions.js'
import { big, spot } from './kit.js'
const every = { ...asked, ...room, ...places, ...platform, ...market }
export const SCENES = new Set(['room', 'stall', 'stallblue', 'platform', 'platformbare', 'market', 'detective', 'stand', 'kitchen', 'found', 'wagon', 'snacka', 'snackb', 'snackc', 'snackd', 'carpetshop', 'thali', 'rice', 'roti', 'currya', 'curryb', 'pickle', 'spoon', 'qform', 'bluetick', ...Object.keys(every).filter(n => /^q\d/.test(n))])
/** Where a loose thing stands in its scene, in percent of the picture as it is shown. */
export const spots = () => Object.fromEntries(Object.keys(every).filter(n => !SCENES.has(n)).map(n => { const [x, y, w, h] = spot(every[n]); return [n, [(x * 3.5 - 14) / 13.72, (y * 3.5 - 14) / 13.72, w * 3.5 / 13.72, h * 3.5 / 13.72].map(v => +v.toFixed(2))] }))
export const detail = 1
export const art = Object.fromEntries(Object.entries(every).map(([n, f]) => [n, SCENES.has(n) ? f : big(f)]))
export const tiles = Object.fromEntries(Object.keys(art).map(n => [n, ['#1fc8b4', 0]]))
