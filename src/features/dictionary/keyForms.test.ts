import { describe, expect, it } from 'vitest'
import { wordWithParenReading } from '@/engine'
import { keyForms } from './keyForms'
import { wordPageProps } from './wordPageData'

const factsOf = (key: string) => {
  const { word, forms } = wordPageProps(key)!
  return keyForms(word.group, forms).map(({ label, kanji, kana }) => `${label}: ${kanji.map((text, i) => wordWithParenReading(text, kana[i])).join(' / ')}`)
}

describe('the key Forms of a Word (issue #205)', () => {
  it.each([
    ['食べる', ['Stem: 食(た)べ', 'Te-form: 食(た)べて']],
    ['書く', ['Stem: 書(か)き', 'Te-form: 書(か)いて']],
    ['行く', ['Stem: 行(い)き', 'Te-form: 行(い)って']],
    ['問う', ['Stem: 問(と)い', 'Te-form: 問(と)うて']],
    ['勉強', ['Stem: 勉強(べんきょう)し', 'Te-form: 勉強(べんきょう)して']],
    ['いる', ['Stem: い', 'Te-form: いて']],
    ['演ずる', ['Stem: 演(えん)じ', 'Te-form: 演(えん)じて']],
    ['来る', ['Stem: 来(き)', 'Negative: 来(こ)ない', 'Te-form: 来(き)て']],
    ['ある', ['Stem: あり', 'Negative: ない', 'Te-form: あって']],
    ['愛する', ['Stem: 愛(あい)し', 'Negative: 愛(あい)さない', 'Te-form: 愛(あい)して']],
    ['いらっしゃる', ['Stem: いらっしゃり', 'Polite: いらっしゃいます', 'Te-form: いらっしゃって']],
  ])('%s, a verb', (key, facts) => expect(factsOf(key)).toEqual(facts))

  it.each([
    ['大きい', ['Stem: 大(おお)き', 'Negative: 大(おお)きくない', 'Te-form: 大(おお)きくて']],
    ['いい', ['Stem: 良(よ)', 'Negative: 良(よ)くない', 'Te-form: 良(よ)くて']],
    ['静かだ', ['Stem: 静(しず)か', 'Negative: 静(しず)かではない / 静(しず)かじゃない', 'Te-form: 静(しず)かで']],
    ['学生だ', ['Negative: 学生(がくせい)ではない / 学生(がくせい)じゃない', 'Te-form: 学生(がくせい)で']],
  ])('%s, an adjective or だ, shows no verb parts', (key, facts) => expect(factsOf(key)).toEqual(facts))

  it('takes the stem of 無い from the dictionary form, not from 無さそう (issue #178)', () => {
    expect(factsOf('無い')).toEqual(['Stem: 無(な)', 'Negative: 無(な)くない', 'Te-form: 無(な)くて'])
  })

  it.each(['禁ず', 'ウザイ'])('%s, which has only its dictionary form, shows none', (key) => expect(factsOf(key)).toEqual([]))
})
