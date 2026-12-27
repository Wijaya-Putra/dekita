# Say It: questions for each Grammar Pattern

Written by scripts/build-say-it.mjs. A pattern gets up to 30 questions, and each sentence has one Target Pattern. AI-written sentences (say-it-written.mjs) fill a pattern up to 10 where real ones are too few.

| Level | Patterns | With a question | With fewer than 10 | Questions | Of these AI-written |
|---|---|---|---|---|---|
| N5 | 81 | 81 | 0 | 2359 | 0 |
| N4 | 98 | 98 | 0 | 2657 | 14 |
| N3 | 101 | 101 | 6 | 1974 | 116 |
| N2 | 123 | 88 | 105 | 475 | 0 |
| N1 | 123 | 56 | 118 | 205 | 0 |

Main words (main-words.mjs): 14163 in 7670 questions. 592 questions have none, because no meaning could be proved or the only word is the answer.

Sentences that the build left out, counted once for each pattern that wanted them. A pattern with too few sentences still takes those with quotes, a second sentence or a number with a sure reading:

- 791: the sentence failed the AI check
- 552: the sentence has a number that kuromoji misreads
- 167: the sentence is more than one sentence
- 115: the sentence has quotes
- 88: the sentence has the pattern only inside another word
- 26: the sentence mixes polite and casual
- 20: the sentence is not suited for every learner
- 13: the sentence has Latin letters
- 9: the sentence has a word that kuromoji does not know
- 2: the sentence has a word that kuromoji misreads

## Grammar Patterns with fewer than 10 questions

Every pattern has a text search. A pattern with 0 Tatoeba sentences has none that a native speaker owns, with an English translation and 8 to 40 characters.

- N5: none
- N4: none
- N3: 〜から〜にかけて (7), 〜ないことはない (8), 〜にしても (8), 〜ことだ (9), 〜とか（hearsay） (9), 〜わけだ (9)
- N2: 〜あげく (0), 〜ばかりか (0), 〜ばかりに (0), 〜だけあって / 〜だけに (0), 〜反面 / 〜半面 (0), 〜か〜ないかのうちに (0), 〜かのようだ (0), 〜かというと (0), 〜かぎり (0), 〜かねない (0), 〜からいうと / 〜からいって (0), 〜ことから (0), 〜ことは〜が (0), 〜もかまわず (0), 〜ものがある (0), 〜にあたって (0), 〜にほかならない (0), 〜に限らず (0), 〜にこたえて (0), 〜に際して (0), 〜に先立って (0), 〜に相違ない (0), 〜にすれば / 〜にしたら (0), 〜に伴って (0), 〜をはじめ (0), 〜をきっかけに (0), 〜をこめて (0), 〜をめぐって (0), 〜を問わず (0), 〜末（に） (0), たとえ〜ても (0), 〜てからでないと (0), 〜てこそ (0), 〜というものだ (0), 〜ようによっては (0), 〜ばかりだ (1), 〜だけのことはある (1), 〜どころではない (1), 〜以上（は） (1), 〜かと思ったら / 〜かと思うと (1), 〜かねる (1), 〜からには (1), 〜からして (1), 〜ことだから (1), 〜まい (1), 〜ものなら (1), 〜に限り (1), 〜にかかわらず (1), 〜にかけては (1), 〜に加えて (1), 〜にしろ / 〜にせよ (1), 〜につき (1), 〜を中心に (1), 〜を〜として (1), 〜おそれがある (1), 〜せいか (1), 〜てならない (1), 〜といっても (1), 〜上で (1), 〜はさておき (1), 〜はともかく (1), 〜ようでは (1), 〜ずに済む / 〜ないで済む (1), 〜げ (2), 〜からこそ (2), 〜ことか (2), 〜ながら（も） (2), 〜に反して (2), 〜にかかわる (2), 〜にわたって (2), 〜のもとで / 〜のもとに (2), 〜をもとに (2), 〜たところ (2), 〜てはいられない (2), 〜というものではない (2), 〜つつ / 〜つつも (2), 〜がたい (3), 〜ほかない (3), 〜からすると / 〜からすれば (3), 〜ないことには (3), 〜抜く (3), 〜上（に） (3), 〜ざるを得ない (3), 〜ものの (4), 〜に限って (4), 〜に越したことはない (4), 〜を通じて / 〜を通して (4), 〜たところで (4), 〜（よ）うではないか (4), 〜あまり（に） (5), 〜どころか (5), 〜に応じて (5), 〜に過ぎない (5), 〜次第 (5), 〜はもちろん / 〜はもとより (5), 〜やら〜やら (5), 〜ようがない (5), 〜っこない (6), 〜といえば / 〜というと (6), 〜上 (7), 〜て以来 (7), 〜ことなく (8), 〜に限る (8), 〜から見ると / 〜から見れば (9), 〜ずにはいられない (9)
- N1: 〜あっての (0), 〜ばそれまでだ (0), 〜べくもない (0), 〜べくして (0), 〜だの〜だの (0), 〜が早いか (0), 〜ぐるみ (0), 〜かと思いきや (0), 〜かいもなく (0), 〜かたがた (0), 〜かたわら (0), 〜きらいがある (0), 〜きっての (0), 〜ことこの上ない (0), 〜ことなしに (0), 〜こととて (0), 〜まじき (0), 〜ものを (0), 〜んがため(に) (0), 〜ないまでも (0), 〜ないものでもない (0), 〜ないとも限らない (0), 〜ならいざしらず / 〜はいざしらず (0), 〜ならまだしも (0), 〜なり〜なり (0), 〜にあって (0), 〜にひきかえ (0), 〜にかこつけて (0), 〜にかまけて (0), 〜にもまして (0), 〜に則って (0), 〜にして (0), 〜に即して (0), 〜にとどまらず (0), 〜には当たらない (0), 〜の至り (0), 〜の極み (0), 〜を踏まえて (0), 〜をいいことに (0), 〜を限りに (0), 〜を皮切りに (0), 〜を機に (0), 〜を禁じ得ない (0), 〜をものともせず (0), 〜をもって (0), 〜をおいて (0), 〜を余儀なくされる (0), 〜をよそに (0), 〜始末だ (0), 〜たら最後 / 〜が最後 (0), 〜てはばからない (0), 〜手前 (0), 〜と相まって (0), 〜とあって (0), 〜とばかりに (0), 〜といえども (0), 〜といい〜といい (0), 〜ときたら (0), 〜とみえる / 〜とみえて (0), 〜としたところで / 〜にしたところで (0), 〜ともあろう (0), 〜ともなると / 〜ともなれば (0), 〜うえは (0), 〜ずじまい (0), 〜ずにはおかない / 〜ないではおかない (0), 〜ずにはすまない / 〜ないではすまない (0), 〜ずとも (0), 〜ばこそ (1), 〜べく (1), 〜であれ / 〜であれ〜であれ (1), 〜がてら (1), 〜いかんで / 〜いかんによらず (1), 〜かぎりだ (1), 〜めく (1), 〜もさることながら (1), 〜に至る / 〜に至って / 〜に至っては (1), 〜に難くない (1), 〜にもほどがある (1), 〜に堪える / 〜に堪えない (1), 〜に足る (1), 〜そばから (1), ただ〜のみ (1), 〜たりとも (1), 〜たる (1), 〜てもさしつかえない (1), 〜てしかるべきだ (1), 〜てやまない (1), 〜といったところだ (1), 〜とはいえ (1), 〜はおろか (1), 〜(よ)うにも〜ない (1), 〜ずくめ (1), 〜だに (2), 〜ではあるまいし (2), 〜ごとき / 〜ごとく (2), 〜じみる / 〜じみた (2), 〜なくして(は) (2), 〜ならでは (2), 〜に言わせれば (2), 〜のみならず (2), 〜とあれば (2), 〜つ〜つ (2), 〜(よ)うものなら (2), 〜ゆえ(に) (2), 〜べからず / 〜べからざる (3), 〜極まる / 〜極まりない (3), 〜までだ / 〜までのことだ (3), 〜んばかり (3), 〜なり (3), 〜ともなく / 〜ともなしに (4), 〜ながらに / 〜ながらの (5), 〜なしに(は) (5), 〜てからというもの (5), 〜といったらない (5), 〜や否や (5), 〜(よ)うが〜まいが / 〜(よ)うと〜まいと (5), 〜までもない (7), 〜まみれ (9)

