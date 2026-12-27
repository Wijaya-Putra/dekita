// The English phrases of the Grammar Patterns (issue #224): "should have" → 〜ばよかった. "How do I say…?" finds patterns with them, and grammar that the Machine Translation lost.
//   npm run english-phrases                 (writes data/how-do-i-say/phrases.json and the report)
//   npm run english-phrases -- --measure    (counts in the cached Tatoeba pairs how often a `sure` phrase has no word for it in the Japanese, and stores it)
//   npm run english-phrases -- --trial      (gives the AI planted false links between good ones, and stores what it said for the report)
//   npm run english-phrases -- --check      (AI check of each link and each `sure` without a result; needs the `claude` command, signed in)
// The list and its rules are in english-phrase-list.mjs. Each result is stored in scripts/english-phrase-checks.json by a hash of what the AI saw. Only what passed ships.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readDir } from './build-grammar-sentences.mjs'
import { ALLOWED, NO_PHRASE, PHRASES } from './english-phrase-list.mjs'
import { passedPairs } from './interchangeable.mjs'
import { readPatterns } from './jlpt-patterns.mjs'
import { askJudge, checkAll, hashOf } from './say-it-check.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const inScripts = (name) => join(root, 'scripts', name)
const storePath = inScripts('english-phrase-checks.json')
const measurePath = inScripts('english-phrase-measure.json')
const trialPath = inScripts('english-phrase-trial.json')
const reportPath = inScripts('english-phrase-report.md')
const outPath = join(root, 'data', 'how-do-i-say', 'phrases.json')
const pairsPath = join(root, 'scripts', '.cache', 'tatoeba', 'say-it-pairs.json')
const MODEL = process.env.SAY_IT_MODEL ?? 'opus'
/** Rule 4 of the list. */
const MAX_LACKING = 0.1

const readJson = (path, none) => (existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : none)
/** One entry per line: a readable diff. */
const writeLines = (path, object) => writeFileSync(path, `{\n${Object.entries(object).map(([key, value]) => `${JSON.stringify(key)}:${JSON.stringify(value)}`).join(',\n')}\n}\n`)

export const patternMap = () => new Map(readPatterns(readDir(join(root, 'content', 'grammar'))).map((p) => [p.slug, p]))

// ---- The list with what counts as said ----

