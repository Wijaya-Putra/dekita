# Trial of the finished page "How do I say…?"

Issue #226, 28 December 2026. The page ran from a production build on a Windows 11 computer, with the real translator. Earlier trials: [the translator and the splitter](translator-and-splitter-trial.md).

## Short answer

- **The translator got 32 of 40 new sentences right.** An AI agent judged them, not a native speaker.
- **Of the 8 wrong ones, the page warned about 1 and offered the right grammar for 1 in the first run.** After the fixes of this ticket, the explanation of 2 more says what is wrong. For the other 4 it only shows the meaning of each part.
- **Chrome, Edge and Playwright's Firefox gave the same Japanese for all 40.**
- **Two different sentences make the same requests**, so the font no longer hints at what the learner typed.
- **Not tested: Safari, a phone and a real screen reader.** The owner must try the first two (steps below).

## 40 new sentences

The sentences are of kinds that a learner types: about oneself, travel, a restaurant, friends, feelings, work, study, grammar, casual talk and parts of a sentence. Each got a right translation before the run, and the list was sealed with a hash. "Right" means that a Japanese reader gets what the learner meant, also when the words or the politeness differ from our translation.

| | First run | After the fixes |
|---|---|---|
| Machine Translations that are right | 32 of 40 | 32 of 40 (the translator is the same) |
| Wrong, and the page warns about the wrong word | 1 of 8 (12) | 1 of 8 |
| Wrong, and "Grammar in your sentence" has the right Grammar Pattern | 1 of 8 (11: 〜ませんか) | 1 of 8 |
| Wrong, and the explanation says what the Japanese really means | 0 of 8 | 2 of 8 (23, 39) |
| Wrong, with only the meaning of each part | 6 of 8 | 4 of 8 (8, 35, 36, 37) |
| Right, but with a false warning | 2 of 32 (14, 28) | 0 of 32 |

**Trust the first run for the page.** The fixes were made for these sentences, so the second column does not say how the page does with new ones.

In 35, 36 and 37 the meanings can show the learner that something is off ("to be broken" for "I'm broke"), but the page cannot prove a mistake, so it does not claim one.

