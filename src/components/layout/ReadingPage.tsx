import type { ReactNode } from 'react'
import { ChangedPart } from '@/components/ui/changed-part'
import { Breadcrumb } from '@/components/ui/breadcrumb'
import { MixedText } from '@/components/ui/mixed-text'
import type { Crumb } from '@/lib/site'
import { cn } from '@/lib/utils'

/** The frame of every page to read: the width, the space at the top and the breadcrumb. A page without a trail is the top of its own part, such as Resources and the Dictionary. */
export function ReadingPage({ trail, children }: { trail?: Crumb[]; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-page px-4 pt-5 md:px-6 md:pt-8">
      {trail && <Breadcrumb trail={trail} />}
      {children}
    </main>
  )
}

export function ReadingTitle({ children }: { children: ReactNode }) {
  return <h1 className="text-34 leading-[1.3] font-black">{children}</h1>
}

/** One section with its heading. The note, or an action such as a link, stands beside the heading; `sample` is a marked part in front of the note, for the key of the amber mark. */
export function ReadingSection({ id, title, note, sample, action, className, children }: { id: string; title: string; note?: string; sample?: string; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className={cn('mt-11 [p+&]:mt-7', className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 id={id} className="text-xl leading-[1.4] font-extrabold">
          <MixedText text={title} />
        </h2>
        {note && (
          <p className="text-muted-foreground text-sm">
            {sample && (
              <span lang="ja" className="mr-1.5">
                <ChangedPart>{sample}</ChangedPart>
              </span>
            )}
            <MixedText text={note} />
          </p>
        )}
        {action}
      </div>
      {children}
    </section>
  )
}
