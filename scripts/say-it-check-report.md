# Say It: the AI check of the questions

Written by scripts/say-it-check.mjs. Do not edit by hand. The number of questions for each Grammar Pattern is in [say-it-report.md](say-it-report.md).

## The random sample, and the decision

The rule was written before the first result: all questions need the check when more than 2% of the sample fail, or more than 5% of one JLPT Level. 33 of 350 random questions failed (9.4%), judged by opus. **So all questions need the check.**

| Level | Checked | Failed | |
|---|---|---|---|
| N5 | 70 | 9 | 12.9% |
| N4 | 70 | 7 | 10.0% |
| N3 | 70 | 9 | 12.9% |
| N2 | 70 | 2 | 2.9% |
| N1 | 70 | 6 | 8.6% |

Faults of the sample; a question can have more than one: pattern 14, english 8, words 7, reading 5, style 2, unsuitable 2, japanese 1.

## All results

The questions of the site now: 9701. Passed: 9701. Not checked: 0. Failed and still there: 0.

Checked in all, with those that a later build changed or left out: 11353. Failed: 1467. By fault: pattern 552, english 286, words 282, reading 218, japanese 114, solvers 84, unsuitable 20, style 18, level 3. A person or an agent who read the questions refused 6 of them after the AI passed them.

The AI checks the Japanese, the English, the readings, the Target Pattern, the style, the main words, and if the sentence suits every learner. It does not see the other known translations that a reply may match. No native speaker checked its verdicts.

## How well the AI judges

On 26 December 2026, with opus: 24 of 24 planted faults (`say-it-planted.json`) were found with 1, 40 and 120 questions in one call. Of 16 good questions, 0 or 1 was refused: the one with 乞食, a word that many Japanese media avoid. Of the sample, 33 failed and 29 passed questions were asked again one by one: 31 of the 33 failed again, and all 29 passed again. So many questions in one call are judged as well as one.

## AI-written questions

On the site: 1835. With a passed judge and 3 passed solvers (opus, sonnet, haiku): 1835.

Judged in all: 2128. Refused: 281. By fault: solvers 84, words 82, reading 52, japanese 33, pattern 26, english 19, level 3, unsuitable 2. A solver fault means that a model did not get from the English to the Target Pattern, or that a wrong pattern of the hint also says the English.

The trial of the solvers, on 27 December 2026: opus solved 55, sonnet 57 and haiku 52 of 60 real questions, and none of them solved one of the same 60 with a wrong pattern of the hint as the key. The real ones that they missed have English that does not lead to the pattern, such as "Are you a teacher?" for 〜んです.

The trial of the stricter judge, on the same day: it found 24 of the 24 planted faults and refused 3 of 16 good real questions, 1 of them because of its level.

## Questions that failed

The build leaves these out.

