import { ReadingPage, ReadingTitle } from '@/components/layout/ReadingPage'
import { DictionarySearch } from '@/features/dictionary/DictionarySearch'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Dictionary: Japanese verbs and adjectives with every Form',
  description: 'Look up any Japanese verb or adjective by kanji, kana, romaji or English, and see its meanings, Example Sentences and every Form.',
  path: '/dictionary',
})

export default function DictionaryPage() {
  return (
    <ReadingPage>
      <ReadingTitle>Dictionary</ReadingTitle>
      <DictionarySearch />
    </ReadingPage>
  )
}
