// The AI check of the Say It questions (issue #219, ADR 0006). It needs the `claude` command, signed in, and uses its quota.
//   npm run say-it-check -- --trial 40   (checks the questions of say-it-planted.json, with faults put in on purpose, 40 in one call; with --written, by the rules for AI-written ones)
//   npm run say-it-check -- --sample     (checks SAMPLE random questions of each JLPT Level, the same ones every time)
//   npm run say-it-check                 (checks every question without a result)
//   npm run say-it-check -- --solver-trial  (tests the solvers on real questions, and on the same ones with the key of another pattern)
//   npm run say-it-check -- --drop <pattern> <sentence ID> <fault> "<reason>"  (a person who read the question refuses it)
//   npm run say-it-check -- --report     (only writes scripts/say-it-check-report.md)
// Each result is stored in scripts/say-it-checks.json by a hash of what the AI saw, after each call: a run that stops goes on where it stopped,
// and an unchanged question is never checked again. build-say-it.mjs leaves out every question that failed. So: build, check, and build again
// until no question is unchecked. Do not repair a failed question by hand; correct the script that made the fault, or let it go.
// An AI-written question (issue #227) needs more: the judge is stricter, and 3 solvers must get from the English to the pattern (say-it-solvers.mjs).
// Before you use another model or more questions in one call, run the trial: it must find the planted faults.
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readDir } from './build-grammar-sentences.mjs'
import { interchangeableSlugs } from './interchangeable.mjs'
import { LEVELS, readPatterns } from './jlpt-patterns.mjs'
import { choicesOf, solveAll, SOLVER_SCHEMA, SOLVER_SYSTEM, SOLVERS } from './say-it-solvers.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const storePath = join(root, 'scripts', 'say-it-checks.json')
const reportPath = join(root, 'scripts', 'say-it-check-report.md')
const samplePath = join(root, 'scripts', 'say-it-sample.json')
const MODEL = process.env.SAY_IT_MODEL ?? 'opus'
const EFFORT = process.env.SAY_IT_EFFORT ?? 'low'
/** 1, 40 and 120 questions in one call found the same planted faults (24 of 24) and refused the same good ones. */
const SIZE = 60
const AT_ONCE = 3
const SAMPLE = 70

// ---- The stored results ----

/** What the AI sees of a question. The other translations are not in it: they only accept a reply, and the learner never sees them. */
export const hashOf = ({ tatoeba, id, pattern, style, en, ja, words }) => createHash('sha256').update(JSON.stringify([tatoeba ?? id, pattern, style, en, ja, words])).digest('hex').slice(0, 16)
/** The Tatoeba ID, or the ID of an AI-written question. */
const idOf = (q) => String(q.tatoeba ?? q.id)
const keyOf = (q) => `${q.pattern} ${idOf(q)}`
const isWritten = (q) => q.source === 'ai'

/** { [hash]: { key, by, faults?, why?, solvers? } }; solvers: the models that solved an AI-written question. */
export const readStore = () => (existsSync(storePath) ? JSON.parse(readFileSync(storePath, 'utf8')) : {})
function saveStore(store) {
  const rows = Object.entries(store).sort(([a, x], [b, y]) => (x.key < y.key ? -1 : x.key > y.key ? 1 : a < b ? -1 : 1))
  // One result per line: a readable diff.
  writeFileSync(storePath, `{\n${rows.map(([hash, result]) => `${JSON.stringify(hash)}:${JSON.stringify(result)}`).join(',\n')}\n}\n`)
}

export function passed(q, store) {
  const result = store[hashOf(q)]
  return !!result && !result.faults && (!isWritten(q) || SOLVERS.every((model) => result.solvers?.includes(model)))
}

