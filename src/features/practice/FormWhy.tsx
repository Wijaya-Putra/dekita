import { Volume2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { QuestionData } from '@/engine'
import { speak, useJapaneseVoice } from '@/features/practice/useJapaneseVoice'
import { FormSteps, RuleText, Why } from '@/features/practice/Why'

/** "Why" for a question about Forms: the step from the given Form to the asked Form, the rule with its link, the pronunciation, and what the Word has to say. */
export function FormWhy({ explanation, isTrick }: { explanation: QuestionData['explanation']; isTrick: boolean }) {
  const { steps, rule, notes, sentenceJp, sentenceEn, reading } = explanation
  const voice = useJapaneseVoice()
  return (
    <Why>
      <div className="flex flex-wrap items-center gap-3">
        <FormSteps steps={steps} />
        {voice && (
          <Button type="button" variant="outline" size="icon-lg" className="size-11" onClick={() => speak(reading, voice)} aria-label="Play pronunciation" title="Play pronunciation">
            <Volume2 />
          </Button>
        )}
      </div>
      {isTrick && <p className="text-17 leading-[1.7]">This was a trick question: the Word was already in the Form that the question asks for.</p>}
      {rule && <RuleText rule={rule} />}
      {notes && <p className="text-17 max-w-[64ch] leading-[1.7]">{notes}</p>}
      {sentenceJp && (
        <div>
          <p lang="ja" className="text-lg">
            {sentenceJp}
          </p>
          <p className="text-ink-soft">{sentenceEn}</p>
        </div>
      )}
    </Why>
  )
}
