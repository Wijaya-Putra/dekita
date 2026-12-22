// Builds the Example Sentences for Fill-in-the-Blank Questions (issue #9).
//   node scripts/build-sentences.mjs            (uses the cached Tatoeba export)
//   node scripts/build-sentences.mjs --refresh  (downloads the latest Tatoeba export first)
// Keeps a Tatoeba sentence for a Word only when all 3 rules are true:
//   1. A native Japanese speaker owns the sentence, and no Tatoeba user marks it as not OK (ADR 0006).
//   2. The sentence has 30 characters or fewer.
//   3. The sentence contains exactly one Accepted Answer of the Word, and kuromoji reads it as that Form of the Word.
// Writes data/sentences.json and scripts/sentence-report.md. The same cached export gives the same output.
import { execFileSync, spawn } from 'node:child_process'
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
import { makeTokenizer } from './reading.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const cacheDir = join(root, 'scripts', '.cache', 'tatoeba')
const outPath = join(root, 'data', 'sentences.json')
const reportPath = join(root, 'scripts', 'sentence-report.md')
const handPath = join(root, 'scripts', 'hand-sentences.json')

const EXPORTS = 'https://downloads.tatoeba.org/exports'
const FILES = {
  jpn: 'per_language/jpn/jpn_sentences_detailed.tsv.bz2',
  links: 'per_language/jpn/jpn-eng_links.tsv.bz2',
  eng: 'per_language/eng/eng_sentences.tsv.bz2',
  users: 'user_languages.tar.bz2',
  ratings: 'users_sentences.csv',
}
const MAX_LENGTH = 30
/** Tatoeba skill level 5 = native. */
const NATIVE_LEVEL = '5'
/** A Tatoeba review of -1 = "not OK". */
const NOT_OK = '-1'
/** Keeps the data file small; the lowest Tatoeba IDs win, so the choice is stable. */
const PER_WORD_FORM = 2

// ---- Pure matching logic (exported for tests) ----

const scriptOf = (ch) => (/\p{Script=Han}|々/u.test(ch) ? 'kanji' : /\p{Script=Hiragana}/u.test(ch) ? 'hiragana' : /\p{Script=Katakana}|ー/u.test(ch) ? 'katakana' : 'other')

/** Spellings that are the potential of a verb and another verb too: 入れる is "can enter" and "to put in". The translation tells them apart. */
const SHARED_POTENTIALS = ['入れる', '立てる', '役に立てる', '取れる', '解ける', '弾ける', '割れる', '休める', '進める', '引ける', '切れる', '撮れる', '採れる', '捕れる', '見渡せる', '稼げる', '着ける']
/** For these the words before tell, not the English: 役に立てる, 駅に着ける. */
const POTENTIAL_AFTER = { 立てる: /役に$/, 着ける: /(?<!身)に[はも]?$/ }

/** Words that a sentence mostly has in kana, though the site shows kanji. A rule in SAME_SPELLING must tell them from other verbs. */
const KANA_TOO = ['いい', 'つける', 'おる']
/** Other verbs and adjectives that kuromoji gives for a Word: よかった is from よい, and it often reads おります as おりる. */
const READ_AS = { いい: ['よい', '良い'], おる: ['おりる'] }

/**
 * Builds the lookup of Accepted Answers: answer text -> [{ word, form, dictionary, heads, saysCan }].
 * otherWords: the spellings of all Words that are not a potential themselves (読める).
 * Only the spelling that the word list uses (the kanji forms) is searched, and the kana of KANA_TOO. Searching
 * the kana of each kanji Word (かく for 書く) would match inside many other words.
 */
