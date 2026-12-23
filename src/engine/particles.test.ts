import { describe, expect, it } from 'vitest'
import { DEFAULT_OPTIONS } from './options'
import { CONFUSABLE, particleAnswerAccepted, particleChoices, particleFlag, particleQuizSpecs, PARTICLES_BY_LEVEL, type ParticleQuestionsMap } from './particles'

describe('particleAnswerAccepted (issue #121)', () => {
  it('accepts the Particle, and the spoken spelling of は, を and へ', () => {
    expect(particleAnswerAccepted('で', 'で')).toBe(true)
    expect(particleAnswerAccepted('わ', 'は')).toBe(true)
    expect(particleAnswerAccepted('お', 'を')).toBe(true)
    expect(particleAnswerAccepted('え', 'へ')).toBe(true)
  })

  it('accepts no other Particle and no spoken spelling of another Particle', () => {
    expect(particleAnswerAccepted('が', 'は')).toBe(false)
    expect(particleAnswerAccepted('わ', 'が')).toBe(false)
    expect(particleAnswerAccepted('え', 'に')).toBe(false)
  })
})

describe('particleQuizSpecs (issue #121)', () => {
  const sentence = (id: number) => ({ id, ja: `駅へ行く${id}。`, en: 'x', kana: 'えきへいく。', blank: [1, 2] as [number, number], kanaBlank: [2, 3] as [number, number] })
  const data: ParticleQuestionsMap = {
    e: { particle: 'へ', offered: true, sentences: [sentence(1), sentence(2)] },
    ni: { particle: 'に', offered: true, sentences: [sentence(3)] },
    koso: { particle: 'こそ', offered: false, sentences: [sentence(4)] },
  }

  it('gives one question for each sentence of a checked, offered Particle', () => {
    const options = { ...DEFAULT_OPTIONS, flags: { ...DEFAULT_OPTIONS.flags, [particleFlag('ni')]: false, [particleFlag('koso')]: true } }
    const specs = particleQuizSpecs(data, options)
    expect(specs.map((s) => s.id)).toEqual(['e::1', 'e::2'])
    expect(specs[0].particle).toEqual({ ...sentence(1), particle: 'へ' })
  })

  it('checks は, が, を, に, で, へ, と, も, から and まで by default', () => {
    expect(particleQuizSpecs(data, DEFAULT_OPTIONS).map((s) => s.id)).toEqual(['e::1', 'e::2', 'ni::3'])
  })
})

describe('particleChoices (issue #122)', () => {
  const choices = (particle: string, ja: string, at: number) => particleChoices(particle, ja, [at, at + particle.length], () => 0.5)

  it('gives 4 different choices: the original Particle as the answer and 3 Distractors from its confusable set', () => {
    const list = choices('で', '家で寝る。', 1)
    expect(list).toHaveLength(4)
    expect(new Set(list).size).toBe(4)
    expect(list).toContain('で')
    for (const d of list.filter((c) => c !== 'で')) expect(CONFUSABLE['で']).toContain(d)
  })

  it('skips へ for に, and に for へ, before a verb of movement, where both are correct', () => {
    expect(choices('に', '駅に行く。', 1)).not.toContain('へ')
    expect(choices('へ', '駅へ行く。', 1)).not.toContain('に')
    expect(choices('に', '駅に着いた。', 1)).not.toContain('へ')
  })

  it('skips と for に, and に for と, before 会う', () => {
    expect(choices('に', '友達に会った。', 2)).not.toContain('と')
    expect(choices('と', '友達と会った。', 2)).not.toContain('に')
  })

  it('skips が for を, and を for が, before 〜たい', () => {
    expect(choices('を', '水を飲みたい。', 1)).not.toContain('が')
    expect(choices('が', '水が飲みたい。', 1)).not.toContain('を')
  })

  it('skips しか, も and ほど when a negative follows the blank', () => {
    expect(choices('だけ', '少しだけ食べない。', 2)).not.toContain('しか')
    expect(choices('でも', '何でもない。', 1)).not.toContain('も')
    expect(choices('より', '彼は君より強くない。', 3)).not.toContain('ほど')
  })
})

describe('the shipped Particle Questions in Choice style (issue #122)', () => {
  it('keep at least 20 sentences with 4 different choices for each Particle', async () => {
    const data = (await import('@/data/particle-questions.json')).default as unknown as ParticleQuestionsMap
    const options = { ...DEFAULT_OPTIONS, answerStyle: 'choice' as const, flags: Object.fromEntries(Object.keys(data).map((slug) => [particleFlag(slug), true])) }
    const specs = particleQuizSpecs(data, options)
    for (const { particle } of specs.map((s) => s.particle!)) expect(specs.filter((s) => s.particle!.particle === particle).length).toBeGreaterThanOrEqual(20)
    for (const s of specs.map((s) => s.particle!)) expect(new Set(particleChoices(s.particle, s.ja, s.blank)).size).toBe(4)
  })
})

describe('particleQuizSpecs in Choice style (issue #122)', () => {
  it('drops a sentence where fewer than 3 Distractors are safe', () => {
    const neg = { id: 9, ja: '水さえない。', en: 'x', kana: 'みずさえない。', blank: [1, 3] as [number, number], kanaBlank: [2, 4] as [number, number] }
    const data: ParticleQuestionsMap = { sae: { particle: 'さえ', offered: true, sentences: [neg] } }
    const flags = { [particleFlag('sae')]: true }
    expect(particleQuizSpecs(data, { ...DEFAULT_OPTIONS, flags })).toHaveLength(1)
    expect(particleQuizSpecs(data, { ...DEFAULT_OPTIONS, answerStyle: 'choice', flags })).toHaveLength(0)
  })
})

describe('PARTICLES_BY_LEVEL (issue #190)', () => {
  it('has the JLPT Level and the order of the Particle pages', async () => {
    const { PARTICLES } = await import('@/features/particles/particleData')
    expect(PARTICLES_BY_LEVEL.flatMap(({ level, slugs }) => slugs.map((slug) => [level, slug]))).toEqual(PARTICLES.map((p) => [p.level, p.slug]))
  })
})
