// Golden Table: hand-written Accepted Answers from standard textbook conjugation tables.
// Never generate these rows from rules.json - then the test would only compare the rules with themselves.
import { describe, expect, it } from 'vitest'
import commonData from '@/data/jmdict-common.json'
import uncommonData from '@/data/jmdict-uncommon.json'
import rulesData from '@/data/rules.json'
import wordsData from '@/data/words.json'
import { calculateAllConjugations, calculateAllReadingConjugations, getVerbForms } from './conjugate'
import { HUMBLE_WORDS, KEIGO_IRREGULARS } from './keigo'
import { DEFAULT_OPTIONS, FORM_OPTION_KEYS, GROUP_OPTION_KEYS } from './options'
import { calculateTransformations } from './transformations'
import { validQuestion } from './validQuestion'
import type { Rules, VerbFormSet, WordsMap } from './types'
import { BOTH_NEGATIVES, NOT_DECIDED, ONE_KANJI_SURU, POTENTIAL_WORDS, wordRules } from './wordRules'

const words = wordsData as unknown as WordsMap
/** The curated Words and the Words from JMdict. */
const allWords = { ...uncommonData, ...commonData, ...wordsData } as unknown as WordsMap
const rules = rulesData as unknown as Rules

/** "form = answer, answer" per line. Every Form that a Verb Group has must be listed. */
function table(text: string): Record<string, string[]> {
  return Object.fromEntries(
    text
      .trim()
      .split('\n')
      .map((line) => {
        const [form, answers] = line.split('=').map((s) => s.trim())
        return [form, answers.split(',').map((s) => s.trim())]
      }),
  )
}

function formsOf(key: string): VerbFormSet {
  const one = { [key]: allWords[key] }
  return getVerbForms(calculateAllConjugations(one, rules)[key], calculateAllReadingConjugations(one, rules)[key])
}

const sorted = (xs: string[]) => [...xs].sort()