## N5

| Grammar Pattern | Slug | Tatoeba sentences | Real questions | AI-written questions |
|---|---|---|---|---|
| 〜後で | ato-de | 17 | 14 | 0 |
| 〜くらい / 〜ぐらい（approximately） | kurai-gurai | 44 | 14 | 0 |
| 〜と〜とどちらが | to-to-dochira-ga | 24 | 19 | 0 |
| 〜ごろ | goro | 31 | 22 | 0 |
| 〜という（named） | to-iu-named | 30 | 22 | 0 |
| 〜の中で〜が一番 | no-naka-de-ga-ichiban | 37 | 23 | 0 |
| 〜たり〜たりする | tari-tari-suru | 30 | 26 | 0 |
| 〜か（or） | ka-or | 45 | 29 | 0 |
| あまり〜ない | amari-nai | 301 | 30 | 0 |
| 〜だ | da | 2888 | 30 | 0 |
| 〜だけ | dake | 1691 | 30 | 0 |
| 〜で（means） | de-means | 515 | 30 | 0 |
| 〜で（place of action） | de-place | 947 | 30 | 0 |
| 〜ではありません / 〜じゃない | de-wa-arimasen-ja-nai | 447 | 30 | 0 |
| 〜でした | deshita | 627 | 30 | 0 |
| 〜でしょう | deshou | 555 | 30 | 0 |
| 〜です | desu | 10016 | 30 | 0 |
| 〜へ | e | 324 | 30 | 0 |
| 〜がある / 〜がいる | ga-aru-ga-iru | 2102 | 30 | 0 |
| 〜が（but） | ga-but | 447 | 30 | 0 |
| 〜がほしい | ga-hoshii | 226 | 30 | 0 |
| 〜が上手 / 〜が下手 | ga-jouzu-ga-heta | 109 | 30 | 0 |
| 〜が（subject） | ga-subject | 4625 | 30 | 0 |
| 〜が好き / 〜が嫌い | ga-suki-ga-kirai | 1332 | 30 | 0 |
| 〜か（question） | ka-question | 6442 | 30 | 0 |
| 〜から（from） | kara-from | 507 | 30 | 0 |
| 〜から（reason） | kara-reason | 408 | 30 | 0 |
| ここ / そこ / あそこ / どこ | koko-soko-asoko-doko | 2384 | 30 | 0 |
| この / その / あの / どの | kono-sono-ano-dono | 8685 | 30 | 0 |
| これ / それ / あれ / どれ | kore-sore-are-dore | 2431 | 30 | 0 |
| 〜くない / 〜かった / 〜くなかった | ku-nai-katta-ku-nakatta | 432 | 30 | 0 |
| 〜くなる / 〜になる | ku-naru-ni-naru | 1516 | 30 | 0 |
| 〜くて / 〜で | kute-de | 44 | 30 | 0 |
| まだ〜ていない | mada-te-inai | 93 | 30 | 0 |
| 〜まで（until） | made | 740 | 30 | 0 |
| 〜前に | mae-ni | 352 | 30 | 0 |
| 〜ませんでした | masen-deshita | 189 | 30 | 0 |
| 〜ませんか | masen-ka | 154 | 30 | 0 |
| 〜ません | masen | 1456 | 30 | 0 |
| 〜ました | mashita | 3359 | 30 | 0 |
| 〜ましょうか | mashou-ka | 84 | 30 | 0 |
| 〜ましょう | mashou | 400 | 30 | 0 |
| 〜ます | masu | 5477 | 30 | 0 |
| 〜も | mo | 309 | 30 | 0 |
| もう〜た | mou-ta | 85 | 30 | 0 |
| 〜な（na-adjective） | na-na-adjective | 1033 | 30 | 0 |
| 〜ながら（while） | nagara | 122 | 30 | 0 |
| 〜ない | nai | 3578 | 30 | 0 |
| 〜ないでください | naide-kudasai | 145 | 30 | 0 |
| 〜なければならない / 〜なくてはいけない | nakereba-naranai-nakute-wa-ikenai | 225 | 30 | 0 |
| 〜なくてもいい | nakute-mo-ii | 56 | 30 | 0 |
| 何か / 誰か / どこか | nani-ka-dare-ka-doko-ka | 1044 | 30 | 0 |
| 何も〜ない / 誰も〜ない | nani-mo-nai-dare-mo-nai | 440 | 30 | 0 |
| 〜ね | ne | 3017 | 30 | 0 |
| 〜に（destination） | ni-destination | 1244 | 30 | 0 |
| 〜に（frequency） | ni-frequency | 89 | 30 | 0 |
| 〜に行く | ni-iku | 320 | 30 | 0 |
| 〜に（indirect object） | ni-indirect-object | 553 | 30 | 0 |
| 〜に（place of existence） | ni-location | 1040 | 30 | 0 |
| 〜にする（decide） | ni-suru | 174 | 30 | 0 |
| 〜に（time） | ni-time | 440 | 30 | 0 |
| 〜の方が〜より | no-hou-ga-yori | 168 | 30 | 0 |
| 〜の（possessive） | no | 17014 | 30 | 0 |
| 〜をください | o-kudasai | 105 | 30 | 0 |
| 〜を | o | 26852 | 30 | 0 |
| 〜たことがある | ta-koto-ga-aru | 378 | 30 | 0 |
| 〜た | ta | 14226 | 30 | 0 |
| 〜たい | tai | 2283 | 30 | 0 |
| 〜ている | te-iru | 6491 | 30 | 0 |
| 〜てから | te-kara | 171 | 30 | 0 |
| 〜てください | te-kudasai | 1621 | 30 | 0 |
| 〜てもいい | te-mo-ii | 381 | 30 | 0 |
| 〜てはいけない | te-wa-ikenai | 163 | 30 | 0 |
| 〜て | te | 275 | 30 | 0 |
| 〜と（and） | to-and | 516 | 30 | 0 |
| 〜と（with） | to-with | 279 | 30 | 0 |
| 〜は | wa | 53341 | 30 | 0 |
| 〜や | ya | 125 | 30 | 0 |
| 〜よ | yo | 12222 | 30 | 0 |
| 〜より | yori | 742 | 30 | 0 |
| 全然〜ない | zenzen-nai | 109 | 30 | 0 |

