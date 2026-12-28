# Grammar from the English, lost grammar and real sentences (issue #224)

27 December 2026. How "How do I say…?" finds [Grammar Patterns](../../GLOSSARY.md) from the English, and how good it is. An AI agent judged the results, not a native speaker.

## How it works

- `scripts/english-phrase-list.mjs` links English phrases to all 526 Grammar Patterns, or says why a pattern has no phrase. Its rules stand at the top of the file.
- `npm run english-phrases -- --check` asks the AI about each link and each test for lost grammar. What fails is dropped, not repaired. The numbers and reasons are in `scripts/english-phrase-report.md`.
- A test for lost grammar also needs numbers: at most 10% of the Tatoeba pairs with the phrase may have none of its texts in the Japanese.
- The page always loads the same two files, so no request tells what the learner typed.

## Results on new sentences

46 sentences and 16 fragments, written down before the first run, with the pattern that a learner needs. The sentences ran through the real translator.

| | First run |
|---|---|
| Sentences with a right pattern among the first 3 | 46 of 46 |
| Fragments with a right pattern among the first 3 | 14 of 16 |
| Warnings about lost grammar | 2, both right |
| Lost or broken grammar without a warning | 4 |
| Real sentences: at least one with the same grammar | 46 of 46 sentences |
| Real sentences of little use (one shared word, another topic) | about 20 of 138 |

- The 2 warnings: "Have you ever ridden a horse?" became 馬に乗ってもらいない?, and "I decided to learn the piano" lost "decided to".
- The 4 missed: "I should have studied more" (もっと勉強すべきだ, not past), "I was just about to call you" (電話するばかりでした), "I can't help eating chocolate" (食べずに食べられない) and "Even if it is expensive" (高価でなくても, the opposite). The first 3 phrases have no warning on the site, and a search for words cannot see the last one.
- The 2 fragments without a pattern were "how to" and "the more the better". Both got a phrase after this run, so they no longer count as new.
- After this run, the words of a phrase stopped counting as the topic of a real sentence: "in order to" found "We didn't order that".

## "should have": allowed by the owner for "I" and "we"

On 28 December 2026 the owner allowed the test for "I" or "we" + "should have" or "shouldn't have", although the AI check refused it (`ALLOWED` in `scripts/english-phrase-list.mjs`). The refusal stays stored and in the report. "I should have studied more" (もっと勉強すべきだ) now gets the warning. On the saved Machine Translations of all the sets of this file and the tuning sentences, the test gives 27 warnings; an AI read them and found that all 27 had lost the past or the meaning. These sentences are not new: many were used to make the list. "You should have …" gives no warning. "You shouldn't have …" lost the one it had: without the "I" and "we" sentences, 4 of its 13 Tatoeba pairs have none of the texts.

The text below is the history before that decision.

"I should have studied more" shows 〜ばよかった, but the page does not say that the Japanese lost it. The design names this example. The AI check refused the test: "You should have seen his face!" is no regret, and a right translation has none of the texts. An earlier wording had passed the AI check, but 15% of its Tatoeba pairs had none of the texts, more than the 10% of the rule. On 29 new sentences, the test gave 8 warnings and all 8 were right, because the translator often writes すべきだ for the past. The owner can decide to allow it.

## A second try: the regret of the speaker, "about to" and "can't help"

Three narrower tests, each asked once, with 4 more planted items beside them. The AI refused all 4 planted items.

| Test | Tatoeba pairs without the texts | AI check | On the site |
|---|---|---|---|
| "I" or "we" + "should have" or "shouldn't have" | 0 of 102 | refused | yes, allowed by the owner later |
| "can't help ~ing" | 0 of 29 | refused | no |
| "was" or "were (just) about to" | 0 of 18 | passed | yes |

- "I" or "we" + "should have": the reason was "We should have arrived by now", which is no regret. The phrase left out "by now", but the AI sees only sentences and texts, not what a phrase leaves out.
- "can't help ~ing": てなりません, てたまりません, 仕方がありません and しかたがない were not in the texts.

20 new sentences, written down before the tests: no wrong warning. "I should have cooked the rice first" (炊いたほうがいい) and "We should've brought more water" (持ってきたはわかるべきだ) lost the past, and the refused test would have warned of both. "I couldn't help smiling" (笑みがこもってはいられなかった) is broken, also without a warning. "should've" and "should never have" did not show 〜ばよかった; they do now.

## The sentences

