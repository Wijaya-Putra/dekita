// Sorts the entries of the JLPT word lists that can be な-adjectives (issue #184) or する verbs (issue #185): which of them are, and which are really nouns or adverbs.
//   node scripts/jlpt-words.mjs   (uses the cached JMdict and Tatoeba export; downloads the lists once)
// JMdict tags many nouns as な-adjectives (大人, 黄色), so a な-adjective must have 2 of these 3 sources (isNaAdjective):
//   1. JMdict gives な-adjective as the first part of speech of the first meaning.
//   2. IPADIC, the dictionary of kuromoji, has the word as the stem of a な-adjective (形容動詞語幹).
//   3. At least 2 native Tatoeba sentences have the word before な and a noun.
// A する verb (isSuruVerb) needs 2 native sentences that have the word before する, or both dictionaries: する in the first meaning of JMdict, and サ変接続 in IPADIC.
// Left out all the same: a word that the sentences have with の and not with な, a rare reading of a common spelling (上手 as うわて), and an old spelling of another Word.
// Writes scripts/jlpt-word-report.md: each entry with its evidence, and the ones that data/words.json still lacks.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { goodSpelling } from './build-words.mjs'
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
/** One sentence can be a slip or a wrong reading of kuromoji. */
const MIN_SENTENCES = 2

/** The reason why a word is no な-adjective, or null. evidence: { jmdictFirst, ipadic, na, no }; na and no are the numbers of sentences with な and の before a noun. */
export function whyNoNaAdjective({ jmdictFirst, ipadic, na, no }) {
  const inSentences = na >= MIN_SENTENCES
  if (!inSentences && no > na) return 'the sentences have の, not な'
  return [jmdictFirst, ipadic, inSentences].filter(Boolean).length >= 2 ? null : 'fewer than 2 of the 3 sources'
}
export const isNaAdjective = (evidence) => whyNoNaAdjective(evidence) === null

/** The reason why a word is no する verb, or null. evidence: { jmdictFirst, ipadic, suru }; suru is the number of sentences with する. The dictionaries call はっきり an adverb, so the sentences alone are enough. */
export const whyNoSuruVerb = ({ jmdictFirst, ipadic, suru }) => (suru >= MIN_SENTENCES || (jmdictFirst && ipadic) ? null : 'fewer than 2 sentences with する, and not in both dictionaries')
export const isSuruVerb = (evidence) => whyNoSuruVerb(evidence) === null

/** What the tokens after a word make of it: 'na' in 元気な人, 'no' in 大人の人, 'suru' in 勉強した, or null. In 元気なので and 元気なのだ, な does not describe a noun. */
export function markAfter([first, second]) {
  if (['する', 'できる', '出来る'].includes(first?.basic_form)) return 'suru'
  if (!second || ['助詞', '助動詞', '記号'].includes(second.pos) || ['の', 'ん'].includes(second.surface_form)) return null
  return { な: 'na', の: 'no' }[first.surface_form] ?? null
}

