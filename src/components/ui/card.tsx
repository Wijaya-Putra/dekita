import * as React from "react"
import Link from "next/link"

import { cn } from "@/lib/utils"

/** A card that is one link. Raised, because the whole card can be pressed: a box that only holds content stays flat. */
function CardLink({ className, ...props }: React.ComponentProps<typeof Link>) {
  return (
    <Link
      data-slot="card-link"
      className={cn("block rounded-lg border-2 bg-card shadow-raised hover:border-blue-ink", className)}
      {...props}
    />
  )
}

/** A short link that is raised like a card, such as a link to a Guide. */
function CardLinkShort({ className, ...props }: React.ComponentProps<typeof Link>) {
  return <CardLink className={cn("shadow-raised-sm text-17 inline-flex min-h-11 items-center rounded-sm px-3.5 py-1 font-bold", className)} {...props} />
}

export { CardLink, CardLinkShort }
