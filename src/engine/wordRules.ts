// What one Word does differently from the rules of its Verb Group (issues #178 and #180). keigo.ts holds the irregular keigo answers.
import { kanjiForm } from './furigana'
import type { GroupRules, Rules, Word } from './types'

/** Verbs that already mean "can ~", or that name something no one decides to do (Japan Foundation, 可能形 活-06), also at the end of a phrase: 話がわかる. Not 計り知る: 計り知れない is right. */
const NO_POTENTIAL = /(分か|わか|判|でき|出来|見え|視え|聞こえ)る$|^(要|知|かか|掛か|罹|架か|係)る$|が(かか|掛か)る$/

/** Words that are the potential of another verb already: 読める is "can read", so 読められる is wrong. */
export const POTENTIAL_WORDS = [
  '言える', '話せる', '使える', '飲める', '食える', '読める', '眠れる', '貰える', '頂ける', '釣れる', '見抜ける', '言い表せる', '頷ける', '彷徨える', 'もてる',
  '食べられる', '居られる', '見られる', '切り捨てられる', '見れる', '寝れる', '着れる', '撮れる', '採れる', '捕れる', '穫れる', '獲れる',
]

/**
 * Verbs for something that no one decides to do: no 降れる, no 割れられる. OJAD, the accent dictionary of the University of Tokyo, gives them every Form but the potential.
 * Two more, 慣れる and 開く(あく), are in 楠本 2009, and 降り出す follows 降る. Not here: verbs whose potential is in use all the same, such as 残れる and 見落とせない.
 */
// shortcut: only the verbs that OJAD has, so a rarer one like 芽吹く keeps its potential; add Words when a Learner meets one.
export const NOT_DECIDED = new Set([
  '相次ぐ', '遭う', '赤らむ', '飽きる', '呆れる', '開く(あく)', 'あせる (こえが～)', '焦る', '悪化', '当てはまる', 'あふれる', '余る', '改まる', '現れる', '荒れる', '慌てる', '痛む', '遺伝', '意味', '～味', '入り組む', '飢える',
  '受かる', '生まれる', '売り切れる', '潤う', '売れる', '植わる', '影響', '老いる', '遅れる', '起こる', '恐れ入る', '陥る', '落ち込む', '落る', '劣る', '衰える', '怯える', '溺れる', '思える', '及ぶ', '折れる', '駆け出す', '欠ける',
  '霞む', '片付く', '叶う', '枯れる', '涸れる', '乾く', '渇く', '効く', 'きしむ', '傷付く', '気に入る', '決まる', '共通', '切れる', '緊迫', '食い入る', '腐る', '曇る', 'くれる', '暮れる', '結晶', '欠乏', '煙る', '凍る', '焦げる',
  '凍える', '異なる', '困る', '混む', '込む', '懲りる', '壊れる', '混雑', '混乱', '冴える', '栄える', '先立つ', '咲く', '刺さる', '差し掛かる', '差し支える', '定まる', '錆びる', '冷める', '覚める', '障る', '仕上がる', '湿気る',
  '湿気る(しける)', '静まり返る', '失脚', '萎びる', 'しびれる', 'しぼむ', '閉まる', '染み入る', '染みる', '湿る', '洒落る', '出血', '生じる', '白む', '渋滞', '透き通る', '空く', '竦む', '優れる', '廃れる', '清む', '済む', '澄む',
  '擦れる', 'ずれる', '育つ', '備わる', '具わる', '聳える', '逸れる', '揃う', '存じる', '断える', '絶える', '倒れる', '助かる', '立ち尽くす', '建つ', '経つ', '棚引く', '溜まる', '足りる', '足る', '弛む', '垂れる', '違う', '縮れる',
  '散らかる', '散らばる', '散る', '通じる', '疲れる', '突き当たる', '尽きる', '付く', '点く', '次ぐ', '伝わる', '突っ立つ', '務まる', '潰れる', 'つまずく', '詰まる', '積もる', '照り返す', '照る', '出来上がる', '出くわす', '出回る', '伝染',
  '遠ざかる', '遠のく', '尖る', 'とぎれる', '溶ける', '解ける', '途絶える', '整う', '届く', '滞る', '隣り合う', '飛び交う', '飛び散る', '取れる', 'とろける', '治る', '直る', '長引く', '亡くなる', '無くなる', '成り立つ', '生る', '鳴る',
  '慣れる', '馴れる', '似合う', '煮える', '匂う', '似通う', '賑わう', '濁る', '滲む', '鈍る', '似る', '伸びる', '延びる', '映える', '生える', '捗る', '剥げる', '挟まる', '始まる', '外れる', '果てる', '流行る', '晴れる', '腫れる',
  '冷える', '歪む(ひずむ)', '潜む', 'ひびが入る', '響く', '怯む', '比例', '広がる', '広まる', '増える', '深まる', '膨らむ', '膨れる', '更ける', '老ける', '耽る', '塞がる', '不足', '附属', '降りかかる', '降り積もる', '降り止む', '降り出す', '降る', '凝る(こごる)',
  '震える', '凹む', '隔たる', '減る', '経る', '勉強になる', '綻びる', '解ける(ほどける)', '滅びる', '滅ぶ', 'ぼやける', 'まごつく', '勝る', '麻痺', '見当たる', '満ちる', '見つかる', '見慣れる', '間違う', '迷惑', '恵まれる', '儲かる', '燃える',
  '文字化け', '基づく', 'もめる', '漏れる', '焼けただれる', '焼ける', '破れる', '止む', '病む', '歪む', '由来', '緩む', '弱まる', '弱る', '流行', '湧き出る', '沸く', '湧く', '割れる',
])

