# Trial: the translator in other browsers, and splitting Japanese into parts

Trial for "How do I say…?" ([ADR 0007](../adr/0007-machine-translation-in-the-browser.md), issue #212), 25 December 2026. The test page and the test code are not in the repo.

## Short answer

- **The model runs in Chrome, Edge, Firefox and Playwright's WebKit on a Windows computer.** Loading takes 1.0 to 1.5 seconds from the same computer, without a real download. A sentence takes about 0.05 seconds; the first one takes 0.4 to 0.7 seconds.
- **Not tested: Safari and any phone.** Playwright's WebKit is not Safari: it is a test build of the same engine, here on Windows. The owner must try both (steps below). The engine takes 343 MB of memory, which is a risk on a phone.
- **Splitting: kuromoji (about 17 MB more) is better, but the browser's own splitter comes close when Words and Forms may correct it.** On 66 Machine Translations: 56 right with kuromoji, and 51 (Chrome, Edge, WebKit) or 50 (Firefox) with the browser's splitter.
- **The owner decides on the 17 MB.** The choice is below.
- **What ships (issue #222) uses the browser's splitter only as a hint, and splits 39 (Chrome) and 38 (Firefox) of 40 unseen sentences right.** 9 of their 190 explained parts were wrong. See [the second measurement](#second-measurement-the-splitter-that-ships-issue-222).

## The translator

Machine: Windows 11, 16 cores. Each browser ran without a window, with a new empty profile, 3 times (40, 40 and 30 sentences). The model ran in a worker, one sentence at a time. The files came from the same computer, so add the learner's download time.

| Browser | Runs | Load | First sentence | Middle sentence time | Slowest after the first |
|---|---|---|---|---|---|
| Chrome 159.0.8154.113 | yes | 1.0–1.1 s | 552–642 ms | 43–65 ms | 99 ms |
| Edge 159.0.4402.78 | yes | 1.1 s | 552–721 ms | 51–63 ms | 116 ms |
| Firefox 162.0.1 (Playwright build) | yes | 1.2–1.5 s | 444–506 ms | 34–52 ms | 107 ms |
| WebKit 27.2 (Playwright build, **not Safari**) | yes | 1.1–1.4 s | 358–479 ms | 47–76 ms | 116 ms |
| Safari on a Mac or iPhone | **not tested, needs the owner** | | | | |
| Chrome on an Android phone | **not tested, needs the owner** | | | | |

- All 4 browsers gave the same Japanese for all 70 sentences.
- The engine's memory grew to 343 MB in all 4.
- The times are higher than "less than 0.1 seconds" only for the first sentence and for a few slow ones. The page can translate a short sentence in advance to hide the slow first one (an idea, not tried).

**Quality.** 4 of the 70 results have a word that does not exist: もごとにおいましたか ("Have you ever been to Japan?"), 飲めなし, 変えよい and 寒かる. Others are Japanese but have another meaning: "Please don't take photos here" became ここで写真を撮らないよ, "I feel like taking a walk" became 散歩した気分です. The three test sentences of the spec all came out wrong: かなり年上の女性, もっと勉強すべきだ (no past) and 勉強をやっても、忘れてしまうほど. We did not compare with the translator inside Firefox, and nobody who speaks Japanese natively reviewed the 70 results.

### Files to pin

All from Mozilla. The files are attachments of Firefox Remote Settings, `https://firefox-settings-attachments.cdn.mozilla.net/` + location. The SHA-256 of every file matched the one that Mozilla publishes, packed and unpacked; the JavaScript has no published hash.

| File | Record version | Location | Packed (zstd) bytes | Unpacked bytes |
|---|---|---|---|---|
| `model.enja.intgemm.alphas.bin` | 3.0, base-memory | `main-workspace/translations-models-v2/a01a5318-41c7-4266-8fe1-66c105d6d711.zst` | 32,431,590 | 43,849,787 |
| `lex.50.50.enja.s2t.bin` | 3.0 | `main-workspace/translations-models-v2/83e22dc9-40c4-4ac1-8c25-5d3877b5f628.zst` | 1,751,977 | 4,128,360 |
| `srcvocab.enja.spm` | 3.0 | `main-workspace/translations-models-v2/d10e4482-b9ba-4565-ab44-5ba3cebcf94b.zst` | 345,747 | 796,275 |
| `trgvocab.enja.spm` | 3.0 | `main-workspace/translations-models-v2/e54d177c-1131-4fbf-90ea-6741a98d6675.zst` | 361,180 | 827,144 |
| `bergamot-translator.wasm` | 4.0 (release v0.6.0, revision `1de4a085d3a7afb625c51a60aabb5ad298e4059f`) | `main-workspace/translations-wasm-v2/a76f9efe-b185-4a7f-9c3b-5f5d216d12e6.zst` | 1,211,955 | 4,960,506 |

SHA-256:

| File | Packed (zstd) | Unpacked |
|---|---|---|
| model | `f92259b9904812350b71f440c3328f3e2e856f31c1a3ab6002756380dd908e00` | `59ae659f9bb63e4f81f474fe3c03d3f4499434b5f9e779fab7c12a45f31fd562` |
| lex | `8954d5b63432366992b22ad2aaa11895e2643014835049fe677655540a705915` | `edfb7eb47b98a2689b804ab3614c31b24f1257aa54b1154da3d85e1ae8152d9f` |
| srcvocab | `dd1e93d625d9a8d8a42f75255343f302ea37527933eda1a490652b66a7408a64` | `970c98d174fc01e0339fbabbf45af36a4be3f26f819ec1a5ea1189f71e091889` |
| trgvocab | `5384abf34f0e1298f795bd14909a577272059041e60f91a5eb10500e35d0ee98` | `3b3d9f8f3a034d98d0a476f1794fa79c01e4e98a967ceb6777a66ba2d03ec1e1` |
| wasm | `327fcfc7b7e9d95f6fa0844ebf899cfc05469872ef02d3aef5783182839a6255` | `f38ef807636a7c994afedaab7ff8ffe0d590d21897f05139f747b80fd7bbe926` |

The JavaScript that starts the engine: `https://raw.githubusercontent.com/mozilla-firefox/firefox/48d55cf7ec80093903e2ef7f58b61a84a22ef716/toolkit/components/translations/bergamot-translator/bergamot-translator.js`, 100,187 bytes, SHA-256 `faff1ef6285b0d26f01787776fd49299dfb756ecb9688aa990c250e66797b47d`, version `v0.6.0+eea6e5a8`. Its revision is not the one that the wasm record names, but the two worked together in all 4 browsers. The model settings and the memory alignment came from `translations-engine.worker.js` at the same Firefox commit.

Total for the 5 files: 54.6 MB unpacked, 36.1 MB with zstd, 36.2 MB with brotli (level 9), 37.5 MB with gzip. The test page used gzip and unpacked it in the browser with `DecompressionStream`.

### Steps for the owner: Safari and a phone

The trial folder has `page` (the test page with the model) and `tools/serve.mjs`. It is in a temporary folder, so copy it to a safe place first. Write down the phone, its system version and the browser version.

**Android phone, by cable.** The page stays on your computer.

1. On the computer, in the trial folder: `node tools/serve.mjs page`. It prints `http://127.0.0.1:8212/`.
2. On the phone, turn on USB debugging (Developer options) and connect the cable.
3. In Chrome on the computer, open `chrome://inspect/#devices`, choose **Port forwarding**, add port `8212` to `127.0.0.1:8212`, and turn on port forwarding.
4. In Chrome on the phone, open `http://localhost:8212/`.

**iPhone or Mac, by Wi-Fi.** Every device in the same Wi-Fi can open the page while the server runs, so use your home Wi-Fi.

1. On the computer, run `ipconfig` and note the IPv4 address, for example `192.168.1.20`.
2. In the trial folder: `node tools/serve.mjs page 8212 192.168.1.20`, with your address. If Windows asks, allow private networks only.
3. In Safari, open `http://192.168.1.20:8212/`.
4. Stop the server with Ctrl+C when you finish.

**On the page.** Press **Load and run the 40 sentences** and wait for "Done". Then press **Split the 40 results** and **Copy**, and send the text back. If the page reloads by itself or shows an error, write that down: the phone probably has too little memory. Do it a second time after you close other apps.

## Splitting Japanese into parts

### Method

- 70 English sentences in two sets. The Japanese is the Machine Translation from the model above. The 4 with a word that does not exist are left out, because no split of them is right. 66 remain.
- The expected cuts of each set were written before any splitter ran on it. A sentence counts as right only when every needed cut is there and no wrong one. The same person (an AI agent) wrote the expected cuts and the test code; no native speaker checked them.
- The parts are what the page must explain: a Word in a Form is one part (盗まれました, 食べたいです), and each Particle is one part. Where two answers are fair (今すぐ or 今 + すぐ), both count.
- "Words and Forms" is all Forms of the 7,905 Words in `words.json` and `jmdict-common.json`: 594,256 spellings. kuromoji and the browser's splitter (`Intl.Segmenter`) got exactly the same help.

Two ways to use Words and Forms:

1. **Join**: neighbouring parts that together spell a Form become one part. Planned before the trial.
2. **Correct**: Forms and a short list of Particles and function words may also move the splitter's cuts, and kana spellings of 3 or more letters count (もらった for 貰った). Written after set 1 was scored, so **only set 2 is a fair test of it**.

### Results

Sentences split right:

| Splitter | Set 1 (37) | Set 2 (29) | All (66) |
|---|---|---|---|
| Browser alone: Chrome, Edge, WebKit | 3 | 3 | 6 |
| Browser alone: Firefox | 2 | 2 | 4 |
| kuromoji alone | 5 | 5 | 10 |
| Browser + join: Chrome, Edge, WebKit | 21 | 19 | 40 (61%) |
| Browser + join: Firefox | 16 | 16 | 32 (48%) |
| **kuromoji + join** | 26 | 26 | **52 (79%)** |
| Browser + correct: Chrome, Edge, WebKit | 28 | 23 | 51 (77%) |
| Browser + correct: Firefox | 27 | 23 | 50 (76%) |
| **kuromoji + correct** | 31 | 25 | **56 (85%)** |

The splitters alone score low because they cut a Form into pieces (盗/まれ/ま/した), not because their cuts are wrong. A wrong cut is worse than an extra one: 私/はか/なり for 私/は/かなり. kuromoji alone made none of these in 66 sentences: every needed cut was there. The browser's splitter alone missed 9 needed cuts in Chrome and 23 in Firefox.

The three test sentences of the spec: browser + join 0 of 3; browser + correct 1 of 3; kuromoji + join 2 of 3; kuromoji + correct 3 of 3.

**The browsers are not the same.** Chrome, Edge and Playwright's WebKit split all 40 sentences of set 1 alike. Firefox split 26 of the 40 differently. Safari on a real Apple device can use another dictionary, so its result is unknown.

### What still goes wrong

- **Nouns and adverbs that the site does not have yet**: 年上, 看護師, 誕生日, 終わり, まるで. The spec already plans to add them from JMdict. This should help, but we did not measure it.
- **Forms that the Form table does not have**, with every splitter: the te-form of the causative (掃除させて), the past of the potential (眠れなかった) and the conditional of the potential (飛べたら).
- 雨が降る is one Word in the site's data, so 雨が降れば stays one part. The expected cuts say 雨/が/降れば. This costs every way with Words and Forms one sentence.
- In sentence 23 of set 2 the expected cuts have 親切/で, against our own rule, which makes 親切で one part. We did not change it after the run. With the rule, both kuromoji + correct and Chrome's browser + correct gain one sentence; the order stays the same.

## Recommendation

1. **Build the page on the model.** It runs in the 4 desktop browsers that we could test. Try Safari and a phone before the work that depends on it.
2. **Start with the browser's own splitter and let Words and Forms correct it.** Do not depend on its cuts alone, and test Firefox separately, because it splits differently.
3. **Measure again when the nouns and adverbs from JMdict are in**, on these 66 sentences and on new ones.

### The owner's choice

| | Browser's splitter | kuromoji |
|---|---|---|
| Right, of 66 | 51 (Firefox 50) | 56 |
| Right on the unseen set 2, of 29 | 23 | 25 with correct, 26 with join |
| Extra download | none | 17.8 MB for the dictionary, 0.07 MB for the code |
| First use in total | about 36 to 38 MB | about 54 to 55 MB |
| Same result in every browser | no | expected, because the page brings the dictionary; not run in a browser |

Is about 7 to 10 more right sentences in every 100 worth 17.8 MB more on the first use? The numbers are small: 2 or 3 sentences on set 2. Either way, between 1 in 10 and 1 in 5 sentences has a wrong part, so the page must handle a part that it cannot explain.

## Second measurement: the splitter that ships (issue #222)

26 December 2026. "How do I say…?" now takes the cuts of the browser only as a hint. `src/features/how-do-i-say/parts.ts` looks for the cheapest way to cover the sentence with Words in all their Forms, the JMdict nouns and adverbs (issue #215), small words and numbers. So the Forms that the first trial missed (掃除させて, 眠れなかった, 飛べたら) are covered now, and Practice does not change.

### Sentences split right

| Sentences | Seen before? | Browser alone: Chrome | Firefox | What ships: Chrome | Firefox |
|---|---|---|---|---|---|
| Sets 1 and 2 (66) | yes, we tuned on them | 6 | 4 | 66 | 66 |
| Set 3 (38), first run | no | 2 | 2 | 35 | 35 |
| Set 4 (40), first run | no | 4 | 3 | **39 (98%)** | **38 (95%)** |
| Set 4, after the fixes below | yes | 4 | 3 | 38 | 38 |

- Sets 3 and 4 are 40 new English sentences each, translated in Chrome 159. The expected cuts were written before any splitter ran on the sentences. In set 3 we left out 2 sentences with a word that does not exist.
- **Set 4 is the fair test**: no code changed because of it before its first run. Set 3 showed what to fix, so it counts only for its first run. An AI agent wrote the expected cuts and judged the explanations; no native speaker checked them.
- The method and the sentences are not those of the kuromoji runs, so do not read this as "better than kuromoji". But it is a reason to stay without the 17.8 MB.

### Wrong explanations

We read every explained part of sets 3 and 4 on the first run.

| | Parts | With a reason | Wrong or unsupported reason | Right reason, wrong meaning |
|---|---|---|---|---|
| Set 3, first run | 190 | 170 | 4 | 3 |
| **Set 4, first run** | 190 | 169 | **8 (5%)** | **1** |

The 8 in set 4: に in 後に有名になった taken for the に of なる; で in 読んだ中で最高 taken for a place; も in あまりにも and 一度も with a rule for は, が and を; 近く and 遅く taken for adverbs (近くに, 遅くまで); を with できない in 読み書きできない; and 分 in 2人分 taken for minutes. The wrong meaning is "to erase" for 電気を消す. All are fixed now. **There is no unseen set after these fixes, so expect some wrong parts in new sentences**, and the page says that the translation can be wrong.

### Warnings

- A Form that does not exist gets a warning, with the right Form when only one is possible: 返しなければならない → 返さなければならない. A part that the site does not know gets no meaning and no reason: 変えよい, 沈く, 迷気.
- False warnings, on 1,760 right sentences (every fourth sentence of the Say It data): a warning "is not a Form" in **0**, and "the site does not know this part" in 238 (14%). Most of these are casual speech and rare words. A name in katakana gets a note, not a warning.
- Mistakes that make another real word get no warning: ごとにおいましたか.

### Time

A sentence takes about 11 to 20 ms (median, Node, with other work on the computer). In Chrome made 4 times slower, the first sentence stopped the page for 0.85 seconds, so it runs in a worker now; the longest stop is then 0.06 seconds. The page loads two more files, the same for every sentence: `words.json` (0.28 MB with gzip) and `nouns.json` (0.85 MB). It does not use `loadNouns`: that asks for parts by the characters of the text, and so tells the server something about the learner's sentence.

## The sentences

｜ is a needed cut, ⁄ a cut that may be there. Punctuation is left out. B = browser, K = kuromoji; J = join, C = correct. Edge and WebKit gave the same as Chrome.

### Set 1

| # | English | Machine Translation, with the expected cuts | BJ Chrome | BJ Firefox | KJ | BC Chrome | BC Firefox | KC |
|---|---|---|---|---|---|---|---|---|
| 1 | I like pretty older women. | 私 ｜ は ｜ かなり ｜ 年上 ｜ の ｜ 女性 ｜ が ｜ 好きです | no | no | yes | no | no | yes |
| 2 | I should have studied more. | もっと ｜ 勉強 ⁄ す ｜ べき ⁄ だ | no | no | yes | no | no | yes |
| 3 | The more I study, the more I forget. | 勉強 ｜ を ｜ やって ⁄ も ｜ 忘れて ｜ しまう ｜ ほど | no | no | no | yes | yes | yes |
| 4 | Can I use this bike? | この ｜ 自転車 ｜ を ｜ 使って ⁄ も ⁄ いい ⁄ です ｜ か | yes | yes | yes | yes | yes | yes |
| 5 | Have you ever been to Japan? | 日本には今までもごとにおいましたか? (left out) | – | – | – | – | – | – |
| 6 | I have to go home now. | 今 ⁄ すぐ ｜ 家 ｜ に ｜ 帰らなければならない | yes | yes | yes | yes | yes | yes |
| 7 | I want to eat sushi tonight. | 今夜 ｜ は ｜ 寿司 ｜ を ｜ 食べたいです | yes | yes | yes | yes | yes | yes |
| 8 | My wallet was stolen on the train. | 私 ｜ の ｜ 財布 ｜ は ｜ 電車 ⁄ 内 ｜ で ｜ 盗まれました | yes | yes | yes | yes | yes | yes |
| 9 | Please don't take photos here. | ここ ｜ で ｜ 写真 ｜ を ｜ 撮らない ｜ よ | yes | yes | yes | yes | yes | yes |
| 10 | If it rains tomorrow, I will stay at home. | 明日 ｜ 雨 ｜ が ｜ 降れば ｜ 私 ｜ は ｜ 家 ｜ に ｜ います | no | no | no | no | no | no |
| 11 | She can speak three languages. | 彼女 ｜ は ｜ 3 ⁄ か国 ⁄ 語 ｜ を ｜ 話す ｜ こと ⁄ が ⁄ できる | no | yes | yes | no | yes | yes |
| 12 | I was reading a book when he called me. | 本 ｜ を ｜ 読んでいた ｜ とき ｜ 彼 ｜ が ｜ 私 ｜ に ｜ 電話 ｜ を ｜ かけた | no | no | no | yes | yes | yes |
| 13 | My mother made me clean my room. | 母 ｜ が ｜ 私 ｜ の ｜ 部屋 ｜ を ｜ 掃除させて ｜ くれました | no | no | no | no | no | no |
| 14 | It looks like it is going to snow. | 雪 ｜ が ｜ 降る ｜ よう ⁄ です | yes | yes | yes | yes | yes | yes |
| 15 | This restaurant is cheaper than that one. | この ｜ レストラン ｜ は ｜ あの ｜ レストラン ｜ より ｜ 安い | yes | no | yes | yes | yes | yes |
| 16 | I don't know where he lives. | 彼 ｜ が ｜ どこ ｜ に ｜ 住んでいる ｜ の ⁄ か ｜ 私 ｜ に ⁄ は ｜ わかりません | no | no | no | yes | yes | yes |
| 17 | He gave me a birthday present. | 彼 ｜ は ｜ 私 ｜ に ｜ 誕生日 ⁄ プレゼント ｜ を ｜ くれました | no | no | no | no | no | no |
| 18 | I started learning Japanese two years ago. | 2 ⁄ 年 ⁄ 前 ｜ に ｜ 日本語 ｜ を ｜ 学び ⁄ 始めました | yes | yes | yes | yes | yes | yes |
| 19 | You don't have to wait for me. | 私 ｜ を ｜ 待つ ｜ 必要 ｜ は ｜ ない | yes | no | yes | yes | yes | yes |
| 20 | I went to the library to borrow some books. | 図書館 ｜ に ｜ 行って ｜ 本 ｜ を ｜ 借りました | yes | yes | yes | yes | yes | yes |
| 21 | Even if it is expensive, I will buy it. | 高価 ⁄ で ⁄ あって ⁄ も ｜ 私 ｜ は ｜ それ ｜ を ｜ 買う ｜ つもり ⁄ です | yes | yes | yes | yes | yes | yes |
| 22 | The movie was so boring that I fell asleep. | 映画 ｜ が ｜ あまり ⁄ に ｜ 退屈だった ｜ ので ｜ 私 ｜ は ｜ 眠って ｜ しまった | yes | no | yes | yes | yes | yes |
| 23 | I forgot to lock the door. | ドア ｜ を ｜ ロックする ｜ の ｜ を ｜ 忘れました | yes | yes | yes | yes | yes | yes |
| 24 | Let's meet in front of the station at seven. | 7 ⁄ 時 ｜ に ｜ 駅 ｜ の ｜ 前 ｜ で ｜ 会いましょう | no | no | yes | no | no | yes |
| 25 | I heard that she is getting married next month. | 来月 ｜ 彼女 ｜ が ｜ 結婚する ｜ と ｜ 聞きました | no | no | yes | yes | yes | yes |
| 26 | The coffee is too hot to drink. | コーヒーは熱すぎて飲めなし。 (left out) | – | – | – | – | – | – |
| 27 | My brother is good at playing the guitar. | 兄 ｜ は ｜ ギター ｜ を ｜ 弾く ｜ の ｜ が ｜ 得意です | yes | yes | yes | yes | yes | yes |
| 28 | He left without saying goodbye. | 彼 ｜ は ｜ さよなら ｜ を ｜ 言わず ⁄ に ｜ 去って ｜ いった | no | no | no | yes | no | yes |
| 29 | I am thinking of changing my job. | 私は自分の仕事を変えよいと思っている。 (left out) | – | – | – | – | – | – |
| 30 | Could you speak a little more slowly? | 少し ｜ ゆっくり ｜ 話せます ｜ か | yes | yes | yes | yes | yes | yes |
| 31 | As soon as I got home, I took a shower. | 家 ｜ に ｜ 帰った ｜ 途端 ｜ 私 ｜ は ｜ シャワー ｜ を ｜ 浴びた | yes | no | yes | yes | no | yes |
| 32 | I have never seen such a beautiful sunset. | こんな ⁄ に ｜ 美しい ｜ 夕日 ｜ を ｜ 見た ｜ こと ⁄ が ⁄ ない | yes | no | yes | yes | yes | yes |
| 33 | She must be tired because she worked all day. | 彼女 ｜ は ｜ 一日 ⁄ 中 ｜ 働いていた ｜ ので ｜ きっと ｜ 疲れていた ｜ に ⁄ 違い ⁄ ない | yes | yes | no | yes | yes | no |
| 34 | I am glad that you came. | あなた ｜ が ｜ 来て ｜ くれて ｜ 嬉しいです | no | no | yes | yes | yes | yes |
| 35 | Which do you like better, cats or dogs? | どの ｜ 猫 ｜ と ｜ 犬 ｜ の ｜ どちら ｜ が ｜ 好きです ｜ か | yes | no | yes | yes | yes | yes |
| 36 | I drank too much coffee and could not sleep. | コーヒー ｜ を ｜ 飲み ⁄ すぎて ｜ 眠れなかった | no | no | no | no | no | no |
| 37 | You had better see a doctor. | 医者 ｜ に ｜ 診て ｜ もらった ｜ ほう ⁄ が ⁄ いい | no | no | no | yes | yes | yes |
| 38 | Although he is rich, he is not happy. | 彼 ｜ は ｜ 裕福 ⁄ で ⁄ は ⁄ ある ｜ が ｜ 幸せではない | yes | yes | yes | yes | yes | yes |
| 39 | My little sister wants to become a nurse. | 妹 ｜ は ｜ 看護師 ｜ に ｜ なりたい ｜ と ｜ 願っている | no | no | no | no | no | no |
| 40 | I will do my best not to be late again. | 遅れない ｜ よう ｜ 最善 ｜ を ｜ 尽くします | yes | yes | yes | yes | yes | yes |

### Set 2

| # | English | Machine Translation, with the expected cuts | BJ Chrome | BJ Firefox | KJ | BC Chrome | BC Firefox | KC |
|---|---|---|---|---|---|---|---|---|
| 1 | My father drinks coffee every morning. | 父 ｜ は ｜ 毎朝 ｜ コーヒー ｜ を ｜ 飲みました | yes | yes | yes | yes | yes | yes |
| 2 | Where did you buy that bag? | その ｜ バッグ ｜ は ｜ どこ ｜ で ｜ 買いました ｜ か | yes | no | yes | yes | yes | yes |
| 3 | I can't find my keys. | 鍵 ｜ が ｜ 見つからない | yes | yes | yes | yes | yes | yes |
| 4 | It is important to sleep well. | よく ｜ 眠る ｜ こと ｜ が ｜ 重要です | yes | yes | yes | yes | yes | yes |
| 5 | He runs faster than me. | 彼 ｜ は ｜ 私 ｜ より ｜ 速く ｜ 走る | no | no | yes | no | no | yes |
| 6 | Do you want to go to the beach with us? | 私 ⁄ たち ｜ と ｜ 一緒 ⁄ に ｜ ビーチ ｜ に ｜ 行きたいです ｜ か | yes | yes | yes | yes | yes | yes |
| 7 | The train was delayed because of the snow. | 雪 ｜ の ｜ ため ｜ 列車 ｜ は ｜ 遅れた | yes | yes | yes | yes | yes | yes |
| 8 | I would like to change my reservation. | 予約 ｜ を ｜ 変更したい ｜ と ｜ 思います | no | no | yes | yes | yes | yes |
| 9 | She was praised by her teacher. | 彼女 ｜ は ｜ 先生 ｜ から ｜ 称賛された | no | no | no | no | no | no |
| 10 | I didn't eat breakfast this morning. | 今朝 ｜ は ｜ 朝食 ｜ を ｜ 食べませんでした | yes | yes | yes | yes | yes | yes |
| 11 | You must not smoke in this room. | この ｜ 部屋 ｜ で ｜ 喫煙してはならない ｜ で | yes | yes | yes | yes | yes | yes |
| 12 | He might not come to the party. | 彼 ｜ は ｜ パーティー ｜ に ｜ 来ない ｜ かも ⁄ しれない | no | no | no | yes | yes | yes |
| 13 | I was made to wait for an hour. | 1 ⁄ 時間 ｜ 待たされた | yes | yes | yes | yes | yes | yes |
| 14 | This cake smells delicious. | この ｜ ケーキ ｜ は ｜ おいしい | yes | yes | yes | yes | yes | yes |
| 15 | I bought a new computer yesterday. | 昨日 ｜ 新しい ｜ コンピュータ ｜ を ｜ 買いました | yes | yes | yes | yes | yes | yes |
| 16 | Please tell me how to use this machine. | この ｜ 機械 ｜ の ｜ 使い ⁄ 方 ｜ を ｜ 教えて ｜ ください | no | no | yes | yes | yes | yes |
| 17 | I got up early in order to catch the first train. | 早く ｜ 起きて ｜ 最初 ｜ の ｜ 電車 ｜ に ｜ 乗った | yes | yes | yes | yes | yes | yes |
| 18 | I have already finished my homework. | 宿題 ｜ は ｜ もう ｜ 終わり ⁄ だ | no | no | yes | no | no | yes |
| 19 | He speaks as if he knew everything. | 彼 ｜ は ｜ まるで ｜ すべて ｜ を ｜ 知っている ｜ か ⁄ の ｜ よう ⁄ に ｜ 話す | no | no | yes | no | no | no |
| 20 | The children are playing in the park. | 子供 ⁄ たち ｜ は ｜ 公園 ｜ で ｜ 遊んでいます | yes | yes | yes | yes | yes | yes |
| 21 | It has become cold recently. | 最近寒かるようになった。 (left out) | – | – | – | – | – | – |
| 22 | I will call you when I arrive. | 到着した ｜ とき ｜ に ｜ あなた ｜ に ｜ 電話します | yes | yes | yes | yes | yes | yes |
| 23 | He is not only smart but also kind. | 彼 ｜ は ｜ 頭 ｜ が ｜ いい ｜ だけ ⁄ で ⁄ なく ｜ 親切 ｜ で ⁄ も ⁄ ある | yes | no | yes | no | no | no |
| 24 | I am sorry for being late. | 遅れて ｜ 申し訳 ⁄ ありません | yes | yes | yes | yes | yes | yes |
| 25 | Let me help you with your luggage. | 荷物 ｜ の ｜ お ⁄ 手伝い ｜ を ｜ させて ｜ ください | no | no | yes | yes | yes | yes |
| 26 | My grandmother taught me how to cook. | 祖母 ｜ が ｜ 私 ｜ に ｜ 料理 ｜ の ｜ 仕方 ｜ を ｜ 教えて ｜ くれました | no | no | yes | yes | yes | yes |
| 27 | The museum is closed on Mondays. | 博物館 ｜ は ｜ 月曜日 ｜ は ｜ 休館 ⁄ です | yes | yes | yes | yes | yes | yes |
| 28 | I feel like taking a walk. | 散歩した ｜ 気分 ⁄ です | yes | yes | yes | yes | yes | yes |
| 29 | I wish I could fly. | 飛べたら ｜ いい ｜ ので | no | no | no | no | no | no |
| 30 | What time does the bank open? | 銀行 ｜ は ｜ 何 ⁄ 時 ｜ に ｜ 口座 ｜ を ｜ 開設します ｜ か | yes | no | yes | yes | yes | yes |

In sets 3 and 4 the last two columns are the splitter that ships, after all fixes.

### Set 3

| # | English | Machine Translation, with the expected cuts | Chrome | Firefox |
|---|---|---|---|---|
| 1 | I have to return this book tomorrow. | 明日 ｜ この ｜ 本 ｜ を ｜ 返さなければならない | yes | yes |
| 2 | My older sister bought an expensive red car. | 姉 ｜ は ｜ 高価 ⁄ な ｜ 赤い ｜ 車 ｜ を ｜ 買いました | yes | yes |
| 3 | We were late because the bus didn't come. | バス ｜ が ｜ 来なかった ｜ ので ｜ 遅れました | yes | yes |
| 4 | Please wait here until the doctor calls you. | 医師から電話がかかってきるまで、ここでお待ちください。 (left out) | – | – |
| 5 | I want to buy a gift for my friend's wedding. | 友達 ｜ の ｜ 結婚 ⁄ 式 ｜ の ｜ プレゼント ｜ を ｜ 買いたいです | yes | yes |
| 6 | If you study every day, you will pass the exam. | 毎日 ｜ 勉強すれば ｜ 試験 ｜ に ｜ 合格する ｜ でしょう | yes | yes |
| 7 | He was scolded by his boss in front of everyone. | 彼 ｜ は ｜ 上司 ｜ に ｜ 皆 ｜ の ｜ 前 ｜ で ｜ 叱られた | yes | yes |
| 8 | Do you know who broke the window? | 誰 ｜ が ｜ 窓 ⁄ ガラス ｜ を ｜ 割った ｜ か ｜ 知っています ｜ か | yes | yes |
| 9 | I can't sleep when it is noisy. | うるさい ｜ とき ｜ は ｜ 眠れない | yes | yes |
| 10 | Let's eat dinner before we watch the movie. | 映画 ｜ を ｜ 見る ｜ 前 ⁄ に ｜ 夕食 ｜ を ｜ 食べましょう | yes | yes |
| 11 | She is cooking while listening to music. | 彼女 ｜ は ｜ 音楽 ｜ を ｜ 聴きながら ｜ 料理 ｜ を ｜ している | yes | yes |
| 12 | I tried the cake that my grandmother made. | 祖母 ｜ が ｜ 作った ｜ ケーキ ｜ を ｜ 試して ｜ みました | yes | yes |
| 13 | You don't need to worry about money. | お ⁄ 金 ｜ の ｜ 心配 ｜ は ｜ 必要 ｜ ありません | yes | yes |
| 14 | The town where I was born is very quiet. | 私 ｜ が ｜ 生まれた ｜ 町 ｜ は ｜ とても ｜ 静かです | yes | yes |
| 15 | My son is not good at swimming. | 息子 ｜ は ｜ 泳ぎ ｜ が ｜ 得意ではありません | yes | yes |
| 16 | It seems that he has already left. | どうやら ｜ 彼 ｜ は ｜ すでに ｜ 去った ｜ よう ⁄ だ | yes | yes |
| 17 | May I open the window? | 窓 ｜ を ｜ 開けます ｜ か | yes | yes |
| 18 | I used to play tennis when I was young. | 若い ｜ 頃 ｜ は ｜ テニス ｜ を ｜ やっていた | no | no |
| 19 | There are three cats under the table. | テーブル ｜ の ｜ 下 ｜ に ｜ 猫 ｜ が ｜ 三 ⁄ 匹 ｜ います | yes | yes |
| 20 | I decided to quit smoking. | 禁煙する ｜ こと ⁄ に ｜ 決めました | yes | yes |
| 21 | This soup is hot, so be careful. | この ｜ スープ ｜ は ｜ 温かい ｜ ので ｜ 注意して ｜ ください | yes | yes |
| 22 | He pretended not to see me. | 彼 ｜ は ｜ 私 ｜ に ｜ 会う ｜ の ｜ を ｜ 見ない ｜ ふり ⁄ を ⁄ した | yes | yes |
| 23 | I'm hungry but I don't have any food. | お ⁄ 腹 ｜ は ｜ 空いている ｜ が ｜ 食べ ⁄ 物 ｜ は ｜ ない | yes | yes |
| 24 | Could you lend me your umbrella? | 傘 ｜ を ｜ 貸して ｜ くれます ｜ か | yes | yes |
| 25 | Tokyo is the most crowded city in Japan. | 東京 ｜ は ｜ 日本 ｜ で ｜ 最も ｜ 混雑している ｜ 都市 ⁄ です | yes | yes |
| 26 | I have been learning the piano for five years. | 私 ｜ は ｜ ピアノ ｜ を ｜ 5 ⁄ 年 ⁄ 間 ｜ 習っています | yes | yes |
| 27 | My phone is broken, so I need to buy a new one. | 携帯 ⁄ 電話 ｜ が ｜ 壊れている ｜ ので ｜ 新しい ｜ スマホ ｜ を ｜ 買う ｜ 必要 ｜ が ｜ あります | yes | yes |
| 28 | She looks happy today. | 彼女 ｜ は ｜ 今日 ｜ 幸せ ⁄ そう ⁄ に ｜ 見える | yes | yes |
| 29 | They were made to clean the classroom. | 彼 ⁄ ら ｜ は ｜ 教室 ｜ を ｜ 掃除する ｜ ため ⁄ に ｜ 作られた | yes | yes |
| 30 | I don't think he will come. | 彼 ｜ が ｜ 来る ｜ と ⁄ は ｜ 思えない | yes | yes |
| 31 | What do you want to do this weekend? | 今週 ⁄ 末 ｜ 何 ｜ を ｜ したいです ｜ か | yes | yes |
| 32 | The weather is getting warmer. | 天気 ｜ が ｜ ますます ｜ 暖かく ｜ なっています | yes | yes |
| 33 | I forgot to bring my passport. | パスポート ｜ を ｜ 持って ⁄ くる ｜ こと ｜ を ｜ 忘れた | yes | yes |
| 34 | It is easy to get lost in this station. | この駅で迷気になるのは簡単だ。 (left out) | – | – |
| 35 | We should help each other. | お ⁄ 互い ｜ に ｜ 助け ⁄ 合う ｜ べき ⁄ だ | no | no |
| 36 | I would rather stay home than go out in the rain. | 雨 ｜ の ｜ 中 ｜ に ｜ 出かける ｜ より ｜ 家 ｜ に ｜ いたい | yes | yes |
| 37 | He talks a lot, but he never listens. | 彼 ｜ は ｜ たくさん ｜ 話す ｜ が ｜ 決して ｜ 耳 ｜ を ｜ 傾けない | yes | yes |
| 38 | Thank you for helping me yesterday. | 昨日 ｜ 手伝って ｜ くれて ｜ ありがとう | yes | yes |
| 39 | I was surprised by the news. | その ｜ 知らせ ｜ に ｜ 驚いた | yes | yes |
| 40 | Only you can solve this problem. | この ｜ 問題 ｜ を ｜ 解決できる ｜ の ｜ は ｜ あなた ｜ だけ ⁄ です | yes | yes |

### Set 4

| # | English | Machine Translation, with the expected cuts | Chrome | Firefox |
|---|---|---|---|---|
| 1 | I have never eaten raw fish before. | 生魚 ｜ を ｜ 食べた ｜ こと ｜ は ｜ 一度 ⁄ も ｜ ありません | yes | yes |
| 2 | My father goes to work by train every morning. | 父 ｜ は ｜ 毎朝 ｜ 電車 ｜ で ｜ 仕事 ｜ に ｜ 行きます | yes | yes |
| 3 | She is afraid of dogs. | 彼女 ｜ は ｜ 犬 ｜ が ｜ 怖い | yes | yes |
| 4 | Please turn off the lights when you leave the room. | 部屋 ｜ を ｜ 出る ｜ とき ｜ は ｜ 電気 ｜ を ｜ 消して ｜ ください | yes | yes |
| 5 | I was so tired that I went to bed early. | あまり ⁄ に ⁄ も ｜ 疲れていて ｜ 早く ｜ 寝た | yes | yes |
| 6 | He asked me where the post office was. | 彼 ｜ は ｜ 郵便局 ｜ の ｜ 場所 ｜ を ｜ 私 ｜ に ｜ 尋ねた | yes | yes |
| 7 | We are planning to travel to Kyoto next spring. | 来春 ｜ に ｜ 京都 ｜ へ ｜ 旅行する ｜ 予定 ⁄ です | yes | yes |
| 8 | This is the best book I have ever read. | これ ｜ は ｜ 私 ｜ が ｜ 今まで ｜ 読んだ ｜ 中 ｜ で ｜ 最高 ｜ の ｜ 本 ⁄ です | yes | yes |
| 9 | If I had more money, I would buy a new computer. | お金 ｜ が ｜ あれば ｜ 新しい ｜ コンピュータ ｜ を ｜ 買う ｜ だろう | yes | yes |
| 10 | My neighbor's dog barks every night. | 隣人 ｜ の ｜ 犬 ｜ が ｜ 毎晩 ｜ 吠える | yes | yes |
| 11 | You must not smoke in this building. | この ｜ 建物 ｜ で ｜ 喫煙して ｜ は ｜ ならない | no | no |
| 12 | I couldn't find my keys this morning. | 今朝 ｜ 鍵 ｜ が ｜ 見つからなかった | yes | yes |
| 13 | She teaches English at a high school. | 彼女 ｜ は ｜ 高校 ｜ で ｜ 英語 ｜ を ｜ 教えている | yes | yes |
| 14 | The children are playing in the park. | 子供 ⁄ たち ｜ は ｜ 公園 ｜ で ｜ 遊んでいます | yes | yes |
| 15 | I don't like spicy food very much. | 辛い ｜ 食べ物 ｜ は ｜ あまり ｜ 好きではない | yes | yes |
| 16 | He became famous after he wrote this song. | 彼 ｜ は ｜ この ｜ 曲 ｜ を ｜ 書いた ｜ 後 ｜ に ｜ 有名に ｜ なった | yes | yes |
| 17 | Can you help me carry these boxes? | これら ⁄ の ｜ 箱 ｜ を ｜ 運ばせる ｜ お ⁄ 手伝い ｜ が ｜ できます ｜ か | yes | yes |
| 18 | It has been raining since yesterday. | 昨日 ｜ から ｜ 雨 ｜ が ｜ 降っています | yes | yes |
| 19 | I am looking for a cheap apartment near the university. | 大学 ｜ の ｜ 近く ｜ に ｜ 安い ｜ アパート ｜ を ｜ 探しています | yes | yes |
| 20 | She was praised by her teacher. | 彼女 ｜ は ｜ 先生 ｜ から ｜ 称賛された | yes | yes |
| 21 | What time does the last train leave? | 最終 ⁄ 列車 ｜ は ｜ 何時 ｜ に ｜ 出発します ｜ か | yes | yes |
| 22 | I would like to make a reservation for two people. | 2人 ⁄ 分 ｜ の ｜ 予約 ｜ を ｜ したいです | yes | yes |
| 23 | He can neither read nor write Chinese. | 彼 ｜ は ｜ 中国語 ｜ を ｜ 読み ⁄ 書き ｜ できない | no | no |
| 24 | My grandfather is eighty years old but he still works. | 私 ｜ の ｜ 祖父 ｜ は ｜ 80歳 ⁄ です ｜ が ｜ まだ ｜ 働いています | yes | yes |
| 25 | I bought this shirt because it was cheap. | この ｜ シャツ ｜ は ｜ 安かった ｜ ので ｜ 買った | yes | yes |
| 26 | Do you want to go to the beach with me on Sunday? | 日曜日 ｜ に ｜ 私 ｜ と ｜ 一緒 ⁄ に ｜ ビーチ ｜ に ｜ 行きたいです ｜ か | yes | yes |
| 27 | He forgot his umbrella on the bus. | 彼 ｜ は ｜ バス ｜ に ｜ 傘 ｜ を ｜ 忘れた | yes | yes |
| 28 | The soup tastes a little salty. | スープ ｜ は ｜ 少し ｜ 塩味 ｜ が ｜ する | yes | yes |
| 29 | I let my son play games for one hour. | 息子 ｜ に ｜ 1時間 ｜ ゲーム ｜ を ｜ させて ｜ おきました | yes | yes |
| 30 | You don't look well. Are you all right? | 見た目 ｜ が ｜ よくない ｜ 皆 ｜ 正しいです ｜ か | yes | yes |
| 31 | It is dangerous to swim in this river. | この ｜ 川 ｜ で ｜ 泳ぐ ｜ の ｜ は ｜ 危険です | yes | yes |
| 32 | She left the window open. | 彼女 ｜ は ｜ 窓 ｜ を ｜ 開けた | yes | yes |
| 33 | I think that learning languages is fun. | 言語 ｜ を ｜ 学ぶ ｜ こと ｜ は ｜ 楽しい ｜ と ｜ 思います | yes | yes |
| 34 | He is taller than his father. | 彼 ｜ は ｜ 父親 ｜ より ｜ 背 ｜ が ｜ 高い | yes | yes |
| 35 | I got up late, so I missed the bus. | 遅く ｜ まで ｜ 起きた ｜ ので ｜ バス ｜ に ｜ 乗り ⁄ 遅れました | yes | yes |
| 36 | Please speak louder because I can't hear you. | 聞こえない ｜ から ｜ 声 ｜ を ｜ 大きく ｜ 響かないで ｜ ください | yes | yes |
| 37 | My computer suddenly stopped working. | 突然 ｜ コンピュータ ｜ が ｜ 動作 ｜ を ｜ 停止しました | yes | yes |
| 38 | I am proud of my daughter. | 私 ｜ は ｜ 娘 ｜ を ｜ 誇り ｜ に ｜ 思っています | yes | yes |
| 39 | There is nothing to eat in the refrigerator. | 冷蔵庫 ｜ に ｜ は ｜ 食べる ｜ もの ｜ が ｜ 何 ⁄ も ｜ ありません | yes | yes |
| 40 | She kept waiting for him in the cold rain. | 彼女 ｜ は ｜ 冷たい ｜ 雨 ｜ の ｜ 中 ｜ 彼 ｜ を ｜ ずっと ｜ 待ち ⁄ 続けていた | yes | yes |
