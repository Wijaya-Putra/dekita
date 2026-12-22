// Sorts the entries of the JLPT word lists that can be な-adjectives (issue #184): which of them are, and which are really nouns or adverbs.
//   node scripts/jlpt-words.mjs   (uses the cached JMdict and Tatoeba export; downloads the lists once)
// JMdict tags many nouns as な-adjectives (大人, 黄色), so an entry must have 2 of these 3 sources (isNaAdjective):
//   1. JMdict gives な-adjective as the first part of speech of the first meaning.
//   2. IPADIC, the dictionary of kuromoji, has the word as the stem of a な-adjective (形容動詞語幹).
//   3. At least 2 native Tatoeba sentences have the word before な and a noun.
// Left out all the same: a word that the sentences have with の and not with な, and a rare reading of a common spelling (上手 as うわて).
// Writes scripts/jlpt-word-report.md: each entry with its evidence, and the ones that data/words.json still lacks.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { download, lines, loadTrust } from './build-sentences.mjs'
import { candidatesFor, indexEntries, loadJmdict } from './check-words.mjs'
import { makeTokenizer } from './reading.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const cacheDir = join(root, 'scripts', '.cache', 'openjlpt')
const reportPath = join(root, 'scripts', 'jlpt-word-report.md')
// Pinned so that each run reads the same lists.
const OPENJLPT_COMMIT = '0d1d3410bec90bd4098a7c72de820543cb4f707c'
/** Easiest first: an entry that is in more than one list gets the easiest level. */
const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1']
const BAD_SPELLING = ['iK', 'oK', 'rK', 'sK', 'ik', 'ok', 'rk', 'sk']
/** One sentence can be a slip or a wrong reading of kuromoji. */
const MIN_SENTENCES = 2

/** evidence: { jmdictFirst, ipadic, na, no }; na and no are the numbers of sentences with な and の before a noun. */
export function isNaAdjective({ jmdictFirst, ipadic, na, no }) {
  const inSentences = na >= MIN_SENTENCES
  if (!inSentences && no > na) return false
  return [jmdictFirst, ipadic, inSentences].filter(Boolean).length >= 2
}

/** What the tokens after a word make of it: 'na' in 元気な人, 'no' in 大人の人, or null. In 元気なので and 元気なのだ, な does not describe a noun. */
export function markAfter([first, second]) {
  if (!second || ['助詞', '助動詞', '記号'].includes(second.pos) || ['の', 'ん'].includes(second.surface_form)) return null
  return { な: 'na', の: 'no' }[first.surface_form] ?? null
}

const isCommon = (entry) => [...entry.kanji, ...entry.kana].some((s) => s.common)

/** True for an entry that is no Common Word, when another entry has one of these spellings: 華奢 is きゃしゃ, seldom かしゃ. A question would look the same for both. */
export function isRareReading(entry, spellings, byText) {
  return !isCommon(entry) && spellings.some((text) => (byText.get(text) ?? []).some((other) => other.id !== entry.id))
}

// ---- The build ----

/** The rows of the vocabulary lists: { word, reading, level, jmdict_id }. */
function loadLists() {
  mkdirSync(cacheDir, { recursive: true })
  return LEVELS.flatMap((level) => {
    const file = join(cacheDir, `${level.toLowerCase()}.json`)
    if (!existsSync(file)) {
      // A download that stops half-way must not look like a whole list.
      execFileSync('curl', ['-sSfL', '--compressed', '-o', `${file}.part`, `https://raw.githubusercontent.com/evanclan/OpenJLPT/${OPENJLPT_COMMIT}/data/json/vocab/${level.toLowerCase()}.json`], { stdio: 'inherit' })
      renameSync(`${file}.part`, file)
    }
    return JSON.parse(readFileSync(file, 'utf8'))
  })
}

/** A word inside a longer noun is not the word itself: 不|安定, 安全|保障. */
const isInsideNoun = (previous) => previous?.pos === '接頭詞' || (previous?.pos === '名詞' && !['副詞可能', '代名詞', '非自立'].includes(previous.pos_detail_1))

