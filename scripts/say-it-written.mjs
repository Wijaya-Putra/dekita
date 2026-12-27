// The AI-written sentences of Say It, for the Grammar Patterns with too few real ones (issue #227, ADR 0006).
//   npm run say-it-written -- --need N3      (prints each pattern of these JLPT Levels that needs sentences, with those that it has and those that failed)
//   npm run say-it-written -- <batch.json>   (adds a batch to scripts/say-it-written.json, or says why a sentence breaks a rule)
// A batch holds only what a writer must give: { "<slug of the pattern>": [["<Japanese>", "<English>"], ...], ... }.
// The script and the build add the rest: the readings, the marked Target Pattern, the style, the ID, the main words and the hint.
// Then: npm run build-say-it, npm run say-it-check, and again until the check has nothing left and no pattern is short.
// build-say-it.mjs takes an AI-written sentence only for a place up to 10 that no real sentence fills.
// A sentence that fails the AI check is out for good: write a new one, and never change it until it passes.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { unknownWords } from './ai-check.mjs'
import { readDir } from './build-grammar-sentences.mjs'
import { dropReason, FEW, loadSite, makeBuilder, MAX_LENGTH, MIN_LENGTH, tokensOf } from './build-say-it.mjs'
import { loadJmdict } from './check-words.mjs'
import { LEVELS, readPatterns } from './jlpt-patterns.mjs'
import { makeTokenizer } from './reading.mjs'
import { dropper, readStore } from './say-it-check.mjs'
import { makeHints, plainText } from './say-it-hints.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const writtenPath = join(root, 'scripts', 'say-it-written.json')
/** Two sentences of one pattern that share more than this are one exercise twice. */
const TOO_NEAR = 0.6

/** [{ pattern, ja, en }], as the writer gave them. */
export const readWritten = () => (existsSync(writtenPath) ? JSON.parse(readFileSync(writtenPath, 'utf8')) : [])

export const writtenId = (ja) => `ai-${createHash('sha256').update(ja).digest('hex').slice(0, 8)}`

/** An AI-written sentence as build-say-it.mjs takes a sentence. */
export const asSentence = ({ ja, en }) => ({ source: 'ai', id: writtenId(ja), ja, en, others: [] })

/** How much of their pairs of neighbouring characters two sentences share: 0 to 1. The pattern itself is in both, so it does not count. */
function nearness(a, b, re) {
  const pairs = (text) => {
    const chars = [...text.replace(re, '｜').replace(/[、。！？]/g, '')]
    return new Set(chars.slice(1).map((char, i) => chars[i] + char))
  }
  const [x, y] = [pairs(a), pairs(b)]
  return (2 * [...x].filter((pair) => y.has(pair)).length) / (x.size + y.size)
}

