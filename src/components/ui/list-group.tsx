import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'

/** One group of a long list of links: its name beside the links, or above them on a phone. */
export function ListGroup({ id, title, note, children }: { id: string; title: ReactNode; note?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`h-${id}`} className="border-foreground mt-7 grid gap-x-6 gap-y-2 border-t-2 pt-2 md:grid-cols-[180px_minmax(0,1fr)]">
      <h2 id={`h-${id}`} className="pt-2 text-lg leading-[1.4] font-extrabold">
        {title} {note && <span className="text-muted-foreground block text-sm font-medium">{note}</span>}
      </h2>
      <ul className="grid gap-x-8 md:grid-cols-2">{children}</ul>
    </section>
  )
}

/** One link of the group. Flat, with a line under it: the whole row can be pressed. */
export function ListGroupLink(props: ComponentProps<typeof Link>) {
  return (
    <li className="border-b">
      <Link {...props} className="hover:bg-row-hover -mx-2 block rounded-sm px-2 py-2.25" />
    </li>
  )
}
