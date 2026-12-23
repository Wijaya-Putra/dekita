import { ParticlesListPage } from '@/features/particles/ParticlesListPage'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Particles: Japanese particles for JLPT N5 to N3',
  description: 'The small words that tell each part of a Japanese sentence its job, sorted by JLPT Level. Each use has its structure and Example Sentences.',
  path: '/particles',
})

export default function ParticlesPage() {
  return <ParticlesListPage />
}