export function buildAnswerIndex(wordForms, otherWords = new Set()) {
  const index = new Map()
  let maxLength = 0
  // 欠かす is no curated Word, but 欠かせない comes from it, not from 欠く.
  const curated = new Set(['欠かす', ...Object.entries(wordForms).flatMap(([word, forms]) => [word, forms.dictionary?.[0]])])
  for (const [word, forms] of Object.entries(wordForms)) {
    const dictionary = forms.dictionary?.[0] ?? ''
    const dictionaries = [...(forms.dictionary ?? []), ...(READ_AS[word] ?? [])]
    const potentials = new Set(Object.keys(forms).filter((form) => form.split(' ').includes('potential')).flatMap((form) => forms[form]))
    const isTwin = (forms.passive ?? []).some((answer) => potentials.has(answer))
    for (const [form, answers] of Object.entries(forms)) {
      const family = ['potential', 'causative', 'sonkeigo', 'kenjougo'].find((name) => form.split(' ').includes(name))
      // 待たされる is 待た + される or the verb 待たす.
      const plain = (forms[family] ?? []).flatMap((answer) => (family === 'causative' ? [answer, answer.replace(/せる$/, 'す')] : [answer]))
      // 続ける is the Word 続ける, not the potential of 続く, and 動かせない is from the Word 動かす, not from 動く.
      const taken = plain.filter((spelling) => (family === 'potential' ? otherWords : curated).has(spelling) && !/(できる|られる)$/.test(spelling) && !SHARED_POTENTIALS.includes(spelling))
      // The dictionary forms that kuromoji gives for the Word in this Form. It reads 信じない as 信じる, 愛さない as 愛す, and the command 撃て！ as 撃てる.
      const heads = new Set([...plain, ...dictionaries.flatMap((d) => [d, d.replace(/ずる$/, 'じる'), d.replace(/する$/, 'す')]), ...(form === 'imperative' ? (forms.potential ?? []) : [])])
      for (const answer of new Set(answers)) {
        // A form that does not start like the Word (ない for ある) is another word in a sentence. The exception is した for する.
        if (!dictionaries.some((d) => answer[0] === d[0]) && (dictionary !== 'する' || family === 'potential')) continue
        // 食べられる is "can eat" and "is eaten", and only the English tells which. 食べられた stays the passive, but 食べられなかった is nearly always "could not eat".
        const isTwinPassive = form.includes('passive') && (family === 'causative' ? answer.includes('せられ') : isTwin)
        if (isTwinPassive && (potentials.has(answer) || form.includes('negative'))) continue
        const saysCan = isTwinPassive ? false : isTwin && family === 'potential' ? true : undefined
        if (family === 'potential' ? taken.some((spelling) => answer.startsWith(spelling.slice(0, -1))) : taken.length > 0) continue
        if (!index.has(answer)) index.set(answer, [])
        index.get(answer).push({ word, form, dictionary, heads, saysCan })
        maxLength = Math.max(maxLength, answer.length)
      }
    }
  }
  return { index, maxLength }
}

