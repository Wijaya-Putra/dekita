// Generates the JLPT Drill questions (issue #123): 漢字読み for N5–N1, from the Words and their native Tatoeba Example Sentences.
//   node scripts/build-jlpt.mjs
// The Distractors come from the sound grid of docs/research/jlpt-question-rules.md (4.1 A). Writes data/jlpt/<level>/kanji-reading.json.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { indexEntries, loadJmdict } from './check-words.mjs'
import { makeTokenizer, MISREAD, tokenKana, toHiragana } from './reading.mjs'

const KANJI = /[\p{Script=Han}々]/u

/**
 * { stem, stemReading, tail }: the kanji part of a Form in a sentence with its reading, and the kana after it.
 * The kanji part reads as in the dictionary form; only the okurigana change. null when the Form has no kanji part of the Word.
 */
export function targetReading(dictionary, reading, form) {
  let common = 0
  while (common < dictionary.length && dictionary.at(-1 - common) === reading.at(-1 - common) && !KANJI.test(dictionary.at(-1 - common))) common++
  const stem = dictionary.slice(0, dictionary.length - common)
  const tail = form.slice(stem.length)
  if (!KANJI.test(stem) || !form.startsWith(stem) || KANJI.test(tail)) return null
  return { stem, stemReading: reading.slice(0, reading.length - common), tail }
}

// ---- The sound grid (research 4.1 A) ----

const VOICED = { か: 'が', き: 'ぎ', く: 'ぐ', け: 'げ', こ: 'ご', さ: 'ざ', し: 'じ', す: 'ず', せ: 'ぜ', そ: 'ぞ', た: 'だ', て: 'で', と: 'ど', は: 'ば', ひ: 'び', ふ: 'ぶ', へ: 'べ', ほ: 'ぼ' }
const HALF_VOICED = { は: 'ぱ', ひ: 'ぴ', ふ: 'ぷ', へ: 'ぺ', ほ: 'ぽ' }
const UNVOICED = Object.fromEntries([...Object.entries(VOICED), ...Object.entries(HALF_VOICED)].map(([plain, voiced]) => [voiced, plain]))
const ROWS = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'らりるれろ', 'がぎぐげご', 'ざじずぜぞ', 'ばびぶべぼ', 'ぱぴぷぺぽ']
const VOWEL_OF = { ゃ: 'a', ゅ: 'u', ょ: 'o', や: 'a', ゆ: 'u', よ: 'o', わ: 'a' }
for (const row of ROWS) [...row].forEach((kana, i) => (VOWEL_OF[kana] = 'aiueo'[i]))
const YOON = { a: 'ゃ', u: 'ゅ', o: 'ょ' }
// っ stands before a k, s, t or p sound.
const DOUBLES = /^[かきくけこさしすせそたちつてとぱぴぷぺぽ]/

/** The morae of a kana string: a small ゃゅょ belongs to the kana before it. */
const morae = (kana) => [...kana].reduce((list, ch) => (/[ゃゅょぁぃぅぇぉ]/.test(ch) && list.length ? [...list.slice(0, -1), list.at(-1) + ch] : [...list, ch]), [])
// ん and っ have no vowel.
const vowel = (mora) => VOWEL_OF[mora.at(-1)] ?? ''

