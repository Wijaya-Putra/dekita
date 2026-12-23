import Link from 'next/link'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageUrl, type Crumb } from '@/lib/site'

/** The place of a page in the site: links to the pages above it, and the whole trail, with the page itself last, as structured data. */
export function Breadcrumb({ trail }: { trail: Crumb[] }) {
  const itemListElement = trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: pageUrl(path) }))
  return (
    <nav aria-label="Breadcrumb" className="text-muted-foreground mb-5 text-sm">
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement }} />
      {trail.slice(0, -1).map(([name, path], i) => (
        <span key={path}>
          {i > 0 && ' / '}
          <Link href={path} className="hover:text-foreground inline-block py-1 underline underline-offset-4">
            {name}
          </Link>
        </span>
      ))}
    </nav>
  )
}
