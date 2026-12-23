import type { Metadata } from 'next'
import { canDrill, formTable, GROUP_LABELS, kanjiForm, noteBeyondGroup } from '@/engine'
import { pageMetadata, pageTitle, wordPath } from '@/lib/site'
import { ownValue } from '@/lib/utils'
import { ALL_WORDS, MEANINGS, MOVED, RULES, SENTENCES } from './data'
import type { WordPageProps } from './WordPage'

/** The Word key from the URL segment. A segment can arrive still percent-encoded. */
function keyOf(segment: string): string {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

/** The glosses of a meaning. "; " also stands inside a note: "to run (of a train; bus)". */
const glossesOf = (meaning: string) => meaning.split(/; (?![^(]*\))/)
const withoutNotes = (gloss: string) => gloss.replace(/\([^()]*\)/g, '').replace(/\s+/g, ' ').trim()

/** Every meaning of a Word. JMdict puts the meanings of 射る before those of いる, so the one that the short meaning names goes first. */
function meaningsOf(wordKey: string): string[] {
  const short = ALL_WORDS[wordKey].meaning
  const meanings = MEANINGS[wordKey] ?? [short]
  const wanted = glossesOf(short).map(withoutNotes)
  const find = (glosses: string[]) => meanings.find((meaning) => glossesOf(meaning).some((gloss) => glosses.includes(withoutNotes(gloss))))
  // A curated short meaning can have a note after a comma: "to exist, animate objects".
  const usual = find(wanted) ?? find(wanted.map((gloss) => gloss.split(',')[0]))
  return usual ? [usual, ...meanings.filter((meaning) => meaning !== usual)] : meanings
}

/** Everything the page for one Word shows, or null when no Word has this key. */
export function wordPageProps(segment: string): WordPageProps | null {
  const wordKey = keyOf(segment)
  const word = ownValue(ALL_WORDS, wordKey)
  if (!word) return null
  // A curated Word can repeat one of its Tatoeba sentences, so keep each sentence once.
  const handSentence = word.sentences[0] ? [{ jp: word.sentences[0], en: word.sentences[1] }] : []
  const sentences = [...handSentence, ...(SENTENCES[wordKey] ?? [])].filter((s, i, all) => all.findIndex((t) => t.jp === s.jp) === i)
  return { wordKey, word, meanings: meaningsOf(wordKey), sentences, note: noteBeyondGroup(word), canPractise: canDrill(word, RULES, wordKey), forms: formTable(word, RULES, wordKey) }
}

/** The new key of a Word that had this key before, if any. */
export const newKeyOf = (segment: string) => ownValue(MOVED, keyOf(segment))

/** The spelling, with the reading unless it is the same. */
function nameOf(wordKey: string): string {
  const { dictionary, reading } = ALL_WORDS[wordKey]
  const spelling = kanjiForm(dictionary)
  return spelling === reading ? spelling : `${spelling} (${reading})`
}

/** The Word keys of each name: 絶える and 断える are both 絶える (たえる). */
const KEYS_BY_NAME = new Map<string, string[]>()
for (const key of Object.keys(ALL_WORDS)) KEYS_BY_NAME.set(nameOf(key), [...(KEYS_BY_NAME.get(nameOf(key)) ?? []), key])

/** The Word key as a note, when another Word has the same spelling and reading, so that no two pages have the same title. */
function keyNote(wordKey: string): string {
  const keys = KEYS_BY_NAME.get(nameOf(wordKey))!
  if (keys.length === 1) return ''
  const { dictionary, reading } = ALL_WORDS[wordKey]
  const spelling = kanjiForm(dictionary)
  // The Word whose key is its spelling (絶える, or 保証 for 保証する) needs no note.
  const mainKey = [spelling, spelling.replace(/する$/, ''), reading].find((key) => keys.includes(key))
  return wordKey === mainKey ? '' : ` (listed as ${wordKey})`
}

/** The first whole glosses that fit, so that the text never stops in the middle of one. Only a long note in brackets is dropped. */
function shortMeaning(meanings: string[], length: number): string {
  const [first, ...others] = [...new Set(meanings.flatMap(glossesOf))]
  let text = first.length > length ? first.replace(/ *\([^()]*\)/g, '') || first : first
  for (const gloss of others) {
    if (text.length + gloss.length + 2 > length) break
    text += '; ' + gloss
  }
  return text
}

const TITLE_MEANING_LENGTH = 40
const DESCRIPTION_MEANING_LENGTH = 110

/** The title and the meta description of a Word page. */
export function wordMetadata(segment: string): Metadata {
  const wordKey = keyOf(segment)
  const word = ownValue(ALL_WORDS, wordKey)
  if (!word) return { title: pageTitle('Page not found') }
  const name = nameOf(wordKey)
  const note = keyNote(wordKey)
  const facts = [GROUP_LABELS[word.group] ?? word.group, ...(word.level ? [`JLPT ${word.level}`] : [])].join(', ')
  return pageMetadata({
    title: `${name} conjugation: ${shortMeaning([word.meaning], TITLE_MEANING_LENGTH)}${note}`,
    description: `${name} means "${shortMeaning(meaningsOf(wordKey), DESCRIPTION_MEANING_LENGTH)}"${note}. Japanese ${facts}. See every Form of it, and practise it.`,
    path: wordPath(wordKey),
  })
}
