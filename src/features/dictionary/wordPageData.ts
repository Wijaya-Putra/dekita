import type { Metadata } from 'next'
import { formTable, GROUP_LABELS, kanjiForm, type Word } from '@/engine'
import { pageMetadata, pageTitle, wordPath } from '@/lib/site'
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

/** The note of a Word, when it says more than the name of the Verb Group ("食べる is an ichidan verb."). */
const noteOf = ({ notes = [] }: Word) => notes.find((note) => !/^\S+ is an? [^.]*\.$/.test(note))

/** Everything the page for one Word shows, or null when no Word has this key. */
export function wordPageProps(segment: string): WordPageProps | null {
  const wordKey = keyOf(segment)
  const word = ALL_WORDS[wordKey]
  if (!word) return null
  // A curated Word can repeat one of its Tatoeba sentences, so keep each sentence once.
  const handSentence = word.sentences[0] ? [{ jp: word.sentences[0], en: word.sentences[1] }] : []
  const sentences = [...handSentence, ...(SENTENCES[wordKey] ?? [])].filter((s, i, all) => all.findIndex((t) => t.jp === s.jp) === i)
  return { wordKey, word, meanings: MEANINGS[wordKey] ?? [word.meaning], sentences, note: noteOf(word), forms: formTable(word, RULES, wordKey) }
}

/** The new key of a Word that had this key before, if any. */
export const newKeyOf = (segment: string) => MOVED[keyOf(segment)]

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
  // "; " also stands inside a note: "to run (of a train; bus)".
  const [first, ...others] = [...new Set(meanings.flatMap((meaning) => meaning.split(/; (?![^(]*\))/)))]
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
  const word = ALL_WORDS[wordKey]
  if (!word) return { title: pageTitle('Word not found') }
  const name = nameOf(wordKey)
  const note = keyNote(wordKey)
  const facts = [GROUP_LABELS[word.group] ?? word.group, ...(word.level ? [`JLPT ${word.level}`] : [])].join(', ')
  return pageMetadata({
    title: `${name} conjugation: ${shortMeaning([word.meaning], TITLE_MEANING_LENGTH)}${note}`,
    description: `${name} means "${shortMeaning(MEANINGS[wordKey] ?? [word.meaning], DESCRIPTION_MEANING_LENGTH)}"${note}. Japanese ${facts}. See every Form of it, and practise it.`,
    path: wordPath(wordKey),
  })
}