/** One representative Word per Verb Group (kanji answers), keyed by Word key. */
const GOLDEN: Record<string, { group: string; answers: Record<string, string[]> }> = {
  書く: {
    group: 'godan',
    answers: table(`
dictionary = 書く
sonkeigo = お書きになる
polite sonkeigo = お書きになります
kenjougo = お書きする
polite kenjougo = お書きします
negative = 書かない
polite = 書きます
polite negative = 書きません
past = 書いた
past negative = 書かなかった
polite past = 書きました
polite past negative = 書きませんでした
te-form = 書いて
te-form negative = 書かなくて, 書かないで
conditional = 書いたら
conditional negative = 書かなかったら
provisional = 書けば
provisional negative = 書かなければ
potential = 書ける
potential negative = 書けない
polite potential = 書けます
polite potential negative = 書けません
passive = 書かれる
passive negative = 書かれない
passive past = 書かれた
passive past negative = 書かれなかった
passive te-form = 書かれて
polite passive = 書かれます
polite passive negative = 書かれません
polite passive past = 書かれました
polite passive past negative = 書かれませんでした
causative = 書かせる
causative negative = 書かせない
causative past = 書かせた
causative past negative = 書かせなかった
causative passive = 書かせられる, 書かされる
causative passive negative = 書かせられない, 書かされない
causative passive past = 書かせられた, 書かされた
causative passive past negative = 書かせられなかった, 書かされなかった
imperative = 書け
imperative negative = 書くな
progressive = 書いている
progressive negative = 書いていない
polite progressive = 書いています
polite progressive negative = 書いていません
progressive past = 書いていた
progressive past negative = 書いていなかった
polite progressive past = 書いていました
polite progressive past negative = 書いていませんでした
desire = 書きたい
desire negative = 書きたくない
desire past = 書きたかった
desire past negative = 書きたくなかった
desire te-form = 書きたくて
desire te-form negative = 書きたくなくて
desire polite = 書きたいです
desire polite negative = 書きたくないです, 書きたくありません
desire polite past = 書きたかったです
desire polite past negative = 書きたくなかったです, 書きたくありませんでした
volitional = 書こう
polite volitional = 書きましょう
tari = 書いたり
tari negative = 書かなかったり
zu = 書かず
nagara = 書きながら
sou = 書きそう
polite sou = 書きそうです
obligation = 書かなければならない, 書かなければいけない, 書かなくてはならない, 書かなくてはいけない
polite obligation = 書かなければなりません, 書かなければいけません, 書かなくてはなりません, 書かなくてはいけません
prohibition = 書いてはいけない, 書いてはならない
polite prohibition = 書いてはいけません, 書いてはなりません
polite causative = 書かせます
polite causative negative = 書かせません
polite causative past = 書かせました
polite causative past negative = 書かせませんでした
polite causative passive = 書かせられます, 書かされます
polite causative passive negative = 書かせられません, 書かされません
polite causative passive past = 書かせられました, 書かされました
polite causative passive past negative = 書かせられませんでした, 書かされませんでした
`),
  },
  食べる: {
    group: 'ichidan',
    answers: table(`
dictionary = 食べる
sonkeigo = 召し上がる
polite sonkeigo = 召し上がります
kenjougo = いただく
polite kenjougo = いただきます
negative = 食べない
polite = 食べます
polite negative = 食べません
past = 食べた
past negative = 食べなかった
polite past = 食べました
polite past negative = 食べませんでした
te-form = 食べて
te-form negative = 食べなくて, 食べないで
conditional = 食べたら
conditional negative = 食べなかったら
provisional = 食べれば
provisional negative = 食べなければ
potential = 食べられる, 食べれる
potential negative = 食べられない
polite potential = 食べられます
polite potential negative = 食べられません
passive = 食べられる
passive negative = 食べられない
passive past = 食べられた
passive past negative = 食べられなかった
passive te-form = 食べられて
polite passive = 食べられます
polite passive negative = 食べられません
polite passive past = 食べられました
polite passive past negative = 食べられませんでした
causative = 食べさせる
causative negative = 食べさせない
causative past = 食べさせた
causative past negative = 食べさせなかった
causative passive = 食べさせられる
causative passive negative = 食べさせられない
causative passive past = 食べさせられた
causative passive past negative = 食べさせられなかった
imperative = 食べろ
imperative negative = 食べるな
progressive = 食べている
progressive negative = 食べていない
polite progressive = 食べています
polite progressive negative = 食べていません
progressive past = 食べていた
progressive past negative = 食べていなかった
polite progressive past = 食べていました
polite progressive past negative = 食べていませんでした
desire = 食べたい
desire negative = 食べたくない
desire past = 食べたかった
desire past negative = 食べたくなかった
desire te-form = 食べたくて
desire te-form negative = 食べたくなくて
desire polite = 食べたいです
desire polite negative = 食べたくないです, 食べたくありません
desire polite past = 食べたかったです
desire polite past negative = 食べたくなかったです, 食べたくありませんでした
volitional = 食べよう
polite volitional = 食べましょう
tari = 食べたり
tari negative = 食べなかったり
zu = 食べず
nagara = 食べながら
sou = 食べそう
polite sou = 食べそうです
obligation = 食べなければならない, 食べなければいけない, 食べなくてはならない, 食べなくてはいけない
polite obligation = 食べなければなりません, 食べなければいけません, 食べなくてはなりません, 食べなくてはいけません
prohibition = 食べてはいけない, 食べてはならない
polite prohibition = 食べてはいけません, 食べてはなりません
polite causative = 食べさせます
polite causative negative = 食べさせません
polite causative past = 食べさせました
polite causative past negative = 食べさせませんでした
polite causative passive = 食べさせられます
polite causative passive negative = 食べさせられません
polite causative passive past = 食べさせられました
polite causative passive past negative = 食べさせられませんでした
`),
  },
  勉強: {
    group: 'suru',
    answers: table(`
dictionary = 勉強する
sonkeigo = 勉強なさる
polite sonkeigo = 勉強なさいます
kenjougo = 勉強いたす
polite kenjougo = 勉強いたします
negative = 勉強しない
polite = 勉強します
polite negative = 勉強しません
past = 勉強した
past negative = 勉強しなかった
polite past = 勉強しました
polite past negative = 勉強しませんでした
te-form = 勉強して
te-form negative = 勉強しなくて, 勉強しないで
conditional = 勉強したら
conditional negative = 勉強しなかったら
provisional = 勉強すれば
provisional negative = 勉強しなければ
potential = 勉強できる
potential negative = 勉強できない
polite potential = 勉強できます
polite potential negative = 勉強できません
passive = 勉強される
passive negative = 勉強されない
passive past = 勉強された
passive past negative = 勉強されなかった
passive te-form = 勉強されて
polite passive = 勉強されます
polite passive negative = 勉強されません
polite passive past = 勉強されました
polite passive past negative = 勉強されませんでした
causative = 勉強させる
causative negative = 勉強させない
causative past = 勉強させた
causative past negative = 勉強させなかった
causative passive = 勉強させられる
causative passive negative = 勉強させられない
causative passive past = 勉強させられた
causative passive past negative = 勉強させられなかった
imperative = 勉強しろ
imperative negative = 勉強するな
progressive = 勉強している
progressive negative = 勉強していない
polite progressive = 勉強しています
polite progressive negative = 勉強していません
progressive past = 勉強していた
progressive past negative = 勉強していなかった
polite progressive past = 勉強していました
polite progressive past negative = 勉強していませんでした
desire = 勉強したい
desire negative = 勉強したくない
desire past = 勉強したかった
desire past negative = 勉強したくなかった
desire te-form = 勉強したくて
desire te-form negative = 勉強したくなくて
desire polite = 勉強したいです
desire polite negative = 勉強したくないです, 勉強したくありません
desire polite past = 勉強したかったです
desire polite past negative = 勉強したくなかったです, 勉強したくありませんでした
volitional = 勉強しよう
polite volitional = 勉強しましょう
tari = 勉強したり
tari negative = 勉強しなかったり
zu = 勉強せず
nagara = 勉強しながら
sou = 勉強しそう
polite sou = 勉強しそうです
obligation = 勉強しなければならない, 勉強しなければいけない, 勉強しなくてはならない, 勉強しなくてはいけない
polite obligation = 勉強しなければなりません, 勉強しなければいけません, 勉強しなくてはなりません, 勉強しなくてはいけません
prohibition = 勉強してはいけない, 勉強してはならない
polite prohibition = 勉強してはいけません, 勉強してはなりません
polite causative = 勉強させます
polite causative negative = 勉強させません
polite causative past = 勉強させました
polite causative past negative = 勉強させませんでした
polite causative passive = 勉強させられます
polite causative passive negative = 勉強させられません
polite causative passive past = 勉強させられました
polite causative passive past negative = 勉強させられませんでした
`),
  },
  愛する: {
    group: 'aisuru',
    answers: table(`
dictionary = 愛する
negative = 愛さない
polite = 愛します
polite negative = 愛しません
past = 愛した
past negative = 愛さなかった
polite past = 愛しました
polite past negative = 愛しませんでした
te-form = 愛して
te-form negative = 愛さなくて, 愛さないで
conditional = 愛したら
conditional negative = 愛さなかったら
provisional = 愛すれば, 愛せば
provisional negative = 愛さなければ
potential = 愛せる
potential negative = 愛せない
polite potential = 愛せます
polite potential negative = 愛せません
passive = 愛される
passive negative = 愛されない
passive past = 愛された
passive past negative = 愛されなかった
passive te-form = 愛されて
polite passive = 愛されます
polite passive negative = 愛されません
polite passive past = 愛されました
polite passive past negative = 愛されませんでした
causative = 愛させる
causative negative = 愛させない
causative past = 愛させた
causative past negative = 愛させなかった
causative passive = 愛させられる
causative passive negative = 愛させられない
causative passive past = 愛させられた
causative passive past negative = 愛させられなかった
imperative = 愛せ, 愛せよ, 愛しろ
imperative negative = 愛するな
progressive = 愛している
progressive negative = 愛していない
polite progressive = 愛しています
polite progressive negative = 愛していません
progressive past = 愛していた
progressive past negative = 愛していなかった
polite progressive past = 愛していました
polite progressive past negative = 愛していませんでした
desire = 愛したい
desire negative = 愛したくない
desire past = 愛したかった
desire past negative = 愛したくなかった
desire te-form = 愛したくて
desire te-form negative = 愛したくなくて
desire polite = 愛したいです
desire polite negative = 愛したくないです, 愛したくありません
desire polite past = 愛したかったです
desire polite past negative = 愛したくなかったです, 愛したくありませんでした
volitional = 愛そう, 愛しよう
polite volitional = 愛しましょう
tari = 愛したり
tari negative = 愛さなかったり
zu = 愛さず, 愛せず
nagara = 愛しながら
sou = 愛しそう
polite sou = 愛しそうです
obligation = 愛さなければならない, 愛さなければいけない, 愛さなくてはならない, 愛さなくてはいけない
polite obligation = 愛さなければなりません, 愛さなければいけません, 愛さなくてはなりません, 愛さなくてはいけません
prohibition = 愛してはいけない, 愛してはならない
polite prohibition = 愛してはいけません, 愛してはなりません
polite causative = 愛させます
polite causative negative = 愛させません
polite causative past = 愛させました
polite causative past negative = 愛させませんでした
polite causative passive = 愛させられます
polite causative passive negative = 愛させられません
polite causative passive past = 愛させられました
polite causative passive past negative = 愛させられませんでした
`),
  },
  来る: {
    group: 'kuru',
    answers: table(`
dictionary = 来る
sonkeigo = いらっしゃる, おいでになる, 見える, お見えになる
polite sonkeigo = いらっしゃいます, おいでになります, 見えます, お見えになります
kenjougo = 参る
polite kenjougo = 参ります
negative = 来ない
polite = 来ます
polite negative = 来ません
past = 来た
past negative = 来なかった
polite past = 来ました
polite past negative = 来ませんでした
te-form = 来て
te-form negative = 来なくて, 来ないで
conditional = 来たら
conditional negative = 来なかったら
provisional = 来れば
provisional negative = 来なければ
potential = 来られる
potential negative = 来られない
polite potential = 来られます
polite potential negative = 来られません
passive = 来られる
passive negative = 来られない
passive past = 来られた
passive past negative = 来られなかった
passive te-form = 来られて
polite passive = 来られます
polite passive negative = 来られません
polite passive past = 来られました
polite passive past negative = 来られませんでした
causative = 来させる
causative negative = 来させない
causative past = 来させた
causative past negative = 来させなかった
causative passive = 来させられる
causative passive negative = 来させられない
causative passive past = 来させられた
causative passive past negative = 来させられなかった
imperative = 来い
imperative negative = 来るな
progressive = 来ている
progressive negative = 来ていない
polite progressive = 来ています
polite progressive negative = 来ていません
progressive past = 来ていた
progressive past negative = 来ていなかった
polite progressive past = 来ていました
polite progressive past negative = 来ていませんでした
desire = 来たい
desire negative = 来たくない
desire past = 来たかった
desire past negative = 来たくなかった
desire te-form = 来たくて
desire te-form negative = 来たくなくて
desire polite = 来たいです
desire polite negative = 来たくないです, 来たくありません
desire polite past = 来たかったです
desire polite past negative = 来たくなかったです, 来たくありませんでした
volitional = 来よう
polite volitional = 来ましょう
tari = 来たり
tari negative = 来なかったり
zu = 来ず
nagara = 来ながら
sou = 来そう
polite sou = 来そうです
obligation = 来なければならない, 来なければいけない, 来なくてはならない, 来なくてはいけない
polite obligation = 来なければなりません, 来なければいけません, 来なくてはなりません, 来なくてはいけません
prohibition = 来てはいけない, 来てはならない
polite prohibition = 来てはいけません, 来てはなりません
polite causative = 来させます
polite causative negative = 来させません
polite causative past = 来させました
polite causative past negative = 来させませんでした
polite causative passive = 来させられます
polite causative passive negative = 来させられません
polite causative passive past = 来させられました
polite causative passive past negative = 来させられませんでした
`),
  },
  行く: {
    group: 'iku',
    answers: table(`
dictionary = 行く
sonkeigo = いらっしゃる, おいでになる
polite sonkeigo = いらっしゃいます, おいでになります
kenjougo = 参る, 伺う
polite kenjougo = 参ります, 伺います
negative = 行かない
polite = 行きます
polite negative = 行きません
past = 行った
past negative = 行かなかった
polite past = 行きました
polite past negative = 行きませんでした
te-form = 行って
te-form negative = 行かなくて, 行かないで
conditional = 行ったら
conditional negative = 行かなかったら
provisional = 行けば
provisional negative = 行かなければ
potential = 行ける
potential negative = 行けない
polite potential = 行けます
polite potential negative = 行けません
passive = 行かれる
passive negative = 行かれない
passive past = 行かれた
passive past negative = 行かれなかった
passive te-form = 行かれて
polite passive = 行かれます
polite passive negative = 行かれません
polite passive past = 行かれました
polite passive past negative = 行かれませんでした
causative = 行かせる
causative negative = 行かせない
causative past = 行かせた
causative past negative = 行かせなかった
causative passive = 行かせられる, 行かされる
causative passive negative = 行かせられない, 行かされない
causative passive past = 行かせられた, 行かされた
causative passive past negative = 行かせられなかった, 行かされなかった
imperative = 行け
imperative negative = 行くな
progressive = 行っている
progressive negative = 行っていない
polite progressive = 行っています
polite progressive negative = 行っていません
progressive past = 行っていた
progressive past negative = 行っていなかった
polite progressive past = 行っていました
polite progressive past negative = 行っていませんでした
desire = 行きたい
desire negative = 行きたくない
desire past = 行きたかった
desire past negative = 行きたくなかった
desire te-form = 行きたくて
desire te-form negative = 行きたくなくて
desire polite = 行きたいです
desire polite negative = 行きたくないです, 行きたくありません
desire polite past = 行きたかったです
desire polite past negative = 行きたくなかったです, 行きたくありませんでした
volitional = 行こう
polite volitional = 行きましょう
tari = 行ったり
tari negative = 行かなかったり
zu = 行かず
nagara = 行きながら
sou = 行きそう
polite sou = 行きそうです
obligation = 行かなければならない, 行かなければいけない, 行かなくてはならない, 行かなくてはいけない
polite obligation = 行かなければなりません, 行かなければいけません, 行かなくてはなりません, 行かなくてはいけません
prohibition = 行ってはいけない, 行ってはならない
polite prohibition = 行ってはいけません, 行ってはなりません
polite causative = 行かせます
polite causative negative = 行かせません
polite causative past = 行かせました
polite causative past negative = 行かせませんでした
polite causative passive = 行かせられます, 行かされます
polite causative passive negative = 行かせられません, 行かされません
polite causative passive past = 行かせられました, 行かされました
polite causative passive past negative = 行かせられませんでした, 行かされませんでした
`),
  },
  ある: {
    group: 'aru',
    answers: table(`
dictionary = ある
negative = ない
polite = あります
polite negative = ありません
past = あった
past negative = なかった
polite past = ありました
polite past negative = ありませんでした
te-form = あって
te-form negative = なくて, ないで
conditional = あったら
conditional negative = なかったら
provisional = あれば
provisional negative = なければ
imperative = あれ
imperative negative = あるな
volitional = あろう
polite volitional = ありましょう
tari = あったり
tari negative = なかったり
zu = あらず
nagara = ありながら
sou = ありそう
polite sou = ありそうです
prohibition = あってはいけない, あってはならない
polite prohibition = あってはいけません, あってはなりません
`),
  },
  いる: {
    group: 'iru',
    answers: table(`
dictionary = いる
sonkeigo = いらっしゃる, おいでになる
polite sonkeigo = いらっしゃいます, おいでになります
kenjougo = おる
polite kenjougo = おります
negative = いない
polite = います
polite negative = いません
past = いた
past negative = いなかった
polite past = いました
polite past negative = いませんでした
te-form = いて
te-form negative = いなくて, いないで
conditional = いたら
conditional negative = いなかったら
provisional = いれば
provisional negative = いなければ
potential = いられる
potential negative = いられない
polite potential = いられます
polite potential negative = いられません
imperative = いろ, いよ
imperative negative = いるな
passive = いられる
passive negative = いられない
passive past = いられた
passive past negative = いられなかった
passive te-form = いられて
polite passive = いられます
polite passive negative = いられません
polite passive past = いられました
polite passive past negative = いられませんでした
causative = いさせる
causative negative = いさせない
causative past = いさせた
causative past negative = いさせなかった
causative passive = いさせられる
causative passive negative = いさせられない
causative passive past = いさせられた
causative passive past negative = いさせられなかった
desire = いたい
desire negative = いたくない
desire past = いたかった
desire past negative = いたくなかった
desire te-form = いたくて
desire te-form negative = いたくなくて
desire polite = いたいです
desire polite negative = いたくないです, いたくありません
desire polite past = いたかったです
desire polite past negative = いたくなかったです, いたくありませんでした
volitional = いよう
polite volitional = いましょう
tari = いたり
tari negative = いなかったり
zu = いず
nagara = いながら
sou = いそう
polite sou = いそうです
obligation = いなければならない, いなければいけない, いなくてはならない, いなくてはいけない
polite obligation = いなければなりません, いなければいけません, いなくてはなりません, いなくてはいけません
prohibition = いてはいけない, いてはならない
polite prohibition = いてはいけません, いてはなりません
polite causative = いさせます
polite causative negative = いさせません
polite causative past = いさせました
polite causative past negative = いさせませんでした
polite causative passive = いさせられます
polite causative passive negative = いさせられません
polite causative passive past = いさせられました
polite causative passive past negative = いさせられませんでした
`),
  },
  高い: {
    group: 'i-adjective',
    answers: table(`
dictionary = 高い
negative = 高くない
polite = 高いです
polite negative = 高くないです, 高くありません
past = 高かった
past negative = 高くなかった
polite past = 高かったです
polite past negative = 高くなかったです, 高くありませんでした
te-form = 高くて
te-form negative = 高くなくて
conditional = 高かったら
conditional negative = 高くなかったら
provisional = 高ければ
provisional negative = 高くなければ
tari = 高かったり
tari negative = 高くなかったり
sou = 高そう
polite sou = 高そうです
`),
  },
  いい: {
    group: 'ii',
    answers: table(`
dictionary = いい
negative = 良くない
polite = いいです
polite negative = 良くないです, 良くありません
past = 良かった
past negative = 良くなかった
polite past = 良かったです
polite past negative = 良くなかったです, 良くありませんでした
te-form = 良くて
te-form negative = 良くなくて
conditional = 良かったら
conditional negative = 良くなかったら
provisional = 良ければ
provisional negative = 良くなければ
tari = 良かったり
tari negative = 良くなかったり
sou = 良さそう
polite sou = 良さそうです
`),
  },
  静かだ: {
    group: 'na-adjective',
    answers: table(`
dictionary = 静かだ
negative = 静かではない, 静かじゃない
polite = 静かです
polite negative = 静かではないです, 静かじゃないです, 静かではありません, 静かじゃありません
past = 静かだった
past negative = 静かではなかった, 静かじゃなかった
polite past = 静かでした
polite past negative = 静かではなかったです, 静かじゃなかったです, 静かではありませんでした, 静かじゃありませんでした
te-form = 静かで
te-form negative = 静かではなくて, 静かじゃなくて
conditional = 静かだったら
conditional negative = 静かではなかったら, 静かじゃなかったら
provisional = 静かなら, 静かならば, 静かであれば
provisional negative = 静かでなければ, 静かじゃなければ
tari = 静かだったり
tari negative = 静かではなかったり, 静かじゃなかったり
sou = 静かそう
polite sou = 静かそうです
`),
  },
  学生だ: {
    group: 'copula',
    answers: table(`
dictionary = 学生だ
negative = 学生ではない, 学生じゃない
polite = 学生です
polite negative = 学生ではないです, 学生じゃないです, 学生ではありません, 学生じゃありません
past = 学生だった
past negative = 学生ではなかった, 学生じゃなかった
polite past = 学生でした
polite past negative = 学生ではなかったです, 学生じゃなかったです, 学生ではありませんでした, 学生じゃありませんでした
te-form = 学生で
te-form negative = 学生ではなくて, 学生じゃなくて
conditional = 学生だったら, 学生なら
conditional negative = 学生ではなかったら, 学生じゃなかったら
provisional = 学生であれば
provisional negative = 学生でなければ, 学生ではなければ, 学生じゃなければ
tari = 学生だったり
tari negative = 学生ではなかったり, 学生じゃなかったり
`),
  },
  信ずる: {
    group: 'zuru',
    answers: table(`
dictionary = 信ずる
negative = 信じない
polite = 信じます
polite negative = 信じません
past = 信じた
past negative = 信じなかった
polite past = 信じました
polite past negative = 信じませんでした
te-form = 信じて
te-form negative = 信じなくて, 信じないで
conditional = 信じたら
conditional negative = 信じなかったら
provisional = 信じれば
provisional negative = 信じなければ
potential = 信じられる, 信じれる
potential negative = 信じられない
polite potential = 信じられます
polite potential negative = 信じられません
passive = 信じられる
passive negative = 信じられない
passive past = 信じられた
passive past negative = 信じられなかった
passive te-form = 信じられて
polite passive = 信じられます
polite passive negative = 信じられません
polite passive past = 信じられました
polite passive past negative = 信じられませんでした
causative = 信じさせる
causative negative = 信じさせない
causative past = 信じさせた
causative past negative = 信じさせなかった
causative passive = 信じさせられる
causative passive negative = 信じさせられない
causative passive past = 信じさせられた
causative passive past negative = 信じさせられなかった
imperative = 信じろ
imperative negative = 信じるな
progressive = 信じている
progressive negative = 信じていない
polite progressive = 信じています
polite progressive negative = 信じていません
progressive past = 信じていた
progressive past negative = 信じていなかった
polite progressive past = 信じていました
polite progressive past negative = 信じていませんでした
desire = 信じたい
desire negative = 信じたくない
desire past = 信じたかった
desire past negative = 信じたくなかった
desire te-form = 信じたくて
desire te-form negative = 信じたくなくて
desire polite = 信じたいです
desire polite negative = 信じたくないです, 信じたくありません
desire polite past = 信じたかったです
desire polite past negative = 信じたくなかったです, 信じたくありませんでした
volitional = 信じよう
polite volitional = 信じましょう
tari = 信じたり
tari negative = 信じなかったり
zu = 信じず, 信ぜず
nagara = 信じながら
sou = 信じそう
polite sou = 信じそうです
obligation = 信じなければならない, 信じなければいけない, 信じなくてはならない, 信じなくてはいけない
polite obligation = 信じなければなりません, 信じなければいけません, 信じなくてはなりません, 信じなくてはいけません
prohibition = 信じてはいけない, 信じてはならない
polite prohibition = 信じてはいけません, 信じてはなりません
polite causative = 信じさせます
polite causative negative = 信じさせません
polite causative past = 信じさせました
polite causative past negative = 信じさせませんでした
polite causative passive = 信じさせられます
polite causative passive negative = 信じさせられません
polite causative passive past = 信じさせられました
polite causative passive past negative = 信じさせられませんでした
`),
  },
  いらっしゃる: {
    group: 'honorific',
    answers: table(`
dictionary = いらっしゃる
negative = いらっしゃらない
polite = いらっしゃいます
polite negative = いらっしゃいません
past = いらっしゃった
past negative = いらっしゃらなかった
polite past = いらっしゃいました
polite past negative = いらっしゃいませんでした
te-form = いらっしゃって
te-form negative = いらっしゃらなくて, いらっしゃらないで
conditional = いらっしゃったら
conditional negative = いらっしゃらなかったら
provisional = いらっしゃれば
provisional negative = いらっしゃらなければ
potential = いらっしゃれる
potential negative = いらっしゃれない
polite potential = いらっしゃれます
polite potential negative = いらっしゃれません
passive = いらっしゃられる
passive negative = いらっしゃられない
passive past = いらっしゃられた
passive past negative = いらっしゃられなかった
passive te-form = いらっしゃられて
polite passive = いらっしゃられます
polite passive negative = いらっしゃられません
polite passive past = いらっしゃられました
polite passive past negative = いらっしゃられませんでした
causative = いらっしゃらせる
causative negative = いらっしゃらせない
causative past = いらっしゃらせた
causative past negative = いらっしゃらせなかった
causative passive = いらっしゃらせられる, いらっしゃらされる
causative passive negative = いらっしゃらせられない, いらっしゃらされない
causative passive past = いらっしゃらせられた, いらっしゃらされた
causative passive past negative = いらっしゃらせられなかった, いらっしゃらされなかった
imperative = いらっしゃい
imperative negative = いらっしゃるな
progressive = いらっしゃっている
progressive negative = いらっしゃっていない
polite progressive = いらっしゃっています
polite progressive negative = いらっしゃっていません
progressive past = いらっしゃっていた
progressive past negative = いらっしゃっていなかった
polite progressive past = いらっしゃっていました
polite progressive past negative = いらっしゃっていませんでした
desire = いらっしゃりたい
desire negative = いらっしゃりたくない
desire past = いらっしゃりたかった
desire past negative = いらっしゃりたくなかった
desire te-form = いらっしゃりたくて
desire te-form negative = いらっしゃりたくなくて
desire polite = いらっしゃりたいです
desire polite negative = いらっしゃりたくないです, いらっしゃりたくありません
desire polite past = いらっしゃりたかったです
desire polite past negative = いらっしゃりたくなかったです, いらっしゃりたくありませんでした
volitional = いらっしゃろう
polite volitional = いらっしゃいましょう
tari = いらっしゃったり
tari negative = いらっしゃらなかったり
zu = いらっしゃらず
nagara = いらっしゃりながら
sou = いらっしゃりそう
polite sou = いらっしゃりそうです
obligation = いらっしゃらなければならない, いらっしゃらなければいけない, いらっしゃらなくてはならない, いらっしゃらなくてはいけない
polite obligation = いらっしゃらなければなりません, いらっしゃらなければいけません, いらっしゃらなくてはなりません, いらっしゃらなくてはいけません
prohibition = いらっしゃってはいけない, いらっしゃってはならない
polite prohibition = いらっしゃってはいけません, いらっしゃってはなりません
polite causative = いらっしゃらせます
polite causative negative = いらっしゃらせません
polite causative past = いらっしゃらせました
polite causative past negative = いらっしゃらせませんでした
polite causative passive = いらっしゃらせられます, いらっしゃらされます
polite causative passive negative = いらっしゃらせられません, いらっしゃらされません
polite causative passive past = いらっしゃらせられました, いらっしゃらされました
polite causative passive past negative = いらっしゃらせられませんでした, いらっしゃらされませんでした
`),
  },
  問う: {
    group: 'tou',
    answers: table(`
dictionary = 問う
negative = 問わない
polite = 問います
polite negative = 問いません
past = 問うた
past negative = 問わなかった
polite past = 問いました
polite past negative = 問いませんでした
te-form = 問うて
te-form negative = 問わなくて, 問わないで
conditional = 問うたら
conditional negative = 問わなかったら
provisional = 問えば
provisional negative = 問わなければ
potential = 問える
potential negative = 問えない
polite potential = 問えます
polite potential negative = 問えません
passive = 問われる
passive negative = 問われない
passive past = 問われた
passive past negative = 問われなかった
passive te-form = 問われて
polite passive = 問われます
polite passive negative = 問われません
polite passive past = 問われました
polite passive past negative = 問われませんでした
causative = 問わせる
causative negative = 問わせない
causative past = 問わせた
causative past negative = 問わせなかった
causative passive = 問わせられる, 問わされる
causative passive negative = 問わせられない, 問わされない
causative passive past = 問わせられた, 問わされた
causative passive past negative = 問わせられなかった, 問わされなかった
imperative = 問え
imperative negative = 問うな
progressive = 問うている
progressive negative = 問うていない
polite progressive = 問うています
polite progressive negative = 問うていません
progressive past = 問うていた
progressive past negative = 問うていなかった
polite progressive past = 問うていました
polite progressive past negative = 問うていませんでした
desire = 問いたい
desire negative = 問いたくない
desire past = 問いたかった
desire past negative = 問いたくなかった
desire te-form = 問いたくて
desire te-form negative = 問いたくなくて
desire polite = 問いたいです
desire polite negative = 問いたくないです, 問いたくありません
desire polite past = 問いたかったです
desire polite past negative = 問いたくなかったです, 問いたくありませんでした
volitional = 問おう
polite volitional = 問いましょう
tari = 問うたり
tari negative = 問わなかったり
zu = 問わず
nagara = 問いながら
sou = 問いそう
polite sou = 問いそうです
obligation = 問わなければならない, 問わなければいけない, 問わなくてはならない, 問わなくてはいけない
polite obligation = 問わなければなりません, 問わなければいけません, 問わなくてはなりません, 問わなくてはいけません
prohibition = 問うてはいけない, 問うてはならない
polite prohibition = 問うてはいけません, 問うてはなりません
polite causative = 問わせます
polite causative negative = 問わせません
polite causative past = 問わせました
polite causative past negative = 問わせませんでした
polite causative passive = 問わせられます, 問わされます
polite causative passive negative = 問わせられません, 問わされません
polite causative passive past = 問わせられました, 問わされました
polite causative passive past negative = 問わせられませんでした, 問わされませんでした
`),
  },
}

