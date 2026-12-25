// Ships the nouns, adverbs and pronouns of JMdict with their readings and all their meanings (issue #215), for pages that explain a sentence.
//   npm run build-nouns
// They are not Words: the Dictionary, the Quiz Pool and data/jmdict-*.json do not change.
// - Takes every entry that JMdict marks as common, and every other one that stands in a Tatoeba sentence of the Say It build.
// - Writes data/nouns/<part>.json, one of PARTS files by the first character of a spelling, so that a page loads only the parts of its text.
//   src/lib/nouns.ts reads them. The same input gives the same output.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readPairs } from './build-say-it.mjs'
import { download } from './build-sentences.mjs'
import { goodSpelling } from './build-words.mjs'
import { loadJmdict } from './check-words.mjs'
import { makeTokenizer } from './reading.mjs'
import { nounPart, PARTS } from '../src/lib/nounPart.ts'

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'nouns')
const KIND = /^(?:n|n-suf|n-pref|adv|adv-to|pn)$/
const LEFT_OUT = ['arch', 'obs', 'rare', 'hist', 'vulg', 'X']
/** The rest of a long entry is a list of special uses. */
const MAX_SENSES = 6
const MAX_GLOSSES = 4

/** The rows of an entry's nouns: [its spellings, its readings, one text for each meaning], or null. A word that is usually in kana has its readings among its spellings. */
export function nounRow(entry) {
  const senses = entry.sense.filter((s) => s.partOfSpeech.some((p) => KIND.test(p)) && !s.misc.some((m) => LEFT_OUT.includes(m)))
  const kanji = entry.kanji.filter(goodSpelling).map((k) => k.text)
  const kana = entry.kana.filter(goodSpelling).map((k) => k.text)
  if (!senses.length || !kana.length) return null
  const inKana = !kanji.length || senses.some((s) => s.misc.includes('uk'))
  const meanings = senses.slice(0, MAX_SENSES).map((s) => s.gloss.slice(0, MAX_GLOSSES).map((g) => g.text).join('; '))
  return [[...kanji, ...(inKana ? kana : [])], kana, meanings]
}

/** part → its rows. A common entry comes before a rare one, so that the first match of a spelling is the likely one. isSeen(text): the text stands in a real sentence. */
export function nounParts(entries, isSeen) {
  const isCommon = (entry) => [...entry.kanji, ...entry.kana].some((s) => s.common)
  const parts = Array.from({ length: PARTS }, () => [])
  for (const entry of [...entries.filter(isCommon), ...entries.filter((e) => !isCommon(e))]) {
    const row = nounRow(entry)
    if (!row || !(isCommon(entry) || row[0].some(isSeen))) continue
    for (const part of new Set(row[0].map(nounPart))) parts[part].push(row)
  }
  return parts
}

/** Every noun and every run of up to 3 nouns in the sentences: 日本 and 料理 give 日本料理 too. */
export function nounsIn(sentences, tokenize) {
  const seen = new Set()
  const isNoun = (t) => ['名詞', '副詞'].includes(t.pos) && t.pos_detail_1 !== '数'
  for (const ja of sentences) {
    const tokens = tokenize(ja)
    tokens.forEach((_, i) => {
      for (let j = i, text = ''; j < Math.min(tokens.length, i + 3) && isNoun(tokens[j]); j++) seen.add((text += tokens[j].surface_form))
    })
  }
  return seen
}

async function main() {
  download(false)
  const [pairs, tokenize] = await Promise.all([readPairs(), makeTokenizer()])
  const seen = nounsIn(pairs.map((p) => p.ja), tokenize)
  const parts = nounParts(loadJmdict().words, (text) => seen.has(text))
  rmSync(outDir, { recursive: true, force: true })
  mkdirSync(outDir, { recursive: true })
  parts.forEach((rows, part) => writeFileSync(join(outDir, `${part}.json`), `[\n${rows.map((row) => JSON.stringify(row)).join(',\n')}\n]\n`))
  console.log(`${new Set(parts.flat()).size} nouns and adverbs in ${PARTS} parts.`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
