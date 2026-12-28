// The main words of a Japanese sentence with the meaning that each has in it (issue #215), from JMdict and the English of the sentence.
// build-say-it.mjs stores the result with each Say It question, so the site never chooses a meaning itself.
//
// A word gets a meaning only with a reason; without one it is left out:
// 1. A gloss of the word is in the English: 時計 in "She has a watch" is "watch", not "clock".
// 2. Its other sentences agree: when the English of a word nearly always has the same sense, that sense also counts here.
// 3. JMdict has one sense only.
// In a random sample of 300 shipped words, 4 had a clearly wrong meaning and 5 more were debatable: 97% to 99% right (issue #215). An AI agent judged them, not a native speaker. Measure again after a change here.
import { goodSpelling } from './build-words.mjs'
import { toHiragana } from './reading.mjs'

const OLD = ['arch', 'obs', 'rare', 'dated', 'hist', 'vulg', 'derog', 'sl', 'net-sl', 'X']
const KANJI = /[\p{Script=Han}々]/u

// ---- English ----

/** Words that are in many sentences and glosses, so they prove nothing. */
const STOP = new Set(
  `a an the to of in on at for with by from as or and but if so than be am is are was were been being do does did done doing have has had having it its this that these those there here he him his she her they them their we us our i me my
  you your who whom whose which what one ones one's oneself someone something somebody someone's sb sth etc not no up out off down over into about will would shall can could may might must`.split(/\s+/),
)

const LIGHT_VERBS = new Set(['get', 'make', 'take', 'put', 'go', 'give', 'set', 'turn', 'keep', 'hold', 'come', 'look', 'let', 'bring', 'run', 'break', 'pull', 'call', 'pass', 'fall', 'stand', 'work'])
const PARTICLES = new Set(['up', 'out', 'off', 'down', 'over', 'into', 'on', 'in', 'for', 'after', 'at', 'with', 'about', 'back', 'away', 'through'])

/** Rows of words → a map from each word to the first of its rows. A word can be in two rows: lay is the past of lie, and a verb. */
const toFirst = (rows) =>
  rows.split('|').reduce((map, row) => {
    const [first, ...others] = row.trim().split(/\s+/)
    for (const other of others) map.set(other, [...(map.get(other) ?? []), first])
    return map
  }, new Map())

const IRREGULAR = toFirst(
  `go went gone going goes|come came|see saw seen|eat ate eaten|drink drank drunk|buy bought|sell sold|take took taken|give gave given|get got gotten|make made
  |say said|tell told|think thought|know knew known|find found|leave left|feel felt|meet met|write wrote written|speak spoke spoken|run ran|sit sat
  |stand stood|sleep slept|teach taught|catch caught|bring brought|fall fell fallen|break broke broken|choose chose chosen|forget forgot forgotten
  |begin began begun|swim swam swum|sing sang sung|ride rode ridden|drive drove driven|fly flew flown|grow grew grown|throw threw thrown|draw drew drawn
  |wear wore worn|win won|lose lost|send sent|spend spent|build built|lend lent|keep kept|hold held|hear heard|pay paid|lie lay lain|lay laid
  |rise rose risen|wake woke woken|steal stole stolen|hide hid hidden|bite bit bitten|understand understood|mean meant|shake shook shaken|shine shone
  |shoot shot|sink sank sunk|tear tore torn|become became|fight fought|seek sought|hang hung|freeze froze frozen|blow blew blown|strike struck|man men
  |woman women|child children|person people persons|tooth teeth|foot feet|mouse mice|wife wives|life lives|knife knives|leaf leaves|half halves
  |good better best|bad worse worst|far farther further|die dying died|lie lying`,
)
/** Words that the English and JMdict use for the same thing. */
const SYNONYMS = `movie film|picture photo photograph|ill sick|shop store|mom mum mother|dad father|bike bicycle|phone telephone|tv television|exam examination test
  |maths math mathematics|big large|begin start|speak talk|quick fast|quickly fast|every each|child kid|car automobile|understand know|die dead`
  .split('|')
  .map((row) => row.trim().split(/\s+/))