/** 来る changes its kanji reading by Form (こ/き/く), so its kana answers get their own rows. */
const KURU_KANA = table(`
dictionary = くる
negative = こない
polite = きます
past = きた
te-form = きて
conditional = きたら
provisional = くれば
potential = こられる
imperative = こい
imperative negative = くるな
causative = こさせる
causative passive = こさせられる
desire past = きたかった
volitional = こよう
polite volitional = きましょう
tari = きたり
zu = こず
nagara = きながら
sou = きそう
obligation = こなければならない, こなければいけない, こなくてはならない, こなくてはいけない
prohibition = きてはいけない, きてはならない
polite causative = こさせます
`)

/** Each godan ending in the Forms whose sound changes differ by ending. */
const GODAN_ENDINGS = table(`
帰る = 帰った, 帰って, 帰ったら, 帰らなければ, 帰らされる
待つ = 待った, 待って, 待ったら, 待たなければ, 待たされる
買う = 買った, 買って, 買ったら, 買わなければ, 買わされる
書く = 書いた, 書いて, 書いたら, 書かなければ, 書かされる
泳ぐ = 泳いだ, 泳いで, 泳いだら, 泳がなければ, 泳がされる
話す = 話した, 話して, 話したら, 話さなければ, -
死ぬ = 死んだ, 死んで, 死んだら, 死ななければ, 死なされる
遊ぶ = 遊んだ, 遊んで, 遊んだら, 遊ばなければ, 遊ばされる
読む = 読んだ, 読んで, 読んだら, 読まなければ, 読まされる
`)
const ENDING_FORMS = ['past', 'te-form', 'conditional', 'provisional negative', 'causative passive']