/** Faults of the sentence itself: no script can mend them. */
const OF_SENTENCE = ['japanese', 'english', 'unsuitable', 'level', 'solvers']
/** A function that says if a question failed. A bad sentence is out for every pattern, and a sentence without the pattern is out for that pattern. A wrong reading, style or word comes from our scripts: when they make another question of it, it gets a new check. */
export function dropper(store) {
  const sentences = new Set()
  const pairs = new Set()
  for (const { key, faults } of Object.values(store)) {
    if (faults?.some((f) => OF_SENTENCE.includes(f))) sentences.add(key.slice(key.indexOf(' ') + 1))
    if (faults?.includes('pattern')) pairs.add(key)
  }
  return (q) => sentences.has(idOf(q)) || pairs.has(keyOf(q)) || !!store[hashOf(q)]?.faults
}

/** Records that a reader refused a shipped question. `by` says that no AI did. */
export function dropByReader(items, store, [pattern, id, fault, why]) {
  if (!FAULTS.includes(fault) || !why) throw new Error(`Give one of these faults, and a reason: ${FAULTS.join(', ')}.`)
  const question = items.map((item) => item.question).find((q) => keyOf(q) === `${pattern} ${id}`)
  if (!question) throw new Error(`No Say It question ${pattern} ${id}.`)
  store[hashOf(question)] = { key: keyOf(question), by: 'reader', faults: [fault], why }
}

// ---- The question to the AI ----

export const FAULTS = ['japanese', 'english', 'reading', 'pattern', 'style', 'words', 'unsuitable', 'level']
const SCHEMA = { type: 'object', properties: { verdicts: { type: 'array', items: { type: 'string' } } }, required: ['verdicts'] }
const SYSTEM = 'You are a strict native Japanese editor who also knows English and JLPT grammar. You check practice questions for a Japanese learning site. Answer only in the JSON shape you are given.'
const RULES = `In each question below, a learner sees the English, the style and the grammar pattern's level, and types the Japanese. The site then shows the Japanese with its readings.
Each question has this shape:
number. [style] English | Japanese | pattern: meaning | main words
In the Japanese, the reading of a word is in ( ) after it, は(わ) and へ(え) are particles, and 【 】 marks the words that show the pattern.

Check each question by itself, and look at every part of it. Report these faults:
- japanese: a native speaker would find the Japanese ungrammatical, unnatural or misspelt. Casual speech and short sentences are fine.
- english: the English does not say what the Japanese says, is not correct English, or is so free that a learner could never get to this Japanese from it. A normal free translation, another tense of the same idea, or a subject that Japanese leaves out is fine.
- reading: a reading in ( ) is wrong in this sentence. When two readings are both usual, both are fine.
- pattern: the marked words are not this pattern with this meaning, but other grammar or part of another word. Only the marked range being a little long or short is fine.
- style: polite must end in です, ます, ください or a form of them; casual must not.
- words: the meaning given for a main word is not what that word means in this sentence, or the word is not in the sentence. A nearby synonym is fine. A missing word is fine.
- unsuitable: sex, suicide, drugs, slurs, insults to a group, or cruelty that does not belong on a learning site for all ages.
Report only real faults that would mislead a learner, not taste.

Give one string for each question, in order, and skip none: "<number> ok", or "<number> <fault>[, <fault>]: <reason in one short English sentence>".`

const lineOf = ({ question: q, pattern: p }, i) => `${i + 1}. [${q.style}] ${q.en} | ${q.ja} | ${p.pattern} (${p.level}): ${p.meaning} | ${q.words.map(([word, meaning]) => `${word} = ${meaning}`).join('; ') || '-'}`
const promptOf = (batch) => `${RULES}\n\n${batch.map(lineOf).join('\n')}`

const WRITTEN_RULES = `An AI wrote all of these sentences to practise the pattern, so be stricter than with a sentence by a native speaker. Report these too:
- japanese: the grammar is right, but no native speaker would say or write this in daily life: it sounds like a textbook or a translation, a word does not go with another one, or the situation makes no sense.
- pattern: the pattern is there, but a native speaker would not choose it for this situation.
- level: another word or another piece of grammar is clearly harder than the JLPT level of the pattern, so that a learner of that level could not say the sentence.`
/** The judge's question for AI-written sentences. */
export const writtenPrompt = (batch) => promptOf(batch).replace('Report only real faults', `${WRITTEN_RULES}\nReport only real faults`)

