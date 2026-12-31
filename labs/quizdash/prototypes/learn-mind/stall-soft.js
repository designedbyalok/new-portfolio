// The six things to sit on, in the soft style of everything shown on a card.
import { big } from './kit.js'
import { SOFT } from './stall-things.js'
export const detail = 1
export const art = Object.fromEntries(Object.entries(SOFT).map(([n, f]) => [n, big(f)]))
export const tiles = Object.fromEntries(Object.keys(art).map(n => [n, ['#fff3e8', 0]]))
