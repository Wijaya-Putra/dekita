// Builds the JMdict Word data (issue #22, ADR 0003).
//   node scripts/build-words.mjs
// - Every JMdict verb and adjective that is not archaic, obsolete or rare becomes a Word.
// - data/words.json is the hand-curated data. It wins: a JMdict entry that a curated Word matches gives no new Word.
//   The script only sets `common`, `sasou` and `phrase` on each curated Word.
// - New Words go to data/jmdict-common.json (Common Words) and data/jmdict-uncommon.json. Never edit them by hand.
// - data/jmdict-meanings.json holds every meaning of each Word (one string per JMdict sense), for the Dictionary only.
// - data/moved-words.json holds the key of each JMdict Word that a curated Word took over, so that its old link still works.
// Writes those files and scripts/word-build-report.md. The same input gives the same output.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ACCEPT, candidatesFor, indexEntries, JMDICT_VERSION, loadJmdict, suruMeaning } from './check-words.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const wordsPath = join(root, 'data', 'words.json')
const commonPath = join(root, 'data', 'jmdict-common.json')
const uncommonPath = join(root, 'data', 'jmdict-uncommon.json')
const meaningsPath = join(root, 'data', 'jmdict-meanings.json')
const movedPath = join(root, 'data', 'moved-words.json')
const reportPath = join(root, 'scripts', 'word-build-report.md')
const suruMeaningsPath = join(root, 'scripts', 'suru-meanings.json')

/** The Verb Group of a new Word for each JMdict part-of-speech tag. A tag that is not here is not supported for a new Word. */
const GROUP_OF_TAG = {
  v5k: 'godan', v5g: 'godan', v5s: 'godan', v5t: 'godan', v5n: 'godan', v5b: 'godan', v5m: 'godan', v5r: 'godan', v5u: 'godan',
  v1: 'ichidan', 'v5u-s': 'tou', v5aru: 'honorific', vz: 'zuru', vs: 'suru', 'vs-i': 'suru', 'adj-i': 'i-adjective', 'adj-na': 'na-adjective',
}
const OLD = ['arch', 'obs', 'rare']
/** Spelling tags: irregular, outdated, rare or search-only kanji / kana. */
const BAD_SPELLING = ['iK', 'oK', 'rK', 'sK', 'ik', 'ok', 'rk', 'sk']

const isVerbOrAdjective = (tag) => /^v(?![it]$)/.test(tag) || /^adj-(i|ix|na|ku|shiku|nari|kari)$/.test(tag)
/** One meaning for each sense: its glosses, joined. */
const meaningsOf = (senses) => [...new Set(senses.map((s) => s.gloss.map((g) => g.text).join('; ')))]
/** The senses for the Word's own kanji and reading: 上る is "to be promoted", 登る is not. Every sense when that leaves none. */
function ownSenses(entry, senses, texts, readings) {
  const fits = (limits, forms) => limits.includes('*') || forms.some((form) => limits.includes(form))
  const inKanji = entry.kanji.some((k) => texts.includes(k.text))
  const own = senses.filter((s) => (!inKanji || fits(s.appliesToKanji, texts)) && fits(s.appliesToKana, readings))
  return own.length > 0 ? own : senses
}
const isCommon = (entry) => [...entry.kanji, ...entry.kana].some((s) => s.common)
export const goodSpelling = (s) => !s.tags.some((tag) => BAD_SPELLING.includes(tag))
/** 無い after a particle or くない is a word of its own (意気地のない), also when JMdict lists no spelling with 無い. しがない is one word. */
const OWN_NAI = /((?<!^し)が|[のもはでく]|じゃ|しか|までに|かつて|二度|相違|数限り|半端|危なげ|屈託)ない$/
/**
 * True for an い-adjective that ends in the word 無い or 良い, so そう needs さ: 仕方なさそう, 程よさそう.
 * In 少ない and 危ない, ない is only the ending: 少なそう. JMdict tells them apart: it has the spelling 仕方無い, but not 少無い.
 */
export function takesSa(entry, text) {
  const spelled = (end) => entry.kanji.some((k) => k.text.endsWith(end))
  return (/(ない|無い)$/.test(text) && (spelled('無い') || OWN_NAI.test(text))) || (/[よ良好]い$/.test(text) && spelled('良い'))
}
/** A particle after a noun: 間に合う, 肌で感じる. Not the に and で inside one verb: 死に絶える, 撫で上げる. */
const PARTICLE = /を|\p{Script=Han}(と|へ|(?<!死)に|(?<![撫茹出])で)\p{Script=Han}/u
/** True for a verb phrase. お〜になる does not fit it: お風邪をひきになる is wrong. */
export function isPhrase(senses, text) {
  return senses.every((s) => s.partOfSpeech.includes('exp')) || PARTICLE.test(text)
}
/** The Verb Groups with a rule that puts お in front of the Word. */
const PREFIX_GROUPS = ['godan', 'ichidan']
function groupOf(tag, text) {
  // vs-i marks a whole verb (…する); without する in the spelling the suru rules cannot apply.
  if (tag === 'vs-i' && !text.endsWith('する')) return undefined
  // 見っともいい is adj-i in JMdict, but it ends in the word いい: 見っとも良くない.
  if (tag === 'adj-i' && text.endsWith('いい')) return 'ii'
  return GROUP_OF_TAG[tag]
}