/** "3 english, words: The reason." → [3, { faults, why }]; "3 ok" → [3, {}]; null when it cannot be read. */
function readVerdict(text) {
  const [, n, ok, faults, why] = /^(\d+)\.? (?:(ok)\.?|([a-z, ]+): ?(.*))$/s.exec(text.trim()) ?? []
  if (ok) return [Number(n), {}]
  const names = faults?.split(',').map((f) => f.trim())
  return names?.every((f) => FAULTS.includes(f)) ? [Number(n), { faults: names, why }] : null
}

export class UsageLimit extends Error {}

/** Asks a new headless Claude Code session without tools, settings or project files, as in ai-check.mjs. */
export function askJudge(prompt, { system = SYSTEM, schema = SCHEMA, model = MODEL } = {}) {
  const args = ['-p', '--model', model, '--effort', EFFORT, '--tools', '', '--strict-mcp-config', '--disable-slash-commands', '--setting-sources', '', '--no-session-persistence', '--output-format', 'json', '--json-schema', JSON.stringify(schema), '--system-prompt', system]
  return new Promise((done, reject) => {
    const child = execFile('claude', args, { cwd: tmpdir(), maxBuffer: 10 * 1024 * 1024 }, (error, stdout) => {
      let out
      try {
        out = JSON.parse(stdout)
      } catch {
        return reject(error ?? new Error(`claude gave no JSON: ${stdout.slice(0, 200)}`))
      }
      if (error || out.is_error || !out.structured_output) return reject(new (/limit/i.test(String(out.result)) ? UsageLimit : Error)(`claude gave no answer: ${out.result ?? error?.message}`))
      done({ ...out.structured_output, usage: out.usage, cost: out.total_cost_usd })
    })
    child.stdin.end(prompt)
  })
}

/**
 * Checks the items { question, pattern } without a stored result, `size` in one call and `atOnce` calls at the same time, and saves after each call.
 * Any failed call stops the run: the results so far stay, and nothing is asked again. Returns { checked, left, stopped }.
 */
export async function checkAll(items, store, { ask, by, size = SIZE, atOnce = AT_ONCE, prompt = promptOf, save }) {
  const open = items.filter(({ question }) => !store[hashOf(question)])
  const queue = Array.from({ length: Math.ceil(open.length / size) }, (_, i) => open.slice(i * size, (i + 1) * size))
  let checked = 0
  let stopped = null
  const work = async () => {
    for (let batch; !stopped && (batch = queue.shift()); ) {
      try {
        const { verdicts } = await ask(prompt(batch))
        for (const verdict of verdicts.map(readVerdict)) {
          const question = verdict && batch[verdict[0] - 1]?.question
          if (!question || store[hashOf(question)]) continue
          store[hashOf(question)] = { key: keyOf(question), by, ...verdict[1] }
          checked++
        }
        save(checked, open.length)
      } catch (error) {
        stopped = error.message
      }
    }
  }
  await Promise.all(Array.from({ length: atOnce }, work))
  return { checked, left: open.length - checked, stopped }
}

// ---- The sample, and what it decides ----

/** `perLevel` random questions of each JLPT Level. The order of a hash is random, but the same every time. */
export const pickSample = (items, perLevel) => {
  const order = ({ question }) => createHash('sha256').update(`sample ${keyOf(question)}`).digest('hex')
  return LEVELS.flatMap((level) => items.filter(({ pattern }) => pattern.level === level).sort((a, b) => (order(a) < order(b) ? -1 : 1)).slice(0, perLevel))
}

/** The rule, written before the first result: all questions need the check when more than 2% of the sample fail, or more than 5% of one level. rows: { level, checked, failed }. */
export function needsFullCheck(rows) {
  const sum = (field) => rows.reduce((total, row) => total + row[field], 0)
  return sum('failed') > sum('checked') * 0.02 || rows.some((row) => row.failed > row.checked * 0.05)
}

// ---- The run ----

