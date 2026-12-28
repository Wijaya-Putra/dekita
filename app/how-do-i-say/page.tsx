import localFont from 'next/font/local'
import { ReadingPage, ReadingTitle } from '@/components/layout/ReadingPage'
import { HowDoISay } from '@/features/how-do-i-say/HowDoISay'
import { pageMetadata, RESOURCES_CRUMB } from '@/lib/site'

const PATH = '/how-do-i-say'

// The Latin letters of the site's font alone: the learner's sentence and its Japanese must not load the other parts, because each request would tell which characters they have.
const latin = localFont({
  src: '../../src/features/how-do-i-say/fonts/noto-sans-jp-latin.woff2',
  weight: '100 900',
  variable: '--font-latin',
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
})

export const metadata = pageMetadata({
  title: 'How do I say…? Your English sentence in Japanese',
  description: 'Type your own English sentence and see it in Japanese with furigana. The translator runs in your browser, so your sentence stays on your device.',
  path: PATH,
})

export default function HowDoISayPage() {
  return (
    <ReadingPage trail={[RESOURCES_CRUMB, ['How do I say…?', PATH]]}>
      <ReadingTitle>How do I say…?</ReadingTitle>
      <div className={latin.variable}>
        <HowDoISay />
      </div>
    </ReadingPage>
  )
}