/** The English of a potential, of a negative command, of くれる and あげる, and of 要る. "I don't" is no command: 〜と思うな. */
const SAYS_CAN = /\b(can|can't|cannot|could|couldn't|able|unable|possible|impossible)\b/i
const SAYS_DO_NOT = /(?<!\b(I|we|they|you) )\b(don['’]t|do not|never|stop)\b/i
const SAYS_GIVE = /\b(gave|giv(e|en|es|ing))\b/i
const SAYS_NEED = /\b(needs?|needed|requires?|required|wants?|wanted|takes?|took)\b/i
/** Sentences that the check still reads as the wrong Word, found by reading them: Word key -> Tatoeba IDs. 庭園に入れます is 入る, not 入れる, and 頭痛が直った means 治る. */
export const MISREAD = {
  入る: [11257868],
  入れる: [122090, 219322, 222126],
  立てる: [101285],
  添える: [3049345],
  行く: [191291, 3488334, 10099854],
  解ける: [81509, 175800, 7834217],
  取れる: [9817336, 11621841],
  受ける: [4900366],
  見る: [200600],
  いる: [2150391, 9028242, 10631631],
  出る: [188423],
  降りる: [227997],
  賜る: [8439821],
  上げる: [3467089, 3467098],
  求める: [12328591],
  違える: [124774],
  くれる: [10999751],
  直る: [123820],
  延ばす: [109831],
  超える: [227789],
  '辛い(つらい)': [202477, 7290237],
}
/** Two Words of the list with one spelling (issue #180): the test is true when the sentence means the first one, and false for the second one. */
const SAME_SPELLING_PAIRS = [
  ['吐く(つく)', '吐く', ({ before }) => /(嘘|うそ|ウソ|溜め?息|ため息)を?$/.test(before)],
  ['抱く(だく)', '抱く', ({ en }) => /\b(arms?|h[eo]lds?|holding|hug\w*|carr(y|ie)\w*|embrac\w*|eggs?|bab(y|ies))\b/i.test(en)],
  ['被る', 'かぶる', ({ en }) => /\b(suffer|loss|damage)/i.test(en)],
  ['くぐる', '潜る', ({ before }) => before.endsWith('を')],
  ['突く(つつく)', '突く', ({ en }) => /\b(pok|peck|nudg)/i.test(en)],
  ['弾く(はじく)', '弾く', ({ en }) => /\b(flick|flip|snap|repel)/i.test(en)],
  ['退ける(どける)', '退ける', ({ en }) => /\b(mov|remov|clear)/i.test(en)],
  ['解く(ほどく)', '解く', ({ en }) => /\b(unti|undo|undid|unfasten|unpack|loosen)/i.test(en)],
  ['打つ(ぶつ)', '打つ', ({ en }) => /\b(slap|spank)/i.test(en)],
  ['留める(とどめる)', '留める', ({ before }) => /(程度|範囲|最小限|最低限|心)に$/.test(before)],
  ['来る(きたる)', '来る', () => false], // kuromoji reads きたる in 来る十日 as no verb.
  // ひらく has an object, is passive, or is said of a thing that unfolds or loads; a door, a shop and a hole are あく.
  ['開く', '開く(あく)', ({ before, text }) => /(を(広く|大きく)?|よ|側に)$/.test(before) || /^開か[れせ]/.test(text) || /(花|蕾|ファイル|リンク|(?<!日)本)[がは、][^。]*$/.test(before)],
  ['辛い', '辛い(つらい)', ({ en }) => /\b(hot|spicy|salty)\b/i.test(en)],
  ['摘む(つむ)', '摘む', ({ en }) => /\bpick/i.test(en)],
]
/** Words that share their spelling with another verb or ending, by Word key: the test is true when the sentence means the Word. */
const SAME_SPELLING = {
  ...Object.fromEntries(SAME_SPELLING_PAIRS.flatMap(([first, second, test]) => [[first, test], [second, (sentence) => !test(sentence)]])),
  止める: ({ en }) => !/\b(quit|g[ai]v(e|ing) (it )?up|abstain|let's|don't|stop(ped)? (\w+ing|until))\b|\bstop[,.?!]/i.test(en), // とめる, not やめる
  空く: ({ en }) => /\b(hungry|hunger|crowded)\b/i.test(en), // すく, not あく
  擦る: ({ before }) => !before.endsWith('マッチを'), // こする, not する
  脅かす: ({ en }) => /\b(scar|surpris|startl|frighten)/i.test(en), // おどかす, not おびやかす
  帰す: ({ before }) => !/(水泡|烏有|無|灰燼)に$/.test(before), // かえす, not きす
  堪える: ({ before }) => !/を(ぐっと|じっと|必死に|何とか|なんとか)?$/.test(before), // たえる, not こらえる
  おる: ({ text, en }) => !/^居(る|れ|られ)/.test(text) && !/\b(off|down|weight)\b/i.test(en), // おる, not いる or おりる
  くるむ: ({ en }) => /\b(wrap|tuck|bundl)/i.test(en), // not 〜て + くるんだ
  つける: ({ en }) => /\b(turn|switch)(s|es|ed|ing)?\b.*\bon\b|\b(lit|lights?) (a|an|the|his|her|my)\b/i.test(en), // 点ける, not 付ける
  くれる: ({ after, en }) => SAYS_GIVE.test(en) && !/^や[らりるっ]/.test(after), // to me: not 暮れる, and not くれてやる
  あげる: ({ before, en }) => SAYS_GIVE.test(en) && !/(例|声|悲鳴|叫び)を$/.test(before), // not 上げる or 挙げる
  いい: ({ before, text }) => !/(かっこ|カッコ|格好)$/.test(before) && !text.startsWith('良'), // not かっこいい, and 良かった is of the Word 良い
  十分だ: ({ en }) => !/\bminutes?\b/i.test(en), // じゅうぶん, not じゅっぷん
  暇: ({ before }) => !/[お御]$/.test(before), // ひまする, not お暇(おいとま)する
  埋める: ({ before }) => !/[顔骨]を$/.test(before), // うめる, not うずめる
  描く: ({ before }) => !/(図を|絵に)$/.test(before), // えがく, not the かく of 地図を描く and 絵に描いたよう
  叩く: ({ before }) => !before.endsWith('引っ'), // たたく, not 引っ叩(ぱた)く
  欲しい: ({ before }) => !/[てで]$/.test(before), // not the ending of 守って欲しい
  臭い: ({ before, en }) => !/(めんど|な|[こそあ]の)$/.test(before) && !/suspicious/i.test(en), // くさい, not the noun 臭い(におい)
  難い: ({ before }) => /(^|[はがもに、。])$/.test(before), // かたい, not the がたい of 信じ難い
  易い: ({ before }) => /(^|[はがもに、。])$/.test(before), // not the ending of 勉強し易い
  生ける: ({ before }) => !before.endsWith('とし'), // not 生きとし生けるもの
  '捲る(まくる)': ({ before }) => before.endsWith('を'), // not the ending of かけまくる
  化する: ({ before }) => before.endsWith('と'), // not ドラマ化する
  回す: ({ before }) => !/(いじくり|追いかけ)$/.test(before), // not the ending of 追いかけ回す
  移す: ({ before }) => !before.endsWith('書き'), // not 書き移す
  賢い: ({ before }) => !before.endsWith('ずる'), // not ずる賢い
  脆い: ({ before }) => !before.endsWith('涙'), // not 涙もろい
  驕る: ({ text }) => text !== '驕れる', // not the old 驕れる者
  役立つ: ({ text }) => text !== '役立たず', // not the noun 役立たず
  妙だ: ({ before }) => !before.endsWith('言い得て'), // not the set phrase 言い得て妙
  お目出度い: ({ en }) => !/\bidiot\b/i.test(en), // not おめでたい of a foolish person
}
/** する after one of these belongs to that word: 勉強する, お待ちする, がっかりする. */
const TAKES_SURU = ['名詞', '接頭詞', '動詞', '副詞']
const isSuruPart = (token) => TAKES_SURU.includes(token?.pos) && !['そう', 'こう', 'どう', 'ああ'].includes(token.surface)

/** The tokens of a sentence with their places. kuromoji only guesses between two verbs with one spelling, so the words around them decide: 雨が降ります is 降る, not 降りる. */
export function readTokens(text, tokenize) {
  return tokenize(text).flatMap((token) => {
    const start = token.word_position - 1 // word_position counts from 1.
    // kuromoji reads に関する and を通じて as one particle.
    if (token.pos === '助詞' && scriptOf(token.surface_form[1] ?? '') === 'kanji') {
      const [particle, verb] = [token.surface_form.slice(0, 1), token.surface_form.slice(1)].map((part) => readTokens(part, tokenize))
      return [...particle, ...verb.map((t) => ({ ...t, start: t.start + 1, end: t.end + 1 }))].map((t) => ({ ...t, start: t.start + start, end: t.end + start }))
    }
    const end = start + token.surface_form.length
    const before = text.slice(0, start)
    let basic = token.basic_form
    if (basic === '降りる' && token.surface_form === '降り' && /[雨雪雹霜]/.test(before) && !/(を|から)$/.test(before)) basic = '降る'
    if (token.surface_form === '行っ') basic = /[^道]を$/.test(before) && !text.startsWith('たり', end) ? '行う' : '行く'
    if (token.surface_form === '通っ') basic = !/(を|試験に|審査に|検査に)$/.test(before) && (/[にへ]$/.test(before) || /学校|高校|大学|幼稚園|ジム/.test(text)) ? '通う' : '通る'
    return { start, end, surface: token.surface_form, basic, pos: token.pos, detail: token.pos_detail_1, conjugated: token.conjugated_form }
  })
}

/** True when the token ends the match. A te-form can end inside てる, the short ている: 食べて|る. */
const endsAt = (token, end, form) => token.end === end || (form.endsWith('te-form') && ['てる', 'でる'].includes(token.basic) && token.start + 1 === end)

/** の in 時間の無駄, な in ような陽気, 大きな in 大きな幸せ. The の of 走るのが is a noun in kuromoji. */
const describesNoun = (token) => token?.pos === '連体詞' || (token?.pos === '助詞' && token.surface === 'の') || (token?.pos === '助動詞' && token.surface === 'な')
/** Not の, 後 and とき, which only support the words before them. */
const isPlainNoun = (token) => token?.pos === '名詞' && token.detail !== '非自立'

/** The first verb or adjective of a match, when it is the Word: 読め in 読めた is the verb 読める, so it is not 読む. */
function findHead(tokens, heads) {
  let spelled = ''
  for (const [i, token] of tokens.entries()) {
    // A な-adjective and the copula: 静か + だ.
    const noun = `${spelled}${token.surface}だ`
    const spelling = heads.has(noun) ? noun : spelled + token.basic
    // れる and せる are 接尾: 刺さ + れる is 刺す, not 刺される, the potential of 刺さる.
    // It reads 申し訳ない as the noun 申し訳, with the mark of a word that takes ない, and ない.
    const isNai = token.basic === 'ない' && tokens[i - 1]?.detail === 'ナイ形容詞語幹'
    if (heads.has(spelling) && (spelling === noun || token.pos === '形容詞' || isNai || (token.pos === '動詞' && token.detail !== '接尾'))) return { ...token, spelling, previous: tokens[i - 1] }
    spelled += token.surface
  }
  return null
}

/** True when the tokens read the text from start to end as this Form of the Word (issue #178). The match must be whole words: 食べた in 食べたい ends inside たい. */
function isAnswer({ jp, en }, tokens, start, end, { word, form, dictionary, heads, saysCan }) {
  const first = tokens.findIndex((t) => t.start === start)
  const last = tokens.findIndex((t) => endsAt(t, end, form))
  // た in 食べたがる is たい, not the past.
  if (first < 0 || last < 0 || (tokens[last].basic === 'たい' && tokens[last].surface === 'た')) return false
  const head = findHead(tokens.slice(first, last + 1), heads)
  if (!head) return false
  const { spelling, basic, previous } = head
  const [before, text, after] = [jp.slice(0, start), jp.slice(start, end), jp.slice(end)]

  // 開けていただけませんか is 開けて + いただく.
  if (text.endsWith('いた') && /^だ(け[まなるれ]|[かきくいこ])/.test(after)) return false
  if (text.endsWith('ません') && after.startsWith('でした')) return false
  // 触るな is a command or "you touch, don't you", so 触る alone is no answer.
  if (form === 'dictionary' && /^な($|[^\p{L}]|よ)/u.test(after)) return false
  if (form === 'imperative' && !(head.conjugated.startsWith('命令') ? /^($|[^\p{L}\p{N}]|よ|と|って)/u : /^($|[。！!」』]|よ)/).test(after)) return false
  if (form === 'imperative negative' && !SAYS_DO_NOT.test(en)) return false

  if (saysCan !== undefined && saysCan !== SAYS_CAN.test(en)) return false
  if (SAME_SPELLING[word]?.({ before, text, after, en }) === false) return false
  // After a word that describes a noun, the Word is a noun: 時間の無駄だ, そんな怪我した. But 学生だ is a noun with the copula, and in 私の成人した息子, 私の belongs to 息子.
  const canBeNoun = spelling.endsWith('だ') ? word !== '学生だ' : /.する$/.test(spelling) && !isPlainNoun(tokens[last + 1])
  if (canBeNoun && describesNoun(tokens[first - 1])) return false
  // 静かで ends in the て-form of だ. 静かではなく and 静かである are other Forms, and で in 無料で is the Particle.
  if (form === 'te-form' && spelling.endsWith('だ') && (tokens[last].basic !== 'だ' || /^(は|も|な[いかくけ]|あ[るりっろれ]|ござ)/.test(after))) return false
  if (SHARED_POTENTIALS.includes(spelling)) {
    // 入れない is the potential of 入る or a plain Form of 入れる, so only one of the two can have the sentence.
    const isPotential = POTENTIAL_AFTER[spelling]?.test(before) || (SAYS_CAN.test(en) && !/(を|手に)$/.test(before) && !/^こと[がもは]?(でき|出来)/.test(after))
    const asksPotential = form.includes('potential')
    if (asksPotential !== (spelling === dictionary) && asksPotential !== isPotential) return false
  }

  // さっぱりできない is "cannot at all", not the potential of さっぱりする.
  if (previous) return !(basic === 'できる' && previous.pos === '副詞')
  if (scriptOf(head.surface[0]) === 'hiragana' && scriptOf(before.at(-1) ?? '') === 'hiragana' && head.detail === '非自立') return false
  if ([dictionary, spelling].some((word) => ['する', 'できる', '出来る'].includes(word)) && isSuruPart(tokens[first - 1])) return false
  // 見てはいない and 泣いてばかりいる are the ending 〜ている with a particle inside, and 手伝ってくれた is the ending 〜てくれる.
  const verbBefore = tokens.slice(0, first).findLast((t) => t.pos !== '助詞' || t.detail === '接続助詞')
  if (['いる', 'ある', 'おる', 'くれる', 'あげる'].includes(basic) && verbBefore?.detail === '接続助詞' && /^[てで]/.test(verbBefore.surface)) return false
  // お金がいる is 要る.
  if (basic === 'いる' && before.endsWith('が') && SAYS_NEED.test(en)) return false
  // 学生ではありません and 高くありません are the negative of だ and 高い, and あれ is "that one".
  return !(basic === 'ある' && (form === 'imperative' || /(で[はも]?|じゃ|く[はも]?)$/.test(before)))
}

/**
 * Finds, per Word, the Accepted Answers in one sentence { jp, en }. A match inside a longer match of the
 * same Word does not count (書いた inside 書いたら is the conditional, not the past). A match that
 * continues a word starting before it does not count either (会う inside 出会う).
 * Returns Map word -> [{ start, text, forms }].
 */
export function findAnswers(sentence, { index, maxLength }, tokenize) {
  const text = sentence.jp
  const found = new Map()
  let tokens
  for (let start = 0; start < text.length; start++) {
    for (let length = 1; length <= maxLength && start + length <= text.length; length++) {
      const hits = index.get(text.slice(start, start + length))
      if (!hits) continue
      // shortcut: a kanji or katakana before the same script counts as one word (会う inside 出会う), so 今日会う is skipped too; let the tokens decide when a Word runs short of sentences.
      if (start > 0 && scriptOf(text[start - 1]) === scriptOf(text[start]) && ['kanji', 'katakana'].includes(scriptOf(text[start]))) continue
      const next = text[start + length] ?? ''
      tokens ??= readTokens(text, tokenize)
      for (const hit of hits) {
        const { word, form } = hit
        if (!isAnswer(sentence, tokens, start, start + length, hit)) continue
        // 暮らすなんて is 暮らす + なんて, not the imperative negative 暮らすな.
        if (form === 'imperative negative' && scriptOf(next) === 'hiragana' && next !== 'よ') continue
        if (!found.has(word)) found.set(word, [])
        found.get(word).push({ start, end: start + length, text: text.slice(start, start + length), form })
      }
    }
  }
  const result = new Map()
  for (const [word, matches] of found) {
    const outer = matches.filter((m) => !matches.some((o) => o !== m && o.start <= m.start && o.end >= m.end && o.end - o.start > m.end - m.start))
    const byPlace = new Map()
    for (const m of outer) {
      const key = `${m.start}:${m.end}`
      if (!byPlace.has(key)) byPlace.set(key, { start: m.start, text: m.text, forms: [] })
      byPlace.get(key).forms.push(m.form)
    }
    result.set(word, [...byPlace.values()])
  }
  return result
}

/** Rule 3 for one Word: exactly one Accepted Answer, and it belongs to one Form only. */
export function judge(matches, text) {
  // The text check also catches a second copy that the boundary rule skipped, so the blank is never ambiguous.
  if (matches.length !== 1 || text.split(matches[0].text).length !== 2) return { ok: false, reason: 'contains more than one Accepted Answer of the Word' }
  const forms = [...new Set(matches[0].forms)]
  if (forms.length !== 1) return { ok: false, reason: 'the Accepted Answer fits more than one Form' }
  return { ok: true, form: forms[0], blank: matches[0].text }
}

/** Why the native-speaker and quality filter of ADR 0006 drops a sentence. */
export const DISTRUST = { native: 'not owned by a native Japanese speaker', notOk: 'marked as not OK on Tatoeba' }

/** Throws when either data is missing, because the filter must never be skipped silently. */
export async function readTrust(userLines, ratingLines) {
  const natives = new Set()
  for await (const line of userLines) {
    const [lang, level, user] = line.split('\t')
    if (lang === 'jpn' && level === NATIVE_LEVEL) natives.add(user)
  }
  const notOk = new Set()
  for await (const line of ratingLines) {
    const [, id, review] = line.split('\t')
    if (review === NOT_OK) notOk.add(Number(id))
  }
  const missing = natives.size === 0 ? `user-language data (${FILES.users})` : notOk.size === 0 ? `quality data (${FILES.ratings})` : null
  if (missing) throw new Error(`The Tatoeba export has no ${missing}. The build needs it to keep only native, not-bad sentences (ADR 0006). Run again with --refresh, or check https://tatoeba.org/downloads.`)
  return {
    reason: ({ id, user }) => (!natives.has(user) ? DISTRUST.native : notOk.has(id) ? DISTRUST.notOk : null),
  }
}

// ---- Data loading ----

export function download(refresh) {
  mkdirSync(cacheDir, { recursive: true })
  for (const path of Object.values(FILES)) {
    const file = join(cacheDir, path.split('/').pop())
    try {
      if (refresh || !existsSync(file)) execFileSync('curl', ['-sSfL', '-o', file, `${EXPORTS}/${path}`], { stdio: 'inherit' })
    } catch (cause) {
      throw new Error(`Could not download ${EXPORTS}/${path}. The build needs it (ADR 0006); the Tatoeba export can have moved or renamed the file.`, { cause })
    }
  }
}

/** Both filters of ADR 0006, read from the cached export. */
export const loadTrust = () => readTrust(lines('users'), lines('ratings'))

/** Streams the lines of a plain file, a .bz2 file or the single file inside a .tar.bz2. bzip2 ships with Git for Windows, macOS and Linux. */
export async function* lines(name) {
  const file = FILES[name].split('/').pop()
  if (!file.endsWith('.bz2')) {
    yield* createInterface({ input: createReadStream(join(cacheDir, file)), crlfDelay: Infinity })
    return
  }
  // A relative name in cwd: GNU tar reads "C:\..." as a remote host.
  const options = { cwd: cacheDir, stdio: ['ignore', 'pipe', 'inherit'] }
  const child = file.endsWith('.tar.bz2') ? spawn('tar', ['-xOjf', file], options) : spawn('bzip2', ['-dc', file], options)
  const exit = new Promise((resolve, reject) => {
    child.on('error', reject)
    child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`Could not decompress ${file} (exit code ${code}).`))))
  })
  yield* createInterface({ input: child.stdout, crlfDelay: Infinity })
  await exit
}

