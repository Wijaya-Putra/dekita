import type { Metadata } from 'next'

export const SITE_NAME = 'Dekita'
export const SITE_DESCRIPTION = 'Practise Japanese verb and adjective conjugation.'
/** The main address of the site. This is the only place that sets it. */
export const SITE_URL = 'https://dekita-verb-conjugation.vercel.app'

/** The full URL of a page, from its path. The canonical link and the sitemap both use it, so they are always the same. */
export const pageUrl = (path: string) => (path === '/' ? SITE_URL : SITE_URL + path)

export const wordPath = (wordKey: string) => `/dictionary/${encodeURIComponent(wordKey)}`

/** The picture of a shared link: public/share-image.png. */
export const SHARE_IMAGE = { url: pageUrl('/share-image.png'), width: 1200, height: 630, alt: 'Dekita: conjugate every Form until it feels natural.' }

export const pageTitle = (title: string) => `${title} | ${SITE_NAME}`

/** What the preview of every shared link has. Next.js replaces openGraph as a whole and does not merge it with the layout, so each page takes this. */
export const OPEN_GRAPH = { type: 'website', siteName: SITE_NAME, locale: 'en', images: [SHARE_IMAGE] } as const satisfies Metadata['openGraph']

/** The metadata of one page. The title gets the site name. The path is percent-encoded and has no query text. Without a path there is no canonical URL. */
export function pageMetadata({ title, description, path }: { title: string; description: string; path?: string }): Metadata {
  const url = path && pageUrl(path)
  const fullTitle = pageTitle(title)
  return {
    title: fullTitle,
    description,
    ...(url && { alternates: { canonical: url } }),
    openGraph: { ...OPEN_GRAPH, title: fullTitle, description, ...(url && { url }) },
  }
}

/** One step of a breadcrumb. */
export type Crumb = [name: string, path: string]
/** The top of the breadcrumb of each Form, Guide, Particle and Grammar Pattern page. */
export const RESOURCES_CRUMB: Crumb = ['Resources', '/resources']