/** Adds to each row the numbers of native sentences that use it before な and の. */
async function countUses(rows, tokenize) {
  const bySpelling = new Map()
  for (const row of rows) for (const text of row.searched) (bySpelling.get(text) ?? bySpelling.set(text, []).get(text)).push(row)
  const maxLength = Math.max(...[...bySpelling.keys()].map((text) => text.length))
  // Only these sentences can count, and kuromoji is slow.
  const canCount = (text) => [...text.matchAll(/[なの]/g)].some(({ index }) => Array.from({ length: Math.min(index, maxLength) }, (_, n) => text.slice(index - n - 1, index)).some((before) => bySpelling.has(before)))
  const trust = await loadTrust()
  for await (const line of lines('jpn')) {
    const [id, , text, user] = line.split('\t')
    if (trust.reason({ id: Number(id), user }) || !canCount(text)) continue
    const tokens = tokenize(text)
    for (let i = 0; i < tokens.length; i++) {
      let spelled = ''
      let last = -1
      let word
      for (let j = i; j < tokens.length && spelled.length < maxLength; j++) {
        spelled += tokens[j].surface_form
        if (bySpelling.has(spelled)) [last, word] = [j, spelled]
      }
      if (!word) continue
      const use = isInsideNoun(tokens[i - 1]) ? null : markAfter(tokens.slice(last + 1, last + 3))
      if (use) for (const row of bySpelling.get(word)) row[use]++
      i = last
    }
  }
}

async function main() {
  download(false)
  const jmdict = loadJmdict().words
  const byId = new Map(jmdict.map((entry) => [entry.id, entry]))
  const byText = indexEntries(jmdict)
  const words = JSON.parse(readFileSync(join(root, 'data', 'words.json'), 'utf8'))
  /** JMdict ID -> the curated な-adjective. */
  const curated = new Map(Object.entries(words).filter(([, w]) => w.group === 'na-adjective').flatMap(([key, w]) => candidatesFor(w, byText).map((entry) => [entry.id, { key, ...w }])))

  const rows = new Map()
  for (const { word, reading, level, jmdict_id: id } of loadLists()) {
    const entry = byId.get(String(id))
    if (!entry?.sense.some((s) => s.partOfSpeech.includes('adj-na'))) continue
    const row = rows.get(entry.id)
    if (row) row.listed.push(word)
    else rows.set(entry.id, { entry, level, reading, listed: [word], na: 0, no: 0 })
  }

  const tokenize = await makeTokenizer()
  const good = (list) => list.filter((s) => !s.tags.some((tag) => BAD_SPELLING.includes(tag))).map((s) => s.text)
  for (const row of rows.values()) {
    const { entry } = row
    const [kanji, kana] = [good(entry.kanji), good(entry.kana)]
    const kanaToo = kanji.length === 0 || entry.sense.some((s) => s.misc.includes('uk'))
    row.searched = [...kanji, ...(kanaToo ? kana : [])]
    row.shown = kanji.length === 0 || entry.sense[0].misc.includes('uk') ? kana[0] : kanji[0]
    row.jmdictFirst = entry.sense[0].partOfSpeech[0] === 'adj-na'
    const tokens = tokenize(`${row.shown}な人`)
    const stem = tokens[tokens.findIndex((t) => t.surface_form === 'な') - 1]
    // 積極的 is 積極 + 的 in IPADIC.
    row.ipadic = stem?.pos_detail_1 === '形容動詞語幹' || (stem?.pos_detail_2 === '形容動詞語幹' && row.shown.length > stem.surface_form.length)
    row.rare = isRareReading(entry, row.listed, byText)
  }
  await countUses([...rows.values()], tokenize)

  const all = [...rows.values()]
  const passed = all.filter((row) => isNaAdjective(row) && !row.rare)
  const left = all.filter((row) => !passed.includes(row))
  const missing = passed.filter((row) => !curated.has(row.entry.id))
  const line = (row) => {
    const site = curated.get(row.entry.id)
    return `| ${row.level} | ${row.shown} | ${row.reading} | ${row.jmdictFirst ? 'yes' : row.entry.sense[0].partOfSpeech[0]} | ${row.ipadic ? 'yes' : 'no'} | ${row.na} | ${row.no} | ${site ? `${site.key} (${site.level})` : '-'}${row.rare ? ' rare reading' : ''} |`
  }
  const table = (list) => ['| JLPT Level | Word | Reading | JMdict: な-adjective first | IPADIC: な-adjective | Sentences with な | Sentences with の | On the site |', '|---|---|---|---|---|---|---|---|', ...list.map(line), '']
  writeFileSync(
    reportPath,
    [
      '# な-adjectives of the JLPT word lists',
      '',
      `Made by \`node scripts/jlpt-words.mjs\` from the lists of OpenJLPT (commit ${OPENJLPT_COMMIT.slice(0, 7)}). Do not edit by hand. The rule is at the top of the script.`,
      '',
      `${all.length} entries can be な-adjectives in JMdict. ${passed.length} pass the rule and ${left.length} are left out.`,
      '',
      `## Pass, but not in data/words.json (${missing.length})`,
      '',
      ...table(missing),
      `## Left out (${left.length})`,
      '',
      ...table(left),
      `## Pass (${passed.length})`,
      '',
      ...table(passed),
    ].join('\n'),
  )
  console.log(`${all.length} entries: ${passed.length} な-adjectives, ${left.length} left out, ${missing.length} not in data/words.json. See ${reportPath}`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
