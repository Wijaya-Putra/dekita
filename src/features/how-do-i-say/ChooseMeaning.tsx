import type { ReactNode } from 'react'
import { ChipNote, RadioChip, RadioChips } from '@/components/ui/chip'
import { MixedText } from '@/components/ui/mixed-text'
import type { Change } from './change'
import type { Sentence } from './sentence'
import type { Style } from './style'

const STYLES: Record<Style, string> = { polite: 'Polite', casual: 'Casual' }

/** The meaning of each English word that has several, and the style (issue #223). `wanted` shows the choice at once, before the new sentence is ready. */
export function ChooseMeaning({ sentence: { choices, style }, wanted, onChange }: { sentence: Sentence; wanted: Change; onChange: (change: Change) => void }) {
  return (
    <>
      {choices.map(({ id, word, value, options }) => (
        <Row key={id} title={<>“{word}” means</>}>
          <RadioChips aria-label={`Choose the meaning of ${word}`} value={wanted.meanings?.[id] ?? value} onValueChange={(next) => onChange({ ...wanted, meanings: { ...wanted.meanings, [id]: next } })}>
            {options.map((option) => (
              <RadioChip key={option.value} value={option.value}>
                <b lang="ja" className="text-lg">
                  {option.ja}
                </b>{' '}
                <ChipNote>{option.en}</ChipNote>
              </RadioChip>
            ))}
          </RadioChips>
        </Row>
      ))}
      <Row title="Style">
        {style.now && style.can && (
          <RadioChips aria-label="Choose the style" value={wanted.style ?? style.now} onValueChange={(next) => onChange({ ...wanted, style: next as Style })}>
            {Object.entries(STYLES).map(([value, name]) => (
              <RadioChip key={value} value={value}>
                {name}
              </RadioChip>
            ))}
          </RadioChips>
        )}
        {!style.can && (
          <p className="py-2 leading-normal">
            {style.now && <b>{STYLES[style.now]}. </b>}
            <span className="text-ink-soft">
              <MixedText text={style.why ?? ''} />
            </span>
          </p>
        )}
      </Row>
    </>
  )
}

function Row({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className="grid items-start gap-x-6 gap-y-1.5 border-b py-3.5 md:grid-cols-[150px_minmax(0,1fr)] md:gap-y-2.5">
      <h3 className="leading-normal font-bold wrap-anywhere md:pt-2.5">{title}</h3>
      {children}
    </div>
  )
}
