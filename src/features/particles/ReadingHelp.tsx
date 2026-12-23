'use client'
import { createContext, useContext, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { RubyText } from '@/components/ui/ruby-text'
import { rubyParts } from '@/engine/furigana'

const HELP = { furigana: true, romaji: false }
type Help = keyof typeof HELP

const ReadingHelpContext = createContext({ shown: HELP, toggle: (_help: Help) => {} })

/** Holds what the learner turned on for the Example Sentences inside it. Not saved: every page starts with furigana and without romaji. */
export function ReadingHelp({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState(HELP)
  const toggle = (help: Help) => setShown((now) => ({ ...now, [help]: !now[help] }))
  return (
    <ReadingHelpContext value={{ shown, toggle }}>
      <noscript>
        <style>{'[data-needs-scripts]{display:none!important}[data-romaji]{display:block!important}'}</style>
      </noscript>
      {children}
    </ReadingHelpContext>
  )
}

export function ReadingHelpButtons() {
  const { shown, toggle } = useContext(ReadingHelpContext)
  return (
    <div data-needs-scripts role="group" aria-label="Reading help" className="flex gap-2">
      {(['furigana', 'romaji'] as const).map((help) => (
        <Button
          key={help}
          type="button"
          variant="outline"
          aria-pressed={shown[help]}
          onClick={() => toggle(help)}
          className="shadow-raised-sm aria-pressed:border-blue-ink aria-pressed:bg-slot aria-pressed:text-blue-ink aria-pressed:hover:bg-slot-hover px-3.5 aria-pressed:shadow-none"
        >
          {help === 'furigana' ? 'Furigana' : 'Romaji'}
        </Button>
      ))}
    </div>
  )
}

/** Japanese in the "kanji(reading)" notation, with or without its furigana. */
export function Furigana({ text }: { text: string }) {
  const { shown } = useContext(ReadingHelpContext)
  return shown.furigana ? <RubyText text={text} /> : rubyParts(text).map((part) => part.text).join('')
}

/** The romaji of a sentence. It is always in the page, so that a search engine finds it, and it shows when scripts are off. */
export function Romaji({ children }: { children: string }) {
  const { shown } = useContext(ReadingHelpContext)
  return (
    <p lang="ja-Latn" data-romaji style={shown.romaji ? undefined : { display: 'none' }} className="text-muted-foreground text-15 leading-normal">
      {children}
    </p>
  )
}
