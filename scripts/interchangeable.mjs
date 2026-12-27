// The Interchangeable Patterns of Say It (issue #218): another pattern that says the same in the sentence of a question is correct too.
//   npm run interchangeable                 (writes data/say-it/interchangeable/<level>.json; npm run build-say-it runs it last)
//   npm run interchangeable -- --list       (prints every pair with some of its sentences, before and after the change, and writes nothing)
//   npm run interchangeable -- --trial      (gives the AI planted false pairs between good ones, and stores what it said for the report)
//   npm run interchangeable -- --check      (AI check of each pair without a result; needs the `claude` command, signed in)
// The list and its rules are in interchangeable-patterns.mjs. Each result is stored in scripts/interchangeable-checks.json by a hash of the pair with its
// texts and limits. Only a pair that passed ships. A pair that failed is dropped: do not change it to make it pass.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { frontmatter, readDir } from './build-grammar-sentences.mjs'
import { GROUPS } from './interchangeable-patterns.mjs'
import { LEVELS } from './jlpt-patterns.mjs'
import { askJudge, checkAll, hashOf } from './say-it-check.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const storePath = join(root, 'scripts', 'interchangeable-checks.json')
const trialPath = join(root, 'scripts', 'interchangeable-trial.json')
const reportPath = join(root, 'scripts', 'interchangeable-report.md')
const dataDir = join(root, 'data', 'say-it')
const MODEL = process.env.SAY_IT_MODEL ?? 'opus'
/** The sentences that the AI sees of a pair, for each of its two patterns. */
const SENTENCES = 10
/** Pairs in one call. */
const SIZE = 12

// ---- The pairs ----

/** The Forms that a text can start with. A field that is not here stays as the Word has it: 飲まなければ → 飲まなかったら. */
const FORMS = {
  ba: { kind: 'provisional' },
  tara: { kind: 'conditional' },
  te: { kind: 'te-form' },
  'te negative': { kind: 'te-form', negative: true },
  zu: { kind: 'zu', negative: false },
  masu: { kind: 'ます stem', negative: false },
  nai: { kind: 'ない stem' },
  you: { kind: 'volitional', negative: false },
  ta: { kind: '', past: true },
  verb: { kind: '', past: false, negative: false },
  word: { kind: '', past: false, negative: false, aux: '' },
}
for (const aux of ['can', 'plain']) for (const polite of [false, true]) for (const past of [false, true]) for (const negative of [false, true]) FORMS[[aux, polite && 'polite', past && 'past', negative && 'negative'].filter(Boolean).join(' ')] = { kind: '', polite, past, negative, ...(aux === 'can' ? { aux: 'potential' } : {}) }

const wayOf = ([pattern, name, texts]) => ({
  pattern,
  name,
  texts: texts.match(/(?:\{[^}]*\})?[^\s]*/g).filter(Boolean).map((text) => {
    const [, form, tail] = /^(?:\{(.*)\})?(.*)$/.exec(text)
    if (form && !FORMS[form]) throw new Error(`No form ${form} in ${name}`)
    return text === '-' ? null : { form, tail }
  }),
})

/** Every pair of the list: { ways: [a, b], group, hash, key }. */
export function pairsOf(groups) {
  return groups.flatMap((group) => {
    const ways = group.ways.map(wayOf)
    if (new Set(ways.map((way) => way.texts.length)).size > 1) throw new Error(`The texts of ${ways.map((way) => `${way.name} (${way.texts.length})`)} do not fit together`)
    return ways.flatMap((a, i) =>
      ways.slice(i + 1).flatMap((b) => {
        if (!a.pattern && !b.pattern) return []
        if (group.only && ![a, b].some((way) => group.only.includes(way.pattern))) return []
        if (group.one && ![a, b].some((way) => group.one.includes(way.name))) return []
        const limits = ['only', 'style', 'when', 'not', 'after', 'next'].map((name) => String(group[name] ?? ''))
        const question = { tatoeba: `${a.name} = ${b.name}`, pattern: a.pattern ?? b.pattern, ja: JSON.stringify([a, b, limits]) }
        return [{ ways: [a, b], group, question, hash: hashOf(question) }]
      }),
    )
  })
}

// ---- One sentence with another pattern ----

const WA = '\u{e000}'
const HE = '\u{e001}'
const hide = (ja) => ja.replace(/は\(わ\)/g, WA).replace(/へ\(え\)/g, HE)
const show = (text) => text.replaceAll(WA, 'は').replaceAll(HE, 'へ')
const restore = (text) => text.replaceAll(WA, 'は(わ)').replaceAll(HE, 'へ(え)')
export const plainText = (ja) => ja.replace(/\([^)]*\)|[【】]/g, '')