describe('Golden Table', () => {
  it('has one representative Word for every Verb Group in the rules', () => {
    const covered = Object.values(GOLDEN).map((row) => row.group)
    expect(sorted(covered)).toEqual(sorted(Object.keys(rules)))
  })

  for (const [key, { group, answers }] of Object.entries(GOLDEN)) {
    describe(`${key} (${group})`, () => {
      const forms = formsOf(key)

      it('is in the expected Verb Group', () => {
        expect(words[key].group).toBe(group)
      })

      it('lists every Form that the Verb Group has, and no other', () => {
        expect(sorted(Object.keys(forms.kanji))).toEqual(sorted(Object.keys(answers)))
      })

      for (const [form, expected] of Object.entries(answers)) {
        it(`${form} = ${expected.join(', ')}`, () => {
          expect(sorted(forms.kanji[form] ?? [])).toEqual(sorted(expected))
        })
      }
    })
  }

  it('gives 来る the correct kana answer in each Form', () => {
    const forms = formsOf('来る')
    for (const [form, expected] of Object.entries(KURU_KANA)) {
      expect(forms.hiragana[form], form).toEqual(expected)
    }
  })

  const APPLIES: Record<string, { asks: string[]; never: string[] }> = {
    学生だ: { asks: ['te-form', 'tari'], never: ['potential', 'passive', 'causative', 'imperative', 'progressive', 'desire', 'volitional', 'zu', 'nagara', 'sou', 'obligation', 'prohibition'] },
    高い: { asks: ['te-form', 'conditional', 'tari', 'sou'], never: ['imperative', 'potential', 'causative', 'volitional', 'zu', 'nagara', 'obligation', 'prohibition'] },
    静かだ: { asks: ['te-form', 'conditional', 'tari', 'sou'], never: ['imperative', 'potential', 'causative', 'volitional', 'zu', 'nagara', 'obligation', 'prohibition'] },
    いる: { asks: ['desire', 'te-form', 'causative'], never: ['progressive'] },
    ある: { asks: ['zu', 'nagara', 'sou', 'prohibition', 'tari'], never: ['potential', 'passive', 'causative', 'obligation'] },
    書く: { asks: ['tari', 'zu', 'nagara', 'sou', 'obligation', 'prohibition', 'causative'], never: [] },
  }
  for (const [key, { asks, never }] of Object.entries(APPLIES)) {
    it(`asks ${key} only the Forms that apply to its Verb Group`, () => {
      const conjugations = calculateAllConjugations({ [key]: words[key] }, rules)[key]
      const flags = Object.fromEntries([...FORM_OPTION_KEYS, ...GROUP_OPTION_KEYS, 'trick'].map((k) => [k, true]))
      const asked = calculateTransformations(calculateAllConjugations(words, rules))
        .filter((t) => validQuestion(words[key], formsOf(key), conjugations, t, { ...DEFAULT_OPTIONS, flags }))
        .flatMap((t) => t.tags)
      for (const form of asks) expect(asked, form).toContain(form)
      for (const form of never) expect(asked, form).not.toContain(form)
    })
  }

  it('offers every Form tag in the rules as a quiz option', () => {
    const tags = new Set(Object.values(rules).flatMap((group) => Object.keys(group).flatMap((form) => form.split(' '))))
    expect(sorted(['plain', ...tags])).toEqual(sorted([...FORM_OPTION_KEYS]))
  })

  for (const [key, expected] of Object.entries(GODAN_ENDINGS)) {
    it(`godan ending of ${key}: ${expected.join(', ')}`, () => {
      const forms = formsOf(key)
      ENDING_FORMS.forEach((form, i) => {
        // 話す has only the long causative-passive (話させられる), so its short form must not exist.
        if (expected[i] === '-') expect(forms.kanji[form]).toEqual([key.replace(/す$/, 'させられる')])
        else expect(forms.kanji[form], form).toContain(expected[i])
      })
    })
  }
})

