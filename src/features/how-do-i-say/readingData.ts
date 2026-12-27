// Server only: a client component must never import this module. The page fetches the result from /how-do-i-say/words.json.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import common from '@/data/jmdict-common.json'
import rulesData from '@/data/rules.json'
import curated from '@/data/words.json'
import type { JlptQuestion, Rules, RubyPart, Word } from '@/engine'
import { GRAMMAR_PATTERNS } from '@/features/grammar/grammarData'
import { VARIANTS } from './grammarWords'
import type { NounRow } from './nounRows'
import type { ReadingData } from './readings'

/** Nouns whose reading depends on the sentence, though the JLPT Drill has only one of the readings, and 紙, which the JLPT Drill has only as the ending し. */
const BY_HAND: Record<string, string[]> = {
  家: ['いえ', 'うち'],
  年: ['とし', 'ねん'],
  辺: ['あたり', 'へん'],
  末: ['すえ', 'まつ'],
  市場: ['いちば', 'しじょう'],
  生地: ['きじ', 'せいち'],
  右腕: ['うわん', 'みぎうで'],
  紙: ['かみ'],
}

const HAN = /\p{sc=Han}/u
/** Before a noun that stands alone: no letter that could make one word with it. */
const JOINED_BEFORE = /[\p{sc=Han}\p{sc=Katakana}ー\p{N}A-Za-z]$/u
/** After it: a Particle that cannot be the rest of a verb, or a mark. */
const ALONE_AFTER = /^([をはの、。？！「」・]|$)/

/** The nouns that stand alone in the texts of the JLPT Drill, with the furigana that they have there. */
function jlptNouns(): Record<string, string[]> {
  const nouns = new Map<string, Set<string>>()
  function visit(value: unknown) {
    if (!value || typeof value !== 'object') return
    if (!Array.isArray(value)) return Object.values(value).forEach(visit)
    if (!value.some((part) => part?.ruby)) return value.forEach(visit)
    const parts = value as RubyPart[]
    parts.forEach(({ text, ruby }, i) => {
      const before = parts.slice(0, i).map((part) => part.text).join('')
      const after = parts.slice(i + 1).map((part) => part.text).join('')
      if (ruby && HAN.test(text) && !JOINED_BEFORE.test(before) && ALONE_AFTER.test(after)) nouns.set(text, (nouns.get(text) ?? new Set()).add(ruby))
    })
  }
  const folder = join(process.cwd(), 'data/jlpt')
  for (const file of readdirSync(folder, { recursive: true, encoding: 'utf8' })) if (file.endsWith('.json')) visit(JSON.parse(readFileSync(join(folder, file), 'utf8')) as JlptQuestion[])
  return Object.fromEntries([...nouns].map(([noun, readings]) => [noun, [...readings]]))
}

/** The readings that the site has: the curated Words and the Common Words in all Forms, and nouns from the JLPT Drill. */
export function buildReadingData(): ReadingData {
  const all = Object.entries({ ...(common as unknown as Record<string, Word>), ...(curated as unknown as Record<string, Word>) })
    .filter(([, word]) => !word.unverified)
    // Only what the Forms and the explanation need, to keep the download small.
    .map(([key, { group, dictionary, reading, word, meaning, level, sasou, phrase }]): [string, Word] => [key, { group, dictionary, reading, word, meaning, level, sasou, phrase } as Word])
  const variants = Object.entries(VARIANTS).flatMap(([spelling, usual]): Array<[string, Word]> => {
    const found = all.find(([, { dictionary }]) => dictionary === usual)?.[1]
    return found ? [[spelling, { ...found, dictionary: spelling, word: spelling }]] : []
  })
  const patterns = GRAMMAR_PATTERNS.map(({ slug, pattern, level, meaning, match }) => ({ slug, pattern, level, meaning, match }))
  return { words: [...all, ...variants], rules: rulesData as unknown as Rules, nouns: { ...jlptNouns(), ...BY_HAND }, patterns }
}

/** Every noun and adverb of data/nouns/, once each. The files hold a noun again for each first character of its spellings. */
export function buildNounRows(): NounRow[] {
  const folder = join(process.cwd(), 'data/nouns')
  const rows = readdirSync(folder)
    .filter((file) => file.endsWith('.json'))
    .flatMap((file) => JSON.parse(readFileSync(join(folder, file), 'utf8')) as NounRow[])
  return [...new Map(rows.map((row) => [JSON.stringify(row), row])).values()]
}
