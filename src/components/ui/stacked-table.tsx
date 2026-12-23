import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { MixedText } from './mixed-text'

/**
 * A table that becomes a stack of rows on a phone. The roles are written out, because a browser can drop the role of a table element
 * that is not laid out as a table. On a phone the header row is only for screen readers, so a cell that needs its name there has a label.
 */
export function StackedTable({ label, columns, children }: { label: string; columns: { name: string; className?: string }[]; children: ReactNode }) {
  return (
    <table role="table" aria-label={label} className="block w-full text-left md:table md:table-fixed">
      <thead role="rowgroup" className="sr-only md:not-sr-only md:table-header-group">
        <tr role="row" className="md:border-b">
          {columns.map(({ name, className }) => (
            <th key={name} role="columnheader" scope="col" className={cn('text-muted-foreground pr-4 pb-2.5 text-sm font-semibold', className)}>
              <MixedText text={name} />
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className="block md:table-row-group">
        {children}
      </tbody>
    </table>
  )
}

export function StackedRow({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <tr role="row" className={cn('block border-b py-2.5 md:table-row', className)}>
      {children}
    </tr>
  )
}

/** One cell; `header` makes it the header of its row. */
export function StackedCell({ header = false, label, className, children }: { header?: boolean; label?: string; className?: string; children?: ReactNode }) {
  const Cell = header ? 'th' : 'td'
  return (
    <Cell
      role={header ? 'rowheader' : 'cell'}
      scope={header ? 'row' : undefined}
      className={cn('block py-0.5 align-baseline leading-[1.6] font-normal text-pretty wrap-anywhere empty:hidden md:table-cell md:py-2.75 md:pr-4 md:empty:table-cell', className)}
    >
      {label && <span className="text-muted-foreground mr-2 text-sm font-medium md:hidden"><MixedText text={label} /> </span>}
      {children}
    </Cell>
  )
}