/** Keigo (issue #30): the irregular keigo Words, and regular Words of each rule. Cells: sonkeigo | polite sonkeigo | kenjougo | polite kenjougo; "-" means no such Form. */
const KEIGO: Record<string, string> = Object.fromEntries(
  `
待つ = お待ちになる | お待ちになります | お待ちする | お待ちします
教える = お教えになる | お教えになります | お教えする | お教えします
飲む = 召し上がる | 召し上がります | いただく | いただきます
言う = おっしゃる | おっしゃいます | 申す, 申し上げる | 申します, 申し上げます
見る = ご覧になる | ご覧になります | 拝見する | 拝見します
もらう = お貰いになる | お貰いになります | いただく | いただきます
会う = お会いになる | お会いになります | お目にかかる, お会いする | お目にかかります, お会いします
聞く = お聞きになる | お聞きになります | 伺う, お聞きする | 伺います, お聞きします
寝る = お休みになる | お休みになります | - | -
着る = お召しになる | お召しになります | - | -
思う = お思いになる | お思いになります | 存じる | 存じます
訪ねる = お訪ねになる | お訪ねになります | 伺う, お訪ねする | 伺います, お訪ねします
知る = ご存じだ | ご存じです | 存じる, 存じ上げる | 存じます, 存じ上げます
居る = いらっしゃる, おいでになる | いらっしゃいます, おいでになります | おる | おります
くれる = 下さる | 下さいます | - | -
あげる = おあげになる | おあげになります | 差し上げる | 差し上げます
上げる = お上げになる | お上げになります | - | -
尋ねる = お尋ねになる | お尋ねになります | 伺う, お尋ねする | 伺います, お尋ねします
見せる = お見せになる | お見せになります | お見せする, お目にかける, ご覧に入れる | お見せします, お目にかけます, ご覧に入れます
借りる = お借りになる | お借りになります | お借りする, 拝借する | お借りします, 拝借します
おる = - | - | - | -
死ぬ = お亡くなりになる | お亡くなりになります | - | -
得る = - | - | - | -
似る = - | - | - | -
分かる = お分かりになる | お分かりになります | - | -
座る = お座りになる | お座りになります | - | -
願う = お願いになる | お願いになります | お願いする | お願いします
届ける = お届けになる | お届けになります | お届けする | お届けします
申す = - | - | - | -
申し上げる = - | - | - | -
伺う = - | - | - | -
参る = - | - | - | -
いただく = - | - | - | -
差し上げる = - | - | - | -
拝見 = - | - | 拝見いたす | 拝見いたします
お目に掛かる = - | - | - | -
お世話になりました = - | - | - | -
おいでになる = - | - | - | -
召し上がる = お召し上がりになる | お召し上がりになります | - | -
召す = お召しになる | お召しになります | - | -
お手伝い = お手伝いなさる | お手伝いなさいます | お手伝いいたす | お手伝いいたします
風邪をひく = - | - | - | -
気を付ける = - | - | - | -
かく (はじを) = - | - | - | -
役に立つ = - | - | - | -
気に入る = - | - | - | -
間に合う = - | - | - | -
立ち上がる = お立ち上がりになる | お立ち上がりになります | - | -
死に絶える = お死に絶えになる | お死に絶えになります | - | -
～きる = お召しになる | お召しになります | - | -
診る = - | - | - | -
看る = - | - | - | -
値する = - | - | - | -
逝去 = 逝去なさる | 逝去なさいます | - | -
崩御 = 崩御なさる | 崩御なさいます | - | -
臨席 = 臨席なさる | 臨席なさいます | - | -
清聴 = 清聴なさる | 清聴なさいます | - | -
恵贈 = 恵贈なさる | 恵贈なさいます | - | -
笑納 = - | - | - | -
`
    .trim()
    .split('\n')
    .map((line) => line.split('=').map((part) => part.trim())),
)
const KEIGO_FORMS = ['sonkeigo', 'polite sonkeigo', 'kenjougo', 'polite kenjougo']

