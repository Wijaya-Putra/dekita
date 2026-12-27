import { formTable, rubyParts, wordWithParenReading, type RubyPart, type Rules, type Word } from '@/engine'
import type { PatternInfo } from './explain'
import type { Splitter } from './splitter'

/** What the site knows about readings, from readingData.ts. */
export interface ReadingData {
  /** Key and Word. */
  words: Array<[key: string, word: Word]>
  rules: Rules
  /** Every reading that the site knows for a noun that stands alone. */
  nouns: Record<string, string[]>
  patterns: PatternInfo[]
}

export interface ReadText {
  parts: RubyPart[]
  /** Words without furigana, because the site knows no reading or more than one. */
  unsure: Array<{ text: string; readings: string[] }>
}

interface Match {
  /** The text in the "kanji(reading)" notation. */
  ruby: string
  kana: string
  noun: boolean
}

const HAN = /\p{sc=Han}/u
/** A letter that can make one word with the kanji beside it, and change its reading: 3日, 誕生日. */
const JOINS = /[\p{sc=Han}\p{N}A-Za-zＡ-Ｚａ-ｚ]/u
const KATAKANA = /[\p{sc=Katakana}ー]/u
const HONORIFIC = /^(さん|ちゃん|さま|様)/
/** After one of these a new word starts, also without a mark between: 明日私は. */
const TIME = new Set('明日 今日 昨日 今朝 今夜 今晩 昨夜 毎日 毎朝 毎晩 毎週 毎月 毎年 今週 今月 今年 来週 来月 来年 先週 先月 去年 午前 午後'.split(' '))
/** But not before these: 今日中, 来年末. */
const SUFFIX = /^[中末頃分度間]/
/** きたる, an old Word that stands only in front of a noun. 来る is くる. */
const LEFT_OUT = '来る(きたる)'

/** `sure` holds the places where a new word starts for certain, also between two kanji. A kanji reads in another way when it is a part of a longer word (口: 入り口), so a match counts only as a whole word. */
export function addReadings(text: string, data: ReadingData, split: Splitter, sure = new Set<number>()): ReadText {
  const tokens = split(text)
  const cuts = new Set([0])
  for (const token of tokens) cuts.add([...cuts].at(-1)! + token.length)
  const matches = findMatches(text, data)

  /** Whether a known word stands across this place, so that the cut can be wrong: 今|日本, not 今日|本. */
  const inWord = (at: number) => [...matches.found.keys()].some((word) => text.slice(Math.max(0, at - word.length + 1), at + word.length - 1).includes(word))
  const newWord = (at: number) => sure.has(at) || (TIME.has(text.slice(at - 2, at)) && !SUFFIX.test(text.slice(at)) && !inWord(at))
  const startsWord = (at: number, first: string, noun: boolean) => {
    const before = text[at - 1] ?? ''
    if (JOINS.test(before) && HAN.test(first)) return cuts.has(at) && newWord(at)
    return noun ? cuts.has(at) && (sure.has(at) || !KATAKANA.test(before)) : cuts.has(at) || HAN.test(first)
  }
  const endsWord = (end: number, last: string) => cuts.has(end) && !(HAN.test(last) && ((JOINS.test(text[end] ?? '') && !newWord(end)) || HONORIFIC.test(text.slice(end))))

  const parts: RubyPart[] = []
  const unsure: ReadText['unsure'] = []
  const isUnsure = (word: string, readings: string[]) => {
    if (!unsure.some((one) => one.text === word)) unsure.push({ text: word, readings })
  }
  let rest = ''
  /** The text since the last match. Its words with kanji have no known reading. */
  const flush = (end: number) => {
    if (!rest) return
    const start = end - rest.length
    let word = ''
    let at = 0
    for (const token of [...tokens, '']) {
      const own = text.slice(Math.max(at, start), Math.max(start, Math.min(at + token.length, end)))
      at += token.length
      const goesOn = word && own && JOINS.test(word.at(-1)!) && JOINS.test(own[0])
      if (!goesOn) {
        // The splitter can leave a Particle on it: 7|時に.
        if (HAN.test(word)) isUnsure(word.replace(/(?<=\p{sc=Han})[はがをにでともの]$/u, ''), [])
        word = ''
      }
      word += own
    }
    parts.push({ text: rest })
    rest = ''
  }

  for (let at = 0; at < text.length; ) {
    const found = longest(at)
    if (!found) {
      rest += text[at++]
      continue
    }
    flush(at)
    const [word, all] = found
    if (new Set(all.map((match) => match.ruby)).size === 1) parts.push(...rubyParts(all[0].ruby))
    else {
      parts.push({ text: word })
      isUnsure(word, [...new Set(all.map((match) => match.kana))].sort())
    }
    at += word.length
  }
  flush(text.length)
  return { parts, unsure }

  function longest(at: number): [string, Match[]] | null {
    for (let end = Math.min(text.length, at + matches.longest); end > at; end--) {
      const word = text.slice(at, end)
      const all = matches.found.get(word)?.filter(({ noun }) => startsWord(at, word[0], noun))
      if (all?.length && endsWord(end, word.at(-1)!)) return [word, all]
    }
    return null
  }
}

/** Every spelling with kanji in the text that the site can read: the Words in all their Forms, and the nouns. */
function findMatches(text: string, { words, rules, nouns }: ReadingData) {
  const found = new Map<string, Match[]>()
  const add = (spelling: string, kana: string, noun = false) => {
    if (HAN.test(spelling) && text.includes(spelling)) found.set(spelling, [...(found.get(spelling) ?? []), { ruby: wordWithParenReading(spelling, kana), kana, noun }])
  }
  for (const [key, word] of words) {
    const kanji = HAN.exec(word.dictionary)?.[0]
    if (key === LEFT_OUT || !kanji || !text.includes(kanji)) continue
    // The noun of a する verb and the bare な-adjective: 勉強, 元気.
    const ending = word.group === 'suru' ? 'する' : word.group === 'na-adjective' ? 'だ' : ''
    // 綺麗な and 静かに are one part of a sentence too.
    const after = ending === 'だ' ? ['', 'な', 'に'] : ['']
    if (ending && word.dictionary.endsWith(ending) && word.reading.endsWith(ending)) for (const kana of after) add(word.dictionary.slice(0, -ending.length) + kana, word.reading.slice(0, -ending.length) + kana)
    for (const { kanji, kana } of formTable(word, rules, key)) {
      kanji.forEach((spelling, i) => {
        add(spelling, kana[i])
        // 食べ is no Form of its own, but it stands in 食べに and 食べすぎる. 来 alone can be き or こ.
        if (spelling.endsWith('ます') && word.group !== 'kuru') add(spelling.slice(0, -2), kana[i].slice(0, -2))
      })
    }
  }
  for (const [noun, readings] of Object.entries(nouns)) if (text.includes(noun)) for (const kana of readings) add(noun, kana, true)
  return { found, longest: Math.max(0, ...[...found.keys()].map((spelling) => spelling.length)) }
}