/** Every single sound change of mora i: { index, to, change }, where `to` replaces the mora. */
function soundEdits(list, i, stemCount) {
  const m = list[i]
  const prev = list[i - 1]
  const next = list[i + 1]
  const edits = []
  const edit = (to, change) => edits.push({ index: i, to, change: `${change} (${to === '' ? prev + m : m} → ${to === '' ? prev : to})` })
  const rest = m.slice(1)
  if (VOICED[m[0]]) edit(VOICED[m[0]] + rest, 'adds a dakuten')
  if (HALF_VOICED[m[0]]) edit(HALF_VOICED[m[0]] + rest, 'adds a handakuten')
  if (UNVOICED[m[0]]) edit(UNVOICED[m[0]] + rest, /[ぱぴぷぺぽ]/.test(m[0]) ? 'removes the handakuten' : 'removes the dakuten')
  if (prev && ((m === 'う' && /[ou]/.test(vowel(prev))) || (m === 'い' && vowel(prev) === 'e'))) edit('', 'drops the long vowel')
  // こう + ん, こう + っ or こう + い is no sound of a kanji reading.
  else if (/[ou]/.test(vowel(m)) && !/^[あいうえおんっ]/.test(next ?? '') && m !== 'う') edit(m + 'う', 'adds a long vowel')
  else if (vowel(m) === 'e' && !/^[あいうえおんっ]/.test(next ?? '') && m !== 'え') edit(m + 'い', 'adds a long vowel')
  if (/^[くきちつ]$/.test(m) && i + 1 < stemCount && DOUBLES.test(next)) edit('っ', 'adds a small っ')
  // Dropped, not made a full mora: く or つ would guess the kanji's reading (結 is けつ, not けく).
  if (m === 'っ' && next) edit('', 'drops the small っ')
  if (rest && YOON[vowel(m)] === rest) {
    const row = ROWS.find((r) => r[1] === m[0])
    if (row) edit(row['aiueo'.indexOf(vowel(m))], 'drops the small ゃゅょ')
  } else if (m.length === 1 && YOON[vowel(m)] && !/[あいうえおやゆよわ]/.test(m)) {
    const row = ROWS.find((r) => r.includes(m))
    // On-readings have きょ, しょ, りょ, ひょ and their voiced sounds; ちゃ for た is no such change.
    if (row && row[1] !== m && /[^あたなま]/.test(row[0])) edit(row[1] + YOON[vowel(m)], 'adds a small ゃゅょ')
  }
  return edits
}

/** A small seeded hash, so that the same build gives the same questions. */
export const hash = (text) => [...String(text)].reduce((h, ch) => (Math.imul(h, 31) + ch.codePointAt(0)) >>> 0, 7)

/**
 * The 漢字読み sound grid: 2 sound changes of the kanji reading, each alone and both together, so the 3 Distractors and the
 * reading make a 2 × 2 grid. A change touches the kanji part only; `tail` (the okurigana) stays. No Distractor is in
 * `forbidden`, the correct readings of the target. Returns { correct, distractors: [{ kana, changes }] }, or null when no grid fits.
 */
export function soundGrid(stemReading, tail, seed, forbidden) {
  const list = morae(stemReading + tail)
  const stemCount = morae(stemReading).length
  const edits = list.slice(0, stemCount).flatMap((_, i) => soundEdits(list, i, stemCount))
  // A small っ change needs the sound after it as it is: っ + ご is no grid cell.
  const clash = (a, b) => b.index === a.index || (a.change.includes('っ') && b.index === a.index + 1)
  const pairs = edits.flatMap((a, i) => edits.slice(i + 1).filter((b) => !clash(a, b)).map((b) => [a, b]))
  const apply = (...chosen) => list.map((m, i) => chosen.find((e) => e.index === i)?.to ?? m).join('')
  const correct = list.join('')
  for (let k = 0; k < pairs.length; k++) {
    const [a, b] = pairs[(seed + k) % pairs.length]
    const distractors = [
      { kana: apply(a), changes: [a.change] },
      { kana: apply(b), changes: [b.change] },
      { kana: apply(a, b), changes: [a.change, b.change] },
    ]
    const kana = distractors.map((d) => d.kana)
    if (new Set([correct, ...kana]).size === 4 && !kana.some((k) => forbidden.includes(k))) return { correct, distractors }
  }
  return null
}

// ---- One question ----

/** The 漢字読み instruction in the wording style of each level (research 4.1): kana and spaces at N4–N5. */
const INSTRUCTIONS = {
  N5: '＿＿＿の ことばは ひらがなで どう かきますか。1・2・3・4から いちばん いい ものを ひとつ えらんで ください。',
  N3: '＿＿＿のことばの読み方として最もよいものを、1・2・3・4から一つえらびなさい。',
  N1: '＿＿＿の言葉の読み方として最もよいものを、1・2・3・4から一つ選びなさい。',
}
INSTRUCTIONS.N4 = INSTRUCTIONS.N5
INSTRUCTIONS.N2 = INSTRUCTIONS.N1

