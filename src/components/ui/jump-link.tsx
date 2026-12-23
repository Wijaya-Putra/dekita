'use client'
import Link from 'next/link'
import type { ComponentProps } from 'react'

/** The router scrolls to the part but leaves the focus on the link; the next Tab must go to the part. */
function focusHeading(id: string) {
  const part = document.getElementById(id)
  const heading = part?.querySelector<HTMLElement>('h2') ?? part
  if (!heading) return
  heading.tabIndex = -1
  heading.focus({ preventScroll: true })
}

/**
 * A link to a part of the same page, by its id. A plain <a href="#…"> would leave the Next.js router without a state for
 * its history entry: Back from the next page then changes the URL, but not the page.
 */
export function JumpLink({ to, ...props }: Omit<ComponentProps<typeof Link>, 'href' | 'prefetch' | 'onClick'> & { to: string }) {
  return <Link {...props} href={`#${to}`} prefetch={false} onClick={() => focusHeading(to)} />
}
