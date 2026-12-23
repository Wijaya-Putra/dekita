// Server only: reads content/grammar/ with node:fs. A client component must never import this module.
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import type { Metadata } from 'next'
import { parse } from 'yaml'
import tatoeba from '@/data/grammar-sentences.json'
import { pageMetadata, pageTitle } from '@/lib/site'

export const GRAMMAR_DIR = path.join(process.cwd(), 'content', 'grammar')
export const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'] as const
export type Level = (typeof LEVELS)[number]

export interface GrammarSentence {
  ja: string
  en: string
  /** Where the sentence comes from: Tatoeba (with its id), OpenJLPT, or written for this site. */
  source: 'tatoeba' | 'openjlpt' | 'site'
  id?: number
  /** The reading in kana, and in romaji, for a beginner (issue #97). */
  kana?: string
  romaji?: string
}

export type WordType = 'verb' | 'i-adjective' | 'na-adjective' | 'noun' | 'other'

export interface GrammarPattern {
  slug: string
  pattern: string
  romaji: string
  level: Level
  meaning: string
  /** The OpenJLPT formation, such as "Verb-te + もいい": alternatives joined with " / ". */
  formation: string
  /** The alternatives of the formation for each word type. */
  connections: Partial<Record<WordType, string[]>>
  /** The Forms that the formation uses. */
  forms: string[]
  related: string[]
  /** A regular expression that finds the pattern in a Tatoeba sentence; empty for no search. */
  match: string
  examples: GrammarSentence[]
  /** The notes and common mistakes: the MDX body. */
  body: string
  /** Formation tokens with no known meaning; the library test reports them. */
  unknownTokens: string[]
}

/** The Form that each verb token of a formation needs. Verb-plain is any plain Form; the dictionary form stands for it. */
const VERB_TOKEN_FORMS: Record<string, string> = {
  'Verb-dict': 'dictionary',
  'Verb-plain': 'dictionary',
  'Verb-te': 'te-form',
  'Verb-ta': 'past',
  'Verb-nai': 'negative',
  'Verb-nai stem': 'negative',
  // The masu stem: 食べ(ます).
  'Verb-stem': 'polite',
  'Verb-ba': 'provisional',
  'Verb-volitional': 'volitional',
}
const TOKEN = /\b(Verb-[a-z]+(?: stem)?|i-Adj(?: stem|-ku)?|na-Adj|Noun|Sentence|Question)\b/g
const TYPE_OF: Array<[RegExp, WordType]> = [
  [/^Verb-/, 'verb'],
  [/^i-Adj/, 'i-adjective'],
  [/^na-Adj/, 'na-adjective'],
  [/^Noun/, 'noun'],
]

/**
 * The alternatives of a formation. A part with no token belongs to the next part with a token ("この / その + Noun"),
 * or to the last one when none follows ("Noun + に + 行く / 来る / 帰る").
 */
function alternativesOf(formation: string): string[] {
  const parts: string[] = []
  let pending: string[] = []
  for (const part of formation.split(' / ')) {
    if (!part.match(TOKEN)) pending.push(part)
    else {
      parts.push([...pending, part].join(' / '))
      pending = []
    }
  }
  if (pending.length) {
    if (parts.length) parts[parts.length - 1] += ` / ${pending.join(' / ')}`
    else parts.push(pending.join(' / '))
  }
  return parts
}

/**
 * OpenJLPT writes a shared ending once: "Verb-plain / i-Adj / Noun + でしょう". An alternative that ends in a token takes
 * the ending of the next alternative, without the の, な, だ or である that only a Noun or na-Adj needs:
 * "Verb-dict / Noun + の + 間" → "Verb-dict + 間".
 */
function withSharedEndings(alternatives: string[]): string[] {
  const out = [...alternatives]
  for (let i = out.length - 2; i >= 0; i--) {
    // A longer alternative takes the ending only after a plain Verb or an i-Adj ("まるで + Verb-plain"): "… + Noun" is the
    // Noun that the pattern modifies (〜に基づく + Noun), and "… + Verb-ba" is complete (〜さえ〜ば).
    const bare = new RegExp(`^${TOKEN.source}$`).test(out[i])
    if (!bare && !/ \+ (Verb-plain|i-Adj)$/.test(out[i])) continue
    const ending = out[i + 1].replace(new RegExp(`^${TOKEN.source}`), '').replace(/^ \+ (?:の|な|だ|である)(?= \+ )/, '')
    if (ending.startsWith(' + ')) out[i] += ending
  }
  return out
}