/** Why a sentence gives no 漢字読み question. */
export const DROP = {
  form: 'the Form has no kanji part of the Word',
  compound: 'the Word is not a する verb or な-adjective of 2 or more kanji',
  twice: 'the Form occurs more than once',
  word: 'the Form is not one whole kuromoji word',
  reading: 'kuromoji reads the Form another way',
  unknown: 'kuromoji does not know a word of the sentence',
  misread: 'kuromoji reads the sentence wrongly',
  grid: 'no sound grid fits the reading',
}

// kuromoji reads these as にっぽん and はくはつ; in a learner's sentence they are にほん and しらが.
const READ_AS = { 日本: 'にほん', 白髪: 'しらが' }
export const kana = (t) => READ_AS[t.surface_form] ?? tokenKana(t)

/** The stem parts of one kuromoji token: kana as text, the kanji with their reading as ruby when a kanji is above the level. */
export function tokenParts(text, kana, easyKanji) {
  if (![...text].some((ch) => KANJI.test(ch) && !easyKanji.has(ch))) return [{ text }]
  let start = 0
  while (start < text.length && text[start] === kana[start] && !KANJI.test(text[start])) start++
  let end = 0
  while (end < text.length - start && text.at(-1 - end) === kana.at(-1 - end) && !KANJI.test(text.at(-1 - end))) end++
  const parts = [{ text: text.slice(0, start) }, { text: text.slice(start, text.length - end), ruby: kana.slice(start, kana.length - end) }, { text: text.slice(text.length - end) }]
  return parts.filter((p) => p.text)
}

/** Joins neighbouring plain parts: no ruby, target or slot. */
const plain = (p) => !p.ruby && !p.target && !p.slot
export const joinParts = (parts) => parts.reduce((list, p) => (list.length && plain(p) && plain(list.at(-1)) ? [...list.slice(0, -1), { text: list.at(-1).text + p.text }] : [...list, p]), [])

/**
 * A 漢字読み question for one Word in one Tatoeba sentence, or { reason } from DROP.
 * word: { dictionary, reading }; sentence: { id, ja, blank }; tokens: kuromoji tokens of the sentence;
 * forbidden: the correct readings of the Word (JMdict); easyKanji: the kanji of the level and below, which get no furigana.
 */
export function buildQuestion({ word, sentence, level, tokens, forbidden, easyKanji }) {
  const { ja, blank } = sentence
  const target = targetReading(word.dictionary, word.reading, blank)
  if (!target) return { reason: DROP.form }
  // shortcut: a する verb or な-adjective of 2+ kanji stands for an 音読み compound, the words of the sound grid, so a few 熟字訓 (下手) pass; check the kanji readings when the data has them, and give kun words the real-word Distractors of research 4.1 B.
  if (!/^[\p{Script=Han}々]{2,}$/u.test(target.stem) || !/(する|だ)$/.test(word.dictionary)) return { reason: DROP.compound }
  if (ja.indexOf(blank) !== ja.lastIndexOf(blank)) return { reason: DROP.twice }
  if (MISREAD.test(ja)) return { reason: DROP.misread }
  if (tokens.some((t) => t.word_type === 'UNKNOWN' && KANJI.test(t.surface_form))) return { reason: DROP.unknown }

  const start = ja.indexOf(blank)
  const end = start + blank.length
  const stem = []
  let targetKana = ''
  let at = 0
  for (const t of tokens) {
    const text = ja.slice(at, at + t.surface_form.length)
    const inside = at >= start && at + text.length <= end
    if (!inside && at < end && at + text.length > start) return { reason: DROP.word }
    if (inside) targetKana += kana(t)
    else stem.push(...tokenParts(text, kana(t), easyKanji))
    if (at + text.length === end) stem.push({ text: blank, target: true })
    at += text.length
  }
  const correct = target.stemReading + target.tail
  if (toHiragana(targetKana) !== correct) return { reason: DROP.reading }

  const id = `${level.toLowerCase()}-kanji-reading-${sentence.id}-${word.dictionary}`
  const grid = soundGrid(target.stemReading, target.tail, hash(id), forbidden)
  if (!grid) return { reason: DROP.grid }
  const answer = hash(id + '#answer') % 4
  const choices = grid.distractors.map((d) => d.kana)
  choices.splice(answer, 0, correct)
  const explanation = [`${blank} reads ${correct} here.`, ...grid.distractors.map((d) => `${d.kana} ${d.changes.join(' and ')}.`)].join(' ')
  return { id, level, type: 'kanji-reading', instruction: INSTRUCTIONS[level], stem: joinParts(stem), choices, answer, explanation, source: 'generated', tatoeba: sentence.id }
}