/** The shipped questions, each with its Grammar Pattern: { question, pattern: { level, pattern, meaning } }. */
const shippedItems = () =>
  LEVELS.flatMap((level) => {
    const { patterns, questions } = JSON.parse(readFileSync(join(root, 'data', 'say-it', `${level.toLowerCase()}.json`), 'utf8'))
    return questions.map((question) => ({ question, pattern: { level, ...patterns[question.pattern] } }))
  })

/** The items with what the solvers see. The hint is the one of the site. */
function withChoices(items) {
  const names = Object.fromEntries(readPatterns(readDir(join(root, 'content', 'grammar'))).map((p) => [p.slug, p]))
  const same = interchangeableSlugs()
  const hints = Object.assign({}, ...LEVELS.map((level) => JSON.parse(readFileSync(join(root, 'data', 'say-it', 'hints', `${level.toLowerCase()}.json`), 'utf8')).hints))
  return items.flatMap((item) => {
    const { question: q } = item
    const hint = hints[q.pattern]?.[idOf(q)]
    // An Interchangeable Pattern is right too, so it says nothing about the key.
    const related = names[q.pattern].related.filter((slug) => names[slug] && !same.some((pair) => pair.includes(slug) && pair.includes(q.pattern)))
    return hint ? [{ ...item, choices: choicesOf(q, hint, related, names) }] : []
  })
}

/**
 * Tests the solvers. Real questions that passed must be solved, and the same ones with a wrong pattern of the hint as the key must not. Stores nothing.
 */
async function solverTrial() {
  const store = readStore()
  const real = withChoices(pickSample(shippedItems().filter(({ question }) => !isWritten(question) && passed(question, store)), 12))
  const planted = real.map(({ question, choices }) => {
    const other = choices.find((c) => c.isWrong).slug
    return { question: { ...question, pattern: other }, choices: choices.map((c) => ({ ...c, isWrong: c.isWrong && c.slug !== other })) }
  })
  const results = {}
  for (const model of SOLVERS) {
    const trial = Object.fromEntries([...real, ...planted].map(({ question }) => [hashOf(question), { key: keyOf(question) }]))
    const run = await solveAll([...real, ...planted], trial, { ask: askSolver, models: [model], save: () => {} })
    const solved = (list) => list.filter(({ question }) => trial[hashOf(question)].solvers).length
    console.log(`${model}: ${solved(real)} of ${real.length} real questions solved, ${solved(planted)} of ${planted.length} with a wrong key.`, run)
    for (const { question } of real) if (trial[hashOf(question)].faults) (results[keyOf(question)] ??= [question.en]).push(trial[hashOf(question)].why)
  }
  console.log(results)
}

let solverCost = 0
async function askSolver(prompt, model) {
  const answer = await askJudge(prompt, { system: SOLVER_SYSTEM, schema: SOLVER_SCHEMA, model })
  solverCost += answer.cost
  return answer
}

/** Checks the planted faults with `size` questions in one call, and says which faults the AI found and which good questions it refused. Stores nothing. */
async function trial(size, written) {
  const planted = JSON.parse(readFileSync(join(root, 'scripts', 'say-it-planted.json'), 'utf8'))
  const real = shippedItems()
  // The rest of a large batch is shipped questions, with the planted ones spread between them.
  const step = Math.max(1, Math.floor(size / planted.length))
  const items = step === 1 ? planted : planted.flatMap((p, i) => [p, ...real.slice(i * 97, i * 97 + step - 1)])
  const results = {}
  let cost = 0
  let tokens = 0
  const ask = async (prompt) => {
    const answer = await askJudge(prompt)
    cost += answer.cost
    tokens += answer.usage.output_tokens
    return answer
  }
  const run = await checkAll(items, results, { ask, by: MODEL, size, save: () => {}, ...(written ? { prompt: writtenPrompt } : {}) })
  const faulty = planted.filter((p) => p.fault)
  const verdict = (p) => results[hashOf(p.question)]
  const missed = faulty.filter((p) => verdict(p) && !verdict(p).faults)
  const refused = planted.filter((p) => !p.fault && verdict(p)?.faults)
  console.log(`${MODEL}, ${EFFORT}, ${size} in one call: ${faulty.length - missed.length} of ${faulty.length} planted faults found, ${refused.length} of ${planted.length - faulty.length} good questions refused.`, run, { cost: cost.toFixed(2), tokens })
  for (const p of missed) console.log(`  missed ${p.fault}: ${p.question.ja} ${p.question.en}`)
  for (const p of refused) console.log(`  refused: ${p.question.ja} ${p.question.en}: ${verdict(p).faults} ${verdict(p).why}`)
}