/** These adverbs mean something else than their adjective: "too bad" does not prove "badly off". */
const OWN_MEANING = new Set(['badly', 'hardly', 'lately', 'nearly', 'barely', 'shortly', 'fairly', 'only'])

/** Glosses that share a word with many sentences but are not what the word means there: 言う "to go" is for a bell that goes "ping". */
const NOT_MEANT = {
  言う: ['to go', 'to name'], いう: ['to go', 'to name'], 出る: ['to get', 'to get to', 'to play in', 'to come to', 'to pick up'], 取る: ['to give'], 貸す: ['to give', 'to hand'], 使う: ['to speak'], 行く: ['to try'], 来る: ['to become'],
  分かる: ['to get', 'to see', 'to be found out'], わかる: ['to get', 'to see', 'to be found out'], 見える: ['to be found'], 知る: ["to be one's concern"], 思う: ['to want'], 降る: ['to come'], 滑る: ['to be slippery'], ひかれる: ['to be charmed by'],
  人: ['nature', 'grown-up'], 口: ['speaking', 'talk'], 風: ['likeness'], 外: ['the open'], 親: ['owner'], 今日: ['this day'], 他: ['something else', 'someone else', 'somewhere else'], 時間: ['class'], お茶: ['tea break'], 禁煙: ['quitting smoking'],
  大事: ['serious matter', 'great thing'], 勉強: ['working hard'], お手伝い: ['helper', 'maid'], 暑い: ['heated'], いい: ['OK'], いくら: ['no matter how'], いつも: ['never'], すぐ: ['right'], 一つ: ['only', 'for one thing'], ひとつ: ['only'], 潰す: ['to use up'],
}

/** The base forms that an English word can have: studied → study, running → run, making → make. */
function basesOf(word) {
  const out = new Set([word, ...(IRREGULAR.get(word) ?? [])])
  const add = (base) => base.length >= 3 && /[aeiouy]/.test(base) && out.add(base)
  for (const [ending, instead] of [['ies', 'y'], ['ied', 'y'], ['ier', 'y'], ['iest', 'y'], ['ily', 'y'], ['es', ''], ['s', ''], ['ed', ''], ['ed', 'e'], ['ing', ''], ['ing', 'e'], ['er', ''], ['er', 'e'], ['est', ''], ['est', 'e'], ['ly', ''], ['ness', ''], ['iness', 'y']]) {
    if (OWN_MEANING.has(word) || !word.endsWith(ending) || (ending === 's' && word.endsWith('ss'))) continue
    const base = word.slice(0, -ending.length) + instead
    add(base)
    if (!instead && /([^aeiou])\1$/.test(base)) add(base.slice(0, -1))
  }
  for (const base of [...out]) for (const other of IRREGULAR.get(base) ?? []) out.add(other)
  return out
}