describe('Keigo Golden Table (issues #30, #178 and #180)', () => {
  for (const [key, cells] of Object.entries(KEIGO)) {
    it(`${key}: ${cells}`, () => {
      const forms = formsOf(key)
      cells.split('|').forEach((cell, i) => {
        const expected = cell.trim() === '-' ? undefined : sorted(cell.split(',').map((answer) => answer.trim()))
        const actual = forms.kanji[KEIGO_FORMS[i]]
        expect(actual && sorted(actual), `${key} ${KEIGO_FORMS[i]}`).toEqual(expected)
      })
    })
  }

  it('gives the kana answer of a keigo Form', () => {
    expect(formsOf('書く').hiragana.sonkeigo).toEqual(['おかきになる'])
    expect(formsOf('食べる').hiragana['polite sonkeigo']).toEqual(['めしあがります'])
    expect(formsOf('来る').hiragana.sonkeigo).toEqual(['いらっしゃる', 'おいでになる', 'みえる', 'おみえになる'])
    expect(formsOf('借りる').hiragana.kenjougo).toEqual(['おかりする', 'はいしゃくする'])
    expect(formsOf('来る').hiragana.kenjougo).toEqual(['まいる'])
    expect(formsOf('見る').hiragana.kenjougo).toEqual(['はいけんする'])
  })

  it('gives no keigo Form to adjectives, the copula, ある or the honorific verbs', () => {
    for (const key of ['高い', 'いい', '静かだ', '学生だ', 'ある', 'いらっしゃる']) {
      expect(Object.keys(formsOf(key).kanji).filter((form) => /sonkeigo|kenjougo/.test(form)), key).toEqual([])
    }
  })
})