/** Entries that are left out by hand, with the reason. */
const LEFT_OUT = {
  含嗽: 'an old spelling of うがい, which is on the site',
  節倹: 'an error in the list: its せっけん is 石鹸 (soap), a noun',
  下番: 'an error in the list: its かばん is 鞄 (bag), a noun',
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

/** Adds to each row the numbers of native sentences that use it before な, の and する. */
async function countUses(rows, tokenize) {
  const bySpelling = new Map()
  for (const row of rows) for (const text of row.searched) (bySpelling.get(text) ?? bySpelling.set(text, []).get(text)).push(row)
  const maxLength = Math.max(...[...bySpelling.keys()].map((text) => text.length))
  // Only these sentences can count, and kuromoji is slow.
  const canCount = (text) => [...text.matchAll(/[なのしすさせで出]/g)].some(({ index }) => Array.from({ length: Math.min(index, maxLength) }, (_, n) => text.slice(index - n - 1, index)).some((before) => bySpelling.has(before)))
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

const KINDS = [
  {
    name: 'な-adjectives',
    tag: 'adj-na',
    groups: ['na-adjective'],
    whyNot: whyNoNaAdjective,
    jmdictFirst: (tags) => tags[0] === 'adj-na',
    // 積極的 is 積極 + 的 in IPADIC.
    ipadic: (tokens) => tokens.at(-1)?.pos_detail_1 === '形容動詞語幹' || (tokens.length > 1 && tokens.at(-1).pos_detail_2 === '形容動詞語幹'),
    marks: { な: 'na', の: 'no' },
  },
  {
    name: 'する verbs',
    tag: 'vs',
    groups: ['suru', 'aisuru'],
    whyNot: whyNoSuruVerb,
    // A する verb is a noun or an adverb first: the tag is never the first one.
    jmdictFirst: (tags) => tags.includes('vs'),
    ipadic: (tokens) => tokens.length === 1 && tokens[0].pos_detail_1 === 'サ変接続',
    marks: { する: 'suru' },
  },
]

/** JMdict ID -> the curated Word of these Verb Groups. ～感 is 共感する too, but without a JLPT Level. */
const curatedIds = (words, groups, byText) => new Map(Object.entries(words).filter(([, w]) => w.level && groups.includes(w.group)).flatMap(([key, w]) => candidatesFor(w, byText).map((entry) => [entry.id, { key, ...w }])))

/** The part of the report for one kind of Word: { lines, summary }. */
function section({ name, tag, whyNot, jmdictFirst, ipadic, marks }, rows, curated) {
  const all = rows
    .filter((row) => row.entry.sense.some((s) => s.partOfSpeech.includes(tag)))
    .map((row) => ({ ...row, jmdictFirst: jmdictFirst(row.entry.sense[0].partOfSpeech), ipadic: ipadic(row.tokens) }))
    .map((row) => ({ ...row, reason: row.leftOut ?? whyNot(row) }))
  const passed = all.filter((row) => !row.reason)
  const left = all.filter((row) => row.reason)
  const missing = passed.filter((row) => !curated.has(row.entry.id))
  const line = (row) => {
    const site = curated.get(row.entry.id)
    return `| ${[row.level, row.shown, row.reading, row.jmdictFirst ? 'yes' : 'no', row.ipadic ? 'yes' : 'no', ...Object.values(marks).map((mark) => row[mark]), site ? `${site.key} (${site.level})` : '-', ...(row.reason ? [row.reason] : [])].join(' | ')} |`
  }
  const head = ['JLPT Level', 'Word', 'Reading', 'JMdict says so first', 'IPADIC says so', ...Object.keys(marks).map((text) => `Sentences with ${text}`), 'On the site']
  const table = (list, columns = head) => [`| ${columns.join(' | ')} |`, `|${'---|'.repeat(columns.length)}`, ...list.map(line), '']
  const otherLevel = passed.filter((row) => curated.has(row.entry.id) && curated.get(row.entry.id).level !== row.level)
  const parts = [['Pass, but not in data/words.json', missing], ['Pass, but with another level on the site', otherLevel], ['Left out', left, [...head, 'Why']], ['Pass', passed]]
  return {
    lines: [`## ${name}`, '', `${all.length} entries can be ${name} in JMdict. ${passed.length} pass the rule and ${left.length} are left out.`, '', ...parts.flatMap(([title, list, columns]) => [`### ${title} (${list.length})`, '', ...table(list, columns)])],
    summary: `${all.length} entries: ${passed.length} ${name}, ${left.length} left out, ${missing.length} not in data/words.json.`,
  }
}

async function main() {
  download(false)
  const jmdict = loadJmdict().words
  const byId = new Map(jmdict.map((entry) => [entry.id, entry]))
  const byText = indexEntries(jmdict)
  const words = JSON.parse(readFileSync(join(root, 'data', 'words.json'), 'utf8'))
  const rows = new Map()
  for (const { word, reading, level, jmdict_id: id } of loadLists()) {
    const entry = byId.get(String(id))
    if (!entry?.sense.some((s) => KINDS.some((kind) => s.partOfSpeech.includes(kind.tag)))) continue
    const row = rows.get(entry.id)
    // The lists have けんかする and also けんか.
    if (row) row.listed.push(word.replace(/する$/, ''))
    else rows.set(entry.id, { entry, level, reading: reading.replace(/する$/, ''), listed: [word.replace(/する$/, '')], na: 0, no: 0, suru: 0 })
  }

  const tokenize = await makeTokenizer()
  const good = (list) => list.filter(goodSpelling).map((s) => s.text)
  for (const row of rows.values()) {
    const { entry } = row
    const [kanji, kana] = [good(entry.kanji), good(entry.kana)]
    const kanaToo = kanji.length === 0 || entry.sense.some((s) => s.misc.includes('uk'))
    row.searched = [...kanji, ...(kanaToo ? kana : [])]
    row.shown = kanji.length === 0 || entry.sense[0].misc.includes('uk') ? kana[0] : kanji[0]
    const tokens = tokenize(`${row.shown}な人`)
    row.tokens = tokens.slice(0, tokens.findIndex((t) => t.surface_form === 'な'))
    row.leftOut = LEFT_OUT[row.shown] ?? (isRareReading(entry, row.listed, byText) ? 'a rare reading of a common spelling' : undefined)
  }
  await countUses([...rows.values()], tokenize)

  const sections = KINDS.map((kind) => section(kind, [...rows.values()], curatedIds(words, kind.groups, byText)))
  const intro = `Made by \`node scripts/jlpt-words.mjs\` from the lists of OpenJLPT (commit ${OPENJLPT_COMMIT.slice(0, 7)}). Do not edit by hand. The rules are at the top of the script.`
  writeFileSync(reportPath, ['# な-adjectives and する verbs of the JLPT word lists', '', intro, '', ...sections.flatMap((s) => s.lines)].join('\n'))
  console.log(`${sections.map((s) => s.summary).join('\n')}\nSee ${reportPath}`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
