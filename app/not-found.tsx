import Link from 'next/link'
import { ReadingPage, ReadingTitle } from '@/components/layout/ReadingPage'
import { Button } from '@/components/ui/button'
import { pageMetadata } from '@/lib/site'

const description = 'This page does not exist, or it has moved.'

// Next.js adds noindex by itself. No path, because every wrong URL shows this page.
export const metadata = pageMetadata({ title: 'Page not found', description })

/** Every unknown URL, and every unknown Word, Form, Guide, Particle and Grammar Pattern. */
export default function NotFound() {
  return (
    <ReadingPage>
      <div className="pt-14">
        <ReadingTitle>Page not found</ReadingTitle>
        <p className="text-17 mt-3 leading-[1.65]">{description} Try one of these instead.</p>
        <nav aria-label="Go on" className="mt-6 flex flex-wrap gap-4">
          <Button asChild size="lg">
            <Link href="/practice">Practice</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/resources">Resources</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/dictionary">Dictionary</Link>
          </Button>
        </nav>
      </div>
    </ReadingPage>
  )
}