## N4

| Grammar Pattern | Slug | Tatoeba sentences | Real questions | AI-written questions |
|---|---|---|---|---|
| 〜でございます | de-gozaimasu | 4 | 2 | 8 |
| 〜ことがある | koto-ga-aru | 14 | 10 | 0 |
| 〜目 | me | 57 | 10 | 0 |
| 〜など | nado | 7 | 5 | 5 |
| 〜おきに | oki-ni | 27 | 10 | 0 |
| 〜と言う | to-iu-say | 32 | 10 | 0 |
| 〜とか〜とか | toka-toka | 12 | 9 | 1 |
| 〜ようになる | you-ni-naru | 19 | 11 | 0 |
| 〜はずがない | hazu-ga-nai | 18 | 14 | 0 |
| 〜しか〜ない | shika-nai | 45 | 14 | 0 |
| 〜たがる | tagaru | 18 | 15 | 0 |
| 〜のに（purpose） | noni-purpose | 19 | 16 | 0 |
| 〜させてください | sasete-kudasai | 23 | 19 | 0 |
| 〜ことになる | koto-ni-naru | 26 | 20 | 0 |
| 〜ずつ | zutsu | 41 | 21 | 0 |
| 〜てもらう | te-morau | 27 | 22 | 0 |
| なかなか〜ない | nakanaka-nai | 27 | 23 | 0 |
| 〜ように（purpose） | you-ni | 31 | 23 | 0 |
| 〜ないで | naide | 32 | 25 | 0 |
| 〜でも（suggestion） | de-mo-suggestion | 42 | 28 | 0 |
| 〜せられる / 〜させられる | serareru-saserareru | 33 | 28 | 0 |
| お〜になる | o-ni-naru | 38 | 29 | 0 |
| 〜たらどう | tara-dou | 33 | 29 | 0 |
| あげる / くれる / もらう | ageru-kureru-morau | 103 | 30 | 0 |
| 〜間 / 〜間に | aida-aida-ni | 67 | 30 | 0 |
| 〜ばよかった | ba-yokatta | 122 | 30 | 0 |
| 〜ば | ba | 1150 | 30 | 0 |
| 〜ばかり | bakari | 133 | 30 | 0 |
| 〜中 | chuu-juu | 252 | 30 | 0 |
| 〜だろう | darou | 786 | 30 | 0 |
| 〜出す | dasu | 101 | 30 | 0 |
| 〜え / 〜ろ | e-ro | 47 | 30 | 0 |
| 〜える / 〜られる（potential） | eru-rareru-potential | 739 | 30 | 0 |
| 〜がする | ga-suru | 178 | 30 | 0 |
| 〜がる | garu | 73 | 30 | 0 |
| 〜始める / 〜終わる / 〜続ける | hajimeru-owaru-tsuzukeru | 322 | 30 | 0 |
| 〜はずだ | hazu-da | 74 | 30 | 0 |
| 〜ほど〜ない | hodo-nai | 218 | 30 | 0 |
| 〜ほうがいい | hou-ga-ii | 123 | 30 | 0 |
| 〜かどうか | ka-dou-ka | 152 | 30 | 0 |
| 〜か（embedded question） | ka-embedded-question | 457 | 30 | 0 |
| 〜かもしれない | kamo-shirenai | 219 | 30 | 0 |
| 〜かな / 〜かしら | kana-kashira | 634 | 30 | 0 |
| 〜方 | kata | 270 | 30 | 0 |
| 〜けど / 〜けれども | kedo-keredomo | 1169 | 30 | 0 |
| 謙譲語 | kenjougo | 187 | 30 | 0 |
| 〜ことができる | koto-ga-dekiru | 84 | 30 | 0 |
| 〜ことにする | koto-ni-suru | 162 | 30 | 0 |
| 〜くする / 〜にする（make） | ku-suru-ni-suru | 85 | 30 | 0 |
| 〜までに | made-ni | 186 | 30 | 0 |
| 〜みたい | mitai | 135 | 30 | 0 |
| 〜も（emphasis） | mo-emphasis | 163 | 30 | 0 |
| 〜んです / 〜のです | n-desu-no-desu | 1659 | 30 | 0 |
| 〜な（prohibition） | na-prohibition | 382 | 30 | 0 |
| 〜ないといけない / 〜なくちゃ | nai-to-ikenai-nakucha | 214 | 30 | 0 |
| 〜なら | nara | 148 | 30 | 0 |
| 〜なさい | nasai | 1202 | 30 | 0 |
| 〜の / 〜こと（nominalizer） | no-koto-nominalizer | 397 | 30 | 0 |
| 〜ので | node | 308 | 30 | 0 |
| 〜のに（although） | noni-although | 89 | 30 | 0 |
| お〜する | o-suru | 466 | 30 | 0 |
| 〜おう / 〜よう | ou-you | 170 | 30 | 0 |
| 〜らしい（hearsay/conjecture） | rashii | 214 | 30 | 0 |
| 〜れる / 〜られる（passive） | reru-rareru-passive | 189 | 30 | 0 |
| 〜さ | sa | 111 | 30 | 0 |
| 〜せる / 〜させる | seru-saseru | 535 | 30 | 0 |
| 〜し | shi | 50 | 30 | 0 |
| 尊敬語 | sonkeigo | 183 | 30 | 0 |
| 〜そうだ（appearance） | sou-da-appearance | 398 | 30 | 0 |
| 〜そうだ（hearsay） | sou-da-hearsay | 63 | 30 | 0 |
| 〜すぎる | sugiru | 236 | 30 | 0 |
| 〜たばかり | ta-bakari | 58 | 30 | 0 |
| 〜ために | tame-ni | 393 | 30 | 0 |
| 〜たら | tara | 638 | 30 | 0 |
| 〜てあげる | te-ageru | 110 | 30 | 0 |
| 〜てある | te-aru | 109 | 30 | 0 |
| 〜てほしい | te-hoshii | 82 | 30 | 0 |
| 〜ていく | te-iku | 184 | 30 | 0 |
| 〜てくださる / 〜ていただく | te-kudasaru-te-itadaku | 66 | 30 | 0 |
| 〜てくれませんか / 〜ていただけませんか | te-kuremasen-ka-te-itadakemasen-ka | 107 | 30 | 0 |
| 〜てくれる | te-kureru | 329 | 30 | 0 |
| 〜てくる | te-kuru | 305 | 30 | 0 |
| 〜てみる | te-miru | 109 | 30 | 0 |
| 〜ても / 〜でも | te-mo-de-mo | 126 | 30 | 0 |
| 〜ても構わない | te-mo-kamawanai | 34 | 30 | 0 |
| 〜ておく | te-oku | 67 | 30 | 0 |
| 〜て（reason） | te-reason | 256 | 30 | 0 |
| 〜てしまう / 〜ちゃう | te-shimau-chau | 1379 | 30 | 0 |
| 〜と思う | to-omou | 845 | 30 | 0 |
| 〜と（conditional） | to | 372 | 30 | 0 |
| 〜とき | toki | 697 | 30 | 0 |
| 〜ところだ | tokoro-da | 114 | 30 | 0 |
| 〜つもり | tsumori | 578 | 30 | 0 |
| 〜やすい / 〜にくい | yasui-nikui | 176 | 30 | 0 |
| 〜予定 | yotei | 157 | 30 | 0 |
| 〜ようだ | you-da | 207 | 30 | 0 |
| 〜ようにする | you-ni-suru | 98 | 30 | 0 |
| 〜(よ)うと思う | you-to-omou | 83 | 30 | 0 |

