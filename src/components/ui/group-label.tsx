import type { ReactNode } from 'react'
import { GROUP_HIGHLIGHTS, groupLabel } from '@/engine/ruleExplanation'
import { MixedText } from './mixed-text'

/** The name of a Verb Group on its color. The name stays as text, so the color is never the only signal. */
export function GroupLabel({ group, children }: { group: string; children?: ReactNode }) {
  return (
    <span className="text-15 inline-block rounded-xs px-2.25 py-px font-semibold whitespace-nowrap" style={{ backgroundColor: GROUP_HIGHLIGHTS[group] }}>
      {children ?? <MixedText text={groupLabel(group)} />}
    </span>
  )
}
