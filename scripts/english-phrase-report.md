# How do I say…?: the English phrases of the Grammar Patterns

Written by scripts/english-phrases.mjs. Do not edit by hand. The rules of the list are in [english-phrase-list.mjs](english-phrase-list.mjs).

Phrases on the site: 321. Links from a phrase to a Grammar Pattern: 841, failed and dropped: 191. Tests for lost grammar: 76, on the site: 32, failed the AI check: 39. Without a result, so not on the site: 0. No native speaker checked the verdicts.

| Level | Grammar Patterns | With a phrase | Without, by rule 2 | Without, because the links failed |
|---|---|---|---|---|
| N5 | 81 | 57 | 24 | 0 |
| N4 | 98 | 86 | 11 | 1 |
| N3 | 101 | 96 | 0 | 5 |
| N2 | 123 | 97 | 2 | 24 |
| N1 | 123 | 92 | 9 | 22 |

## The trial

Before the check, the same AI judged 32 planted links and tests (english-phrase-planted.mjs). It refused 23 of the 23 false ones and passed 8 of the 9 good ones.

- Refused, but planted as good: sure “I don't know if it is true or not.” → test. The common patterns 〜ても〜なくても (勝っても勝たなくても), 〜ても〜ても (勝っても負けても) and 〜ようが〜まいが are missing.

## Tests for lost grammar

Of the Tatoeba pairs with the phrase, the share whose Japanese has none of the texts. More than 10%, and the phrase gives no warning.