| # | Kind | English | Right translation, written before | Machine Translation | Judgement |
|---|---|---|---|---|---|
| 1 | introduce | I'm from Indonesia and I work as a designer. | インドネシア出身で、デザイナーとして働いています。 | 私はインドネシア出身で、デザイナーとして働いています。 | right |
| 2 | introduce | I've been learning Japanese for two years. | 2年間日本語を勉強しています。 | 私は2年間日本語を学んでいます。 | right |
| 3 | introduce | My hobby is taking pictures of old trains. | 趣味は古い電車の写真を撮ることです。 | 私の趣味は古い電車の写真を撮ることです。 | right |
| 4 | travel | Where can I buy a ticket for the bus? | バスの切符はどこで買えますか。 | バスのチケットはどこで購入できますか? | right |
| 5 | travel | Could you tell me how to get to the station? | 駅への行き方を教えていただけますか。 | 駅への行き方を教えてもらえますか? | right |
| 6 | travel | Is it okay if I leave my luggage here? | ここに荷物を置いてもいいですか。 | ここに荷物を預けても大丈夫ですか? | right |
| 7 | travel | Does this train stop at Kyoto? | この電車は京都に止まりますか。 | この列車は京都で停車しますか? | right |
| 8 | restaurant | I'm allergic to eggs. | 卵アレルギーです。 | 私は卵にアレルギーがします。 | wrong: アレルギーがします is not said |
| 9 | restaurant | Can I have the menu, please? | メニューをお願いします。 | メニューをいただけますか? | right |
| 10 | restaurant | I'd like to pay by card. | カードで払いたいです。 | カードで支払いたいと思います。 | right |
| 11 | friends | Do you want to go see a movie this weekend? | 今週末、映画を見に行きませんか。 | 今週末に映画を見に行きたいですか? | wrong: asks about the wish, is no invitation |
| 12 | friends | Sorry, I overslept and missed the bus. | ごめん、寝坊してバスに乗り遅れた。 | すみません、私は寂しがり、バスに乗り遅れました。 | wrong: “I am lonely” in place of “I overslept” |
| 13 | friends | Let's meet in front of the library at six. | 6時に図書館の前で会いましょう。 | 6時に図書館の前で会いましょう。 | right |
| 14 | friends | I can't wait to see you again! | また会えるのが待ちきれません。 | また会えるのが待ちきれない! | right |
| 15 | friends | Don't worry about it. | 気にしないでください。 | 心配しないで。 | right |
| 16 | friends | Thank you for helping me move yesterday. | 昨日は引っ越しを手伝ってくれてありがとうございました。 | 昨日、引っ越しを手伝ってくれてありがとう。 | right |
| 17 | feelings | I miss my grandmother's cooking. | 祖母の料理が恋しいです。 | 祖母の料理が恋しい。 | right |
| 18 | feelings | I'm not good at speaking in front of people. | 人前で話すのが苦手です。 | 人前で話すのが得意じゃない。 | right |
| 19 | feelings | I feel sleepy after eating lunch. | 昼ご飯を食べた後、眠くなります。 | 昼食を食べた後、眠気を感じる。 | right |
| 20 | feelings | I was so nervous that I forgot my own name. | 緊張しすぎて、自分の名前を忘れてしまいました。 | あまりにも緊張して、自分の名前を忘れてしまった。 | right |
| 21 | work | Please send me the file by Friday. | 金曜日までにファイルを送ってください。 | 金曜日までにファイルを送ってください。 | right |
| 22 | work | I might be late for the meeting. | 会議に遅れるかもしれません。 | 会議に遅れるかもしれません。 | right |
| 23 | work | My boss made me work on Sunday. | 上司に日曜日に働かされました。 | 上司が日曜日に私に仕事をさせてくれました。 | wrong: “let me work” |
| 24 | work | I forgot to reply to your email. | メールに返信するのを忘れました。 | メールに返信することを忘れてしまいました。 | right |
| 25 | study | I don't understand the difference between these two words. | この二つの言葉の違いが分かりません。 | この二つの言葉の違いが私には理解できない。 | right |
| 26 | study | How do you read this kanji? | この漢字はどう読みますか。 | この漢字はどうやって読みますか? | right |
| 27 | study | If I had more time, I would read more books. | もっと時間があれば、もっと本を読むのに。 | もっと時間があれば、もっと本を読むだろう。 | right |
| 28 | study | I should have written it down. | 書いておけばよかった。 | 書き留めておくべきだった。 | right |
| 29 | grammar | My neighbour's dog won't stop barking. | 隣の犬が鳴き止みません。 | 隣人の犬は吠え続けるのをやめない。 | right |
| 30 | grammar | My bicycle was stolen last night. | 昨夜、自転車が盗まれました。 | 昨夜、私の自転車が盗まれました。 | right |
| 31 | grammar | You don't have to take off your shoes. | 靴を脱がなくてもいいです。 | 靴を脱ぐ必要はありません。 | right |
| 32 | grammar | The older I get, the faster time goes. | 年を取れば取るほど、時間が早く過ぎます。 | 年を取るにつれて、時間が速くなる。 | right |
| 33 | grammar | She is taller than her older sister. | 彼女はお姉さんより背が高いです。 | 彼女は姉より背が高い。 | right |
| 34 | grammar | I was about to go to bed when the phone rang. | 寝ようとしていたら、電話が鳴りました。 | 電話が鳴ったとき、私はベッドに行こうとしていた。 | right |
| 35 | casual | I'm broke until payday. | 給料日までお金がない。 | 給料日まで壊れました。 | wrong: “I broke” |
| 36 | casual | This song has been stuck in my head all day. | この歌が一日中頭から離れない。 | この曲は一日中頭の中でずっと詰まっていた。 | wrong: “was jammed in my head” |
| 37 | casual | He's such a pain to deal with. | 彼は本当に扱いにくい人だ。 | 彼は対処するのにとても苦労している。 | wrong: “he has a hard time dealing with it” |
| 38 | casual | I ended up eating the whole cake by myself. | 結局、ケーキを一人で全部食べてしまった。 | 結局、自分でケーキを丸ごと食べてしまった。 | right |
| 39 | part | without telling anyone | 誰にも言わずに | 誰も言わずに | wrong: “without anyone saying” |
| 40 | part | as soon as I get home | 家に着いたらすぐに | 家に帰ってすぐに | right |

### What the trial changed on the page

