import { expect, it } from 'vitest'
import { GRAMMAR_PATTERNS, structureRows } from './grammarData'
import { GRAMMAR_LIST } from './listRows'
import { searchRows } from './searchRows'

const before = GRAMMAR_PATTERNS.map((p) => ({
  slug: p.slug,
  text: [p.pattern, p.romaji, p.meaning, p.formation, ...structureRows(p.formation).flat().map((block) => block.text)].join('\n').toLowerCase(),
}))

it.each(['もいい', '〜て', 'は', '一方', 'te mo ii', 'TE MO II', 'ippou', 'wa', 'after', "it's okay", 'te-form', 'Verb-te', 'dictionary form', 'na-adjective', 'noun + ', 'potential', '+', '(', 'zzz'])(
  'finds the same Grammar Patterns for "%s" as before the new design (issue #203)',
  (text) => {
    const found = searchRows(GRAMMAR_LIST, text).flatMap(({ rows }) => rows.map((row) => row.slug))
    expect(found.sort()).toEqual(before.filter((p) => p.text.includes(text.toLowerCase())).map((p) => p.slug).sort())
  },
)

it('finds the same for ～ (the full-width tilde of a Windows keyboard) as for 〜 (issue #203)', () => {
  const slugs = (text: string) => searchRows(GRAMMAR_LIST, text).flatMap(({ rows }) => rows.map((row) => row.slug))
  expect(slugs('〜て')).not.toEqual([])
  expect(slugs('\uff5eて')).toEqual(slugs('\u301cて'))
  expect(slugs('と\uff5eと')).toEqual(slugs('と\u301cと'))
})