function makeWord(entry, group, spelling, kana, senses, suruMeanings) {
  const glosses = senses[0].gloss.slice(0, 3).map((g) => g.text).join('; ')
  let word = spelling.text
  let dictionary = word
  let reading = kana.text
  if (group === 'suru') {
    word = word.replace(/する$/, '')
    dictionary = word + 'する'
    reading = reading.replace(/する$/, '') + 'する'
  } else if (group === 'na-adjective') {
    word = dictionary = word + 'だ'
    reading += 'だ'
  }
  const meaning = (group === 'suru' && suruMeaning(word, [{ ...entry, sense: senses }], suruMeanings)) || glosses
  const sasou = group === 'i-adjective' && takesSa(entry, dictionary) ? { sasou: true } : {}
  const phrase = PREFIX_GROUPS.includes(group) && isPhrase(senses, dictionary) ? { phrase: true } : {}
  return { group, dictionary, meaning, reading, word, common: isCommon(entry), ...sasou, ...phrase, jmdict: entry.id, sentences: [], tags: [], notes: [] }
}

/**
 * Pure: the new Words from the JMdict entries, keyed by Word key, in JMdict order.
 * previous is the last output: a Word keeps its key from there, so a key never changes.
 * moved is the last map of old key -> curated key, for the Words of earlier outputs that a curated Word took over.
 */
export function buildWords({ entries, curated, previous, moved = {}, suruMeanings }) {
  const byText = indexEntries(entries)
  /** JMdict entry and Verb Group -> the first curated Word for it. */
  const covered = new Map()
  const curatedCommon = {}
  const curatedSasou = new Set()
  const curatedPhrase = new Set()
  const meanings = {}
  for (const [key, word] of Object.entries(curated)) {
    const matches = candidatesFor(word, byText)
    const withStem = (form) => [form, form.replace(/(する|だ)$/, '')]
    const senses = matches.flatMap((entry) => {
      const all = entry.sense.filter((s) => s.partOfSpeech.some((tag) => ACCEPT[word.group]?.includes(tag)) && !s.misc.some((m) => OLD.includes(m)))
      return ownSenses(entry, all, withStem(word.dictionary), withStem(word.reading))
    })
    if (senses.length > 0) meanings[key] = meaningsOf(senses)
    // No match (the copula, an unverified Word): JMdict says nothing, so the Word stays in the default Quiz Pool.
    if (matches.length > 0) curatedCommon[key] = matches.some(isCommon)
    if (word.group === 'i-adjective' && matches.some((entry) => takesSa(entry, word.dictionary))) curatedSasou.add(key)
    if (PREFIX_GROUPS.includes(word.group) && senses.length > 0 && isPhrase(senses, word.dictionary)) curatedPhrase.add(key)
    for (const entry of matches) {
      for (const tag of ACCEPT[word.group] ?? []) {
        const id = `${entry.id}:${GROUP_OF_TAG[tag]}`
        if (GROUP_OF_TAG[tag] && !covered.has(id)) covered.set(id, key)
      }
    }
  }

  const candidates = []
  const skipped = []
  for (const entry of entries) {
    const verbSenses = entry.sense.filter((s) => s.partOfSpeech.some(isVerbOrAdjective))
    if (verbSenses.length === 0) continue
    const text = (entry.kanji[0] ?? entry.kana[0]).text
    const skip = (reason) => skipped.push({ id: entry.id, text, reason })
    const senses = verbSenses.filter((s) => !s.misc.some((m) => OLD.includes(m)))
    if (senses.length === 0) {
      skip('archaic, obsolete or rare')
      continue
    }
    const spelling = entry.kanji.find(goodSpelling) ?? entry.kana.find(goodSpelling)
    const kana = entry.kana.find((k) => goodSpelling(k) && (k.appliesToKanji.includes('*') || k.appliesToKanji.includes(spelling?.text) || k === spelling))
    if (!spelling || !kana) {
      skip('only rare, outdated or irregular spellings')
      continue
    }
    const tags = [...new Set(senses.flatMap((s) => s.partOfSpeech).filter(isVerbOrAdjective))]
    const groups = [...new Set(tags.map((tag) => groupOf(tag, spelling.text)).filter(Boolean))]
    if (groups.length === 0) {
      skip(`Verb Group not supported for a new Word: ${tags.join(', ')}`)
      continue
    }
    for (const group of groups) {
      if (covered.has(`${entry.id}:${group}`)) continue
      const groupSenses = ownSenses(entry, senses.filter((s) => s.partOfSpeech.some((tag) => groupOf(tag, spelling.text) === group)), [spelling.text], [kana.text])
      candidates.push({ id: `${entry.id}:${group}`, kana: kana.text, word: makeWord(entry, group, spelling, kana, groupSenses, suruMeanings), meanings: meaningsOf(groupSenses) })
    }
  }

  const previousKey = new Map(Object.entries(previous).map(([key, word]) => [`${word.jmdict}:${word.group}`, key]))
  const taken = new Set(Object.keys(curated))
  for (const c of candidates) {
    const key = previousKey.get(c.id)
    if (key && !taken.has(key)) taken.add((c.key = key))
  }
  for (const c of candidates) {
    if (c.key) continue
    const key = c.word.word
    if (!taken.has(key)) {
      taken.add((c.key = key))
      continue
    }
    const newKey = `${key}(${c.kana})`
    if (taken.has(newKey)) {
      skipped.push({ id: c.word.jmdict, text: key, reason: `key collision: ${newKey} is already a key` })
      continue
    }
    taken.add((c.key = newKey))
  }

  const words = {}
  for (const c of candidates) {
    if (!c.key) continue
    words[c.key] = c.word
    meanings[c.key] = c.meanings
  }
  const collisions = candidates.filter((c) => c.key && c.key !== c.word.word).map((c) => ({ key: c.word.word, newKey: c.key }))
  const takenOver = Object.entries(previous).map(([key, word]) => [key, covered.get(`${word.jmdict}:${word.group}`)])
  const allMoved = Object.fromEntries([...Object.entries(moved), ...takenOver].filter(([key, target]) => target && !words[key] && !curated[key]))
  return { words, meanings, curatedCommon, curatedSasou, curatedPhrase, moved: allMoved, skipped, collisions }
}

