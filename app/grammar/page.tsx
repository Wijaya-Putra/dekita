import { ReadingPage, ReadingTitle } from '@/components/layout/ReadingPage'
import { GrammarList } from '@/features/grammar/GrammarList'
import { GRAMMAR_LIST, PATTERN_COUNT } from '@/features/grammar/listRows'
import { pageMetadata, RESOURCES_CRUMB } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Grammar: Japanese Grammar Patterns for JLPT N5 to N1',
  description: 'Grammar Patterns for JLPT N5 to N1, each with its structure, its meaning, the Forms that it uses and Example Sentences.',
  path: '/grammar',
})

export default function GrammarPage() {
  return (
    <ReadingPage trail={[RESOURCES_CRUMB, ['Grammar', '/grammar']]}>
      <ReadingTitle>Grammar</ReadingTitle>
      <p className="text-17 mt-1 leading-[1.65] text-pretty">
        {PATTERN_COUNT} Grammar Patterns by JLPT Level. No official list exists since 2010, so each JLPT Level is an estimate.
      </p>
      <GrammarList levels={GRAMMAR_LIST} />
    </ReadingPage>
  )
}