| Grammar Pattern and sentence ID | Fault | Reason |
|---|---|---|
| ageku ai-db5d7b1f | pattern | あげく needs a (usually bad) outcome or final action, so it does not fit the plain state 鍵はかばんの中にあった; 探し回ったら or 結局 would be natural. |
| ageru-kureru-morau 1680712 | japanese | 電子読本 is not a natural word for an eReader; Japanese says 電子書籍リーダー. |
| aida-aida-ni 10191514 | pattern | 間に here means physically between people, not while or during. |
| aida-aida-ni 10698957 | japanese | 間は with the one-time past verb 帰った is unnatural; it should be 帰っていた or 夏休みに帰った. |
| aida-aida-ni 10947081 | pattern | 二人の間に means "between the two of them", not "while/during". |
| aida-aida-ni 11038520 | pattern | 間に here means between a couple, not while or during. |
| aida-aida-ni 192465 | pattern | 間に here means physically between two objects, not while or during. |
| aida-aida-ni 234989 | reading | 間 in ８時の間に should be read あいだ, not ま. |
| aida-aida-ni 235328 | pattern | 間に here means positioned between two months, not while or during. |
| aida-aida-ni 235461 | pattern | 間に here means between two people, not while or during. |
| aida-aida-ni 2456852 | pattern | 間に here means between two people, not while or during. |
| aida-aida-ni 2456853 | pattern | 間に here means between two people, not while or during. |
| aida-aida-ni 85263 | english | "Fell away horribly" is not normal modern English for ひどくやせた, which means he lost a terrible amount of weight. |
| aida-aida-ni 8571630 | pattern | 間に here means physically between two body parts, not while or during. |
| amari-nai 172882 | reading | 今 is read いま here, not こん. |
| amari-nai 172883 | reading | 今 is read いま here, not こん. |
| amari-nai 2312276 | reading | お腹が空いてない is read すいてない, not あいてない. |
| amari-ni 10899265 | pattern | あまり here goes with the negative 読めてない and means "not much", not "so much that; because of too much". |
| amari-ni 1142901 | reading | 声 in 声も出ない is read こえ, not ごえ. |
| amari-ni 157525 | reading | 口 in 口もきけない is read くち, not ぐち. |
| amari-ni 180022 | reading | 口 in 口もきけない is read くち, not ぐち. |
| amari-ni 2690756 | pattern | あまり here goes with the negative 泳げない and means "not very", not "so much that; because of too much". |
| amari-ni 8661189 | pattern | あまり here goes with the negative 上手じゃない and means "not very", not "so much that; because of too much". |
| ato-de 1031934 | reading | The first 船 in 船に乗ったら is read ふね, not せん. |
| ato-de 1267818 | japanese, english, words | The Japanese says lightning flashes after the thunder sounds, which is the reverse of the English and of nature, and 雷 here means thunder, not lightning. |
| ba 11156549 | english, pattern | Sentence-final 言えば is a suggestion ("Why don't you tell Tom in person?"), not the command in the English nor the conditional "if". |
| ba 12135719 | words | わかる here means "to know/understand", and "to see" confuses it with 見る. |
| ba 1326115 | english | The Japanese says "If you push, the door will open", not "You have to push that door". |
| ba 13863192 | pattern | 行かねばならぬ is the 〜ねばならない "must" pattern, not "if". |
| ba 141901 | english | The Japanese means "Act first and you control others", not "First come, first served". |
| ba 169545 | unsuitable | Murder and the death penalty do not belong on a learning site for all ages. |
| ba 172934 | pattern | しなければいけません is the "must" pattern, not "if". |
| ba 1992048 | english | お会いできれば means "if I could meet you", not "if you could come". |
| ba 2499668 | pattern | 黙れってば uses the emphatic particle ってば, not conditional ば. |
| ba 3367103 | pattern | だってば is the emphatic particle ってば, not conditional ば. |
| ba 3488376 | pattern, english | だってば is the emphatic particle ってば, not conditional ば, and the sentence means "It's true, I'm telling you". |
| ba 3555505 | english | The Japanese means "If you need anything, I will take care of it", not a question, so a learner could not reach it. |
| ba 3573491 | english | The Japanese means "If you are prepared, you have no worries", which is not about being forewarned. |
| ba 665090 | pattern | 例えば is a fixed adverb meaning "for example", not conditional ば. |
| ba 8555822 | english | やれば here suggests "Why don't you do it?", not "You can do it". |
| ba 85589 | words, english | 患い here is a noun meaning "worry", not "to be ill", and the English is a different proverb that does not lead to this Japanese. |
| ba 9489150 | pattern | 行かねば is the 〜ねば(ならない) "must" pattern, not "if". |
| ba-hodo 223194 | pattern | 比べものにならないほど means 'to a degree beyond comparison' and is not the 〜ば〜ほど pattern. |
| ba-ii 187454 | english | 'What time can I be there?' asks about ability to arrive, but the Japanese asks what time I should go there. |
| ba-ii 200878 | japanese | 駐車する takes に for the place, so どこへ駐車すれば is unnatural and should be どこに. |
| ba-koso ai-173965d0 | words | 注意する here means to warn or reprimand someone, not "care". |
| ba-yokatta 188615 | english | Without のに or a subject, 買っておけばよかった expresses the speaker's own regret, "I should have bought", not "He should have". |
| ba-yokatta 3567598 | unsuitable | Wishing never to have been born suggests suicidal despair and does not suit a site for all ages. |
| baai-wa 13146791 | reading, words | 除湿器 is read じょしつき, not じょしめうつわ, and 除 here means 'removing', not 'division'. |
| baai-wa 223017 | pattern | 場合 here is a plain noun 'cases' as the target of 当てはまる, not 'in the case of' or 'if'. |
| baai-wa 223865 | pattern | 場合 here is a plain noun 'case' as the target of 当てはまる, not 'in the case of' or 'if'. |
| baai-wa 225041 | words | 物を言う here means 'to count' or 'to carry weight', not 'to speak'. |
| baai-wa 9851707 | english | 'in the case it's below' is not correct English; it should be 'if it's below' or 'in cases where it's below'. |
| baai-wa 9854216 | english | The Japanese asks "whom should we contact?" when urgent treatment is needed, not "would you like us to contact someone?". |
| bakari 190987 | english | "The dress does not make the fair" is not natural English and gives no way to reach a proverb about a robe and a priest. |
| bakari 214380 | japanese, english | ニュースばかりが含まれていました is an unnatural combination, and "It was all comprised of" is awkward, incorrect English. |
| bakari 3366912 | pattern | ちょっとばかり means "just a little", not "nothing but; only; all". |
| bakari 3626335 | pattern | 少しばかり means "a little bit", not "nothing but; only; all". |
| bakari 3626343 | pattern | 少しばかり means "a little bit", not "nothing but; only; all". |
| bakari 75842 | english | The sentence is ungrammatical, with misplaced commas, and does not clearly say that they are always away from home. |
| bakari-ni ai-ba2c7b1c | words | 進学 is glossed only as "going on to", which is cut off and does not convey going on to higher education. |
| bakari-ni ai-bd46b77e | solvers | haiku picked 〜反面 / 〜半面, 〜せいで |
| bakari-ni ai-cf252c5c | words | 好き here means liking or favourite, not "being in love with". |
| bekarazu-bekarazaru ai-2cf03cf9 | solvers | haiku picked 〜まじき |
| bekarazu-bekarazaru ai-9fa3cc50 | solvers | sonnet picked 〜な（prohibition） |
| bekarazu-bekarazaru ai-da777dda | solvers | opus picked 〜な（prohibition） |
| beki-da-beki-de-wa-nai 8579902 | reading | For quitting smoking, 止める is read やめる, not とめる. |
| beku ai-d5e06400 | japanese, words | A police investigation is normally 捜査, not 調査, and 明らか means "clear", not "light". |
| beku-mo-nai ai-24f12fb7 | pattern | 勝つべくもない is not a natural combination here; a native speaker would say 勝てるはずもない or 勝てるわけがない. |
| buri 11508422 | english | The Japanese says the speaker went to see their grandmother for the first time in a long while, but the English says they have not visited her for a long time. |
| buri 11638356 | japanese | 矢面に立つ takes a person who faces criticism, so 暮らしぶりが矢面に立った is unnatural; 批判の的になった would be natural. |
| buri 195897 | english | "It's been quite ages" is not correct English. |
| buri 3698231 | english | "Like I used to" does not say 久しぶりに, which means "for the first time in a long time". |
| buri 9275746 | reading | 辛く here means spicy and must be read からく, not つらく. |
| chuu-juu 100113 | english | 勉強中 means he is studying, not doing his work. |
| chuu-juu 10224926 | reading | 町中 meaning "all over town" should be read まちじゅう, not まちなか. |
| chuu-juu 10320854 | reading | 日本中 meaning "all over Japan" should be read にほんじゅう, not にほんちゅう. |
| chuu-juu 107107 | reading | 今 should be read いま here, not こん. |
| chuu-juu 107127 | reading | 今 should be read いま here, not こん. |
| chuu-juu 107151 | reading | 今 should be read いま here, not こん. |
| chuu-juu 11200497 | reading | 今 should be read いま here, not こん. |
| chuu-juu 11878770 | pattern, unsuitable | The 中 in 中毒 is part of the word for addiction, not the suffix 〜中, and the sentence is a negative stereotype of a whole people. |
| chuu-juu 158435 | reading | 家 should be read いえ or うち here, not か. |
| da 107037 | reading | 今 standing alone as "now" is read いま here, not こん. |
| dake 11254028 | words | ひとつ means "one" here, and "only" is expressed by だけ. |
| dake 11563443 | japanese | The noun 話 should be written without し, so it should be 話がしたいだけ. |
| dake 1169651 | pattern | 好きなだけ means "as long as you like" (extent), not "only; just". |
| dake 215002 | pattern | 好きなだけ means "as much as you like" (extent), not "only; just". |
| dake 215731 | english | The Japanese says "Well then, just a little", so a learner could not reach it from "Maybe just a short one". |
| dake 8601921 | english | 眠たいだけだよ means "I'm just sleepy", while "I just want to sleep" would be 寝たいだけ or 眠りたいだけ. |
| dake-de-naku 214352 | words | 好き here means liking or being fond of music, not "being in love with". |
| dake-de-naku 91066 | english | The languages are swapped, as the Japanese says not only English but also French. |
| dake-no-koto-wa-aru ai-5f6b6f05 | japanese | The topic 彼の説明 does not match 専門家, since an explanation is not an expert; 彼の説明はさすが専門家だ or 彼は専門家だけのことはある would be natural. |
| dani 91300 | pattern | The marked words are the noun らくだ (camel) plus the particle に, not the pattern 〜だに meaning 'even'. |
| dani ai-b589a6e0 | japanese | 考えるだに is set with words like 恐ろしい, and 〜とは、考えるだに寂しい sounds contrived; a native speaker would say 考えるだけで寂しい. |
| dano-dano ai-143a3a5a | solvers | haiku picked 〜やら〜やら |
| dano-dano ai-1714ec1f | words | 薄い here means bland or weak in taste, not "little". |
| dano-dano ai-6007bd1b | reading | 足の踏み場 is read あしのふみば, so 場 must be ば, not じょう. |
| dano-dano ai-721707b4 | solvers | sonnet picked 〜やら〜やら, 〜とか〜とか |
| darake 11052441 | reading | 体中 meaning "all over the body" is read からだじゅう, not からだちゅう. |
| darake 2951728 | words | 長靴 means rubber or rain boots, not "leather boots". |
| darake 84153 | english | ゴミだらけ means full of trash, while "covered with dust" would be ほこりだらけ. |
| darake 8901604 | unsuitable | It describes a man beating a woman until she is covered in bruises. |
| darou 10627195 | pattern | たとえ〜だろうと is the concessive 'even if it is', not 'probably'. |
| darou 163703 | words | 通り here means "as; just as (I say)", not "street". |
| darou 187814 | pattern | なんて〜んだろう is an exclamation ("how ...!"), not the "probably; I suppose" meaning. |
| darou 187814 | reading | 何て here is read なんて, not なにて. |
| darou 198878 | pattern | なんて〜だろう is an exclamation 'how ...!', not 'probably' or 'I suppose'. |
| darou 198884 | pattern | なんて〜んだろう is an exclamation 'how ...!', not 'probably' or 'I suppose'. |
| darou 203823 | pattern | 言っただろう here means 'I told you, didn't I', not a guess with 'probably' or 'I suppose'. |
| darou 234451 | english | Without any mention of weather, "It will be fine" reads as "it will be OK" (大丈夫), and it also omits the "probably" of だろう, so a learner would not reach 晴れるだろう. |
| darou 4870358 | pattern | The mark starts in the middle of the Word どろぼう. |
| darou 5348367 | japanese | 起こるだろうだなんて is unnatural; a native would say 起こるなんて or こんなことになるなんて. |
| darou 9853399 | english | The Japanese says 'It's the law of the jungle, I suppose', so the English is too free to lead a learner to it. |
| dasu 10903265 | pattern | 出す is the main verb 'to take out', not the suffix 'suddenly start'. |
| dasu 10984800 | pattern | 引き出す means 'draw out', not 'suddenly start'. |
| dasu 11168188 | pattern | 思い出す is the word 'to remember', not 'suddenly start'. |
| dasu 202564 | pattern | 吐き出す means 'spit out', with 出す as 'out', not 'suddenly start'. |
| dasu 204623 | pattern | 運び出す means 'carry out', not 'suddenly start carrying'. |
| dasu 2098578 | pattern | 差し出す is a compound verb meaning "to hold out", not "suddenly start doing". |
| dasu 211988 | pattern | 思い出す is the word 'to remember', not 'suddenly start'. |
| dasu 219796 | pattern | 思い出す is the word 'to remember', not 'suddenly start'. |
| dasu 222630 | pattern | 思い出す is the word 'to remember', not 'suddenly start'. |
| dasu 234698 | pattern | 思い出す is the word 'to remember', not 'suddenly start'. |
| dasu 3568552 | pattern | 声に出す uses the main verb 出す 'to put out', not the suffix 'suddenly start'. |
| dasu 4213360 | pattern | 出す is the main verb 'to take out', not the suffix 'suddenly start'. |
| dasu 7486142 | pattern | 思い出す is the word 'to remember', not 'suddenly start'. |
| dasu 79286 | pattern | 呼び出す means 'to page or summon', not 'suddenly start calling'. |
| dasu 79554 | pattern | 思い出す is the word 'to remember', not 'suddenly start'. |
| dasu 88833 | pattern | 差し出す is a compound verb meaning "to hold out", not "suddenly start doing". |
| dasu 9257758 | pattern | 取り出す means 'take out', not 'suddenly start'. |
| dasu 95896 | pattern | 思い出す is the word 'to remember', not 'suddenly start'. |
| de-are-de-are-de-are ai-b443b799 | english | "whatever the case" is not in the Japanese, which only says "even if it is a joke". |
| de-are-de-are-de-are ai-c3ed80d8 | reading | 何であれ is read なんであれ, not なにであれ. |
| de-are-de-are-de-are ai-d041643d | words | 人 here means person or someone of either sex, not "man". |
| de-gozaimasu 11557405 | reading, words | 料理人 is read りょうりにん, not りょうりじん, and 料理 here means dishes, not cooking. |
| de-gozaimasu 11561274 | english | "In the floor below ground level" is not correct English; it should be "on the first basement floor". |
| de-gozaimasu 3450257 | words | いたす does not mean "to do" here, because といたしまして is a set phrase meaning "as". |
| de-gozaimasu ai-6e24f2f3 | level | 満席 and 申し訳ございません are clearly harder than N4. |
| de-gozaimasu ai-854089cd | english | "How may I help you?" is not in the Japanese, which only says "Yes, this is the front desk." |
| de-means 10586066 | english | The Japanese only says カード, which with 遊ぶ is naturally understood as playing or game cards, not a credit card. |
| de-mo-suggestion 12593234 | pattern | 生でも means "even raw", not a softened suggestion. |
| de-mo-suggestion 1488026 | pattern | どんな天気でも means "no matter what the weather", not a softened suggestion. |
| de-mo-suggestion 182719 | words | 花 does not mean 'best' here; it is part of the idiom 花を咲かせる, to talk lively about something. |
| de-mo-suggestion 199403 | pattern | どんな〜でも means "any; no matter what", not a softened suggestion. |
| de-mo-suggestion 202847 | words | お茶 is the object of 飲む here, so it means tea, not "tea break". |
| de-mo-suggestion 224931 | english | The English asks about stopping in at a coffee shop, but the Japanese only says "shall we have a coffee or something before we go" and mentions no shop. |
| de-mo-suggestion 225838 | pattern | 生でも means "even raw", not a softened suggestion. |
| de-mo-suggestion 3479883 | english | 今度 here means "sometime" or "next time", not "this time". |
| de-mo-suggestion 4876239 | words | 独り means "alone" or "by oneself", not "just". |
| de-mo-suggestion 898157 | pattern | 自分でも means "even I myself", not "or something". |
| de-mo-suggestion 9667458 | pattern, words | ベジタリアンでも means "even a vegetarian", not a suggestion, and 料理 here means dishes, not cooking. |
| de-place 147413 | words | 入る here is part of 手に入る "to be obtained", not "to get to". |
| de-place 2313071 | japanese | 散歩なう is dated internet slang, not normal Japanese for "I'm taking a walk", which is 散歩してる or 散歩中. |
| de-wa-arimasen-ja-nai 12698649 | unsuitable | デブ is a derogatory insult for fat people, not a neutral word for "fat". |
| de-wa-arimasen-ja-nai 2446673 | english | あれ means "that" and is rude when used of a person, so a learner would not get it from "he" (彼). |
| de-wa-aru-mai-shi 9795443 | words | すんな is a contraction of するな (don't do), not a form of すむ meaning to end. |
| de-wa-aru-mai-shi ai-5ba1d036 | solvers | haiku picked 〜ではあるまいし, 〜てしかるべきだ |
| de-wa-aru-mai-shi ai-92cf2978 | japanese, words | A native speaker would say もう会えないわけではあるまいし, since 会わない sounds like a choice not to meet, and もう here means 'anymore', not 'again'. |
| deshita 1063557 | english | A bare "Thank you!" would lead to ありがとうございます, not お疲れさまでした, which acknowledges someone's hard work. |
| deshita 11571777 | english | "An everyday day" is not natural English; it should be "an ordinary day". |
| deshita 123931 | english | The Japanese says "The answer was simple", not "It was easy to answer". |
| deshita 137506 | reading | 大助かり is read おおだすかり, not だいたすかり. |
| deshita 142999 | reading | 後 in the weather phrase 晴れ後曇り is read のち, not ご. |
| deshou 125694 | english | The Japanese says "That must have hurt, right?", not "Did I hurt you?". |
| desu 100619 | pattern | The marked です is the particle で plus the start of the verb すべった, not the copula です. |
| desu 10303822 | pattern | The marked です is the particle で plus the verb する, not the copula です. |
| desu 10654672 | pattern | The marked です is the particle で plus the verb する, not the copula です. |
| desu 10987737 | pattern, style | ですんで is the particle で plus 済んで (from 済む), not the copula, and the sentence ends in casual よかったよ. |
| desu 111880 | pattern | The marked です is the particle で plus the start of the adverb すぐ, not the copula です. |
| desu 11897971 | pattern | The marked です is the particle で plus the verb する, not the copula です. |
| desu 124800 | pattern | The marked です is the particle で plus the start of the noun すり (pickpocket), not the copula です. |
| desu 12577594 | pattern | The marked です is the particle で plus the verb する, not the copula です. |
| desu 146702 | pattern | The marked です is the particle で plus the start of すすり泣く, not the copula です. |
| desu 84575 | reading | 今 before 不在 here is the separate word いま, not こん. |
| desu 8582179 | pattern | The marked です is the particle で plus the verb する, not the copula です. |
| dokoro-ka ai-ea2b08ed | words | 寝る時間 here means "time to sleep", not "bedtime". |
| e 122196 | english | The Japanese says "Let's go to a Japanese restaurant", not "Let me take you", which would be 連れて行く or 案内する. |
| e-ro 229413 | english | "Don't give me that!" is an idiom too free for a learner to reach いいかげんな話はやめろ (stop talking nonsense). |
| eru-rareru-potential 113702 | reading | 来られる is read こられる, not きたられる. |
| furi-o-suru 110608 | pattern | 身振りをした means "made a gesture" and is the noun 身振り, not 〜ふりをする "pretend to". |
| furi-o-suru 2230444 | japanese | 泣いたふりをした is unnatural for fake crying; it should be 泣いているふりをした or 泣くふりをした. |
| furi-o-suru 753377 | words | 返す here means "to return" or "to pay back", not "to do ... back", which is the suffix use. |
| ga-aru-ga-iru 10201372 | pattern | Here いる is 要る (to need), not the いる of existence or having. |
| ga-but 12496960 | pattern | The が after 酔っ払い is the subject marker, not the conjunction meaning "but". |
| ga-but 84267 | reading | The name is Takeshi, so 武 must be read たけし, not たけ. |
| ga-hoshii 138795 | words | 他に here means "else" or "besides", not "somewhere else". |
| ga-hoshii 1430223 | japanese | A third person's desire is not stated with plain 欲しい; it needs a form such as 欲しがっている. |
| ga-jouzu-ga-heta 231565 | english | The "magician with a needle and thread" idiom is too free for a learner to reach 本当に裁縫が上手ですね. |
| ga-jouzu-ga-heta 81836 | english | The Japanese is in Kansai dialect (やねん), which a learner could never get to from the plain English. |
| ga-subject 10655749 | words | 一番上 here means the eldest or first-born, not "highest". |
| ga-subject 10655749 | reading | 上 in 一番上 is read うえ, not じょう. |
| ga-subject 167402 | words | みる here is part of 面倒をみる, 'to look after', not 'to see (that) ...'. |
| ga-subject 82361 | words | 見る here is part of 面倒を見る (to take care of), not "to see". |
| ga-suru 11682567 | pattern | 誰がする here means "who will do it", with が marking the doer of する, not a perceived smell, sound, taste or feeling. |
| gachi 1057273 | pattern | The marked がち is the particle が plus the start of ちっとも, not 〜がち. |
| gachi 1126253 | english | "The professor" suggests one specific person, but 教授という人たち means professors in general. |
| gachi 145631 | words | 散漫 with 注意 means distracted or unfocused, not "vague". |
| gachi 3140366 | english | "The changing of the seasons have" is a subject-verb agreement error and should be "has". |
| gatai 10628763 | japanese | For something awkward to say in a particular place, a native speaker would use 答えにくい or 答えづらい, not 答えがたい. |
| gatai 178373 | english | The Japanese says "what you say" is hard to believe, but the English only says "it", so a learner could not know to write 君の言うこと. |
| gatai 9210610 | reading | 訳 meaning translation is read やく here, not わけ, in both places. |
| ge ai-8964a332 | pattern | 〜げ is literary, and a native speaker asking someone this casually to their face would say 不安そうな顔. |
| gimi 202715 | english, words | 風邪 means a cold, not the flu, which is インフルエンザ. |
| goro 1015631 | english | 伺います here means "I will visit", not "I'll give a call". |
| goro 235062 | reading | 車 standing alone here is read くるま, not しゃ. |
| goro 79088 | english | The English leaves out 'about', so it does not express the tested ごろ. |
| goto-ni 10906819 | words | ちょうだい here means "please (do)", not "getting". |
| goto-ni 149228 | english | 習慣 means customs, not "institution". |
| gotoki-gotoku 186516 | english | The proverb means "too much is as bad as too little", which "Never too much of anything" does not say clearly. |
| gotoki-gotoku ai-0f1c410f | solvers | haiku picked まるで〜ようだ |
| gotoki-gotoku ai-71810379 | reading | In the set phrase 水を得た魚, 魚 is read うお, not さかな. |
| gotoki-gotoku ai-fd5fca7f | solvers | haiku picked none |
| gurumi ai-6695e782 | words | なくす here means "to eliminate", not "to lose". |
| gurumi ai-7cb496ef | words | 見られる here means "to be regarded as", not "to see". |
| hajimeru-owaru-tsuzukeru 11365000 | pattern | 始めました is the main verb "started (a job)", not the auxiliary 〜始める attached to a verb stem. |
| hajimeru-owaru-tsuzukeru 214889 | pattern | 始めた here is the independent verb 始める in 〜たほうがよい, not the compound 〜始める attached to a verb stem. |
| hajimeru-owaru-tsuzukeru 79757 | reading | In the set phrase 夜が明ける, 夜 is read よ, not よる. |
| hajimeru-owaru-tsuzukeru 8936907 | english | "I am still waiting for him since that day" is incorrect English; it should be "I have been waiting for him since that day". |
| hanmen ai-528aaa29 | solvers | haiku picked 〜かのようだ |
| hanmen ai-d3c1b997 | words | 有利 means "advantageous" or "favourable" here, not "better". |
| hazu-da 3477013 | reading | 今 should be read いま here, not こん. |
| hodo 10529497 | pattern | This is 〜ば〜ほど, "the more ..., the more ...", not "to the extent that; so ... that". |
| hodo 11007633 | pattern | This is 〜ば〜ほど, "the more ..., the more ...", not "to the extent that; so ... that". |
| hodo 11029851 | pattern | This ほど means "the more ..., the more ...", not "to the extent that; so ... that". |
| hodo 121978 | english | "Very busy and short-handed" is too free for a learner to reach the idiom 猫の手も借りたいほど. |
| hodo 149427 | english, pattern | The English speaks of fruit boughs while the Japanese is a proverb about rice ears, and this ほど means "the more ..., the more ...". |
| hodo 164768 | english | "Very precious to me" is too free for a learner to reach the idiom 目の中に入れてもいたくないほどかわいい. |
| hodo 2874964 | pattern | this is 〜ば〜ほど (the more ..., the more ...), not ほど meaning 'to the extent that'. |
| hodo 898202 | pattern | This is 〜ば〜ほど "the more ... the more", not ほど meaning "to the extent that; so ... that". |
| hodo-nai 10301641 | pattern | それほど遠くない uses the set adverb それほど ("not so/not very"), not the comparison "not as ... as". |
| hodo-nai 206443 | words | 見える here means "to seem; to appear", not "to be in sight". |
| hodo-nai 8888565 | pattern | The ほど in ほどけたら is part of the verb ほどける (to come undone), and 結ばないといけません is the 'must' pattern, not 〜ほど〜ない. |
| hodo-wa-nai 10073327 | pattern | This is the plain comparison 〜ほど〜ない (not as ... as), not the superlative 〜ほど〜はない (nothing is as ... as). |
| hodo-wa-nai 101074 | pattern | ほど here marks extent ('not stupid enough to marry her'), not the comparison 'nothing is as ... as'. |
| hodo-wa-nai 10123754 | japanese | 話すのほど is unnatural; it should be 話すことほど or 話すほど. |
| hodo-wa-nai 10517494 | pattern | 昔ほど〜ない is the plain comparison "not as much as before", not "nothing is as ... as". |
| hodo-wa-nai 10798279 | pattern | 買うほどお金はない means "not enough money to buy", which is ほど of extent, not "nothing is as ... as". |
| hodo-wa-nai 10906870 | pattern | This is the plain comparison AほどBではない 'not as B as A', not 〜ほど〜はない 'nothing is as ... as'. |
| hodo-wa-nai 10917142 | pattern | あなたほど早起きではない is the plain comparison "not as early as you", not "nothing is as ... as". |
| hodo-wa-nai 11524976 | pattern, japanese | This is the plain comparison 〜ほど〜ない 'not as ... as', not 'nothing is as ... as', and a person's height needs 背が before 高い. |
| hodo-wa-nai 11814483 | pattern | This is the comparison AほどBではない ("not as B as A"), not the superlative "nothing is as ... as". |
| hodo-wa-nai 11831610 | pattern | ウサギほど速くはない is the plain comparison "not as fast as", not "nothing is as ... as". |
| hodo-wa-nai 12188368 | pattern | 思っているほど強くはない means 'not as strong as you think', not the superlative 'nothing is as ... as'. |
| hodo-wa-nai 145676 | words | かわいい means "cute" or "adorable" here, not "innocent", which is 無邪気. |
| hodo-wa-nai 155528 | pattern | 昔ほど〜ではない is the plain comparison "not as ... as before", not "nothing is as ... as". |
| hodo-wa-nai 157405 | pattern | 君ほど興味はない is the plain comparison "not as interested as you", not "nothing is as ... as". |
| hodo-wa-nai 171625 | pattern | 昨日ほど暑くはない is the plain comparison "not as hot as yesterday", not "nothing is as ... as". |
| hodo-wa-nai 191164 | pattern | 以前ほど〜ではない is the plain comparison "not as ... as before", not "nothing is as ... as". |
| hodo-wa-nai 192852 | pattern | 多くはない is just the negated adjective of the comparison 〜ほど〜ない (not as ... as), not the N3 pattern 〜ほど + noun + はない, which would be 東京ほど人口が多い都市はヨーロッパにはない. |
| hodo-wa-nai 193928 | pattern | それほど〜ない means "not so sleepy", not "nothing is as ... as". |
| hodo-wa-nai 199959 | pattern | ほど here marks extent ('not stupid enough to fight'), not the comparison 'nothing is as ... as'. |
| hodo-wa-nai 201838 | pattern | 思ったほど悪くはない means "not as bad as thought", not "nothing is as ... as". |
| hodo-wa-nai 203633 | english | The Japanese says nothing costs more than what is free, which a learner could not reach from this English. |
| hodo-wa-nai 206443 | pattern, words | それほど〜ではない means "not that simple", not "nothing is as ... as", and 見える here means "to seem", not "to be in sight". |
| hodo-wa-nai 212592 | pattern | 評判ほどではない means "not up to its reputation", not "nothing is as ... as". |
| hodo-wa-nai 3062417 | pattern | ほど here marks degree ("not skilful enough to"), not the superlative "nothing is as ... as". |
| hodo-wa-nai 3367110 | pattern | 昔ほど若くはない is the plain comparison "not as young as before", not "nothing is as ... as". |
| hodo-wa-nai 3475206 | pattern, words | This is the plain comparison "not as tall as", not "nothing is as ... as", and 次郎 is the name Jiro here, not "second son". |
| hodo-wa-nai 4879753 | pattern | 成せるほど簡単ではない means not so easy that it can be done, not nothing is as ... as. |
| hodo-wa-nai 5185699 | pattern | 出来るほど賢くはない means "not smart enough to", which is ほど of extent, not "nothing is as ... as". |
| hodo-wa-nai 84890 | pattern | 急行ほど快適ではない is the plain comparison "not as comfortable as", not "nothing is as ... as". |
| hodo-wa-nai 9634521 | reading | 辛く here means spicy and must be read からく, not つらく. |
| hodo-wa-nai 9640871 | pattern | できるほど賢くはない means 'not smart enough to do', not 'nothing is as ... as'. |
| hodo-wa-nai 9963858 | pattern | あなたほど才能はない is the plain comparison "not as talented as you", not "nothing is as ... as". |
| hodo-wa-nai 9963867 | pattern | 昔ほど怖くはない is the plain comparison "not as scary as before", not "nothing is as ... as". |
| hou-ga-ii 188744 | reading | 止めた meaning "give up (smoking)" is read やめた, not とめた. |
| hou-ga-ii 199061 | pattern | 安いほうがいい here states a preference for the cheaper one, not the advice "had better; should". |
| ijou-wa ai-86aa0824 | words | もらう here means "to receive" (pay), not "to get someone to do something". |
| ikan-de-ikan-ni-yorazu ai-1b9d9e45 | words | 決まる means "to be decided", not "to succeed". |
| ikan-de-ikan-ni-yorazu ai-47fec6e3 | japanese | いかんによっては introduces one possible outcome, so it needs an ending like 中止することもある, not the flat 中止する. |
| ikan-de-ikan-ni-yorazu ai-98c07b6e | solvers | haiku picked 〜を問わず |
| ikan-de-ikan-ni-yorazu ai-9f952a7e | solvers | haiku picked 〜を問わず |
| ippou-de ai-8e1f9d83 | words | 大変 here means "hard, tough", not "very". |
| jimiru-jimita 2512945 | english | "treated as child" is missing the article. |
| jimiru-jimita ai-0dda7bae | unsuitable | 気違い is a discriminatory slur for mentally ill people and is avoided in Japanese media. |
| jimiru-jimita ai-2f4c3613 | pattern, english | 汗じみた here is 汗染みる, "stained or soiled with sweat", not the "seem like, -ish" use of 〜じみる, so "sweaty-looking" is also wrong and should be "sweat-stained". |
| jimiru-jimita ai-7c8f7cfd | japanese | どこか ("somehow") does not go with the negative ところがない, so the sentence sounds unnatural. |
| jou 2410367 | words | 限る does not mean "to be best" here; とは限らない means "not necessarily". |
| ka-embedded-question 10607393 | pattern, style | 何か here means "something", not an embedded question, and 知ってるんでしょ is casual speech. |
| ka-embedded-question 158162 | pattern | 何か here means "something", not an embedded question. |
| ka-embedded-question 188069 | pattern | 何か here means "anything/something", not an embedded question. |
| ka-embedded-question 201122 | english | The Japanese only says "tell me how to do it", with nothing about you having solved a problem. |
| ka-embedded-question 3385082 | japanese | なぜか聞きましたか reads as "for some reason asked", so asking why needs なぜなのか or 理由を. |
| ka-embedded-question 3488206 | english | The Japanese asks "Do you understand what I'm saying?", which a learner could not reach from "Am I clear?". |
| ka-embedded-question 7967899 | reading, japanese | 次 should be read つぎ here, and 知りません is unnatural for one's own undecided plans (わかりません or 決めていません is expected). |
| ka-embedded-question 8749191 | pattern | 何か here means "something", not an embedded question. |
| ka-embedded-question 9168914 | reading | 何なのか is read なんなのか, not なになのか. |
| ka-or 107156 | reading | 今 here is read いま, not こん. |
| ka-or 11009574 | words | モニタ here means a monitor (screen), not "monitoring". |
| ka-or 138024 | words | アウト here means "out" in a ball game, not "outer". |
| ka-or 188563 | words | 兄弟 is contrasted with 姉妹 here, so it means "brothers", not "brothers and sisters". |
| ka-or 191936 | pattern | 今か今かと is a set phrase meaning 'eagerly, impatiently', not a choice between nouns with か. |
| ka-or 215046 | english | The English leaves out the whole question どちらにいたしましょう ("which would you like?"). |
| ka-or 228803 | pattern | いつの日か means "some day", with か marking indefiniteness, not "or" between nouns. |
| ka-or 2752681 | unsuitable | It guesses at a person's sexuality. |
| ka-or 3491404 | reading | 開いている for a museum being open until late is read あいている, not ひらいている. |
| ka-or 9665672 | words | 世界 here means "world", not "sphere". |
| ka-question 10953672 | unsuitable | てめえら with 馬鹿 is abusive, vulgar language aimed at a group of people. |
| ka-question 119093 | english | 彼にご用ですか asks whether you have business with him, which "Do you want him?" does not clearly convey. |
| ka-question 176844 | words | 部員 means a club member here, not "staff". |
| ka-question 81538 | english | The English leaves out 本当に ("really"), which is a main word of the Japanese. |
| ka-question 886090 | english, pattern | 何やってんだか is an exasperated remark like "what on earth are they doing", not a real question asking "What are you doing?". |
| ka-to-omoikiya ai-c8849c57 | words | 反対 here means "objection", not "contrary". |
| ka-to-omottara-ka-to-omou-to 190011 | words | 雷 here means thunder (it sounded), not lightning, which is 稲妻 in this sentence. |
| ka-to-omottara-ka-to-omou-to ai-1fc12fbe | words | すぐ here means "right away", not "just". |
| ka-to-omottara-ka-to-omou-to ai-5bc0f6a3 | words | もう here means "already", not "soon", and 行く means "to go", not "to come". |
| ka-to-omottara-ka-to-omou-to ai-61187849 | words | もう here means "already", not "soon". |
| ka-to-omottara-ka-to-omou-to ai-e3d15b4f | pattern | かと思ったら is not used for the speaker's own deliberate action, so it does not fit "I had tidied the room". |
| kagiri-da ai-2974e483 | solvers | haiku picked 〜てたまらない, 〜といったらない |
| kagiri-da ai-3048d339 | solvers | sonnet picked 〜てたまらない, 〜といったらない |
| kagiri-da ai-37971f87 | solvers | haiku picked 〜てたまらない, 〜といったらない |
| kai-mo-naku ai-58dbe14b | words | 選ばれる here means 'to be chosen' for a team, not 'to be elected'. |
| kai-mo-naku ai-c5122271 | reading | 水 should be read みず here, not すい. |
| kana-kashira 10671677 | english | The Japanese means "I wonder if (someone) is reading" or "I'd probably be reading", but the English is a plain statement with no sense of かな. |
| kana-kashira 11063168 | english | 私でもいいかな means "I wonder if even I would be all right", which a learner could not reach from the bare "May I?". |
| kana-kashira 4793378 | english | 話すのかな means "I wonder if (someone) will tell him", not "if I should tell him", which would be 話すべきかな or 話そうかな. |
| kanenai 11623841 | reading | 大事になる in the sense of becoming a serious matter is read おおごと, not だいじ. |
| kara-from 201016 | reading | 来られましたか is read こられましたか, not きたられましたか. |
| kara-from 213755 | english | そこから means "from there", but the English says "from here". |
| kara-iu-to-kara-itte ai-1219b430 | pattern | 結論からいうと is a set phrase meaning "to give the conclusion first", not "in terms of" or "judging by". |
| kara-ni-kakete ai-6ee57b08 | words | 雨 means "rain"; only the whole phrase 雨の日 means "rainy day". |
| kara-ni-kakete ai-a464a02f | solvers | haiku picked 〜にわたって, 〜まで（until） |
| kara-ni-kakete ai-b5259204 | solvers | opus picked 〜まで（until）, 〜から（from）, 〜にわたって |
| kara-ni-kakete ai-f8fe322d | english, words | ずっと here means "continuously, all the time", not "all the way" across an area. |
| kara-reason 10699199 | pattern | いいから is a set phrase meaning "never mind that, just do it", not a reason clause. |
| kara-reason 10790123 | pattern | だから here is a set conjunction in the retort "so what?", not から giving a reason. |
| kara-reason 11053698 | words | 巣ごもり here means staying at home, not "to nest". |
| kara-reason 11571947 | pattern | Sentence-final なんだから here expresses exasperation and does not state a reason. |
| kara-reason 167956 | pattern | Sentence-final から here gives assurance and does not state a reason. |
| kara-reason 168807 | english | The Japanese literally says "because you're not a child", so a learner could not reach it from "Quit acting like a child". |
| kara-reason 174336 | pattern | Sentence-final から here gives assurance and does not state a reason. |
| kara-reason 187836 | reading, pattern | 何でも is read なんでも, and the sentence-final から shows determination, not a reason. |
| kara-reason 191484 | english | The Japanese means "I won't treat you badly", so a learner could not reach it from "You won't regret it". |
| kara-reason 218920 | pattern | Sentence-final から here adds emphasis or a warning and does not state a reason. |
| kara-reason 8974454 | pattern | Sentence-final から here announces something to the listener and does not state a reason. |
| kara-reason 9868348 | pattern | Sentence-final から here gives encouragement and does not state a reason. |
| kara-suru-to-kara-sureba ai-dc272528 | words | ありがたい here means "welcome, appreciated", not "grateful", which would wrongly describe the customers' feeling. |
| kara-to-itte 138566 | english | The English proverb is too free for a learner to reach this long literal Japanese about others doing bad things. |
| kara-to-itte 145287 | words | 限る in とは限らない means to be necessarily so, not to be best. |
| kata 10006820 | pattern, english | 言わない方(ほう)がいい is the advice pattern "had better not", not "how to", and with よ it advises the listener rather than saying "I shouldn't". |
| kata 10193338 | pattern, reading | 激しい方 is an adjective plus a noun, not verb stem + 方 "how to", and for "person" 方 is read かた, not ほう. |
| kata 10193339 | pattern, reading | 強い方 is an adjective plus a noun, not verb stem + 方 "how to", and for "person" 方 is read かた, not ほう. |
| kata 127129 | pattern | 高い方(ほう) means "the more expensive one", not "how to" or "way of doing". |
| kata 183864 | words, japanese | The word in the sentence is 看護婦 "nurse", not 看護 "nursing", and 看護婦 is an outdated term now replaced by 看護師. |
| kata 8056934 | reading | In 絵の描き方, 描き方 is normally read かきかた, not えがきかた. |
| katagata ai-c6d905fe | words | 伺う here means "to visit", not "to ask". |
| katagata ai-c87d850b | words | お宅 here means the teacher's house, not "your house". |
| katagata ai-e7354abc | words | お邪魔 is glossed as "hindrance", but here お邪魔する means to visit or call at someone's home. |
| katagata ai-ff898d64 | japanese, english | かたがた needs an action done for both purposes, such as お願いに伺いました, so it does not connect to お願いしたいことがございます, and the English is equally illogical. |
| kawari-ni 11512882 | reading | Directly after a noun, 代わり is voiced, so 鏡代わり is read かがみがわり, not かがみかわり. |
| kawari-ni 185519 | reading | Cotton as a plant that is planted is read わた, while めん is the fibre or fabric. |
| kawari-ni 198641 | style | The sentence ends in くださる, an honorific form of ください, so it is not casual. |
| kawari-ni 8859357 | reading | Directly after a noun, 代わり is voiced, so しおり代わり is read しおりがわり, not しおりかわり. |
| kedo-keredomo 11563430 | words | 言う here means "to say" or "to tell", not "to name". |
| kedo-keredomo 12167771 | english | The English is unnatural and adds "However the fact is that", so a learner could not get to this short complaint from it. |
| kedo-keredomo 191498 | english | 悪いけど帰ります means "Sorry, but I'm going home", which a learner could not reach from "I take the liberty of going home". |
| kenjougo 10982401 | english | "We wait in anticipation of meeting" is unnatural English and adds a meeting that the Japanese does not mention. |
| kenjougo 126195 | japanese, pattern | The English asks about the listener's action, which needs honorific なさいますか, not humble いたしますか. |
| kenjougo 9795378 | words | お供 in お供いたします means "accompanying", not "attendant". |
| ki-ga-suru 3224408 | english | The Japanese means 'I have a feeling I won't finish my homework', not that the speaker is not in the mood to finish it. |
| ki-ga-suru 9699402 | reading | 日本通 (Japan expert) is read にほんつう, not にほんどおり. |
| kiri 192679 | pattern | The marked きりん is the noun for giraffe, not the grammar pattern 〜きり. |
| kiru-kirenai 11075350 | english, words | 新書 here naturally means a small-format paperback (shinsho), not a "new book". |
| kiru-kirenai 12265061 | pattern | 言い切れる here is the potential of the set verb 言い切る 'to assert with certainty', not 'do completely' or 'finish'. |
| kiru-kirenai 149161 | pattern | 持ちきり is a fixed word meaning "the sole topic of talk", not 〜切る "do completely". |
| kiru-kirenai 8547303 | pattern | 言い切る here is a set verb meaning 'to declare flatly', not 'to finish saying' or 'say completely'. |
| kke 150277 | words | 時間 here means a class period, not "time". |
| kke 2236375 | words | 他 here means "else/other (people)", not "somewhere else". |
| kke 2518548 | words | 他 here means "else/other (people)", not "somewhere else". |
| kko-nai 11491061 | english | The Japanese says you will never know unless you ask, not that you will never get something unless you ask for it. |
| kko-nai ai-dc7b3396 | words | 間に合う here means "to be in time", not "to make do". |
| koko-soko-asoko-doko 213612 | english | The Japanese asks "Was it crowded there?", but the English asks about traffic and leaves out "there". |
| koko-soko-asoko-doko 224321 | words | 禁煙 here means "no smoking", not "quitting smoking". |
| koko-soko-asoko-doko 224605 | words | 禁煙 here means "no smoking", not "quitting smoking". |
| kono-sono-ano-dono 228592 | pattern | The marked いとこの is the noun いとこ (cousin) plus the particle の, not the demonstrative この. |
| kore-sore-are-dore 169172 | english | それが仕事です means "That is the/my job", not "It's business". |
| kore-sore-are-dore 205595 | english | 無茶だ means "that's unreasonable/reckless", not "that won't work", so a learner could not get to it. |
| kore-sore-are-dore 218460 | english | 基本 means "the basics", and "the ABCs" reads as the alphabet, so a learner could not get to this Japanese. |
| koso 10508875 | english | The Japanese says "I'm the one who wants to know", which a learner could not reach from "You tell me". |
| koso 10677081 | english | The Japanese means "I am who I am because of my hardships", which "I am my struggles" does not convey. |
| koso 1790069 | english | 必要な事 means "necessary things", not "important things", so the English changes the meaning. |
| koto-da ai-360c6ed8 | japanese | 間に合いたいなら is unnatural because 間に合う is not a controllable action; 遅れたくないなら is what people say. |
| koto-dakara ai-87bf3f55 | reading | 心配性 is read しんぱいしょう, not しんぱいせい. |
| koto-ga-aru 11532936 | pattern | こんなこと is a noun phrase meaning "this kind of thing" with ある meaning happen, not a verb plus ことがある. |
| koto-ga-dekiru 11900727 | pattern | Here こと is the noun "things" in やりたいこと plus ができる, not the verb + ことができる ability pattern. |
| koto-ga-dekiru 2110635 | japanese, words | 貸してくれることができる is unnatural because くれる does not combine with ことができる, and 貸す means "to lend", not "to hand". |
| koto-ga-dekiru 235077 | english | The Japanese says he can count up to six, but the English only says he counts and gives no hint of ability. |
| koto-ga-dekiru 235208 | japanese, english | The Japanese ends in からでした ("it was because..."), which is unnatural as a standalone sentence and is missing from the English. |
| koto-ga-dekiru 8877783 | words | 交信 here means communication or contact with spirits, not "telecommunications". |
| koto-kono-ue-nai ai-3922b5f2 | words | 騒がれる here is the suffering passive of 'to make noise', not 'to be made much of'. |
| koto-kono-ue-nai ai-a6307690 | reading | 山道 in 夜の山道 is normally read やまみち, not さんどう. |
| koto-kono-ue-nai ai-aa5cd470 | words | 丈夫 describes a chair here, so it means 'sturdy', not 'healthy'. |
| koto-naku 11011789 | english | 決まっていた means it had been decided or settled, not that "I had decided" (決めていた). |
| koto-naku 11014978 | japanese | The subject particle が is missing after 円盤, which is unnatural in this written narrative sentence. |
| koto-nashi-ni ai-2826823a | solvers | haiku picked 〜なくして(は), 〜なしに(は) |
| koto-nashi-ni ai-3a7e1881 | words | 手に入れる is a set phrase meaning 'to obtain', so 手 is not 'effort' and 入れる is not 'to make'. |
| koto-nashi-ni ai-d11e8d03 | pattern | ことなしに normally means 'cannot do B without doing A', so for simply walking on without sleep a native would say 眠ることなく or 眠らずに. |
| koto-nashi-ni ai-fd3e7fd5 | solvers | haiku picked 〜なくして(は), 〜なしに(は) |
| koto-ni-natte-iru 2049083 | pattern | まずいことになっている means 'be in a bad situation', with こと as a plain noun, not an arrangement or rule. |
| koto-ni-natte-iru 2121399 | pattern | 困ったことになっている means 'be in a troublesome situation', with こと as a plain noun, not an arrangement or rule. |
| koto-ni-natte-iru 2121419 | pattern | 面倒なことになっている means 'have ended up in a troublesome situation', not the arrangement or rule pattern 〜ことになっている. |
| koto-ni-natte-iru 2121422 | pattern | 困ったことになっている means 'be in trouble', with こと as a plain noun, not an arrangement or rule. |
| koto-ni-natte-iru 2132454 | pattern | 困ったことになっている means 'be in trouble', with こと as a plain noun, not an arrangement or rule. |
| koto-ni-natte-iru 2156067 | japanese | いることになっているはずだ awkwardly doubles 'supposed to'; a native would say いるはずだ or いることになっている. |
| koto-ni-shite-iru 152449 | japanese | 'Around the pond' should be written 池の周り, not 池の回り. |
| koto-ni-shite-iru 152558 | reading | 夜更かし is read よふかし, not よるふかし. |
| koto-ni-suru 1585237 | words | 行く means "to go" in this sentence, not "to try". |
| koto-ni-suru 1585237 | reading | 店 standing alone here is read みせ, not てん. |
| koto-ni-suru 9725229 | pattern | 見なかったことにする means to pretend not to have seen, not to decide to do something. |
| koto-ni-wa 10135784 | pattern | ついたことに here is nominalizer こと plus に marking the cause of びっくりする, not the sentence adverbial 〜ことに. |
| koto-tote ai-76e6c77c | solvers | sonnet picked 〜ものだから / 〜もので |
| koto-tote ai-88f23178 | solvers | sonnet picked 〜ものだから / 〜もので |
| koto-tote ai-bd08c1f9 | solvers | sonnet picked 〜ものだから / 〜もので |
| koto-tote ai-e26bf7de | solvers | sonnet picked 〜ものだから / 〜もので |
| koto-tote ai-ea843fb7 | solvers | sonnet picked 〜ものだから / 〜もので |
| koto-tote ai-f29f53cd | solvers | sonnet picked 〜ものだから / 〜もので |
| koto-wa-ga ai-08447157 | solvers | haiku picked 〜ようでは, 〜けど / 〜けれども |
| koto-wa-nai 175196 | english, words | ことはない means "there's no need to", not "it's no use", and 生きる here means "to live", not "to be in use". |
| ku-nai-katta-ku-nakatta 10759885 | english | The Japanese says "Doesn't it kind of stink?", not "What's that smell?", so a learner could not reach it from the English. |
| ku-nai-katta-ku-nakatta 10901760 | reading | 辛くない meaning "not spicy" is read からくない, not つらくない. |
| ku-nai-katta-ku-nakatta 125689 | english | The Japanese says "please make it so that it doesn't hurt", which a learner could not reach from "Please be gentle". |
| ku-nai-katta-ku-nakatta 126814 | english | "Are not you ashamed" is not correct English; it should be "Aren't you ashamed of yourself?" |
| ku-naru-ni-naru 10911438 | reading | 小説家 is read しょうせつか, not しょうせついえ. |
| ku-naru-ni-naru 123818 | pattern | 無くなった here is the verb 無くなる (to disappear), not an adjective plus なる meaning "become". |
| ku-naru-ni-naru 125684 | pattern | なくなりました here is the verb なくなる (to disappear), not an adjective or noun plus "become". |
| ku-naru-ni-naru 1271622 | pattern | なくなった here is the verb なくなる (to disappear, run out), not an adjective or noun plus "become". |
| ku-naru-ni-naru 137263 | english | The obscure idiom 'the fat will be in the fire' would never lead a learner to 大変な事になるよ. |
| ku-naru-ni-naru 226998 | pattern | お世話になる is a set idiom meaning "to receive someone's help", not "become". |
| ku-naru-ni-naru 228813 | english, pattern | The Japanese means "I'll help you anytime", which the English is too free to lead to, and 力になる is an idiom for "to help", not "become". |
| ku-naru-ni-naru 8663415 | pattern | ためになる is a set idiom meaning "to be beneficial", not "become". |
| ku-naru-ni-naru 8964964 | pattern | 気になる is a set idiom meaning "to bother one" or "be on one's mind", not "become". |
| kurai-gurai 11584311 | english | The English says "at 6 a.m." without "about", so it leaves out the meaning of くらい that is being tested. |
| kurai-gurai-extent 10081844 | pattern | 3つぐらい means "about three years", so ぐらい is approximation, not extent. |
| kurai-gurai-extent 1031942 | pattern | 幾つぐらい means "about how old", so ぐらい is approximation, not extent. |
| kurai-gurai-extent 11056170 | words | 歌 here means the singing or vocals, not "song". |
| kurai-gurai-extent 11344093 | pattern | いつぐらい means "about when", so ぐらい is approximation, not extent. |
| kurai-gurai-extent 11970312 | pattern | This is くらいなら ("rather than"), a separate pattern, not くらい of extent. |
| kurai-gurai-extent 145732 | english | 'That was fabulous' leaves out 'unbelievably' and the skill sense of うまい, so a learner could not reach this Japanese. |
| kurai-gurai-extent 173270 | pattern | This is くらいなら ("rather than"), a separate pattern, not くらい of extent. |
| kurai-gurai-extent 6628149 | japanese | 慎重にやって失敗するくらいのほうがいい oddly says it is better to be careful and fail; natural Japanese is 慎重すぎるくらいのほうがいい. |
| kurai-nara-gurai-nara 10017919 | unsuitable | It says that dying is better than living a certain kind of life, which does not suit an all-ages site. |
| kurai-nara-gurai-nara 11317063 | english | "would rather be deceived than to deceive" is not correct; it should be "than deceive". |
| kurai-nara-gurai-nara 126451 | english | "may as well not do it at all than do it" is ungrammatical; it should be "better not to do it at all than". |
| kurai-nara-gurai-nara 182956 | reading | 死(じに)んだ would read じにんだ; the reading of 死 in 溺れ死んだ should be し. |
| kurai-nara-gurai-nara 3467035 | words | 穢れる here means to be tarnished or disgraced (of a name), not "to be violated". |
| kuse-ni 108160 | unsuitable | 乞食 is widely regarded as a discriminatory term for beggars and is avoided in Japanese media. |
| kuse-ni 11101988 | japanese | うまんだよ is a misspelling of うまいんだよ. |
| kuse-ni 170678 | japanese | ため口を聞く is a miswriting; the correct kanji is ため口を利く. |
| kuse-ni 2355204 | reading | 三才下 is read さんさいした, not さんさいか. |
| kute-de 10901938 | english | "Statuesque nose" is not natural English for 鼻が高い, which means a high or prominent nose. |
| kute-de 11001317 | japanese | For the speed of a subway the correct spelling is 速くて, not 早くて, which means early. |
| kute-de 3450257 | pattern | The で in 上品でございます is part of the polite copula でございます, not the linking 〜で meaning "and". |
| kute-de 4876388 | pattern | 正直でなかった is the past negative of a na-adjective, not the linking 〜で meaning "and". |
| kute-de 9233915 | words | In うちの家, うち means "my/our (family)", not "house". |
| mada-te-inai 160157 | english | The Japanese says "I'm not used to that work yet", and a learner could not get to まだ慣れていません from "I am new to the work". |
| made 10565801 | english | The English is far too free for a learner to reach the proverb about even Buddha's face lasting only three times. |
| made 1171888 | reading | For a shop being open, 開いてます is read あいてます, not ひらいてます. |
| made 169511 | english | The English is a loosely matching proverb that says nothing of a three-year-old's soul lasting until a hundred, so a learner could not reach this Japanese from it. |
| made 188861 | reading | お供 is read おとも here, not おきょう. |
| made-ni 171831 | pattern | これまでになく is a set expression meaning 'as never before', not までに marking a deadline. |
| made-ni 171833 | pattern | ここまでにする is ここまで plus にする (stop at this point), not までに marking a deadline. |
| made-ni 175605 | words | 確定 in 確定見積もり means 'firm' or 'final', not 'decision'. |
| made-ni 179609 | words | 必ず here means 'without fail' or 'be sure to', not 'always'. |
| made-ni 234972 | english | The Japanese says 'I want to arrive by 7:00', not 'I have to be there'. |
| made-ni 4260187 | pattern | ここまでにする is ここまで plus にする (stop at this point), not までに marking a deadline. |
| made-ni 80378 | english | The Japanese says something is needed by tomorrow and says nothing about needing to know. |
| made-ni 9651101 | pattern | ここまでにする is ここまで plus にする (stop at this point), not までに marking a deadline. |
| mae-ni 11030909 | english | ひと工夫 means adding a little extra touch before eating, not 'here's a small tip'. |
| mai 143924 | words | 先 here means "ahead / in the future", not "before". |
| mai 173763 | pattern | This is the 〜ようと〜まいと construction meaning "whether or not", not まい of negative resolve or conjecture. |
| majiki ai-2c228998 | reading | 家 in 政治家 is read か, not いえ. |
| majiki ai-ece8f05e | words | 審判 here means the referee (a person), not 'refereeing'. |
| mama 86657 | pattern | 本能のままに means "as instinct dictates", which is ままに of following something, not an unchanged state. |
| marude-you-da 1186811 | english | The Japanese says she pretended to be a baby (ふりをした), not that she behaved like a real baby. |
| marude-you-da 1190317 | japanese | 王様のであるかのような is ungrammatical; the の must be removed to give 王様であるかのような. |
| masen 10193299 | english, pattern, style | すみません is a set apology rather than a 'do not' negative, it is polite rather than casual, and the Japanese says nothing about asking questions. |
| masen 227252 | reading | The は in はいりません is the topic particle (お金は + いりません) but lacks its わ reading, so it looks like the verb はいる. |
| masen 79091 | reading | The は in はいりません is the topic particle (夕食は + いりません) but lacks its わ reading, so it looks like the verb はいる. |
| masen 81548 | style, pattern | すいません is a polite ません form in a casual question, and it is a set apology rather than 'do not'. |
| masen-deshita 10626981 | pattern | すみませんでした is a set apology, not a verb meaning 'did not'. |
| masen-deshita 11296169 | pattern, words | すみませんでした is a set apology rather than 'did not', and すむ by itself does not mean 'to be sorry'. |
| masen-ka 1160401 | pattern | どいてもらえませんか is the request pattern 〜てもらえませんか, not an invitation. |
| masen-ka 145955 | pattern | ありませんか is a negative question about availability, not an invitation. |
| masen-ka 146823 | pattern | なりませんか asks whether the price can become cheaper, not an invitation. |
| masen-ka 146866 | pattern | くれませんか is a request for the listener to give something, not an invitation. |
| masen-ka 171059 | reading | The words are 今夜(こんや) and 遊(あそ)び, but the readings wrongly split them as 今(こん) and 夜遊(よあそ)び. |
| masen-ka 171059 | reading | The readings are split wrongly as 今(こん)夜遊(やあそ)び, when it should be 今夜(こんや)遊(あそ)び. |
| masen-ka 172934 | pattern | しなければいけませんか is the obligation pattern 'must I', not the invitation 〜ませんか. |
| masen-ka 174240 | pattern | ございませんか asks whether the person has any business, not an invitation. |
| masen-ka 191017 | pattern | ありませんか here is a plain negative question checking for problems, not an invitation. |
| masen-ka 194394 | words | Here もう (in もうちょっと) means "more", not "(not) any longer". |
| masen-ka 213776 | pattern | 思いませんか here is a negative question seeking agreement, not an invitation. |
| masen-ka 2224708 | pattern | 言いませんか here asks whether the person will not tell anyone, not an invitation. |
| masen-ka 232243 | pattern | 聞こえませんか is a plain negative question about perception, not an invitation. |
| masen-ka 83903 | pattern | ありませんか is a negative question about existence, not an invitation. |
| masen-ka 8808698 | pattern | 構いませんか asks whether something is acceptable, not an invitation. |
| masen-ka 8882010 | pattern | 見てませんか asks whether someone has seen him (negative �ている question), not an invitation. |
| masen-ka 9447658 | pattern | なりませんか asks whether something can be managed, not an invitation. |
| masen-ka 9799364 | pattern | ありませんか is a negative question about existence, not an invitation. |
| masen-ka 9851497 | pattern | This is the prohibition 〜てはいけません plus から, not the invitation 〜ませんか. |
| mashita 11683012 | pattern | 覚ました is the plain past of 覚ます, not the polite past 〜ました. |
| mashita 150153 | pattern | 澄ました is the plain past of 澄ます, not the polite past 〜ました. |
| mashita 215895 | english | The Japanese says it was obvious the Giants would lose, with an explanatory からね, not that they were well on the way to defeat. |
| mashita 227089 | english | お邪魔しました is a leave-taking phrase meaning "sorry to have intruded", so a learner could not reach it from "Thank you very much for your hospitality". |
| mashita 2456541 | pattern | 覚ました is the plain past of 覚ます, not the polite past 〜ました. |
| mashita 2456543 | pattern | 覚ました is the plain past of 覚ます, not the polite past 〜ました. |
| mashou 144771 | pattern | しましょう here is the speaker's offer to do something ("I'll"), not "let's". |
| mashou 173471 | english | 考えておきましょう means "I'll think about it", not "I'll remember that". |
| mashou 175172 | pattern | With "Let me check it", みましょう is the speaker's own offer, not "let's". |
| mashou 190220 | pattern | おごりましょう is the speaker's offer "I'll treat you", not "let's (do)". |
| mashou 191352 | english | 握手しましょう means "Let's shake hands", not the request "Please shake hands". |
| mashou 2782591 | pattern | どうしましょう asks "what should I do?", not "let's (do)". |
| mashou 5348541 | english | ご一緒しましょう offers or proposes to go along ("I'll go with you"), not the obligation "I should go with you". |
| mashou-ka 207196 | english | 持ちましょうか offers to hold or carry the box, but "Shall I have that box?" suggests taking or receiving it. |
| mashou-ka 4272406 | japanese | Offering to come to the listener needs 行きましょうか, so 私が来ましょうか is unnatural. |
| mashou-ka 5053 | english | 会いましょうか proposes meeting ("Shall we meet tomorrow?"), while the English asks to confirm an existing plan. |
| mashou-ka 8953857 | words | 貸す means "to lend", not "to hand". |
| masu 192771 | english | The Japanese says よく (often), but the English gives no hint of it. |
| me 1166280 | english | 二年目 means the car is in its second year, not that it is two years old. |
| meku 11178738 | pattern | 時めく here is a set verb meaning "be at the height of fame", not the suffix 〜めく "show signs of". |
| meku ai-2da7c738 | words | すっかり here means 'completely' or 'quite', not 'all'. |
| meku ai-5f80db09 | japanese | 古代めく is not a natural collocation, and a native would say 古代風に見えた or 古めいて見えた. |
| meku ai-7ec6ea82 | english | 'as if hiding something' is not in the Japanese, so a learner would try to translate extra content. |
| meku ai-93bd6e13 | solvers | sonnet picked 〜っぽい, 〜じみる / 〜じみた |
| meku ai-ab5cff27 | solvers | haiku picked 〜じみる / 〜じみた, 〜っぽい |
| meku ai-b2011401 | english | 'theatrical-like' is not correct English; it should be 'theatrical' or 'play-like'. |
| mitai 11110344 | english | The English states a plain fact, but the Japanese says he "seems" to be interested, so a learner would not know to use みたい. |
| mitai 83925 | english | The English states a cold is coming on, but the Japanese says "it seems I've caught a cold", so the "seems" of みたい is missing. |
| mo 1284071 | english | The Japanese says "Let me in, too", but the English leaves out the "too" that 私も expresses. |
| mo 176800 | english | The English has no 'you too', so a learner could not get to 君も, which is the tested pattern. |
| mo 4757719 | japanese | 受けました without an object suggests taking a test or the like; 'I also got it' would be もらいました or 受け取りました. |
| mo-ba-mo 11029289 | japanese | する時もあれば does not pair with 遊んだりもします; it should be 遊ぶ時もあります. |
| mo-ba-mo 143546 | japanese | 数学を好きな生徒 is awkward and models the wrong particle for learners; it should be 数学が好きな生徒. |
| mo-ba-mo 150093 | reading, words | Paired with 褒美, 罰 meaning punishment is read ばつ, while ばち means divine retribution. |
| mo-ba-mo 193350 | pattern | This is a plain ば conditional with もっと, not the 〜も〜ば〜も pattern, and there is no particle も. |
| mo-ba-mo 193582 | pattern | this is the conditional もし〜なければ with 誰も (no one), not 〜も〜ば〜も meaning 'both ... and'. |
| mo-ba-mo 227495 | pattern | This is a plain ば conditional plus どんな〜でも, not the 〜も〜ば〜も pattern meaning both/and. |
| mo-emphasis 12146418 | pattern | In あと1時間もすれば the も marks a rough sufficient amount ("in another hour or so"), not "as much as" or "not even one". |
| mo-emphasis 227006 | pattern | The marked もらえます is the potential of the verb もらう, not the emphatic particle も after a quantity. |
| mo-emphasis 235779 | pattern | In 1時間もたてば the も marks a rough sufficient amount ("in just an hour or so"), not "as much as" or "not even one". |
| mo-kamawazu ai-f3340cd4 | japanese | 費用 means the expense of a project or activity and does not go with buying things one likes; a native speaker would say 値段もかまわず. |
| mono-da 10675374 | pattern | もの here is a plain noun referring to the rumor (a groundless one), not the ものだ of natural truth, nostalgia or deep feeling. |
| mono-da 10917241 | pattern | もの here is a plain noun meaning "thing (Tom made)", not the 〜ものだ grammar. |
| mono-da 116422 | pattern | もの here is a plain noun referring to the answer ("a reasonable one"), not the 〜ものだ grammar. |
| mono-da 177065 | english, pattern | 君は大したものだ means "you're really something", not "I'm proud of you", and 大したもの is a set phrase rather than the 〜ものだ pattern. |
| mono-da 222782 | pattern | もの here is a plain noun meaning "thing (Foster wrote)", not the 〜ものだ grammar. |
| mono-da 79567 | reading | 厄介者 is read やっかいもの, not やっかいしゃ. |
| mono-da 8671149 | pattern | もの here is a plain noun referring to the book ("an old one"), not the 〜ものだ grammar. |
| mono-de-wa-nai 10989326 | english | The Japanese is a reflective "one really shouldn't listen to people's breakup stories", not "I beg of you not to". |
| mono-ga-aru 10188191 | pattern | ものがある here literally means "there are things that come into view", not the emphatic 〜ものがある pattern. |
| mono-mon 10459619 | pattern | 楽しんだもん勝ち is the set expression 〜もの勝ち ("whoever does it wins"), not the sentence-ending もん of excuse. |
| mono-nara ai-8c18c694 | words | 休める here is the potential form 'to be able to take a day off', not 'to rest'. |
| mono-no 11992680 | words | 寝る here means to fall asleep, not "to go to bed", which is ベッドに入る in this sentence. |
| mono-no 198491 | words | 進む is glossed "to go forward", but here it is part of the idiom 気が進まない, "to not feel like it". |
| mono-no ai-7ee8cfe8 | words | 出る here means 'to graduate from', not 'to be found'. |
| mono-no ai-f690e338 | words | 大変 here means 'hard, tough', not 'very'. |
| mou-ta 10298606 | pattern | もう here goes with やめる and means 'no longer, now', not 'already have done'. |
| mou-ta 11029673 | pattern | 沈もうとしていた is the volitional form + とする (be about to), not the adverb もう with a past verb. |
| mou-ta 12829765 | words | 返す here means 'to give back, to return', not 'to do ... back'. |
| mou-ta 158767 | pattern | もう一度 means "once more", not "already". |
| mou-ta 193976 | japanese | 夜中を過ぎた is unnatural because 夜中 is a stretch of the night, not the point of midnight; もう夜中だ or 十二時を過ぎた is natural. |
| mou-ta 194076 | pattern | もう少し means "a little more", not "already". |
| mou-ta 194568 | pattern | もう followed by a comma is an exclamation of exasperation here, not "already". |
| mou-ta 3367338 | unsuitable, pattern | The sentence expresses a wish to die, and もう with 死にたくなってきた does not mean "already have done". |
| mou-ta 85897 | pattern | もう歩けなかった means "could not walk any more", not "already (have done)". |
| mou-ta 8615811 | pattern | もう modifies 知ってる inside the quotation, not the marked 思ってた, so this is not もう〜た. |
| muki-muke 112415 | words | 書き直す means to rewrite, not "to write out". |
| muki-muke 8586284 | words | 思う means to think; the wanting is expressed by 〜たい in 書きたい, not by 思う. |
| n-bakari 11307475 | english | "Began an exultation to what he perceived as God" is not natural English and omits the "almost jumping up" idea and seeing the figure, so a learner could not reach this Japanese. |
| n-bakari ai-9c9c2d00 | solvers | haiku picked 〜とばかりに |
| n-desu-no-desu 164225 | pattern | かばんです is the noun かばん + です, not the explanatory んです. |
| n-desu-no-desu 223135 | words | 色 means "color" in this sentence, not "look". |
| n-desu-no-desu 9846153 | pattern | The marked なんですぐ is なんで (why) + すぐ (right away), not the explanatory んです. |
| na-na-adjective 3589664 | reading | 今 is read いま here, not こん. |
| na-prohibition 10154272 | reading | 仇 in 恩を仇で返す is read あだ, not きゅう. |
| na-prohibition 10572122 | pattern | 優しくな is a shortened positive request (be kind), not the prohibition な. |
| na-prohibition 10906767 | pattern | The な in 気になるな is a sentence-ending particle expressing feeling, not a prohibition. |
| na-prohibition 11178858 | reading, words | 怖れる is read おそれる, not こわれる, and the word is 怖れる "to fear", not 怖い "scary". |
| na-prohibition 11377028 | english | 自分に負けるな means "don't give in to your own weakness", not "don't blame yourself". |
| na-prohibition 192268 | reading | 放すな is read はなすな here, not ほかすな. |
| na-prohibition 195802 | pattern | The な in 無理ですな is a sentence-ending particle like ね, not a prohibition. |
| nado 148832 | pattern | など here is the dismissive/emphatic use with a negative ("never any such thing as"), not "etc.; such as". |
| nado 3464951 | words | 山 here is part of 山ほど ("heaps of"), and it never means "forest". |
| nado ai-81f923f1 | japanese | 祭りには歌や踊りなどがあります sounds like a textbook; a speaker would say something like お祭りでは歌や踊りなどが楽しめます. |
| nagara 10697620 | reading, words | 駄弁った is the verb 駄弁る, read だべった (not だべんった) and meaning to chat, not the noun だべん 'foolish tale'. |
| nagara 11029781 | pattern | いいながら is the concessive ながら (although I say), not two actions done at the same time. |
| nagara 2561738 | pattern | 恥ずかしながら is a set phrase meaning 'though I'm embarrassed to say', not two actions at the same time. |
| nagara-mo ai-9d555de4 | japanese, pattern | To express regret at a cancellation, natives use the set phrase 残念ながら without も, and there is no real 'although' contrast here. |
| nagara-mo ai-ec7d5885 | reading, japanese, words | 夜更かし is read よふかし, not よるふかし, so 夜(よる) is also wrong as a main word, and つい needs 夜更かしをしてしまいます to sound natural and match "end up". |
| nagara-ni-nagara-no 10169483 | words | お酒 here means "alcoholic drink" in general, not "sake". |
| nagara-ni-nagara-no ai-15aa45d2 | japanese | 家にいながらに is unnatural; a native speaker says 家にいながらにして or 家にいながら. |
| nagara-ni-nagara-no ai-f16acf6c | solvers | haiku picked 〜ながら（while） |
| nai 10181518 | pattern | ない in 関係ない is the adjective 'there is no', not the plain negative of a verb. |
| nai 10181635 | pattern | ない in 聞いたことない is the adjective ない of ことがない 'have never', not the plain negative of a verb. |
| nai 10276739 | pattern | じゃない here negates the pronoun これ (is not), not a verb (do not; will not). |
| nai 10932453 | english, pattern | おっといけない is a set exclamation meaning 'Oops!', not 'Sorry, it's not good' and not a 'do not / will not' verb negative. |
| nai 148635 | words | 出る does not mean 'to get to' here; it is part of the idiom 手も足も出ない 'to be helpless'. |
| nai 2432348 | pattern | The ない in 危ない is part of the i-adjective itself, not the plain negative of a verb. |
| nai-kagiri 1058312 | words | 聞く耳 in 聞く耳を持たない means willingness to listen, not "acute ear". |
| nai-kagiri 1650127 | words | 連絡 means contact or getting in touch, not "meeting". |
| nai-koto-ni-wa ai-d2de2a2f | solvers | haiku picked none |
| nai-koto-wa-nai ai-3fd10034 | reading | 辛い means spicy here and must be read からい, not つらい. |
| nai-made-mo ai-0da8d2b3 | words | 見舞い here means a visit to a sick person, and the gloss "call" is misleading next to 電話. |
| nai-made-mo ai-1c3c89ca | solvers | haiku picked 〜ずにはすまない / 〜ないではすまない |
| nai-made-mo ai-61170bf8 | words | 心 in 心のこもった means heart or care, not "mind". |
| nai-made-mo ai-8b13c042 | words | 腕 here means skill, not "arm". |
| nai-made-mo ai-8eabb2c7 | solvers | haiku picked 〜んがため(に) |
| nai-mono-de-mo-nai ai-9b62b2ed | english | "A breakdown like this, it's not impossible for me to fix it myself" is not a correct English sentence. |
| nai-mono-de-mo-nai ai-a602dc1a | words | 間に合う here means to be in time, not "to make do". |
| nai-mono-de-mo-nai ai-d71e410d | english | 'If only I had time' expresses a wish and does not fit the main clause, while 時間さえあれば means 'as long as I have time'. |
| nai-mono-de-mo-nai ai-f3deb06e | pattern | 行かないものでもない expresses grudging, stiff concession, so a native speaker would not choose it for a casual plan depending on good weather and would say 行くかも. |
| nai-to-ikenai-nakucha 11064137 | english | The English says "together", but the Japanese has no 一緒に or similar word. |
| nai-to-ikenai-nakucha 182600 | english | "Make some time" reads as setting time aside, while the Japanese means "we have to hurry and go". |
| nai-to-ikenai-nakucha 5065477 | english | The Japanese means "I have to work again", but "I can't not work again" reads as "I can't be without work again". |
| naide 1172838 | pattern | 運転しないで is a quoted negative request ("please don't drive"), not "without doing" or "instead of doing". |
| naide 156631 | reading | 家 in 家にいた is read いえ or うち, not か. |
| naide 2080672 | pattern, words | 電話しないで is a quoted negative request ("don't call"), not "without doing", and 言う here means "to tell", not "to call". |
| naide 3373650 | words | 言え is the imperative of 言う (to say), not 言える (to be possible to say). |
| naide 3402635 | pattern | This is 〜ないでほしい (wanting someone not to do something), not "without doing" or "instead of doing". |
| nakanaka-nai 10808987 | english | "Hard come by" is incorrect and should be "hard to come by". |
| nakanaka-nai 1181338 | pattern | Here なかなか means "pretty" and modifies いい, and じゃない is a comment ending, so it is not "not easily". |
| nakanaka-nai 199312 | pattern | Here なかなか means "quite" and じゃないか seeks agreement, so it is not "not easily". |
| nakanaka-nai 8513255 | english | The Japanese says the speaker just can't find a place to fit in, but the English only says they looked for one. |
| nakanaka-nai 886062 | reading | 話下手 is read はなしべた, with rendaku, not はなしへた. |
| nani-ka-dare-ka-doko-ka 138798 | words | 他 here means "other/else", not "somewhere else". |
| nani-ka-dare-ka-doko-ka 138800 | words | 他 here means "other/else", not "somewhere else". |
| nani-ka-dare-ka-doko-ka 8667779 | words | 他 here means "other/else", not "somewhere else". |
| nani-ka-dare-ka-doko-ka 8718358 | words | 他 here means "other/else", not "somewhere else". |
| nani-mo-nai-dare-mo-nai 679927 | english | 何も見ません means "I don't look at/watch anything", while "I don't see anything" is 何も見えません. |
| nani-mo-nai-dare-mo-nai 679931 | japanese | For "can't see anything" a native speaker says 何も見えません, as 見られません means having no chance or permission to watch. |
| nanka-nante 12057955 | unsuitable | The sentence is about illegal drugs. |
| nanka-nante 4772849 | pattern | なんて here is 何て ("what" + quotative) in なんていう, not the dismissive particle なんて. |
| naosu 10540231 | words | かける here means to make (a phone call), not "to bet". |
| naosu 228882 | pattern | 直す here is the independent verb "to cure/fix" a habit, not the suffix 〜直す meaning "redo". |
| naosu 2355664 | pattern | 直した here is the independent verb 直す meaning to fix, not the suffix 〜直す attached to a verb stem. |
| naosu 2737847 | pattern | 直す here is the standalone verb "to repair", not the suffix 〜直す meaning to redo. |
| naosu 3563621 | pattern | 直す here is the independent verb meaning to convert, not the suffix 〜直す meaning to redo. |
| naosu 9055010 | words | つらさ (pain) is not in the sentence; it is a mis-split of あいつら + さ. |
| nara 84318 | pattern | This is the set expression XもXならYもY (both are as bad as each other), not conditional or topic なら. |
| nara-de-wa ai-4ca8aaf1 | reading | 港町 as a common noun meaning port town is read みなとまち, not みなとちょう. |
| nara-mada-shimo ai-61d2967d | reading | 辛い and 辛すぎて mean spicy here and must be read からい and からすぎて, not つらい and つらすぎて. |
| nari ai-39e3daf1 | words | 起こす in めまいを起こす means to have or suffer (an attack of dizziness), not to stand something up. |
| nari-nari ai-f61b9c6c | pattern | 〜なり〜なり offers options for a choice or suggestion, so a native speaker would use 見たり散歩したりして for this habitual description. |
| nari-ni-nari-no 10329997 | pattern | 言いなりになる is a set noun meaning doing as one is told, not 〜なりに 'in one's own way'. |
| nasai 164338 | words | 任せる here means to entrust or leave something to someone, not "to let". |
| nasai 7430477 | english | "Watch yourselves!" means "be careful", but the Japanese tells people to look at something by themselves. |
| nashi-ni-wa 4899 | reading | 術 in 生きる術 is read すべ, not じゅつ. |
| ne 1278406 | pattern | Here ね softens a request ("keep smiling, okay?") and does not seek agreement or share a feeling. |
| ne 2312105 | pattern | ね here softens a negative request (〜ないでね) and does not seek agreement or share a feeling as "isn't it?; right?" says. |
| ne 98914 | english | "He is cool" is normally read as stylish (かっこいい), whereas 冷静 means calm and level-headed. |
| ni-atatte ai-8f64d53a | pattern | にあたって is for one's own preparation or action at an important step, so for a father's gift a native would say 就職祝いに. |
| ni-atatte ai-d72d67f4 | reading | 専門家 is read せんもんか, not せんもんいえ. |
| ni-atatte ai-dd917986 | solvers | haiku picked 〜にあたって, 〜に先立って |
| ni-atatte ai-fcc453e6 | reading | With を and the meaning 'to open a shop', 開く is read ひらく, not あく. |
| ni-atte ai-ad0cfc10 | japanese | Without こそ the sentence sounds incomplete; a native speaker would say 逆境にあってこそ for 'it is in adversity that'. |
| ni-hikikae ai-bcaff902 | words | 来る means "to come" here, not "to get". |
| ni-iku 105292 | pattern | 会いに来る means "come to do", not "go to do" as the pattern 〜に行く says. |
| ni-iku 149098 | english | The Japanese says 車で (by car), but the English does not mention a car. |
| ni-iku 150449 | pattern | 会いに来て means "come to do", not "go to do" as the pattern 〜に行く says. |
| ni-iku 172074 | pattern | 遊びに来て means "come to do", not "go to do" as the pattern 〜に行く says. |
| ni-iku 188938 | pattern | 迎えに来て means "come to do", not "go to do" as the pattern 〜に行く says. |
| ni-iku 214910 | words | すぐ means "right away" or "immediately", not "right" on its own. |
| ni-iku 80589 | english | "You can visit me" gives permission or states a possibility, while 会いに来てください is a request to come. |
| ni-iku 8736597 | japanese | For the speaker's own intention, natural Japanese is 食べに行こうと思う; 行くと思う sounds like a prediction. |
| ni-itaru-ni-itatte-ni-itatte-wa ai-ada1a07e | words | 全くする = "to accomplish" is wrong here, because 全く is the adverb "(not) at all" modifying せず. |
| ni-itaru-ni-itatte-ni-itatte-wa ai-d10bcf25 | english | "To reach right down to this day" is not correct English; it should be "To this day" or "Even now". |
| ni-kagiru 10838458 | english | "a ice cold beer" is incorrect English and should be "an ice-cold beer". |
| ni-kagiru 11149257 | english | The English says only blueberry muffins are available, but the Japanese says nothing beats them in the morning. |
| ni-kagiru 189566 | words | 雨 means "rain", not "rainy day", which is 雨の日. |
| ni-kagitte 11561486 | japanese | シャワーをしている and 電話がかかるんだ are unnatural here; a native would say シャワーを浴びている and 電話がかかってくるんだ. |
| ni-kagitte 2182977 | words | いいこと is not "good thing" here, because いい belongs to やらなくていい ("don't have to do"). |
| ni-kagitte ai-b6a6d3cc | words | 出る here means to come up or appear on an exam, not "to come from". |
| ni-kakete-wa ai-1125a261 | words, level | 出る does not mean "to come from" here, and the set idiom 右に出る者はいない (no one surpasses) is harder than N2. |
| ni-kakete-wa ai-5f3f9bdb | words | 負ける means to lose or be beaten, not "to be second", which is only taken from the English idiom. |
| ni-kakete-wa ai-98039711 | japanese | 知識にかけては does not go well with 詳しい, since one is 詳しい about computers, not about knowledge; パソコンにかけては would be natural. |
| ni-kakete-wa ai-bbfd3ae4 | japanese | うまさにかけては followed by プロのようです is awkward and can sound like "she seems to be a professional"; a native would say 妹の歌のうまさはプロ並みです. |
| ni-kakotsukete 3598515 | english | The English leaves out the idea of using things as a pretext (にかこつけて), so a learner could not reach this Japanese. |
| ni-kakotsukete ai-b10e1932 | pattern | With 忙しさ and the regretful 怠けてしまった, a native speaker would choose 忙しさにかまけて, not にかこつけて. |
| ni-kanshite-ni-kansuru 12631926 | reading | 実 in 実のところ is read じつ, not み. |
| ni-kanshite-ni-kansuru 222150 | english, style | The Japanese says "sorry I can't be of much help on this matter", not anything about a reference to a work, and it ends in polite すみません though marked casual. |
| ni-kanshite-ni-kansuru 2245125 | english | "Have no ear for music" means lacking musical sense, while 門外漢 means being a layman or outsider to the field. |
| ni-kataku-nai ai-bf1d646f | japanese | The speaker is imagining the past from now, so the set phrase should be 想像に難くない, and the past 難くなかった sounds unnatural. |
| ni-kimatte-iru 10679070 | words | 好き here means "to like/love (food)", not "being in love with". |
| ni-kurabete 2494100 | reading | 幸せ者 is read しあわせもの, not しあわせしゃ. |
| ni-kuwaete ai-c4ca68b6 | reading | 今学期 is read こんがっき, not いまがっき. |
| ni-location 136938 | reading | 家 in 誰か家に is read いえ (or うち), not か. |
| ni-mo-mashite ai-264ce033 | japanese | 「にもまして」 already makes the comparison, so adding 「の方が大きかった」 is a redundant double comparison; 「うれしさにもまして、不安が大きかった」 is natural. |
| ni-mukete 81816 | reading | 的 meaning "target" is read まと here, not てき. |
| ni-mukete 9106961 | japanese | に向けて goes with verbs of departing or heading, so アルジェリアに向けて旅行しました sounds unnatural for a completed trip to Algeria. |
| ni-nottotte ai-81e88eca | japanese | in the tea ceremony one says お茶を点(た)てる, not お茶を入れる, so the verb does not go with 茶道の作法. |
| ni-oite-ni-okeru 1164929 | words | 事件 here means a criminal case or crime, not "event". |
| ni-oite-ni-okeru 176788 | english | 自らの責任において means "on your own responsibility", not "decisions about your responsibility". |
| ni-oite-ni-okeru 79178 | pattern | 手元においてある is the verb 置く (to put/keep) in 〜てある, not the grammar pattern 〜において. |
| ni-oujite 11307492 | english | The Japanese says the plans may change depending on the situation, which a learner could not get from "in a state of flux". |
| ni-oujite ai-4858b02f | words | もらう here means to receive or get points, not to get someone to do something. |
| ni-saishite ai-7b7b9979 | words | 相手 here means "the other party", not "company", which is 会社. |
| ni-saishite ai-90d38858 | reading | 保証人 is read ほしょうにん, not ほしょうじん. |
| ni-sakidatte ai-71c816e1 | solvers | haiku picked 〜に先立って, 〜にあたって |
| ni-sakidatte ai-9eb2c4de | solvers | sonnet picked 〜前に |
| ni-sakidatte ai-9f1ecba4 | japanese, words | The national anthem is 国歌, not 国の歌, and 歌 here means song, not singing. |
| ni-shiro-ni-seyo 1794532 | pattern | 楽にせよ is the imperative of 楽にする ("make it easy"), not the concessive 〜にせよ. |
| ni-shiro-ni-seyo ai-3ef4977e | pattern | For this everyday advice a native speaker would say たとえ少しでも, not 少しにせよ. |
| ni-shitagatte 120273 | pattern | 従っていたら is the main verb 従う in the ている form, not the adverbial pattern 〜に従って. |
| ni-shitagatte 1529495 | pattern | 従っておくべきだった is the main verb 従う with ておく, not the adverbial pattern 〜に従って. |
| ni-shitagatte 177250 | pattern | 従ってさえいれば is the main verb 従う in the ている form, not the adverbial pattern 〜に従って. |
| ni-shitagatte 183856 | pattern | 従ってください is the main verb 従う in a request, not the adverbial pattern 〜に従って. |
| ni-shitagatte 2226031 | pattern | 従ってさえいれば is the main verb 従う in the ている form, not the adverbial pattern 〜に従って. |
| ni-shitagatte 2904879 | pattern | 従っているだけ is the main verb 従う in the ている form, not the adverbial pattern 〜に従って. |
| ni-shitagatte 3179571 | pattern | 従っておけばよかった is the main verb 従う with ておく, not the adverbial pattern 〜に従って. |
| ni-shite ai-cbb55fcf | japanese | 「監督にして初めて」 needs a potential idea such as 「完成させることができた」, so 「この作品は完成した」 does not connect naturally. |
| ni-shite-mo ai-4b2071d5 | pattern | 子どもにしても reads as 'children too' or 'from the child's standpoint', and a native speaker would say 子どもでも for 'even a child'. |
| ni-shite-mo ai-75c36cb2 | pattern | For wanting to try despite possible failure, a native speaker would say 失敗してもいいから or たとえ失敗しても, not 失敗するにしても. |
| ni-shite-mo ai-b17efdeb | solvers | sonnet picked 〜にしても, 〜にしろ / 〜にせよ, 〜とすれば / 〜としたら |
| ni-shite-mo ai-da6238c7 | pattern | For refusing to buy too many just because they are cheap, a native speaker would say 安くても or 安いからって, not 安いにしても. |
| ni-shite-wa 10982597 | pattern | This is 蔑ろにする plus the prohibition 〜てはいけない, not 〜にしては meaning 'for (considering)'. |
| ni-shite-wa 144802 | pattern | This is あてにする plus the prohibition 〜てはいけない, not 〜にしては meaning 'for (considering)'. |
| ni-shite-wa 149863 | pattern | This is 人のせいにする plus the prohibition 〜てはいけない, not 〜にしては meaning 'for (considering)'. |
| ni-shite-wa 171789 | pattern | This is おしまいにする plus the suggestion 〜てはどう, not 〜にしては meaning 'for (considering)'. |
| ni-shite-wa 2101469 | pattern | This is 無駄にする plus the prohibition 〜てはいけない, not 〜にしては meaning 'for (considering)'. |
| ni-shite-wa 2935006 | pattern | This is 鵜呑みにする plus the prohibition 〜てはならない, not 〜にしては meaning 'for (considering)'. |
| ni-sokushite ai-065a92c5 | solvers | haiku picked 〜に則って, 〜に基づいて |
| ni-sokushite ai-32cbfe3b | solvers | haiku picked 〜に基づいて |
| ni-sotte 3598254 | english | お乗り継ぎのお客様 means transfer passengers, not "if you are crossing". |
| ni-soui-nai ai-242126a9 | words | かかる here means to cost or be required, not to deal with. |
| ni-soui-nai ai-45ed3d70 | pattern | に相違ない is a stiff, written expression, and a native speaker would say に違いない for a casual remark about a shop. |
| ni-soui-nai ai-7e9a11c1 | pattern | 〜に相違ない is stiff, formal written language, so a native speaker would say に違いない or きっと〜 about their own mother's worry. |
| ni-soui-nai ai-806d7ab2 | pattern | 内容に相違ありません here literally says there is no discrepancy in the contents, not the conjecture pattern meaning must be. |
| ni-suginai 4865224 | reading | 政治家 is read せいじか, not せいじいえ. |
| ni-sureba-ni-shitara ai-5a2b43a4 | words | 決まる here is part of に決まっている, meaning surely or of course, not to be a custom. |
| ni-sureba-ni-shitara ai-b8fbbe92 | pattern | For something being too difficult for a child, a native speaker would say 子どもには, not 子どもにすれば. |
| ni-suru 10087709 | pattern | 後回しにする means 'put off', not 'decide on; choose'. |
| ni-suru 10087713 | reading, pattern | 止めて meaning to quit a habit is read やめて, not とめて, and 先延ばしにする means 'to put off', not 'decide on'. |
| ni-suru 10457197 | pattern | 耳にする is a set phrase meaning 'hear', not 'decide on'. |
| ni-suru 10614489 | pattern | 無駄にする means 'to waste', not 'decide on' or 'choose'. |
| ni-suru 10643571 | pattern | With the English 'Where do I sign?', どこにする is the place particle に plus する 'to do', not 'decide on'. |
| ni-suru 11668622 | reading, pattern | 細切り is read ほそぎり, and にします here means 'make into (strips)', not 'decide on' or 'choose'. |
| ni-suru 11724682 | pattern | 足蹴にする is a set idiom meaning "treat badly", not にする for deciding or choosing. |
| ni-suru 117314 | pattern, english | 異にする is the set verb meaning 'to differ', not 〜にする 'decide on', and 趣を異にする means 'differs in character', not 'belongs to a different category'. |
| ni-suru 11922043 | pattern | 耳にする is a set phrase meaning 'hear', not 'decide on'. |
| ni-suru 11922044 | pattern | 耳にする is a set phrase meaning 'hear', not 'decide on'. |
| ni-suru 12098568 | pattern, reading | 私のせいにする means 'blame on me', not 'decide on', and 止めて here is read やめて, not とめて. |
| ni-suru 12312122 | pattern | そんなにする is the adverb そんなに plus する 'to cost', not 'decide on'. |
| ni-suru 144382 | pattern | 馬鹿にする is a set phrase meaning 'make fun of', not 'decide on'. |
| ni-suru 145831 | pattern | 後回しにする means 'put off', not 'decide on; choose'. |
| ni-suru 150600 | reading, words, pattern | 金 meaning money is read かね, not きん; と金 'promoted pawn' is not a word in this sentence; and 無駄にする means to waste, not to decide on. |
| ni-suru 158942 | pattern, words | 他に is 'else' followed by する 'do', not 'decide on', and 他 here means 'else/other', not 'somewhere else'. |
| ni-suru 169031 | pattern | 中途半端にする here means to leave something half-done, not to decide on or choose it. |
| ni-suru 175860 | pattern | 気にする is a set phrase meaning 'worry about', not 'decide on'. |
| ni-suru 176769 | pattern | 幸せにする means 'make someone happy' (causing a change of state), not 'decide on'. |
| ni-suru 204815 | pattern | 複雑にする means 'make complicated', not 'decide on'. |
| ni-suru 227105 | pattern | どのように is the adverb 'how' followed by する 'do', not 〜にする 'decide on'. |
| ni-suru 234750 | pattern | 気にする is a set phrase meaning 'worry about', not 'decide on'. |
| ni-suru 235547 | pattern | This is 一度に (at once) plus しようとする (try to do), not 〜にする meaning decide on. |
| ni-suru 2717583 | pattern | 〜のせいにする means 'blame on', not 'decide on'. |
| ni-suru 2976064 | pattern | ものにする is an idiom meaning 'to master', not 'decide on'. |
| ni-suru 80908 | pattern | 無駄にする means 'to waste', not 'decide on'. |
| ni-suru 81927 | pattern | 幸せにする means 'make someone happy', not 'decide on' or 'choose'. |
| ni-suru 81929 | pattern | 幸せにする means 'make (someone) happy', a causative change of state, not 'decide on'. |
| ni-suru 83759 | pattern | 中途半端にする here means to do or leave something half-done, not to decide on or choose it. |
| ni-suru 8555397 | pattern | 本当に is the adverb 'really' followed by the verb する 'do', not 〜にする 'decide on'. |
| ni-suru 8572113 | pattern, words | 通りにする means 'do as (told)', not 'decide on', and 通り here means 'as; the way', not 'street'. |
| ni-suru 9431892 | pattern | 秘密にする here means "keep/make something a secret", not "decide on" or "choose". |
| ni-suru 9671655 | pattern | 1つにします means 'make into one', not 'decide on' or 'choose'. |
| ni-suru 96837 | pattern | 粉にする means 'turn into flour' (change of state), not 'decide on'. |
| ni-taeru-ni-taenai 236790 | reading, pattern | 堪えます should be read たえます here, and it means physically withstanding shock, not "be worth" or "unbearable to". |
| ni-taeru-ni-taenai ai-1d57e6e4 | reading | 堪える in this pattern is read たえる, not こたえる. |
| ni-taeru-ni-taenai ai-226e3940 | reading | 堪えなかった in this pattern is read たえなかった, not こたえなかった. |
| ni-taeru-ni-taenai ai-3d5ae3a8 | reading | 堪えない in this pattern is read たえない, not こたえない. |
| ni-taeru-ni-taenai ai-3dc8cf63 | reading | 堪える in this pattern is read たえる, not こたえる. |
| ni-taeru-ni-taenai ai-4926eece | reading, japanese | 堪えない is read たえない, and 遺憾 does not suit mourning a person's early death, where 哀惜の念に堪えない is used. |
| ni-taeru-ni-taenai ai-b2226b60 | reading | 堪えません in 感謝の念に堪えません is read たえません, not こたえません. |
| ni-taeru-ni-taenai ai-b738b6cb | reading | 堪えない in this pattern is read たえない, not こたえない. |
| ni-taeru-ni-taenai ai-c6bc4aaf | japanese | 専門の人が見るに堪える資料 sounds translated; a native speaker would say something like 専門家が見ても役に立つ資料. |
| ni-taeru-ni-taenai ai-e38a97dc | reading | 堪えない in this pattern is read たえない, not こたえない. |
| ni-taeru-ni-taenai ai-f5a2db2a | japanese, english | 長年の実験にも堪える would mean the material withstands years of experiments, not that it is worth them, and it is an odd thing to say of 資料. |
| ni-taishite 10901634 | english | 繊維に対して直角に means across the grain, the opposite of 'along the grain'. |
| ni-taishite 180573 | words | 出る here means 'to be paid or given', not 'to get to'. |
| ni-taishite 184681 | words | 鈍感 here means insensitive, not "thickheaded" (stupid). |
| ni-taishite 7298719 | english | The Japanese means "Weren't you supposed to take responsibility for everything that happened?", not a simple check that the person is responsible. |
| ni-taishite 9851635 | reading | 家 in 専門家 is read か, not いえ. |
| ni-time 11605103 | pattern | The に here belongs to になる (to become), marking the result of a change, not a point in time at which something happens. |
| ni-time 12496951 | words | ろ in 待ってろ is an imperative ending, not 'six'. |
| ni-time 9042029 | english | 'Call on you' means to visit, but 電話します means to telephone. |
| ni-todomarazu 6855716 | words | 一つ here means "one" or "a", not "just", which is the meaning of ただ. |
| ni-totte 10774867 | reading | 大ごと is read おおごと, not だいごと. |
| ni-totte 11076993 | english | The Japanese says "For me, everything is a learning experience", which a learner could not reach from "I'm always learning something new". |
| ni-totte 143607 | pattern | This is the particle に plus とる (to get sleep) in 十分にとる, not 〜にとって "for". |
| ni-totte 205386 | pattern | This is に plus とっておく (to set aside, save), not 〜にとって "for". |
| ni-totte 209683 | english | The English says "this dictionary" but the Japanese その辞書 means "that dictionary". |
| ni-totte 8495732 | japanese | 嘘は習い性となる is unnatural for a present state; it should be something like 習い性となっている. |
| ni-tsuite 10309002 | pattern | 後について here is the verb 付く 'to follow after', not 'about; concerning'. |
| ni-tsuite 10903275 | reading | お話しください is read おはなしください, so 話 should be はな, not はなし before し. |
| ni-tsuite 163671 | pattern | 後について here is the verb 付く 'to follow after', not 'about; concerning'. |
| ni-tsuite 164794 | pattern | Here ついて is the verb つく (to follow after someone), not 〜について "about". |
| ni-tsuite 191141 | pattern | 位置について is the verb つく 'to take one's position', not 'about; concerning'. |
| ni-tsuite 194978 | pattern | Here ついて is the verb つく (to sit down at a table), not 〜について "about". |
| ni-tsuki ai-47662feb | english | The Japanese only says "per time" (一回) and never mentions a phone call, so a learner could not get from "per call" to this sentence. |
| ni-tsuki ai-eaa10351 | solvers | haiku picked none |
| ni-tsurete 225478 | words | The word in the sentence is いくらか 'somewhat', not いくら 'how much'. |
| ni-tsurete 79769 | reading | 夜が更ける is a set phrase read よがふける, not よるがふける. |
| ni-watatte ai-24151e2d | english | 外国に支配された means ruled by a foreign country, but the English says "by foreigners", which would lead a learner to 外国人. |
| ni-watatte ai-2c4760f2 | japanese | 細かい点にわたって is unnatural; a native speaker would say 細部にわたって or 細かい点にまでわたって. |
| ni-watatte ai-952e5354 | solvers | sonnet picked 〜にわたって, 〜を通じて / 〜を通して |
| ni-yoru-to-ni-yoreba 145174 | reading | 大火事 is read おおかじ, not だいかじ. |
| ni-yoru-to-ni-yoreba 8888418 | english | The Japanese says 'According to the news, Hong Kong will no longer be free', not 'When it comes to the news' or 'has already lost'. |
| ni-yotte-ni-yoru 10901542 | words | The word in the sentence is 何者か 'someone', not 何者 'who'. |
| ni-yotte-ni-yoru 121341 | words | 水 is only part of 水ぶくれ 'blister' here and does not mean 'water' as a separate word. |
| ni-yotte-ni-yoru 13479133 | english | 'Substances' is plural, so 'its properties' should be 'their properties'. |
| ni-yotte-ni-yoru 138317 | unsuitable | The sentence describes soldiers killing many villagers, which is too cruel for an all-ages learning site. |
| ni-yotte-ni-yoru 202824 | pattern | 店によって is the verb 寄る 'to drop in', not the pattern 〜によって. |
| ni-yotte-ni-yoru 9779187 | words | The sentence has the noun 白いちご (白 + いちご 'white strawberry'), not the adjective 白い. |
| no 102548 | words | 太郎 is the personal name Taro here, not 'first son'. |
| no 10646760 | reading | 方 meaning a person (polite) is read かた here, not ほう. |
| no 11263452 | pattern | The の in 山の多い国 marks the subject of a relative clause (= 山が多い), not possession. |
| no 12703167 | english | The Japanese says someone is last year's newcomer, not that the speaker was a freshman last year. |
| no 144828 | reading, english | 心子 is two words read こころ and こ, not しんこ, and the proverb says children do not know their parents' feelings, not that a wise father knows his child. |
| no 2412133 | reading | 方 meaning a person (polite) is read かた here, not ほう. |
| no-hou-ga-yori 116137 | reading | In 一枚上手 the word 上手 is read うわて, not じょうず. |
| no-hou-ga-yori 11834432 | english | 携帯 means a mobile phone, but the English only says "telephone", so a learner would write 電話. |
| no-hou-ga-yori 12018775 | english | "I prefer to text than to talk" is not correct English; it should be "I prefer texting to talking". |
| no-hou-ga-yori 1772352 | japanese, words | 甘橙 is not a natural word for the fruit in everyday Japanese (オレンジ or みかん), and 橙 alone means a bitter orange. |
| no-koto-nominalizer 8742667 | reading | In everyday 絵を描く, 描く is read かく, not the literary えがく. |
| no-koto-nominalizer 9510587 | reading | In everyday 絵を描く, 描く is read かく, not the literary えがく. |
| no-moto-de-no-moto-ni 1037435 | reading | 下 in 法の下で is read もと, not した. |
| no-naka-de-ga-ichiban 11891587 | reading | 曲 meaning "song" is read きょく, not まが. |
| no-naka-de-ga-ichiban 11992033 | english | "Mont Blanc" does not take the article "the" in correct English. |
| no-naka-de-ga-ichiban 1625441 | words | 場所 means "place", not "room". |
| no-naka-de-ga-ichiban 4808869 | japanese, english | "Mery" is a misspelling of Mary, and 彼の referring back to メリー is unnatural and confusing. |
| no-naka-de-ga-ichiban 7981383 | english | 一番賢くない is naturally read as "the least smart", not "isn't the smartest". |
| node 8596349 | reading | 今 meaning "now" must be read いま here, not こん. |
| nomi-narazu ai-8cbf2771 | japanese | 地震は…道路も壊した with the earthquake as an agent sounds translated; a native would say 地震で、家のみならず道路も壊れた. |
| nomi-narazu ai-958ceda2 | words | 優れた here means "outstanding" or "excellent", not "to be better". |
| noni-although 10314729 | pattern | のに here means "for/in order to" (purpose), not "although". |
| noni-although 10680218 | reading | 洗濯物 is read せんたくもの, not せんたくぶつ. |
| noni-although 10899650 | pattern | 見るのに here means "in order to see" (purpose/time), not "although". |
| noni-although 11537435 | pattern | 作るのに here means "in order to make" (purpose), not "although". |
| noni-although 1175224 | english | "Even tough" is a misspelling of "Even though". |
| noni-although 11870737 | pattern | のに here means "for/in order to" (purpose), not "although". |
| noni-although 8658010 | pattern | 借りるのに here means "in order to rent" (purpose/cost), not "although". |
| noni-although 9525252 | pattern | するのに here means "for doing" (purpose/cost), not "although". |
| noni-although 9826648 | pattern | 見つけるのに here means "in finding" (purpose), not "although". |
| noni-although 9964935 | pattern | 作るのに here means "in order to make" (purpose/cost), not "although". |
| noni-purpose 9852751 | reading | 来る before a noun meaning "coming, upcoming" is read きたる here, not くる. |
| o-fumaete ai-1f31db37 | solvers | opus picked 〜に基づいて |
| o-fumaete ai-f6d14a02 | solvers | haiku picked 〜をもとに, 〜に基づいて |
| o-ii-koto-ni ai-e01add2c | reading, words | 夜更かし is read よふかし, not よるふかし, and the main word should be 夜更かし (staying up late), not 夜(よる). |
| o-kagiri-ni ai-5d57d661 | reading | 今学期 is read こんがっき, not いまがっき. |
| o-kagiri-ni ai-a88c7486 | words | 縁 here means one's ties or relationship with a person, not "family ties". |
| o-kawakiri-ni ai-88b1bf06 | words | the gloss "to ... around" for 回る is broken; here it means to travel around or tour. |
| o-kawakiri-ni ai-b9fe1da7 | words | 明らか here means clear or evident (明らかになる = to come to light), not "light". |
| o-kawakiri-ni ai-dbd019fa | words | 出す here means to open or set up (a branch), not "to start to ...". |
| o-kawakiri-ni ai-fe14a05e | words | 発表する here means to publish or release a work, not "to announce". |
| o-kinjienai ai-008a7052 | solvers | sonnet picked 〜ずにはいられない |
| o-kinjienai ai-0e9d3d9f | solvers | haiku picked 〜てたまらない |
| o-kinjienai ai-36c0312b | words | the sentence has the noun 死 (death), not the verb 死ぬ (to die). |
| o-kinjienai ai-3dc024fe | solvers | sonnet picked 〜ずにはいられない, 〜てたまらない |
| o-kinjienai ai-7ebff0c5 | solvers | sonnet picked 〜ずにはいられない |
| o-kinjienai ai-7fad0c11 | solvers | sonnet picked 〜ずにはいられない |
| o-kinjienai ai-8b7f2136 | solvers | sonnet picked 〜てたまらない, 〜ずにはいられない |
| o-kinjienai ai-cec9c9d6 | solvers | sonnet picked 〜ずにはいられない |
| o-kinjienai ai-ec5e79bf | solvers | haiku picked 〜てたまらない, 〜ずにはいられない |
| o-kinjienai ai-fdc7db4d | solvers | sonnet picked 〜ずにはいられない |
| o-megutte ai-4d54a188 | solvers | haiku picked 〜について |
| o-moto-ni ai-8612c23b | japanese | Manga is drawn, so a native writer uses 描かれた(かかれた), not 書かれた. |
| o-motte 123437 | english | "Diamond cuts diamond" is about evenly matched rivals, not using poison to control poison, so a learner could not reach this Japanese. |
| o-motte 148399 | english | The English omits 三顧の礼をもって (courteously asking him repeatedly), so a learner could never reach this Japanese. |
| o-motte ai-ca4d802d | words | 必ず here means surely or without fail, not "always". |
| o-motte ai-f07cc2e8 | japanese, english | 皆様を拍手をもって is awkward with its doubled を, and 皆様 sounds like the audience being addressed rather than "them". |
| o-ni-naru 10326400 | pattern | This is the noun お姫様 + になりたい 'want to become', not honorific お〜になる. |
| o-ni-naru 10489073 | pattern | This is the noun お友達 + になりたい 'want to become', not honorific お〜になる. |
| o-ni-naru 11015549 | pattern | お金持ちになる is the noun お金持ち plus なる "to become", not the honorific お〜になる. |
| o-ni-naru 11030191 | pattern | お世話になる is a set phrase meaning to be in someone's care, not the honorific お〜になる. |
| o-ni-naru 11571731 | pattern | This is the noun お菓子職人 + になりたい 'want to become', not honorific お〜になる. |
| o-ni-naru 141471 | pattern | お世話になる is a set phrase for receiving help, not honorific お〜になる. |
| o-ni-naru 226538 | reading | 預け is read あずけ, not あづけ. |
| o-ni-naru 226997 | pattern, english | お世話になる is a set phrase and not honorific お〜になる, and the English is too free to lead to this greeting. |
| o-ni-naru 228450 | pattern | お世話になる is a set phrase for receiving help, not honorific お〜になる. |
| o-ni-naru 3576119 | reading | お入りになりませんか is read おはいりになりませんか, not おいり. |
| o-ni-naru 4301799 | pattern | お世話になる is a set phrase for receiving someone's help, not honorific お〜になる. |
| o-ni-naru 6832728 | pattern | This is お得 + になる 'become a better deal', not honorific お〜になる. |
| o-ni-naru 8602049 | pattern, words | お世話になる is a set phrase and not honorific お〜になる, and 立てる here means 'to make (a plan)', not 'to give'. |
| o-ni-naru 889671 | pattern | お世話になる is a set phrase for receiving help, not honorific お〜になる. |
| o-ni-naru 9930450 | pattern | This is the noun お金持ち + になった 'became rich', not honorific お〜になる. |
| o-oite ai-2555bc3e | words | 人 here means "person" (someone who can be entrusted), not "others". |
| o-oite ai-5a979969 | solvers | haiku picked 〜しか〜ない |
| o-suru 100016 | pattern | お辞儀する is the ordinary word 'to bow', not humble お〜する. |
| o-suru 10877334 | style | The sentence is labelled polite but ends in the plain form とのことだった. |
| o-suru 13176269 | pattern | お祝いした here is just the polite noun お祝い + する 'celebrated', not a humble act for someone respected. |
| o-suru 142862 | japanese | 清算 is for settling debts or liquidation; paying a bill should be written 精算 or お会計. |
| o-suru 1667437 | japanese, pattern | 会おうとお願いした is unnatural for asking someone to meet (会ってほしいと is expected), and お願いした here is Tom's plain act of asking, not a humble 'I do'. |
| o-suru 204474 | reading, words | お暇します is read おいとまします, and 暇 here means 'taking one's leave', not 'time'. |
| o-suru 226501 | pattern | お話中 is a noun phrase and 失礼します is a separate set phrase, so this is not humble お〜する. |
| o-suru 3507446 | english | The Japanese is a request meaning 'Please do this urgently', not the statement 'It's urgent'. |
| o-suru 6854264 | pattern | お願いした here is just the ordinary verb "asked a favour" with Tom as subject, not the speaker's humble form. |
| o-suru 8603394 | japanese, pattern | Humble お会いした is wrongly used for the listener's own action; it should be お会いになった or 出会った. |
| o-suru 8603395 | japanese, pattern | Humble お会いした is wrongly used for the listener's own action; it should be お会いになった or 出会った. |
| o-suru 8762021 | pattern | お願いした here is just the ordinary verb "asked a favour" with Tom as subject, not the speaker's humble form. |
| o-suru 8875923 | reading | 止める in 話すのを止める (to stop talking) is read やめる, not とめる. |
| o-to-shite 146345 | japanese, pattern | を belongs to 書く and 準備として just means 'as preparation', so this is not 〜を〜として, and painting a portrait should be written 描く, not 書く. |
| o-to-shite 2469277 | pattern | 贖罪を is the object of 果たさせる, and 方法として stands alone, so this is not 〜を〜として. |
| o-to-shite 76001 | pattern | 効率を is the object of 測る, and 尺度として stands alone, so this is not 〜を〜として. |
| o-to-shite 97607 | reading | 捧げ物 is read ささげもの, not ささげぶつ. |
| o-towazu 11592320 | japanese, reading | 日中 means 'daytime' and is read にっちゅう, so 'day and night' should be 昼夜問わず. |
| o-towazu 77331 | english | The Japanese says they were looking forward to being together at the bathhouse, not that they regularly get together. |
| o-yogi-naku-sareru ai-f7af6056 | words | 明らか means "clear" or "evident", not "light", which is only a piece of the English idiom "came to light". |
| okage-de 13066055 | words | 急ぎ in 急ぎの依頼 means 'urgent', not 'quickly'. |
| okage-de 163623 | reading | In 私の今日がある, meaning 'what I am today', 今日 is read こんにち, not きょう. |
| okage-de 174908 | words | 現在 means 'present' or 'modern' here, not 'this life'. |
| okage-de 5373610 | words | 生まれる here means 'to arise' or 'to come about', not 'to be born'. |
| oki-ni 190636 | reading | 一行 meaning 'one line' is read いちぎょう, not いっこう. |
| oki-ni 198117 | words | 何分 here means 'how many minutes', not 'what minute'. |
| oki-ni 235065 | japanese, words | 'Every six hours' must be 6時間おきに, not 6時おきに, and 一服飲む here means 'take a dose', not 'have a smoke'. |
| ou-you 10535006 | pattern | 面白そう is the appearance 〜そう (looks/sounds), not the volitional form. |
| ou-you 11563422 | pattern | 出そう here is 出る + 〜そう (about to come out), not the volitional form. |
| ou-you 11588472 | english | "Let's go in the city" is not correct for 街に繰り出そう, which means "Let's head out into town". |
| ou-you 217350 | reading | 所出よう is 所(ところ) + 出(で)よう, not しょしゅつよう. |
| ou-you 81820 | reading | 入ろう is read はいろう, not にゅうろう. |
| ou-you 8576260 | pattern | 元気そう is the appearance 〜そう (looks), not the volitional form. |
| ppanashi 1157741 | english | The Japanese says the pan might have been left on the heat, not that something was left in the pan. |
| ppanashi 11924142 | words | The sentence has 水 (water) plus 出しっぱなし, not 水出し meaning cold brew. |
| ppoi 11052850 | english | 'Since I soon fall in love' is an unnatural fragment and does not say 'I fall in love easily'. |
| ppoi 198572 | pattern | いがらっぽい is a fixed adjective meaning 'scratchy', and いがら is not a word that っぽい is added to here. |
| ppoi 3137942 | english | 'Started with French' means French came first, but the Japanese says she seems to have started learning French. |
| rashii 10309244 | english | 浪人する means spending a year preparing to retake entrance exams, not simply taking a year off. |
| rashii 11072630 | pattern | 憎らしい is a single adjective meaning "hateful", not hearsay or conjecture らしい. |
| rashii 195466 | english | また means "again", but the English says "later" and never mentions rain happening again. |
| rashii 205612 | pattern | 彼らしい means "typical of him", not hearsay or conjecture. |
| rashii 2248299 | pattern | 日本語らしい here means "typical of, truly like Japanese", not hearsay or conjecture. |
| rashii 79190 | reading | 遊覧船 is read ゆうらんせん, not ゆうらんふね. |
| rashii-typical-of 10778217 | pattern | The marking joins 最近 to らしくない as if it meant 'not typical of recently', but 最近 is a separate time adverb and the 'you' is left out. |
| rashii-typical-of 11013804 | pattern, english | 馬鹿らしい is a set adjective meaning 'absurd, not worth it', not 'typical of an idiot', so the sentence means 'it started to seem silly', not 'I feel like an idiot'. |
| rashii-typical-of 9981610 | pattern | 喧嘩したらしくて is the hearsay/conjecture らしい ('it seems that'), not らしい meaning 'typical of'. |
| reru-rareru-passive 11572917 | pattern | With 方が as the subject, 書かれた is the honorific ("a famous person wrote"), not the passive. |
| reru-rareru-passive 12616981 | english | のはごめんだ means "I refuse to be / I won't stand being laughed at", not "I will not forgive", which would lead a learner to 許さない. |
| reru-rareru-passive 4055090 | pattern | 読まれました here is the honorific use of 〜れる ("have you read"), not the passive. |
| sa 220500 | japanese | この長さ means "this length", so asking how long a thing is needs これの長さ or これはどれくらいの長さですか. |
| sa 221239 | japanese | この重さ means "this weight", so asking to weigh a thing needs これの重さを量って or これを量って. |
| sa 8337050 | words | 大事 here is the adjective "important", not "serious matter". |
| sae 10135988 | words | 言う here means "to say" or "to tell", not "to name". |
| sae 11700127 | words | 稼げる means "to be able to earn", not "to work". |
| sae 190927 | pattern | 来てくれてさえいたら is the conditional 〜さえ〜たら meaning "if only", not さえ meaning "even". |
| sae 235146 | english | "It's even very cold in May" puts "even" in the wrong place; the Japanese means "Even in May it is very cold". |
| sae-ba 168911 | english | "always" gives no hint of 暇さえあれば (whenever she has free time), so a learner could not reach this Japanese. |
| sae-ba 3131932 | reading | 嫌い after 一番 is read きらい, not ぎらい. |
| sae-ba 3467098 | words | 上げる is part of the humble helper 〜てさし上げる (to do for someone), not "to show someone". |
| sai-ni 10589628 | english | 'Allow me to know in advance' is not natural English; it should be 'Please let me know in advance'. |
| sai-ni 3084797 | pattern | この際 here is a set phrase meaning 'now that it has come to this', not 'when' or 'at the time of'. |
| sai-ni 76067 | english | 改築 means remodelling or rebuilding, while having an extension built would be 増築. |
| sai-ni 9279733 | english | The Japanese asks to be contacted upon arrival, while the English asks to be told the arrival time. |
| sasete-kudasai 1284070 | english | "Let me in" normally means letting someone enter, while the Japanese says "Please let me participate too". |
| sasete-kudasai 202779 | english | 言い訳させてください means "let me explain myself / make an excuse", not say a few words of apology. |
| sasete-kudasai 679891 | pattern | 完成させてください here means "please complete it" (causative of 完成する used as a transitive verb plus a request), not "please let me". |
| sei-de 10744666 | japanese | The ending カラカラや is Kansai dialect, not the standard カラカラだ a learner would be expected to type. |
| sei-de 11269283 | pattern | 誰のせいでもありません is the noun せい (fault) plus でもない, not the causal 〜せいで meaning "because of". |
| sei-de 672306 | reading, words | 夜更かし is one word read よふかし, not よるふかし, so listing 夜(よる) as a separate word is also wrong. |
| sei-de 767696 | english | The English is an idiom about missing the big picture, but the Japanese literally says this particular tree blocks the view of the forest. |
| sei-de 9650753 | english | "His speech is incognizable" is not natural English; it should be something like "his speech is slurred". |
| serareru-saserareru 117383 | words | いつも means "always", not "never". |
| serareru-saserareru 144959 | japanese | A single 〜たり followed directly by 不愉快な思いをさせられる is unbalanced and should be 〜たり〜たりする or 〜させられ. |
| seru-saseru 12700843 | pattern | まかせた is the past of the ordinary verb 任せる (to entrust), not a causative form. |
| seru-saseru 8586235 | pattern | 済ませた is the ordinary transitive verb 済ませる "to finish", not making or letting someone do something. |
| shi 11003499 | pattern | ただし is a conjunction meaning 'however', not the reason-listing particle 〜し. |
| shi 111859 | pattern | 差しだし is the conjunctive stem of the verb 差し出す, not the particle 〜し. |
| shi 157113 | words | 思う means 'to think', not 'to want'; the wanting is expressed by 行きたい. |
| shidai-da-shidai-de 2238026 | words | 完全に here means "entirely/completely", not "perfect". |
| shidai-da-shidai-de 4793189 | english | The Japanese says "Your future is up to you", not "My future is in your hands". |
| shika-nai 10481824 | words | １つ means 'one', not 'only'; 'only' comes from しか〜ない. |
| shika-nai 12314093 | reading | 一店舗 is normally read いってんぽ, not いちてんぽ. |
| shika-nai 235534 | words | ごくわずか means 'very slight', not 'derisory'. |
| shika-nai-no-choice 4865464 | japanese, words | 選挙を通った独裁者 wrongly says a dictator who passed an election instead of 選挙を通して (by means of elections), and 通る does not mean to use. |
| shimatsu-da ai-483872c8 | solvers | haiku picked 〜あげく, 〜末（に） |
| sonkeigo 10484034 | words | 大いに here means "heartily" or "a lot", not "very". |
| sonkeigo 187583 | english | The Japanese asks "What do you intend to do?", not "What are you driving at?", which asks what someone means. |
| sonkeigo 2912698 | words | 通り here means "as" or "just the way", not "street". |
| sonkeigo 4651964 | words | 通り here means 'as, in the way that', not 'street'. |
| sou-da-appearance 189750 | reading | For rain, 降りそう is read ふりそう, not おりそう. |
| sou-da-appearance 189751 | reading | For rain, 降りそう is read ふりそう, not おりそう. |
| sou-da-appearance 190685 | english | The Japanese says it looks like a shower is coming and never mentions the sky, so a learner could not reach it from this English. |
| sou-da-appearance 80188 | english | 面白そうな means it sounds or looks interesting, but the English flatly says it is interesting. |
| sou-da-appearance 9524715 | pattern | This そうだ is the adverb そう ("so") plus だ, expressing agreement, not the appearance pattern. |
| sou-da-hearsay 10112354 | reading | 今 should be read いま here, not こん. |
| sou-da-hearsay 10901772 | english | The Japanese says it will be cloudy tomorrow, not that it will rain. |
| sou-da-hearsay 118371 | reading | 今 should be read いま here, not こん. |
| sou-da-hearsay 124956 | english | The hearsay そうですね means "I hear you changed schools", not "You say you changed schools". |
| sou-da-hearsay 7220085 | pattern | 眠たそうだった is the appearance そうだ (looked sleepy), not hearsay. |
| sou-ni-nai-sou-mo-nai 1101809 | words | 立て here is the potential form of 立つ (to be able to stand up), not the transitive verb 立てる (to stand something up). |
| sue-ni ai-b45885a4 | level | 〜に及ぶ (to extend to) is N1-level vocabulary, and the English 'two years of construction' gives no hint of it. |
| sugiru 11453639 | reading | 血中 is read けっちゅう, not ちちゅう. |
| sugiru 9042014 | reading | 高すぎる is read たかすぎる, not だかすぎる. |
| sura 11052847 | reading | The first は in the laugh ははっ is read は, not わ, because it is not a particle. |
| sura 3447494 | reading | 解さない meaning does not understand is read かいさない, not ほぐさない. |
| sura 4292088 | unsuitable | "the whites" names a group of people by their colour, and the sentence complains about another group. |
| ta 5093 | pattern | 来なかった is the negative past 〜なかった (did not), not the affirmative 〜た meaning "did". |
| ta 83808 | english | 物価 means the general level of prices, but "The price rose" refers to the price of one thing (値段). |
| ta 90722 | english | "was graded up" is not correct English; it should be "was promoted". |
| ta 99352 | pattern | 勇敢だった is the past of a na-adjective with だ, not the plain past of a verb. |
| ta 99546 | english | 網を張った means he set up or stretched a net, but "fixed the net" reads as repaired it. |
| ta 99998 | pattern | 忙しかった is the past of an i-adjective, not the plain past of a verb. |
| ta-bakari 189875 | reading | In the set phrase 緒に就く, 緒 is read しょ (or ちょ), not いとぐち. |
| ta-koto-ga-aru 1458483 | words | In 強盗に遭う, 強盗 means the event 'robbery/mugging', not 'mugger'. |
| ta-koto-ga-aru 1795110 | unsuitable | A sentence about killing people does not belong on a learning site for all ages. |
| ta-tokoro ai-259d96a4 | reading, words | 空 here is read から and means 'empty', not そら 'sky'. |
| ta-tokoro ai-35c7ecd6 | words | 言う here means 'to say/tell' (言われた = was told), not 'to call'. |
| ta-tokoro-de 9596892 | words | 偽装工作 here means fabricating or faking (an alibi), not "diversionary tactics". |
| ta-tokoro-de ai-13eabcdf | words | 間に合う here means 'to be in time', not 'to make do', and もう with the negative means 'no longer/too late', not 'now'. |
| ta-totan-ta-totan-ni 118645 | words | わかる here means to know or realize, not "to see", which misleads because 会う is also given as "to see". |
| ta-totan-ta-totan-ni 167433 | reading | For people ceasing to talk, 話を止めた is read やめた, not とめた. |
| ta-totan-ta-totan-ni 81911 | words | 分かる here means to recognize or realize, not "to see", which misleads next to 見る = to see. |
| ta-totan-ta-totan-ni 81913 | words | わかる here means to recognize or realize, not "to see", which misleads next to 見る = to see. |
| tabi-ni 9721970 | pattern | またたびに is the noun またたび (catnip/silver vine) plus the particle に, not 〜たびに meaning every time. |
| tagaru 12511044 | words | 他 here means "else" (another person), not "somewhere else". |
| tagaru 90920 | english | The Japanese means she wants to poke her nose into everything, which a learner could not reach from "curious about anything". |
| tagaru 9936037 | japanese | 〜たがる is unnatural for a group that includes the speaker (私たち); 知りたがっている or 知りたい would be expected depending on the subject, and here it should be 知りたいと思っている. |
| tai 3385029 | pattern | 警官みたい is the noun + みたい pattern meaning 'looks like', not the 〜たい pattern meaning 'want to'. |
| tame-ni 109759 | english | "Went to sea" means became a sailor or set out on a voyage; it should be "went to the sea". |
| tame-ni 8429809 | english | "Vote for Tom and me" means トムと僕に投票する, while のために means voting for our sake. |
| tara 10358341 | words | 降る here means "to fall" (of snow), not "to come". |
| tara 9043990 | english | "In case it rains" means as a precaution against rain, not "if it rains" as the Japanese says. |
| tara-dou 139676 | pattern | This is たら ("after") plus どうする ("what will you do"), not the suggestion 〜たらどう. |
| tara-dou 149600 | pattern | This is conditional たら plus どうなる ("what will happen if"), not the suggestion 〜たらどう. |
| tara-dou 186375 | pattern | This is conditional たら plus どうなる ("what will happen if"), not the suggestion 〜たらどう. |
| tara-dou 2976525 | pattern | 押したらどうなる is conditional たら plus どうなる ("what happens if"), not a suggestion. |
| tara-dou 3147318 | pattern | This is conditional たら plus どうする ("what would you do if"), not the suggestion 〜たらどう. |
| tara-dou 3261362 | pattern | トムだったらどう訳す means 'if you were Tom, how would you translate', not the suggestion 〜たらどう. |
| tara-dou 4708825 | pattern | This is conditional たら plus どう思う ("how would you feel if"), not the suggestion 〜たらどう. |
| tara-dou 80356 | pattern | 降ったらどうしようか is conditional たら plus どうする ("what should I do if"), not a suggestion. |
| tara-dou 8587009 | pattern | This is conditional たら plus どうする ("what will you do if"), not the suggestion 〜たらどう. |
| tara-dou 8587014 | pattern | This is conditional たら plus どうする ("what will one do if"), not the suggestion 〜たらどう. |
| tara-dou 8588635 | pattern | したらどうしよう here means "what will I do if...", not a suggestion "why don't you / how about". |
| tara-dou 8950307 | pattern | This is conditional たら plus どうする ("what will you do if"), not the suggestion 〜たらどう. |
| tara-saigo-ga-saigo ai-d6a16377 | words | 離す here means "to let go", not "to separate". |
| tara-ta 11013847 | pattern | かと思ったら is the separate 'I thought it was A, but' pattern, not 〜たら〜た for discovery upon doing something. |
| tara-ta 11014027 | english, pattern | 別の仕事 means a different job, not going 'back to work', and 〜たと思ったら is the separate 'no sooner than' pattern, not discovery. |
| tara-ta 11014054 | english | The Japanese says the delivery stopped in front of the house, not that the delivery person was found standing in front of the door. |
| tara-ta 11157348 | reading, english | この間 meaning 'the other day' is read このあいだ, not このかん, and the English is missing 'to' in 'thanks to the haircut'. |
| tara-ta 169860 | reading | 洗濯物 is read せんたくもの, not せんたくぶつ. |
| tara-ta 170401 | japanese, pattern | This is a counterfactual conditional, not discovery, and it should end in 成功したかもしれない or 成功していたかもしれない, not かもしれなかった. |
| tara-ta 9779217 | reading | この間 meaning 'the other day' is read このあいだ, not このかん. |
| tari-tari-suru 198121 | reading, words | 空 here is read から and means empty, not そら meaning sky. |
| tari-tari-suru 79672 | reading | 雨 standing alone here is read あめ, not う. |
| tari-tomo 11919535 | words | 負わす with 怪我 means "to inflict (an injury)", not "to impose". |
| tari-tomo 205938 | pattern | The marked words are ゆったりと plus もたれかかった (leaned back), not the pattern 〜たりとも. |
| tari-tomo ai-5486c9e3 | pattern | たりとも expresses emphatic resolve or strict prohibition, so a native speaker would say 一匹も釣れなかった for a plain fishing result. |
| taru ai-121f3753 | reading | 者 in たる者 is read もの, not しゃ. |
| taru ai-72148ee7 | reading | 者 in たる者 is read もの, not しゃ. |
| taru ai-76023225 | reading | the 者 after たる is read もの, not しゃ. |
| taru ai-a78ce915 | reading | 親 is read おや, not しん, and 者 in たる者 is read もの, not しゃ. |
| taru ai-a8eb4ca1 | reading, japanese | 者 in たる者 is read もの, not しゃ, and 破るとは許されない is unnatural for 破ることは許されない. |
| taru ai-b249d44f | reading | 者 in たる者 is read もの, not しゃ. |
| taru ai-c3c565fd | reading | 者 in たる者 is read もの, not しゃ. |
| taru ai-cd080335 | reading | 者 in たる者 is read もの, not しゃ. |
| taru ai-ed9c7a3c | words | 風格 here means "presence" or "dignified air", not "personality". |
| tatte-datte 164755 | english | The Japanese means 'No matter how I think about it, I don't understand', not 'I don't know what to think'. |
| tatte-datte ai-3f6605eb | words | 間に合う means 'to be in time' here, not 'to make do'. |
| te 10014748 | pattern | トムって is the casual topic marker って after a noun, not the て-form of a verb. |
| te 10899514 | english, pattern | The Japanese says 'I will return the book tomorrow without forgetting', not a reminder to someone else, and 忘れないで is 〜ないで (without doing), not linking 〜て. |
| te 11018024 | pattern | 行かなきゃいけないんで is 'must' plus the reason marker んで (ので), not the て-form linking actions. |
| te 11871071 | pattern | 戻るって is the quotation particle って (= と), not the て-form. |
| te 12508539 | pattern | 目だって is the noun 目 + だ + quotation って, not the て-form. |
| te 12700664 | pattern | かして is a wrongly cut piece of the set adverb なんとかして (somehow), not a て-form linking actions. |
| te 216115 | pattern | して here is part of the set time expression しばらくして (after a while), not a て-form linking two actions. |
| te 9550195 | pattern | して here is part of the set adverb 程なくして (before long), not a て-form linking two actions. |
| te-aru 10953744 | pattern | 規約なんてあった is the noun 規約 + なんて + あった, not the てある form of a verb. |
| te-aru 11621730 | reading | 蔵書印 is read ぞうしょいん, not ぞうしょしるし. |
| te-aru 159951 | pattern | 知り合いである is a noun plus the copula である, not the resulting-state 〜てある. |
| te-aru 9483104 | reading | 何て before 書いてある is read なんて, not なにて. |
| te-habakaranai ai-0dcc4e1f | words | 上 here means "better" or "above", not "senior". |
| te-habakaranai ai-c7137233 | unsuitable | the sentence presents a demeaning claim that women are not suited to management. |
| te-hajimete 234911 | japanese | 〜てはじめて is unnatural for simply coming home at a clock time; 9時になってようやく or 9時まで帰ってこなかった is natural. |
| te-hoshii 12524635 | reading | 今日中 is read きょうじゅう, not きょうちゅう. |
| te-hoshii 8960512 | japanese | A third person's wish needs ほしがっている or ほしいと思っている, so トムは…結婚してほしい is unnatural and can be misread. |
| te-iku 12301150 | pattern | 強気でいきます is the noun 強気 + particle で + いく, not a verb's て-form + いく. |
| te-iku 141791 | words, english | 先生 here means 'doctor', not 'teacher', and 方がよろしいでしょうか asks whether it would be better, not 'do I have to'. |
| te-iku 157195 | reading | 後から here is read あとから, not ごから. |
| te-iku 179335 | pattern | 空港までいく is the particle まで + the plain verb いく, not a verb's て-form + いく. |
| te-iku 187853 | pattern, english | いった here is 言った (said), not 〜ていく, and the Japanese asks "What did you say?" rather than stating "I didn't hear". |
| te-iku 200039 | pattern | テストでいくつか is the particle で plus いくつか (some), not 〜ていく. |
| te-iku 202969 | pattern | This is どうやって (how) plus the main verb いきます (go), not やる with 〜ていく. |
| te-iku 203675 | words | 上る means 'to go up' or 'to rise', not 'to go to'. |
| te-iku 5748445 | english | The Japanese says only "everyone is dying", with nothing for "else" such as ほかの. |
| te-iku 7897697 | japanese | 早く出ていきます sounds like walking out or moving out; leaving early is naturally 早く出ます or 早めに帰ります. |
| te-iku 8702750 | pattern | 全部でいくつ is the particle で + the question word いくつ, not ていく. |
| te-iku 9795493 | pattern | サイズっていくつ is the topic marker って plus いくつ (how many/what size), not 〜ていく. |
| te-iru 12073049 | reading | For a store being open, 開いている is normally read あいている, not ひらいている. |
| te-iru 77101 | english | 鈍っています means the sense of smell has become dull, not that it is lost. |
| te-kara 1171038 | english | 会いましょう reads as "let's see him", not the plain statement "I will see him". |
| te-kara 145827 | english | The Japanese says there will still be time even after eating, which a learner could not get to from "We could eat supper before it". |
| te-kara 179241 | japanese | The は in 家には入ってください is an unnatural contrast here; it should be 家に入ってください. |
| te-kara 191291 | japanese, words | The prohibition いけません should be in kana, not 行けません, and it does not mean "to go" here. |
| te-kara 5098 | japanese | 鞍が淋しい is an unnatural literal translation that a native speaker would not say. |
| te-kudasai 10846304 | english | "You'll have to come" states an obligation, but 来てください is a request ("Please come tomorrow"). |
| te-kudasai 127389 | english | 探してください means "please look for it", not "could you help me to find it". |
| te-kudasai 192191 | pattern, words | ロックでください is noun + particle で + ください, not the te-form request, and ロック means "on the rocks", not "rock". |
| te-kudasai 8468334 | english | "Pass over the salt" is not correct English for this request, since "pass over" means to skip; it should be "Please pass the salt." |
| te-kudasai 8576118 | english | 聞いてください means "please listen" and does not express "keep listening". |
| te-kudasai 8984696 | words | どく here means to step aside or get out of the way, not to get something done. |
| te-kudasaru-te-itadaku 11056549 | style | The sentence ends in the plain form くださる, not a です/ます/ください form. |
| te-kudasaru-te-itadaku 12725629 | pattern | いただきました is the main verb "received" after the noun phrase 贈呈品として, not the 〜ていただく favor pattern. |
| te-kudasaru-te-itadaku 147295 | words | 寛大 here means gracious or generous, not "tolerant". |
| te-kudasaru-te-itadaku 184993 | japanese | 私はあなたがたに after 皆さん is stiff translationese, and あなたがた clashes with the humble 聞いていただきたい. |
| te-kudasaru-te-itadaku 198641 | style | The sentence ends in the plain form くださる, not a です/ます/ください form. |
| te-kuremasen-ka-te-itadakemasen-ka 126852 | reading | For drawing a map, 描いて is read かいて, not えがいて. |
| te-kuremasen-ka-te-itadakemasen-ka 194287 | english | The Japanese says 'Could you send it again?' and does not mention another copy. |
| te-kureru 2419784 | words | 取る here means to take or pass, not "to give"; the giving sense comes from くれる. |
| te-kureru 3023115 | words | The sentence is 洗濯物 (laundry) plus 干す (to hang up), so 物干し 'frame for drying clothes' is not a word in it. |
| te-kuru 11087743 | pattern | Here てくる marks an unwelcome action directed at the speaker, which none of the listed meanings covers. |
| te-kuru 11454352 | pattern | Here てくる marks a call directed at the speaker, which none of the listed meanings covers. |
| te-miru 11021445 | japanese, english | やってみるを続ける is ungrammatical because a plain verb cannot take を directly, and the English leaves out いいことあります (good things will happen). |
| te-miru 183908 | pattern | 慣れてみると means 'once I got used to it', a discovery use, not 'try doing'. |
| te-miru 9966043 | english | The English reads as asking the reason for not believing, while the Japanese suggests trying to believe it. |
| te-mo-de-mo 1048341 | reading | 後 in 出産後 is read ご, not あと. |
| te-mo-de-mo 10811094 | japanese | 雨でも天気でも is unnatural; a native speaker would say 雨でも晴れでも. |
| te-mo-de-mo 10983212 | words | 一つ here means 'one' or 'a single', not '(not) even'. |
| te-mo-de-mo 10999743 | reading | 否定形 is read ひていけい, not いなていけい. |
| te-mo-de-mo 12437526 | english, pattern | いつでも is a set word meaning 'always', and 'through thick and thin' is too free to lead a learner to it. |
| te-mo-de-mo 229116 | pattern | いずれにしても is a set phrase meaning 'at any rate', not 〜ても meaning 'even if'. |
| te-mo-de-mo 8539501 | pattern | 誰でも is a set word meaning 'everyone/anyone', not 〜でも meaning 'even if'. |
| te-mo-kamawanai 12461912 | unsuitable | The sentence expresses not caring about one's own death, which does not suit a learning site for all ages. |
| te-mo-sashitsukae-nai ai-0773b7bf | solvers | haiku picked 〜てやまない |
| te-morau 11263459 | pattern | 言わせてもらう is the causative 〜させてもらう meaning 'let me say', not having someone do something. |
| te-morau 1754041 | reading | 何て is read なんて here, not なにて. |
| te-morau 2112297 | reading | 留まって meaning "to stay" is read とどまって here, not とまって. |
| te-oku 11264724 | pattern | 通しておくれ is the request form 〜ておくれ (お + くれ), not 〜ておく. |
| te-oku 12198088 | pattern | よしておくれ is the request form 〜ておくれ (お + くれ), not 〜ておく. |
| te-oku 174572 | english | The Japanese says to leave it as it is until it sets or else chill it in the refrigerator, but the English only says to leave it in the refrigerator. |
| te-oku 9547143 | english | "Have a first aid kit in hand" is wrong for 常備する; it should be "on hand". |
| te-reason 10094321 | words | 困らせる here means to cause someone trouble in general, not "to trouble with questions". |
| te-reason 102065 | pattern | 散歩で is a noun plus the cause particle で, not the て-form of a verb or adjective. |
| te-reason 126671 | style | The sentence is labelled casual but ends in the polite form すみません. |
| te-reason 126710 | style | It is marked casual but ends in すみません, a polite ます form. |
| te-reason 142641 | english | The Japanese says "I'm glad to hear your voice", not "I'm glad to meet you". |
| te-reason 148903 | style | It is marked casual but ends in すみません, a polite ます form. |
| te-reason 185391 | style | It is marked casual but ends in すみません, a polite ます form. |
| te-reason 217005 | style | It is marked casual but ends in すみません, a polite ます form. |
| te-reason 226506 | style | It is marked casual but ends in すみません, a polite ます form. |
| te-reason 226506 | pattern | The で in 途中で marks the point in time ("in the middle of"), not the て-form giving a reason. |
| te-reason 227759 | pattern | おかげで is the set expression "thanks to" (noun おかげ + particle で), not the て-form of reason. |
| te-reason 227761 | pattern | おかげさまで is a set phrase meaning "thanks to you", not the て-form of reason. |
| te-reason 4463686 | pattern | The で in こんな格好で is the particle marking a state or manner ("in this outfit"), not the て-form giving a reason. |
| te-reason 4463686 | style | It is marked casual but ends in すみません, a polite ます form. |
| te-reason 4717925 | style | The sentence is labelled casual but ends in the polite form すみません. |
| te-reason 7577092 | style | It is marked casual but ends in すみません, a polite ます form. |
| te-tamaranai 11425078 | english | 'I can't help it worrying about Sami' is ungrammatical; it should be 'I can't help worrying about Sami'. |
| te-wa-irarenai 138198 | pattern | Here 生きていられない means being unable to stay alive, not "can't afford to / can't just". |
| te-wa-irarenai 157732 | pattern | 立っていられなかった here is plain physical inability to stay standing, not 'can't afford to' or 'can't just'. |
| te-wa-irarenai 159044 | pattern | Here 立っていられなかった means being physically unable to remain standing, not "can't afford to / can't just". |
| te-wa-irarenai 168628 | words | 考える means "to think about, consider" here, not "to take". |
| te-wa-irarenai 194398 | english | 'That's too much' does not convey 付き合ってられない ('I can't put up with this'), so a learner could not reach this Japanese. |
| te-wa-irarenai 221220 | pattern | 着ていられない here means being physically unable to keep the coat on in the heat, not 'can't afford to' or 'can't just'. |
| te-wa-irarenai 79948 | pattern | 開けていられません here is plain physical inability to keep the eyes open, not 'can't afford to' or 'can't just'. |
| te-wa-irarenai 8513388 | pattern | 立ってられなかった here is plain physical inability to stay standing, not 'can't afford to' or 'can't just'. |
| te-wa-irarenai 8960494 | japanese, english | 開けてはいられなかった means he could not keep his mouth open, not that he did not dare to open it. |
| te-wa-irarenai 8993573 | pattern | Here 開けていられなかった means being physically unable to keep the eyes open, not "can't afford to / can't just". |
| te-wa-irarenai 9359893 | pattern | 着てられない is the plain potential of 着ている (physically unable to keep it on because of the heat), not 〜てはいられない "can't afford to; can't just". |
| te-yamanai ai-461d44f8 | japanese, pattern | てやまない goes with verbs of feeling such as 願う or 愛する, and 待ってやまなかった is unnatural where a native would say 待ち続けた. |
| te-yamanai ai-c0daf112 | words | 活躍 here means success or doing great work, not "activity". |
| teki 11741923 | english | 家庭的 means domestic or family-oriented, not a "homebody" who likes staying at home. |
| teki 204943 | english | The English "still" has no counterpart in the Japanese, which only says "That is immoral". |
| teki 90205 | english | 個性的な人 means a person with a distinctive personality, not an "individualist" (個人主義者). |
| temae ai-0c6125da | solvers | haiku picked 〜以上（は）, 〜わけにはいかない |
| temae ai-1ec07363 | solvers | haiku picked 〜以上（は）, 〜わけにはいかない |
| temae ai-bba97d6e | solvers | haiku picked 〜以上（は）, 〜わけにはいかない |
| temae ai-ec100ecc | solvers | haiku picked 〜以上（は）, 〜わけにはいかない |
| to 10623513 | unsuitable | デブる is built on デブ, a rude, insulting word for fat people. |
| to 10996884 | words | 大きくなる here means to get louder, not to grow up. |
| to-aimatte ai-0b7e1b8d | pattern | と相まって needs a second factor that combines with the quiet surroundings, but the sentence names none, so a native speaker would just say 環境が静かで. |
| to-aimatte ai-65c3dbc9 | pattern | a recession is the direct cause of unemployment and no second factor is given, so a native would say 不況で or 不況の影響で, not と相まって. |
| to-and 175333 | english | "A cat contrasts with a dog well" is not natural English; it should be something like "Dogs and cats are a contrast to each other". |
| to-atte ai-883829e0 | solvers | haiku picked 〜だけあって / 〜だけに |
| to-ieba-to-iu-to 194861 | words | しばらく means "for a long time" here, not "for the time being". |
| to-ieba-to-iu-to 3449149 | japanese | Repeating 私は right after 私はと言えば is redundant and unnatural. |
| to-iedomo ai-34fcf82f | solvers | haiku picked 〜とはいえ, 〜ても / 〜でも |
| to-iedomo ai-556099f7 | solvers | haiku picked 〜とはいえ, 〜ても / 〜でも |
| to-iedomo ai-9fc38e89 | reading | 罰 meaning legal punishment is read ばつ here; ばち means divine retribution. |
| to-iedomo ai-9fc38e89 | solvers | sonnet picked 〜ても / 〜でも, 〜としても |
| to-iedomo ai-ce3cc02e | english | いかなる理由があるといえども means "no matter what reason there may be", not "even though there may be some reason or other". |
| to-ii-to-ii ai-5a3ec3e0 | reading | 兄 on its own meaning older brother is read あに, not けい. |
| to-itta-tokoro-da ai-46de1cf9 | reading | 十分 meaning ten minutes is read じゅっぷん or じっぷん; じゅうぶん means "enough". |
| to-iu-koto-da 1173409 | japanese | 全ての兆候は…ということだ does not connect naturally; it needs something like 兆候は…ことを示している. |
| to-iu-koto-da 1230888 | words | 他 here means "other" or "else" (another person), not "somewhere else". |
| to-iu-koto-da 12392583 | words | 大事 here means "important", not "great thing". |
| to-iu-koto-da 79822 | japanese | すべきかだということだ is ungrammatical; it should be すべきかということだ. |
| to-iu-mono-da 10492583 | english | The Japanese only says "that's just reckless" and has nothing about a needle in a haystack or searching. |
| to-iu-mono-de-wa-nai 10989331 | reading | 抹茶味 is read まっちゃあじ, not まっちゃみ. |
| to-iu-mono-de-wa-nai ai-b41e2b98 | solvers | haiku picked 〜わけではない, 〜とは限らない |
| to-iu-named 10579890 | japanese | 身に覚えがない means having no memory of doing something, so an unfamiliar name needs 聞き覚えがない. |
| to-iu-named 141196 | reading, pattern | 洗面所 is normally read せんめんじょ, and という here links a clause to 意味 rather than meaning 'named'. |
| to-iu-named 183633 | japanese, pattern | 顔を失う is not the natural idiom (面目を失う is), and という here links a clause to 意味 rather than meaning "called; named". |
| to-iu-named 233719 | pattern | という here follows a clause and reports what the person says or wants, not "called; named". |
| to-iu-named 2419383 | pattern | だという follows a clause describing the person, not a name, so it does not mean "called; named". |
| to-iu-named 772405 | pattern | という here gives the content of 意味 ("the meaning 'freedom'"), not "called; named". |
| to-iu-no-wa 10017263 | words | 固める means "to harden" or "to solidify", not "to freeze". |
| to-iu-no-wa 122219 | pattern | というのは makes a clause a noun here. It does not define a term or give a reason. |
| to-iu-no-wa 152028 | reading | 夕食後 is read ゆうしょくご, not ゆうしょくあと. |
| to-iu-no-wa 152028 | pattern | というのは here only turns the clause into a topic ("doing X is a good idea") and does not mean "what is meant by" or "the reason is". |
| to-iu-say 8210820 | english | "It's Japanese name" is wrong and should be "Its Japanese name". |
| to-iu-say 84749 | reading | 者 in 助くる者 is read もの here, not しゃ. |
| to-kitara ai-9c223b46 | reading | 人 in 人のせいにする is read ひと, not じん. |
| to-omou 12360646 | words | 間に合う here means "to make it in time", not "to make do". |
| to-omou 199355 | english | ないと思うけど means "I don't think there is (any)", while "I don't think so" would be そう思わない or 違うと思う. |
| to-shite 10491299 | pattern | 閑散としている is a たる/と adjective plus している describing a state, not "as". |
| to-shite 11301996 | english | 正社員として means 'as a permanent regular employee', not simply 'full-time', and it clashes with a job that ends in September. |
| to-shite 11320536 | pattern | 落として is the te-form of the verb 落とす, not the particle として. |
| to-shite 11576587 | pattern | 閑散としている is a たる/と adjective plus している describing a state, not "as". |
| to-shite 175680 | pattern, words | 落として is the te-form of the verb 落とす, and 月 means moon, not moonlight. |
| to-shite 2242022 | pattern | 唖然として is the adverbial/たる-adjective form in 唖然としている ('be dumbfounded'), not 〜として meaning 'as; in the role of'. |
| to-shite 2315122 | pattern | 暗澹として is a たる/と adjective plus している describing a state, not "as". |
| to-shite 3262762 | pattern | 落として is the te-form of the verb 落とす, not the particle として. |
| to-shite 7299018 | english | The Japanese says "I want to treat you as a friend", not "I want to be friends with you". |
| to-shite 84154 | pattern | シーンとしている is a mimetic word plus とする describing a state, not "as". |
| to-shite 8960487 | pattern | 見落として is the te-form of the verb 見落とす, not the particle として. |
| to-shite 9176559 | pattern | 餌としている is the verb とする (to make something one's food) in the ている form, not the particle として. |
| to-shite 9671255 | pattern | 必要としている is the verb 必要とする ('to need') in its ている form, not 〜として meaning 'as; in the role of'. |
| to-shite-mo 1124532 | unsuitable | The sentence claims that drinking alcohol does not affect one's driving, which makes light of drunk driving. |
| to-sureba-to-shitara 1033719 | words | 過去 here means "the past", not "previous life". |
| to-sureba-to-shitara 11029932 | pattern | 縛ろうとしたら is volitional + とする (try to) plus たら meaning "when I tried to", not "supposing that". |
| to-sureba-to-shitara 1147469 | pattern | 出ようとしたら is volitional + とする (be about to) plus たら meaning "when", not "supposing that". |
| to-sureba-to-shitara 183409 | pattern | 動かそうとしたら is volitional + とする (try to) + たら (when), not the supposition としたら. |
| to-sureba-to-shitara 8875128 | english | 地球最後の日 means the Earth's last day, not "your last day on Earth". |
| to-sureba-to-shitara 9699169 | pattern | 渡米しようとしたら is volitional + とする (try to) plus たら meaning "when I tried to", not "supposing that". |
| to-to-dochira-ga 188633 | reading | 金 meaning gold is read きん, not かね. |
| to-to-dochira-ga 83735 | pattern | The marked words use the conditional だと (XとYだとどちらが), not the 〜と〜とどちらが pattern. |
| to-tomo-ni 147619 | reading | 活気付き is read かっきづき, not かっきつき. |
| to-tomo-ni 6860371 | reading | 粉砂糖 is read こなざとう, not こなさとう. |
| to-wa 121126 | pattern | とは here is the quotative と plus contrastive は with 思わなかった, not the sentence-ending とは of surprise. |
| to-wa 1845226 | pattern | Here とは is just quotative と plus contrastive は in a plain negative opinion (he didn't think it was funny), not surprise that something is so. |
| to-wa 8724716 | pattern | This is just quotative と plus contrastive は with a negated 思う, with no surprise as in the N1 とは. |
| to-wa-ie 10644033 | english | "Anyway" does not express the concessive とは言え, which means "that said" or "even so". |
| to-wa-ie ai-56f9376a | solvers | haiku picked 〜ながら（も） |
| to-with 10680245 | pattern | The marked word ずっと is an adverb meaning 'all the time', not a noun plus the particle と. |
| to-with 12003526 | pattern | The marked word ずっと is an adverb meaning 'all the time', not a noun plus the particle と. |
| toka-hearsay ai-1e8a32db | solvers | haiku picked 〜そうだ（hearsay）, 〜って |
| toka-hearsay ai-b1be327c | japanese, english | もうすぐ閉まる normally means the shop is about to close for the day, while closing down for good would be 閉店する, なくなる or つぶれる. |
| toka-toka 191581 | japanese, reading, pattern | The text is garbled with stray punctuation, 脚 is given the reading の instead of あし, and the marked words are broken fragments with only one とか. |
| toka-toka 3255973 | reading | 初見 meaning sight reading is read しょけん, not はつみ. |
| toki 10212316 | english | "Came out of my shell" is too free for 心を開きました (opened my heart), so a learner could not reach this Japanese from it. |
| toki 10937115 | english | 言うよ means "I'll tell you / let you know", not "I will talk with you". |
| toki 10986143 | english | 若いとき means "when I was young", not "when I was a kid", which would be 子供のとき. |
| toki 11029861 | words | 悪い in 調子が悪い means "bad, not working well", not "in the wrong", which means at fault. |
| toki 8692092 | reading | 人気者 is read にんきもの, not にんきしゃ. |
| tokoro-da 108681 | words | ひかれる here is 轢かれる, to be run over, not to be attracted to. |
| tokoro-da 108681 | words | ひかれる here means "to be run over or hit by a car", not "to be charmed by". |
| tokoro-da 110587 | words | ひかれる here is 轢かれる, to be run over, not to be attracted to. |
| tokoro-da 11592847 | pattern | いいところだ here is a set idiom meaning "nothing but, utterly", not "about to / in the middle of / have just done". |
| tokoro-da 90134 | pattern | ってところだ after a noun means "is about at the level of", not "about to / in the middle of / have just done". |
| tokoro-datta 10270653 | words | ひかれる here is 轢かれる, to be run over, not to be attracted to. |
| tokoro-datta 10621011 | words | ひかれる here is 轢かれる, to be run over, not to be attracted to. |
| tokoro-datta 10621011 | words | ひかれる here means "to be hit or run over", not "to be charmed by". |
| tokoro-datta 10621107 | words | ひかれる here is 轢かれる, to be run over, not to be attracted to. |
| tokoro-datta 10621107 | words | ひかれる here means "to be run over", not "to be charmed by". |
| tokoro-datta 108681 | words | ひかれる here means to be run over (轢かれる), not to be charmed by. |
| tokoro-datta 108681 | words | ひかれる here is 轢かれる, to be run over, not to be attracted to. |
| tokoro-datta 110587 | words | ひかれる here is 轢かれる, to be run over, not to be attracted to. |
| tokoro-datta 110587 | words | ひかれる here means "to be run over", not "to be charmed by". |
| tokoro-datta 1211942 | pattern | 出かけようとしていたところだった means "was just about to go out", not "almost did but didn't". |
| tokoro-datta 157777 | words | ひかれる here is 轢かれる, to be run over, not to be attracted to. |
| tokoro-datta 157777 | words | ひかれる here means "to be run over", not "to be charmed by". |
| tokoro-datta 158747 | words | ひかれる here is 轢かれる, to be run over, not to be attracted to. |
| tokoro-datta 160361 | pattern | 出るところだった here means "was just about to leave", not "almost did but didn't". |
| tokoro-datta 206138 | words | ひかれる here is 轢かれる, to be run over, not to be attracted to. |
| tokoro-datta 8956800 | pattern | ちょうど寝るところだった means "was just about to go to bed", not "almost did but didn't". |
| tokoro-datta 90624 | words | ひかれる here is 轢かれる, to be run over, not to be attracted to. |
| tokoro-datta 9257693 | pattern | 出るところだった here means "was about to leave", not "almost did but didn't". |
| tokoro-datta 93077 | pattern | 入れているところだった means "was in the middle of making", not "almost made". |
| tokoro-datta 9953034 | pattern | 出たところだった means "had just left", not "almost left". |
| tokoro-ni-tokoro-e-tokoro-o 10144918 | words | 見られる here is the passive "to be seen", not "to see". |
| tokoro-ni-tokoro-e-tokoro-o 1232997 | english | The Japanese says the letter's shape looks like a smiling person seen from the side, not that you see one by looking at the letter from the side. |
| tokoro-ni-tokoro-e-tokoro-o 2045724 | pattern | ところ here means the parts or points she got wrong, not "at the moment when". |
| tokoro-ni-tokoro-e-tokoro-o 9700722 | words | 見られる here is the passive "to be seen", not "to see". |
| tomo-arou ai-226feeff | reading | 者 in ともあろう者 is read もの, not しゃ. |
| tomo-arou ai-249ac12a | words | 不正 here means dishonest or fraudulent, not injustice. |
| tomo-arou ai-527efa04 | reading | 者 in ともあろう者 is read もの, not しゃ. |
| tomo-arou ai-6293df49 | reading | 者 in ともあろう者 is read もの, not しゃ. |
| tomo-arou ai-79793ede | reading | 者 in ともあろう者 is read もの, not しゃ. |
| tomo-arou ai-bc27dcf9 | reading | 方 meaning a person is read かた, not ほう. |
| tomo-arou ai-c36d0b9f | reading | 金 meaning money is read かね here, not きん. |
| tomo-arou ai-e0a47767 | reading | 者 in ともあろう者 is read もの, not しゃ. |
| tomo-arou ai-e10571e1 | reading | 者 in ともあろう者 is read もの, not しゃ. |
| toori-ni-doori-ni 168847 | pattern | いくとおりにも uses the counter 通り meaning 'number of ways', not 〜とおりに meaning 'exactly as'. |
| toori-ni-doori-ni 85473 | words | 必ず here means 'without fail, be sure to', not 'always'. |
| toori-ni-doori-ni 8973376 | japanese, english | 時間通りにそこにいました is unnatural for arriving (着きました is needed), and ほぼ時間通り means 'more or less on time', not 'almost got there on time'. |
| tsu-tsu ai-b6e0d5f2 | words | 抜かれ is the passive of 抜く (to be passed), not 抜かる (to make a mistake). |
| tsu-tsu ai-f82fca37 | words | 抜かれ is the passive of 抜く (to be passed), not 抜かる (to make a mistake). |
| tsumori 109612 | pattern | 英雄のつもり here means 'believes/fancies himself to be', not 'intend to; plan to'. |
| tsumori 201400 | english | "What are you driving at?" asks what someone means, but the Japanese asks what they intend to do. |
| tsutsu-aru 3468867 | words | 向こう here means "beyond / the other side", not the broken gloss "coming ...". |
| tsutsu-aru 8655735 | japanese | 兆候が高まる is an unnatural collocation; signs 強まる or 増える, while it is 不安 that 高まる. |
| tsutsu-tsutsu-mo 76250 | english | "I slept drowsily with a good feeling" is not natural English. |
| tsutsu-tsutsu-mo ai-1afe66a8 | words | 進む here means to go forward or advance, not "to be ahead". |
| tsutsu-tsutsu-mo ai-ad4e2538 | reading, words | 夜更かし is read よふかし, not よるふかし, and 夜 is only part of that word, not a separate word meaning night. |
| tte 10367748 | english | The Japanese reports hearsay ("I heard he canceled his trip"), but the English states it as a plain fact, so a learner could not know to use って. |
| tte 10637682 | english | The English states a plain fact and leaves out the hearsay 'I heard' expressed by んだって. |
| tte 11016376 | english | The English states a plain fact and leaves out the hearsay 'I heard' or 'she says' expressed by んだって. |
| tte 9987565 | reading | 何色 asking for a color is read なにいろ, not なにしょく. |
| uchi-ni 11039992 | words | 気づく here means "to notice" or "to realize", not "to come to". |
| uchi-ni 12324565 | pattern | うち here is the noun "house" plus the particle に, not 〜うちに "while". |
| uchi-ni 9546820 | pattern | うち here is the noun "house" plus the particle に, not 〜うちに "while". |
| uchi-ni 9679040 | pattern | うち here is the noun "house" plus the particle に, not 〜うちに "while". |
| uchi-ni 9998982 | pattern | うち here is the noun "house" plus the particle に, not 〜うちに "while". |
| ue-ni 184023 | words | 風 means "wind" here, not "cold". |
| ue-wa ai-1db458af | reading | 後 in 後に戻る is read あと, not ご. |
| ue-wa ai-350bda1a | pattern | 〜うえは leads to the speaker's resolve, duty or advice, not a guess about what another person will do, so 見つかった以上 or 見つかったのだから is natural here. |
| uru-enai 1683883 | words | The word here is 塗りかえる (to break a record), not 塗る "to paint". |
| wa 156912 | reading | 今 standing alone here is read いま, not こん. |
| wa 79419 | pattern | The marked には belongs to the set expression 〜には程遠い ('far from'), not the plain topic marker は. |
| wa 83293 | words | 勉強 here means study or school work, not 'working hard'. |
| wa 95355 | english | The Japanese says "She is too weak", so a learner could not get to it from "She is no match for me". |
| wa-sateoki ai-48731823 | words | 自慢 here means bragging, not pride. |
| wa-tomokaku 183637 | words | いい子 refers to a woman here, so "good boy" is wrong. |
| wa-tomokaku ai-9a45a8ac | words | 丈夫 means "sturdy" for a bag here, not "healthy". |
| wake-da 10979901 | pattern | できるわけねぇ is わけがない (no way that), not わけだ. |
| wake-da 2747621 | pattern | んなわけねー is わけがない (no way that), not わけだ. |
| wake-da ai-1ccb9f76 | words | the word here is the adverb どうりで, meaning "no wonder", not a noun どうり meaning "reason". |
| wake-da ai-6cdb9542 | reading | 入れなかった here means "couldn't enter" and must be read はいれなかった, not いれなかった. |
| wake-de-wa-nai 1172805 | reading | 類い is read たぐい, not るいい. |
| wake-de-wa-nai 149166 | english | "Doesn't see anybody" means he sees no one, but the Japanese means he doesn't see just anybody. |
| wake-de-wa-nai 217739 | english | "All these eggs are not fresh" reads as "none are fresh", but the Japanese means "not all of these eggs are fresh". |
| wake-de-wa-nai 98743 | english | "All of them are not poor" reads as "none of them are poor", but the Japanese means "not all of them are poor". |
| wake-ga-nai 10987933 | english | The English asks why the listener thinks so, while the Japanese says 'There's no way I'd die'. |
| wake-ga-nai 10999774 | english | The Japanese says there is no way a human cannot help a fellow human, not that there is no reason not to help. |
| wake-ga-nai 9359785 | words | 上手くいく here means 'to go well', not 'skillful'. |
| wake-ni-wa-ikanai 11735159 | english | やりたがる describes a third person's wish, so the English should say 'he' or 'they', not 'you'. |
| wari-ni-wari-ni-wa 10536837 | english | 細い means thin or slender, not small. |
| ya 769164 | words | 侍 here means samurai (warrior), not "person with a strong backbone". |
| ya-ina-ya 203692 | pattern | The marked たくや is a person's name, not 〜や否や. |
| ya-ina-ya ai-248275ae | words | 上がる is glossed as "to be made", but here it means "to rise". |
| yara-yara 9855965 | pattern | 〜のやら〜のやら here expresses uncertainty ("whether ... or ..."), not the listing "what with ... and ...". |
| yasui-nikui 10588052 | words | 滑る here means 'to slip', and only 滑りやすい as a whole means 'slippery'. |
| yasui-nikui 11016620 | words | 滑る here means 'to slip', and only 滑りやすい as a whole means 'slippery'. |
| yasui-nikui 11588322 | words | プログラム here means "program", not "programming". |
| yasui-nikui 9681805 | words | 滑る here means 'to slip', and only 滑りやすい as a whole means 'slippery'. |
| yo 12254399 | english | "We're on a schedule" means time is limited, but 予定通りです means "We're on schedule / as planned". |
| yo 124115 | english | 当てが外れた means that what I was counting on did not happen, not that I wasn't counting on something. |
| yo 157331 | english | 私は結構ですよ is normally understood as "No thank you, I'm fine", not "That's fine with me", which needs それで結構です. |
| yo 226545 | english | The obscure saddle idiom is a negative command, while the Japanese just states "You've got the wrong person", so a learner could not get to it. |
| yori 1116406 | reading | 上 in 三つ上 is read うえ, not じょう. |
| yori 1160476 | reading | 上 in 二つ上 is read うえ, not じょう. |
| yori 11795628 | reading | 上 in 5つ上 is read うえ, not じょう. |
| yori 1247372 | reading | 上 in 二つ上 is read うえ, not じょう. |
| yori 1247383 | reading | 下 in 二つ下 is read した, not か. |
| yori 13847321 | reading | 上 in 3つ上 is read うえ, not じょう. |
| yori 182943 | english | The proverb says the wisdom of age is worth more than a turtle's shell, and the English is too free for a learner to reach it. |
| yotei 151922 | pattern | 予定 here is just the noun "schedule", not the pattern "plan to / be scheduled to". |
| yotei 186197 | pattern | 予定 here is the plain noun "schedule" as the topic, not the grammar "plan to; be scheduled to". |
| yotei 200943 | english | どことどこ asks which several places are planned, which "Where are you going to?" does not convey. |
| yotei 8040008 | pattern | 予定 here is the plain noun "plans" in 予定がある, not the grammar "plan to; be scheduled to". |
| yotei 8731250 | reading | 芝刈り is read しばかり, not しばがり. |
| you-da 103266 | reading | 正直者 is read しょうじきもの, not しょうじきしゃ. |
| you-da 103627 | japanese | 親切 is a na-adjective, so it should be 親切なようだ, not 親切のようだ. |
| you-da 10568638 | pattern, english | 持ちよう is a noun meaning "way of holding", not ようだ "it seems", and the Japanese says that thinking so depends on one's frame of mind, not that belief depends on good attitude. |
| you-da 105864 | pattern | ようだ here is a simile ("like a brother"), not "it seems" from evidence. |
| you-da 10987656 | pattern, english | 言いよう is a noun meaning "way of saying", not ようだ "it seems", and the English should be "matters", not "matter". |
| you-da 12574497 | pattern | ようだ here is a simile ("like a dream"), not "it seems" from evidence. |
| you-da 177107 | reading | 正直者 is read しょうじきもの, not しょうじきしゃ. |
| you-da 3496767 | pattern | ようだ here is a simile ("as if freezing"), not a judgement from evidence. |
| you-da 8552977 | japanese | 天狗のようだ sounds like Tom resembles a tengu; "seems conceited" is naturally 天狗になっているようだ. |
| you-da 8629815 | pattern | 氷のようだ is a simile meaning "like ice", not a judgement from evidence meaning "it seems". |
| you-de-wa ai-f64360f6 | words | 相手にする here means "to deal with / take seriously", not "to listen to". |
| you-de-wa-nai-ka 1101743 | pattern | 遅れちゃうじゃないか is a plain verb with じゃないか expressing complaint, not the volitional 〜ようではないか meaning let's. |
| you-de-wa-nai-ka 8218415 | pattern | そうじゃないかい is a negative confirmation question ("isn't that so?"), not volitional 〜ようではないか. |
| you-de-wa-nai-ka 8831651 | pattern, words | そうじゃないか here is "what is not so" plus embedded-question か, not volitional 〜ようではないか, and 真実 means "truth/real", not "really". |
| you-de-wa-nai-ka 894636 | pattern | 遅刻しちゃうじゃないか is a plain verb with じゃないか expressing complaint, not the volitional 〜ようではないか meaning let's. |
| you-de-wa-nai-ka ai-c66c3175 | solvers | haiku picked 〜おう / 〜よう |
| you-ga-mai-ga-you-to-mai-to ai-dda47b57 | reading | 降ろう is read ふろう here, not くだろう. |
| you-ga-nai 2141993 | words | ばか is a noun meaning "fool, idiot" here, not "ridiculous". |
| you-ga-nai 3399539 | reading | 手の下しようがない is read てのくだしようがない, from 手を下(くだ)す, not おろしようがない. |
| you-ga-nai 9641509 | english | 愚息 means the speaker's own son, so the Japanese asks for kindness to a hopeless son, not to "me". |
| you-ga-you-to 10982659 | reading | 何と言われようと is read なんと, not なにと. |
| you-ga-you-to 8665407 | pattern | 見ようと here is the volitional plus と meaning "in order to see / trying to see", not "no matter what". |
| you-ga-you-to 9941997 | words | 言う is glossed "to go", but it means "to say". |
| you-mono-nara ai-e91cc2ac | words | にらまれる is glossed as "to have an eye kept on one", but here it means "to be glared at". |
| you-na-you-ni-like 10726330 | pattern | いるようなら is the conditional 'if it turns out that you need', not ような meaning 'like' or 'such as'. |
| you-na-you-ni-like 11013874 | pattern | どのような is a set question word meaning 'what kind of', not ような meaning 'like' or 'such as'. |
| you-na-you-ni-like 11052284 | pattern | ようなら here means 'if it turns out that', not 'like' or 'such as'. |
| you-na-you-ni-like 11324098 | english | The Japanese uses the idiom 'tap a stone bridge before crossing', which a learner could not reach from 'a very careful person'. |
| you-na-you-ni-like 11529697 | pattern | どのような is a set question word meaning 'what kind of', not ような meaning 'like' or 'such as'. |
| you-na-you-ni-like 11758941 | pattern | どのような is a set question word meaning 'what kind of', not ような meaning 'like' or 'such as'. |
| you-na-you-ni-like 142428 | english | The Japanese says 'I don't have the energy I used to', and a learner could not reach it from 'not as young as I was'. |
| you-na-you-ni-like 150932 | pattern | 起こしているようなのです is ようだ meaning it seems, not like or such as. |
| you-na-you-ni-like 174916 | pattern | どのような is a question word meaning what kind of, not like or such as. |
| you-na-you-ni-like 189360 | english | The Japanese idiom means a vague, unrealistic story ('like grasping at clouds'), which a learner could not reach from 'does not make sense'. |
| you-na-you-ni-like 200370 | pattern | どのような is a set question word meaning 'what kind of', not ような meaning 'like' or 'such as'. |
| you-na-you-ni-like 200374 | pattern | どのような is a set question word meaning 'what kind of', not ような meaning 'like' or 'such as'. |
| you-na-you-ni-like 200376 | pattern | どのような is a set question word meaning 'what kind of', not ような meaning 'like' or 'such as'. |
| you-na-you-ni-like 226074 | pattern | どのような is a set question word meaning 'what kind of', not ような attached to a word to mean 'like'. |
| you-na-you-ni-like 3440948 | pattern | どのような is a question word meaning what kind of, not like or such as. |
| you-na-you-ni-like 8523121 | pattern | いいような気がした is 〜ような気がする, have a feeling that, not like or such as. |
| you-na-you-ni-like 91892 | pattern | どのような is a set question word meaning 'what kind of', not ような attached to a word to mean 'like'. |
| you-na-you-ni-like 9859662 | pattern | どのような is a set question word meaning 'what kind of', not ような meaning 'like' or 'such as'. |
| you-ni 10115640 | pattern | ように with お願いする reports an indirect request, not a purpose "so that". |
| you-ni 10265738 | japanese | アドプト is not a normal Japanese word for adopting something, so the sentence sounds unnatural and obscure. |
| you-ni 11488304 | pattern | Here ように reports the content of advice (an indirect command), not a purpose. |
| you-ni 1166617 | pattern | ように with 願っています gives the content of a wish, not a purpose "so that". |
| you-ni 11953089 | pattern | ように with 言う reports an indirect command, not a purpose "so that". |
| you-ni 190913 | words | 遅れる here means "to fall behind", not "to be late". |
| you-ni 2158889 | pattern | やめるように言う is an indirect command (tell someone to do), not ように of purpose. |
| you-ni 76392 | pattern | Here させるように is an instruction written on the memo (a command), not a purpose. |
| you-ni 8810223 | reading, words | 時間通り is read じかんどおり, and 通り here means 'on (time)', not 'street'. |
| you-ni 9257648 | pattern | ように with 頼む reports an indirect request, not a purpose "so that". |
| you-ni-iu-you-ni-tanomu 106445 | pattern | This is かのように ("as if") with 言う, not a reported command or request. |
| you-ni-iu-you-ni-tanomu 11065790 | pattern, words | ないように注意する means take care that something does not happen, not a reported request, and 見られる here means to be seen, not to see. |
| you-ni-iu-you-ni-tanomu 11758902 | pattern | 壊さないように注意する means 'take care not to break', not a reported command or request. |
| you-ni-iu-you-ni-tanomu 118709 | words | ごらん after the て-form means try doing, not seeing. |
| you-ni-iu-you-ni-tanomu 11990850 | pattern | 滑らないように注意する means take care not to slip, not tell or ask someone to do something. |
| you-ni-iu-you-ni-tanomu 12148246 | pattern | しないように注意する means 'take care not to do', not telling or asking someone to do something. |
| you-ni-iu-you-ni-tanomu 222715 | pattern | 割らないように注意する means 'take care not to break', not a reported command or request. |
| you-ni-iu-you-ni-tanomu 224102 | pattern | ないように注意する means take care not to do something, not telling or asking someone to do it. |
| you-ni-iu-you-ni-tanomu 83935 | pattern | ないように注意する here means taking care oneself so as not to catch cold, not telling or asking someone to do something. |
| you-ni-iu-you-ni-tanomu 83953 | pattern | ひかないように注意する means 'take care not to catch', not a reported command or request. |
| you-ni-iu-you-ni-tanomu 94814 | words | 手伝い in 手伝いに来る means help or helping, not helper. |
| you-ni-iu-you-ni-tanomu 99927 | pattern | かのように言った means 'spoke as if', not telling or asking someone to do something. |
| you-ni-naru 176057 | reading | 表に出す is read おもてにだす here, not ひょう. |
| you-ni-naru 214123 | english | The English says 'paragraph', but 文 means 'sentence', as the word list itself says. |
| you-ni-suru 10240680 | english | The English is a command to someone else, but 飲まないようにするよ states the speaker's own intention. |
| you-ni-suru 225647 | english | くどくど言わないようにしよう means "let's not go on and on about it", not "let's not go into details". |
| you-ni-suru 9270731 | words | こまめに here means "frequently", not "diligent". |
| you-ni-yotte-wa ai-01f49f1f | english | 広く使える means the room can be used as if it had more space, not that it "can feel spacious", which would lead a learner to 広く感じる. |
| you-ni-yotte-wa ai-daab0672 | japanese, english | 〜ようによっては calls for a possibility ending such as 出してくれるかもしれない, but 出してくれるよ flatly asserts it and does not say "might". |
| you-to-omou 10091760 | words | the word in the sentence is 立ち上げる (to start up), not 立つ, which means to stand. |
| you-to-omou 166147 | english | 'I reckon we'll see him' is a prediction, but 会おうと思います expresses an intention to meet him. |
| you-to-omou 222865 | words | こんがり here means nicely browned or tanned, not 'well-cooked'. |
| you-to-omou 3386443 | japanese | Dedicating a song to someone should be written 贈ろう, not 送ろう, which means to send. |
| you-to-omou 3459059 | english | The English only says it is for a friend, so a learner could not get to 'I'm thinking of giving this to a friend'. |
| you-to-omou 4900373 | japanese | あなたを拾おうと思うんですが is unnatural for politely offering to pick someone up; 迎えに行く would be used. |
| you-to-suru 11005181 | unsuitable | An accusation of attempted murder said directly to someone does not belong on a learning site for all ages. |
| you-to-suru 6850125 | japanese | For what I'm going to do, natural Japanese needs しようとしていること, not しようとすること. |
| you-to-suru 98764 | english | The Japanese says they are not trying to do so simply out of selfishness, which a learner could not reach from 'have a less selfish reason for trying it'. |
| yue-ni 10905837 | japanese | 精神異常のゆえの無罪 is unnatural; a native would write 精神異常ゆえの無罪 or 精神異常を理由に無罪を主張した. |
| yue-ni 1622306 | reading | 我 is read われ in 我思ふ and 我あり, not わが. |
| yue-ni 3606283 | reading | 我 is read われ in 我思わず and 我なし, not わが. |
| yue-ni ai-01b47e43 | solvers | sonnet picked 〜から（reason）, 〜ので |
| yue-ni ai-0224d9b0 | solvers | sonnet picked 〜から（reason）, 〜ので |
| yue-ni ai-1343f36a | solvers | sonnet picked 〜から（reason）, 〜ので |
| yue-ni ai-22d1d6f3 | solvers | sonnet picked 〜から（reason）, 〜ので |
| yue-ni ai-2627c8af | solvers | sonnet picked 〜から（reason）, 〜ので |
| yue-ni ai-3538c8b8 | solvers | sonnet picked 〜から（reason）, 〜ので |
| yue-ni ai-37c66130 | solvers | sonnet picked 〜から（reason）, 〜ので |
| yue-ni ai-5653cc55 | solvers | sonnet picked 〜から（reason）, 〜ので |
| yue-ni ai-5ae148f3 | solvers | sonnet picked 〜から（reason）, 〜ので |
| yue-ni ai-60851626 | solvers | sonnet picked 〜から（reason）, 〜ので |
| yue-ni ai-926f6708 | solvers | sonnet picked 〜から（reason）, 〜ので |
| yue-ni ai-aaddf2af | solvers | sonnet picked 〜から（reason）, 〜ので |
| yue-ni ai-c264b703 | pattern | であるがゆえに is too literary for a plain everyday remark about one's own mother's health, where 病気がちなので or 病気がちで is natural. |
| yue-ni ai-c748b3ab | solvers | sonnet picked 〜から（reason）, 〜ので |
| yue-ni ai-c777b759 | solvers | sonnet picked 〜から（reason）, 〜ので |
| yue-ni ai-d1551e55 | solvers | sonnet picked 〜から（reason）, 〜ので |
| yue-ni ai-deb91dbf | solvers | sonnet picked 〜から（reason）, 〜ので |
| zenzen-nai 8802706 | english | The Japanese asks "Aren't you hungry at all?", but the English lacks the negative. |
| zu-jimai 11479807 | words | 分かる here means "to find out / come to know", not "to understand". |
| zu-ni 146354 | pattern | This is the separate pattern ずに(は)いられない, meaning cannot help doing, not ずに meaning without doing. |
| zu-ni 155823 | pattern | This is the separate pattern ずにはいられない, meaning cannot help doing, not ずに meaning without doing. |
| zu-ni 8579830 | japanese, pattern | いられなった is a misspelling of いられなかった, and 〜ずにはいられない means can't help doing, not without doing. |
| zu-ni-sumu-naide-sumu 9672950 | words | 通り here means "as/just as" (言う通り = just as she said), not "street". |
| zu-ni-wa-irarenai 2676089 | english | The Japanese says "I can't help completely denying my past self", not "I can't exist without denying everything from my past". |
| zu-ni-wa-okanai-nai-de-wa-okanai ai-76d15dda | words | 必ず here means "definitely, without fail", not "always". |
| zu-ni-wa-okanai-nai-de-wa-okanai ai-8c26027d | words | 必ず means "definitely; without fail" in this sentence, not "always". |
| zu-ni-wa-okanai-nai-de-wa-okanai ai-f86d44f4 | reading | The verb 罰する is read ばっする, so 罰せずには must be read ばっせずには, not ばつせずには. |
| zu-ni-wa-sumanai-nai-de-wa-sumanai ai-2616bbf0 | english | 事故を起こした社長 says the president himself caused the accident, not that his company did. |
| zu-ni-wa-sumanai-nai-de-wa-sumanai ai-87c384b5 | reading | 罰 as a legal penalty in 罰を受ける is read ばつ, while ばち means divine retribution. |
| zukume 11147921 | reading | 尽くめ is read ずくめ, not ことごとくめ. |
| zurai 10465653 | reading | 雪深い is read ゆきぶかい, not ゆきふかい. |
| zurai 10768339 | english | The Japanese says the question is hard to answer, which a learner could not get from 'embarrassing question'. |
| zurai 7290237 | reading | 読み辛い is read よみづらい, so 辛 must be づら, not つら. |
| zutsu 10040766 | japanese | 半分こずつ is unnatural because 半分こ already means splitting evenly; it should be 半分ずつにしよう or 半分こにしよう. |
| zutsu 146864 | english | The Japanese means "So it came to be that way little by little, right?", which a learner could not reach from "It's a gradual thing". |
| zutsu 194695 | words | 一つ here means "one (item)", not "for one thing". |