const readJson = (path) => (existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {})
/** One Word per line: small, and each change is one line in a diff. */
const writeWords = (path, words) => writeFileSync(path, `{\n${Object.entries(words).map(([key, word]) => `${JSON.stringify(key)}:${JSON.stringify(word)}`).join(',\n')}\n}\n`)

function main() {
  const jmdict = loadJmdict()
  const raw = readFileSync(wordsPath, 'utf8')
  const curated = JSON.parse(raw)
  const previous = { ...readJson(commonPath), ...readJson(uncommonPath) }
  const { words, meanings, curatedCommon, curatedSasou, curatedPhrase, moved, skipped, collisions } = buildWords({
    entries: jmdict.words,
    curated,
    previous,
    moved: readJson(movedPath),
    suruMeanings: readJson(suruMeaningsPath),
  })

  for (const [key, word] of Object.entries(curated)) {
    if (key in curatedCommon) word.common = curatedCommon[key]
    else delete word.common
    for (const [field, keys] of [['sasou', curatedSasou], ['phrase', curatedPhrase]]) {
      if (keys.has(key)) word[field] = true
      else delete word[field]
    }
  }
  const eol = raw.includes('\r\n') ? '\r\n' : '\n'
  writeFileSync(wordsPath, JSON.stringify(curated, null, 4).replace(/\n/g, eol) + (raw.endsWith('\n') ? eol : ''))

  const entries = Object.entries(words)
  writeWords(commonPath, Object.fromEntries(entries.filter(([, w]) => w.common)))
  writeWords(uncommonPath, Object.fromEntries(entries.filter(([, w]) => !w.common)))
  writeWords(meaningsPath, meanings)
  writeWords(movedPath, moved)

  const added = Object.keys(words).filter((key) => !previous[key])
  const removed = Object.keys(previous).filter((key) => !words[key])
  const byGroup = {}
  for (const [, w] of entries) byGroup[w.group] = (byGroup[w.group] ?? 0) + 1
  writeFileSync(
    reportPath,
    [
      '# Word build from JMdict',
      '',
      `Made by \`node scripts/build-words.mjs\` from JMdict ${jmdict.dictDate} (jmdict-simplified ${JMDICT_VERSION}). Do not edit by hand.`,
      '',
      `${entries.length} JMdict Words (${entries.filter(([, w]) => w.common).length} Common Words), ${Object.values(curatedCommon).filter(Boolean).length} of ${Object.keys(curated).length} curated Words are Common Words (${Object.keys(curated).length - Object.keys(curatedCommon).length} have no JMdict match). ${skipped.length} skipped, ${collisions.length} key collisions.`,
      '',
      '| Verb Group | Words |',
      '|---|---|',
      ...Object.entries(byGroup).map(([group, n]) => `| ${group} | ${n} |`),
      '',
      `## Words added (${added.length})`,
      '',
      ...added.map((key) => `- ${key}`),
      '',
      `## Words removed (${removed.length})`,
      '',
      ...removed.map((key) => `- ${key}`),
      '',
      `## Words skipped (${skipped.length})`,
      '',
      '| JMdict ID | Spelling | Reason |',
      '|---|---|---|',
      ...skipped.map((s) => `| ${s.id} | ${s.text} | ${s.reason} |`),
      '',
      `## Key collisions (${collisions.length})`,
      '',
      'The spelling was already a key, so the new Word has its reading in the key.',
      '',
      '| Spelling | Key |',
      '|---|---|',
      ...collisions.map((c) => `| ${c.key} | ${c.newKey} |`),
      '',
    ].join('\n'),
  )
  console.log(`${entries.length} Words, ${added.length} added, ${removed.length} removed, ${skipped.length} skipped, ${collisions.length} key collisions. See ${reportPath}`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main()
