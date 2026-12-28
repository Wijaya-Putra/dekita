// The AI check of ADR 0006 (issue #127): `npm run ai-check [-- <content files>]` checks the new or changed AI-written questions, by default in data/jlpt, stores each result in the question, drops each question that fails, and writes scripts/ai-check-report.md.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { recordQuestions } from '../src/engine/jlpt.ts'
import { askClaude as askModel, cell, hashOf } from './ai-judge.mjs'
import { loadJmdict } from './check-words.mjs'
import { makeTokenizer } from './reading.mjs'

/** A hash of everything in a question but its stored AI check result: a changed question needs a new check. */
export function contentHash(question) {
  const { aiCheck: _, ...content } = question
  return hashOf(content)
}

/** True when an AI-written question has a passed AI check of its current content. */
export const aiCheckIsCurrent = (q) => q.aiCheck?.passed === true && q.aiCheck.hash === contentHash(q)

/** The question as a learner sees it, without the answer key, with the choices numbered 1–4 as in the instruction: the target in 【】, furigana in （）, ★ and blanks as ＿＿. */
export function questionText(q) {
  const text = (parts) => parts.map((p) => (p.slot ? (p.slot === 'star' ? '＿★＿' : '＿＿') : p.target ? `【${p.text}】` : p.ruby ? `${p.text}（${p.ruby}）` : p.text)).join('')
  return [`JLPT ${q.level}, ${q.type}`, q.instruction, ...(q.passage ? [text(q.passage)] : []), text(q.stem), ...q.choices.map((c, i) => `${i + 1}: ${c}`)].join('\n')
}

// shortcut: particles, endings, symbols, numbers, suffixes and dependent words (こと, さん) are not looked up in JMdict, as kuromoji splits them off; look them up too if a bad one ever passes.
const SKIP_POS = new Set(['助詞', '助動詞', '記号', 'フィラー'])
const SKIP_DETAIL = new Set(['数', '接尾', '非自立'])

/** The words of the question that kuromoji does not know or JMdict does not have. */
export function unknownWords(q, { tokenize, inJmdict }) {
  // The marks ①, ② of underlined parts are symbols that kuromoji does not know.
  const text = [q.instruction, ...(q.passage ? [q.passage.map((p) => p.text).join('')] : []), q.stem.map((p) => p.text).join(''), ...q.choices].join('\n').replace(/[①-⑳]/g, '')
  const words = tokenize(text).filter((t) => t.word_type === 'UNKNOWN' || (!SKIP_POS.has(t.pos) && !SKIP_DETAIL.has(t.pos_detail_1) && !inJmdict(t.basic_form) && !inJmdict(t.surface_form)))
  return [...new Set(words.map((t) => t.surface_form.trim()).filter(Boolean))]
}

export const SOLVER_SCHEMA = { type: 'object', properties: { choice: { type: 'integer', minimum: 1, maximum: 4 } }, required: ['choice'] }
export const JUDGE_SCHEMA = {
  type: 'object',
  properties: { natural: { type: 'boolean' }, levelRight: { type: 'boolean' }, explanationRight: { type: 'boolean' }, reasons: { type: 'string' } },
  required: ['natural', 'levelRight', 'explanationRight', 'reasons'],
}

/** The AI check of one AI-written question (ADR 0006): ask(role, prompt, schema, solver) asks a new AI, so each answer is separate. */
export async function checkQuestion(q, { ask, tokenize, inJmdict }) {
  const text = questionText(q)
  const solverPrompt = `Answer this Japanese test question. Give the number (1–4) of the one correct choice.\n\n${text}`
  const solvers = await Promise.all([0, 1, 2].map(async (n) => (await ask('solver', solverPrompt, SOLVER_SCHEMA, n)).choice - 1))
  const judgePrompt = [
    `Judge this Japanese test question, written by an AI for learners of JLPT ${q.level}. Say if the Japanese is natural, if the level is right for ${q.level}, and if the explanation is correct. Give your reasons in English.`,
    text,
    `Answer: ${q.answer + 1}`,
    `Explanation: ${q.explanation}`,
  ].join('\n\n')
  const judge = await ask('judge', judgePrompt, JUDGE_SCHEMA)
  const unknown = unknownWords(q, { tokenize, inJmdict })
  const passed = solvers.every((c) => c === q.answer) && judge.natural && judge.levelRight && judge.explanationRight && unknown.length === 0
  return { passed, hash: contentHash(q), solvers, judge, unknownWords: unknown }
}

