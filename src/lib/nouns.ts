import { nounPart } from './nounPart'

/** A noun, an adverb or a pronoun of JMdict. It is not a Word, so the Dictionary does not have it. */
export interface Noun {
  /** Its spellings; with its readings too when it is usually written in kana. */
  spellings: string[]
  readings: string[]
  /** One text for each meaning, such as "older; senior". */
  meanings: string[]
}

type Row = [spellings: string[], readings: string[], meanings: string[]]

/**
 * The JMdict nouns and adverbs (issue #215) that can stand in this Japanese text, by spelling, the common ones first.
 * It loads only the parts of data/nouns/ that the characters of the text need.
 */
export async function loadNouns(ja: string): Promise<Map<string, Noun[]>> {
  const parts = [...new Set(Array.from(ja.match(/[\p{L}\p{N}]/gu) ?? [], nounPart))]
  const files = await Promise.all(parts.map((part) => import(`../../data/nouns/${part}.json`) as Promise<{ default: Row[] }>))
  const nouns = new Map<string, Noun[]>()
  files.forEach(({ default: rows }, i) => {
    for (const [spellings, readings, meanings] of rows) {
      const noun = { spellings, readings, meanings }
      // A spelling with another first character stands in the file of that character too.
      for (const spelling of spellings) if (nounPart(spelling) === parts[i] && ja.includes(spelling)) nouns.set(spelling, [...(nouns.get(spelling) ?? []), noun])
    }
  })
  return nouns
}
