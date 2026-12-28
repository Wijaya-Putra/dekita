// What the AI checks of ADR 0006 share: the `claude` call, a judge that gives a verdict on many items in one call, and the file with the results.
// The scripts that use it say what an item is, what the AI is asked, and what ships: ai-check, say-it-check, interchangeable, english-phrases and meanings-check.
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'

export const JUDGE_MODEL = process.env.SAY_IT_MODEL ?? 'opus'
export const EFFORT = process.env.SAY_IT_EFFORT ?? 'low'

/** Every fault that a judge can report. The rules of a check say which of them it uses. */
export const FAULTS = ['japanese', 'english', 'reading', 'pattern', 'style', 'words', 'unsuitable', 'level']
const VERDICTS = { type: 'object', properties: { verdicts: { type: 'array', items: { type: 'string' } } }, required: ['verdicts'] }

export class UsageLimit extends Error {}

/** Asks a new headless Claude Code session without tools, settings or project files, so each answer is separate and cheap. Without an effort, the one of the model. */
export function askClaude(prompt, { system, schema, model, effort }) {
  const args = ['-p', '--model', model, ...(effort ? ['--effort', effort] : []), '--tools', '', '--strict-mcp-config', '--disable-slash-commands', '--setting-sources', '', '--no-session-persistence', '--output-format', 'json', '--json-schema', JSON.stringify(schema), '--system-prompt', system]
  return new Promise((done, reject) => {
    // A temp folder as the working folder: no CLAUDE.md of this repo reaches the AI.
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

/** Asks the judge for its verdicts, or with another schema for something else. */
export const askJudge = (prompt, { system, schema = VERDICTS, model = JUDGE_MODEL }) => askClaude(prompt, { system, schema, model, effort: EFFORT })

// ---- The stored results: { [hash]: { key, by, faults?, why? } } ----

/** The hash of what the AI sees of an item. */
export const hashOf = (content) => createHash('sha256').update(JSON.stringify(content)).digest('hex').slice(0, 16)

export const readStore = (path) => (existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {})

export function writeStore(path, store) {
  const rows = Object.entries(store).sort(([a, x], [b, y]) => (x.key < y.key ? -1 : x.key > y.key ? 1 : a < b ? -1 : 1))
  // One result per line: a readable diff.
  writeFileSync(path, `{\n${rows.map(([hash, result]) => `${JSON.stringify(hash)}:${JSON.stringify(result)}`).join(',\n')}\n}\n`)
}

export const isPassed = ({ hash }, store) => !!store[hash] && !store[hash].faults

/** A text for a cell of a table in a report. */
export const cell = (text) => String(text).replace(/\|/g, '/').replace(/\n/g, ' ')

// ---- The check ----

/** "3 english, words: The reason." → [3, { faults, why }]; "3 ok" → [3, {}]; null when it cannot be read. */
function readVerdict(text) {
  const [, n, ok, faults, why] = /^(\d+)\.? (?:(ok)\.?|([a-z, ]+): ?(.*))$/s.exec(text.trim()) ?? []
  if (ok) return [Number(n), {}]
  const names = faults?.split(',').map((f) => f.trim())
  return names?.every((f) => FAULTS.includes(f)) ? [Number(n), { faults: names, why }] : null
}

/**
 * Checks the items { hash, key, ... } without a stored result, `size` in one call and `atOnce` calls at the same time, and saves after each call.
 * Any failed call stops the run: the results so far stay, and nothing is asked again. Returns { checked, left, stopped }.
 */
export async function judgeAll(items, store, { ask, prompt, size, atOnce = 3, by = JUDGE_MODEL, save }) {
  const open = items.filter(({ hash }) => !store[hash])
  const queue = Array.from({ length: Math.ceil(open.length / size) }, (_, i) => open.slice(i * size, (i + 1) * size))
  let checked = 0
  let stopped = null
  const work = async () => {
    for (let batch; !stopped && (batch = queue.shift()); ) {
      try {
        const { verdicts } = await ask(prompt(batch))
        for (const verdict of verdicts.map(readVerdict)) {
          const item = verdict && batch[verdict[0] - 1]
          if (!item || store[item.hash]) continue
          store[item.hash] = { key: item.key, by, ...verdict[1] }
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

/** Says how a run ended. An unfinished one makes the command fail. */
export function endRun({ checked, left, stopped }) {
  console.log(`Checked ${checked}; ${left} left.${stopped ? ` Stopped: ${stopped}` : ''}`)
  if (left) process.exitCode = 1
}