/** A text of the list as a RegExp source, in kanji or in kana. */
const patternOf = (engine, tail) => engine.rubyParts(hide(tail)).map(({ text, ruby }) => (ruby ? `(?:${text}|${ruby})` : show(text))).join('')

const fits = (spec, form) => Object.entries({ polite: false, past: false, ...spec }).every(([name, value]) => form[name] === value)

/** The sentence as units { text, ruby, at }, and the marked parts as [start, end]. */
function read(engine, ja) {
  const units = []
  const marks = []
  let at = 0
  for (const [i, piece] of hide(ja).split(/[【】]/).entries()) {
    const start = at
    for (const { text, ruby } of engine.rubyParts(piece))
      for (const one of ruby ? [text] : text) {
        units.push({ text: one, ruby, at })
        at += one.length
      }
    if (i % 2) marks.push([start, at])
  }
  return { units, marks, text: show(units.map((u) => u.text).join('')) }
}

/**
 * makeSwap(engine, grammar) → swap(ja, group, pattern): every way of the group that can stand for the pattern in the marked sentence:
 * [{ from, to, ja }], with the ways as indexes of group.ways.
 */
export function makeSwap(engine, grammar) {
  const parsed = new Map()
  const known = new Map()
  const waysOf = (group) => parsed.get(group) ?? parsed.set(group, group.ways.map(wayOf)).get(group)
  const wordsIn = (sentence, ja) => {
    if (known.has(ja)) return known.get(ja)
    const { units, text } = sentence
    const kanaAt = (start, end) => {
      const part = units.filter((u) => u.at < end && u.at + u.text.length > start)
      // An example of a Grammar Pattern page has no readings.
      if (part.some((u) => !u.ruby && /\p{Script=Han}/u.test(u.text))) return null
      return part[0]?.at === start && part.at(-1).at + part.at(-1).text.length === end ? engine.toHiragana(show(part.map((u) => u.ruby ?? u.text).join(''))) : null
    }
    return known.set(ja, engine.findWords(text, grammar.words, grammar.rules, kanaAt)).get(ja)
  }

  return function swap(ja, group, pattern, style) {
    const ways = waysOf(group)
    if ((group.only && !group.only.includes(pattern)) || (group.style && group.style !== style) || !ways.some((way) => way.pattern === pattern)) return []
    const sentence = read(engine, ja)
    const { units, marks, text } = sentence
    if ((group.when && !group.when.test(text)) || (group.not && group.not.test(text))) return []
    const marked = (start, end) => marks.find(([from, to]) => start < to && end > from)
    const isEdge = (at) => at === text.length || units.some((u) => u.at === at)

    const matches = ways.flatMap((way, from) =>
      way.pattern !== pattern
        ? []
        : way.texts.flatMap((source, row) => {
            if (!source) return []
            if (source.form && !source.tail) return wordsIn(sentence, ja).flatMap((word) => word.forms.filter((form) => fits(FORMS[source.form], form)).slice(0, 1).map((form) => ({ from, row, word, form, start: word.start, tail: word.end, end: word.end })))
            return [...text.matchAll(new RegExp(patternOf(engine, source.tail), 'g'))].flatMap((match) => {
              const [tail, end] = [match.index, match.index + match[0].length]
              if (!source.form) return [{ from, row, start: tail, tail, end }]
              const word = wordsIn(sentence, ja).find((w) => w.end === tail)
              const form = word?.forms.find((f) => fits(FORMS[source.form], f))
              return form ? [{ from, row, word, form, start: word.start, tail, end }] : []
            })
          }),
    )
    const usable = matches.filter(({ start, tail, end }) => marked(start, end) && isEdge(start) && isEdge(end) && (!group.after || group.after.test(text.slice(0, tail))) && (!group.next || group.next.test(text.slice(end))))
    const longest = Math.max(...usable.map(({ tail, end }) => end - tail))
    const out = new Map()
    for (const { from, row, word, form, start, tail, end } of usable.filter((m) => m.end - m.tail === longest)) {
      for (const [to, way] of ways.entries()) {
        const target = way.texts[row]
        if (to === from || !target || (group.one && ![way.name, ways[from].name].some((name) => group.one.includes(name)))) continue
        const slice = (a, b) => units.filter((u) => u.at >= a && u.at < b).map((u) => (u.ruby ? `${u.text}(${u.ruby})` : u.text)).join('')
        let head = slice(start, tail)
        if (target.form && target.form !== ways[from].texts[row].form) {
          const wanted = { aux: form.aux, negative: form.negative, ...FORMS[target.form] }
          const other = engine.wordForms(word.key, grammar.words, grammar.rules).find((f) => fits(wanted, f))
          if (!other) continue
          head = /\p{Script=Han}/u.test(text.slice(word.start, word.end)) ? engine.wordWithParenReading(other.kanji, other.kana) : other.kana
        }
        const [markStart, markEnd] = marked(start, end)
        const [a, b] = [Math.min(start, markStart), Math.max(end, markEnd)]
        const changed = restore(`${slice(0, a)}【${slice(a, start)}${head}${hide(target.tail)}${slice(end, b)}】${slice(b, Infinity)}`)
        if (plainText(changed) !== plainText(ja) && !out.has(`${to} ${changed}`)) out.set(`${to} ${changed}`, { from, to, ja: changed })
      }
    }
    return [...out.values()]
  }
}

