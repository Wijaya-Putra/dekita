// The one-time AI check of the existing content (issue #132, ADR 0006): `node scripts/ai-check-content.mjs` asks the AI judge about every Grammar Pattern, Particle, Guide page and hand-written Example Sentence, and writes scripts/content-check-report.md. It fixes nothing: each real problem becomes its own issue.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { askClaude } from './ai-check.mjs'
import { cell } from './ai-judge.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const posix = (path) => path.split(sep).join('/')

export const CONTENT_SCHEMA = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: { id: { type: 'string' }, problems: { type: 'array', items: { type: 'string' } } },
        required: ['id', 'problems'],
      },
    },
  },
  required: ['items'],
}

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]))

/** Every item of the 4 content sets: { set, id, text }. A hand-written sentence is one item. */
export function collectItems() {
  const files = (set) => walk(join(root, 'content', set)).filter((f) => f.endsWith('.mdx')).map((f) => ({ set, id: posix(relative(root, f)), text: readFileSync(f, 'utf8') }))
  const hand = JSON.parse(readFileSync(join(root, 'scripts', 'hand-sentences.json'), 'utf8'))
  const sentences = Object.entries(hand).flatMap(([word, list]) => list.map((s, i) => ({ set: 'example-sentences', id: `hand-sentences:${word}#${i + 1}`, text: `Word: ${word}\nJapanese: ${s.jp}\nEnglish: ${s.en}` })))
  return [...['grammar', 'particles', 'guide'].flatMap(files), ...sentences]
}

/** Groups of items of at most `size` characters each. */
export function batches(items, size = 12000) {
  const out = []
  let batch = []
  let length = 0
  for (const item of items) {
    if (batch.length && length + item.text.length > size) {
      out.push(batch)
      batch = []
      length = 0
    }
    batch.push(item)
    length += item.text.length
  }
  return batch.length ? [...out, batch] : out
}

const PROMPT = `You check content of a Japanese learning site for real errors. Each item below has an id and its text. For each item, list every real problem: a wrong or misleading English meaning, a wrong formation rule, a Japanese sentence that is unnatural or ungrammatical, an English translation that does not match its Japanese, a wrong JLPT level, a wrong fact in a note, or a pattern that is explained as another pattern. Do not list style, wording or taste. Each problem is one sentence in English that names the exact part and the reason. Give an empty list for an item without a real problem. Ignore the front-matter fields match, exclude, related, forms and source: code uses them. Answer for every item, in the order given.`

/** Checks one batch; returns { id → problems }. Never leaves an item unchecked. */
export async function checkBatch(batch, ask = askClaude) {
  // Numbers as ids: the AI shortens file paths. It answers in the order given, so a full answer maps by position.
  const { items } = await ask('judge', `${PROMPT}\n\n${batch.map((i, n) => `=== ${n + 1}\n${i.text}`).join('\n\n')}`, CONTENT_SCHEMA)
  // An answer with another count of items cannot be matched: ask again for two smaller halves, down to one item.
  if (items.length !== batch.length) {
    if (batch.length === 1) throw new Error(`The AI skipped: ${batch[0].id}`)
    const half = batch.length >> 1
    return new Map([...(await checkBatch(batch.slice(0, half), ask)), ...(await checkBatch(batch.slice(half), ask))])
  }
  return new Map(items.map((i, n) => [batch[n].id, i.problems]))
}

async function main() {
  const items = collectItems()
  const results = new Map()
  const queue = batches(items)
  // 4 AI calls at the same time.
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let batch; (batch = queue.shift()); ) {
        for (let attempt = 1; ; attempt++) {
          try {
            for (const [id, p] of await checkBatch(batch)) results.set(id, p)
            break
          } catch (e) {
            if (attempt === 3) throw e
          }
        }
        console.log(`${results.size}/${items.length}`)
      }
    }),
  )
  const problems = items.filter((i) => results.get(i.id).length)
  const sets = [...new Set(items.map((i) => i.set))]
  const md = [
    '# AI check report: existing content',
    '',
    `Made by \`node scripts/ai-check-content.mjs\` on ${new Date().toISOString().slice(0, 10)} (issue #132). The AI judge read every item. Do not edit by hand. Each real problem becomes its own issue.`,
    '',
    '| Content set | Items checked | Items with a problem |',
    '| --- | --- | --- |',
    ...sets.map((s) => `| ${s} | ${items.filter((i) => i.set === s).length} | ${problems.filter((i) => i.set === s).length} |`),
    '',
    '## Problems',
    '',
    '| Item | Problem |',
    '| --- | --- |',
    ...problems.flatMap((i) => results.get(i.id).map((p) => `| ${i.id} | ${cell(p)} |`)),
    '',
    '## Items checked without a problem',
    '',
    items.filter((i) => !results.get(i.id).length).map((i) => i.id).join('\n'),
    '',
  ]
  writeFileSync(join(root, 'scripts', 'content-check-report.md'), md.join('\n'))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
