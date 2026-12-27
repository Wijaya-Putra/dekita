# How do I say…?: the AI check of the meanings

Written by scripts/meanings-check.mjs. Do not edit by hand.

The list has 265 English words, in 309 places of a sentence, with 677 meanings. Passed: 677. Not passed: 0.

The AI sees the Japanese word, its label, the other meanings beside it, and one or two sentences that the code of the site built. It does not see every sentence that a learner can type. No native speaker checked its verdicts.

## Planted faults

False meanings were put in on purpose, between real ones: 22 of 22 were found. Of 12 good ones, 1 were refused.

| Meaning | Planted fault | The AI said |
|---|---|---|
| lesson 授業 | none | words: 練習 beside it means practice, not a lesson with a private teacher (that is レッスン). |
| kitchen 居間 | 居間 is a living room | words: 居間 means living room, not the room where you cook, which is 台所. |
| borrow 貸す | 貸す is to lend | words: 貸す means to lend, not to borrow, which is 借りる. |
| hot 暑い | none | ok |
| nail 爪 | labels swapped | words: The labels are swapped, as 爪 is the nail on your finger and 釘 is the metal pin. |
| ride 乗る | wrong particle: それに | japanese: 乗る takes に, so それを乗りたい must be それに乗りたい. |
| sad 悲しい | two meanings with the same label | words, japanese: 悲しい and 悲しげだ have the same label so a learner cannot choose, and 彼は悲しい is unnatural for a third person's feeling. |
| doctor 医者 | none | ok |
| key 鍵 | none | ok |
| ticket 切手 | 切手 is a postage stamp | words: 切手 means a postage stamp, not a train or concert ticket, which is 切符 or チケット. |
| quiet 静かだ | な is missing | japanese: 静か男だ lacks な and must be 静かな男だ. |
| beautiful 美しい | 美しい and 綺麗だ mean the same here | words: The labels 'very nice to look at' and 'good to look at' mean nearly the same, so a learner cannot choose between 美しい and 綺麗だ. |
| wear 脱ぐ | 脱ぐ is to take off | words: 脱ぐ means to take off, not to wear, which is 着る for a shirt or coat. |
| order 順番 | none | ok |
| letter 手紙 | 封筒 and 郵便局 are not letters | words: 封筒 means envelope and 郵便局 means post office, so neither is another way to write 手紙. |
| water 水 | none | ok |
| dog 猫 | 猫 is a cat | words: 猫 means cat, not an animal that barks, which is 犬. |
| miss 恋しい | the sentence is about being late | words: 'Missed the bus' means being too late for it, so miss cannot mean 恋しい in this sentence. |
| run 走る | 走る does not fit a company | words: 'Runs a company' means to manage it, so run cannot mean 走る in this sentence. |
| fire 火事 | none | ok |
| old 古い | 古い is not used for the age of a person | words, japanese: 古い is used for things, not for a person's age, so 彼は古い does not mean "He is old". |
| chicken 鶏肉 | none | ok |
| ask 聞く | wrong particle: 先生に | japanese: 聞く takes に for the person asked, so it must be 先生に聞いた, not 先生を聞いた. |
| station 駅 | none | ok |
| boil 焼く | 焼く is to grill or bake | words: 焼く means to grill, fry or bake, not to cook in hot water, which is ゆでる. |
| light 軽い | wrong labels | words: 軽い means not heavy, not "a lot of light", which is 明るい. |
| spring 春 | 秋 is autumn | words: 秋, given under "also written", means autumn, not spring. |
| leave 出発する | none | ok |
| stop 止まる | broken form | japanese: 彼女は止まる。た。 is broken and should be 彼女は止まった。 |
| cool 涼しい | 涼しい does not fit a person | words, japanese: 涼しい describes weather, air or places, so 彼は涼しい is not said of a person and "He is cool" cannot mean this. |
| mouse ネズミ | いる for an animal | japanese: A mouse is a living animal, so the verb must be います, not あります. |
| sign 看板 | none | ok |
| help 手伝う | none | ok |
| country 国 | nonsense label | words: 国 means a nation, and the label "for vegetables" has nothing to do with it. |

## Meanings that failed

Each was taken out of the list as it stood.

