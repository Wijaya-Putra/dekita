import { ReadingPage, ReadingTitle } from '@/components/layout/ReadingPage'
import { HowDoISay } from '@/features/how-do-i-say/HowDoISay'
import { pageMetadata, RESOURCES_CRUMB } from '@/lib/site'

const PATH = '/how-do-i-say'

export const metadata = pageMetadata({
  title: 'How do I say…? Your English sentence in Japanese',
  description: 'Type your own English sentence and see it in Japanese with furigana. The translator runs in your browser, so your sentence stays on your device.',
  path: PATH,
})

export default function HowDoISayPage() {
  return (
    <ReadingPage trail={[RESOURCES_CRUMB, ['How do I say…?', PATH]]}>
      <ReadingTitle>How do I say…?</ReadingTitle>
      <HowDoISay />
    </ReadingPage>
  )
}
