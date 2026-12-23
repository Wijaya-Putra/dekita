# Dekita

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

- `npm test` — run the unit test suite (Vitest)
- `npm run build` — static production build to `out/`
- `npm run lint` — lint with oxlint

# How to use

- Set your initial filters (forms, verb/adjective groups, JLPT level) and hit Go
- The quiz will prompt you with a request to conjugate a word into a specific form
- Type out the conjugation you believe it is (romaji auto-converts to hiragana as you type)
- Turn on Fill-in-the-Blank to type the word in the form that a real example sentence uses
- The quiz tells you if you're right or wrong, and a missed question comes back later until you get it right
- End a session early any time and see a summary of what you completed vs. what you attempted but didn't finish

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
- Example sentences and an "Explain" panel
- A full rewrite to React + TypeScript, with a unit-tested conjugation engine

## Project layout

Terms: see `GLOSSARY.md`. Decisions: see `docs/adr/`.

- `app/` — Next.js routes only. A page file holds no logic: it renders a component from `src/features/`.
- `src/engine/` — pure, unit-tested conjugation/quiz logic. It imports nothing from React or Next.js.
- `src/features/<feature>/` — the components and hooks of one feature (`practice`, `dictionary`, `grammar`).
- `src/components/ui/` — shadcn/ui components and the shared parts of the design, with the theme in `app/globals.css`. `src/components/layout/` — the parts that every page shares. `src/components/seo/` — structured data for search engines; `src/lib/site.ts` holds the address, the name and the metadata of the site.
- `content/` — the Guides (`guide/`), the Form page prose (`guide/forms/`), Grammar Patterns (`grammar/`), the highlights of Example Sentences that are set by hand (`grammar-highlights.yaml`) and Particles (`particles/`).
- `data/` — the Word data (`words.json`), the conjugation rules (`rules.json`) and the Example Sentences (`sentences.json`), and every JMdict meaning of each Word (`jmdict-meanings.json`, for the Dictionary only). Import it as `@/data/...`.
- `scripts/check-words.mjs` — `npm run check-words` checks every Word against JMdict and writes `scripts/word-check-report.md`; `scripts/suru-meanings.json` holds the "to do X" meanings of the suru verbs
- `scripts/build-words.mjs` — `npm run build-words` builds the JMdict Words (`data/jmdict-common.json`, `data/jmdict-uncommon.json`) and the meanings (`data/jmdict-meanings.json`) from the pinned JMdict, sets `common`, `sasou` (さ before そう: 申し訳なさそう) and `phrase` (no お〜になる: 風邪をひく) on the curated Words in `data/words.json`, keeps the old keys of Words that got a new key (`data/moved-words.json`, for old Dictionary links) and writes `scripts/word-build-report.md`. Never edit the JMdict files by hand; `data/words.json` holds the hand-curated Words and wins over JMdict
- `scripts/jlpt-words.mjs` — `node scripts/jlpt-words.mjs` sorts the entries of the JLPT word lists that can be な-adjectives or する verbs: which of them are, by JMdict, IPADIC and Tatoeba. It writes `scripts/jlpt-word-report.md`, with the entries that are left out and the ones that `data/words.json` still lacks
- `scripts/import-grammar.mjs` — `npm run import-grammar -- <slug...>` or `-- --level N5` creates Grammar Pattern files in `content/grammar/` from the OpenJLPT master list in `data/grammar/`; it never overwrites a file. `scripts/build-grammar-sentences.mjs` — `npm run build-grammar-sentences` adds up to 3 Tatoeba sentences to each Grammar Pattern with a `match` (skipping the IDs in its `exclude` list) and writes `data/grammar-sentences.json`

# Credits

The Example Sentences of the Fill-in-the-Blank mode (`data/sentences.json`) come from [Tatoeba](https://tatoeba.org/), under the Creative Commons Attribution 2.0 France licence ([CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/)). Each sentence keeps its Tatoeba ID (`id`), so it links back to `https://tatoeba.org/sentences/show/<id>`. `npm run build-sentences` (`scripts/build-sentences.mjs`) rebuilds them and writes `scripts/sentence-report.md`.

Verb Groups, readings and English meanings are checked against and taken from [JMdict](https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project), via [jmdict-simplified](https://github.com/scriptin/jmdict-simplified). JMdict is the property of the [Electronic Dictionary Research and Development Group (EDRDG)](https://www.edrdg.org/) and is used in conformance with the Group's [licence](https://www.edrdg.org/edrdg/licence.html), the Creative Commons Attribution-ShareAlike 4.0 licence (CC BY-SA 4.0). The suru-verb meanings in `scripts/suru-meanings.json` are adapted from JMdict glosses and are shared under the same licence.

The JLPT Levels of the Words are estimates (no official list exists since 2010). They come from [Jonathan Waller's JLPT lists](https://www.tanos.co.uk/jlpt/), under a Creative Commons Attribution licence (CC BY), through [OpenJLPT](https://github.com/evanclan/OpenJLPT) (CC BY-SA 4.0).

The Grammar Patterns are based on the grammar dataset of [OpenJLPT](https://github.com/evanclan/OpenJLPT) (`data/grammar/`), under the Creative Commons Attribution-ShareAlike 4.0 licence ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). The site's changes to them are shared under the same licence.