/** The curated Words, their Forms and the lookup of their Accepted Answers. An unverified Word gets no Example Sentence. */
export function curatedAnswers(engine) {
  const [words, common, uncommon, rules] = ['words.json', 'jmdict-common.json', 'jmdict-uncommon.json', 'rules.json'].map((name) => JSON.parse(readFileSync(join(root, 'data', name), 'utf8')))
  const conjugations = engine.calculateAllConjugations(words, rules)
  const readings = engine.calculateAllReadingConjugations(words, rules)
  const wordForms = {}
  for (const key of Object.keys(words)) {
    if (words[key].unverified) continue
    const { kanji, hiragana } = engine.getVerbForms(conjugations[key], readings[key])
    wordForms[key] = KANA_TOO.includes(key) ? Object.fromEntries(Object.keys(kanji).map((form) => [form, [...new Set([...kanji[form], ...hiragana[form]])]])) : kanji
  }
  const otherWords = Object.entries({ ...uncommon, ...common, ...words }).filter(([key]) => !engine.POTENTIAL_WORDS.includes(key))
  return { words, wordForms, answerIndex: buildAnswerIndex(wordForms, new Set(otherWords.flatMap(([key, word]) => [key, engine.kanjiForm(word.dictionary)]))) }
}

async function loadEngine() {
  // runnerImport runs in-process: a dev server's ssrLoadModule timed out after 60 s on each module. The engine has only relative imports, so no config.
  const { runnerImport } = await import('vite')
  return (await runnerImport(join(root, 'src', 'engine', 'index.ts'), { configFile: false, logLevel: 'error' })).module
}