/** Why a sentence breaks a rule that a script can check, or null. */
function whyNot(pattern, { ja, en }, { tokenize, inJmdict }) {
  const length = [...ja].length
  if (length < MIN_LENGTH || length > MAX_LENGTH) return `has fewer than ${MIN_LENGTH} or more than ${MAX_LENGTH} characters`
  if (!/[。？！]$/.test(ja)) return 'has no 。, ？ or ！ at its end'
  if (!/[.?!]["”]?$/.test(en)) return 'has no full stop, ? or ! at the end of its English'
  if (/[^\x20-\x7e’“”–—éï]/.test(en)) return 'has Japanese in its English'
  const tokens = tokensOf(ja, tokenize)
  const reason = dropReason(ja, tokens)
  // A number with a sure reading is fine; quotes and a second sentence are only for real sentences.
  if (reason && !(/number/.test(reason) && !dropReason(ja, tokens, true))) return reason
  if (!pattern.re.test(ja)) return 'does not have the pattern: its text search finds nothing'
  const names = tokens.filter((t) => t.isName).map((t) => t.surface)
  if (names.length) return `has the name of a person: ${names.join(', ')}`
  const unknown = unknownWords({ instruction: '', stem: [{ text: ja }], choices: [] }, { tokenize, inJmdict })
  return unknown.length ? `has a word that kuromoji or JMdict does not know: ${unknown.join(', ')}` : null
}

/**
 * Adds a batch to the written sentences. shipped: the questions of the site; failed(question): the AI check refused it before.
 * Returns { written: all sentences, added: the new questions, without main words, refused: [{ pattern, ja, why }] }.
 */
export function addBatch(batch, written, { patterns, build, wrongChoices, shipped, failed, ...deps }) {
  const bySlug = new Map(patterns.map((p) => [p.slug, p]))
  const all = [...written]
  const added = []
  const refused = []
  const english = new Set([...shipped, ...written].map((q) => q.en))
  const texts = new Set([...shipped, ...written].map((q) => plainText(q.ja)))
  for (const [slug, sentences] of Object.entries(batch)) {
    const pattern = bySlug.get(slug)
    if (!pattern) throw new Error(`There is no Grammar Pattern ${slug}`)
    for (const [ja, en] of sentences) {
      const check = () => {
        if (texts.has(ja)) return 'is there already'
        const why = whyNot(pattern, { ja, en }, deps)
        if (why) return why
        if (english.has(en)) return 'has the English of another question'
        const near = [...shipped, ...all].filter((q) => q.pattern === slug).map((q) => plainText(q.ja)).find((other) => nearness(ja, other, pattern.re) > TOO_NEAR)
        if (near) return `is nearly the same as ${near}`
        const question = build(pattern, asSentence({ ja, en }), true)
        if (!question) return 'has the pattern only inside another word, or is not suited for every learner'
        if (failed(question)) return 'failed the AI check before'
        if (wrongChoices(question).length < 3) return 'has fewer than 3 wrong patterns for a hint: its English can mean too many'
        added.push(question)
        return null
      }
      const why = check()
      if (why) refused.push({ pattern: slug, ja, why })
      else {
        all.push({ pattern: slug, ja, en })
        texts.add(ja)
        english.add(en)
      }
    }
  }
  return { written: all, added, refused }
}

// ---- Script ----

const readShipped = () => LEVELS.flatMap((level) => JSON.parse(readFileSync(join(root, 'data', 'say-it', `${level.toLowerCase()}.json`), 'utf8')).questions)

/** What a writer needs to know: each pattern with fewer than 10 questions. */
function printNeed(levels, patterns) {
  const shipped = readShipped()
  const written = readWritten()
  const store = Object.values(readStore())
  let need = 0
  for (const p of patterns.filter((q) => levels.includes(q.level))) {
    const own = shipped.filter((q) => q.pattern === p.slug)
    if (own.length >= FEW) continue
    need += FEW - own.length
    console.log(`\n${p.slug} (${p.level}) ${p.pattern}: ${p.meaning}. Needs ${FEW - own.length}.\n  formation: ${p.formation}\n  search: ${p.re.source}`)
    for (const q of own) console.log(`  has: ${plainText(q.ja)} | ${q.en}`)
    for (const s of written.filter((w) => w.pattern === p.slug)) {
      const failed = store.find((r) => r.faults && r.key === `${p.slug} ${writtenId(s.ja)}`)
      if (failed) console.log(`  failed: ${s.ja} | ${s.en} (${failed.faults.join(', ')}: ${failed.why})`)
    }
  }
  console.log(`\nSentences needed: ${need}.`)
}

async function main(args) {
  const patterns = readPatterns(readDir(join(root, 'content', 'grammar')))
  if (args[0] === '--need') return printNeed(args.length > 1 ? args.slice(1) : LEVELS, patterns)
  if (!args[0]) throw new Error('Give a batch file, or --need and JLPT Levels')
  const batch = JSON.parse(readFileSync(resolve(args[0]), 'utf8'))
  const [site, tokenize] = await Promise.all([loadSite(), makeTokenizer()])
  const words = new Set(loadJmdict().words.flatMap((w) => [...w.kanji, ...w.kana].map((form) => form.text)))
  const { written, added, refused } = addBatch(batch, readWritten(), {
    patterns, tokenize, build: makeBuilder({ ...site, tokenize }), inJmdict: (word) => words.has(word), wrongChoices: makeHints(patterns), shipped: readShipped(), failed: dropper(readStore()),
  })
  written.sort((a, b) => (a.pattern < b.pattern ? -1 : a.pattern > b.pattern ? 1 : 0))
  // One sentence per line: a readable diff.
  writeFileSync(writtenPath, `[\n${written.map((s) => JSON.stringify(s)).join(',\n')}\n]\n`)
  for (const q of added) console.log(`${q.pattern} [${q.style}] ${q.ja}`)
  for (const { pattern, ja, why } of refused) console.log(`REFUSED ${pattern}: ${ja} ${why}`)
  console.log(`Added ${added.length}, refused ${refused.length}. Next: npm run build-say-it, then npm run say-it-check.`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.argv.slice(2))