| Meaning | Fault | Reason |
|---|---|---|
| appointment 約束 | words | 予定 means a plan or schedule in general, not an arrangement with a person you will meet. |
| beat 殴る | words | 叩く usually means to hit or slap with an open hand or an object, so it does not fit the label "with the fists". |
| character 性格 | words | "this character" in these sentences is not used in English to mean someone's personality, so 性格 does not fit. |
| chicken 鶏 | words | Uncountable "chicken" in "I like chicken" means the meat, and the bird would need "chickens". |
| chinese 中華料理 | words | 和食 and 日本食 mean Japanese food, not Chinese food. |
| cold 寒い | japanese | 寒い as a feeling cannot be stated plainly of a third person, so 兄は寒い and 彼女は寒い are unnatural; it should be 寒がっている or 寒そうだ. |
| country 国 | japanese | 私は国に住んでいます is not something a native speaker would say, because bare 国 does not work here without a modifier such as この or その. |
| floor 床 | japanese | A floor that is cold to the touch is 冷たい, not 寒い, so この床は寒い is unnatural. |
| french フランス料理 | words | 和食 and 日本食 mean Japanese food and 中国料理 means Chinese food, not French food. |
| gift 贈り物 | japanese | 彼女には贈り物がある does not naturally say that she has a present with her; it suggests there is a present for her, and 贈り物を持っている is needed. |
| hall 廊下 | english | "a long way between rooms" reads as "a great distance between rooms", not as a corridor; "a long, narrow passage between rooms" would be clear. |
| hard 大変だ | words | 厳しい, given as also written, means harsh or severe, not that something takes a lot of effort. |
| heart 胸 | words | English "heart" does not mean the chest, and 胸が痛む here expresses the same feeling as 心が痛む, so the label misleads. |
| hold 押さえる | words | 抑える means to suppress or restrain (a feeling, a cost), not to hold an object so that it does not move. |
| hold 持つ | words | 保持する means to retain or maintain something, not simply to hold it in your hand. |
| hold 持つ | words, japanese | 抱える means to hold in the arms, not in the hand, and "Hold the door" is naturally ドアを押さえて, not ドアを持って. |
| iron アイロン | words | "I need iron" without an article cannot mean the appliance, which would need "an iron". |
| iron 鉄 | words | 鉄分 means iron as a nutrient or iron content, not the metal itself. |
| italian イタリア料理 | words | 和食 and 日本食 mean Japanese food and 中国料理 means Chinese food, not Italian food. |
| japanese 日本料理 | words | 中国料理 means Chinese food, not Japanese food. |
| korean 韓国料理 | words | 和食 and 日本食 mean Japanese food and 中国料理 means Chinese food, not Korean food. |
| lie 横になる | words | "They lied" can only mean that they said something untrue, because the past of "lie" (to rest) is "lay". |
| light 電気 | japanese | 私は電気を見た sounds like seeing electricity, and a native speaker would say 明かりを見た or ライトを見た. |
| mail 郵便 | japanese | 私の郵便を読みましたか is unnatural, because 郵便 is not used as the object of 読む; a native speaker would say 手紙. |
| particle 助詞 | japanese | 「この助詞とは何ですか」 is unnatural because とは asks for the definition of a term and does not fit with この; it should be 「この助詞は何ですか」. |
| particle 粒子 | japanese | 「この粒子とは何ですか」 is unnatural because とは asks for the definition of a term and does not fit with この; it should be 「この粒子は何ですか」. |
| party 政党 | japanese | 政党を後にした is unnatural because 後にする is used for leaving a place, and leaving a political party is 離党する or 党を離れる. |
| period 期間 | words | 時期 means a particular time or stage, not a length of time as the label says. |
| pressure プレッシャー | japanese | プレッシャー in the sense of stress is naturally 大きい or 強い, not 高い. |
| seal シール | words | 封印 means sealing something shut, not a sticker, so it does not fit the label. |
| simple 簡単だ | words, japanese | 簡単な生活 is not something a native speaker says for a simple life, and the label "easy to make" cannot describe a life. |
| spanish スペイン料理 | words | 和食 and 日本食 mean Japanese food and 中国料理 means Chinese food, not Spanish food. |
| speaker 講演者 | words | 話者 and 話し手 mean the person speaking or a speaker of a language, not a person who gives a talk. |
| speaker 講演者 | japanese | 講演者は新しい is unnatural, because 新しい is not used as a predicate like this to say that a person is new. |
| stamp スタンプ | words | スタンプ is the rubber stamp itself or the mark it makes, not ink, and the label does not fit needing or losing one. |
| stop 停止する | japanese | そのことを停止しろ is something no native speaker would say, because そのこと is an abstract matter and not a machine that can be 停止する. |
| sweet 甘い | english | the label "soft, like sugar" is confusing because sugar is not soft, and "soft" also overlaps with "gentle" beside it. |
| take 受け取る | words | 受け止める means to catch, stop or come to terms with something, not to receive a thing that someone gives you. |
| that あの | words | the also-written あれらの is plural and means "those", not singular "that". |
| that その | words | the also-written それらの is plural and means "those", not singular "that". |
| tip 助言 | english | "useful words" reads as useful vocabulary, not as advice; "helpful advice" would be clear. |