// ---- The AI check ----

export const readStore = () => (existsSync(storePath) ? JSON.parse(readFileSync(storePath, 'utf8')) : {})
const writeStore = (store) =>
  writeFileSync(storePath, `{\n${Object.entries(store).sort(([, a], [, b]) => (a.key < b.key ? -1 : 1)).map(([hash, result]) => `${JSON.stringify(hash)}:${JSON.stringify(result)}`).join(',\n')}\n}\n`)

export const passed = (pair, store) => !!store[pair.hash] && !store[pair.hash].faults

const SYSTEM = 'You are a strict native Japanese editor who also knows English and JLPT grammar. You check a list of interchangeable grammar patterns for a Japanese learning site. Answer only in the JSON shape you are given.'
const RULES = `A learner sees an English sentence and types the Japanese. The site knows one real Japanese sentence. A learner who uses another pattern with the same meaning must be told "correct", and one who uses a pattern with another meaning must not.

Each numbered item below is a pair of patterns, X = Y, with real sentences that have one of them. In each line a script put the other pattern in its place:
English | the real sentence | the changed sentence

Report these faults of a pair:
- japanese: a changed sentence is ungrammatical, or no native speaker would say it.
- english: a changed sentence no longer says what the real sentence and the English say: it has another meaning, or it loses or adds something that a learner must not mix up (a request and an order, permission and ability, a cause and a purpose, a certain and an uncertain statement).
Look at every line: one line with such a fault is enough. Then think of other everyday sentences of the same shape; if the pair depends on the sentence, report it too.
These are NOT faults: a difference in formality, politeness, age or region alone, while the sentence is still natural; a slightly less common choice; something that was already odd in the real sentence; a real sentence in which the pattern is not there, because the search for it was wrong: ignore that line.

Give one string for each item, in order, and skip none: "<number> ok", or "<number> <fault>[, <fault>]: <the changed words, and the reason in one short English sentence>".`

const promptOf = (batch) => `${RULES}\n\n${batch.map(({ question, lines }, i) => `${i + 1}. ${question.tatoeba}\n${lines.map((l) => `   ${l.en} | ${plainText(l.before)} | ${plainText(l.after)}`).join('\n')}`).join('\n')}`
const ask = (prompt) => askJudge(prompt, { system: SYSTEM })

const order = (line) => createHash('sha256').update(line.before).digest('hex')

/** The sentences of each pair: those of the questions, and the examples of the Grammar Pattern page where there are few. */
export function withLines(pairs, questions, examples, swap) {
  const linesFrom = (list, pair, way) =>
    list.filter((q) => q.pattern === way.pattern).flatMap((q) => {
      const { group } = pair
      const hit = swap(q.ja, group, q.pattern, q.style).find(({ from, to }) => group.ways[from][1] === way.name && pair.ways.some((w) => w !== way && w.name === group.ways[to][1]))
      return hit ? [{ en: q.en, before: q.ja, after: hit.ja }] : []
    })
  return pairs.map((pair) => ({
    ...pair,
    lines: pair.ways.flatMap((way) => {
      const real = linesFrom(questions, pair, way).sort((a, b) => (order(a) < order(b) ? -1 : 1)).slice(0, SENTENCES)
      return real.length > 2 ? real : [...real, ...linesFrom(examples, pair, way)]
    }),
  }))
}

// ---- The script ----