async function main() {
  download(process.argv.includes('--refresh'))
  const engine = await loadEngine()
  const { words, wordForms, answerIndex } = curatedAnswers(engine)
  const tokenize = await makeTokenizer()

  const trust = await loadTrust()

  const dropped = { [DISTRUST.native]: 0, [DISTRUST.notOk]: 0, [`longer than ${MAX_LENGTH} characters`]: 0, 'no English translation': 0, 'contains no Accepted Answer of any Word': 0 }
  const candidates = new Map()
  let total = 0
  for await (const line of lines('jpn')) {
    const [id, , text, user] = line.split('\t')
    total++
    const distrust = trust.reason({ id: Number(id), user })
    if (distrust) dropped[distrust]++
    else if ([...text].length > MAX_LENGTH) dropped[`longer than ${MAX_LENGTH} characters`]++
    else candidates.set(Number(id), text)
  }

  const englishOf = new Map()
  for await (const line of lines('links')) {
    const [jpn, eng] = line.split('\t').map(Number)
    if (candidates.has(jpn) && (!englishOf.has(jpn) || eng < englishOf.get(jpn))) englishOf.set(jpn, eng)
  }
  const wanted = new Set(englishOf.values())
  const englishText = new Map()
  for await (const line of lines('eng')) {
    const [id, , text] = line.split('\t')
    if (wanted.has(Number(id))) englishText.set(Number(id), text)
  }

  const perWord = { 'contains more than one Accepted Answer of the Word': 0, 'the Accepted Answer fits more than one Form': 0, [`over the limit of ${PER_WORD_FORM} sentences per Word and Form`]: 0 }
  const sentences = {}
  const count = (key, form) => (sentences[key] ?? []).filter((s) => s.form === form).length
  for (const [id, text] of [...candidates].sort((a, b) => a[0] - b[0])) {
    const en = englishText.get(englishOf.get(id))
    if (!en) {
      dropped['no English translation']++
      continue
    }
    const found = findAnswers({ jp: text, en }, answerIndex, tokenize)
    if (found.size === 0) dropped['contains no Accepted Answer of any Word']++
    for (const [key, matches] of found) {
      if (MISREAD[key]?.includes(id)) continue
      const verdict = judge(matches, text)
      if (!verdict.ok) perWord[verdict.reason]++
      else if (count(key, verdict.form) >= PER_WORD_FORM) perWord[`over the limit of ${PER_WORD_FORM} sentences per Word and Form`]++
      else (sentences[key] ??= []).push({ jp: text, en, form: verdict.form, blank: verdict.blank, id })
    }
  }

  // The hand-written sentences of the old beta mode stay, as Example Sentences in the dictionary Form.
  const hand = JSON.parse(readFileSync(handPath, 'utf8'))
  for (const [key, list] of Object.entries(hand)) {
    for (const { jp, en } of list) (sentences[key] ??= []).unshift({ jp, en, form: 'dictionary', blank: words[key].dictionary })
  }

  const sorted = Object.fromEntries(Object.keys(words).filter((key) => sentences[key]).map((key) => [key, sentences[key]]))
  // One Word per line: compact, but a re-run still gives a readable diff.
  writeFileSync(outPath, '{\n' + Object.entries(sorted).map(([key, list]) => `${JSON.stringify(key)}: ${JSON.stringify(list)}`).join(',\n') + '\n}\n')

  const kept = Object.values(sorted).flat()
  const pairs = Object.values(sorted).reduce((n, list) => n + new Set(list.map((s) => s.form)).size, 0)
  const noSentence = Object.keys(wordForms).filter((key) => !sorted[key])
  const exportDate = statSync(join(cacheDir, FILES.jpn.split('/').pop())).mtime.toISOString().slice(0, 10)
  writeFileSync(
    reportPath,
    [
      '# Example Sentences from Tatoeba',
      '',
      `Made by \`node scripts/build-sentences.mjs\` from the Tatoeba export downloaded on ${exportDate}. Do not edit by hand.`,
      '',
      `${total} Japanese sentences read. ${kept.length} Example Sentences kept (${kept.filter((s) => s.id).length} from Tatoeba, ${kept.filter((s) => !s.id).length} hand-written) for ${Object.keys(sorted).length} Words and ${pairs} Word × Form pairs.`,
      '',
      '## Sentences dropped',
      '',
      '| Reason | Sentences |',
      '|---|---|',
      ...Object.entries(dropped).map(([reason, n]) => `| ${reason} | ${n} |`),
      '',
      'A sentence can contain several Words. These counts are per Word and sentence:',
      '',
      '| Reason | Word × sentence pairs |',
      '|---|---|',
      ...Object.entries(perWord).map(([reason, n]) => `| ${reason} | ${n} |`),
      '',
      '## Sentences kept per Form',
      '',
      '| Form | Sentences |',
      '|---|---|',
      ...Object.entries(kept.reduce((acc, s) => ({ ...acc, [s.form]: (acc[s.form] ?? 0) + 1 }), {}))
        .sort((a, b) => b[1] - a[1])
        .map(([form, n]) => `| ${form} | ${n} |`),
      '',
      `## Words with no sentence (${noSentence.length})`,
      '',
      noSentence.join('、'),
      '',
    ].join('\n'),
  )
  console.log(`Example Sentences of Words: kept ${kept.length}, dropped ${Object.values(dropped).reduce((a, b) => a + b, 0)} (${dropped[DISTRUST.native]} not by a native speaker, ${dropped[DISTRUST.notOk]} marked as not OK).`)
  console.log(`Kept ${kept.length} sentences for ${Object.keys(sorted).length} Words. ${noSentence.length} Words have no sentence. See ${reportPath}`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
