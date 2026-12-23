import { pageUrl, type Crumb } from '@/lib/site'

/** Structured data for search engines. */
export function JsonLd({ data }: { data: object }) {
  // "<" becomes an escape, so that no text from the data can end the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}

/** The place of a page in the site, from its top list page down to the page itself. */
export function BreadcrumbJsonLd({ trail }: { trail: Crumb[] }) {
  const itemListElement = trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: pageUrl(path) }))
  return <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement }} />
}
