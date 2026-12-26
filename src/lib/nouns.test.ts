import { expect, it } from 'vitest'
import { loadNouns } from './nouns'

it('finds the nouns and adverbs that can stand in a text, with their readings and meanings (issue #215)', async () => {
  const nouns = await loadNouns('綺麗な年上の女性がたくさんいます。')
  expect(nouns.get('年上')).toEqual([{ spellings: ['年上'], readings: ['としうえ'], meanings: ['older; senior'] }])
  expect(nouns.get('女性')![0]).toMatchObject({ readings: expect.arrayContaining(['じょせい']), meanings: expect.arrayContaining(['woman; female']) })
  expect(nouns.get('たくさん')![0].meanings[0]).toContain('many')
  // Not in the text, though the same files have it.
  expect(nouns.has('年下')).toBe(false)
  // A verb is a Word, and the Dictionary has it.
  expect(nouns.has('います')).toBe(false)
})
