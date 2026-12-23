import { ReadingPage, ReadingTitle } from '@/components/layout/ReadingPage'
import { ListGroup, ListGroupLink } from '@/components/ui/list-group'
import { LEVELS } from '@/features/grammar/grammarData'
import { RESOURCES_CRUMB } from '@/lib/site'
import { PARTICLES } from './particleData'

/** Every Particle by JLPT Level, each with its romaji and meaning. */
export function ParticlesListPage() {
  const groups = LEVELS.map((level) => ({ level, particles: PARTICLES.filter((p) => p.level === level) })).filter(({ particles }) => particles.length > 0)
  return (
    <ReadingPage trail={[RESOURCES_CRUMB, ['Particles', '/particles']]}>
      <ReadingTitle>Particles</ReadingTitle>
      <p className="text-17 mt-1 max-w-[68ch] leading-[1.65] text-pretty">The small words that tell each part of a sentence its job. {PARTICLES.length} Particles, by JLPT Level.</p>
      {groups.map(({ level, particles }) => (
        <ListGroup key={level} id={level.toLowerCase()} title={level} note={`${particles.length} Particles`}>
          {particles.map((p) => (
            <ListGroupLink key={p.slug} href={`/particles/${p.slug}`}>
              <span className="grid grid-cols-[92px_minmax(0,1fr)] items-start gap-3.5">
                <span lang="ja" className="bg-primary text-primary-foreground text-22 rounded-sm px-1 py-1.25 text-center leading-normal font-bold whitespace-nowrap">
                  {p.particle}
                </span>{' '}
                <span className="text-muted-foreground text-15 leading-normal">
                  <span className="text-foreground block font-semibold">{p.romaji}</span> {p.gloss}
                </span>
              </span>
            </ListGroupLink>
          ))}
        </ListGroup>
      ))}
    </ReadingPage>
  )
}