const readLevel = (level) => JSON.parse(readFileSync(join(dataDir, `${level.toLowerCase()}.json`), 'utf8')).questions

export async function loadEngine() {
  const { runnerImport } = await import('vite')
  const load = async (name) => (await runnerImport(join(root, 'src', 'engine', `${name}.ts`), { configFile: false, logLevel: 'error' })).module
  return { ...(await load('index')), ...(await load('wordForms')) }
}

export const readGrammar = () => ({ words: JSON.parse(readFileSync(join(root, 'data', 'words.json'), 'utf8')), rules: JSON.parse(readFileSync(join(root, 'data', 'rules.json'), 'utf8')) })

/** The examples of the Grammar Pattern pages, marked where the text search finds the pattern. */
function readExamples(engine) {
  return Object.entries(readDir(join(root, 'content', 'grammar'))).flatMap(([pattern, text]) => {
    const { examples = [], match } = frontmatter(text)
    return examples.flatMap(({ ja, en }) => {
      const hit = match && new RegExp(match).exec(ja)
      return hit ? [{ pattern, en, style: engine.styleOf(ja.replace(/[。！？]$/, '')), ja: `${ja.slice(0, hit.index)}【${hit[0]}】${ja.slice(hit.index + hit[0].length)}` }] : []
    })
  })
}

/**
 * The content of data/say-it/interchangeable/<level>.json. ways: [slug or null, name]. questions: for each Target Pattern and sentence, the way of the real
 * sentence and the other ways: [from, [to, sentence], ...]. One Target Pattern per line: a rebuild gives a readable diff.
 */
export function levelFile(questions, pairs, swap) {
  const ways = []
  const idOf = (pattern, name) => {
    const at = ways.findIndex((way) => way[0] === pattern && way[1] === name)
    return at < 0 ? ways.push([pattern, name]) - 1 : at
  }
  const groups = [...new Set(pairs.map((pair) => pair.group))]
  const out = {}
  for (const q of questions) {
    const seen = new Set([q.ja, ...q.others].map(plainText))
    const found = groups.flatMap((group) =>
      swap(q.ja, group, q.pattern, q.style).flatMap(({ from, to, ja }) => {
        const [a, b] = [group.ways[from], group.ways[to]]
        if (seen.has(plainText(ja)) || !pairs.some((pair) => pair.group === group && [a, b].every((way) => pair.ways.some((w) => w.pattern === way[0] && w.name === way[1])))) return []
        seen.add(plainText(ja))
        return [{ a, b, ja }]
      }),
    )
    if (found.length) (out[q.pattern] ??= {})[q.tatoeba ?? q.id] = [idOf(found[0].a[0], found[0].a[1]), ...found.map(({ b, ja }) => [idOf(b[0], b[1]), ja])]
  }
  const line = ([slug, of]) => `${JSON.stringify(slug)}:${JSON.stringify(of)}`
  return `{"ways":${JSON.stringify(ways)},"questions":{\n${Object.entries(out).map(line).join(',\n')}\n}}\n`
}

/** What the AI said of the planted pairs. */
function trialLines(cell) {
  if (!existsSync(trialPath)) return []
  const rows = JSON.parse(readFileSync(trialPath, 'utf8'))
  const count = (good, ok) => rows.filter((r) => r.good === good && !r.faults === ok).length
  const refused = rows.filter((r) => r.good && r.faults)
  return [
    '## The trial', '',
    `Before the check, the same AI judged ${rows.length} planted pairs (interchangeable-planted.mjs). It refused ${count(false, false)} of the ${count(false, false) + count(false, true)} false ones and passed ${count(true, true)} of the ${count(true, true) + count(true, false)} good ones.`, '',
    ...refused.map((r) => `- Refused, but planted as good: ${cell(r.pair)}. ${cell(r.why)}`), '',
  ]
}

