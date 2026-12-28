# Machine translation in the browser for "How do I say…?"

"How do I say…?" must give a Japanese sentence for any English sentence that a learner types, and the site has no backend, no API keys and no LLM calls (ADR 0004). So the page runs Mozilla's open English-to-Japanese translation model inside the learner's browser, and the site explains the result with its own Words, Forms and Grammar Patterns. The explanation is not optional: the model writes natural Japanese that can have the wrong meaning, and a learner cannot see that.

In a trial of 30 sentences (25 December 2026), most results were good, but "pretty older women" became かなり年上の女性 ("much older women"), "I should have studied more" lost its past, and "The more I study, the more I forget" came out wrong. After loading, a sentence took less than 0.1 seconds in Chrome and in Edge.

A second trial the same day ran 70 sentences in Chrome, Edge, Firefox and Playwright's WebKit on a Windows computer ([findings](../research/translator-and-splitter-trial.md)). The model ran in all 4 and gave the same Japanese. It loaded in 1.0 to 1.5 seconds with the files on the same computer; a sentence took about 0.05 seconds, and the first one 0.4 to 0.7 seconds. 4 of the 70 results had a word that does not exist. Safari and phones are not tested yet: Playwright's WebKit is not Safari. The [trial of the finished page](../research/how-do-i-say-trial.md) (issue #226) got 32 of 40 new sentences right.

## Considered Options

- Our own rule-based translator: rejected. Every way to phrase an English sentence needs its own rule, so it fails on the sentences that nobody planned for, which are the reason for the page.
- The Translator API that is built into the browser: rejected. Chrome and Edge have it; Firefox and Safari do not.
- An LLM or a translation service through an API: rejected for cost, abuse risk and the need for a key, as in ADR 0002 and ADR 0004.
- No translation, only the Grammar Patterns that match the English, with a "nothing found" page: rejected. It stops exactly where the learner needs help.

## Consequences

- The first use downloads about 38 MB compressed with gzip, or 36 MB with zstd or brotli (model 32 MB, word lists 2 to 3 MB, engine 1 to 2 MB). Load it only on this page and only when the learner asks for a sentence, tell the learner the size, and keep it in the browser for the next visit.
- The engine uses 343 MB of memory after 30 to 40 sentences. Whether a phone allows that is not tested.
- The site serves the files itself, at one pinned version; the findings list the files, sizes and hashes. Each 100 GB of traffic covers about 2,600 first uses.
- The model and its engine (Bergamot) are under the Mozilla Public License 2.0. The README must credit them.
- The page always says that a Machine Translation can be wrong.
- A Machine Translation never becomes an Example Sentence, a practice question or an Accepted Answer. ADR 0006 still decides what content ships.
- Say It does not use the model. It checks against a real Example Sentence.
- Open: the splitter that finds the parts of a Machine Translation. With the site's Words and Forms, the one in the browser split 51 of 66 right (Firefox 50) and kuromoji 56, for 17.8 MB more on the first use. The owner decides. The page ships with the one in the browser, which got 39 of 40 new sentences right (Firefox 38) once the JMdict nouns were in (issue #222); `splitter.ts` is the one place to change it.