/** Words that do not follow every rule of their Verb Group, by Word key. "-" means no such Form. */
const OWN_FORMS: Record<string, Record<string, string[]>> = {
  // The pattern of 愛さない, but 属しない is in use too.
  属する: table(`
negative = 属さない, 属しない
past negative = 属さなかった, 属しなかった
te-form negative = 属さなくて, 属しなくて, 属さないで, 属しないで
obligation = 属さなければならない, 属しなければならない, 属さなければいけない, 属しなければいけない, 属さなくてはならない, 属しなくてはならない, 属さなくてはいけない, 属しなくてはいけない
passive = 属される
potential = -
`),
  適する: table(`
negative = 適さない
past negative = 適さなかった
potential = -
`),
  害する: table(`
negative = 害さない, 害しない
`),
  // A word with っ or ん keeps しない, and is one word: no 達できる, no 達なさる.
  達する: table(`
negative = 達しない
imperative = 達しろ
passive = 達せられる, 達される
potential = -
polite potential negative = -
sonkeigo = -
polite kenjougo = -
`),
  関する: table(`
negative = 関しない
potential = -
kenjougo = -
`),
  値する: table(`
negative = 値しない
potential = -
polite potential negative = -
`),
  // Issue #182: 灰と化する is one word too.
  化する: table(`
negative = 化しない
past = 化した
te-form = 化して
potential = -
passive = 化される
sonkeigo = -
kenjougo = -
`),
  罰する: table(`
negative = 罰しない
passive = 罰せられる, 罰される
passive past = 罰せられた, 罰された
polite passive negative = 罰せられません, 罰されません
causative passive = 罰させられる
`),
  // 恋する is not in that group.
  恋する: table(`
negative = 恋しない
potential = 恋できる
`),
  する: table(`
dictionary = する
negative = しない
polite = します
past = した
te-form = して
provisional = すれば
potential = できる
passive = される
causative = させる
causative passive = させられる
imperative = しろ
volitional = しよう
zu = せず
sonkeigo = なさる
kenjougo = いたす
`),
  分かる: table(`
negative = 分からない
passive = 分かられる
potential = -
potential negative = -
polite potential = -
`),
  ...Object.fromEntries(['できる', '見える', '聞こえる', '要る', 'かかる', '知る', '読める', '食べられる', '見れる', '話がわかる', '時間がかかる'].map((key) => [key, { potential: ['-'], 'polite potential negative': ['-'] }])),
  開く: table(`
potential = 開ける
`),
  // No one decides to do these.
  降る: table(`
potential = -
polite potential negative = -
passive = 降られる
`),
  ...Object.fromEntries(['咲く', '晴れる', '割れる', '取れる', '困る', '始まる', '閉まる', '疲れる', '治る', '慣れる', '勝る', '意味', '降り出す', '間違う', '痛む', '混む'].map((key) => [key, { potential: ['-'], 'potential negative': ['-'] }])),
  残る: table(`
potential = 残れる
`),
  見落とす: table(`
potential negative = 見落とせない
`),
  通り掛かる: table(`
potential = 通りかかれる
`),
  計り知る: table(`
potential negative = 計り知れない
`),
  居る: table(`
progressive = -
polite progressive past = -
te-form = 居て
`),
  // 呉れる has its own tag in JMdict (v1-s), for this imperative.
  くれる: table(`
potential = -
imperative = くれ
imperative negative = くれるな
negative = くれない
`),
  食いつきがいい: table(`
negative = 食いつきが良くない
past = 食いつきが良かった
polite = 食いつきがいいです
te-form = 食いつきが良くて
sou = 食いつきが良さそう
`),
  見っともいい: table(`
negative = 見っとも良くない
polite past negative = 見っとも良くなかったです, 見っとも良くありませんでした
`),
  無い: table(`
te-form = 無くて
conditional = 無かったら
sou = 無さそう
polite sou = 無さそうです
negative = 無くない
`),
  良い: table(`
sou = 良さそう
`),
  申し訳ない: table(`
sou = 申し訳なさそう
`),
  仕方がない: table(`
sou = 仕方がなさそう
`),
  意気地のない: table(`
sou = 意気地のなさそう
`),
  // ない is only the ending of these.
  少ない: table(`
sou = 少なそう
`),
  危ない: table(`
sou = 危なそう
`),
  つまらない: table(`
sou = つまらなそう
`),
}

