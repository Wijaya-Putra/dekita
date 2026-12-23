import { Breadcrumb } from '@/components/ui/breadcrumb'
import { CardLink } from '@/components/ui/card'
import { PARTICLES } from '@/features/particles/particleData'
import { pageMetadata, RESOURCES_CRUMB } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Particles: Japanese particles for JLPT N5 to N3',
  description: 'The small words that tell each part of a Japanese sentence its job, sorted by JLPT Level. Each use has its structure and Example Sentences.',
  path: '/particles',
})

export default function ParticlesPage() {
  return (
    <main className="mx-auto max-w-page space-y-6 p-4 md:p-6">
      <Breadcrumb trail={[RESOURCES_CRUMB, ['Particles', '/particles']]} />
      <header className="space-y-1">
        <h1 className="text-3xl font-black">Particles</h1>
        <p className="text-muted-foreground">The small words that tell each part of a sentence its job, sorted by JLPT Level.</p>
      </header>
      <ul aria-label="Particles" className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
        {PARTICLES.map((p) => (
          <li key={p.slug}>
            <CardLink
              href={`/particles/${p.slug}`}
              aria-label={`${p.particle}: ${p.gloss}`}
              className="bg-primary text-primary-foreground shadow-blue-ink-edge flex h-full flex-col gap-1 border-0 p-4 hover:opacity-90"
            >
              <span lang="ja" className="text-4xl font-black">
                {p.particle}
              </span>
              <span className="text-sm font-bold">
                {p.romaji} · {p.level}
              </span>
              <span className="text-sm opacity-90">{p.gloss}</span>
            </CardLink>
          </li>
        ))}
      </ul>
    </main>
  )
}
