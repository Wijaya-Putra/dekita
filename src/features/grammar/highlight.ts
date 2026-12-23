// Server only: reads content/grammar-highlights.yaml with node:fs. A client component must never import this module.
//
// Finds the highlight of an Example Sentence on a Grammar Pattern page (issue #201).
// The rule: the highlight is the fixed words of the pattern (についての, not only について) as they stand in this sentence, in
// their own spelling (欲しい) and conjugated to the end of the word (なければなりません), in one part for each piece of the
// pattern (ば … ほど) and for each use. What the learner fills in stays outside, and so do the の, な or だ that joins it to the
// pattern, and です, か or よ after the pattern. A pattern that changes the
// word itself (the potential) has the changed word as its highlight.
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { parse } from 'yaml'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import { calculateConjugation, kanjiForm, type Rules, type WordsMap } from '@/engine'
import { AFTER, CHANGES, CONJUGATED, NAMES, NEGATIVES, SPELLINGS, VERB_ENDINGS } from './highlightWords'

/** The start and the end of a marked part, in characters of the sentence. */
export type Range = [number, number]

const rules = rulesData as unknown as Rules

/** The Forms of a word that stay one word: ている is a new pattern, and です after an adjective is not part of it. */
const PLAIN = ['dictionary', 'negative', 'polite', 'polite negative', 'past', 'past negative', 'polite past', 'polite past negative', 'te-form', 'te-form negative', 'conditional', 'conditional negative', 'provisional', 'provisional negative', 'tari'] // prettier-ignore
const VERB_ONLY = ['volitional', 'polite volitional', 'imperative', 'zu', 'nagara'] // prettier-ignore
const NEGATIVE = PLAIN.filter((form) => form.includes('negative')).concat('zu')
/** Forms that conjugate again: もらえる → もらえません. */
const AGAIN: Array<[string, string]> = [['desire', 'i-adjective'], ['potential', 'ichidan'], ['passive', 'ichidan'], ['causative', 'ichidan']] // prettier-ignore

/** The engine writes 行[い]く: both the kanji and the kana spelling. */
const bothSpellings = (form: string) => [form.replace(/\[.*?\]/g, ''), form.replace(/.\[(.*?)\]/g, '$1')]

const conjugate = (word: string, group: string, names: string[]) => names.flatMap((name) => calculateConjugation(word, group, name, rules)?.forms ?? []).flatMap(bothSpellings)