// ---- The build ----

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const readJson = (name) => JSON.parse(readFileSync(join(root, 'data', name), 'utf8'))
const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1']
/** Keeps the files small and the drill varied: one Word gives at most this many questions. */
const PER_WORD = 2
// 来る reads き/こ by Form, and いい reads よ in its other Forms: the kanji part does not keep one reading.
const SKIP_GROUPS = ['kuru', 'ii', 'copula']

/** The other readings that JMdict has for the spelling of a Word: 大丈夫 is だいじょぶ too, so that is no wrong choice. */
export function otherReadings({ group, dictionary, reading }, byText) {
  const ending = { suru: 'する', 'na-adjective': 'だ' }[group] ?? ''
  const stem = dictionary.slice(0, dictionary.length - ending.length)
  const all = [[dictionary, ''], [stem, ending]].flatMap(([text, end]) => (byText.get(text) ?? []).flatMap((entry) => entry.kana.map((k) => k.text + end)))
  return [...new Set(all)].filter((r) => r !== reading)
}

async function main() {
  const words = readJson('words.json')
  const sentences = readJson('sentences.json')
  const byText = indexEntries(loadJmdict().words)
  const tokenize = await makeTokenizer()
  const easyKanji = new Set()
  // 2 Word keys can share a dictionary form (保証する): the same sentence then gives the same question once.
  const seen = new Set()
  for (const level of LEVELS) {
    const levelWords = Object.entries(words).filter(([, w]) => w.level === level)
    // shortcut: the kanji of the Words (verbs and adjectives) of the level stand for the kanji of the level, so nouns get more furigana than needed; use a kanji list by level when one is in the data.
    for (const [, w] of levelWords) for (const ch of w.dictionary) if (KANJI.test(ch)) easyKanji.add(ch)
    const questions = []
    const drops = {}
    for (const [key, w] of levelWords) {
      if (SKIP_GROUPS.includes(w.group)) continue
      const made = []
      for (const sentence of sentences[key] ?? []) {
        // Only Tatoeba sentences: the hand-written ones have no native-speaker check.
        if (!sentence.id) continue
        const forbidden = otherReadings(w, byText).flatMap((r) => {
          const t = targetReading(w.dictionary, r, sentence.blank)
          return t ? [t.stemReading + t.tail] : []
        })
        const q = buildQuestion({ word: { dictionary: w.dictionary, reading: w.reading }, sentence: { id: sentence.id, ja: sentence.jp, blank: sentence.blank }, level, tokens: tokenize(sentence.jp), forbidden, easyKanji })
        if (q.reason) drops[q.reason] = (drops[q.reason] ?? 0) + 1
        else if (!seen.has(q.id)) {
          seen.add(q.id)
          made.push(q)
        }
      }
      // The easiest sentences first: the fewest words with furigana, then the shortest.
      const ruby = (q) => q.stem.filter((p) => p.ruby).length
      const length = (q) => q.stem.reduce((n, p) => n + p.text.length, 0)
      questions.push(...made.sort((a, b) => ruby(a) - ruby(b) || length(a) - length(b)).slice(0, PER_WORD))
    }
    const dir = join(root, 'data', 'jlpt', level.toLowerCase())
    mkdirSync(dir, { recursive: true })
    // One question per line: a rebuild gives a readable diff.
    writeFileSync(join(dir, 'kanji-reading.json'), `[\n${questions.map((q) => JSON.stringify(q)).join(',\n')}\n]\n`)
    console.log(`${level}: ${questions.length} questions; dropped:`, drops)
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
