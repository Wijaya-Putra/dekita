// Server only: a client component must never import this module. The page fetches the results from /how-do-i-say/phrases.json and /how-do-i-say/real-sentences.json.
import phrases from '@/data/how-do-i-say/phrases.json'
import n1 from '@/data/say-it/n1.json'
import n2 from '@/data/say-it/n2.json'
import n3 from '@/data/say-it/n3.json'
import n4 from '@/data/say-it/n4.json'
import n5 from '@/data/say-it/n5.json'
import { GRAMMAR_PATTERNS } from '@/features/grammar/grammarData'
import type { EnglishData, RealSentence } from './englishHelp'

/** The English phrases, and the Grammar Patterns that they name. */
export function buildPhrases(): Omit<EnglishData, 'sentences'> {
  const named = new Set(phrases.flatMap((phrase) => phrase.patterns))
  return { patterns: GRAMMAR_PATTERNS.filter(({ slug }) => named.has(slug)).map(({ slug, pattern, level, meaning }) => ({ slug, pattern, level, meaning })), phrases }
}

/** The Example Sentences of Say It, which passed the AI check. Only those of Tatoeba: a sentence that AI wrote is no real one. */
export function buildRealSentences(): RealSentence[] {
  const questions = [n5, n4, n3, n2, n1].flatMap((level) => level.questions as Array<{ tatoeba?: number; pattern: string; en: string; ja: string }>)
  return [...new Map(questions.flatMap((q) => (typeof q.tatoeba === 'number' ? [[q.tatoeba, [q.en, q.ja.replace(/\([^)]*\)/g, ''), q.tatoeba, q.pattern]] as [number, RealSentence]] : []))).values()]
}
