import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ParticlePage } from '@/features/particles/ParticlePage'
import { PARTICLES, particleBySlug, patternsUsingParticle } from '@/features/particles/particleData'

// Every Particle page is known at build time.
export const dynamicParams = false

type Params = Promise<{ slug: string }>

export function generateStaticParams() {
  return PARTICLES.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const particle = particleBySlug((await params).slug)
  if (!particle) return { title: 'Not found · Particles · Dekita' }
  return { title: `${particle.particle} · Particles · Dekita`, description: `The particle ${particle.particle} (${particle.romaji}): ${particle.gloss}` }
}

export default async function ParticleSlugPage({ params }: { params: Params }) {
  const particle = particleBySlug((await params).slug)
  if (!particle) notFound()
  return <ParticlePage particle={particle} patterns={patternsUsingParticle(particle.particle)} />
}