describe('Words that do not follow every rule of their Verb Group (issues #178 and #180)', () => {
  for (const [key, answers] of Object.entries(OWN_FORMS)) {
    it(`${key}: ${Object.entries(answers).map(([form, expected]) => `${form} ${expected.join(', ')}`).join(' | ')}`, () => {
      const forms = formsOf(key)
      for (const [form, expected] of Object.entries(answers)) {
        const actual = forms.kanji[form]
        expect(actual && sorted(actual), form).toEqual(expected[0] === '-' ? undefined : sorted(expected))
        expect(forms.hiragana[form]?.length, `${form}, kana`).toBe(actual?.length)
      }
    })
  }

  it('shows the common answer first', () => {
    expect(formsOf('いる').kanji.imperative[0]).toBe('いろ')
    expect(formsOf('食べる').kanji['desire polite negative'][0]).toBe('食べたくないです')
    expect(formsOf('属する').kanji.negative[0]).toBe('属さない')
    expect(formsOf('罰する').kanji.passive[0]).toBe('罰せられる')
  })

  it('gives the kana answer too', () => {
    expect(formsOf('愛する').hiragana.negative).toEqual(['あいさない'])
    expect(formsOf('愛する').hiragana.potential).toEqual(['あいせる'])
    expect(formsOf('申し訳ない').hiragana.sou).toEqual(['もうしわけなさそう'])
  })

  it('names only Words that exist', () => {
    const keys = [...ONE_KANJI_SURU, ...POTENTIAL_WORDS, ...NOT_DECIDED, ...BOTH_NEGATIVES, ...HUMBLE_WORDS, ...Object.keys(KEIGO_IRREGULARS)]
    expect(keys.filter((key) => !allWords[key])).toEqual([])
  })

  it('leaves no Form with an empty list of answers', () => {
    const changed = Object.keys(allWords).filter((key) => wordRules(key, allWords[key], rules) !== rules)
    expect(changed.length).toBeGreaterThan(400)
    expect(changed.filter((key) => Object.values(formsOf(key).kanji).some((answers) => !answers.length))).toEqual([])
  })
})

describe('Verb Group data', () => {
  it('gives every Word a Verb Group that has rules and a filter checkbox (else the Word never appears)', () => {
    const groups = new Set(Object.values(words).map((word) => word.group))
    for (const group of groups) {
      expect(Object.keys(rules), group).toContain(group)
      expect(GROUP_OPTION_KEYS as readonly string[], group).toContain(group)
    }
  })

  it('gives no Word a noun meaning with "to" in front (e.g. "to development"), only real verbs', () => {
    const REAL_VERBS = ['comment', 'lament', 'pity', 'partition', 'sanction', 'question', 'supplement', 'experiment', 'implement', 'function', 'torment']
    const nounLike = Object.values(words)
      .map((word) => word.meaning)
      .filter((meaning) => /^to \w+(ion|ment|ness|ity)\b/.test(meaning) && !REAL_VERBS.includes(meaning.split(' ')[1]))
    expect(nounLike).toEqual([])
  })

  it('never puts brackets or kanji into a kana answer, for any Word', () => {
    const allConj = calculateAllConjugations(words, rules)
    const allReading = calculateAllReadingConjugations(words, rules)
    const bad: string[] = []
    for (const key of Object.keys(words)) {
      const forms = getVerbForms(allConj[key], allReading[key])
      for (const [form, answers] of Object.entries(forms.hiragana)) {
        for (const answer of answers) if (/[[\]\p{Script=Han}]/u.test(answer)) bad.push(`${key} ${form}: ${answer}`)
      }
    }
    expect(bad.slice(0, 10)).toEqual([])
  })

  it('removes the duplicate 行く Word and puts 行く in the iku Verb Group', () => {
    expect(words['行っていらっしゃい']).toBeUndefined()
    expect(words['行く'].group).toBe('iku')
  })
})
