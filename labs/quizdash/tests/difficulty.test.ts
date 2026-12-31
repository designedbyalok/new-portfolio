import { expect, test } from 'bun:test'
import { climbBand, rateDifficulty } from '../src/difficulty'
import { ALL_KINDS, normalize, type Kind } from '../src/questions'
import { bank, packs } from './bank'

test('wording decides easy, medium and hard', () => {
  expect(rateDifficulty('In which language is the film 3 Idiots?', 'Hindi')).toBe('easy')
  expect(rateDifficulty('What is the capital of Goa?', 'Panaji')).toBe('easy')
  expect(rateDifficulty('In which sport did Neeraj Chopra win an Olympic medal?', 'Athletics')).toBe('easy')
  expect(rateDifficulty('Who directed the Hindi film PK?', 'Rajkumar Hirani')).toBe('medium')
  expect(rateDifficulty('Who wrote the book The God of Small Things?', 'Arundhati Roy')).toBe('medium')
  expect(rateDifficulty('In which state is the city of Mumbai?', 'Maharashtra')).toBe('medium')
  expect(rateDifficulty('In which year was the Hindi film 3 Idiots released?', '2009')).toBe('hard')
  expect(rateDifficulty('Who was Prime Minister of India on 1 July 2013?', 'Manmohan Singh')).toBe('hard')
  expect(rateDifficulty('How many stumps form a wicket at one end of the pitch?', '3')).toBe('hard')
})

test('a climb match moves from easy questions to hard ones', async () => {
  expect(climbBand(0, 7)).toBe('easy')
  expect(climbBand(3, 7)).toBe('medium')
  expect(climbBand(6, 7)).toBe('hard')
  const played = (await bank.deck('bollywood', 7, [], ['choice'], 'climb')).map(q => q.difficulty)
  expect(played.slice(0, 2)).toEqual(['easy', 'easy'])
  expect(played.slice(2, 5).every(d => d === 'medium')).toBe(true)
  expect(played.slice(5)).toEqual(['hard', 'hard'])
})

test('easy and hard matches stay inside the band the player picked', async () => {
  expect((await bank.deck('bollywood', 7, [], ['choice'], 'easy')).every(q => q.difficulty === 'easy')).toBe(true)
  expect((await bank.deck('bollywood', 7, [], ['choice'], 'hard')).every(q => q.difficulty === 'hard')).toBe(true)
  // A topic with only one hard question fills the rest from the next nearest band.
  expect((await bank.deck('indian-books', 5, [], ['choice'], 'hard')).map(q => q.difficulty).sort()).toEqual(['hard', 'medium', 'medium', 'medium', 'medium'])
})

test('every topic has enough easy questions for several matches', () => {
  const thin = packs.map(p => [p.id, p.questions.map(q => normalize(p.id, q)).filter(q => q.kind === 'choice' && q.difficulty === 'easy').length] as const).filter(([, n]) => n < 40)
  expect(thin).toEqual([])
})

test('a mixed climb match opens easy, whichever topics it draws', async () => {
  for (const kinds of [['choice'], ALL_KINDS] as Kind[][]) for (let i = 0; i < 60; i++) {
    const played = (await bank.deck('mixed', 7, [], kinds, 'climb'))
    expect(played.slice(0, 2).map(q => q.difficulty)).toEqual(['easy', 'easy'])
    expect(new Set(played.map(q => q.topic)).size).toBe(7)
  }
})