## N3

| Grammar Pattern | Slug | Tatoeba sentences | Real questions | AI-written questions |
|---|---|---|---|---|
| 〜から〜にかけて | kara-ni-kakete | 3 | 2 | 5 |
| 〜ないことはない | nai-koto-wa-nai | 2 | 2 | 6 |
| 〜にしても | ni-shite-mo | 4 | 3 | 5 |
| 〜ことだ | koto-da | 1 | 1 | 8 |
| 〜とか（hearsay） | toka-hearsay | 0 | 0 | 9 |
| 〜わけだ | wake-da | 1 | 1 | 8 |
| 〜ばかりでなく | bakari-de-naku | 4 | 4 | 6 |
| 〜気味 | gimi | 9 | 8 | 2 |
| 〜一方だ | ippou-da | 8 | 8 | 2 |
| 〜一方で | ippou-de | 1 | 1 | 9 |
| 〜ことはない | koto-wa-nai | 8 | 7 | 3 |
| 〜くせに | kuse-ni | 15 | 10 | 0 |
| 〜まで（even） | made-even | 8 | 5 | 5 |
| 〜ものだから / 〜もので | mono-dakara-mono-de | 4 | 3 | 7 |
| 〜ものではない | mono-de-wa-nai | 6 | 5 | 5 |
| 〜向き / 〜向け | muki-muke | 8 | 7 | 3 |
| 〜に代わって | ni-kawatte | 3 | 3 | 7 |
| 〜に従って | ni-shitagatte | 5 | 5 | 5 |
| 〜にしては | ni-shite-wa | 12 | 10 | 0 |
| 〜最中に | saichuu-ni | 9 | 9 | 1 |
| 〜たって / 〜だって | tatte-datte | 6 | 5 | 5 |
| 〜というより | to-iu-yori | 10 | 10 | 0 |
| 〜としても | to-shite-mo | 9 | 7 | 3 |
| 〜とともに | to-tomo-ni | 12 | 10 | 0 |
| 〜ついでに | tsuide-ni | 2 | 1 | 9 |
| 〜わけにはいかない | wake-ni-wa-ikanai | 15 | 10 | 0 |
| 〜づらい | zurai | 9 | 7 | 3 |
| 〜からといって | kara-to-itte | 14 | 11 | 0 |
| 〜てばかりいる | te-bakari-iru | 12 | 11 | 0 |
| 〜てたまらない | te-tamaranai | 12 | 11 | 0 |
| 〜らしい（typical of） | rashii-typical-of | 15 | 12 | 0 |
| 〜ごとに | goto-ni | 28 | 13 | 0 |
| 〜もの / 〜もん | mono-mon | 25 | 13 | 0 |
| 〜に比べて | ni-kurabete | 14 | 13 | 0 |
| 〜につれて | ni-tsurete | 15 | 13 | 0 |
| 〜によると / 〜によれば | ni-yoru-to-ni-yoreba | 16 | 13 | 0 |
| 〜ということだ | to-iu-koto-da | 19 | 13 | 0 |
| 〜わりに / 〜わりには | wari-ni-wari-ni-wa | 19 | 13 | 0 |
| 〜ますように | masu-you-ni | 17 | 15 | 0 |
| 〜に決まっている | ni-kimatte-iru | 18 | 15 | 0 |
| 〜しかない | shika-nai-no-choice | 17 | 15 | 0 |
| 〜てしょうがない / 〜てしかたがない | te-shou-ga-nai-te-shikata-ga-nai | 20 | 15 | 0 |
| 〜ば〜ほど | ba-hodo | 19 | 16 | 0 |
| 〜そうにない / 〜そうもない | sou-ni-nai-sou-mo-nai | 20 | 16 | 0 |
| 〜てはじめて | te-hajimete | 22 | 16 | 0 |
| 〜とすれば / 〜としたら | to-sureba-to-shitara | 27 | 16 | 0 |
| 〜ところに / 〜ところへ / 〜ところを | tokoro-ni-tokoro-e-tokoro-o | 22 | 16 | 0 |
| 〜かける | kakeru | 19 | 17 | 0 |
| 〜だけでなく | dake-de-naku | 20 | 18 | 0 |
| 〜がち | gachi | 22 | 18 | 0 |
| 〜こそ | koso | 39 | 18 | 0 |
| 〜ことにしている | koto-ni-shite-iru | 20 | 18 | 0 |
| 〜くらい / 〜ぐらい（extent） | kurai-gurai-extent | 28 | 18 | 0 |
| 〜というのは | to-iu-no-wa | 27 | 18 | 0 |
| 〜ことになっている | koto-ni-natte-iru | 23 | 19 | 0 |
| 〜たびに | tabi-ni | 23 | 20 | 0 |
| 〜切る / 〜切れない | kiru-kirenai | 25 | 21 | 0 |
| 〜おかげで | okage-de | 29 | 21 | 0 |
| 〜だらけ | darake | 32 | 22 | 0 |
| 〜さえ〜ば | sae-ba | 27 | 23 | 0 |
| 〜たら〜た | tara-ta | 31 | 23 | 0 |
| 〜ところだった | tokoro-datta | 35 | 23 | 0 |
| 〜わけがない | wake-ga-nai | 34 | 23 | 0 |
| 〜場合（は） | baai-wa | 36 | 24 | 0 |
| 〜こと（instruction） | koto-instruction | 26 | 24 | 0 |
| 〜っぽい | ppoi | 31 | 24 | 0 |
| 〜たとたん / 〜たとたんに | ta-totan-ta-totan-ni | 28 | 26 | 0 |
| 〜合う | au | 56 | 30 | 0 |
| 〜ばいい | ba-ii | 267 | 30 | 0 |
| 〜べきだ / 〜べきではない | beki-da-beki-de-wa-nai | 167 | 30 | 0 |
| 〜ぶり | buri | 70 | 30 | 0 |
| 〜ふりをする | furi-o-suru | 42 | 30 | 0 |
| 〜ほど〜はない | hodo-wa-nai | 61 | 30 | 0 |
| 〜ほど | hodo | 155 | 30 | 0 |
| 〜代わりに | kawari-ni | 47 | 30 | 0 |
| 〜気がする | ki-ga-suru | 73 | 30 | 0 |
| 〜っけ | kke | 86 | 30 | 0 |
| 〜まま | mama | 127 | 30 | 0 |
| まるで〜ようだ | marude-you-da | 41 | 30 | 0 |
| 〜も〜ば〜も | mo-ba-mo | 45 | 30 | 0 |
| 〜ものだ | mono-da | 77 | 30 | 0 |
| 〜なんか / 〜なんて | nanka-nante | 305 | 30 | 0 |
| 〜直す | naosu | 43 | 30 | 0 |
| 〜に違いない | ni-chigai-nai | 53 | 30 | 0 |
| 〜に関して / 〜に関する | ni-kanshite-ni-kansuru | 45 | 30 | 0 |
| 〜に対して | ni-taishite | 38 | 30 | 0 |
| 〜にとって | ni-totte | 111 | 30 | 0 |
| 〜について | ni-tsuite | 405 | 30 | 0 |
| 〜によって / 〜による | ni-yotte-ni-yoru | 68 | 30 | 0 |
| 〜さえ | sae | 57 | 30 | 0 |
| 〜せいで | sei-de | 55 | 30 | 0 |
| 〜的 | teki | 337 | 30 | 0 |
| 〜として | to-shite | 171 | 30 | 0 |
| 〜とおりに / 〜どおりに | toori-ni-doori-ni | 77 | 30 | 0 |
| 〜って | tte | 148 | 30 | 0 |
| 〜うちに | uchi-ni | 75 | 30 | 0 |
| 〜わけではない | wake-de-wa-nai | 42 | 30 | 0 |
| 〜ような / 〜ように（like） | you-na-you-ni-like | 292 | 30 | 0 |
| 〜ように言う / 〜ように頼む | you-ni-iu-you-ni-tanomu | 85 | 30 | 0 |
| 〜ようとする | you-to-suru | 314 | 30 | 0 |
| 〜ずに | zu-ni | 155 | 30 | 0 |