const countOf = (list) => Object.entries(Object.groupBy(list, (x) => x)).map(([name, all]) => [name, all.length]).sort((a, b) => b[1] - a[1])
const percent = (part, all) => `${((100 * part) / all).toFixed(1)}%`

/** The results of the sample, kept apart, because the build then drops the questions that failed. */
function storeSample(sample, store) {
  const results = sample.map(({ question, pattern }) => ({ level: pattern.level, faults: store[hashOf(question)].faults ?? [] }))
  const rows = LEVELS.map((level) => ({ level, checked: results.filter((r) => r.level === level).length, failed: results.filter((r) => r.level === level && r.faults.length).length }))
  writeFileSync(samplePath, JSON.stringify({ by: MODEL, rows, faults: countOf(results.flatMap((r) => r.faults)) }, null, 1) + '\n')
  return rows
}

/** The AI-written questions (issue #227): what the judge and the solvers said. */
function writtenReport(items, store) {
  const all = Object.values(store).filter((r) => / ai-[0-9a-f]{8}$/.test(r.key))
  if (!all.length) return []
  const failed = all.filter((r) => r.faults)
  const shipped = items.filter(({ question }) => isWritten(question))
  return [
    '## AI-written questions', '',
    `On the site: ${shipped.length}. With a passed judge and 3 passed solvers (${SOLVERS.join(', ')}): ${shipped.filter(({ question }) => passed(question, store)).length}.`, '',
    `Judged in all: ${all.length}. Refused: ${failed.length}. By fault: ${countOf(failed.flatMap((r) => r.faults)).map(([name, n]) => `${name} ${n}`).join(', ') || 'none'}. A solver fault means that a model did not get from the English to the Target Pattern, or that a wrong pattern of the hint also says the English.`, '',
    'The trial of the solvers, on 27 December 2026: opus solved 55, sonnet 57 and haiku 52 of 60 real questions, and none of them solved one of the same 60 with a wrong pattern of the hint as the key. The real ones that they missed have English that does not lead to the pattern, such as "Are you a teacher?" for 〜んです.', '',
    'The trial of the stricter judge, on the same day: it found 24 of the 24 planted faults and refused 3 of 16 good real questions, 1 of them because of its level.', '',
  ]
}

