/** How hard a question is to answer. Inferred from the wording, not from player scores. */
export type Difficulty = 'easy' | 'medium' | 'hard'
/** What a player picks before a match. Climb starts easy and gets harder. */
export type DifficultyChoice = Difficulty | 'climb'

const choices: DifficultyChoice[] = ['easy', 'medium', 'hard', 'climb']

export function difficultyChoice(value: unknown): DifficultyChoice {
  return typeof value === 'string' && (choices as string[]).includes(value) ? value as DifficultyChoice : 'climb'
}

/**
 * Easy is recognition (a language, a capital, a sport, a country).
 * Hard is an exact year, count, or date. Everything else is medium.
 */
export function rateDifficulty(prompt: string, answer: string): Difficulty {
  const asked = prompt.toLowerCase()
  const right = answer.trim()
  if (/^(?:19|20)\d{2}$/.test(right) || /^\d{1,3}(?:,\d{3})+$/.test(right) || /^\d+$/.test(right) || /^\d{4}s$/.test(right)) return 'hard'
  if (/\b(?:in which year|what year|which year|in what year|how many|how much|1 july|how old)\b/.test(asked)) return 'hard'
  if (/\b(?:which of (?:these|the following) (?:is|was|are|were) not|all of the following except)\b/.test(asked)) return 'hard'
  if (/\b(?:in which language|official language|what is the capital|capital of which|in which sport|which country|what country)\b/.test(asked)) return 'easy'
  return 'medium'
}

/** Where a climb match should land: the ends are easy and hard, the middle stays medium. */
export function climbBand(index: number, size: number): Difficulty {
  const wing = Math.max(1, Math.floor(size / 3))
  if (index < wing) return 'easy'
  if (index >= size - wing) return 'hard'
  return 'medium'
}
