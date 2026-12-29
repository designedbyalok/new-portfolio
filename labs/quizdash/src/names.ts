// Names on the rankings are seen by everyone, so the plainest abuse shows as "Player" there.
// This is a small net, not moderation: reporting and blocking come with friends.
const whole = ['ass', 'arse', 'cock', 'cum', 'dick', 'fag', 'hoe', 'kkk', 'lund', 'nazi', 'paki', 'rape', 'randi', 'sex', 'slut', 'tits', 'twat', 'gand', 'lauda', 'bkl', 'shit', 'shitty']
const inside = ['asshole', 'bastard', 'behenchod', 'bhenchod', 'bhosad', 'bitch', 'chutiya', 'chutiy', 'choot', 'cunt', 'faggot', 'fuck', 'gaandu', 'gandu', 'harami', 'hitler',
  'madarchod', 'maderchod', 'motherf', 'nigga', 'nigger', 'porn', 'pussy', 'rapist', 'retard', 'bullshit', 'shithead', 'whore']
const plain = (s: string) => s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g, '')
  .replace(/[013457@$!]/g, c => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' } as any)[c])

export function boardName(name: unknown) {
  const shown = String(name ?? '').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').trim().slice(0, 18) || 'Player'
  const text = plain(shown), joined = text.replace(/[^a-z]/g, '')
  const words = text.split(/[^a-z]+/)
  return words.some(w => whole.includes(w)) || inside.some(w => words.some(x => x.includes(w)) || joined === w) ? 'Player' : shown
}
