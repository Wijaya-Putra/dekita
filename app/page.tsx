import { JsonLd } from '@/components/seo/JsonLd'
import { LandingPage } from '@/features/landing/LandingPage'
import { pageMetadata, SITE_NAME, SITE_URL } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Dekita: Japanese verb and adjective conjugation practice',
  description: 'Practise every Form of Japanese verbs and adjectives, with the rule for each mistake. Also Particles, JLPT Drills, Grammar Patterns and a Dictionary.',
  path: '/',
})

export default function HomePage() {
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: SITE_URL }} />
      <LandingPage />
    </>
  )
}
