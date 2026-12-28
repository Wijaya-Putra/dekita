// The content check of ADR 0006 over the shipped Say It questions: fast, no AI, runs in `npm run check`.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { checkSayIt, isSayItReply, rubyParts, sayItId, sayItParts, sayItQuestions, sayItText } from '../src/engine/index.ts'
import { readDir } from './build-grammar-sentences.mjs'
import { LEVELS, readPatterns } from './jlpt-patterns.mjs'
import { passed, readStore } from './say-it-check.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const patterns = Object.fromEntries(readPatterns(readDir(join(root, 'content', 'grammar'))).map((p) => [p.slug, p]))
const questions = LEVELS.flatMap((level) => sayItQuestions(JSON.parse(readFileSync(join(root, 'data', 'say-it', `${level.toLowerCase()}.json`), 'utf8')), level))

/** The places of the marked parts in the plain sentence. */
function targetsOf(ja) {
  let at = 0
  return sayItParts(ja).flatMap(({ target, parts }) => {
    const start = at
    at += parts.map((p) => p.text).join('').length
    return target ? [[start, at]] : []
  })
}

/** "slug: sentence (why)" for each bad question. */
function problems(list) {
  return list.flatMap((q) => {
    const ja = sayItText(q.ja)
    const pattern = patterns[q.pattern]
    const match = pattern?.re?.exec(ja)
    const targets = targetsOf(q.ja)
    const why = []
    if (pattern?.level !== q.level || pattern.pattern !== q.patternName) why.push('unknown Grammar Pattern')
    else if (!match || !targets.some(([start, end]) => start < match.index + match[0].length && end > match.index)) why.push('the Target Pattern is not in the sentence')
    // A Tatoeba ID, or the mark of an AI-written sentence, and never both (issue #227).
    if (!(q.source === 'ai' ? /^ai-[0-9a-f]{8}$/.test(q.id) && q.tatoeba === undefined : Number.isInteger(q.tatoeba))) why.push('no source')
    if (!q.en?.trim()) why.push('no English')
    if (!['polite', 'casual'].includes(q.style)) why.push('no style')
    if (sayItParts(q.ja).some(({ parts }) => parts.some((p) => !p.ruby && /[\p{Script=Han}\d]/u.test(p.text)))) why.push('no reading')
    return why.map((reason) => `${q.pattern}: ${ja} (${reason})`)
  })
}

describe('the shipped Say It questions (issue #213)', () => {
  it('each have their Target Pattern in the sentence, a reading, a style, their English and a source', () => {
    expect(problems(questions)).toEqual([])
  })

  it('cover every JLPT Level, and each question has its own sentence and pattern', () => {
    expect(LEVELS.filter((level) => !questions.some((q) => q.level === level))).toEqual([])
    const keys = questions.map((q) => `${q.pattern} ${sayItId(q)}`)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('accept each known translation, in kanji and in kana', () => {
    const kana = (ja) => sayItParts(ja).flatMap(({ parts }) => parts.map((p) => p.ruby ?? p.text)).join('')
    const refused = questions.flatMap((q) => [q.ja, ...q.others].flatMap((ja) => [sayItText(ja), kana(ja)]).filter((reply) => !isSayItReply(reply, q) || !/matches/.test(checkSayIt(reply, q).note)))
    expect(refused).toEqual([])
  })

  it('each passed the AI check with their current content (issue #219)', () => {
    const store = readStore()
    // Build and check again: npm run build-say-it, then npm run say-it-check.
    expect(questions.filter((q) => !passed(q, store)).map((q) => `${q.pattern} ${sayItId(q)}`)).toEqual([])
  })

  it('give every Grammar Pattern 10 questions, with AI-written ones only where real ones are too few (issues #227, #228 and #229)', () => {
    const of = Object.groupBy(questions, (q) => q.pattern)
    // The solvers also name 〜ずにはいられない or 〜てたまらない for most English of 〜を禁じ得ない: 3 rounds of new sentences gave no more than 9.
    const fewer = { 'o-kinjienai': 9 }
    expect(Object.values(patterns).filter((p) => !(of[p.slug]?.length >= (fewer[p.slug] ?? 10))).map((p) => p.slug)).toEqual([])
    expect(Object.values(of).filter((list) => list.length > 10 && list.some((q) => q.source === 'ai')).map(([q]) => q.pattern)).toEqual([])
  })

  it('come from a text search that every Grammar Pattern has, and that finds the examples of the last 20 (issue #219)', () => {
    expect(Object.values(patterns).filter((p) => !p.re).map((p) => p.slug)).toEqual([])
    const last = 'de-means de-place ga-subject ka-or kara-from kara-iu-to-kara-itte koto-da koto-instruction koto-kara koto-wa-ga kute-de mo mono-dakara-mono-de mono-de-wa-nai mono-ga-aru ni-destination ni-indirect-object ni-shite-mo o-kikkake-ni to-and'
    expect(last.split(' ').flatMap((slug) => patterns[slug].known.filter((ja) => !patterns[slug].re.test(ja)))).toEqual([])
  })

  it('have main words with a reading and a meaning, and none of them is the Target Pattern (issue #215)', () => {
    const wrong = questions.flatMap((q) => {
      // 〜が好き / 〜が嫌い → が好き, が嫌い, 好き, 嫌い.
      const names = q.patternName.replace(/（[^）]*）|\([^)]*\)/g, '').split(/[〜\s/…]+/).flatMap((name) => [name, name.replace(/^[がをにではもの]/, '')])
      return q.words.flatMap(([word, meaning]) => {
        const text = sayItText(word)
        const why = []
        if (rubyParts(word).some((p) => !p.ruby && /\p{Script=Han}/u.test(p.text))) why.push('no reading')
        if (!meaning?.trim()) why.push('no meaning')
        if (names.includes(text)) why.push('is the Target Pattern')
        return why.map((reason) => `${q.pattern}: ${text} (${reason})`)
      })
    })
    expect(wrong).toEqual([])
    expect(questions.filter((q) => q.words.length).length / questions.length).toBeGreaterThan(0.9)
  })

  it('fail the check without the Target Pattern, a source or a reading', () => {
    const good = { tatoeba: 1, pattern: 'te-mo-ii', patternName: '〜てもいい', level: 'N5', style: 'polite', en: 'x', ja: '【見(み)てもいい】ですか。', others: [] }
    expect(problems([good, { ...good, ja: '【見(み)て】ください。' }, { ...good, ja: '【これ】、見(み)てもいいですか。' }, { ...good, tatoeba: undefined }, { ...good, source: 'ai' }, { ...good, ja: '【見てもいい】ですか。' }])).toEqual([
      'te-mo-ii: 見てください。 (the Target Pattern is not in the sentence)',
      'te-mo-ii: これ、見てもいいですか。 (the Target Pattern is not in the sentence)',
      'te-mo-ii: 見てもいいですか。 (no source)',
      'te-mo-ii: 見てもいいですか。 (no source)',
      'te-mo-ii: 見てもいいですか。 (no reading)',
    ])
  })
})
