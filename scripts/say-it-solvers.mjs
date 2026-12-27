// The solver part of the AI check of an AI-written Say It question (issue #227, ADR 0006). say-it-check.mjs runs it after the judge.
// Three different models get what a learner starts from: the English and the style, never the Japanese. Beside it are the 4 patterns of the hint and
// the related patterns of the Target Pattern, without the key. A solver names every pattern that a faithful translation can have.
// The question passes when each solver names the Target Pattern, so the English leads to it, and none names a wrong pattern of the hint.
// A related pattern beside it is no fault: a reply with it is "Different grammar" on the site, never wrong.
import { createHash } from 'node:crypto'
import { hashOf } from './say-it-check.mjs'

/** 3 different models: one model's mistake cannot pass all 3. */
export const SOLVERS = ['opus', 'sonnet', 'haiku']
const RELATED = 4
export const SOLVER_SCHEMA = { type: 'object', properties: { answers: { type: 'array', items: { type: 'string' } } }, required: ['answers'] }
export const SOLVER_SYSTEM = 'You translate English into natural Japanese and know JLPT grammar. You answer practice questions for a Japanese learning site. Answer only in the JSON shape you are given.'
const RULES = `A learner sees an English sentence and must say it in Japanese, in the style in [ ]. Below each sentence are grammar patterns with their meanings.
For each sentence, think of the natural Japanese for all of what the English says. Name each pattern that carries a part of that meaning: a natural and faithful translation can be built around it. Do not name a pattern only because it could be somewhere in the sentence, or because it is close; when no pattern fits, name none.

Give one string for each sentence, in order, and skip none: "<number of the sentence>: <numbers of the patterns, the best first, or none>".`

const order = (question, slug) => createHash('sha256').update(`${question.id ?? question.tatoeba} ${slug}`).digest('hex')

/** The patterns that the solvers see. hint: the 4 slugs of the hint; related: the slugs beside it; names: slug → { pattern, meaning }. */
export const choicesOf = (question, hint, related, names) =>
  [...new Set([...hint, ...related.slice(0, RELATED)])]
    .map((slug) => ({ slug, pattern: names[slug].pattern, meaning: names[slug].meaning, isWrong: slug !== question.pattern && hint.includes(slug) }))
    .sort((a, b) => (order(question, a.slug) < order(question, b.slug) ? -1 : 1))

export const solverPrompt = (items) =>
  `${RULES}\n\n${items.map(({ question: q, choices }, i) => `${i + 1}. [${q.style}] ${q.en}\n${choices.map((c, n) => `   ${n + 1}) ${c.pattern}: ${c.meaning}`).join('\n')}`).join('\n')}`

/** "3: 2, 5" → [3, [2, 5]]; "3: none" → [3, []]; null when it cannot be read. */
function readAnswer(text) {
  const [, n, picks] = /^(\d+): ?((?:\d+(?:, ?\d+)*)|none)\.?$/.exec(text.trim()) ?? []
  return n ? [Number(n), picks === 'none' ? [] : picks.split(',').map(Number)] : null
}

/** True when these picks lead to the Target Pattern and to no wrong pattern of the hint. */
export const isSolved = (question, picked) => picked.some((c) => c.slug === question.pattern) && !picked.some((c) => c.isWrong)

/**
 * Asks each model about the items { question, choices } that the judge passed. Stores the models that solved a question as `solvers`, or the fault, and
 * saves after each call: a run that stops goes on where it stopped. Returns { asked, left, stopped }; asked and left count questions of this run.
 */
export async function solveAll(items, store, { ask, models = SOLVERS, size = 30, atOnce = 3, save }) {
  const open = (model) => items.filter(({ question }) => {
    const result = store[hashOf(question)]
    return result && !result.faults && !result.solvers?.includes(model)
  })
  const isOpen = () => items.filter((item) => models.some((model) => open(model).includes(item)))
  const asked = new Set()
  let stopped = null
  for (const model of models) {
    const list = open(model)
    const queue = Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size))
    const work = async () => {
      for (let batch; !stopped && (batch = queue.shift()); ) {
        try {
          const { answers } = await ask(solverPrompt(batch), model)
          for (const [n, picks] of answers.map(readAnswer).filter(Boolean)) {
            const item = batch[n - 1]
            const picked = picks.map((pick) => item?.choices[pick - 1])
            if (!item || picked.includes(undefined)) continue
            const result = store[hashOf(item.question)]
            asked.add(item.question)
            if (isSolved(item.question, picked)) result.solvers = [...new Set([...(result.solvers ?? []), model])]
            else Object.assign(result, { faults: ['solvers'], why: `${model} picked ${picked.map((c) => c.pattern).join(', ') || 'none'}` })
          }
          save(asked.size)
        } catch (error) {
          stopped = error.message
        }
      }
    }
    await Promise.all(Array.from({ length: atOnce }, work))
  }
  return { asked: asked.size, left: isOpen().length, stopped }
}
