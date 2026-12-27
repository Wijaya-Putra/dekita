// The shared build of the JLPT Drill types that come from a Grammar Pattern in native Tatoeba sentences:
// 文法形式の判断 (grammar-form.mjs) and 文の組み立て (sentence-building.mjs). Writes data/jlpt/<level>/<type>.json.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { frontmatter, readDir, readTatoeba } from './build-grammar-sentences.mjs'
import { download } from './build-sentences.mjs'
import { makeTokenizer } from './reading.mjs'

const KANJI = /[\p{Script=Han}々]/u
export const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1']
/** A level with fewer questions is not offered. */
export const QUESTIONS_MIN = 20
const root = join(dirname(fileURLToPath(import.meta.url)), '..')

/** The text of each variant of a pattern: 〜くらい / 〜ぐらい（extent） → くらい, ぐらい. A pattern of 2 parts (〜ば〜ほど) has none. */
export const variantsOf = (pattern) =>
  String(pattern)
    .split(/\s*\/\s*/)
    .map((variant) => variant.replace(/（[^）]*）/g, '').replace(/^[〜～]/, '').trim())
    .filter((variant) => variant && !/[〜～A-Za-z(]/.test(variant))

/** All Grammar Patterns: { slug, level, pattern, meaning, related, formation, variants, re, exclude, known }; re is null for a pattern without a match. */
export const readPatterns = (files) =>
  Object.entries(files).map(([slug, text]) => {
    const data = frontmatter(text)
    const known = (data.examples ?? []).map((e) => e.ja)
    return { slug, level: data.level, pattern: String(data.pattern), meaning: String(data.meaning), related: data.related ?? [], formation: data.formation, variants: variantsOf(data.pattern), re: data.match ? new RegExp(data.match) : null, exclude: data.exclude ?? [], known }
  })

/**
 * Builds the questions of one type for each level and writes the levels with `min` or more (QUESTIONS_MIN). For each Grammar Pattern
 * of the level that usePattern takes, the sentences that match it go to build in Tatoeba order (the shortest first), until
 * the pattern gives perPattern(level) questions (3, as for the Example Sentences of build-grammar-sentences.mjs).
 * build({ pattern, sentence, level, tokens, patterns, easyKanji, seen }) returns a question or { reason }.
 * maxLength(level): the longest sentence of the level. onePerSentence: a sentence gives at most one question of a level.
 * finish(questions, level): the questions of a level as they are written. report(questions): more text for the log line of a level.
 */
export async function buildFromPatterns({ type, build, usePattern = () => true, maxLength = () => 40, perPattern = () => 3, min = QUESTIONS_MIN, onePerSentence = false, finish = (questions) => questions, report = () => '' }) {
  download(false)
  const patterns = readPatterns(readDir(join(root, 'content', 'grammar')))
  const { sentences, corpus } = await readTatoeba(Math.max(...LEVELS.map(maxLength)))
  const text = corpus.join('\n')
  const seen = (part) => text.includes(part)
  const words = JSON.parse(readFileSync(join(root, 'data', 'words.json'), 'utf8'))
  const tokenize = await makeTokenizer()
  const easyKanji = new Set()
  for (const level of LEVELS) {
    // shortcut: as in build-jlpt.mjs, the kanji of the Words of the level stand for the kanji of the level; use a kanji list by level when one is in the data.
    for (const w of Object.values(words)) if (w.level === level) for (const ch of w.dictionary) if (KANJI.test(ch)) easyKanji.add(ch)
    let questions = []
    const drops = {}
    const used = new Set()
    for (const pattern of patterns.filter((p) => p.level === level && p.re && usePattern(p))) {
      let made = 0
      for (const sentence of sentences) {
        if (made === perPattern(level)) break
        if ([...sentence.ja].length > maxLength(level) || used.has(sentence.id) || pattern.exclude.includes(sentence.id) || pattern.known.includes(sentence.ja) || !pattern.re.test(sentence.ja)) continue
        const q = build({ pattern, sentence, level, tokens: tokenize(sentence.ja), patterns, easyKanji, seen })
        if (q.reason) drops[q.reason] = (drops[q.reason] ?? 0) + 1
        else {
          questions.push(q)
          if (onePerSentence) used.add(sentence.id)
          made++
        }
      }
    }
    const file = join(root, 'data', 'jlpt', level.toLowerCase(), `${type}.json`)
    questions = finish(questions, level)
    if (questions.length < min) {
      // The file of an earlier build goes too, so the level is not offered.
      rmSync(file, { force: true })
      console.log(`${level}: only ${questions.length} questions, not written; dropped:`, drops)
      continue
    }
    mkdirSync(dirname(file), { recursive: true })
    // One question per line: a rebuild gives a readable diff.
    writeFileSync(file, `[\n${questions.map((q) => JSON.stringify(q)).join(',\n')}\n]\n`)
    console.log(`${level}: ${questions.length} questions${report(questions)}; dropped:`, drops)
  }
}