## N2

| Grammar Pattern | Slug | Tatoeba sentences | Real questions | AI-written questions |
|---|---|---|---|---|
| 〜あげく | ageku | 0 | 0 | 0 |
| 〜ばかりか | bakari-ka | 0 | 0 | 0 |
| 〜ばかりに | bakari-ni | 0 | 0 | 0 |
| 〜だけあって / 〜だけに | dake-atte-dake-ni | 0 | 0 | 0 |
| 〜反面 / 〜半面 | hanmen | 1 | 0 | 0 |
| 〜か〜ないかのうちに | ka-nai-ka-no-uchi-ni | 0 | 0 | 0 |
| 〜かのようだ | ka-no-you-da | 0 | 0 | 0 |
| 〜かというと | ka-to-iu-to | 0 | 0 | 0 |
| 〜かぎり | kagiri | 0 | 0 | 0 |
| 〜かねない | kanenai | 1 | 0 | 0 |
| 〜からいうと / 〜からいって | kara-iu-to-kara-itte | 0 | 0 | 0 |
| 〜ことから | koto-kara | 0 | 0 | 0 |
| 〜ことは〜が | koto-wa-ga | 0 | 0 | 0 |
| 〜もかまわず | mo-kamawazu | 0 | 0 | 0 |
| 〜ものがある | mono-ga-aru | 0 | 0 | 0 |
| 〜にあたって | ni-atatte | 1 | 0 | 0 |
| 〜にほかならない | ni-hoka-naranai | 0 | 0 | 0 |
| 〜に限らず | ni-kagirazu | 0 | 0 | 0 |
| 〜にこたえて | ni-kotaete | 0 | 0 | 0 |
| 〜に際して | ni-saishite | 0 | 0 | 0 |
| 〜に先立って | ni-sakidatte | 0 | 0 | 0 |
| 〜に相違ない | ni-soui-nai | 0 | 0 | 0 |
| 〜にすれば / 〜にしたら | ni-sureba-ni-shitara | 0 | 0 | 0 |
| 〜に伴って | ni-tomonatte | 0 | 0 | 0 |
| 〜をはじめ | o-hajime | 0 | 0 | 0 |
| 〜をきっかけに | o-kikkake-ni | 0 | 0 | 0 |
| 〜をこめて | o-komete | 1 | 0 | 0 |
| 〜をめぐって | o-megutte | 0 | 0 | 0 |
| 〜を問わず | o-towazu | 1 | 0 | 0 |
| 〜末（に） | sue-ni | 1 | 0 | 0 |
| たとえ〜ても | tatoe-te-mo | 0 | 0 | 0 |
| 〜てからでないと | te-kara-de-nai-to | 0 | 0 | 0 |
| 〜てこそ | te-koso | 0 | 0 | 0 |
| 〜というものだ | to-iu-mono-da | 0 | 0 | 0 |
| 〜ようによっては | you-ni-yotte-wa | 0 | 0 | 0 |
| 〜ばかりだ | bakari-da | 1 | 1 | 0 |
| 〜だけのことはある | dake-no-koto-wa-aru | 2 | 1 | 0 |
| 〜どころではない | dokoro-de-wa-nai | 1 | 1 | 0 |
| 〜以上（は） | ijou-wa | 1 | 1 | 0 |
| 〜かと思ったら / 〜かと思うと | ka-to-omottara-ka-to-omou-to | 2 | 1 | 0 |
| 〜かねる | kaneru | 1 | 1 | 0 |
| 〜からには | kara-ni-wa | 1 | 1 | 0 |
| 〜からして | kara-shite | 1 | 1 | 0 |
| 〜ことだから | koto-dakara | 1 | 1 | 0 |
| 〜まい | mai | 2 | 1 | 0 |
| 〜ものなら | mono-nara | 1 | 1 | 0 |
| 〜に限り | ni-kagiri | 1 | 1 | 0 |
| 〜にかかわらず | ni-kakawarazu | 1 | 1 | 0 |
| 〜にかけては | ni-kakete-wa | 1 | 1 | 0 |
| 〜に加えて | ni-kuwaete | 1 | 1 | 0 |
| 〜にしろ / 〜にせよ | ni-shiro-ni-seyo | 1 | 1 | 0 |
| 〜につき | ni-tsuki | 1 | 1 | 0 |
| 〜を中心に | o-chuushin-ni | 1 | 1 | 0 |
| 〜を〜として | o-to-shite | 1 | 1 | 0 |
| 〜おそれがある | osore-ga-aru | 1 | 1 | 0 |
| 〜せいか | sei-ka | 1 | 1 | 0 |
| 〜てならない | te-naranai | 1 | 1 | 0 |
| 〜といっても | to-itte-mo | 1 | 1 | 0 |
| 〜上で | ue-de | 2 | 1 | 0 |
| 〜はさておき | wa-sateoki | 1 | 1 | 0 |
| 〜はともかく | wa-tomokaku | 2 | 1 | 0 |
| 〜ようでは | you-de-wa | 1 | 1 | 0 |
| 〜ずに済む / 〜ないで済む | zu-ni-sumu-naide-sumu | 1 | 1 | 0 |
| 〜げ | ge | 2 | 2 | 0 |
| 〜からこそ | kara-koso | 2 | 2 | 0 |
| 〜ことか | koto-ka | 2 | 2 | 0 |
| 〜ながら（も） | nagara-mo | 2 | 2 | 0 |
| 〜に反して | ni-hanshite | 2 | 2 | 0 |
| 〜にかかわる | ni-kakawaru | 3 | 2 | 0 |
| 〜にわたって | ni-watatte | 5 | 2 | 0 |
| 〜のもとで / 〜のもとに | no-moto-de-no-moto-ni | 2 | 2 | 0 |
| 〜をもとに | o-moto-ni | 3 | 2 | 0 |
| 〜たところ | ta-tokoro | 2 | 2 | 0 |
| 〜てはいられない | te-wa-irarenai | 2 | 2 | 0 |
| 〜というものではない | to-iu-mono-de-wa-nai | 2 | 2 | 0 |
| 〜つつ / 〜つつも | tsutsu-tsutsu-mo | 2 | 2 | 0 |
| 〜がたい | gatai | 5 | 3 | 0 |
| 〜ほかない | hoka-nai | 3 | 3 | 0 |
| 〜からすると / 〜からすれば | kara-suru-to-kara-sureba | 3 | 3 | 0 |
| 〜ないことには | nai-koto-ni-wa | 4 | 3 | 0 |
| 〜抜く | nuku | 3 | 3 | 0 |
| 〜上（に） | ue-ni | 3 | 3 | 0 |
| 〜ざるを得ない | zaru-o-enai | 3 | 3 | 0 |
| 〜ものの | mono-no | 6 | 4 | 0 |
| 〜に限って | ni-kagitte | 6 | 4 | 0 |
| 〜に越したことはない | ni-koshita-koto-wa-nai | 4 | 4 | 0 |
| 〜を通じて / 〜を通して | o-tsuujite-o-tooshite | 4 | 4 | 0 |
| 〜たところで | ta-tokoro-de | 7 | 4 | 0 |
| 〜（よ）うではないか | you-de-wa-nai-ka | 8 | 4 | 0 |
| 〜あまり（に） | amari-ni | 5 | 5 | 0 |
| 〜どころか | dokoro-ka | 6 | 5 | 0 |
| 〜に応じて | ni-oujite | 6 | 5 | 0 |
| 〜に過ぎない | ni-suginai | 6 | 5 | 0 |
| 〜次第 | shidai | 5 | 5 | 0 |
| 〜はもちろん / 〜はもとより | wa-mochiron-wa-motoyori | 6 | 5 | 0 |
| 〜やら〜やら | yara-yara | 6 | 5 | 0 |
| 〜ようがない | you-ga-nai | 6 | 5 | 0 |
| 〜っこない | kko-nai | 8 | 6 | 0 |
| 〜といえば / 〜というと | to-ieba-to-iu-to | 7 | 6 | 0 |
| 〜上 | jou | 7 | 7 | 0 |
| 〜て以来 | te-irai | 8 | 7 | 0 |
| 〜ことなく | koto-naku | 10 | 8 | 0 |
| 〜に限る | ni-kagiru | 11 | 8 | 0 |
| 〜から見ると / 〜から見れば | kara-miru-to-kara-mireba | 10 | 9 | 0 |
| 〜ずにはいられない | zu-ni-wa-irarenai | 9 | 9 | 0 |
| 〜ことに（は） | koto-ni-wa | 12 | 10 | 0 |
| 〜を除いて | o-nozoite | 11 | 10 | 0 |
| 〜に向けて | ni-mukete | 13 | 11 | 0 |
| 〜に沿って | ni-sotte | 12 | 11 | 0 |
| 〜抜きで / 〜抜きに | nuki-de-nuki-ni | 11 | 11 | 0 |
| 〜くらいなら / 〜ぐらいなら | kurai-nara-gurai-nara | 19 | 12 | 0 |
| 〜ものか | mono-ka | 14 | 12 | 0 |
| 〜ないかぎり | nai-kagiri | 14 | 12 | 0 |
| 〜において / 〜における | ni-oite-ni-okeru | 16 | 12 | 0 |
| 〜きり | kiri | 16 | 15 | 0 |
| 〜に基づいて | ni-motozuite | 15 | 15 | 0 |
| 〜得る / 〜得ない | uru-enai | 18 | 15 | 0 |
| 〜次第だ / 〜次第で | shidai-da-shidai-de | 18 | 16 | 0 |
| 〜際（に） | sai-ni | 25 | 18 | 0 |
| 〜つつある | tsutsu-aru | 22 | 18 | 0 |
| 〜にもかかわらず | ni-mo-kakawarazu | 19 | 19 | 0 |
| 〜っぱなし | ppanashi | 38 | 29 | 0 |
| 〜とは限らない | to-wa-kagiranai | 37 | 30 | 0 |

