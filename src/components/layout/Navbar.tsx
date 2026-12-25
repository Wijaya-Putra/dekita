'use client'
import { BookA, BookOpen, MessageSquare, PenLine } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ClientOnly } from './ClientOnly'
import { Logo } from './Logo'
import { SfxToggle } from './SfxToggle'

const FEEDBACK_URL = 'https://forms.gle/DMr4quLh7ksRVPS16'

// Resources holds the Form pages, the Guides, the Particles, the Grammar Patterns and How do I say…?.
const TABS = [
  { href: '/practice', label: 'Practice', icon: PenLine, sections: ['/practice'] },
  { href: '/resources', label: 'Resources', icon: BookOpen, sections: ['/resources', '/forms', '/grammar', '/particles', '/how-do-i-say'] },
  { href: '/dictionary', label: 'Dictionary', icon: BookA, sections: ['/dictionary'] },
]

export function Navbar() {
  const pathname = usePathname()

  return (
    <header className="main-bars bg-background sticky top-0 z-20 h-(--header-height) border-b">
      <div className="mx-auto flex h-full max-w-page items-end gap-6 px-4 md:px-6">
        <Link href="/" aria-label="Dekita, home" className="shrink-0 self-center rounded-sm">
          <Logo />
        </Link>

        {/* One landmark: a bottom tab bar below md, index tabs along the top from md. */}
        <nav
          aria-label="Main"
          className="bg-background fixed inset-x-0 bottom-0 z-20 grid h-(--tab-bar-height) grid-cols-3 border-t md:static md:-mb-px md:flex md:h-auto md:gap-1 md:border-0 md:bg-transparent"
        >
          {TABS.map(({ href, label, icon: Icon, sections }) => {
            const active = sections.some((s) => pathname === s || pathname.startsWith(s + '/'))
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 text-xs font-medium focus-visible:-outline-offset-3',
                  'md:flex-row md:rounded-t-md md:border md:px-4 md:py-1.5 md:text-sm',
                  active
                    ? 'text-foreground border-t-foreground border-t-2 md:bg-background md:border-border md:border-b-background md:border-t'
                    : 'text-muted-foreground hover:text-foreground md:bg-muted md:border-transparent',
                )}
              >
                <Icon aria-hidden className="size-5 md:hidden" />
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="mb-2 ml-auto flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <a href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer" aria-label="Give feedback (opens in a new tab)">
              <MessageSquare aria-hidden />
              <span className="hidden md:inline">Feedback</span>
            </a>
          </Button>
          <ClientOnly>
            <SfxToggle />
          </ClientOnly>
        </div>
      </div>
    </header>
  )
}
