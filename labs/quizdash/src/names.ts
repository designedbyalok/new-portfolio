// Names on the rankings are seen by everyone, so the plainest abuse shows as "Player" there.
// This is a small net, not moderation: players can report and block each other, see src/friends.ts.
const whole = ['ass', 'arse', 'cock', 'cum', 'dick', 'fag', 'hoe', 'kkk', 'lund', 'nazi', 'paki', 'rape', 'randi', 'sex', 'slut', 'tits', 'twat', 'gand', 'lauda', 'bkl', 'shit', 'shitty']
const inside = ['asshole', 'bastard', 'behenchod', 'bhenchod', 'bhosad', 'bitch', 'chutiya', 'chutiy', 'choot', 'cunt', 'faggot', 'fuck', 'gaandu', 'gandu', 'harami', 'hitler',
  'madarchod', 'maderchod', 'motherf', 'nigga', 'nigger', 'porn', 'pussy', 'rapist', 'retard', 'bullshit', 'shithead', 'whore']
const plain = (s: string) => s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g, '')
  .replace(/[013457@$!]/g, c => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' } as any)[c])

function rude(shown: string) {
  const text = plain(shown), joined = text.replace(/[^a-z]/g, '')
  const words = text.split(/[^a-z]+/)
  return words.some(w => whole.includes(w)) || inside.some(w => words.some(x => x.includes(w)) || joined === w)
}
export function boardName(name: unknown) {
  const shown = String(name ?? '').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').trim().slice(0, 18) || 'Player'
  return rude(shown) ? 'Player' : shown
}

/** Someone without a name, or with a rude one, still has to be told apart, so they get a number that is always theirs. */
export function shownName(name: string | null | undefined, player: string) {
  if (name && name !== 'Player') return name
  let n = 7
  for (const c of player) n = (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0
  return 'Player ' + (1000 + n % 9000)
}

// Names that would look like they come from us.
const reserved = ['admin', 'administrator', 'dash', 'help', 'mod', 'moderator', 'official', 'player', 'quizdash', 'root', 'staff', 'support', 'system', 'team']
/** A username as it is stored, or null when it cannot be used. Letters, digits and underscores, starting with a letter. */
export function tidyUsername(value: unknown) {
  const name = String(value ?? '').trim().replace(/^@/, '').toLowerCase()
  if (!/^[a-z][a-z0-9_]{2,14}$/.test(name) || rude(name)) return null
  const joined = name.replace(/[_\d]/g, '')
  return reserved.includes(joined) || joined.includes('quizdash') ? null : name
}
