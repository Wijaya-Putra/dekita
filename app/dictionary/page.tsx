import { DictionarySearch } from '@/features/dictionary/DictionarySearch'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Dictionary: Japanese verbs and adjectives with every Form | Dekita',
  description: 'Look up any Japanese verb or adjective by kanji, kana, romaji or English, and see its meanings, Example Sentences and every Form.',
  path: '/dictionary',
})

export default function DictionaryPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4 md:p-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold sm:text-3xl">Dictionary</h1>
        <p className="text-muted-foreground text-sm">Search by kanji, kana, romaji or English.</p>
      </div>
      <DictionarySearch />
    </main>
  )
}
