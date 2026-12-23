// Server only: reads content/particles/ with node:fs. A client component must never import this module.
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import type { Metadata } from 'next'
import { parse } from 'yaml'
import tatoeba from '@/data/particle-sentences.json'
import { bareParticle, CORE_PARTICLES, GRAMMAR_PATTERNS, LEVELS, MIN_SENTENCES, structureBlocks, structureRows, type GrammarSentence, type Level } from '@/features/grammar/grammarData'
import { withRightReading } from '@/engine/particles'
import { pageMetadata, pageTitle } from '@/lib/site'

const PARTICLE_DIR = path.join(process.cwd(), 'content', 'particles')

export interface ParticleUse {
  title: string
  /** The structure, in the notation of a Grammar Pattern formation: "Place + に + 行く". */
  structure: string
  /** A regular expression that finds the use in a Tatoeba sentence. */
  match: string
  examples: GrammarSentence[]
}

export interface Particle {
  slug: string
  particle: string
  romaji: string
  level: Level
  gloss: string
  uses: ParticleUse[]
  /** The notes: the MDX body. */
  body: string
}

/** One Particle file: YAML frontmatter, then the MDX body. Use n gets the Tatoeba sentences at index n. */
export function parseParticleFile(slug: string, text: string, tatoebaSentences: GrammarSentence[][] = []): Particle {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text)
  const data = (match ? parse(match[1]) : {}) ?? {}
  return {
    slug,
    particle: String(data.particle ?? ''),
    romaji: String(data.romaji ?? ''),
    level: data.level,
    gloss: String(data.gloss ?? ''),
    uses: (data.uses ?? []).map((use: Record<string, unknown>, i: number) => ({
      title: String(use.title ?? ''),
      structure: String(use.structure ?? ''),
      match: String(use.match ?? ''),
      examples: [...((use.examples as GrammarSentence[]) ?? []), ...(tatoebaSentences[i] ?? [])],
    })),
    body: (match?.[2] ?? '').trim(),
  }
}

const TATOEBA = tatoeba as Record<string, Array<Array<{ ja: string; en: string; id: number; kana?: string; romaji?: string }>>>

/** Every Particle, by JLPT Level, then the most important first. */
export const PARTICLES: Particle[] = readdirSync(PARTICLE_DIR)
  .filter((file) => file.endsWith('.mdx'))
  .map((file) => {
    const slug = file.replace(/\.mdx$/, '')
    const sentences = (TATOEBA[slug] ?? []).map((use) => use.map((s) => ({ ...withRightReading(s), source: 'tatoeba' as const })))
    return parseParticleFile(slug, readFileSync(path.join(PARTICLE_DIR, file), 'utf8'), sentences)
  })
  .sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || CORE_PARTICLES.indexOf(a.particle) - CORE_PARTICLES.indexOf(b.particle))

export const particleBySlug = (slug: string) => PARTICLES.find((p) => p.slug === slug) ?? null
export const particleByText = (text: string) => PARTICLES.find((p) => p.particle === bareParticle(text)) ?? null

/** The title and the meta description of a Particle page. */
export function particleMetadata(slug: string): Metadata {
  const particle = particleBySlug(slug)
  if (!particle) return { title: pageTitle('Particle not found') }
  const name = `${particle.particle} (${particle.romaji})`
  return pageMetadata({
    title: `${name}: JLPT ${particle.level} particle`,
    description: `The Japanese particle ${name} ${particle.gloss}. See each use with its structure and Example Sentences.`,
    path: `/particles/${slug}`,
  })
}

/** The Grammar Patterns whose structure has a particle block for this Particle. */
export const patternsUsingParticle = (particle: string) =>
  GRAMMAR_PATTERNS.filter((p) =>
    structureRows(p.formation)
      .flat()
      .some((b) => b.kind === 'particle' && bareParticle(b.text) === particle),
  )

/**
 * Where the Particle of a use is in an Example Sentence, as [start, end]: its first copy inside the match of the use.
 * A structure that has the Particle twice (Noun + も + Noun + も) gives its last copy too. Empty when the match finds nothing.
 */
export function particleMarks(particle: string, { match, structure }: Pick<ParticleUse, 'match' | 'structure'>, ja: string): Array<[number, number]> {
  const found = new RegExp(match).exec(ja)
  if (!found) return []
  const end = found.index + found[0].length
  const first = ja.indexOf(particle, found.index)
  if (first < 0 || first >= end) return []
  const twice = structureBlocks(structure).filter((b) => b.kind === 'particle' && b.text === particle).length > 1
  const starts = twice ? new Set([first, ja.lastIndexOf(particle, end - particle.length)]) : [first]
  return [...starts].map((start) => [start, start + particle.length])
}

const SOURCES = ['tatoeba', 'openjlpt', 'site']

/** Everything wrong with a library of Particles, one line for each problem. */
export function particleProblems(particles: Particle[]): string[] {
  const problems: string[] = []
  const slugs = new Set<string>()
  for (const p of particles) {
    const say = (problem: string) => problems.push(`${p.slug}: ${problem}`)
    if (slugs.has(p.slug)) say('duplicate slug')
    slugs.add(p.slug)
    if (!/^[a-z]+(-[a-z]+)*$/.test(p.slug)) say('the slug is not romaji with hyphens')
    for (const field of ['particle', 'romaji', 'gloss', 'body'] as const) if (!p[field]) say(`no ${field}`)
    if (!LEVELS.includes(p.level)) say(`invalid JLPT Level "${p.level}"`)
    if (p.particle && !CORE_PARTICLES.includes(p.particle)) say(`"${p.particle}" is not a core Particle, so no structure block links to it`)
    if (!p.uses.length) say('no uses')
    for (const [i, use] of p.uses.entries()) {
      const sayUse = (problem: string) => say(`use ${i + 1}: ${problem}`)
      if (!use.title) sayUse('no title')
      if (!use.structure) sayUse('no structure')
      let valid = Boolean(use.match)
      try {
        new RegExp(use.match)
      } catch {
        valid = false
        sayUse(`the match "${use.match}" is not a valid regular expression`)
      }
      if (!use.match) sayUse('no match')
      if (use.examples.length < MIN_SENTENCES) sayUse(`${use.examples.length} Example Sentences, fewer than ${MIN_SENTENCES}`)
      for (const s of use.examples) {
        if (!s.ja || !s.en) sayUse(`an Example Sentence with no Japanese or no English: "${s.ja}"`)
        else if (valid && !particleMarks(p.particle, use, s.ja).length) sayUse(`the match does not find the Example Sentence "${s.ja}"`)
        if (!SOURCES.includes(s.source) || (s.source === 'tatoeba' && !s.id)) sayUse(`an Example Sentence with no source: "${s.ja}"`)
      }
    }
  }
  return problems
}