/**
 * The AI check of one content record: a question, or a passage with its questions (issue #130). Checks only the questions without a current
 * result, and stops at the first that fails. Returns the record with the results stored, or null when it is dropped, and each new result by question ID.
 */
export async function checkRecord(record, deps) {
  const questions = recordQuestions(record)
  const checked = []
  const results = []
  for (const q of questions) {
    if (aiCheckIsCurrent(q)) {
      results.push(q.aiCheck)
      continue
    }
    const { aiCheck: _, ...content } = q
    const result = await checkQuestion(content, deps)
    checked.push({ id: q.id, result })
    // A question that fails is dropped, not fixed by hand (ADR 0006); a passage goes with it.
    if (!result.passed) return { record: null, checked }
    results.push(result)
  }
  const { aiCheck: _, ...content } = record
  const kept = record.questions ? { ...record, questions: record.questions.map((q, i) => ({ ...q, aiCheck: results[i] })) } : { ...content, aiCheck: results[0] }
  return { record: kept, checked }
}

// ---- The run: node scripts/ai-check.mjs [content files], by default every file in data/jlpt ----

/** A path with / on every platform, for the report. */
const posix = (path) => path.split(sep).join('/')
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
// 3 different models: one model's mistake cannot pass all 3 solvers.
const SOLVER_MODELS = ['opus', 'sonnet', 'haiku']
const JUDGE_MODEL = 'opus'

/** Asks a new session, so each solver is separate. Only the answer: checkQuestion stores it in the content file. */
export async function askClaude(role, prompt, schema, solver) {
  const { usage: _, cost: __, ...answer } = await askModel(prompt, { system: 'You check Japanese test questions for learners. Answer only in the JSON shape you are given.', schema, model: role === 'solver' ? SOLVER_MODELS[solver] : JUDGE_MODEL })
  return answer
}

/** A function that says if JMdict has a word, in kanji or in kana. */
function makeJmdictLookup() {
  const texts = new Set()
  for (const w of loadJmdict().words) for (const form of [...w.kanji, ...w.kana]) texts.add(form.text)
  return (word) => texts.has(word)
}

const contentFiles = () => {
  const dir = join(root, 'data', 'jlpt')
  return readdirSync(dir).flatMap((level) => readdirSync(join(dir, level)).map((file) => join(dir, level, file)))
}

async function main() {
  const files = process.argv.length > 2 ? process.argv.slice(2).map((f) => resolve(f)) : contentFiles()
  const deps = { ask: askClaude, tokenize: await makeTokenizer(), inJmdict: makeJmdictLookup() }
  const report = []
  for (const file of files) {
    const records = JSON.parse(readFileSync(file, 'utf8'))
    const name = posix(relative(root, file))
    const kept = []
    for (const [i, record] of records.entries()) {
      if (record.source !== 'ai') {
        kept.push(record)
        continue
      }
      const { record: checkedRecord, checked } = await checkRecord(record, deps)
      for (const { id, result } of checked) {
        report.push({ file: name, id, result })
        console.log(`${id}: ${result.passed ? 'passed' : 'dropped'}`)
      }
      if (checkedRecord) kept.push(checkedRecord)
      // Saved after each record, so a later failed AI call keeps the results already paid for. One record per line: a readable diff.
      writeFileSync(file, `[\n${[...kept, ...records.slice(i + 1)].map((r) => JSON.stringify(r)).join(',\n')}\n]\n`)
    }
  }
  if (!report.length) return console.log('No new or changed AI-written questions.')
  const line = ({ file, id, result: r }) =>
    `| ${file} | ${id} | ${r.passed ? 'passed' : '**dropped**'} | ${r.solvers.join(', ')} | ${[!r.judge.natural && 'unnatural', !r.judge.levelRight && 'wrong level', !r.judge.explanationRight && 'wrong explanation'].filter(Boolean).join(', ') || 'ok'}: ${cell(r.judge.reasons)} | ${r.unknownWords.join(' ') || '–'} |`
  const md = [
    '# AI check report',
    '',
    `Made by \`node scripts/ai-check.mjs\` on ${new Date().toISOString().slice(0, 10)}: the AI-written questions that this run checked. Solvers: ${SOLVER_MODELS.join(', ')}; judge: ${JUDGE_MODEL}. Do not edit by hand.`,
    '',
    '| File | Question | Result | Solver choices | Judge | Unknown words |',
    '| --- | --- | --- | --- | --- | --- |',
    ...report.map(line),
    '',
  ]
  writeFileSync(join(root, 'scripts', 'ai-check-report.md'), md.join('\n'))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