/** The connections, Forms and unknown tokens of a formation. */
export function readFormation(formation: string) {
  const connections: Partial<Record<WordType, string[]>> = {}
  const forms = new Set<string>()
  const unknownTokens = new Set<string>()
  for (const alternative of withSharedEndings(alternativesOf(formation))) {
    // The first token decides the word type: "あまり + Verb-nai" connects to a verb.
    const first = alternative.match(TOKEN)?.[0] ?? ''
    const type = TYPE_OF.find(([re]) => re.test(first))?.[1] ?? 'other'
    ;(connections[type] ??= []).push(alternative)
    for (const [token] of alternative.matchAll(TOKEN)) {
      if (!token.startsWith('Verb-')) continue
      if (VERB_TOKEN_FORMS[token]) forms.add(VERB_TOKEN_FORMS[token])
      else unknownTokens.add(token)
    }
  }
  return { connections, forms: [...forms], unknownTokens: [...unknownTokens] }
}

export type BlockKind = 'slot' | 'fixed' | 'particle'

/** One block of a structure: a slot that the learner fills, the fixed words of the pattern, or a Particle. */
export interface StructureBlock {
  kind: BlockKind
  text: string
  /** The Form that a Verb slot needs. */
  form?: string
}

/** The core Particles, the most important first. A structure part that is one of them is a particle block; the Particle library (#97, #98) gives each its page. */
export const CORE_PARTICLES = ['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'も', 'の', 'から', 'まで', 'より', 'や', 'か', 'ね', 'よ', 'など', 'だけ', 'しか', 'ばかり', 'ほど', 'くらい', 'さえ', 'こそ', 'でも']

/** The Particle of a particle block, without the brackets of an optional one: "(の)" → "の". */
export const bareParticle = (text: string) => text.replace(/^[(（](.*)[)）]$/, '$1')

const SLOT_LABELS: Record<string, string> = {
  'Verb-dict': 'Verb dictionary form',
  'Verb-plain': 'Verb plain form',
  'Verb-te': 'Verb te-form',
  'Verb-ta': 'Verb ta-form',
  'Verb-nai': 'Verb nai-form',
  'Verb-nai stem': 'Verb nai stem',
  'Verb-stem': 'Verb masu stem',
  'Verb-ba': 'Verb ba-form',
  'Verb-volitional': 'Verb volitional',
  'i-Adj': 'i-adjective',
  'i-Adj stem': 'i-adjective stem',
  'i-Adj-ku': 'i-adjective ku-form',
  'na-Adj': 'na-adjective',
}

/** The parts of an alternative, split at " + " outside brackets ("Noun (number + counter)" is one part) and around a gap ("ら ... Verb-ta"). */
function partsOf(alternative: string): string[] {
  const parts = ['']
  let depth = 0
  for (let i = 0; i < alternative.length; i++) {
    const c = alternative[i]
    if ('(（'.includes(c)) depth++
    if (')）'.includes(c)) depth--
    if (depth === 0 && alternative.startsWith(' + ', i)) {
      parts.push('')
      i += 2
    } else parts[parts.length - 1] += c
  }
  return parts.flatMap((part) => part.split(/ (\.\.\.|…) /))
}

/** The blocks of one formation alternative: "Verb-te + もいい" → a Verb te-form slot, then もいい. */
export function structureBlocks(alternative: string): StructureBlock[] {
  return partsOf(alternative).map((part): StructureBlock => {
    const token = part.match(TOKEN)?.[0]
    if (token) {
      const form = VERB_TOKEN_FORMS[token]
      return { kind: 'slot', text: part.replace(token, SLOT_LABELS[token] ?? token), ...(form && { form }) }
    }
    // A part with no Japanese is a gap or a placeholder: "Question word + … + か", "Noun + (particle) + …".
    if (!/[぀-ヿ一-鿿]/.test(part)) return { kind: 'slot', text: part === '...' ? '…' : part }
    // "に / で / と" is a choice of Particles, so it is one particle block.
    const isParticle = part.split(' / ').every((p) => CORE_PARTICLES.includes(bareParticle(p)))
    return { kind: isParticle ? 'particle' : 'fixed', text: part }
  })
}

/** One row of blocks for each alternative of a formation. */
export const structureRows = (formation: string) => withSharedEndings(alternativesOf(formation)).map(structureBlocks)

/** One Grammar Pattern file: YAML frontmatter, then the MDX body. */
export function parseGrammarFile(slug: string, text: string, tatoebaSentences: GrammarSentence[] = []): GrammarPattern {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text)
  const data = (match ? parse(match[1]) : {}) ?? {}
  const formation = String(data.formation ?? '')
  const read = readFormation(formation)
  return {
    slug,
    pattern: String(data.pattern ?? ''),
    romaji: String(data.romaji ?? ''),
    level: data.level,
    meaning: String(data.meaning ?? ''),
    formation,
    ...read,
    // A pattern that is itself a Form (the passive, 〜ます) names it; the formation tokens cannot.
    forms: data.forms ?? read.forms,
    related: data.related ?? [],
    match: String(data.match ?? ''),
    examples: [...(data.examples ?? []), ...tatoebaSentences],
    body: (match?.[2] ?? '').trim(),
  }
}

const TATOEBA = tatoeba as Record<string, Array<{ ja: string; en: string; id: number }>>