## N1

| Grammar Pattern | Slug | Tatoeba sentences | Real questions | AI-written questions |
|---|---|---|---|---|
| 〜あっての | atte-no | 0 | 0 | 0 |
| 〜ばそれまでだ | ba-sore-made-da | 0 | 0 | 0 |
| 〜べくもない | beku-mo-nai | 0 | 0 | 0 |
| 〜べくして | beku-shite | 0 | 0 | 0 |
| 〜だの〜だの | dano-dano | 0 | 0 | 0 |
| 〜が早いか | ga-hayai-ka | 0 | 0 | 0 |
| 〜ぐるみ | gurumi | 0 | 0 | 0 |
| 〜かと思いきや | ka-to-omoikiya | 0 | 0 | 0 |
| 〜かいもなく | kai-mo-naku | 0 | 0 | 0 |
| 〜かたがた | katagata | 0 | 0 | 0 |
| 〜かたわら | katawara | 0 | 0 | 0 |
| 〜きらいがある | kirai-ga-aru | 0 | 0 | 0 |
| 〜きっての | kitte-no | 0 | 0 | 0 |
| 〜ことこの上ない | koto-kono-ue-nai | 0 | 0 | 0 |
| 〜ことなしに | koto-nashi-ni | 0 | 0 | 0 |
| 〜こととて | koto-tote | 0 | 0 | 0 |
| 〜まじき | majiki | 0 | 0 | 0 |
| 〜ものを | mono-o | 0 | 0 | 0 |
| 〜んがため(に) | n-ga-tame-ni | 0 | 0 | 0 |
| 〜ないまでも | nai-made-mo | 0 | 0 | 0 |
| 〜ないものでもない | nai-mono-de-mo-nai | 0 | 0 | 0 |
| 〜ないとも限らない | nai-to-mo-kagiranai | 0 | 0 | 0 |
| 〜ならいざしらず / 〜はいざしらず | nara-iza-shirazu-wa-iza-shirazu | 0 | 0 | 0 |
| 〜ならまだしも | nara-mada-shimo | 0 | 0 | 0 |
| 〜なり〜なり | nari-nari | 0 | 0 | 0 |
| 〜にあって | ni-atte | 0 | 0 | 0 |
| 〜にひきかえ | ni-hikikae | 0 | 0 | 0 |
| 〜にかこつけて | ni-kakotsukete | 1 | 0 | 0 |
| 〜にかまけて | ni-kamakete | 0 | 0 | 0 |
| 〜にもまして | ni-mo-mashite | 0 | 0 | 0 |
| 〜に則って | ni-nottotte | 0 | 0 | 0 |
| 〜にして | ni-shite | 0 | 0 | 0 |
| 〜に即して | ni-sokushite | 0 | 0 | 0 |
| 〜にとどまらず | ni-todomarazu | 1 | 0 | 0 |
| 〜には当たらない | ni-wa-ataranai | 0 | 0 | 0 |
| 〜の至り | no-itari | 0 | 0 | 0 |
| 〜の極み | no-kiwami | 0 | 0 | 0 |
| 〜を踏まえて | o-fumaete | 0 | 0 | 0 |
| 〜をいいことに | o-ii-koto-ni | 0 | 0 | 0 |
| 〜を限りに | o-kagiri-ni | 0 | 0 | 0 |
| 〜を皮切りに | o-kawakiri-ni | 0 | 0 | 0 |
| 〜を機に | o-ki-ni | 0 | 0 | 0 |
| 〜を禁じ得ない | o-kinjienai | 0 | 0 | 0 |
| 〜をものともせず | o-mono-tomo-sezu | 0 | 0 | 0 |
| 〜をもって | o-motte | 0 | 0 | 0 |
| 〜をおいて | o-oite | 0 | 0 | 0 |
| 〜を余儀なくされる | o-yogi-naku-sareru | 0 | 0 | 0 |
| 〜をよそに | o-yoso-ni | 0 | 0 | 0 |
| 〜始末だ | shimatsu-da | 0 | 0 | 0 |
| 〜たら最後 / 〜が最後 | tara-saigo-ga-saigo | 0 | 0 | 0 |
| 〜てはばからない | te-habakaranai | 0 | 0 | 0 |
| 〜手前 | temae | 0 | 0 | 0 |
| 〜と相まって | to-aimatte | 0 | 0 | 0 |
| 〜とあって | to-atte | 0 | 0 | 0 |
| 〜とばかりに | to-bakari-ni | 0 | 0 | 0 |
| 〜といえども | to-iedomo | 0 | 0 | 0 |
| 〜といい〜といい | to-ii-to-ii | 0 | 0 | 0 |
| 〜ときたら | to-kitara | 0 | 0 | 0 |
| 〜とみえる / 〜とみえて | to-mieru-to-miete | 0 | 0 | 0 |
| 〜としたところで / 〜にしたところで | to-shita-tokoro-de-ni-shita-tokoro-de | 0 | 0 | 0 |
| 〜ともあろう | tomo-arou | 0 | 0 | 0 |
| 〜ともなると / 〜ともなれば | tomo-naru-to-tomo-nareba | 0 | 0 | 0 |
| 〜うえは | ue-wa | 0 | 0 | 0 |
| 〜ずじまい | zu-jimai | 1 | 0 | 0 |
| 〜ずにはおかない / 〜ないではおかない | zu-ni-wa-okanai-nai-de-wa-okanai | 0 | 0 | 0 |
| 〜ずにはすまない / 〜ないではすまない | zu-ni-wa-sumanai-nai-de-wa-sumanai | 0 | 0 | 0 |
| 〜ずとも | zu-tomo | 0 | 0 | 0 |
| 〜ばこそ | ba-koso | 1 | 1 | 0 |
| 〜べく | beku | 1 | 1 | 0 |
| 〜であれ / 〜であれ〜であれ | de-are-de-are-de-are | 1 | 1 | 0 |
| 〜がてら | gatera | 1 | 1 | 0 |
| 〜いかんで / 〜いかんによらず | ikan-de-ikan-ni-yorazu | 1 | 1 | 0 |
| 〜かぎりだ | kagiri-da | 1 | 1 | 0 |
| 〜めく | meku | 1 | 1 | 0 |
| 〜もさることながら | mo-saru-koto-nagara | 1 | 1 | 0 |
| 〜に至る / 〜に至って / 〜に至っては | ni-itaru-ni-itatte-ni-itatte-wa | 1 | 1 | 0 |
| 〜に難くない | ni-kataku-nai | 1 | 1 | 0 |
| 〜にもほどがある | ni-mo-hodo-ga-aru | 1 | 1 | 0 |
| 〜に堪える / 〜に堪えない | ni-taeru-ni-taenai | 1 | 1 | 0 |
| 〜に足る | ni-taru | 1 | 1 | 0 |
| 〜そばから | soba-kara | 1 | 1 | 0 |
| ただ〜のみ | tada-nomi | 1 | 1 | 0 |
| 〜たりとも | tari-tomo | 6 | 1 | 0 |
| 〜たる | taru | 1 | 1 | 0 |
| 〜てもさしつかえない | te-mo-sashitsukae-nai | 1 | 1 | 0 |
| 〜てしかるべきだ | te-shikaru-beki-da | 1 | 1 | 0 |
| 〜てやまない | te-yamanai | 1 | 1 | 0 |
| 〜といったところだ | to-itta-tokoro-da | 1 | 1 | 0 |
| 〜とはいえ | to-wa-ie | 2 | 1 | 0 |
| 〜はおろか | wa-oroka | 1 | 1 | 0 |
| 〜(よ)うにも〜ない | you-ni-mo-nai | 1 | 1 | 0 |
| 〜ずくめ | zukume | 1 | 1 | 0 |
| 〜だに | dani | 2 | 2 | 0 |
| 〜ではあるまいし | de-wa-aru-mai-shi | 3 | 2 | 0 |
| 〜ごとき / 〜ごとく | gotoki-gotoku | 2 | 2 | 0 |
| 〜じみる / 〜じみた | jimiru-jimita | 2 | 2 | 0 |
| 〜なくして(は) | nakushite-wa | 2 | 2 | 0 |
| 〜ならでは | nara-de-wa | 2 | 2 | 0 |
| 〜に言わせれば | ni-iwasereba | 2 | 2 | 0 |
| 〜のみならず | nomi-narazu | 2 | 2 | 0 |
| 〜とあれば | to-areba | 2 | 2 | 0 |
| 〜つ〜つ | tsu-tsu | 2 | 2 | 0 |
| 〜(よ)うものなら | you-mono-nara | 2 | 2 | 0 |
| 〜ゆえ(に) | yue-ni | 3 | 2 | 0 |
| 〜べからず / 〜べからざる | bekarazu-bekarazaru | 3 | 3 | 0 |
| 〜極まる / 〜極まりない | kiwamaru-kiwamari-nai | 3 | 3 | 0 |
| 〜までだ / 〜までのことだ | made-da-made-no-koto-da | 3 | 3 | 0 |
| 〜んばかり | n-bakari | 4 | 3 | 0 |
| 〜なり | nari | 3 | 3 | 0 |
| 〜ともなく / 〜ともなしに | to-mo-naku-to-mo-nashi-ni | 4 | 4 | 0 |
| 〜ながらに / 〜ながらの | nagara-ni-nagara-no | 6 | 5 | 0 |
| 〜なしに(は) | nashi-ni-wa | 5 | 5 | 0 |
| 〜てからというもの | te-kara-to-iu-mono | 7 | 5 | 0 |
| 〜といったらない | to-ittara-nai | 5 | 5 | 0 |
| 〜や否や | ya-ina-ya | 5 | 5 | 0 |
| 〜(よ)うが〜まいが / 〜(よ)うと〜まいと | you-ga-mai-ga-you-to-mai-to | 5 | 5 | 0 |
| 〜までもない | made-mo-nai | 7 | 7 | 0 |
| 〜まみれ | mamire | 10 | 9 | 0 |
| 〜すら | sura | 13 | 10 | 0 |
| 〜かれ〜かれ | kare-kare | 14 | 13 | 0 |
| 〜なりに / 〜なりの | nari-ni-nari-no | 17 | 15 | 0 |
| 〜(よ)うが / 〜(よ)うと | you-ga-you-to | 31 | 26 | 0 |
| 〜とは | to-wa | 35 | 27 | 0 |