const plain = (text) => text.replace(/\([^)]*\)/g, '')
const literal = (text) => plain(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** The rows of the list. `sure` gets the text searches of the patterns, and the texts of every pattern that says the same (issue #218), so that 〜ないといけない is no lost 〜なければならない. */
export function rowsOf(list, patterns, pairs) {
  return list.map(([en, slugs, example, sure, strict]) => {
    const row = { en, patterns: slugs.trim().split(/\s+/), example, ...(strict ? { tense: true } : {}) }
    if (!sure) return row
    const searches = strict ? [] : row.patterns.map((slug) => patterns.get(slug)?.match).filter(Boolean)
    const same = strict
      ? []
      : pairs.flatMap(({ ways }) => ways.flatMap((way, i) => (row.patterns.includes(way.pattern) ? ways[1 - i].texts : [])).filter(Boolean)).map(({ tail }) => plain(tail)).filter((tail) => tail.length > 2 && !new RegExp(sure).test(tail))
    return { ...row, sure: [sure, ...searches.map((search) => `(?:${search})`), ...new Set(same.map(literal))].join('|') }
  })
}

// ---- What the AI judges ----

const mark = (en, marks) => [...marks].reverse().reduce((text, [start, end]) => `${text.slice(0, start)}[${text.slice(start, end)}]${text.slice(end)}`, en)

/** Every link and every `sure` as an item for checkAll. lines: English sentences with the phrase in [ ]. */
export function itemsOf(rows, linesOf) {
  return rows.flatMap((row) => {
    const lines = linesOf(row)
    const links = row.patterns.map((slug) => ({ kind: 'link', row, slug, lines, question: { pattern: slug, tatoeba: `“${row.example}”`, en: row.en } }))
    return row.sure ? [...links, { kind: 'sure', row, lines, question: { pattern: 'sure', tatoeba: `“${row.example}”`, en: row.en, ja: row.sure } }] : links
  })
}

const SYSTEM = 'You are a strict teacher of Japanese who is a native speaker and also knows English and JLPT grammar. You check a list for a Japanese learning site. Answer only in the JSON shape you are given.'
const ANSWER = 'Give one string for each item, in order, and skip none: "<number> ok", or "<number> <fault>[, <fault>]: <the reason in one short English sentence>".'
const LINK_RULES = `A learner types an English sentence, and the site shows Japanese grammar patterns that can say it. Each numbered item below is one link:
number. English sentences with the marked words | grammar pattern (JLPT level): its meaning
The [ ] mark the words that led to the pattern.

Report this fault:
- pattern: the pattern, in the given meaning, does not say what the marked words say in the first sentence, so that a learner who uses it says something else, or something that no native speaker would say in such a sentence. Report it too when it fits none of the other sentences.
These are NOT faults: the pattern must be negative, past or a question here (〜たことがない for "have never"); it is formal, literary, old or casual; it needs another word order or another part of speech; it fits only some of the other sentences; another pattern is more usual.

${ANSWER}`
const SURE_RULES = `A learner types an English sentence, and a translation program writes the Japanese. The program sometimes loses grammar: it writes もっと勉強した for "I should have studied more". The site warns the learner when the Japanese has none of the texts that can say the marked words. A wrong warning is worse than none. Each numbered item below is one such test:
number. texts that can say the marked words, as a regular expression
   real English sentences with the marked words in [ ]

Report these faults:
- english: in one of the sentences, or in other everyday sentences of the same shape, the marked words have another meaning, so that a right translation has nothing for them.
- japanese: a common, direct way to say the marked words is not in the texts. Name it.
These are NOT faults: a very free translation that has none of the texts; texts that are so wide that a mistake is not found.

${ANSWER}`

const linkPrompt = (patterns) => (batch) => `${LINK_RULES}\n\n${batch.map(({ slug, lines }, i) => `${i + 1}. ${lines.slice(0, 4).join(' / ')} | ${patterns.get(slug).pattern} (${patterns.get(slug).level}): ${patterns.get(slug).meaning}`).join('\n')}`
const surePrompt = (batch) => `${SURE_RULES}\n\n${batch.map(({ row, lines }, i) => `${i + 1}. ${row.sure}\n${lines.map((line) => `   ${line}`).join('\n')}`).join('\n')}`
const ask = (prompt) => askJudge(prompt, { system: SYSTEM })

/** Asks the AI about the links and the `sure` tests that have no result yet. */
async function check(items, store, patterns, save) {
  const link = await checkAll(items.filter((item) => item.kind === 'link'), store, { ask, by: MODEL, size: 45, prompt: linkPrompt(patterns), save })
  if (link.stopped) return link
  const sure = await checkAll(items.filter((item) => item.kind === 'sure'), store, { ask, by: MODEL, size: 12, prompt: surePrompt, save })
  return { checked: link.checked + sure.checked, left: link.left + sure.left, stopped: sure.stopped }
}

// ---- What ships ----

const keyOf = (row) => row.example
const isOk = (question, store) => !!store[hashOf(question)] && !store[hashOf(question)].faults
/** A `sure` ships when the AI passed it, or when it refused it and the owner allowed it (rule 5). */
const isAllowed = (row, question, store) => isOk(question, store) || (!!store[hashOf(question)] && !!ALLOWED[keyOf(row)])
/** Rule 4: enough real pairs, and nearly all of them say it. A phrase of #224's own test cases with few pairs needs the AI check alone. */
const isMeasured = (row, measure) => (measure[keyOf(row)]?.lacking ?? 1) <= MAX_LACKING * (measure[keyOf(row)]?.pairs ?? 0)

/** The phrases with only the links that passed, and `sure` only where the numbers and the AI allow it. */
export function shipped(rows, store, measure) {
  const items = itemsOf(rows, () => [])
  return rows.flatMap((row) => {
    const own = items.filter((item) => item.row === row)
    const slugs = own.filter(({ kind, question }) => kind === 'link' && isOk(question, store)).map(({ slug }) => slug)
    const sure = own.find(({ kind }) => kind === 'sure')
    if (!slugs.length) return []
    return [{ en: row.en, patterns: slugs, ...(sure && isAllowed(row, sure.question, store) && isMeasured(row, measure) ? { sure: row.sure } : {}), ...(row.tense ? { tense: true } : {}) }]
  })
}

function writeReport(rows, store, measure, patterns) {
  const cell = (text) => String(text).replace(/\|/g, '/').replace(/\n/g, ' ')
  const items = itemsOf(rows, () => [])
  const of = (kind) => items.filter((item) => item.kind === kind)
  const failed = (kind) => of(kind).filter(({ question }) => store[hashOf(question)]?.faults)
  const open = items.filter(({ question }) => !store[hashOf(question)])
  const out = shipped(rows, store, measure)
  const linked = new Set(out.flatMap((row) => row.patterns))
  const levels = ['N5', 'N4', 'N3', 'N2', 'N1']
  const trial = readJson(trialPath, [])
  const trialCount = (good, passes) => trial.filter((r) => r.good === good && !r.faults === passes).length
  const measured = rows.filter((row) => row.sure)
  writeFileSync(
    reportPath,
    [
      '# How do I say…?: the English phrases of the Grammar Patterns', '', 'Written by scripts/english-phrases.mjs. Do not edit by hand. The rules of the list are in [english-phrase-list.mjs](english-phrase-list.mjs).', '',
      `Phrases on the site: ${out.length}. Links from a phrase to a Grammar Pattern: ${of('link').length}, failed and dropped: ${failed('link').length}. Tests for lost grammar: ${of('sure').length}, on the site: ${out.filter((row) => row.sure).length}, failed the AI check: ${failed('sure').length}. Without a result, so not on the site: ${open.length}. No native speaker checked the verdicts.`, '',
      '| Level | Grammar Patterns | With a phrase | Without, by rule 2 | Without, because the links failed |', '|---|---|---|---|---|',
      ...levels.map((level) => {
        const slugs = [...patterns.values()].filter((p) => p.level === level).map((p) => p.slug)
        const none = slugs.filter((slug) => NO_PHRASE[slug])
        return `| ${level} | ${slugs.length} | ${slugs.filter((slug) => linked.has(slug)).length} | ${none.length} | ${slugs.filter((slug) => !linked.has(slug) && !NO_PHRASE[slug]).length} |`
      }), '',
      ...(trial.length ? ['## The trial', '', `Before the check, the same AI judged ${trial.length} planted links and tests (english-phrase-planted.mjs). It refused ${trialCount(false, false)} of the ${trialCount(false, false) + trialCount(false, true)} false ones and passed ${trialCount(true, true)} of the ${trialCount(true, true) + trialCount(true, false)} good ones.`, '', ...trial.filter((r) => r.good === !!r.faults).map((r) => `- ${r.good ? 'Refused, but planted as good' : 'Passed, but planted as false'}: ${cell(r.item)}${r.why ? `. ${cell(r.why)}` : ''}`), ''] : []),
      '## Tests for lost grammar', '', `Of the Tatoeba pairs with the phrase, the share whose Japanese has none of the texts. More than ${MAX_LACKING * 100}%, and the phrase gives no warning.`, '', '| Example | Pairs | Without the texts | AI check | On the site |', '|---|---|---|---|---|',
      ...measured.map((row) => {
        const { pairs = 0, lacking = 0 } = measure[keyOf(row)] ?? {}
        const verdict = store[hashOf(items.find((item) => item.kind === 'sure' && item.row === row).question)]
        return `| ${cell(row.example)} | ${pairs} | ${lacking} (${pairs ? ((100 * lacking) / pairs).toFixed(1) : '-'}%) | ${verdict ? (verdict.faults ? `${verdict.faults.join(', ')}: ${cell(verdict.why)}${ALLOWED[keyOf(row)] ? ` **${cell(ALLOWED[keyOf(row)])}**` : ''}` : 'passed') : 'no result'} | ${out.some((o) => o.en === row.en && o.sure) ? 'yes' : 'no'} |`
      }), '',
      '## Links that failed', '', '| Example | Grammar Pattern | Reason |', '|---|---|---|', ...failed('link').map(({ row, slug, question }) => `| ${cell(row.example)} | ${slug} | ${cell(store[hashOf(question)].why)} |`), '',
    ].join('\n'),
  )
}

function writePhrases(out) {
  mkdirSync(dirname(outPath), { recursive: true })
  writeFileSync(outPath, `[\n${out.map((row) => JSON.stringify(row)).join(',\n')}\n]\n`)
}

// ---- The script ----

export async function loadFinder() {
  const { runnerImport } = await import('vite')
  return (await runnerImport(join(root, 'src', 'features', 'how-do-i-say', 'phraseFinder.ts'), { configFile: false, logLevel: 'error' })).module
}

const order = (text) => createHash('sha256').update(text).digest('hex')

/** For each row, the Tatoeba pairs with its phrase, and those whose Japanese has nothing for it. */
function pairsByRow(rows, makeFinder) {
  if (!existsSync(pairsPath)) throw new Error('No cached Tatoeba pairs: run npm run build-say-it first')
  const find = makeFinder(rows)
  const found = new Map(rows.map((row) => [row, []]))
  for (const { en, ja } of JSON.parse(readFileSync(pairsPath, 'utf8')).pairs) for (const { phrase, marks } of find(en)) found.get(phrase).push({ en, ja, line: mark(en, marks) })
  return found
}

async function main(args) {
  const patterns = patternMap()
  const rows = rowsOf(PHRASES, patterns, passedPairs())
  const store = readJson(storePath, {})
  const measure = readJson(measurePath, {})
  const { makeFinder } = await loadFinder()
  if (args.some((arg) => ['--measure', '--check', '--trial'].includes(arg))) {
    const found = pairsByRow(rows, makeFinder)
    const linesFrom = (count, from = found) => (row) => {
      const [own] = makeFinder([row])(row.example)
      const real = from.get(row).map(({ line }) => line)
      return [mark(row.example, own.marks), ...[...new Set(real)].sort((a, b) => (order(a) < order(b) ? -1 : 1)).slice(0, count)]
    }
    if (args.includes('--measure')) {
      for (const key of Object.keys(measure)) delete measure[key]
      for (const row of rows.filter((r) => r.sure)) {
        const all = found.get(row)
        measure[keyOf(row)] = { pairs: all.length, lacking: all.filter(({ ja }) => !new RegExp(row.sure).test(ja)).length }
      }
      writeLines(measurePath, measure)
    }
    if (args.includes('--trial')) {
      const { PLANTED } = await import('./english-phrase-planted.mjs')
      const planted = rowsOf(PLANTED.map(({ row }) => row), patterns, passedPairs())
      // Each planted row has its own sentences, as if it stood in the list alone.
      const foundAlone = new Map(planted.map((row) => [row, pairsByRow([row], makeFinder).get(row)]))
      const lines = linesFrom(8, foundAlone)
      const items = itemsOf(planted, lines).filter(({ kind, row }) => kind === PLANTED[planted.indexOf(row)].kind)
      const results = {}
      const run = await check(items, results, patterns, () => {})
      const verdicts = items.map(({ kind, row, slug, question }) => ({ item: `${kind} “${row.example}” → ${slug ?? PHRASES.find(([en]) => en === row.en)?.[1].split(' ')[0] ?? 'test'}`, good: PLANTED[planted.indexOf(row)].good, ...results[hashOf(question)] }))
      for (const v of verdicts) console.log(v.good === !v.faults ? '     ' : 'WRONG', v.good ? 'good ' : 'false', v.item, v.faults ?? 'ok', v.why ?? '')
      console.log(run)
      if (!run.left) writeFileSync(trialPath, JSON.stringify(verdicts, null, 1) + '\n')
      return
    }
    if (args.includes('--check')) {
      const run = await check(itemsOf(rows, linesFrom(10)), store, patterns, (checked, all) => {
        writeLines(storePath, Object.fromEntries(Object.entries(store).sort(([, a], [, b]) => (a.key < b.key ? -1 : 1))))
        console.log(`${checked} of ${all} checked`)
      })
      console.log(`Checked ${run.checked}; ${run.left} left.${run.stopped ? ` Stopped: ${run.stopped}` : ''}`)
      if (run.left) process.exitCode = 1
    }
  }
  writePhrases(shipped(rows, store, measure))
  writeReport(rows, store, measure, patterns)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.argv.slice(2))
