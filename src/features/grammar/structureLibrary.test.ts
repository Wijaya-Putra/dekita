import { describe, expect, it } from 'vitest'
import { GRAMMAR_PATTERNS, structureRows, type GrammarPattern, type StructureBlock } from './grammarData'

/** What the filled slot ends in, where the name of a pattern writes it: the て of 〜ている is in "Verb te-form". */
const SLOT_ENDINGS: Record<string, string> = {
  'Verb te-form': 'て',
  'Verb ta-form': 'た',
  'Verb nai-form': 'ない',
  'Verb ba-form': 'ば',
  'Verb volitional': 'よう',
  'i-adjective ku-form': 'く',
}

/**
 * Rows that show their pattern in another shape than its name, checked by hand: the shape before a Noun (〜に基づく),
 * a polite or a second ending, or the shape that one word type or Verb Group takes. "~" stands for the slot between two words.
 */
const OTHER_SHAPES: Record<string, string[]> = {
  'mada-te-inai': ['まだ~ていません'],
  'na-na-adjective': ['です', 'ではありません', 'でした'],
  // The names are words that contain か, and the row says how they are made.
  'nani-ka-dare-ka-doko-ka': ['か'],
  ba: ['なら'],
  'e-ro': ['final u → e'],
  'eru-rareru-potential': ['final u → e)る'],
  'ou-you': ['final u → o)う'],
  'noni-purpose': ['に'],
  'o-suru': ['ご~する'],
  'sasete-kudasai': ['せてください'],
  'te-hoshii': ['ないでほしい'],
  'te-mo-kamawanai': ['でも構わない'],
  'te-reason': ['で'],
  'ba-hodo': ['なら~ほど'],
  kakeru: ['かけの'],
  'masu-you-ni': ['ませんように'],
  'ni-kawatte': ['に代わり'],
  'ni-taishite': ['に対する'],
  'te-shou-ga-nai-te-shikata-ga-nai': ['でしょうがない'],
  'te-tamaranai': ['でたまらない'],
  'ni-hanshite': ['に反する', 'に反した'],
  'ni-kakete-wa': ['にかけても'],
  'ni-kotaete': ['にこたえる'],
  'ni-motozuite': ['に基づく', 'に基づいた'],
  'ni-mukete': ['に向けた'],
  'ni-oujite': ['に応じた'],
  'ni-sakidatte': ['に先立つ'],
  'ni-sotte': ['に沿った'],
  'ni-tomonatte': ['に伴う'],
  'ni-watatte': ['にわたる'],
  'nuki-de-nuki-ni': ['抜きの'],
  'o-chuushin-ni': ['を中心として', 'を中心とした'],
  'o-kikkake-ni': ['をきっかけとして'],
  'o-megutte': ['をめぐる'],
  'o-nozoite': ['を除き', 'を除く'],
  'o-to-shite': ['を~とする'],
  'tatoe-te-mo': ['たとえ~でも'],
  'te-irai': ['以来'],
  'te-kara-de-nai-to': ['てからでなければ'],
  'te-naranai': ['でならない'],
  'you-de-wa-nai-ka': ['ようではありませんか'],
  meku: ['めいた'],
  'ni-iwasereba': ['に言わせると'],
  'ni-nottotte': ['に則った'],
  'ni-sokushite': ['に即した'],
  'o-fumaete': ['を踏まえた'],
  'te-mo-sashitsukae-nai': ['でもさしつかえない'],
  'to-aimatte': ['も相まって'],
  'ya-ina-ya': ['や'],
  'you-ga-you-to': ['かろうが', 'だろうが'],
}
/** The two patterns that are a name for a list of words (謙譲語, 尊敬語): their row is that list. */
const WORD_LISTS = ['kenjougo', 'sonkeigo']

/** Patterns whose name leaves out a word that every row needs. */
const NEEDED: Record<string, string> = { 'ka-embedded-question': 'Question word', 'koto-ka': 'Question word' }

/** The words of each name of a pattern: "〜か〜ないかのうちに" → [["か", "ないかのうちに"]], "〜（よ）う" → [["よう"]]. A longer note in brackets is not part of the name. */
const namesOf = (p: GrammarPattern) =>
  [...p.pattern.split(' / ').map((name) => name.replace(/[(（]([ぁ-ん]{1,2})[)）]/g, '$1').replace(/[(（][^)）]*[)）]/g, '')), ...(OTHER_SHAPES[p.slug] ?? [])].map((name) =>
    name.split(/[〜~…]/).filter(Boolean),
  )

const spoken = (row: StructureBlock[]) => row.map((b) => (b.kind === 'slot' ? (SLOT_ENDINGS[b.text.replace(/ \(.*/, '')] ?? b.text) : b.text.replace(/[()（）]/g, ''))).join('')

const hasInOrder = (text: string, words: string[]) => {
  let at = 0
  return words.every((word) => {
    const found = text.indexOf(word, at)
    at = found + word.length
    return found >= 0
  })
}

/** Words that only a Noun, an adjective stem or a て-form takes. After a plain Verb or i-adjective they are another word type's connector. */
const NOT_AFTER_PLAIN = ['な', 'だ', 'だった', 'である', 'という', 'いる', 'ない', 'て', 'くて', 'ければ']
const PLAIN = ['Verb dictionary form', 'Verb plain form', 'Verb ta-form', 'Verb nai-form', 'Verb ba-form', 'i-adjective']

function rowProblems(p: GrammarPattern, row: StructureBlock[]): string[] {
  const text = `${p.slug}: ${row.map((b) => b.text).join(' + ')}`
  const problems: string[] = []
  if (!WORD_LISTS.includes(p.slug) && !namesOf(p).some((words) => hasInOrder(spoken(row), words))) problems.push(`${text} (leaves out the pattern)`)
  if (NEEDED[p.slug] && !spoken(row).includes(NEEDED[p.slug])) problems.push(`${text} (leaves out ${NEEDED[p.slug]})`)
  // "始末だ / この + 始末だ": the first choice of a block is there again later in the row.
  if (row.some((block, i) => block.text.includes(' / ') && row.slice(i + 1).some((later) => later.text === block.text.split(' / ')[0]))) problems.push(`${text} (two structures in one row)`)
  row.forEach((block, i) => {
    const next = row[i + 1]?.text
    // 行くな is the prohibition itself.
    const wrong = p.slug !== 'na-prohibition' && PLAIN.includes(block.text) && NOT_AFTER_PLAIN.includes(next)
    if (wrong || (block.text === 'Verb te-form' && ['て', 'くて'].includes(next))) problems.push(`${text} (wrong ${next})`)
  })
  return problems
}

describe('the structure of every Grammar Pattern (issue #200)', () => {
  it('has the pattern in each row, and no connector of another word type', () => {
    expect(GRAMMAR_PATTERNS.flatMap((p) => structureRows(p.formation).flatMap((row) => rowProblems(p, row)))).toEqual([])
  })

  it('has no other shape on the list that no row uses', () => {
    const unused = GRAMMAR_PATTERNS.flatMap((p) =>
      (OTHER_SHAPES[p.slug] ?? []).filter((shape) => !structureRows(p.formation).some((row) => hasInOrder(spoken(row), shape.split('~')))).map((shape) => `${p.slug}: ${shape}`),
    )
    expect(unused).toEqual([])
    const slugs = new Set(GRAMMAR_PATTERNS.map((p) => p.slug))
    expect([...Object.keys(OTHER_SHAPES), ...WORD_LISTS].filter((slug) => !slugs.has(slug))).toEqual([])
  })
})