const wordsIn = (text) => text.toLowerCase().replace(/[’`]/g, "'").match(/[a-z]+(?:'[a-z]+)?/g)?.map((w) => w.replace(/'(?:s|re|ll|ve|m|d|t)$/, '')) ?? []

/** The base forms of every word of an English sentence (said), and those with their synonyms (meant). */
function englishOf(en) {
  const said = new Set(wordsIn(en).flatMap((word) => [...basesOf(word)]))
  return { words: new Set(wordsIn(en)), said, meant: new Set([...said, ...SYNONYMS.filter((row) => row.some((word) => said.has(word))).flat()]) }
}

/** "to take (a photo)" → "to take": what stands in brackets is a note. */
const bare = (gloss) => gloss.replace(/\s*\((?:[^()]|\([^()]*\))*\)/g, '').trim()
/** The base forms of each word that must be in the English to prove a gloss: "to be late" → late. head: the last noun of a name, such as call in "telephone call", which alone is a weaker proof. */
function proofsOf(gloss) {
  const text = bare(gloss)
  const all = wordsIn(text)
  const words = all.filter((word) => !STOP.has(word)).map((word) => [...basesOf(word)])
  // "to get out" is not in "get a reward": a light verb proves a gloss only together with its little word.
  if (words.length && all.every((word) => STOP.has(word) || LIGHT_VERBS.has(word))) words.push(...all.filter((word) => PARTICLES.has(word)).map((word) => [word]))
  const isName = words.length === 2 && all.length === 2
  // The plain "to go" is better than "to go (so far as ...)", "to come" than "to come to be", and "to understand" than "to be known" for "I know".
  const little = all.slice(all[0] === 'to' ? 1 : 0).filter((word) => STOP.has(word))
  const passive = /^to be \w+(?:ed|en|wn)\b/.test(text) ? wordsIn(text)[2] : null
  return { words, head: isName ? words[1] : null, weight: words.length - (/^\(|\)$/.test(gloss) ? 0.15 : 0), little, passive }
}

// ---- JMdict ----

const KINDS = [
  ['noun', /^(?:adv|n|n-suf|n-pref|adj-no|adj-na|adj-f|vs|adj-t)$/],
  ['adverb', /^(?:adv|adv-to|n|adj-no|adj-na)$/],
  ['verb', /^(?:v(?!s$|i$|t$).*|exp)$/],
  ['adjective', /^(?:adj-i|adj-ix|adj-na|exp)$/],
]
const KIND_OF_POS = { 名詞: 'noun', 副詞: 'adverb', 動詞: 'verb', 形容詞: 'adjective' }

/** text → the JMdict entries with this spelling, with their senses that are in use today. */
export function indexJmdict(entries, suruWords = {}) {
  const index = new Map()
  for (const entry of entries) {
    const senses = entry.sense
      .filter((s) => !s.misc.some((m) => OLD.includes(m)) && !s.dialect.length)
      .map((s) => ({ pos: s.partOfSpeech, kana: s.misc.includes('uk'), glosses: s.gloss.filter((g) => !g.type).map((g) => g.text), fits: [s.appliesToKanji, s.appliesToKana] }))
      .filter((s) => s.glosses.length)
    if (!senses.length) continue
    const kana = entry.kana.filter(goodSpelling)
    const item = { id: entry.id, common: [...entry.kanji, ...entry.kana].some((s) => s.common), senses, kana, hasKanji: entry.kanji.some(goodSpelling) }
    const add = (text) => index.set(text, [...(index.get(text) ?? []), item])
    for (const { text } of entry.kanji.filter((k) => !k.tags.includes('sK'))) add(text)
    for (const { text } of kana) if (!entry.kanji.some((k) => k.text === text)) add(text)
  }
  // The meanings of the suru Words are written for the Dictionary: JMdict has only those of the noun.
  index.suru = new Map(
    Object.values(suruWords)
      .filter((w) => w.group === 'suru' && w.dictionary.endsWith('する') && !w.unverified)
      .map((w) => {
        const glosses = w.meaning.split(/;\s*/)
        return [`${w.dictionary}|${w.reading}`, { text: w.dictionary, reading: w.reading, senses: [{ id: 'suru', glosses, proofs: glosses.map(proofsOf) }] }]
      }),
  )
  return index
}

/** The senses that a word of the sentence can have, as { id, glosses, proofs, only }: of the entries with its spelling, its reading and its kind. only: JMdict has no other sense for this text. */
function sensesOf(index, text, reading, kind) {
  const inKanji = KANJI.test(text)
  const fitsKind = KINDS.find(([name]) => name === kind)[1]
  const plain = toHiragana(reading)
  let total = 0
  const found = (index.get(text) ?? []).flatMap((entry) => {
    const kana = entry.kana.find((k) => toHiragana(k.text) === plain && (!inKanji || k.appliesToKanji.includes('*') || k.appliesToKanji.includes(text)))
    if (!kana) return []
    total += entry.senses.length
    return entry.senses
      .map((sense, i) => ({ id: `${entry.id}:${i}`, common: entry.common, usuallyKana: sense.kana || !entry.hasKanji, sense }))
      .filter(({ sense }) => {
        const [kanji, kanas] = sense.fits
        return sense.pos.some((p) => fitsKind.test(p)) && (!inKanji || kanji.includes('*') || kanji.includes(text)) && (kanas.includes('*') || kanas.includes(kana.text))
      })
  })
  // A word in kana has the kanji of many words: かう is 買う, 飼う and 支う. The rare ones only make noise.
  const kanaWords = inKanji ? [] : found.filter((s) => s.usuallyKana)
  const common = found.filter((s) => s.common)
  const inUse = common.length ? common : found
  return (kanaWords.length ? kanaWords : inUse).flatMap(({ id, sense }) => {
    const proofs = (sense.proofs ??= sense.glosses.map(proofsOf))
    const meant = sense.glosses.flatMap((gloss, i) => (NOT_MEANT[text]?.includes(shorten(gloss)) ? [] : [i]))
    return meant.length ? [{ id, only: total === 1, glosses: meant.map((i) => sense.glosses[i]), proofs: meant.map((i) => proofs[i]) }] : []
  })
}

// ---- The words of a sentence ----

/** The reading of the dictionary form: 使っ(つかっ) of 使う is つかう. Null when the word changes its kanji reading, as 来る does. */
function readingOf(token) {
  if (token.surface === token.basic) return token.kana
  if (token.basic === '来る') return 'くる'
  const [stem] = /^.*[\p{Script=Han}々]/u.exec(token.surface) ?? ['']
  if (!stem) return token.basic
  if (!token.basic.startsWith(stem)) return null
  const ending = token.surface.slice(stem.length)
  if (!toHiragana(token.kana).endsWith(toHiragana(ending))) return null
  return token.kana.slice(0, token.kana.length - ending.length) + token.basic.slice(stem.length)
}

/** Words that a sentence needs for its grammar, with too little meaning to help. */
const LIGHT = ['する', 'ある', '有る', 'いる', '居る', 'なる', '成る', 'ない', '無い', 'できる', '出来る', 'やる', 'される', 'させる', 'しれる', 'いく', 'くる', 'たとえる', 'そう', 'どう', 'こう', 'そうする']
const isMain = (t) => !LIGHT.includes(t.basic) && KIND_OF_POS[t.pos] && !['数', '非自立', '接尾', '代名詞', 'ナイ形容詞語幹'].includes(t.detail) && !t.isName && !t.isCounter
const LONGEST = 5
/** After these the noun keeps its meaning: お誕生日. After another prefix it is a part of a longer word: 密度 in 親密度. */
const FREE_PREFIXES = new Set(['お', 'ご', '御', '約', '各', '全', '新', '大', '小', '古', '毎', '元', '同', '両', '第', '超', '真', '名', '今', '次'])
/** ひずみが is a noun, and kuromoji can take it for the verb ひずむ. Before に it can be the purpose: 買いに行く. */
const isNounOfVerb = (token, next) => token.pos === '動詞' && token.conjugated === '連用形' && next?.pos === '助詞' && ['が', 'を', 'の'].includes(next.surface)

/** 読める → 読む: the potential of a godan verb is a word of its own for kuromoji, but it is the Form that the learner must find. */
const GODAN_END = { え: 'う', け: 'く', げ: 'ぐ', せ: 'す', て: 'つ', ね: 'ぬ', べ: 'ぶ', め: 'む', れ: 'る' }
function withoutPotential(index, text, reading) {
  const end = GODAN_END[text.at(-2)]
  if (!text.endsWith('る') || !end) return null
  const base = [text.slice(0, -2) + end, reading.slice(0, -2) + end]
  const isPotential = (index.get(text) ?? []).every((entry) => /^(?:to be able to|can )/.test(entry.senses[0].glosses[0]))
  return isPotential && sensesOf(index, ...base, 'verb').length ? base : null
}

/**
 * The main words of a sentence in order: { text, reading, start, end, senses }. JMdict decides where a word ends: フランス語 and 気がつく are one word.
 * closed: the parts of the sentence that show the Target Pattern. A word there gives the answer away.
 */
export function findWords(index, tokens, closed = [], longest = LONGEST) {
  const cache = (index.words ??= new Map())
  const lookUp = (text, reading, kind) => {
    const key = `${text}|${reading}|${kind}`
    if (!cache.has(key)) cache.set(key, sensesOf(index, text, reading, kind))
    return cache.get(key)
  }
  const isClosed = (start, end) => closed.some(([from, to]) => start < to && end > from)
  const words = []
  for (let i = 0; i < tokens.length; i++) {
    const first = tokens[i]
    const prefix = tokens[i - 1]
    if (prefix?.pos === '接頭詞' && prefix.detail === '名詞接続' && prefix.end === first.start && !FREE_PREFIXES.has(prefix.surface)) continue
    // 一枚上手 is うわて, "one step ahead".
    if (first.surface === '上手' && prefix?.surface === '枚') continue
    if (!isMain(first) && !(first.pos === '接頭詞' && first.detail === '名詞接続')) continue
    for (let j = Math.min(tokens.length, i + longest) - 1; j >= i; j--) {
      const last = tokens[j]
      if (j > i && (isClosed(first.start, last.end) || (!KIND_OF_POS[last.pos] && last.pos !== '助動詞') || (last.pos !== '名詞' && last.detail === '非自立') || tokens.slice(i, j + 1).some((t) => t.pos === '記号' || t.isName))) continue
      if (j === i && !isMain(first)) break
      const before = tokens.slice(i, j)
      const asNoun = isNounOfVerb(last, tokens[j + 1])
      const end = asNoun ? last.kana : readingOf(last)
      if (end === null || last.basic === '*' && last.pos !== '名詞') continue
      const lastText = asNoun || last.basic === '*' ? last.surface : last.basic
      let text = before.map((t) => t.surface).join('') + lastText
      let reading = before.map((t) => t.kana).join('') + end
      const kind = asNoun ? 'noun' : KIND_OF_POS[last.pos]
      if (!kind) continue
      const potential = kind === 'verb' && withoutPotential(index, text, reading)
      if (potential) [text, reading] = potential
      const senses = lookUp(text, reading, kind)
      if (!senses.length) continue
      // 話せる has the potential of the Target Pattern in its ending; its dictionary form 話す tells nothing.
      const shown = !isClosed(first.start, potential ? first.start + 1 : last.end)
      const isPhrase = tokens.slice(i, j).some((t) => t.pos === '助詞')
      // 一緒に行く is a phrase in JMdict, but its words can say more: "go with Tom".
      const pieces = isPhrase ? findWords(index, tokens.slice(i, j + 1), closed, j - i) : []
      if (shown && !words.some((w) => w.text === text)) words.push({ text, reading, senses, isPhrase, pieces, verb: last.pos === '名詞' && tokens[j + 1]?.basic === 'する' ? index.suru.get(`${text}する|${toHiragana(reading)}する`) : undefined })
      i = j
      break
    }
  }
  return words
}

// ---- The meaning ----

/** The senses that the English proves, each with its best gloss; the longest proof first. */
function proven(senses, english) {
  return senses
    .flatMap(({ id, glosses, proofs }, order) => {
      const isIn = (set) => (bases) => bases.some((base) => set.has(base))
      const hits = proofs.flatMap(({ words, head, weight, little, passive }, i) => {
        if (!words.length) return []
        if (words.every(isIn(english.said))) return [{ gloss: glosses[i], words: weight - (passive && !english.words.has(passive) ? 0.3 : 0) - little.reduce((sum, word) => sum + (english.words.has(word) ? 0.1 : 0.2), 0) }]
        // "bike" is better than "bicycle" when the English says bike.
        if (words.every(isIn(english.meant))) return [{ gloss: glosses[i], words: weight - 0.25 }]
        return head && isIn(english.said)(head) ? [{ gloss: glosses[i], words: 0.2 }] : []
      })
      if (!hits.length) return []
      const best = hits.reduce((a, b) => (b.words > a.words ? b : a))
      return [{ id, order, gloss: best.gloss, words: best.words}]
    })
    .sort((a, b) => b.words - a.words || a.order - b.order)
}

/** For each word, how often its sentences have each sense: { total, proven, senses: { id: count } } by "text|reading". pairs: { words, en }. */
export function countSenses(pairs) {
  const counts = new Map()
  for (const { words, en } of pairs) {
    const english = englishOf(en)
    for (const word of words) {
      const key = `${word.text}|${word.reading}`
      if (!counts.has(key)) counts.set(key, { total: 0, proven: 0, senses: {} })
      const count = counts.get(key)
      count.total++
      const [best] = proven(word.senses, english)
      if (!best) continue
      count.proven++
      count.senses[best.id] = (count.senses[best.id] ?? 0) + 1
    }
  }
  return counts
}

/** Without a note at its start or end: "(wooden) pencil", "to live (of humans)". "(not) at all" and "(in) public" need theirs. */
const shorten = (gloss) => gloss.replace(/^\((?!not\)|in\)|being )[^()]*\)\s+/, '').replace(/\s*\((?:[^()]|\([^()]*\))*\)$/, '') || gloss

/** { text, reading, meaning, why }: a word with its meaning in the sentence with this English; null when nothing proves one. */
export function meaningOf(word, en, counts) {
  const [asVerb] = word.verb ? proven(word.verb.senses, englishOf(en)) : []
  if (asVerb && /^to /.test(asVerb.gloss)) return { text: word.verb.text, reading: word.verb.reading, meaning: shorten(asVerb.gloss), sense: 'suru', why: 'english' }
  const meaning = meaningOfSenses(word, en, counts)
  // 結婚 of 結婚する is "to get married", not "marriage", when the noun has one sense too.
  if (word.verb && meaning && meaning.why !== 'english' && /^to /.test(word.verb.senses[0].glosses[0])) return { ...meaning, text: word.verb.text, reading: word.verb.reading, meaning: shorten(word.verb.senses[0].glosses[0]) }
  return meaning && { text: word.text, reading: word.reading, ...meaning }
}

function meaningOfSenses(word, en, counts) {
  const count = counts?.get(`${word.text}|${word.reading}`)
  const isKatakana = /^[\p{sc=Katakana}ー]+$/u.test(word.text)
  const ofSense = (id) => count?.senses[id] ?? 0
  const found = proven(word.senses, englishOf(en)).sort((a, b) => ofSense(b.id) - ofSense(a.id) || a.order - b.order)
  if (found.length) {
    const meaning = shorten(found[0].gloss)
    // マイク is a mike, and also Mike.
    const isName = isKatakana && meaning === meaning.toLowerCase() && new RegExp(`\\b${meaning[0].toUpperCase()}${meaning.slice(1)}\\b`).test(en)
    return isName ? null : { meaning, sense: found[0].id, why: 'english' }
  }
  const first = ({ id, glosses }, why) => ({ meaning: shorten(glosses[0]), sense: id, why })
  // An idiom has a free meaning too: 顔を出す is "to turn up", and also what the moon does.
  if (word.isPhrase) return null
  // ビル is a building, and also Bill.
  if (isKatakana) return null
  if (word.senses[0].only) return first(word.senses[0], 'one sense')
  const usual = word.senses.find(({ id }) => count?.proven >= 20 && count.proven >= count.total * 0.35 && ofSense(id) / count.proven >= 0.97)
  return usual ? first(usual, 'usual') : null
}

/** Finds the main words of a question: (tokens, English, closed parts) → [["自転車(じてんしゃ)", "bike"], …]. pairs: the sentences that countSenses learns from, as { tokens, en }. */
export function makeWordsOf({ entries, suruWords, pairs, align }) {
  const index = indexJmdict(entries, suruWords)
  const counts = countSenses(pairs.map(({ tokens, en }) => ({ words: findWords(index, tokens), en })))
  return (tokens, en, closed) =>
    findWords(index, tokens, closed)
      .flatMap((word) => {
        const found = meaningOf(word, en, counts)
        return found ? [found] : word.pieces.map((piece) => meaningOf(piece, en, counts)).filter((piece) => piece?.why === 'english')
      })
      .map(({ text, reading, meaning }) => [align(text, reading), meaning])
}