/** One-kanji する verbs (JMdict: vs-s, and 値する). They are one word, so 〜できる, 〜なさる and 〜いたす do not fit: 達できる and 達なさる are wrong. */
export const ONE_KANJI_SURU = ['値する', '化する', '関する', '対する', '達する', '罰する', '接する', '熱する', '察する', '制する', '題する', '脱する', '徹する', '面する', '有する', '要する', '反する']

/** These say 属しない as well as 属さない, in at least 1 of 5 cases (Tanomura 2009, table 1). 愛する and the others say 愛さない. */
export const BOTH_NEGATIVES = ['属する', '害する', '称する']

/** The Forms that a Word does not have. A name stands for every Form with that name in it: "potential" is also "polite potential negative". */
function missingForms(key: string, word: Word): string[] {
  const dictionary = kanjiForm(word.dictionary)
  if (ONE_KANJI_SURU.includes(key)) return ['potential', 'sonkeigo', 'kenjougo']
  // 居ている is wrong: 居る is already "is there", as いる is.
  if (dictionary === '居る') return ['progressive']
  // Of the 愛する Verb Group, only 愛する has a potential in use: 愛せる.
  if (word.group === 'aisuru' && key !== '愛する') return ['potential']
  return NO_POTENTIAL.test(dictionary) || POTENTIAL_WORDS.includes(key) || NOT_DECIDED.has(key) ? ['potential'] : []
}

/** The rules for one Word: the rules of its Verb Group with the Word's own changes. A Word with no change gets the same object back. */
export function wordRules(key: string, word: Word, rules: Rules): Rules {
  const missing = missingForms(key, word)
  // お世話になる has its お already, and お does not go in front of a whole phrase: おお世話になりになる and お風邪をひきになる are wrong.
  const noPrefix = word.phrase || /^[おご御]/.test(word.dictionary)
  const bothNegatives = BOTH_NEGATIVES.includes(key)
  const isKureru = word.dictionary === 'くれる'
  const endsInIi = word.group === 'ii' && word.dictionary !== 'いい'
  // OJAD: 罰する, 達する and the others with っ have 〜せられる. 〜される is in use too.
  const hasSerareru = ONE_KANJI_SURU.includes(key) && word.reading.endsWith('っする')
  if (!missing.length && !noPrefix && !bothNegatives && !word.sasou && !isKureru && !endsInIi) return rules

  const own: GroupRules = {}
  for (const [form, rule] of Object.entries(rules[word.group] ?? {})) {
    if (missing.some((name) => form.split(' ').includes(name))) continue
    const forms = rule.forms.flatMap((r) => {
      if (noPrefix && r.prefix) return []
      // くれ is the whole imperative of くれる (JMdict: v1-s): no くれろ, no くれよ.
      if (isKureru && form === 'imperative') return r.after === 'ろ' ? [{ before: 'れる', after: 'れ', exception: true }] : []
      // 食いつきがいい → 食いつきが良くない
      if (endsInIi) return [{ before: 'いい', after: r.result }]
      if (word.sasou && r.after?.startsWith('そう')) return [{ ...r, after: `さ${r.after}`, exception: true }]
      if (hasSerareru && r.after?.startsWith('され')) return [{ ...r, after: r.after.replace('され', 'せられ') }, r]
      if (bothNegatives && r.after?.startsWith('さな')) return [r, { ...r, after: r.after.replace('さな', 'しな') }]
      return [r]
    })
    if (forms.length) own[form] = { ...rule, forms }
  }
  return { ...rules, [word.group]: own }
}
