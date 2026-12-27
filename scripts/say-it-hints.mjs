// Chooses the 4 Grammar Patterns of the hint of each Say It question (issue #216).
//   npm run say-it-hints                  (npm run build-say-it runs it last)
//   npm run say-it-hints -- --sample 60   (prints the hints of random questions to read, and writes nothing)
// A wrong pattern must not be correct for the sentence too. No script can prove that from the Japanese, so a pattern is offered only when
//   - pattern-senses.mjs says that nothing in the English can mean what it says,
//   - it shares no sense with the Target Pattern, or with another pattern in the sentence or in another translation of the same English,
//   - neither pattern names the other as related, and they are not Interchangeable Patterns.
// Writes data/say-it/hints/<level>.json. The same questions give the same output.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readDir } from './build-grammar-sentences.mjs'
import { hash } from './build-jlpt.mjs'
import { interchangeableSlugs } from './interchangeable.mjs'
import { LEVELS, readPatterns } from './jlpt-patterns.mjs'
import { NEVER_WRONG, sensesInEnglish, sensesOf } from './pattern-senses.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = join(root, 'data', 'say-it')

/** The Interchangeable Patterns (issue #218), as pairs of slugs. */
export const INTERCHANGEABLE = interchangeableSlugs()

/** The sentence without readings and marks. は(わ) and へ(え) are in the same notation. */
export const plainText = (ja) => ja.replace(/\([^)]*\)|[【】]/g, '')

/** What a pattern joins: a verb in the te-form, a noun... The words before the 〜 do not say it, so the formation does. */
const joinsOf = (formation) => String(formation ?? '').match(/^[^\s+/(（、,]+/)?.[0] ?? ''

/** patterns: those of readPatterns, with their formation. Returns wrongChoices(question) → the patterns that a hint can offer, the best first. */
export function makeHints(patterns, interchangeable = INTERCHANGEABLE) {
  const senses = new Map(patterns.map((p) => [p.slug, sensesOf(p.slug)]))
  const bySlug = new Map(patterns.map((p) => [p.slug, p]))
  const same = new Set(interchangeable.flatMap(([a, b]) => [`${a} ${b}`, `${b} ${a}`]))
  const offered = patterns.filter((p) => p.re && !NEVER_WRONG.has(p.slug))
  return function wrongChoices({ pattern: slug, tatoeba, id, en, ja, others }) {
    const target = bySlug.get(slug)
    const texts = [ja, ...others].map(plainText)
    const said = new Set([slug, ...patterns.filter((p) => p.re && texts.some((text) => p.re.test(text))).map((p) => p.slug)])
    const taken = new Set([...sensesInEnglish(en), ...[...said].flatMap((s) => senses.get(s))])
    const level = LEVELS.indexOf(target.level)
    const rank = (p) => Math.abs(LEVELS.indexOf(p.level) - level) * 2 + (joinsOf(p.formation) === joinsOf(target.formation) ? 0 : 1)
    const left = offered
      // Not a harder pattern: the learner has not met it.
      .filter((p) => !said.has(p.slug) && LEVELS.indexOf(p.level) <= level && !senses.get(p.slug).some((s) => taken.has(s)))
      .filter((p) => !target.related.includes(p.slug) && !p.related.includes(slug) && !same.has(`${slug} ${p.slug}`))
      .map((p) => ({ p, order: rank(p) * 2 ** 32 + hash(`${tatoeba ?? id}-${slug}#${p.slug}`) }))
      .sort((a, b) => a.order - b.order)
      .map(({ p }) => p)
    // Two patterns with one sense rule each other out.
    const out = []
    for (const p of left) if (!out.some((o) => senses.get(o.slug).some((s) => senses.get(p.slug).includes(s)))) out.push(p)
    return out
  }
}

/** The slugs of the 4 patterns in the order of the screen, or null when fewer than 3 wrong ones are left. */
export function hintOf(question, wrongChoices) {
  const slugs = wrongChoices(question).slice(0, 3).map((p) => p.slug)
  if (slugs.length < 3) return null
  slugs.splice(hash(`${question.tatoeba ?? question.id}-${question.pattern}#place`) % 4, 0, question.pattern)
  return slugs
}

// ---- Script ----

const read = (level) => JSON.parse(readFileSync(join(dataDir, `${level.toLowerCase()}.json`), 'utf8')).questions

/** The content of data/say-it/hints/<level>.json: the names of its patterns, and for each Target Pattern the 4 patterns of each sentence. One Target Pattern per line: a rebuild gives a readable diff. */
export function hintsFile(questions, patterns, wrongChoices) {
  const hints = {}
  for (const q of questions) {
    const slugs = hintOf(q, wrongChoices)
    if (slugs) (hints[q.pattern] ??= {})[q.tatoeba ?? q.id] = slugs
  }
  const used = new Set(Object.values(hints).flatMap((of) => Object.values(of).flat()))
  const line = (key, value) => `${JSON.stringify(key)}:${JSON.stringify(value)}`
  const names = patterns.filter((p) => used.has(p.slug)).map((p) => line(p.slug, { pattern: p.pattern, meaning: p.meaning }))
  return `{"patterns":{\n${names.join(',\n')}\n},"hints":{\n${Object.entries(hints).map(([slug, of]) => line(slug, of)).join(',\n')}\n}}\n`
}

/** Writes data/say-it/hints/ for the questions of data/say-it/. */
export function writeHints(patterns, wrongChoices = makeHints(patterns)) {
  mkdirSync(join(dataDir, 'hints'), { recursive: true })
  for (const level of LEVELS) {
    const questions = read(level)
    writeFileSync(join(dataDir, 'hints', `${level.toLowerCase()}.json`), hintsFile(questions, patterns, wrongChoices))
    const without = questions.filter((q) => !hintOf(q, wrongChoices)).length
    console.log(`${level}: ${questions.length - without} hints; ${without} questions have fewer than 3 wrong patterns and get no hint.`)
  }
}

function main() {
  const patterns = readPatterns(readDir(join(root, 'content', 'grammar')))
  const wrongChoices = makeHints(patterns)
  const args = process.argv.slice(2)
  if (args.includes('--sample')) {
    const names = Object.fromEntries(patterns.map((p) => [p.slug, p.pattern]))
    const all = LEVELS.flatMap(read).map((q) => ({ q, order: Math.random() })).sort((a, b) => a.order - b.order)
    for (const { q } of all.slice(0, Number(args[args.indexOf('--sample') + 1]) || 60)) {
      const wrong = (hintOf(q, wrongChoices) ?? []).filter((slug) => slug !== q.pattern).map((slug) => names[slug])
      console.log(`${names[q.pattern]} | ${q.en} | ${plainText(q.ja)} | ${wrong.join(' ・ ')}`)
    }
    return
  }
  writeHints(patterns, wrongChoices)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main()
