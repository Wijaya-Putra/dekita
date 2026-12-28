// The AI check of the list of meanings of "How do I say…?" (issue #223, ADR 0006). It needs the `claude` command, signed in, and uses its quota.
//   npm run meanings-check -- --trial    (checks scripts/meaning-planted.json, false meanings put in on purpose between good ones)
//   npm run meanings-check -- --check    (checks every meaning without a result for its current content)
//   npm run meanings-check -- --list     (prints what the AI sees)
//   npm run meanings-check               (only writes scripts/meanings-report.md)
// One item is one meaning of one line of src/features/how-do-i-say/*Meanings.ts, with one or two sentences of scripts/meaning-examples.json
// that the code of the site changed to it. Each result is stored in scripts/meaning-checks.json by a hash of the item, so a changed meaning,
// or a change of the code that builds another sentence, needs a new check. Take out a meaning that failed. Do not mend it by hand.
// A new line of the list needs a sentence in meaning-examples.json for each of its meanings.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { askJudge, cell, endRun, hashOf, isPassed as passed, judgeAll, readStore, writeStore } from './ai-judge.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const at = (name) => join(root, 'scripts', name)
const readJson = (name, none) => (existsSync(at(name)) ? JSON.parse(readFileSync(at(name), 'utf8')) : none)
const SIZE = 60
/** Sentences for each meaning: more say little more, and make the check slower. */
const SENTENCES = 2

export const readChecks = () => readStore(at('meaning-checks.json'))
export const readExamples = () => readJson('meaning-examples.json', [])

// ---- What is checked ----

const PLACE = ['before', 'after', 'notBefore', 'notAfter', 'not', 'notJapanese']
const text = (regex) => regex?.source ?? ''
/** The labels of a meaning, as the learner and the AI see them. */
const labelOf = ({ ja, en, also = [], mistake }) => `${ja} (${en})${also.length ? `, also written ${also.join(', ')}` : ''}${mistake ? " [translator's mistake]" : ''}`

/** `place` is a part of the hash: a meaning in another place of the English needs another check. */
const itemOf = (choice, meaning, as, sentences, place) => ({
  choice,
  meaning,
  sentences,
  hash: hashOf([meaning.ja, choice.word, as, labelOf(meaning), sentences, place]),
  key: `${choice.word} ${meaning.ja}`,
})

/**
 * One item for each meaning of the list. site: { CHOICES, ambiguousWords, read(ja, en, change) }, where read is readSentence with the data of the site.
 * An item without sentences was never checked: no example offers the meaning.
 */
export function itemsOf({ CHOICES, ambiguousWords, read }, examples) {
  // By content, because the site's modules can be loaded more than once.
  const placeOf = (choice) => [choice.word, choice.as, ...PLACE.map((field) => text(choice[field])), ...choice.meanings.map(({ ja }) => ja)].join('\n')
  const built = new Map()
  for (const [en, ja] of examples) {
    const found = ambiguousWords(en)
    for (const { id, value: now, options } of read(ja, en).choices) {
      const { choice } = found.find((one) => one.id === id && options.every(({ value }) => one.choice.meanings.some((meaning) => meaning.ja === value)))
      /** The sentence with this meaning. When the translator wrote it with another word of the same meaning, the word of the list takes the place of that one. */
      const sentenceOf = (value) => {
        const own = options.find((option) => option.value === value)
        if (value !== now) return read(ja, en, { meanings: { [id]: value } }).japanese
        if (own.ja.slice(0, 2) === value.slice(0, 2)) return ja
        const other = read(ja, en, { meanings: { [id]: options.find((option) => option !== own).value } }).japanese
        return read(other, en, { meanings: { [id]: value } }).japanese
      }
      for (const { value } of options) {
        const key = `${placeOf(choice)}\n${value}`
        const lines = built.get(key) ?? built.set(key, []).get(key)
        if (lines.length < SENTENCES) lines.push(`${en} → ${sentenceOf(value)}`)
      }
    }
  }
  return CHOICES.flatMap((choice) =>
    choice.meanings.map((meaning) => itemOf(choice, meaning, choice.as, built.get(`${placeOf(choice)}\n${meaning.ja}`) ?? [], [meaning.takes ?? '', ...PLACE.map((field) => text(choice[field]))])),
  )
}

export const isPassed = (item, store) => item.sentences.length > 0 && passed(item, store)

// ---- The question to the AI ----

const SYSTEM = 'You are a strict native Japanese editor and lexicographer who also knows English very well. You check a list of word meanings for a Japanese learning site. Answer only in the JSON shape you are given.'
const RULES = `A learner types an English sentence. A machine translates it. When an English word can mean several things in that sentence, the site offers each meaning, and puts the Japanese word that the learner picks into the sentence.
Each line below is one meaning that the site offers:
number. English word = Japanese word (short label), also written: other Japanese words that get the same label | the other meanings offered beside it | sentences with this meaning put in

Check each line by itself, and look at every part of it. Report these faults:
- words: the English word cannot have this meaning in the sentence; or the Japanese word does not mean what the label says; or a word after "also written" is not that meaning; or the label is also true of another meaning beside it, so that a learner cannot choose; or the Japanese word means the same as another one beside it.
- japanese: with the Japanese word in it, a sentence is ungrammatical, has a wrong particle or form, or is one that a native speaker would never say. The rest of the sentence comes from a machine: do not report stiffness, a missing or needless subject, or a free translation. A sentence that is only unusual, because its situation is rare, is fine.
- english: the label is not correct, clear English.
- unsuitable: it does not belong on a learning site for all ages.
A line with [translator's mistake] is a meaning that the machine sometimes picks wrongly. The site only names it and never offers it, so it is fine that it does not fit the English sentence; check only that the label says what the Japanese word means.
A label is a hint of a few words, not a definition: it need not cover all uses. Report only real faults that would mislead a learner, not taste.

Give one string for each line, in order, and skip none: "<number> ok", or "<number> <fault>[, <fault>]: <reason in one short English sentence>".`

