import { EXAMPLES } from './exampleQuestions'

/** Before the first sentence: what the learner can type. A press on an example asks for it. */
export function Examples({ onAsk }: { onAsk: (english: string) => void }) {
  return (
    <section data-needs-scripts aria-labelledby="ways" className="mt-11 max-w-190">
      <h2 id="ways" className="text-xl leading-[1.4] font-extrabold">
        You can type a sentence or only a part
      </h2>
      <table aria-label="Examples" className="mt-3 w-full table-fixed text-left">
        <thead>
          <tr className="text-muted-foreground border-b text-sm">
            <th scope="col" className="pr-4 pb-2.5 font-semibold">
              You type
            </th>
            <th scope="col" className="pb-2.5 font-semibold">
              Grammar you get
            </th>
          </tr>
        </thead>
        <tbody>
          {EXAMPLES.map(({ english, pattern }) => (
            <tr key={english} className="border-b align-top">
              <th scope="row" className="py-1.5 pr-4 font-normal">
                <button type="button" className="min-h-11 text-left text-base font-bold leading-[1.5] underline underline-offset-4" onClick={() => onAsk(english)}>
                  {english}
                </button>
              </th>
              <td lang="ja" className="text-19 pt-3.5 pb-1.5 leading-[1.5] font-medium wrap-anywhere">
                {pattern}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