- 〜てくれる and 〜てもらう after a causative now say "somebody lets me", not "somebody makes me" (23).
- 誰も with a negative, also before 〜ずに, now says "nobody", and that "to nobody" is 誰にも (39).
- とする after the volitional is now 〜ようとする. It was read as として, "in the role of" (34).
- で after 出身 is now "is ~, and", not a place (1).
- いただけます no longer gives the Grammar Pattern 〜だけ (9).
- 待ちきれない and 書き留める are known: no false warning (14, 28).
- やめる in kana is "to stop; to quit", not "to resign" (29). 僕 is "I", not "servant".

Of 1,000 of the site's real sentences, picked at even steps, 116 had a warning before and 113 after. These sentences are correct Japanese, so most of those warnings are false: about 1 sentence in 9 has a word that the site does not know.

### "should have"

The first run was before the warning for "I / we should have" was in. Tried again with it:

| English | Machine Translation | Page |
|---|---|---|
| I should have studied more. | もっと勉強すべきだ。 | warns, with 〜ばよかった and 〜べきだ |
| I should have told you the truth. | 正直に話すべきだ。 | warns, the same |
| We should have left earlier. | 早く出発すべきでした。 | right, no warning |
| I should have written it down. | 書き留めておくべきだった。 | right, no warning |
| You should have called me. | 私に電話するべきよ。 | **lost the past, and no warning**: the warning covers only "I" and "we" |

## Privacy: the font

The Japanese font of the site is split by character into 124 files (5.5 MB). The browser asks only for the files that it needs, so the list of files hints at the sentence. Measured by listing every request for "I like pretty older women." and "My doctor said the café’s Ōsaka tumor clinic was closed.", each in a new browser profile:

| | Font files after the page opened | Only for one of the sentences |
|---|---|---|
| Before, in Chrome | 9 for each sentence | 6 and 6 |
| After, in Chrome, Edge and Firefox | 0 | 0 and 0 |

All other requests are the same too: the page's code, 4 data files, the list of Grammar Patterns with questions, and the 6 files of the translator.

- **Chosen:** this page shows Japanese in a font of the device, and loads one file of 25 KB for the Latin letters. The Japanese can look a little different from the rest of the site.
- **Rejected:** loading all 124 files each time. That is 5.5 MB more.

## What was checked, and how

| Check | Chrome | Edge | Firefox (Playwright build) | Safari, phone |
|---|---|---|---|---|
| All 40 sentences with the real translator | yes | yes | yes | **no** |
| Every state at 1280, 390 and 320 px: nothing is cut off or scrolls sideways | yes | yes | yes | **no** |
| Keyboard: order, visible focus, focus after an answer, a failure and the download | yes | yes | yes | **no** |
| From Practise to Say It and back: the sentence is still there | yes | yes | yes | **no** |
| A failed download, then Try again | yes | yes | yes | **no** |
| A second visit downloads nothing | yes | yes | yes | **no** |

The size check also named the progress bar at each width: its fill is wider than its box on purpose and the box hides the rest, so this is no fault.

The accessibility tree has the headings, names, states and the status message, but no real screen reader read the page. On a phone, the 343 MB of memory that the translator needs is still a risk.

## Steps for the owner

### On this computer

1. In the project folder, on the branch with this page: `npm ci`, `npm run build`, then `npx next start`.
2. Open `http://localhost:3000/resources` and choose **How do I say…?**.
3. Press an example, then **Download (38 MB)**.
4. Type 3 sentences of your own. Look at the Japanese, "How it is built" and the choices.
5. Press **Practise**, then go back. Your sentence must still be there.
6. Close the tab and open the page again. A new sentence must not ask for the download.
7. If you use a screen reader, do steps 3 and 4 with it.

### On an Android phone, by cable

1. On the phone, turn on USB debugging (Developer options) and connect the cable.
2. In Chrome on the computer, open `chrome://inspect/#devices`, choose **Port forwarding**, add port `3000` to `localhost:3000` and turn it on.
3. In Chrome on the phone, open `http://localhost:3000/how-do-i-say` and do steps 3 to 6 above.

### In Safari on an iPhone or a Mac, by Wi-Fi

1. On the computer, run `ipconfig` and note the IPv4 address, for example `192.168.1.20`. If Windows asks, allow private networks only.
2. In Safari, open `http://192.168.1.20:3000/how-do-i-say` and do steps 3 to 5 above.
3. This address has no https, so Safari does not keep the download. Step 6 can be tried there only on the real site.

Write down the device, its system version, and whether the page reloads by itself: then the phone probably has too little memory. Stop the server with Ctrl+C.