function wordForms(word: string, group: string): string[] {
  const out = conjugate(word, group, [...PLAIN, ...VERB_ONLY])
  // ようだ and そうだ conjugate like a な-adjective: ような, ように.
  if (group === 'copula' && word !== 'だ') out.push(word.replace(/だ$/, 'に'), word.replace(/だ$/, 'な'))
  for (const [form, againGroup] of AGAIN) out.push(...conjugate(word, group, [form]).flatMap((base) => conjugate(base, againGroup, PLAIN)))
  // The masu stem ends a clause (に伴い、), and く joins an adjective to a verb.
  for (const polite of conjugate(word, group, ['polite'])) if (/..ます$|[^いしき]ます$/.test(polite)) out.push(polite.slice(0, -2))
  if (group === 'i-adjective') out.push(word.replace(/い$/, 'く'))
  if (word === 'ない') out.push('ません', 'ませんでした', 'ありません', 'ありませんでした')
  // 食べてる for 食べている.
  if (word === 'いる') out.push(...out.map((form) => form.slice(1)).filter((form) => /^(?:る|た|て|ない|なか|ま|れば)/.test(form)))
  return out.map((form) => form.replace(/(?<=い|た)です$/, ''))
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const longestFirst = (texts: string[]) => [...new Set(texts)].sort((a, b) => b.length - a.length)
const anyOf = (texts: string[]) => `(?:${longestFirst(texts).map(escape).join('|')})`

/** Every way to spell a text. */
function spelled(text: string): string[] {
  for (const group of SPELLINGS) {
    const found = group.find((word) => text.includes(word))
    if (!found) continue
    const at = text.indexOf(found)
    const before = spelled(text.slice(0, at))
    const after = spelled(text.slice(at + found.length))
    return before.flatMap((b) => group.flatMap((word) => after.map((a) => b + word + a)))
  }
  return [text]
}

/** です is one word: "暇ではないです" has no で for the pattern. */
const NOT_IN_DESU = '(?<!で(?=す|した|しょ))'

type Ending = [ending: string, word: string, group: string]
const ENDINGS: Ending[] = [...Object.entries(CONJUGATED).flatMap(([group, words]) => words.map((word): Ending => [word, word, group])), ...VERB_ENDINGS]

const longestEnding = (table: Ending[], text: string) => table.filter(([ending]) => text.endsWith(ending)).sort((a, b) => b[0].length - a[0].length)[0]

/** Every way to write one piece of a pattern name: each spelling, and each Form of its last word. */
function writings(piece: string): string[] {
  // The negative of a な-adjective or a Noun too: あまり静かじゃない.
  if (piece === 'ない') return wordForms('ない', 'i-adjective').flatMap((form) => ['では' + form, 'じゃ' + form, form])
  // The だ of まだ and ただ is not the word だ.
  if (piece === 'まだ' || piece === 'ただ') return [piece]
  const negative = longestEnding(NEGATIVES, piece)
  const last = negative ?? longestEnding(ENDINGS, piece)
  if (!last) return spelled(piece)
  const [ending, word, group] = last
  const forms = negative ? conjugate(word, group, NEGATIVE) : wordForms(word, group)
  return spelled(piece.slice(0, -ending.length)).flatMap((stem) => [ending, ...forms].flatMap(spelled).map((form) => stem + form))
}

/** One piece of a pattern name as the source of a RegExp. */
function pieceSource(piece: string): string {
  const optional = /[(（]([ぁ-ん]+)[)）]/.exec(piece)
  if (optional) {
    const source = `(?:${optional[1]})?`
    const rest = pieceSource(piece.replace(optional[0], ''))
    return piece.startsWith(optional[0]) ? source + rest : rest + source
  }
  const texts = writings(piece)
  if (!/^(?:て|た(?!い|が|び|め))/.test(piece)) return anyOf(texts) + NOT_IN_DESU
  // て and た are で and だ after ん and い (飲んでから), and まして and ました in polite speech.
  const voiced = anyOf(texts.map((text) => (text[0] === 'て' ? 'で' : 'だ') + text.slice(1)))
  return `(?:(?:まし)?${anyOf(texts)}|${piece.length === 1 ? '(?<=[んい])' : ''}${voiced})${NOT_IN_DESU}`
}

/** The ways to say a pattern, each as the pieces that the learner fills in between: "〜ば〜ほど" → [["ば", "ほど"]]. */
function piecesOf(name: string): string[][] {
  return (NAMES[name] ?? name)
    .replace(/（[^）]*[a-z][^）]*）/g, '')
    .split('/')
    .map((way) => way.split(/[〜\s]/).filter(Boolean))
}

function find(pieces: string[], ja: string): Range[] {
  const sources = pieces.map((piece) => new RegExp(piece, 'g'))
  const ranges: Range[] = []
  let from = 0
  for (;;) {
    const parts: Range[] = []
    for (const re of sources) {
      re.lastIndex = parts.at(-1)?.[1] ?? from
      const match = re.exec(ja)
      if (!match) return ranges
      parts.push([match.index, match.index + match[0].length])
    }
    // The nearest piece before the next one: を目的として, not the を of an earlier part of the sentence.
    for (let i = parts.length - 2; i >= 0; i--) {
      for (const match of ja.matchAll(sources[i])) {
        const end = match.index + match[0].length
        if (match.index >= parts[i][1] && end <= parts[i + 1][0]) parts[i] = [match.index, end]
      }
    }
    ranges.push(...parts)
    from = parts.at(-1)![1]
  }
}

const cache = new Map<string, string[][][]>()
/** The searches for a pattern name, the strictest first: in one piece, with words after its Particle (妹が一人います), without it. */
function searches(name: string): string[][][] {
  let out = cache.get(name)
  if (!out) {
    const ways = piecesOf(name)
    const split = ways.flatMap((pieces) => (/^[がをに].+/.test(pieces[0]) ? [[pieces[0][0], pieces[0].slice(1), ...pieces.slice(1)]] : []))
    const sources = (pieces: string[]) => pieces.map(pieceSource).with(-1, pieceSource(pieces.at(-1)!) + (AFTER[name] ?? ''))
    out = [ways, split, split.map((pieces) => pieces.slice(1))].map((all) => all.map(sources))
    cache.set(name, out)
  }
  return out
}

/** The verbs of the site in the Form that a pattern is, for the verbs that a sentence can have. */
function changedWords(form: string, ja: string): string[] {
  return Object.values(wordsData as unknown as WordsMap)
    .filter((w) => !w.group.includes('adjective'))
    .flatMap((w) => [kanjiForm(w.dictionary), w.reading].map((word) => [word, w.group]))
    .filter(([word]) => ja.includes(word.slice(0, -1).slice(0, 2)))
    .flatMap(([word, group]) => conjugate(word, group, [form]))
    .flatMap((word) => (form === 'potential' ? conjugate(word, 'ichidan', PLAIN) : [word]))
    .filter((word) => ja.includes(word))
}

/** The longest of the ranges that overlap; two parts with nothing between them are one. */
function joined(ranges: Range[]): Range[] {
  const out: Range[] = []
  for (const [start, end] of ranges) {
    const last = out.at(-1)
    if (last && start < last[1]) continue
    if (last && start === last[1]) last[1] = end
    else out.push([start, end])
  }
  return out
}

function automatic(name: string, ja: string): Range[] {
  if (CHANGES[name]) {
    const words = changedWords(CHANGES[name], ja)
    return words.length ? find([anyOf(words)], ja) : []
  }
  for (const ways of searches(name)) {
    const found = ways.flatMap((pieces) => find(pieces, ja)).sort((a, b) => a[0] - b[0] || b[1] - a[1])
    if (found.length) return joined(found)
  }
  return []
}

/** The marked sentences of content/grammar-highlights.yaml: slug → sentences with 【 】 around each part. */
export const HAND_SET: Record<string, string[]> = parse(readFileSync(path.join(process.cwd(), 'content', 'grammar-highlights.yaml'), 'utf8'))

/** "水が飲み【たい】です。" → the sentence and its marked parts. */
export function readMarked(marked: string): { ja: string; ranges: Range[] } {
  const ranges: Range[] = []
  let ja = ''
  for (const [i, text] of marked.split(/[【】]/).entries()) {
    if (i % 2) ranges.push([ja.length, ja.length + text.length])
    ja += text
  }
  return { ja, ranges }
}

/** The parts of an Example Sentence to mark: set by hand, or else found by the rule at the top of this file. */
export function highlightOf(pattern: { slug: string; pattern: string }, ja: string): Range[] {
  const byHand = HAND_SET[pattern.slug]?.map(readMarked).find((s) => s.ja === ja)
  return byHand?.ranges ?? automatic(pattern.pattern, ja)
}