function writeReport(items, store) {
  const cell = (text) => String(text).replace(/\|/g, '/').replace(/\n/g, ' ')
  const results = Object.values(store)
  const failed = results.filter((r) => r.faults).sort((a, b) => (a.key < b.key ? -1 : 1))
  const open = items.filter(({ question }) => !store[hashOf(question)])
  const shippedBad = items.filter(({ question }) => store[hashOf(question)]?.faults)
  const lines = ['# Say It: the AI check of the questions', '', 'Written by scripts/say-it-check.mjs. Do not edit by hand. The number of questions for each Grammar Pattern is in [say-it-report.md](say-it-report.md).', '']
  if (existsSync(samplePath)) {
    const { by, rows, faults } = JSON.parse(readFileSync(samplePath, 'utf8'))
    const [checked, bad] = ['checked', 'failed'].map((field) => rows.reduce((sum, row) => sum + row[field], 0))
    lines.push(
      '## The random sample, and the decision', '',
      `The rule was written before the first result: all questions need the check when more than 2% of the sample fail, or more than 5% of one JLPT Level. ${bad} of ${checked} random questions failed (${percent(bad, checked)}), judged by ${by}. **${needsFullCheck(rows) ? 'So all questions need the check.' : 'So the other questions do not need the check.'}**`, '',
      '| Level | Checked | Failed | |', '|---|---|---|---|', ...rows.map((r) => `| ${r.level} | ${r.checked} | ${r.failed} | ${percent(r.failed, r.checked)} |`), '',
      `Faults of the sample; a question can have more than one: ${faults.map(([name, n]) => `${name} ${n}`).join(', ')}.`, '',
    )
  }
  const byReader = failed.filter((r) => r.by === 'reader').length
  lines.push(
    '## All results', '',
    `The questions of the site now: ${items.length}. Passed: ${items.length - open.length - shippedBad.length}. Not checked: ${open.length}. Failed and still there: ${shippedBad.length}.`, '',
    `Checked in all, with those that a later build changed or left out: ${results.length}. Failed: ${failed.length}. By fault: ${countOf(failed.flatMap((r) => r.faults)).map(([name, n]) => `${name} ${n}`).join(', ')}.${byReader ? ` A person or an agent who read the questions refused ${byReader} of them after the AI passed them.` : ''}`, '',
    'The AI checks the Japanese, the English, the readings, the Target Pattern, the style, the main words, and if the sentence suits every learner. It does not see the other known translations that a reply may match. No native speaker checked its verdicts.', '',
    '## How well the AI judges', '',
    'On 26 December 2026, with opus: 24 of 24 planted faults (`say-it-planted.json`) were found with 1, 40 and 120 questions in one call. Of 16 good questions, 0 or 1 was refused: the one with 乞食, a word that many Japanese media avoid. Of the sample, 33 failed and 29 passed questions were asked again one by one: 31 of the 33 failed again, and all 29 passed again. So many questions in one call are judged as well as one.', '',
    ...writtenReport(items, store),
    '## Questions that failed', '', 'The build leaves these out.', '',
    '| Grammar Pattern and sentence ID | Fault | Reason |', '|---|---|---|', ...failed.map((r) => `| ${cell(r.key)} | ${r.faults.join(', ')} | ${cell(r.why)} |`),
  )
  writeFileSync(reportPath, lines.join('\n') + '\n')
}

async function main(args) {
  if (args.includes('--solver-trial')) return solverTrial()
  if (args.includes('--trial')) return trial(Number(args[args.indexOf('--trial') + 1]), args.includes('--written'))
  const items = shippedItems()
  const store = readStore()
  if (args.includes('--drop')) {
    dropByReader(items, store, args.slice(args.indexOf('--drop') + 1))
    saveStore(store)
  } else if (!args.includes('--report')) {
    const chosen = args.includes('--sample') ? pickSample(items, SAMPLE) : items
    let cost = 0
    const ask = async (prompt) => {
      const answer = await askJudge(prompt)
      cost += answer.cost
      return answer
    }
    const save = (checked, all) => {
      saveStore(store)
      console.log(`${checked} of ${all} checked, $${cost.toFixed(2)}`)
    }
    const say = (what, n, { left, stopped }) => console.log(`${what} ${n}; ${left} left.${stopped ? ` Stopped: ${stopped}` : ''}`)
    const run = await checkAll(chosen.filter(({ question }) => !isWritten(question)), store, { ask, by: MODEL, save })
    say('Checked', run.checked, run)
    const written = chosen.filter(({ question }) => isWritten(question))
    if (written.length && !run.stopped) {
      const judged = await checkAll(written, store, { ask, by: MODEL, prompt: writtenPrompt, save })
      say('AI-written: judged', judged.checked, judged)
      const solved = judged.stopped ? { asked: 0, left: written.length, stopped: null } : await solveAll(withChoices(written), store, { ask: askSolver, save: () => saveStore(store) })
      say(`AI-written ($${solverCost.toFixed(2)}): asked the solvers about`, solved.asked, solved)
      run.left += judged.left + solved.left
    }
    if (args.includes('--sample') && !run.left) console.log(needsFullCheck(storeSample(chosen, store)) ? 'All questions need the check.' : 'The other questions do not need the check.')
    if (run.left) process.exitCode = 1
  }
  writeReport(items, store)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.argv.slice(2))
