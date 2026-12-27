import type { MetadataRoute } from 'next'
import { PRERENDERED_KEYS } from '@/features/dictionary/data'
import { GRAMMAR_PATTERNS } from '@/features/grammar/grammarData'
import { formSlug, ALL_FORMS, GUIDES } from '@/features/guide/guideData'
import { PARTICLES } from '@/features/particles/particleData'
import { pageUrl, wordPath } from '@/lib/site'

const FIXED_PATHS = ['/', '/practice', '/resources', '/forms', '/particles', '/grammar', '/how-do-i-say', '/dictionary']

/** Every page that the build prerenders. A rare Word is not listed: a crawler would start about 25,800 first-time renders (ADR 0004). */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...FIXED_PATHS,
    ...GUIDES.map(({ slug }) => `/forms/${slug}`),
    ...ALL_FORMS.map((form) => `/forms/${formSlug(form)}`),
    ...PARTICLES.map(({ slug }) => `/particles/${slug}`),
    ...GRAMMAR_PATTERNS.map(({ slug }) => `/grammar/${slug}`),
    ...PRERENDERED_KEYS.map(wordPath),
  ]
  return paths.map((path) => ({ url: pageUrl(path) }))
}
