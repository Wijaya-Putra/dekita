# Say It and "How do I say…?"

The agreed design of two features, as input for the spec and the tickets. Terms are in [GLOSSARY.md](../../GLOSSARY.md). Screens: [design canvas](https://claude.ai/artifact/HxVrXAa6uPG1PiH9jPtfeD), rows "New: Say It" and "New: How do I say…?". The canvas shows sample answers; it is not working code.

## Problem

A learner who can conjugate still cannot go from a sentence in their head to the right Japanese grammar. The Conjugation mode names the Form to use. In real life nobody does.

- **Say It** trains this: see English, type the Japanese, get the grammar corrected.
- **How do I say…?** helps at the moment of need: type your own English, get the Japanese and learn how it is built.

## Rules for both

- No AI API and no backend (ADR 0004).
- They cover all Forms, all 526 Grammar Patterns and all JLPT Levels. Do not limit the feature to a few patterns.
- Never tell a learner that something is wrong without a reason the site can explain.

## Say It

The fifth Practice mode.

### Setup

| Option | Choices | Default |
|---|---|---|
| Questions | a number | 10 |
| Words | Hidden, Shown | Hidden |
| JLPT Level | N5 to N1, each on or off | all on |

There is no list to pick single Grammar Patterns: 526 are too many to look through.

### Question

- Shows the English sentence and asks for **polite** or **casual** Japanese, to match the Example Sentence.
- The learner types the whole sentence, in romaji, kana or kanji.
- There is one kind of question. Forms and Grammar Patterns are not separate question types.

Help, from least to most:

1. **Show words**: the main words with reading and meaning. Can be shown or hidden on any question, because it counts as a hint.
   The meaning is the one that the word has in this sentence, proved by the English. A word without a proof is left out (`scripts/main-words.mjs`). In a random sample of 300 words, 4 had a clearly wrong meaning and 5 more were debatable; an AI agent judged them, not a native speaker.
2. **Hint**: 4 patterns to choose from. Their meanings show after the choice.
3. **Show answer**: shows the real sentence and the explanation in a neutral box, not a red one. The question counts as missed and comes back later in the session.

### Results

The site compares the reply with the known Example Sentence and its Target Pattern.

| Reply | Result |
|---|---|
| Has the Target Pattern in the right Form | **Correct** |
| Same, but other words differ | **Correct**, with a note on what is different from the real sentence |
| Matches another translation of the same English | **Correct** |
| Uses an Interchangeable Pattern | **Correct**, with a note |
| Has the Target Pattern with the wrong Form | **Wrong**: marks the wrong part, names the Form that was used and the Form that is needed |
| Uses real grammar that is not the Target Pattern | **Different grammar**: not a mistake; shows the real sentence |
| Cannot be recognised | **We can't check this one**: not a mistake; shows the real sentence |

"Different grammar" and "We can't check this one" move on to the next question. They count neither as correct nor as missed. A wrong answer comes back later in the session, as in the other modes. When its next reply is one of these two, the question does not come back in that session, but it stays missed: the score lists it under "To review", and Practise again asks it.

Every result shows the real sentence with its Tatoeba source, why the Form is right, step by step, and a link to the Grammar Pattern.

Example: for "Can I use this bike?" (この自転車を使ってもいいですか。), the reply この自転車を使うもいいですか is wrong: it has the dictionary form 使う, and 〜てもいい needs the te-form 使って.

A reply with another negation, tense or voice is Wrong only when nothing else in it differs from the real sentence. Another word can turn the meaning round: 年より若く見える says the same as 年に見えない. Such a reply is Different grammar.

Known limit: the site can miss a mistake outside the Target Pattern.

### Sentences

- Source: Tatoeba pairs that pass ADR 0006. About 101,000 pairs of 8 to 40 characters pass today; 11,736 of their English sentences have two or more Japanese versions.
- Filter them with scripts. Then check a few hundred random ones with AI, and use the result to decide whether all need the check.
- The browser must not download all sentences at once.
- Patterns are not covered equally:

| Level | Patterns | With 30 or more sentences | With fewer than 10 |
|---|---|---|---|
| N5 | 81 | 68 | 1 |
| N4 | 98 | 80 | 8 |
| N3 | 101 | 38 | 27 |
| N2 | 123 | 2 | 97 |
| N1 | 123 | 2 | 117 |

- For the rare patterns, write sentences with AI in advance and ship only those that pass the AI check of ADR 0006. This comes last.
- An AI-written sentence fills a place only where a pattern has fewer than 10 real ones. The result calls it "The example sentence", with "Written by AI" in place of the Tatoeba source.
- The list of Interchangeable Patterns is content and has its own AI check: `scripts/interchangeable-patterns.mjs` has the pairs, their limits and the rules, and `scripts/interchangeable-report.md` the results. A pair that depends on the sentence is left out, or has a limit that a script can check. A pair that fails is dropped.
- An expression that is not one of the 526 Grammar Patterns, such as 〜かも or 〜てもらえませんか, can be on the list only as another way to say a Grammar Pattern. It passes the same check, the note names it, and it is never a Target Pattern or a choice of a hint. 〜てもかまわない needs no such rule: it is a Grammar Pattern (〜ても構わない).

## How do I say…?

A page of its own under Resources (`/how-do-i-say`). The Say It setup links to it.

- **Start.** Four examples show what the learner can type, and a press on one asks for it. A test proves that each gives the Grammar Pattern that it promises.
- **Coming back.** The last sentence and its choices stay in the memory of the tab, so Practise and then Back shows them again. A reload or a new visit starts empty: nothing is stored.
- **Privacy.** The Japanese font of the site is split by character into 124 files, so the browser asks for other files for another sentence. That would hint at the sentence. So this page shows Japanese in a font of the device, and has one small file for the Latin letters. Do not put a font on this page that is split by character. [Measured](../research/how-do-i-say-trial.md): two different sentences make the same requests.

1. The learner types an English sentence, or a part of one.
2. The page shows the **Machine Translation** with furigana, and a line that says it can be wrong.
3. **Choose the meaning**: when an English word has several meanings, the learner picks one and the sentence changes.
4. **Style**: polite or casual.
5. **How it is built**: each part, its meaning, and why it has that Form or Particle. A part gets a reason only when the words around it prove it; otherwise it has its meaning alone. A part that the site does not know, or a Form that does not exist, gets a line that asks the learner to check it.
6. **Grammar Patterns** in the sentence, each with "See pattern" and "Practise". Practise opens the Say It setup with the line "Only 〜が好き" and a button to go back to all patterns. A pattern without a question has no Practise button. The link (`/practice?mode=say-it&pattern=<slug>`) sets the limit; the remembered setup never has it, but a running session keeps its own. Which patterns have questions, and how many, is in `/practice/say-it-patterns.json`, built from `data/say-it/`: one file for every sentence, so that its request does not hint at what the learner typed.
7. **Real sentences like yours**: Example Sentences with similar words or the same pattern.

There is no "nothing found" page: the page always gives a sentence to work from.

Example: "I like pretty older woman" gives 綺麗な年上の女性が好きです。 "pretty" can be 綺麗な (beautiful), 可愛い (cute) or かなり (quite, so "much older"). The page explains why 綺麗 takes な, 年上 takes の and 好き takes が. The model alone picked かなり, so this step matters.

### How the choices work

Code: `meanings.ts` (the list is in `adjectiveMeanings.ts`, `nounMeanings.ts` and `verbMeanings.ts`), `choices.ts`, `rebuild.ts`, `style.ts` and `change.ts` in `src/features/how-do-i-say/` (issue #223).

1. **From the English word to its part.** The list has 265 English words that learners often mean in two or more ways, each with Japanese Words and the English around it that lets the word have those meanings. An offer needs the English word exactly once and exactly one part of the Machine Translation that is one of its meanings. In "return this book", 帰る is not in the list, because the verb has an object.
2. **Where the meanings come from.** JMdict senses alone do not say which Words an English word can mean in a sentence, so the list and its short English labels are written by AI. A test proves that each Japanese word is in the site's Words or nouns. `npm run meanings-check -- --check` asks an AI about each meaning, with its label and sentences that the site's code built, and stores the result in `scripts/meaning-checks.json`. `npm run check` fails for a meaning without a passed result. Take out a meaning that fails. The report is `scripts/meanings-report.md`.
3. **Rebuilding.** The new part gets the same Form from the conjugation engine. な, い, の and the end of the sentence follow the kind of word, the Particle follows the verb, and いる or ある follows the noun.
4. **Proof.** The changed sentence is split again. It is offered only when it has no new unknown or broken part and nothing else in it changed. Otherwise the page offers nothing.
5. **Style.** The page changes the sentence end, and the clause before a "but", between polite and casual Forms. When it cannot prove the result, as with honorific speech, it leaves the sentence alone and says why.

A changed sentence is still a Machine Translation and keeps the line that it can be wrong.

Measured with the real translator. The expected offers were written down before each run, and an AI agent judged the results, not a native speaker:

| Sentences | Offers expected | Right | Missing | Offered without need | Unnatural | Style changes right |
|---|---|---|---|---|---|---|
| Set A, 50 new, first run | 26 | 22 (1 unplanned) | 5 | 2 | 0 | 48 of 50 |
| Set C, 50 new, first run after the fixes from A | 29 | 19 (1 unplanned) | 10 | 5 | 1 (寒く見える) | 49 of 50; the other was already broken by the translator |

The faults were then fixed where possible, so a second run of the same sentences does not measure new ones: the numbers above are the ones to trust.

The list then grew from about 55 to 265 words. For the next sets a separate AI wrote the sentences and the expected offers without seeing the list, both stored before the first run. So they are not the same measure as sets A and C. "Right" counts only the first run, before any fix:

| Sentences | Offers expected | Right | Offered, not expected |
|---|---|---|---|
| Set D, 50 everyday sentences | 1 | 1 | 7 |
| Set E, about 30 of 50 made ambiguous on purpose | 31 | 14 | 2 |
| Set F, the same, after about 20 words were added from E | 29 | 5 | 2 (one is "duck" as 鴨) |
| Set G, 50 sentences like those of set C | 4 | 1 | 7 (2 were wrong and are fixed) |

After the new words, set E gives 22 of 31, but it is not new any more. Everyday sentences seldom need a choice, and a sentence made to be ambiguous often still gets none. A missing choice means only that the word is not in the list, not with that English around it, or that the site could not prove the new sentence; add the word to the list and run the check.

The site should also use the English to catch lost grammar. If the learner types "should have" and the Japanese has no 〜べきだった or 〜ばよかった, the page says so and shows the pattern.

Decision and reasons: [ADR 0007](../adr/0007-machine-translation-in-the-browser.md).

## Where each part is

| Part | Where |
|---|---|
| Conjugation engine, all Forms | `src/engine/conjugate.ts`; every Form of a Word with its parts: `src/engine/wordForms.ts` (issue #214) |
| 526 Grammar Patterns, with the text search that finds each one in a sentence | `content/grammar/`, the field `match`; all 526 have one (issue #219) |
| Romaji input, furigana, marking the wrong part of an answer | `src/engine/romaji.ts` and `furigana.ts`; for whole sentences `sayIt.ts` (issue #213) and `sayItGrade.ts` (issue #214) |
| Practice setup, session, result bar and score | `src/features/practice/`, with Say It as the fifth mode (issue #220) |
| Verbs and adjectives with meanings | `data/words.json` and the JMdict files beside it |
| **Nouns and adverbs** with reading and meaning (自転車, 年上, 女性) | `data/nouns/`, read with `loadNouns` in `src/lib/nouns.ts` (issue #215) |
| Sentence data for Say It | `data/say-it/`, built by `scripts/build-say-it.mjs` (issue #213); the AI-written ones start in `scripts/say-it-written.json` (issue #227) |
| Comparing a reply with a sentence | `checkSayIt` in `src/engine/sayIt.ts` finds the right replies (issue #213); `gradeSayIt` in `sayItGrade.ts` names what is wrong with the others (issue #214) |
| Interchangeable Patterns | `data/say-it/interchangeable/` (issue #218) |
| English phrases for each Grammar Pattern ("have to", "should have") | `scripts/english-phrase-list.mjs`; only checked links ship, in `data/how-do-i-say/phrases.json` ([results](../research/english-phrases.md), issue #224) |
| Choosing the meaning and the style | `src/features/how-do-i-say/change.ts` (issue #223) |
| Translation model in the browser | `src/features/how-do-i-say/translator.ts`; [tried on the finished page](../research/how-do-i-say-trial.md) in Chrome, Edge and Firefox (issue #226) |
| Splitting Japanese into explained parts | `src/features/how-do-i-say/parts.ts` and `explain.ts` (issue #222) |

## Tests

- **Say It**: through the Practice page, as the Typed quiz tests do: open a saved session, type a reply, read the result.
- **How do I say…?**: through its page, with a stand-in for the translation model.
- The data scripts and shipped data keep their own tests, as the sentence and JLPT scripts do.

## Still open

**Splitting Japanese into parts.** The tool that the build scripts use (kuromoji) would add about 17 MB to the 38 MB download. Try the splitter that browsers have built in, with the site's own Words and Forms, first. The owner decides on the extra download only if that is not good enough. Both were tried on 66 Machine Translations: see the [findings and the owner's choice](../research/translator-and-splitter-trial.md). The page now ships with the browser's splitter, corrected by Words, Forms and the JMdict nouns (issue #222): 38 or 39 of 40 new sentences were right, so the 17 MB look unnecessary.

## Out of scope

- Correcting a free Japanese sentence that has no known English. That needs an AI service.
- Japanese to English.
- Accounts or saved sentences.
