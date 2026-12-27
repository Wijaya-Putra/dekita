// English words that have more than one meaning in the same place of a sentence, with the Japanese for each (issue #223).
// Every Japanese word here is in the site's Words or JMdict nouns, with the English as a gloss: meanings.test.ts checks it. The short texts say what tells them apart.
// A pair of near synonyms (綺麗 and 美しい) is one meaning, with the second in `also`.

import { ADJECTIVES } from './adjectiveMeanings'
import { NOUNS } from './nounMeanings'
import { VERBS } from './verbMeanings'

export interface Meaning {
  /** A Word in its dictionary form, or a noun or an adverb. A Word can have a lead: 置いて and くる. */
  ja: string
  /** What the English word means here, in a few words. */
  en: string
  /** What the translator can write for the same meaning. */
  also?: string[]
  /** The Particle of the person or thing that the English verb acts on. */
  takes?: 'を' | 'に' | 'と'
  /** The site knows this meaning when the translator chose it, but does not offer it: it is wrong here. */
  mistake?: true
  /** The chip shows it with the next word: “quite old”. */
  example?: true
  /** A person or an animal takes いる, a thing ある. */
  alive?: boolean
}

export interface Choice {
  /** The English word, and its other forms when they are not regular. */
  word: string
  forms?: string[]
  as: 'verb' | 'noun' | 'adjective' | 'that'
  /** What must stand before and after the word in the English, or must not. The text is in small letters. */
  before?: RegExp
  after?: RegExp
  notBefore?: RegExp
  notAfter?: RegExp
  /** The whole sentence must not have this. */
  not?: RegExp
  /** The Japanese must not have this, because it tells the meaning already or does not fit the others. */
  notJapanese?: RegExp
  meanings: Meaning[]
}

const THAT: Choice[] = [
  { word: 'that', forms: ['that', 'those'], as: 'that', before: /^$|\b(?:is|are|was|were|like|likes|want|wants|buy|buys|bought|know|knows|see|sees|saw|read|reads|watch|watched|in|on|at|to|of|for|with|from|love|loves|hate|use|used|open|close|take|bring|eat|ate|visit|who is|what is|where is|under|near|think|believe)$/, after: /^ (?!is\b|was\b|are\b|were\b|has\b|have\b|had\b|will\b|can\b|could\b|would\b|should\b|day\b|night\b|time\b|year\b|week\b|month\b|morning\b|way\b|much\b|many\b|i\b|you\b|he\b|she\b|we\b|they\b|it\b|makes\b|made\b|looks\b|sounds\b|means\b|depends\b|happened\b|\w+ly\b)[a-z]+/, meanings: [{ ja: 'その', en: 'near you, or just mentioned', also: ['それらの'] }, { ja: 'あの', en: 'away from both of us', also: ['あれらの'] }] },
]

export const CHOICES: Choice[] = [...ADJECTIVES, ...NOUNS, ...VERBS, ...THAT]