| Example | Pairs | Without the texts | AI check | On the site |
|---|---|---|---|---|
| I have to return this book tomorrow. | 1072 | 149 (13.9%) | passed | no |
| She must have forgotten our meeting. | 57 | 6 (10.5%) | passed | no |
| You don't have to come tomorrow. | 247 | 11 (4.5%) | passed | yes |
| You must not smoke in this room. | 53 | 4 (7.5%) | passed | yes |
| We should have left earlier. | 102 | 0 (0.0%) | english: "should have" can also express expectation, as in "We should have arrived by now" (もう着いているはずだ), which has no regret and is not matched because plain はずだ is missing. **Allowed by the owner on 28 December 2026: the refusal names "We should have arrived by now", and the phrase leaves out "by now".** | yes |
| You shouldn't have said that. | 13 | 4 (30.8%) | japanese: The common ダメ in katakana (そんなこと言っちゃダメだよ) and ことはなかった (言うことはなかった) are missing. | no |
| You had better stay home today. | 189 | 5 (2.6%) | passed | yes |
| It's okay to eat in this room. | 65 | 0 (0.0%) | passed | yes |
| All you have to do is push this button. | 19 | 4 (21.1%) | english, japanese: "just have to" often means "simply must", as in "You just have to practise every day", and the direct なければならない, ないといけない and ほかない are not in the texts. | no |
| Please don't open the window. | 86 | 0 (0.0%) | passed | yes |
| Let's go to the beach. | 794 | 17 (2.1%) | english: "Let us know if you need anything" asks to be told and is not a suggestion, so a right translation such as 何かあれば教えてね has none of the texts. | no |
| Shall we take a break? | 76 | 1 (1.3%) | passed | yes |
| I couldn't help laughing. | 63 | 5 (7.9%) | japanese: "can't help but" is commonly said with 〜しかない, as in 笑うしかない or 同意するしかなかった, and しか is not in the texts. | no |
| I was able to catch the last train. | 343 | 22 (6.4%) | english: "was able to catch the last train" and "won't be able to make it" are rightly 終電に間に合った and 間に合わない, with nothing for "able to". | no |
| It might rain tomorrow. | 621 | 91 (14.7%) | english: in "any idea where Tom might be hiding", "might" is normally dropped, as in トムがどこに隠れているか分かる？. | no |
| He will probably come late. | 185 | 15 (8.1%) | english: "I guess I'll stay a while" is a soft decision, not a guess, so しばらくいることにするよ is right and has none of the texts. | no |
| We had no choice but to go home. | 47 | 4 (8.5%) | japanese: 〜でないと／じゃないと…ない is missing, as in 自分のベッドじゃないと眠れない, and so are しょうがない and どうしようもない for "no choice". | no |
| This book is easy to read. | 130 | 12 (9.2%) | japanese: やさしい written in kana is missing, as in フランス語を習得するのはやさしくない. | no |
| His writing is hard to read. | 197 | 7 (3.6%) | japanese: the past なかった is missing although ない is listed, as in 昨夜は蒸し暑くてなかなか寝付けなかった. | no |
| I want you to come to my party. | 266 | 32 (12.0%) | japanese: たく is missing, so 誰にも知られたくなかった for "didn't want anyone to know" gets a wrong warning. | no |
| I want to buy a new bike. | 2519 | 97 (3.9%) | japanese: the casual invitation 〜ない？ is missing, as in 帰りに一杯飲みに行かない？ for "Want to grab a drink". | no |
| I wish I had bought it. | 64 | 2 (3.1%) | japanese: the regret forms 〜んじゃなかった and 〜んだった are missing, as in 仕事に行くんじゃなかった and もっと勉強しておくんだった. | no |
| I am thinking of changing my job. | 43 | 1 (2.3%) | passed | yes |
| I decided to quit my job. | 221 | 1 (0.5%) | passed | yes |
| He tried to open the door. | 356 | 40 (11.2%) | english: In "It is no use trying to persuade him", "trying to" adds almost nothing, so the right translation 彼を説得しても無駄だ has nothing for it. | no |
| Have you ever been to Japan? | 350 | 19 (5.4%) | passed | yes |
| I have never eaten sushi. | 311 | 8 (2.6%) | passed | yes |
| I have just arrived at the station. | 136 | 13 (9.6%) | english: In "she'd just shut up", the words mean "if she would only be quiet" (黙っていれば), not a recently finished action. | no |
| I was about to go out. | 18 | 0 (0.0%) | passed | yes |
| He does nothing but play games. | 26 | 2 (7.7%) | passed | yes |
| Wash your hands before you eat. | 502 | 47 (9.4%) | japanese: The conditional 〜ば is missing, as in 何度言えば分かるの for "how many times ... before you understand", though its twin たら is listed. | no |
| Eat your soup before it gets cold. | 13 | 0 (0.0%) | passed | yes |
| I took a shower after dinner. | 405 | 14 (3.5%) | japanese: 〜の末(に) is missing, as in 長い闘病の末に亡くなった for "after having fought against his illness for a long time". | no |
| I have been busy ever since I changed jobs. | 17 | 0 (0.0%) | passed | yes |
| I will wait until you come back. | 353 | 12 (3.4%) | japanese: The particle に is missing, as in 会議は来週に延期された for "put off until next week". | no |
| I listen to music while studying. | 65 | 1 (1.5%) | passed | yes |
| Every time I see him, he is reading. | 98 | 3 (3.1%) | passed | yes |
| As soon as I got home, it started to rain. | 193 | 11 (5.7%) | passed | yes |
| I will go even if it rains. | 267 | 12 (4.5%) | passed | yes |
| You can stay as long as you are quiet. | 57 | 4 (7.0%) | english, japanese: In "for as long as ten minutes / a month" the words stress a length of time and are not a condition, and the usual way to say this, も (10分も, 1か月も), is not in the texts. | no |
| I won't go unless you come with me. | 43 | 1 (2.3%) | passed | yes |
| I don't know if he will come. | 312 | 8 (2.6%) | passed | yes |
| I wonder what she is doing. | 163 | 3 (1.8%) | english: "I was wondering if you'd like to..." is a polite invitation, so a right translation such as 明日、一緒に夕食を食べない？ has nothing for "I was wondering". | no |
| The more I study, the more I forget. | 32 | 0 (0.0%) | passed | yes |
| If it rains, we will stay home. | 1434 | 14 (1.0%) | passed | yes |
| The game was cancelled because of rain. | 194 | 3 (1.5%) | english: In "Tom is due to come at noon" the words mean "is scheduled to" (予定), not a cause, so a right translation has no word for a reason. | no |
| Thanks to you, I passed the exam. | 19 | 0 (0.0%) | english, japanese: In "Give my thanks to your son" the word "thanks" is a noun for gratitude and not "because of", and the direct word お礼 (お礼を伝えてください) is not in the texts. | no |
| I can't go because I'm busy. | 293 | 0 (0.0%) | passed | yes |
| I work hard in order to buy a house. | 72 | 1 (1.4%) | passed | yes |
| Speak louder so that everyone can hear you. | 30 | 0 (0.0%) | passed | yes |
| Although he is young, he is very wise. | 168 | 6 (3.6%) | japanese: "In spite of myself" is normally 思わず (also つい), which is missing, so 彼女は思わず微笑んだ would get a wrong warning. | no |
| I like dogs, but my wife likes cats. | 1306 | 4 (0.3%) | passed | yes |
| He is not so much a teacher as a friend. | 6 | 0 (0.0%) | passed | yes |
| I drank tea instead of coffee. | 46 | 0 (0.0%) | japanese: "In return for" is commonly お返しに or 見返りに, and neither お返し nor 見返り is in the texts. | no |
| Anyone can join regardless of age. | 3 | 1 (33.3%) | passed | no |
| He left without saying goodbye. | 137 | 18 (13.1%) | passed | no |
| I can't live without you. | 118 | 5 (4.2%) | passed | yes |
| He talks as if he knew everything. | 89 | 5 (5.6%) | japanese: 感じ (夢を見ている感じがした) and たげ (文句を言いたげに) are common, direct ways to say "as if" and are missing. | no |
| It seems that he is busy. | 526 | 30 (5.7%) | english: In "can't seem to", as in "I can't seem to sleep", the words only soften the statement, and a right translation such as なかなか眠れない has nothing for them. | no |
| That cloud looks like a fish. | 231 | 24 (10.4%) | japanese: まるで is missing, so the natural 眠っている子どもはまるで天使だ would get a wrong warning. | no |
| I hear that he is getting married. | 127 | 3 (2.4%) | japanese: The humble form 伺う is missing, as in ピアノを弾かれると伺いました for "I hear that you play the piano". | no |
| According to the news, it will snow tomorrow. | 33 | 4 (12.1%) | passed | no |
| He pretended to be asleep. | 47 | 8 (17.0%) | japanese: 知らんぷり ("pretended not to know") does not match ふり, and 狸寝入り ("pretended to be asleep") is also missing. | no |
| This coffee is too hot. | 619 | 50 (8.1%) | passed | yes |
| I was so tired that I could not walk. | 165 | 1 (0.6%) | english: In "He hasn't said so explicitly ... that I was lying" and "so selfish ... like that", the words are not the "so ... that" result pattern. | no |
| He is not as tall as his brother. | 113 | 4 (3.5%) | passed | yes |
| Compared to last year, this winter is warm. | 30 | 1 (3.3%) | japanese: 喩える, the usual kanji for "compared to sleep", is missing, and so is 照らし合わせる for comparing answers. | no |
| She is taller than me. | 1068 | 121 (11.3%) | japanese: も (500人もの学生) and 少なくとも are missing for "no fewer than". | no |
| She speaks not only English but also French. | 21 | 2 (9.5%) | japanese: ただの〜ではない (ただのペンじゃない) and 単に〜ではない are missing for "not just". | no |
| I only have a hundred yen. | 520 | 46 (8.8%) | japanese: つい is missing for "only recently" (つい最近), and でも is missing for "even if only 5 cm" (5センチでもいいから). | no |
| Everyone came except Tom. | 62 | 0 (0.0%) | english: In "poles apart from", the words mean "very different from", not "except". | no |
| He can't even write his name. | 79 | 9 (11.4%) | passed | no |
| Even a child can do it. | 161 | 18 (11.2%) | english, japanese: In "The odds are even" the word means equal (五分五分), so nothing says "even"; and for "even further" the common ますます, もっと, 一段と and the kanji 更に and 一層 are missing. | no |
| I don't understand French at all. | 119 | 0 (0.0%) | passed | yes |
| The rich are not always happy. | 99 | 3 (3.0%) | english, japanese: In "It's not that simple" the word "that" means "so" (そんなに簡単ではありません), not わけではない; and for "does not mean" the common polite という意味ではありません and 意味しません are missing. | no |
| Nobody knows the truth. | 505 | 11 (2.2%) | japanese: The plain past negative なかった is missing, so a right translation such as 両首相には共通点が全くなかった for "had nothing in common" gets a wrong warning. | no |

