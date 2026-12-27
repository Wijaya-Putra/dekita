import Link from 'next/link'
import { useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/button'
import { sayItPatternHref } from '@/features/practice/sayItPatterns'
import { ownValue } from '@/lib/utils'
import { practisable, subscribePractisable } from './practisable'

/** "Practise" opens Say It with only this Grammar Pattern. Nothing when Say It has no question for it. */
export function PractiseLink({ slug, describedBy }: { slug: string; describedBy: string }) {
  const known = useSyncExternalStore(subscribePractisable, practisable, () => null)
  if (!known || !ownValue(known, slug)) return null
  return (
    <Button asChild className="h-12 px-5 text-lg">
      <Link href={sayItPatternHref(slug)} prefetch={false} aria-describedby={describedBy}>
        Practise
      </Link>
    </Button>
  )
}
