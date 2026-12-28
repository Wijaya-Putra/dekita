import { ChangedPart } from '@/components/ui/changed-part'
import { RubyText } from '@/components/ui/ruby-text'
import { sayItParts } from '@/engine'

/** The Example Sentence of a Say It question with its furigana, and its Target Pattern marked. */
export const SayItSentence = ({ ja }: { ja: string }) =>
  sayItParts(ja).map(({ target, parts }, i) =>
    target ? (
      <ChangedPart key={i}>
        <RubyText text={parts} />
      </ChangedPart>
    ) : (
      <RubyText key={i} text={parts} />
    ),
  )