/** Every Grammar Pattern, N5 first, in file order within a level. */
export const GRAMMAR_PATTERNS: GrammarPattern[] = readdirSync(GRAMMAR_DIR)
  .filter((file) => file.endsWith('.mdx'))
  .map((file) => {
    const slug = file.replace(/\.mdx$/, '')
    const sentences = (TATOEBA[slug] ?? []).map((s) => ({ ...s, source: 'tatoeba' as const }))
    return parseGrammarFile(slug, readFileSync(path.join(GRAMMAR_DIR, file), 'utf8'), sentences)
  })
  .sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level))

export const grammarPattern = (slug: string) => GRAMMAR_PATTERNS.find((p) => p.slug === slug) ?? null
export const patternsOfLevel = (level: Level) => GRAMMAR_PATTERNS.filter((p) => p.level === level)
export const patternsUsingForm = (form: string) => GRAMMAR_PATTERNS.filter((p) => p.forms.includes(form))

/** The title and the meta description of a Grammar Pattern page. */
export function grammarMetadata(slug: string): Metadata {
  const pattern = grammarPattern(slug)
  if (!pattern) return { title: pageTitle('Grammar Pattern not found') }
  // 〜に（destination） has its note again in the romaji, "ni (destination)"; once is enough.
  const romaji = pattern.pattern.endsWith('）') ? pattern.romaji.replace(/ \([^()]*\)$/, '') : pattern.romaji
  const name = `${pattern.pattern} (${romaji})`
  return pageMetadata({
    title: `${name}: JLPT ${pattern.level} grammar`,
    description: `${name} means "${pattern.meaning}". Japanese Grammar Pattern for JLPT ${pattern.level}: its structure, notes and ${pattern.examples.length} Example Sentences.`,
    path: `/grammar/${slug}`,
  })
}

/** The Japanese parts of a pattern or formation that every use of it contains: "〜てもいい" → ["てもいい"]. */
function fixedParts(text: string): string[] {
  return text
    .split(/[/／・,、+＋()（）〜~…\s]/)
    .map((part) => part.replace(/[A-Za-z-]/g, ''))
    .filter((part) => /[぀-ヿ一-鿿]/.test(part))
}

/**
 * Where an Example Sentence uses its pattern, as [start, end], or null. The longest fixed part wins; a part
 * may match by a prefix of at least two characters, because its ending conjugates (なければならない → なければなりません).
 * shortcut: a kanji/kana spelling difference (欲しい for ほしい) finds nothing; add the spellings to the data if learners miss the mark.
 */
export function exampleTarget(pattern: Pick<GrammarPattern, 'pattern' | 'formation'>, ja: string): [number, number] | null {
  let best: string | null = null
  for (const part of new Set([...fixedParts(pattern.pattern), ...fixedParts(pattern.formation)])) {
    for (let n = part.length; n >= Math.min(2, part.length); n--) {
      if (!ja.includes(part.slice(0, n))) continue
      if (!best || n > best.length) best = part.slice(0, n)
      break
    }
  }
  if (!best) return null
  const start = ja.indexOf(best)
  return [start, start + best.length]
}

export const MIN_SENTENCES = 3
const SOURCES = ['tatoeba', 'openjlpt', 'site']

/** Everything wrong with a library of Grammar Patterns, one line for each problem. */
export function libraryProblems(patterns: GrammarPattern[], knownForms: string[]): string[] {
  const problems: string[] = []
  const slugs = new Set<string>()
  for (const p of patterns) {
    const say = (problem: string) => problems.push(`${p.slug}: ${problem}`)
    if (slugs.has(p.slug)) say('duplicate slug')
    slugs.add(p.slug)
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)) say('the slug is not romaji with hyphens')
    for (const field of ['pattern', 'romaji', 'meaning', 'formation', 'body'] as const) if (!p[field]) say(`no ${field}`)
    if (!LEVELS.includes(p.level)) say(`invalid JLPT Level "${p.level}"`)
    for (const token of p.unknownTokens) say(`unknown formation token "${token}"`)
    for (const form of p.forms) if (form !== 'dictionary' && !knownForms.includes(form)) say(`unknown Form "${form}"`)
    if (p.examples.length < MIN_SENTENCES) say(`${p.examples.length} Example Sentences, fewer than ${MIN_SENTENCES}`)
    for (const [i, s] of p.examples.entries()) {
      if (p.examples.findIndex((other) => other.ja === s.ja) < i) say(`a duplicate Example Sentence: "${s.ja}"`)
      if (!s.ja || !s.en) say(`an Example Sentence with no Japanese or no English: "${s.ja}"`)
      if (!SOURCES.includes(s.source) || (s.source === 'tatoeba' && !s.id)) say(`an Example Sentence with no source: "${s.ja}"`)
    }
    if (p.match) {
      try {
        new RegExp(p.match)
      } catch {
        say(`the match "${p.match}" is not a valid regular expression`)
      }
    }
  }
  for (const p of patterns) for (const slug of p.related) if (!slugs.has(slug)) problems.push(`${p.slug}: the related pattern "${slug}" does not exist`)
  return problems
}
