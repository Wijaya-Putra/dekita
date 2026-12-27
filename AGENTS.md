<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

Verify a change with `npm run check` (type check, lint, tests). `npm run forms -- <Word>` prints every Form of a Word.

Git pushes do not deploy (`git.deploymentEnabled: false` in `vercel.json`, to save Vercel deployment quota). Do not turn auto-deploy back on. Deploy only when the user asks, with `vercel --prod` from a clean, up-to-date `main`: it uploads local files, not the GitHub commit.

## AI-written content

Write content with AI only when no source exists (ADR 0006), mainly JLPT reading passages. To ship an AI-written JLPT Drill question:

1. Add the question to its content file in `data/jlpt/<level>/` with `"source": "ai"` and no `aiCheck`. For 文脈規定, write a batch file and run `node scripts/word-in-context.mjs <batch.json>`: it adds the furigana and mixes the answer place (format at the top of the script; rules in `docs/research/jlpt-question-rules.md` 4.4). For 言い換え類義, do the same with `node scripts/paraphrase.mjs <batch.json>` (rules in 4.5). For a Reading short passage (内容理解（短文）), do the same with `node scripts/short-passage.mjs <batch.json>` (rules in 6.1, 6.2 and 6.8): a passage record holds the passage and its questions, and the AI check drops the whole passage when one of its questions fails. For a Reading mid passage (内容理解（中文）), run `node scripts/short-passage.mjs <batch.json> mid-passage` (rules in 6.3): the screen shows its questions one at a time beside the passage. Most dropped passages broke one of these rules: no potential verbs (書ける: JMdict does not have them; write 書くことができる), no names of people (田中, リン), and at N5–N3 no kanji number with a counter (三日, 一人, 五分 get furigana kanji by kanji, so さん+にち) and no 家 alone: write these in kana.
2. Run `npm run ai-check` (or `npm run ai-check -- <file>` for one file). It needs the `claude` command, signed in.
3. Read `scripts/ai-check-report.md`. The step drops a question that fails. Do not fix a dropped question by hand to make it pass: write a new one and run the step again.
4. Commit the content file with the stored `aiCheck` results and the report.

The step asks 3 separate AI solvers for the answer, without the answer key; all 3 must pick the keyed answer. The 3 solvers are 3 different models. A separate AI judge must find the Japanese natural, the level right and the explanation correct, and gives its reasons. kuromoji must know every word, and JMdict must have every word except particles, endings, symbols, numbers, suffixes and dependent words. The step stores the result and a hash of the question in `aiCheck`, so it checks only new or changed questions. `npm run check` fails for an AI-written question without a passed result for its current content. `scripts/ai-check-sample.json` is a sample batch with its stored results; it does not ship.

## AI-written Say It sentences

Every Grammar Pattern needs 10 Say It questions. First look for real sentences: read the `match` of the pattern in `content/grammar/` and widen it to all Forms and spellings (ふりをした, 振りをする, に決まってる), but never to other grammar. Then write only what is still missing:

1. `npm run say-it-written -- --need N2` prints each Grammar Pattern that needs sentences, with its search, the sentences that it has and those that failed.
2. Write a batch file: `{ "<slug>": [["<Japanese>", "<English>"], ...] }`, with about a third more than needed. A sentence has 8 to 40 characters, one sentence, no names of people, and words of the level of the pattern or below. The English must lead to the pattern by itself ("no wonder", "even if", "I hear"): the solvers see nothing else.
3. Run `npm run say-it-written -- <batch.json>`. It refuses a sentence that breaks a rule and says why, and adds the others to `scripts/say-it-written.json`. The build adds the readings, the marked Target Pattern, the style, the main words and the hint.
4. Run `npm run build-say-it`, then `npm run say-it-check`, and repeat both until the check has 0 left and the build takes no new sentence. Both keep every result: after a usage limit, run the same command again. It needs the `claude` command, signed in.
5. A sentence that fails is out for good. Do not change it until it passes: go back to step 1 and write a new one.
6. Commit after each batch: `data/say-it/`, `scripts/say-it-written.json`, `scripts/say-it-checks.json` and the two reports.

The check of real sentences is one AI judge. An AI-written sentence needs more: the judge also refuses what nobody would say in daily life and what is above the level, and 3 solvers, 3 different models, must name the Target Pattern from the English alone. `npm run check` fails for a question without a passed result for its current content. Why it is so: ADR 0006.
