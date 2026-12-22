// Server only: these files are ~12 MB. A client component must never import this module.
import common from '@/data/jmdict-common.json'
import meanings from '@/data/jmdict-meanings.json'
import uncommon from '@/data/jmdict-uncommon.json'
import moved from '@/data/moved-words.json'
import rulesData from '@/data/rules.json'
import sentencesData from '@/data/sentences.json'
import curated from '@/data/words.json'
import type { Rules, SentencesMap, WordsMap } from '@/engine'

/** Every Word, in the same order as the quiz merges them. An unverified Word gets no Dictionary page. */
export const ALL_WORDS: WordsMap = Object.fromEntries(
  Object.entries({ ...(curated as unknown as WordsMap), ...(common as unknown as WordsMap), ...(uncommon as unknown as WordsMap) }).filter(([, word]) => !word.unverified),
)

/** The Words that the build prerenders: the curated Words and the Common Words. Vercel renders the others on their first visit (ISR, ADR 0004). */
export const PRERENDERED_KEYS = Object.keys(ALL_WORDS).filter((key) => key in (curated as object) || key in (common as object))

export const RULES = rulesData as unknown as Rules
export const SENTENCES = sentencesData as unknown as SentencesMap
export const MEANINGS = meanings as Record<string, string[]>
/** Old Word key → new Word key, so that an old link still finds its Word (scripts/build-words.mjs). */
export const MOVED = moved as Record<string, string | undefined>
