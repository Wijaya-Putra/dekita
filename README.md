# Dekita

Dekita (できた, "I did it!") is a free website to practise Japanese verb and adjective conjugation until it feels natural. Type real answers, see why an answer is wrong, and meet each mistake again until you get it right.

**Try it: [dekita-verb-conjugation.vercel.app](https://dekita-verb-conjugation.vercel.app)**

- **Five ways to practise**: Conjugation, Meaning Quiz, Particles, JLPT Drill and Say It
- **Thousands of Words**, from JLPT N5 to N1, with filters for level and Verb Group
- **A reason after each answer**: the rule, with a link to its page
- **How do I say…?**: your own English sentence in Japanese, with the reason for each part. The translator runs in your browser, so your sentence stays on your device
- **A reference**: a Dictionary, and pages for every Form, Particle and Grammar Pattern

# About

Forked from [LanDon's Extended version](https://github.com/LandonJPGinn/jp-verb-quiz), itself a fork of the original [Don's Japanese Conjugation Drill](https://github.com/wkdonc/wkdonc.github.io). LanDon's Extended version brings a bit more features to help you level up your practice sessions.
Verb conjugation can be a complicated thing. Drill yourself on conjugation forms to help you recall patterns for different verb types.

This is a Next.js + React + TypeScript app on Vercel: static pages, plus ISR for the Dictionary pages of rare Words (see `docs/adr/0004-isr-on-vercel.md`). It has no backend. The original static HTML/jQuery site has been retired.

## Running it

```
npm install
npm run dev
```

Then open the printed local URL. The quiz is at `/practice`.

Other useful commands:

- `npm run check` — type check, lint and tests: run it before each commit
- `npm test` — run the unit test suite (Vitest)
- `npm run lint` — lint with oxlint
- `npm run build` — production build; `npx next start` then serves it
- `npm run forms -- <Word>` — print every Form of a Word
- `npm run translator-files` — fetch the translator of "How do I say…?" (38 MB) for `npm run dev`; the production build does this by itself

# How to use

- Choose one of the five modes: Conjugation, Meaning Quiz, Particles, JLPT Drill or Say It
- Choose the Answer Style (Typed or 4 choices), the number of questions, and what to practise: Forms, Particles, or a JLPT level and section. Say It is always Typed, and you choose its JLPT Levels. Word filters hold the Verb Groups and JLPT Levels
- Press Start. In the Conjugation mode, each question asks you to change a Word into another Form
- In Say It, you see an English sentence and type the whole Japanese sentence. The site corrects the grammar, says why, and shows the real sentence. Show the main words, take a hint of 4 patterns, or open the answer when you are stuck
- Type your answer (romaji becomes kana as you type), or pick one of the 4 choices with the keys 1–4
- Turn on Fill-in-the-Blank, under Display, to give the Word in the Form that a real Example Sentence uses
- The quiz tells you if you're right or wrong and explains why, and a missed question comes back later until you get it right
- End a session early any time. The score shows what to review and what you completed, and you can practise the missed questions again
- Look things up without a quiz: `/resources` leads to the Forms, the Guides, the Particles and the Grammar Patterns, and `/dictionary` finds any Word
- To say something of your own, open "How do I say…?" (`/how-do-i-say`, in Resources). Type an English sentence, or only a part such as "have you ever". The first sentence needs a download of 38 MB, which the browser keeps. You get a Machine Translation, which can be wrong, with its meaning part by part, its Grammar Patterns and real sentences like it. Practise on a pattern opens Say It with only that pattern

# Why extend?

I had been using Don's conjugation practice for a while on my own and found it incredibly useful. However, I also really wished that there was more to the site.

- More verbs
- More conjugation options
- More helper verbs
- More adjectives

I noticed that the website was a github site, meaning there could be an active repository of code. However it had been over two years since anyone participated on maintaining the code.
So I forked it and figured I could continue that work and learn the code base a bit.

# Since then

- More verbs (thousands, spanning JLPT N5–N1)
- JLPT-level filtering, and Common Words (from JMdict) in the default Quiz Pool
- A mobile-friendly /practice with spoken pronunciation (Web Speech API)
- Example sentences, and "Why" after each answer: the rule, with a link to its page
- A Meaning Quiz, Particle Questions and JLPT Drills
- Say It: English sentences to say in Japanese, with the grammar of each reply corrected
- How do I say…?: a translator in the browser, with an explanation of each part of the Japanese
- A Dictionary, and reference pages for every Form, Particle and Grammar Pattern
- A full rewrite to React + TypeScript, with a unit-tested conjugation engine

## Project layout

Terms: see `GLOSSARY.md`. Decisions: see `docs/adr/`.

- `app/` — Next.js routes only. A page file holds no logic: it renders a component from `src/features/`.
- `src/engine/` — pure, unit-tested conjugation/quiz logic. It imports nothing from React or Next.js.
- `src/features/<feature>/` — the components and hooks of one feature (`landing`, `practice`, `guide` for the Forms and the Guides, `particles`, `grammar`, `dictionary`, `how-do-i-say`).
- `src/components/ui/` — shadcn/ui components and the shared parts of the design, with the theme in `app/globals.css`. `src/components/layout/` — the parts that every page shares. `src/components/seo/` — structured data for search engines; `src/lib/site.ts` holds the address, the name and the metadata of the site.
- `content/` — the Guides (`guide/`), the Form page prose (`guide/forms/`), Grammar Patterns (`grammar/`), the highlights of Example Sentences that are set by hand (`grammar-highlights.yaml`) and Particles (`particles/`).
- `data/` — the Word data (`words.json`), the conjugation rules (`rules.json`) and the Example Sentences (`sentences.json`), and every JMdict meaning of each Word (`jmdict-meanings.json`, for the Dictionary only). Also the sentences of the Particles (`particle-sentences.json`, `particle-questions.json`) and the JLPT Drill questions (`jlpt/<level>/`). Import it as `@/data/...`.
- `scripts/translator-files.mjs` — fetches the translator of "How do I say…?" from Mozilla into `public/translator/<version>/` (not in git), checks each SHA-256, and skips a file that is already right. `npm run build` runs it first and stops on a wrong file. The files are pinned in `src/features/how-do-i-say/translatorFiles.json`; a new file needs a new `version` there
- `src/features/how-do-i-say/` — the page never sends what the learner types. Its data files are the same for every sentence, and it uses the fonts of the device (`font-device`), because the site's Japanese font comes in about 120 parts by character and each request would hint at the sentence. Only the Latin letters are the site's own, in `fonts/noto-sans-jp-latin.woff2`
- `scripts/check-words.mjs` — `npm run check-words` checks every Word against JMdict and writes `scripts/word-check-report.md`; `scripts/suru-meanings.json` holds the "to do X" meanings of the suru verbs
- `scripts/build-words.mjs` — `npm run build-words` builds the JMdict Words (`data/jmdict-common.json`, `data/jmdict-uncommon.json`) and the meanings (`data/jmdict-meanings.json`) from the pinned JMdict, sets `common`, `sasou` (さ before そう: 申し訳なさそう) and `phrase` (no お〜になる: 風邪をひく) on the curated Words in `data/words.json`, keeps the old keys of Words that got a new key (`data/moved-words.json`, for old Dictionary links) and writes `scripts/word-build-report.md`. Never edit the JMdict files by hand; `data/words.json` holds the hand-curated Words and wins over JMdict
- `scripts/jlpt-words.mjs` — `node scripts/jlpt-words.mjs` sorts the entries of the JLPT word lists that can be な-adjectives or する verbs: which of them are, by JMdict, IPADIC and Tatoeba. It writes `scripts/jlpt-word-report.md`, with the entries that are left out and the ones that `data/words.json` still lacks
- `scripts/import-grammar.mjs` — `npm run import-grammar -- <slug...>` or `-- --level N5` creates Grammar Pattern files in `content/grammar/` from the OpenJLPT master list in `data/grammar/`; it never overwrites a file. `scripts/build-grammar-sentences.mjs` — `npm run build-grammar-sentences` adds up to 3 Tatoeba sentences to each Grammar Pattern with a `match` (skipping the IDs in its `exclude` list) and writes `data/grammar-sentences.json`. It does the same for each use of a Particle, and picks the sentences of the Particle Questions (`data/particle-sentences.json`, `data/particle-questions.json`)
- `scripts/build-say-it.mjs` — `npm run build-say-it` builds the Say It questions from Tatoeba, one file for each JLPT Level in `data/say-it/`, and writes `scripts/say-it-report.md`. `npm run build-say-it -- --pattern <slug...>` prints the questions of some Grammar Patterns and writes nothing.
- `scripts/say-it-check.mjs` — `npm run say-it-check` asks AI about each Say It question without a result, 60 in one call (it needs the `claude` command, signed in), and stores the results in `scripts/say-it-checks.json`. `npm run build-say-it` leaves out the questions that failed. `npm run say-it-check -- --drop <pattern> <sentence ID> <fault> "<reason>"` refuses one that you read yourself. It writes `scripts/say-it-check-report.md`.
- `scripts/say-it-written.mjs` — adds a batch of AI-written sentences for the Grammar Patterns with fewer than 10 real ones to `scripts/say-it-written.json`; the steps are in `AGENTS.md`. `scripts/say-it-solvers.mjs` is the part of their AI check that goes from the English to the pattern, and `scripts/number-reading.mjs` reads a number with its counter
- `scripts/interchangeable.mjs` — writes the Interchangeable Patterns of each Say It question to `data/say-it/interchangeable/`: the same sentence with another pattern that says the same (`npm run build-say-it` runs it last). The pairs and the rules of the list are in `scripts/interchangeable-patterns.mjs`. `npm run interchangeable -- --check` asks AI about each pair without a result (it needs the `claude` command, signed in); only a pair that passed ships, and `scripts/interchangeable-report.md` has all results. `-- --list` prints the pairs with their sentences
- `scripts/main-words.mjs` — finds the main words of each Say It sentence, with the meaning that each has in it, from JMdict and the English of the sentence. `npm run build-say-it` stores them with the question. A word whose meaning cannot be proved is left out
- `scripts/build-nouns.mjs` — `npm run build-nouns` writes the nouns, adverbs and pronouns of JMdict to `data/nouns/`, in 256 parts by first character. They are not Words, so the Dictionary does not have them. `loadNouns` in `src/lib/nouns.ts` loads only the parts that a text needs
- `scripts/say-it-hints.mjs` — `npm run say-it-hints` chooses the 4 Grammar Patterns of the hint of each Say It question and writes them to `data/say-it/hints/`; `npm run build-say-it` runs it too. Run it after any change to the questions or the patterns. `scripts/pattern-senses.mjs` says what each pattern means, so that no wrong pattern of a hint is correct as well. `npm run say-it-hints -- --sample 60` prints random hints to read
- `scripts/build-jlpt.mjs` and others — `npm run build-jlpt` builds the JLPT Drill questions that come from Words and real sentences. The AI-written ones have their own steps: see `AGENTS.md`

# Credits

The Example Sentences of the Words (`data/sentences.json`), the Particle Questions, the Say It questions that are not AI-written, and the added sentences of the Grammar Patterns and the Particles come from [Tatoeba](https://tatoeba.org/), under the Creative Commons Attribution 2.0 France licence ([CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/)). Each sentence keeps its Tatoeba ID (`id`), so it links back to `https://tatoeba.org/sentences/show/<id>`. JLPT Drill questions that are not AI-written use Tatoeba sentences too. `npm run build-sentences` (`scripts/build-sentences.mjs`) rebuilds `data/sentences.json` and writes `scripts/sentence-report.md`.

Verb Groups, readings and English meanings are checked against and taken from [JMdict](https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project), via [jmdict-simplified](https://github.com/scriptin/jmdict-simplified). JMdict is the property of the [Electronic Dictionary Research and Development Group (EDRDG)](https://www.edrdg.org/) and is used in conformance with the Group's [licence](https://www.edrdg.org/edrdg/licence.html), the Creative Commons Attribution-ShareAlike 4.0 licence (CC BY-SA 4.0). The nouns and adverbs (`data/nouns/`) and the main words of the Say It questions (`data/say-it/`) come from JMdict too, under the same licence. The suru-verb meanings in `scripts/suru-meanings.json` are adapted from JMdict glosses and are shared under the same licence. The kanji readings, meanings and parts behind the kanji writing questions of the JLPT Drill come from KANJIDIC2 and KRADFILE, also the property of the Group and under its licence.

The JLPT Levels of the Words are estimates (no official list exists since 2010). They come from [Jonathan Waller's JLPT lists](https://www.tanos.co.uk/jlpt/), under a Creative Commons Attribution licence (CC BY), through [OpenJLPT](https://github.com/evanclan/OpenJLPT) (CC BY-SA 4.0).

The Grammar Patterns are based on the grammar dataset of [OpenJLPT](https://github.com/evanclan/OpenJLPT) (`data/grammar/`), under the Creative Commons Attribution-ShareAlike 4.0 licence ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). The site's changes to them are shared under the same licence.

The translator of "How do I say…?" is Mozilla's open English-to-Japanese translation model with its engine, [Bergamot](https://github.com/mozilla/translations), under the [Mozilla Public License 2.0](https://www.mozilla.org/MPL/2.0/). The site serves both unchanged, at one pinned version (`src/features/how-do-i-say/translatorFiles.json`), and they run in the learner's browser. The source of the engine is in that repository; the files come from [Firefox](https://github.com/mozilla-firefox/firefox/tree/48d55cf7ec80093903e2ef7f58b61a84a22ef716/toolkit/components/translations/bergamot-translator).

The font is [Noto Sans JP](https://fonts.google.com/noto/specimen/Noto+Sans+JP), under the [SIL Open Font License 1.1](https://openfontlicense.org/). The file of its Latin letters in `src/features/how-do-i-say/fonts/` has the licence beside it.