| English | Machine Translation |
|---|---|
| I should have studied more. | もっと勉強すべきだ。 |
| The more I study, the more I forget. | 勉強をやっても、忘れてしまうほど。 |
| I like pretty older women. | 私はかなり年上の女性が好きです。 |
| I have to water the plants every morning. | 毎朝、植物に水をかかなければならない。 |
| You don't have to bring anything to the party. | パーティーに何も持ち込む必要はありません。 |
| We shouldn't have eaten so much cake. | こんなにたくさんのケーキを食べるべきではなかった。 |
| Can I pay with my phone? | 携帯電話で支払いはできますか? |
| I want my son to learn how to cook. | 息子に料理の仕方を学んでほしい。 |
| Although the hotel was cheap, the room was very clean. | ホテルは安かったが、部屋はとても清潔だった。 |
| I was just about to call you. | さっきあなたに電話するばかりでした。 |
| Even if it is expensive, I will buy that camera. | 高価でなくても、そのカメラを買います。 |
| My phone is too old to use this app. | スマホは古すぎて、このアプリを使うには使いすぎている。 |
| Have you ever ridden a horse? | 馬に乗ってもらいない? |
| He pretended not to see me. | 彼は私に会うのを見ないふりをした。 |
| I can't help eating chocolate at night. | 夜にチョコレートを食べずに食べられない。 |
| The bus was late because of the snow. | 雪のせいでバスは遅れた。 |
| Let's meet in front of the station. | 駅の前で会いましょう。 |
| This knife is easy to use. | このナイフは使いやすいです。 |
| My grandmother is not as old as she looks. | 私の祖母は見た目ほど年を取っていません。 |
| Please don't tell my wife about this. | どうか妻にこれを話さないこと。 |
| I had better apologise to my neighbour. | 隣人に謝ったほうがいい。 |
| She went out without locking the door. | 彼女はドアをロックせずに外に出た。 |
| I heard that the new manager is very strict. | 新しいマネージャーが非常に厳しいと聞きました。 |
| As soon as the lesson ended, the children ran outside. | 授業が終わるとすぐに、子どもたちは外に走り出した。 |
| I am saving money so that I can travel next year. | 来年旅行できるよう、お金を貯めています。 |
| It looks like the shop is closed today. | 今日、店は閉まっているようです。 |
| Unless you hurry, we will miss the plane. | 急がない限り、飛行機を見逃します。 |
| I decided to learn the piano at the age of fifty. | 50歳の時にピアノを習いました。 |
| He plays not only the guitar but also the drums. | 彼はギターだけでなく、ドラムも弾く。 |
| I wish I had taken an umbrella. | 傘を持ち、よかったのに。 |
| You must not touch the paintings. | 絵画に触れてはならない。 |
| My brother can drive a truck. | 兄はトラックを運転できる。 |
| I have never been late for work. | 仕事に遅刻したことは一度もない。 |
| We had no choice but to cancel the trip. | 旅行をキャンセルせざるを得なかった。 |
| She might not come to the wedding. | 彼女は結婚式に来ないかもしれない。 |
| I was made to clean the toilets at my first job. | 最初の仕事でトイレを掃除するようにされました。 |
| Tokyo is bigger than Osaka. | 東京は大阪よりも大きい。 |
| I drink coffee while reading the news. | ニュースを読みながらコーヒーを飲みます。 |
| I don't know whether the museum is open on Mondays. | 月曜日に博物館が開いているかどうかはわかりません。 |
| Whenever I hear this song, I think of my father. | この曲を聴くたびに、私は父のことを思い浮かべます。 |
| He talks as if he were my boss. | 彼はまるで私の上司かのように話している。 |
| The soup smells good. | スープの香りがよい。 |
| I tried to fix the bike, but it broke again. | 自転車を直そうとしましたが、また壊れました。 |
| My daughter wants a kitten. | 娘は子猫が欲しいです。 |
| You can borrow my car as long as you drive carefully. | 慎重に運転すれば、私の車を借りることができます。 |
| The test wasn't difficult at all. | テストはまったく難しくなかった。 |
| have you ever | あなたは今までですか |
| should have | すべきは |
| the more the better | そのほど良い |
| as soon as | すぐに |
| don't have to | 、しなくてもよ |
| used to | かつては |
| not only | だけでなく |
| how to | どうやって |
| instead of | ではなく |
| in order to | (nothing) |
| too expensive | 高すぎる |
| let's | やらせましょう |
| i wonder | 不思議と思う |
| even though | しかし |
| better than | よりも優れている |
| thanks to | のおかげで |
