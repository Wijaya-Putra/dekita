import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ParticlePage } from '@/features/particles/ParticlePage'
import { PARTICLES, particleBySlug, patternsUsingParticle } from '@/features/particles/particleData'
import { pageMetadata } from '@/lib/site'

// Every Particle page is known at build time.
export const dynamicParams = false

type Params = Promise<{ slug: string }>

export function generateStaticParams() {
  return PARTICLES.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const particle = particleBySlug((await params).slug)
  if (!particle) return { title: 'Particle not found | Dekita' }
  const name = `${particle.particle} (${particle.romaji})`
  return pageMetadata({
    title: `${name}: JLPT ${particle.level} particle | Dekita`,
    description: `The Japanese particle ${name} ${particle.gloss}. See each use with its structure and Example Sentences.`,
    path: `/particles/${particle.slug}`,
  })
}

export default async function ParticleSlugPage({ params }: { params: Params }) {
  const particle = particleBySlug((await params).slug)
  if (!particle) notFound()
  return <ParticlePage particle={particle} patterns={patternsUsingParticle(particle.particle)} />
}