function writeReport(pairs, store) {
  const cell = (text) => String(text).replace(/\|/g, '/').replace(/\n/g, ' ')
  const checked = pairs.filter((pair) => store[pair.hash])
  const row = (pair) => `| ${cell(pair.question.tatoeba)} | ${pair.ways.map((way) => way.pattern ?? 'no Grammar Pattern').join(', ')} | ${store[pair.hash].sentences} |`
  const failed = checked.filter((pair) => !passed(pair, store))
  const open = pairs.filter((pair) => !store[pair.hash])
  writeFileSync(
    reportPath,
    [
      '# Say It: the AI check of the Interchangeable Patterns', '', 'Written by scripts/interchangeable.mjs. Do not edit by hand. The rules of the list are in [interchangeable-patterns.mjs](interchangeable-patterns.mjs).', '',
      `Pairs: ${pairs.length}. Passed: ${checked.length - failed.length}. Failed and dropped: ${failed.length}. Without a result, so not on the site: ${open.length}. No native speaker checked the verdicts.`, '',
      ...trialLines(cell),
      '## Passed', '', '| Pair | Grammar Patterns | Sentences that the AI saw |', '|---|---|---|', ...checked.filter((pair) => passed(pair, store)).map(row), '',
      '## Failed', '', '| Pair | Fault | Reason |', '|---|---|---|', ...failed.map((pair) => `| ${cell(pair.question.tatoeba)} | ${store[pair.hash].faults.join(', ')} | ${cell(store[pair.hash].why)} |`), '',
      ...(open.length ? ['## Without a result', '', 'No question and no example has a sentence for them, or the check did not run yet.', '', ...open.map((pair) => `- ${pair.question.tatoeba}`), ''] : []),
    ].join('\n'),
  )
}

/** The pairs that ship. */
export const passedPairs = () => {
  const store = readStore()
  return pairsOf(GROUPS).filter((pair) => passed(pair, store))
}

/** The slugs of every two Grammar Patterns of the list, for the hint, which must not offer one for the other. With those that failed: they can still be right in some sentence. */
export const interchangeableSlugs = () => pairsOf(GROUPS).map(({ ways }) => ways.map((way) => way.pattern)).filter(([a, b]) => a && b && a !== b)

export const loadSwap = async () => makeSwap(await loadEngine(), readGrammar())

/** Writes data/say-it/interchangeable/ for the questions of data/say-it/. */
export function writeWays(swap) {
  mkdirSync(join(dataDir, 'interchangeable'), { recursive: true })
  const pairs = passedPairs()
  for (const level of LEVELS) writeFileSync(join(dataDir, 'interchangeable', `${level.toLowerCase()}.json`), levelFile(readLevel(level), pairs, swap))
}

async function main(args) {
  const engine = await loadEngine()
  const swap = makeSwap(engine, readGrammar())
  const questions = LEVELS.flatMap(readLevel)
  const examples = readExamples(engine)
  const pairs = pairsOf(GROUPS)
  const store = readStore()
  if (args.includes('--list')) {
    for (const { question, lines } of withLines(pairs, questions, examples, swap)) console.log(`\n${question.tatoeba} (${lines.length})\n${lines.map((l) => `  ${plainText(l.before)} → ${plainText(l.after)}`).join('\n')}`)
    return
  }
  if (args.includes('--trial')) {
    const { PLANTED } = await import('./interchangeable-planted.mjs')
    const items = withLines(pairsOf(PLANTED), questions, examples, swap)
    const results = {}
    const run = await checkAll(items, results, { ask, by: MODEL, size: SIZE, prompt: promptOf, save: () => {} })
    const good = (pair) => !!pair.group.good
    const wrong = items.filter((pair) => results[pair.hash] && passed(pair, results) !== good(pair))
    console.log(`${MODEL}: ${items.length - wrong.length - run.left} of ${items.length} planted pairs judged right (${items.filter((p) => !good(p)).length} false ones).`, run)
    for (const pair of items) console.log(`${wrong.includes(pair) ? 'WRONG ' : ''}${good(pair) ? 'good' : 'false'} ${pair.question.tatoeba} (${pair.lines.length}): ${results[pair.hash]?.faults ?? 'ok'} ${results[pair.hash]?.why ?? ''}`)
    if (!run.left) writeFileSync(trialPath, JSON.stringify(items.map((pair) => ({ pair: pair.question.tatoeba, good: good(pair), ...results[pair.hash] })), null, 1) + '\n')
    return
  }
  if (args.includes('--check')) {
    const items = withLines(pairs, questions, examples, swap).filter((item) => item.lines.length)
    const save = (checked, all) => {
      for (const item of items) if (store[item.hash]) store[item.hash].sentences ??= item.lines.length
      writeStore(store)
      console.log(`${checked} of ${all} checked`)
    }
    const run = await checkAll(items, store, { ask, by: MODEL, size: SIZE, prompt: promptOf, save })
    console.log(`Checked ${run.checked}; ${run.left} left.${run.stopped ? ` Stopped: ${run.stopped}` : ''}`)
    if (run.left) process.exitCode = 1
  }
  writeReport(pairs, store)
  writeWays(swap)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.argv.slice(2))