const lineOf = ({ choice, meaning, sentences }, i) => `${i + 1}. ${choice.word} = ${labelOf(meaning)} | ${choice.meanings.filter((one) => one !== meaning).map((one) => `${one.ja} (${one.en})`).join('; ')} | ${sentences.join(' / ')}`
const promptOf = (batch) => `${RULES}\n\n${batch.map(lineOf).join('\n')}`
const ask = (prompt) => askJudge(prompt, { system: SYSTEM })

// ---- The run ----

async function loadSite() {
  const { runnerImport } = await import('vite')
  const load = async (file) => (await runnerImport(join(root, 'src', 'features', 'how-do-i-say', file), { configFile: false, logLevel: 'error', resolve: { alias: [{ find: '@/data', replacement: join(root, 'data') }, { find: '@', replacement: join(root, 'src') }] } })).module
  const [{ CHOICES }, { ambiguousWords }, { readSentence }, { buildNounRows, buildReadingData }, { browserSplitter }] = await Promise.all(['meanings.ts', 'choices.ts', 'sentence.ts', 'readingData.ts', 'splitter.ts'].map(load))
  const data = buildReadingData()
  const rows = buildNounRows()
  return { CHOICES, ambiguousWords, read: (ja, en, change) => readSentence(ja, en, data, rows, browserSplitter, change) }
}

/** A planted meaning has the shape { word, ja, en, also?, others: [[ja, en]], sentences, fault? }. */
const plantedItem = ({ word, others, sentences, fault, ...meaning }) => ({ ...itemOf({ word, meanings: [meaning, ...others.map(([ja, en]) => ({ ja, en }))] }, meaning, 'planted', sentences, []), fault })

/** The planted meanings between real ones, as many in one call as in the real run. */
async function trial(items) {
  const planted = readJson('meaning-planted.json', []).map(plantedItem)
  const mixed = planted.flatMap((one, i) => [one, ...items.slice(i * 7, i * 7 + 2)])
  const results = {}
  const run = await judgeAll(mixed, results, { ask, size: SIZE, prompt: promptOf, save: () => {} })
  const rows = planted.map(({ key, hash, fault }) => ({ key, planted: fault ?? null, checked: hash in results, ...results[hash] }))
  console.log(run)
  for (const row of rows) console.log(`${!row.checked ? 'NOT CHECKED' : !!row.planted === !!row.faults ? 'right' : 'WRONG'} | ${row.key} | planted: ${row.planted ?? 'good'} | ${row.faults ?? 'ok'} ${row.why ?? ''}`)
  if (!run.left) writeFileSync(at('meaning-trial.json'), JSON.stringify(rows, null, 1) + '\n')
}

function writeReport(items, store) {
  const failed = Object.values(store).filter(({ faults }) => faults).sort((a, b) => (a.key < b.key ? -1 : 1))
  const trialRows = readJson('meaning-trial.json', [])
  const planted = trialRows.filter((row) => row.planted)
  const good = trialRows.filter((row) => !row.planted)
  const open = items.filter((item) => !isPassed(item, store))
  const lines = [
    '# How do I say…?: the AI check of the meanings', '', 'Written by scripts/meanings-check.mjs. Do not edit by hand.', '',
    `The list has ${new Set(items.map(({ choice }) => choice.word)).size} English words, in ${new Set(items.map(({ choice }) => choice)).size} places of a sentence, with ${items.length} meanings. Passed: ${items.length - open.length}. Not passed: ${open.length}.`, '',
    'The AI sees the Japanese word, its label, the other meanings beside it, and one or two sentences that the code of the site built. It does not see every sentence that a learner can type. No native speaker checked its verdicts.', '',
    '## Planted faults', '',
    `False meanings were put in on purpose, between real ones: ${planted.filter((row) => row.faults).length} of ${planted.length} were found. Of ${good.length} good ones, ${good.filter((row) => row.faults).length} were refused.`, '',
    '| Meaning | Planted fault | The AI said |', '|---|---|---|', ...trialRows.map((row) => `| ${cell(row.key)} | ${cell(row.planted ?? 'none')} | ${cell(row.faults ? `${row.faults.join(', ')}: ${row.why}` : 'ok')} |`), '',
    '## Meanings that failed', '', 'Each was taken out of the list as it stood.', '',
    '| Meaning | Fault | Reason |', '|---|---|---|', ...failed.map((row) => `| ${cell(row.key)} | ${row.faults.join(', ')} | ${cell(row.why)} |`),
  ]
  writeFileSync(at('meanings-report.md'), lines.join('\n') + '\n')
}

async function main(args) {
  const items = itemsOf(await loadSite(), readExamples())
  const store = readChecks()
  if (args.includes('--list')) return console.log(items.map(lineOf).join('\n'))
  if (args.includes('--trial')) return trial(items)
  const ready = items.filter(({ sentences }) => sentences.length)
  for (const { choice, meaning } of items.filter((item) => !ready.includes(item))) console.log(`No example offers ${choice.word} ${meaning.ja}.`)
  if (args.includes('--check')) {
    const save = (checked, all) => {
      writeStore(at('meaning-checks.json'), store)
      console.log(`${checked} of ${all} checked`)
    }
    const run = await judgeAll(ready, store, { ask, size: SIZE, prompt: promptOf, save })
    endRun(run)
  }
  for (const { key, hash } of items) if (store[hash]?.faults) console.log(`FAILED ${key}: ${store[hash].faults}: ${store[hash].why}`)
  writeReport(items, store)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.argv.slice(2))