## Links that failed

| Example | Grammar Pattern | Reason |
|---|---|---|
| I have to return this book tomorrow. | zu-ni-wa-sumanai-nai-de-wa-sumanai | 返さずにはすまない says one cannot get away without returning it, under social or moral pressure, which is unnatural for simply having to return a book tomorrow. |
| You must finish this work by Friday. | ni-chigai-nai | に違いない expresses a confident guess, not the obligation to finish the work. |
| You must finish this work by Friday. | zu-ni-wa-sumanai-nai-de-wa-sumanai | 終えずにはすまない says one cannot get away without finishing, which is unnatural for telling someone to meet a Friday deadline. |
| He must be tired after the long trip. | nakereba-naranai-nakute-wa-ikenai | なければならない expresses obligation, so it would say he is required to be tired, not that he surely is. |
| She must have forgotten our meeting. | hazu-da | 忘れたはずだ says she is expected to have forgotten, not the speaker's guess that she must have forgotten. |
| You don't have to come tomorrow. | ni-wa-ataranai | には当たらない says something does not merit a reaction such as surprise or praise, so 来るには当たらない is not said for not having to come. |
| You must not smoke in this room. | mono-de-wa-nai | ものではない gives general moral advice about how one should behave, not a ban on smoking in this particular room. |
| You must not smoke in this room. | wake-ni-wa-ikanai | わけにはいかない says the speaker cannot very well do something, so it does not forbid the listener to smoke. |
| We are supposed to take off our shoes here. | hazu-da | 脱ぐはずだ says we can be expected to take off our shoes, a prediction and not a rule we must follow. |
| You shouldn't have said that. | mono-de-wa-nai | 〜ものではない states a general rule of conduct, not that a specific past act was a mistake, and 言うものではなかった is not natural for this. |
| You should see a doctor. | mono-da | 医者に行くものだ states a general social norm or a nostalgic habit, not advice to one person to see a doctor. |
| You should see a doctor. | hazu-da | 医者に行くはずだ says the person is expected to see a doctor, not that they are advised to. |
| You had better stay home today. | nai-to-ikenai-nakucha | 家にいないといけない says you must stay home, an obligation, not the advice of "had better". |
| Why don't you ask your teacher? | masen-ka | 先生に聞きませんか is an invitation to ask the teacher, not the advice "why don't you ask". |
| On a hot day, nothing beats a cold beer. | ni-koshita-koto-wa-nai | 〜に越したことはない says something is preferable to be safe, so no native speaker would use it to praise a cold beer on a hot day. |
| Please don't open the window. | na-prohibition | 窓を開けるな is a harsh order not to open the window, not the polite request "please don't". |
| Please close the door. | o-kudasai | 〜をください asks to be given a thing and cannot ask someone to close the door. |
| Please close the door. | naide-kudasai | 閉めないでください asks someone not to close the door, the opposite of the sentence. |
| Would you like to have dinner with me? | tai | 〜たいですか asks about the listener's desire and does not work as a natural invitation to dinner. |
| I'll have the fish. | koto-ni-suru | 〜ことにする states a decision to do an action, and is not what one says to order the fish. |
| Please give me some water. | te-kudasai | 〜てください asks someone to do an action, while asking for water itself needs 水をください. |
| Please give me some water. | te-kureru | 〜てくれる is for doing an action as a favour, while giving water itself is plain くれる, not a て-form plus くれる. |
| My mother told me to clean my room. | te-morau | 〜てもらう means I get someone to do something, not that my mother ordered me to do it. |
| I couldn't help laughing. | te-tamaranai | 〜てたまらない marks an unbearable feeling or desire, and 笑ってたまらない is not said for being unable to stop laughing. |
| I couldn't help laughing. | zaru-o-enai | 笑わざるを得なかった says circumstances forced me to laugh, not that the laughter came out uncontrollably. |
| I can't afford to waste time. | kaneru | 〜かねる politely declines or expresses reluctance, and 時間を無駄にしかねる is not said for being unable to afford wasting time. |
| I can't afford to waste time. | you-ga-nai | 〜ようがない says there is no means of wasting time, not that I cannot afford to waste it. |
| It is impossible to finish it today. | gatai | 〜がたい expresses psychological difficulty with verbs like 信じる, and 終えがたい is not said for a task that cannot be finished today. |
| I can't swim. | kaneru | 〜かねる is a polite refusal or reluctance, and 泳ぎかねる does not express lacking the ability to swim. |
| I can't swim. | uru-enai | 〜得ない expresses that something is not possible, and 泳ぎ得ない is not said for a person lacking the skill to swim. |
| I can't swim. | kiru-kirenai | 泳ぎ切れない means being unable to swim the whole distance, not being unable to swim. |
| I was able to catch the last train. | uru-enai | 〜得る expresses theoretical possibility, and no native speaker uses it for having managed to catch a train. |
| She can speak three languages. | te-mo-ii | 〜てもいい gives permission to speak three languages, not the ability to speak them. |
| She can speak three languages. | uru-enai | 〜得る expresses possibility, and 三か国語を話し得る is not said for a person's language ability. |
| It might rain tomorrow. | darou | 〜だろう says it will probably rain, which is a stronger claim than that it might rain. |
| It might rain tomorrow. | deshou | 〜でしょう says it will probably rain, which is a stronger claim than that it might rain. |
| He will probably come late. | kamo-shirenai | かもしれない only says something is possible ("might"), which is clearly weaker than "probably". |
| It is unlikely to rain today. | hazu-ga-nai | 降るはずがない says it cannot possibly rain, which is much stronger than "unlikely to". |
| I was made to wait for an hour. | nakereba-naranai-nakute-wa-ikenai | 待たなければならなかった only says "I had to wait" and loses the meaning that someone made me do it. |
| His writing is hard to read. | gatai | がたい is for things that are emotionally or mentally hard to do, so no native speaker says 読みがたい about messy handwriting. |
| His writing is hard to read. | koto-ga-dekiru | Even in the negative, 読むことができない says the writing cannot be read at all, not that it is hard to read. |
| My sister is good at tennis. | ni-kakete-wa | にかけては only means "when it comes to" and does not itself say "good at", so a separate statement of skill is still needed. |
| I want you to come to my party. | te-morau | 〜てもらう only says that one gets someone to do something, and the wish needs 〜てもらいたい. |
| I want you to come to my party. | tai | 〜たい expresses the speaker's wish to do something himself, so 来たい would mean that I want to come. |
| I want to buy a new bike. | you-to-omou | 〜(よ)うと思う states a plan to buy the bike, not the desire to buy it. |
| I want to buy a new bike. | tagaru | 〜たがる describes the wishes of a third person and cannot state the speaker's own present wish. |
| I want to buy a new bike. | te-tamaranai | 〜てたまらない says the feeling is unbearable, which turns a plain 'want to' into 'am dying to'. |
| I want to buy a new bike. | you-ni-mo-nai | 〜(よ)うにも〜ない says that one cannot do it despite trying, not simply that one wants to. |
| I want a new camera. | tai | 〜たい means wanting to do an action, while wanting a thing such as a camera is 〜がほしい. |
| I want a new camera. | tagaru | 〜たがる is for another person's wish to do an action, not for the speaker's own wish for a thing. |
| I wish I were rich. | masu-you-ni | 〜ますように is a prayer for something that may still come true, not a wish contrary to present fact. |
| I wish I were rich. | te-hoshii | 〜てほしい asks for someone else to do something and cannot express 'I wish I were rich'. |
| I wish I were rich. | mono-nara | 〜ものなら only makes an 'if it were possible' condition and does not itself say 'I wish'. |
| I am going to study abroad next year. | koto-ni-suru | 〜ことにする expresses the act of deciding, not an existing plan to study abroad. |
| I decided to quit my job. | koto-ni-naru | 〜ことになる presents the decision as made by others or by circumstances, not as the speaker's own decision. |
| I decided to quit my job. | you-to-omou | 〜(よ)うと思う says only that one is thinking of quitting, not that one has decided to. |
| Make sure to lock the door. | koto-ni-shite-iru | 〜ことにしている describes one's own established habit and cannot tell someone to make sure to lock the door. |
| He tried to open the door. | you-ni-suru | 〜ようにする means making sure or making a habit of opening the door, not a single attempt to open it. |
| He tried to open the door. | te-miru | 開けてみた means that he actually opened the door to see what would happen, not that he attempted to open it. |
| This film will definitely make you cry. | hazu-da | 〜はずだ gives a reasoned expectation ('should'), not the firm assurance of 'will definitely'. |
| I have never eaten sushi. | mada-te-inai | まだ食べていない says "have not eaten yet", not the lifetime "have never eaten", which needs 食べたことがない. |
| The plane is about to take off. | kakeru | 離陸しかけている says the take-off has already begun or is half-done, not that the plane is about to take off. |
| The plane is about to take off. | n-bakari | 〜んばかり means "as if about to" in a figurative or exaggerated way, so 離陸せんばかり does not say that a plane is really about to take off. |
| It started to rain. | kakeru | 雨が降りかけた suggests that it nearly rained or started and broke off, not simply that it started to rain. |
| She kept talking for two hours. | te-bakari-iru | 話してばかりいる criticises someone for doing nothing but talk, and does not say that she talked on without stopping for two hours. |
| She kept talking for two hours. | te-iku | 話していく means going on from now into the future or talking before leaving, not having kept talking for two hours. |
| She kept talking for two hours. | nuku | 話し抜く means persevering to the very end of something hard, not simply keeping on talking for two hours. |
| He does nothing but play games. | zukume | 〜ずくめ attaches to set nouns such as 黒 or いいこと, and no native speaker says ゲームずくめ for doing nothing but playing games. |
| I ended up buying both. | shimatsu-da | 両方買う始末だ condemns a disgraceful outcome after a run of bad events, while the sentence only says that I ended up buying both. |
| I ended up buying both. | ageku | 〜あげく marks the long process before the result, so 買ったあげく says "after buying both", not "ended up buying both". |
| I ended up buying both. | sue-ni | 〜末に marks the long process before the result, so 買った末に says "after buying both", not "ended up buying both". |
| Wash your hands before you eat. | uchi-ni | 食べないうちに手を洗う means washing before a state changes or a chance is lost, not simply washing before eating. |
| Wash your hands before you eat. | ni-sakidatte | に先立って introduces preparation for a major event or procedure, so no native speaker would use it for washing hands before a meal. |
| I took a shower after dinner. | tara | たら with a past main clause cannot express the speaker's own deliberate next action, so 夕食を食べたらシャワーを浴びた is unnatural. |
| I took a shower after dinner. | ue-de | 上で means doing something as a necessary basis for the next step, which does not fit dinner and then a shower. |
| I have been busy ever since I changed jobs. | kiri | きり means that nothing further happened after the action, so 転職したきり忙しい does not say 'busy ever since'. |
| It has been ten years since we met. | kara-reason | 'since' in the first sentence marks the time that has passed, but this から gives a reason. |
| I will wait until you come back. | te-hajimete | てはじめて means 'only after', so it would say the waiting starts once you come back. |
| I will wait until you come back. | te-kara-de-nai-to | てからでないと means something is impossible unless you come back first, not that I wait up to that time. |
| Someone called while I was out. | saichuu-ni | 最中に needs an activity in full progress, so it is unnatural for the mere state of being out. |
| He is strict but kind at the same time. | nagara | this ながら joins two simultaneous actions, but 'strict' and 'kind' are qualities, not actions. |
| Every time I see him, he is reading. | goto-ni | ごとに marks regular intervals or gradual change with each occurrence, so 会うごとに本を読んでいる is unnatural for 'every time I see him'. |
| I lived in Kyoto when I was a child. | tara | 子供だったら means "if I were a child", not "when I was a child" as a past period. |
| I lived in Kyoto when I was a child. | to | 子供だと means "if one is a child" and cannot set a single past period of life. |
| I lived in Kyoto when I was a child. | tara-ta | 〜たら〜た tells of an event or discovery after an action, not of a state during childhood. |
| I lived in Kyoto when I was a child. | sai-ni | 〜際に is for particular occasions or procedures, so 子供の際に is not said for a period of life. |
| As soon as I clean the room, it gets dirty again. | to | 掃除すると alone says that cleaning makes the room dirty and does not express "as soon as". |
| As soon as I got home, it started to rain. | shidai | 〜次第 cannot be followed by a past event such as "it started to rain". |
| As soon as I got home, it started to rain. | ka-to-omottara-ka-to-omou-to | 〜かと思ったら is for things the speaker observes, not for the speaker's own action of getting home. |
| As soon as I got home, it started to rain. | nari | 〜なり needs the same subject in both clauses, but here "I" got home and the rain started. |
| He left right after dinner. | ta-bakari | 〜たばかり says that someone has just done something, not that he left right after dinner. |
| The phone rang just as I was going out. | ka-to-omottara-ka-to-omou-to | 〜かと思ったら is for one observed event quickly following another, not for the speaker being about to go out. |
| I sometimes eat breakfast at a cafe. | tari-tari-suru | 〜たり〜たりする lists sample or alternating actions, not how often one single action happens. |
| I used to play in this park as a child. | kke | 〜っけ asks for or tries to recall a fact and does not state a past habit. |
| It takes about ten minutes. | goro | 〜ごろ marks a point in time, so 十分ごろ cannot mean a length of about ten minutes. |
| The shop is open from nine to five. | kara-ni-kakete | 〜から〜にかけて gives a vague span in which something occurs, not exact opening hours from nine to five. |
| It rained all day. | ni-watatte | 〜にわたって stresses a long or wide span, so 一日にわたって雨が降った is not natural for "all day". |
| The work was done over a period of three years. | kara-ni-kakete | 〜から〜にかけて needs a start point and an end point, so it cannot express a length of time such as "over a period of three years". |
| I will go even if it rains. | ta-tokoro-de | 〜たところで says the action would be useless or change nothing, so 雨が降ったところで行く is unnatural for a firm intention to go. |
| What if it rains tomorrow? | tara-dou | 〜たらどう in this meaning suggests that someone do something, while "What if it rains" asks what happens in a possible situation. |
| Assuming that he is right, what should we do? | to-shite-mo | 〜としても means "even if he is right", a concession, not the plain assumption "assuming that he is right". |
| I don't know if he will come. | you-ga-mai-ga-you-to-mai-to | 〜(よ)うが〜まいが means "regardless of whether he comes", not that the speaker does not know if he will come. |
| If I were to tell him, he would be furious. | to-shite-mo | 〜としても means "even if I told him", which does not express the plain condition whose result is his fury. |
| If it rains, we will stay home. | to | 〜と cannot lead into the speaker's intention, so 雨が降ると家にいます sounds like a habitual or automatic result, not a plan for this occasion. |
| Just because he is rich doesn't mean he is happy. | bakari-ni | 〜ばかりに gives the actual cause of a bad result, so it cannot say that being rich "doesn't mean" he is happy. |
| It is because I love you that I say this. | dake-atte-dake-ni | 〜だけあって / 〜だけに says a result is fitting for someone's status or quality, not that love is the very reason I say this. |
| The game was cancelled because of rain. | okage-de | 〜おかげで expresses gratitude for a good result, so with a game cancelled by rain it sounds thankful or sarcastic. |
| Maybe because of the heat, I have no appetite. | kara-reason | 〜から states the heat as a definite reason and loses the uncertainty of "maybe". |
| No wonder he is tired. | dake-no-koto-wa-aru | 〜だけのことはある praises something as living up to its reputation or effort, so 疲れているだけのことはある does not say "no wonder he is tired". |
| The thing is, I don't have any money. | kara-reason | 〜から marks a reason for something else, so お金がないから says "because I have no money", not "the thing is, I have no money". |
| The thing is, I don't have any money. | ka-to-iu-to | 〜かというと raises a question in order to answer it, and cannot present "I don't have any money" as an explanation. |
| I work hard in order to buy a house. | noni-purpose | Purpose 〜のに needs a predicate of use, time, cost or need, so 家を買うのに一生懸命働く is unnatural. |
| Speak louder so that everyone can hear you. | tame-ni | 〜ために needs a purpose the same subject controls, so みんなに聞こえるために大きな声で話す is wrong and ように is required. |
| It takes an hour to get to the airport. | tame-ni | 〜ために marks a deliberate goal, so 空港に行くために1時間かかる is unnatural and のに is needed for time required. |
| Although he is young, he is very wise. | kuse-ni | くせに adds scorn or reproach, but the sentence praises a young man for being wise. |
| Although he is young, he is very wise. | to-itte-mo | 若いといっても plays down how young he is ('young, but not that young') and does not concede a fact before praising his wisdom. |
| I like dogs, but my wife likes cats. | noni-although | のに adds surprise or complaint that the wife likes cats, while the sentence is only a neutral contrast. |
| My brother is tall, whereas I am short. | hanmen | 反面 contrasts two sides of one and the same thing, not two different people such as my brother and me. |
| I walked rather than taking the bus. | yori | より alone only marks a standard of comparison, so バスに乗るより歩いた does not naturally say that I walked instead of taking the bus. |
| I walked rather than taking the bus. | to-iu-yori | というより corrects how something is described, not which of two actions was actually done. |
| I walked rather than taking the bus. | kurai-nara-gurai-nara | くらいなら rejects a hated option in favour of a preference or intention, so it does not fit a plain report that I walked. |
| I drank tea instead of coffee. | ni-kawatte | に代わって is for taking over a role or acting for someone, so コーヒーに代わってお茶を飲んだ is unnatural for a choice of drink. |
| He cannot read English, let alone speak it. | dokoro-de-wa-nai | どころではない means one is in no position to do something, not 'let alone' adding a harder ability. |
| Anyone can join regardless of age. | mo-kamawazu | もかまわず means someone acts without caring about something, not that a rule applies equally to all ages. |
| Anyone can join regardless of age. | wa-tomokaku | 年齢はともかく sets the topic of age aside for now and does not say that people of any age can join. |
| He left without saying goodbye. | nakushite-wa | 〜なくして(は) marks an essential condition without which something is impossible, so it cannot say that he simply left without saying goodbye. |
| He talks as if he knew everything. | sou-da-appearance | 知っていそうだ says he looks likely to know, not that he talks as if he knew everything when he does not. |
| This cake looks delicious. | ge | 〜げ describes a person's feelings or air, so no native speaker would say おいしげ of a cake. |
| That cloud looks like a fish. | rashii | 魚らしい in this meaning says the cloud is apparently a fish, not that it resembles one. |
| According to the news, it will snow tomorrow. | ni-shitagatte | 〜に従って means following a rule or instruction, so it cannot mark the news as a source of information. |
| According to the news, it will snow tomorrow. | ni-oujite | 〜に応じて means varying in response to something, so it cannot mark the news as a source of information. |
| According to the news, it will snow tomorrow. | ni-iwasereba | 〜に言わせれば introduces a person's own opinion, not a factual report such as a weather forecast from the news. |
| He said that he was tired. | sou-da-hearsay | 〜そうだ reports what the speaker has heard, so 疲れていたそうだ means "I heard he was tired", not "he said that he was tired". |
| He talked so much that I got tired. | amari-ni | 〜あまり gives an excess of one's own feeling or state as the cause, so 彼が話すあまり私は疲れた is not something a native speaker would say. |
| The view was beautiful beyond words. | kagiri-da | 〜かぎりだ states the speaker's own emotion (うれしいかぎりだ), not a quality of a thing such as how beautiful a view was. |
| It was the height of luxury. | no-itari | 〜の至り is limited to set phrases such as 光栄の至り and 若気の至り, and 贅沢の至り is not said for "the height of luxury". |
| What a beautiful flower! | mono-da | 花は美しいものだ says that flowers are by nature beautiful, not "What a beautiful flower!" about the one in front of you. |
| What a beautiful flower! | to-wa | 〜とは shows surprise at an unexpected fact ("to think that..."), not admiration of a beautiful flower. |
| Nothing is as important as health. | ni-kagiru | 〜に限る recommends the best choice or action, so 健康に限る does not say that nothing is as important as health. |
| I would rather stay home. | hou-ga-ii | 〜ほうがいい in the meaning "had better; should" gives advice, not the speaker's preference to stay home. |
| She is taller than me. | ni-mo-mashite | 私にもまして背が高い is not said for a plain height comparison, since にもまして means 'even more than' something already notable. |
| She speaks not only English but also French. | mo-saru-koto-nagara | もさることながら weighs an impressive quality against a still more notable one, so it is unnatural for simply listing the languages she speaks. |
| I like both dogs and cats. | to-ii-to-ii | 〜といい〜といい cites example aspects to support an evaluation of something, so 犬といい猫といい好きだ is not said for liking both. |
| It is nothing but a rumour. | bakari | 噂ばかりだ means 'it is all rumours' or 'there are only rumours', not 'it is a mere rumour'. |
| It is nothing but a rumour. | ni-hoka-naranai | 噂にほかならない insists that it is precisely a rumour, and does not play it down as merely a rumour. |
| It is nothing but a rumour. | dake | 噂だけだ means that there is only a rumour and nothing else, not that it is a mere rumour (ただの噂だ). |
| It is nothing but a rumour. | zukume | ずくめ means full of or covered in something, as in 黒ずくめ, and 噂ずくめ cannot say that something is a mere rumour. |
| It is nothing but a rumour. | tada-nomi | ただ噂のみ means that only rumours exist, not that the thing is a mere rumour. |
| I only have a hundred yen. | bakari | 百円ばかり means 'about a hundred yen', not 'only a hundred yen'. |
| Only when I lost my health did I understand its value. | te-koso | てこそ stresses a condition that makes a (usually good) result possible in general, so it is unnatural for a single past realisation, which needs 失ってはじめて. |
| Only when I lost my health did I understand its value. | sae-ba | 〜さえ〜ば means 'as long as' and gives a sufficient condition, so it would say that just losing my health is enough. |
| Everyone came except Tom. | o-oite | をおいて is used with a negative to say there is no one else but X, so トムをおいてみんな来た is not said. |
| Everyone came except Tom. | shika-nai | トムしか来なかった means that only Tom came, which is the opposite of the sentence. |
| I like tea too. | ue-ni | 上に joins two statements as 'besides doing X, also Y', and cannot express the 'too' of お茶も好きだ. |
| I like tea too. | shi | し links clauses or lists reasons, and the 'too' attached to tea must be said with も. |
| He went to Kyoto together with his family. | to-aimatte | と相まって means that factors combine to produce an effect, and cannot say that he went somewhere with his family. |
| He went to Kyoto together with his family. | ni-tomonatte | 〜に伴って means one change or event accompanies another, so it cannot say that he went with his family (家族と一緒に). |
| He can't even write his name. | dani | 〜だに survives only in set literary phrases such as 想像だにしない, and no native speaker says 名前だに書けない. |
| He can't even write his name. | tari-tomo | 〜たりとも needs a minimal quantity such as 一人 or 一日, so it cannot attach to 名前 to say "can't even write his name". |
| He can't even write his name. | made-even | 〜まで marks something extending as far as an extreme case, so 名前まで書けない is not a natural way to say he fails at even the minimum. |
| Even a child can do it. | made-even | 〜まで means the range extends as far as children, so 子供までできる does not say that it is easy enough for even a child (子供でもできる). |
| Even a child can do it. | mo | 〜も in the sense "also" gives 子供もできる, "children can do it too", not "even a child can do it". |
| Many countries, including Japan, took part. | o-kawakiri-ni | 〜を皮切りに says that a series of events began with Japan, not that Japan was among the participants. |
| Many countries, including Japan, took part. | gurumi | 〜ぐるみ means a whole group acting together, as in 家族ぐるみ, and cannot give Japan as one included member. |
| I bought apples, oranges and so on. | de-mo-suggestion | 〜でも softens a suggestion or offer, so it cannot end a list of things that were actually bought. |
| I don't eat meat very often. | hodo-nai | 〜ほど〜ない compares two things ("not as ... as") and does not say that something is not done very often. |
| The rich are not always happy. | nai-koto-wa-nai | 〜ないことはない is a double negative meaning "it is not impossible", so it does not say "not always". |
| He became a doctor. | you-ni-naru | 〜ようになる follows verbs for a change in ability or habit, so becoming a doctor must be 医者になった, not 医者になるようになった. |
| My Japanese is getting better little by little. | ni-tsurete | 〜につれて needs a first change that drives a second one, but "little by little" only says that one change is gradual. |
| I tend to catch colds in winter. | kirai-ga-aru | 〜きらいがある criticizes a bad tendency in behavior or thinking, so 風邪をひくきらいがある is unnatural for catching colds. |
| I tend to catch colds in winter. | ppoi | 〜っぽい cannot say this, because 風邪をひきっぽい is not used and 風邪っぽい means feeling as if one has a cold now. |
| I was bitten by a dog. | ni-yotte-ni-yoru | An everyday passive such as being bitten by a dog takes 犬に, and no native speaker would say 犬によってかまれた. |
| We talked about our future. | ni-kakawaru | 〜にかかわる means that something affects or bears on the future, not that the future is the topic people talked about. |
| We talked about our future. | o-megutte | 〜をめぐって presents the future as an issue of dispute, but the sentence only says that we talked about it. |
| When it comes to cooking, he is the best. | to-kitara | 〜ときたら introduces a complaint, so it clashes with the praise "he is the best". |
| When it comes to cooking, he is the best. | ue-de | 料理の上で彼が一番だ is not natural, since 〜上で means "in the course of doing" or "after doing" and does not set up a topic of skill. |
| When it comes to cooking, he is the best. | jou | 料理上 is not said for a field of skill, since 〜上 attaches to nouns like 法律 or 健康 to give a standpoint or reason. |
| When it comes to cooking, he is the best. | tomo-naru-to-tomo-nareba | 〜ともなると means that a high level or special stage is reached, so 料理ともなると does not say "on the topic of cooking" as 〜のこととなると does. |
| Judging from his accent, he is from Osaka. | jou | 〜上 cannot mark evidence for a guess, so 訛り上 is not said for "judging from his accent" (〜からすると is needed). |
| Judging from his accent, he is from Osaka. | ni-sureba-ni-shitara | 〜にすれば takes a person whose feelings or viewpoint are given, so it cannot mark an accent as evidence for a guess. |
| He works as a doctor. | o-to-shite | 〜を〜として means treating A as B and needs an object, while "works as a doctor" is just 医者として働く. |
| What does this word mean? | to-wa | 〜とは in this meaning expresses surprise at a fact and does not ask what a word means. |
| This film is based on a true story. | o-fumaete | 〜を踏まえて means taking facts into account before acting or deciding, so it does not say that a film is based on a true story (〜に基づいて). |
| Please act in accordance with the rules. | ni-oujite | 〜に応じて means varying to suit a condition, so 規則に応じて does not say to obey the rules (〜に従って). |
| Do it as I told you. | dake-atte-dake-ni | 〜だけあって / 〜だけに gives a reason that fits a result and does not mean doing something as one was told (〜とおりに). |
| It depends on the weather. | you-ni-yotte-wa | 〜ようによっては attaches to a verb to mean "depending on how one does it", so it cannot say that something depends on the weather. |
| I met my wife through my work. | ni-yotte-ni-yoru | 仕事によって妻と出会った is unnatural, since meeting someone through work needs 〜を通じて or 〜で. |
| I go to school by bus. | ni-yotte-ni-yoru | バスによって学校に行く is not said for everyday transport, which needs バスで. |
| I go to school by bus. | o-motte | 〜をもって is a formal marker of means or time limits and is never used for riding a bus to school. |
| His way of thinking is childish. | teki | 〜的 does not attach to 子供 to say "childish"; native speakers say 子供っぽい, 子供じみた or 幼稚な, not 子供的. |
| We tried to save him, but to no avail. | ta-tokoro-de | 〜たところで says that even if one did something it would be no use, so it cannot report a real past attempt that failed. |
