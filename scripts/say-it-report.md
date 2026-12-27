# Say It: questions for each Grammar Pattern

Written by scripts/build-say-it.mjs. A pattern gets up to 30 questions, and each sentence has one Target Pattern.

| Level | Patterns | With a question | With fewer than 10 | Questions |
|---|---|---|---|---|
| N5 | 81 | 81 | 2 | 2331 |
| N4 | 98 | 98 | 11 | 2503 |
| N3 | 101 | 98 | 39 | 1644 |
| N2 | 123 | 88 | 106 | 467 |
| N1 | 123 | 55 | 119 | 199 |

Main words (main-words.mjs): 13033 in 7144 questions. 545 questions have none, because no meaning could be proved or the only word is the answer.

Sentences that the build left out, counted once for each pattern that wanted them:

- 779: the sentence failed the AI check
- 542: the sentence has a number that kuromoji misreads
- 156: the sentence is more than one sentence
- 108: the sentence has quotes
- 90: the sentence has the pattern only inside another word
- 26: the sentence mixes polite and casual
- 18: the sentence is not suited for every learner
- 14: the sentence has Latin letters
- 9: the sentence has a word that kuromoji does not know
- 2: the sentence has a word that kuromoji misreads

## Grammar Patterns with fewer than 10 questions

Every pattern has a text search. A pattern with 0 Tatoeba sentences has none that a native speaker owns, with an English translation and 8 to 40 characters.

- N5: 〜と〜とどちらが (8), 〜たり〜たりする (9)
- N4: 〜おきに (1), 〜でございます (2), 〜ことにする (3), 〜ても構わない (3), 〜など (5), 〜ようにする (5), 〜ことがある (6), 〜ないで (6), 〜てくださる / 〜ていただく (6), 〜目 (7), 〜とか〜とか (8)
- N3: 〜ないことはない (0), 〜とか（hearsay） (0), 〜わけだ (0), 〜ふりをする (1), 〜一方で (1), 〜ことだ (1), 〜ついでに (1), 〜ばかりでなく (2), 〜から〜にかけて (2), 〜ものだから / 〜もので (2), 〜に代わって (2), 〜に決まっている (2), 〜かける (3), 〜にしても (3), 〜てはじめて (3), 〜わりに / 〜わりには (3), 〜一方だ (4), 〜ことはない (4), 〜に従って (4), 〜たって / 〜だって (4), 〜わけがない (4), 〜づらい (4), 〜まで（even） (5), 〜ものではない (5), 〜もの / 〜もん (5), 〜くせに (6), 〜向き / 〜向け (6), 〜らしい（typical of） (6), 〜としても (6), 〜気味 (7), 〜に比べて (7), 〜てたまらない (7), 〜とおりに / 〜どおりに (7), 〜わけにはいかない (7), 〜ようとする (7), 〜にしては (8), 〜最中に (8), 〜切る / 〜切れない (9), 〜につれて (9)
- N2: 〜あげく (0), 〜ばかりか (0), 〜ばかりに (0), 〜だけあって / 〜だけに (0), 〜反面 / 〜半面 (0), 〜か〜ないかのうちに (0), 〜かのようだ (0), 〜かというと (0), 〜かぎり (0), 〜かねない (0), 〜からいうと / 〜からいって (0), 〜ことから (0), 〜ことは〜が (0), 〜もかまわず (0), 〜ものがある (0), 〜にあたって (0), 〜にほかならない (0), 〜に限らず (0), 〜にこたえて (0), 〜に際して (0), 〜に先立って (0), 〜に相違ない (0), 〜にすれば / 〜にしたら (0), 〜に伴って (0), 〜をはじめ (0), 〜をきっかけに (0), 〜をこめて (0), 〜をめぐって (0), 〜を問わず (0), 〜末（に） (0), たとえ〜ても (0), 〜てからでないと (0), 〜てこそ (0), 〜というものだ (0), 〜ようによっては (0), 〜ばかりだ (1), 〜だけのことはある (1), 〜どころではない (1), 〜げ (1), 〜以上（は） (1), 〜かと思ったら / 〜かと思うと (1), 〜かねる (1), 〜からこそ (1), 〜からには (1), 〜からして (1), 〜ことだから (1), 〜まい (1), 〜ものなら (1), 〜に限り (1), 〜にかかわらず (1), 〜にかけては (1), 〜に加えて (1), 〜にしろ / 〜にせよ (1), 〜につき (1), 〜を中心に (1), 〜を〜として (1), 〜おそれがある (1), 〜せいか (1), 〜てならない (1), 〜てはいられない (1), 〜といっても (1), 〜上で (1), 〜はさておき (1), 〜はともかく (1), 〜ようでは (1), 〜ずに済む / 〜ないで済む (1), 〜ことか (2), 〜ながら（も） (2), 〜ないことには (2), 〜に反して (2), 〜にかかわる (2), 〜にわたって (2), 〜のもとで / 〜のもとに (2), 〜をもとに (2), 〜たところ (2), 〜というものではない (2), 〜つつ / 〜つつも (2), 〜がたい (3), 〜ほかない (3), 〜からすると / 〜からすれば (3), 〜に越したことはない (3), 〜抜く (3), 〜上（に） (3), 〜（よ）うではないか (3), 〜ざるを得ない (3), 〜ものの (4), 〜に限って (4), 〜を通じて / 〜を通して (4), 〜たところで (4), 〜あまり（に） (5), 〜どころか (5), 〜に応じて (5), 〜に過ぎない (5), 〜次第 (5), 〜て以来 (5), 〜はもちろん / 〜はもとより (5), 〜やら〜やら (5), 〜ようがない (5), 〜っこない (6), 〜といえば / 〜というと (6), 〜上 (7), 〜ことなく (8), 〜に限る (8), 〜から見ると / 〜から見れば (9), 〜を除いて (9), 〜ずにはいられない (9)
- N1: 〜あっての (0), 〜ばそれまでだ (0), 〜べくもない (0), 〜べくして (0), 〜だの〜だの (0), 〜が早いか (0), 〜ぐるみ (0), 〜かと思いきや (0), 〜かいもなく (0), 〜かたがた (0), 〜かたわら (0), 〜きらいがある (0), 〜きっての (0), 〜ことこの上ない (0), 〜ことなしに (0), 〜こととて (0), 〜まじき (0), 〜ものを (0), 〜んがため(に) (0), 〜ないまでも (0), 〜ないものでもない (0), 〜ないとも限らない (0), 〜ならいざしらず / 〜はいざしらず (0), 〜ならまだしも (0), 〜なり〜なり (0), 〜にあって (0), 〜にひきかえ (0), 〜にかこつけて (0), 〜にかまけて (0), 〜にもまして (0), 〜に則って (0), 〜にして (0), 〜に即して (0), 〜にとどまらず (0), 〜には当たらない (0), 〜の至り (0), 〜の極み (0), 〜を踏まえて (0), 〜をいいことに (0), 〜を限りに (0), 〜を皮切りに (0), 〜を機に (0), 〜を禁じ得ない (0), 〜をものともせず (0), 〜をもって (0), 〜をおいて (0), 〜を余儀なくされる (0), 〜をよそに (0), 〜始末だ (0), 〜たら最後 / 〜が最後 (0), 〜てはばからない (0), 〜手前 (0), 〜と相まって (0), 〜とあって (0), 〜とばかりに (0), 〜といえども (0), 〜といい〜といい (0), 〜ときたら (0), 〜とみえる / 〜とみえて (0), 〜としたところで / 〜にしたところで (0), 〜とはいえ (0), 〜ともあろう (0), 〜ともなると / 〜ともなれば (0), 〜うえは (0), 〜ずじまい (0), 〜ずにはおかない / 〜ないではおかない (0), 〜ずにはすまない / 〜ないではすまない (0), 〜ずとも (0), 〜ばこそ (1), 〜べく (1), 〜であれ / 〜であれ〜であれ (1), 〜がてら (1), 〜いかんで / 〜いかんによらず (1), 〜かぎりだ (1), 〜めく (1), 〜もさることながら (1), 〜に至る / 〜に至って / 〜に至っては (1), 〜に難くない (1), 〜にもほどがある (1), 〜に堪える / 〜に堪えない (1), 〜に足る (1), 〜そばから (1), ただ〜のみ (1), 〜たりとも (1), 〜たる (1), 〜てもさしつかえない (1), 〜てしかるべきだ (1), 〜てやまない (1), 〜といったところだ (1), 〜はおろか (1), 〜(よ)うにも〜ない (1), 〜ゆえ(に) (1), 〜ずくめ (1), 〜べからず / 〜べからざる (2), 〜だに (2), 〜ではあるまいし (2), 〜ごとき / 〜ごとく (2), 〜じみる / 〜じみた (2), 〜なくして(は) (2), 〜ならでは (2), 〜に言わせれば (2), 〜のみならず (2), 〜とあれば (2), 〜つ〜つ (2), 〜(よ)うものなら (2), 〜極まる / 〜極まりない (3), 〜までだ / 〜までのことだ (3), 〜んばかり (3), 〜なり (3), 〜ともなく / 〜ともなしに (3), 〜といったらない (4), 〜ながらに / 〜ながらの (5), 〜なしに(は) (5), 〜てからというもの (5), 〜や否や (5), 〜(よ)うが〜まいが / 〜(よ)うと〜まいと (5), 〜までもない (7), 〜まみれ (9), 〜すら (9)

## N5

| Grammar Pattern | Slug | Tatoeba sentences | Questions |
|---|---|---|---|
| 〜と〜とどちらが | to-to-dochira-ga | 9 | 8 |
| 〜たり〜たりする | tari-tari-suru | 10 | 9 |
| 〜後で | ato-de | 17 | 14 |
| 〜くらい / 〜ぐらい（approximately） | kurai-gurai | 44 | 14 |
| 〜ごろ | goro | 31 | 22 |
| 〜という（named） | to-iu-named | 30 | 22 |
| 〜の中で〜が一番 | no-naka-de-ga-ichiban | 37 | 23 |
| 〜か（or） | ka-or | 45 | 29 |
| あまり〜ない | amari-nai | 301 | 30 |
| 〜だ | da | 2888 | 30 |
| 〜だけ | dake | 1691 | 30 |
| 〜で（means） | de-means | 515 | 30 |
| 〜で（place of action） | de-place | 947 | 30 |
| 〜ではありません / 〜じゃない | de-wa-arimasen-ja-nai | 447 | 30 |
| 〜でした | deshita | 627 | 30 |
| 〜でしょう | deshou | 555 | 30 |
| 〜です | desu | 10016 | 30 |
| 〜へ | e | 324 | 30 |
| 〜がある / 〜がいる | ga-aru-ga-iru | 2102 | 30 |
| 〜が（but） | ga-but | 447 | 30 |
| 〜がほしい | ga-hoshii | 226 | 30 |
| 〜が上手 / 〜が下手 | ga-jouzu-ga-heta | 109 | 30 |
| 〜が（subject） | ga-subject | 4625 | 30 |
| 〜が好き / 〜が嫌い | ga-suki-ga-kirai | 1332 | 30 |
| 〜か（question） | ka-question | 6442 | 30 |
| 〜から（from） | kara-from | 507 | 30 |
| 〜から（reason） | kara-reason | 408 | 30 |
| ここ / そこ / あそこ / どこ | koko-soko-asoko-doko | 2384 | 30 |
| この / その / あの / どの | kono-sono-ano-dono | 8685 | 30 |
| これ / それ / あれ / どれ | kore-sore-are-dore | 2431 | 30 |
| 〜くない / 〜かった / 〜くなかった | ku-nai-katta-ku-nakatta | 432 | 30 |
| 〜くなる / 〜になる | ku-naru-ni-naru | 1516 | 30 |
| 〜くて / 〜で | kute-de | 44 | 30 |
| まだ〜ていない | mada-te-inai | 93 | 30 |
| 〜まで（until） | made | 740 | 30 |
| 〜前に | mae-ni | 352 | 30 |
| 〜ませんでした | masen-deshita | 189 | 30 |
| 〜ませんか | masen-ka | 154 | 30 |
| 〜ません | masen | 1456 | 30 |
| 〜ました | mashita | 3359 | 30 |
| 〜ましょうか | mashou-ka | 84 | 30 |
| 〜ましょう | mashou | 400 | 30 |
| 〜ます | masu | 5477 | 30 |
| 〜も | mo | 309 | 30 |
| もう〜た | mou-ta | 85 | 30 |
| 〜な（na-adjective） | na-na-adjective | 1033 | 30 |
| 〜ながら（while） | nagara | 122 | 30 |
| 〜ない | nai | 3578 | 30 |
| 〜ないでください | naide-kudasai | 145 | 30 |
| 〜なければならない / 〜なくてはいけない | nakereba-naranai-nakute-wa-ikenai | 225 | 30 |
| 〜なくてもいい | nakute-mo-ii | 56 | 30 |
| 何か / 誰か / どこか | nani-ka-dare-ka-doko-ka | 1044 | 30 |
| 何も〜ない / 誰も〜ない | nani-mo-nai-dare-mo-nai | 440 | 30 |
| 〜ね | ne | 3017 | 30 |
| 〜に（destination） | ni-destination | 1244 | 30 |
| 〜に（frequency） | ni-frequency | 89 | 30 |
| 〜に行く | ni-iku | 320 | 30 |
| 〜に（indirect object） | ni-indirect-object | 553 | 30 |
| 〜に（place of existence） | ni-location | 1040 | 30 |
| 〜にする（decide） | ni-suru | 174 | 30 |
| 〜に（time） | ni-time | 440 | 30 |
| 〜の方が〜より | no-hou-ga-yori | 168 | 30 |
| 〜の（possessive） | no | 17014 | 30 |
| 〜をください | o-kudasai | 105 | 30 |
| 〜を | o | 26852 | 30 |
| 〜たことがある | ta-koto-ga-aru | 378 | 30 |
| 〜た | ta | 14226 | 30 |
| 〜たい | tai | 2283 | 30 |
| 〜ている | te-iru | 6491 | 30 |
| 〜てから | te-kara | 171 | 30 |
| 〜てください | te-kudasai | 1621 | 30 |
| 〜てもいい | te-mo-ii | 381 | 30 |
| 〜てはいけない | te-wa-ikenai | 163 | 30 |
| 〜て | te | 275 | 30 |
| 〜と（and） | to-and | 516 | 30 |
| 〜と（with） | to-with | 279 | 30 |
| 〜は | wa | 53341 | 30 |
| 〜や | ya | 125 | 30 |
| 〜よ | yo | 12222 | 30 |
| 〜より | yori | 742 | 30 |
| 全然〜ない | zenzen-nai | 109 | 30 |

## N4

| Grammar Pattern | Slug | Tatoeba sentences | Questions |
|---|---|---|---|
| 〜おきに | oki-ni | 27 | 1 |
| 〜でございます | de-gozaimasu | 4 | 2 |
| 〜ことにする | koto-ni-suru | 6 | 3 |
| 〜ても構わない | te-mo-kamawanai | 3 | 3 |
| 〜など | nado | 6 | 5 |
| 〜ようにする | you-ni-suru | 6 | 5 |
| 〜ことがある | koto-ga-aru | 8 | 6 |
| 〜ないで | naide | 8 | 6 |
| 〜てくださる / 〜ていただく | te-kudasaru-te-itadaku | 6 | 6 |
| 〜目 | me | 57 | 7 |
| 〜とか〜とか | toka-toka | 12 | 8 |
| 〜と言う | to-iu-say | 32 | 10 |
| 〜ようになる | you-ni-naru | 19 | 11 |
| 〜はずがない | hazu-ga-nai | 18 | 13 |
| 〜しか〜ない | shika-nai | 45 | 14 |
| 〜たがる | tagaru | 18 | 15 |
| 〜のに（purpose） | noni-purpose | 19 | 16 |
| 〜させてください | sasete-kudasai | 23 | 19 |
| 〜ことになる | koto-ni-naru | 26 | 20 |
| 〜ずつ | zutsu | 41 | 21 |
| 〜てもらう | te-morau | 27 | 22 |
| なかなか〜ない | nakanaka-nai | 27 | 23 |
| 〜ように（purpose） | you-ni | 31 | 23 |
| 〜でも（suggestion） | de-mo-suggestion | 42 | 28 |
| 〜せられる / 〜させられる | serareru-saserareru | 33 | 28 |
| お〜になる | o-ni-naru | 38 | 29 |
| 〜たらどう | tara-dou | 33 | 29 |
| あげる / くれる / もらう | ageru-kureru-morau | 103 | 30 |
| 〜間 / 〜間に | aida-aida-ni | 67 | 30 |
| 〜ばよかった | ba-yokatta | 122 | 30 |
| 〜ば | ba | 1150 | 30 |
| 〜ばかり | bakari | 133 | 30 |
| 〜中 | chuu-juu | 252 | 30 |
| 〜だろう | darou | 786 | 30 |
| 〜出す | dasu | 101 | 30 |
| 〜え / 〜ろ | e-ro | 47 | 30 |
| 〜える / 〜られる（potential） | eru-rareru-potential | 739 | 30 |
| 〜がする | ga-suru | 178 | 30 |
| 〜がる | garu | 73 | 30 |
| 〜始める / 〜終わる / 〜続ける | hajimeru-owaru-tsuzukeru | 322 | 30 |
| 〜はずだ | hazu-da | 74 | 30 |
| 〜ほど〜ない | hodo-nai | 218 | 30 |
| 〜ほうがいい | hou-ga-ii | 123 | 30 |
| 〜かどうか | ka-dou-ka | 152 | 30 |
| 〜か（embedded question） | ka-embedded-question | 457 | 30 |
| 〜かもしれない | kamo-shirenai | 219 | 30 |
| 〜かな / 〜かしら | kana-kashira | 634 | 30 |
| 〜方 | kata | 270 | 30 |
| 〜けど / 〜けれども | kedo-keredomo | 1169 | 30 |
| 謙譲語 | kenjougo | 187 | 30 |
| 〜ことができる | koto-ga-dekiru | 84 | 30 |
| 〜くする / 〜にする（make） | ku-suru-ni-suru | 85 | 30 |
| 〜までに | made-ni | 186 | 30 |
| 〜みたい | mitai | 135 | 30 |
| 〜も（emphasis） | mo-emphasis | 163 | 30 |
| 〜んです / 〜のです | n-desu-no-desu | 1659 | 30 |
| 〜な（prohibition） | na-prohibition | 382 | 30 |
| 〜ないといけない / 〜なくちゃ | nai-to-ikenai-nakucha | 214 | 30 |
| 〜なら | nara | 148 | 30 |
| 〜なさい | nasai | 1202 | 30 |
| 〜の / 〜こと（nominalizer） | no-koto-nominalizer | 397 | 30 |
| 〜ので | node | 308 | 30 |
| 〜のに（although） | noni-although | 89 | 30 |
| お〜する | o-suru | 466 | 30 |
| 〜おう / 〜よう | ou-you | 170 | 30 |
| 〜らしい（hearsay/conjecture） | rashii | 214 | 30 |
| 〜れる / 〜られる（passive） | reru-rareru-passive | 189 | 30 |
| 〜さ | sa | 111 | 30 |
| 〜せる / 〜させる | seru-saseru | 535 | 30 |
| 〜し | shi | 50 | 30 |
| 尊敬語 | sonkeigo | 183 | 30 |
| 〜そうだ（appearance） | sou-da-appearance | 398 | 30 |
| 〜そうだ（hearsay） | sou-da-hearsay | 63 | 30 |
| 〜すぎる | sugiru | 236 | 30 |
| 〜たばかり | ta-bakari | 58 | 30 |
| 〜ために | tame-ni | 393 | 30 |
| 〜たら | tara | 638 | 30 |
| 〜てあげる | te-ageru | 110 | 30 |
| 〜てある | te-aru | 109 | 30 |
| 〜てほしい | te-hoshii | 82 | 30 |
| 〜ていく | te-iku | 184 | 30 |
| 〜てくれませんか / 〜ていただけませんか | te-kuremasen-ka-te-itadakemasen-ka | 107 | 30 |
| 〜てくれる | te-kureru | 329 | 30 |
| 〜てくる | te-kuru | 305 | 30 |
| 〜てみる | te-miru | 109 | 30 |
| 〜ても / 〜でも | te-mo-de-mo | 126 | 30 |
| 〜ておく | te-oku | 67 | 30 |
| 〜て（reason） | te-reason | 256 | 30 |
| 〜てしまう / 〜ちゃう | te-shimau-chau | 1379 | 30 |
| 〜と思う | to-omou | 845 | 30 |
| 〜と（conditional） | to | 372 | 30 |
| 〜とき | toki | 697 | 30 |
| 〜ところだ | tokoro-da | 114 | 30 |
| 〜つもり | tsumori | 578 | 30 |
| 〜やすい / 〜にくい | yasui-nikui | 176 | 30 |
| 〜予定 | yotei | 157 | 30 |
| 〜ようだ | you-da | 207 | 30 |
| 〜(よ)うと思う | you-to-omou | 83 | 30 |

## N3

| Grammar Pattern | Slug | Tatoeba sentences | Questions |
|---|---|---|---|
| 〜ないことはない | nai-koto-wa-nai | 0 | 0 |
| 〜とか（hearsay） | toka-hearsay | 0 | 0 |
| 〜わけだ | wake-da | 0 | 0 |
| 〜ふりをする | furi-o-suru | 1 | 1 |
| 〜一方で | ippou-de | 1 | 1 |
| 〜ことだ | koto-da | 1 | 1 |
| 〜ついでに | tsuide-ni | 2 | 1 |
| 〜ばかりでなく | bakari-de-naku | 2 | 2 |
| 〜から〜にかけて | kara-ni-kakete | 3 | 2 |
| 〜ものだから / 〜もので | mono-dakara-mono-de | 4 | 2 |
| 〜に代わって | ni-kawatte | 2 | 2 |
| 〜に決まっている | ni-kimatte-iru | 2 | 2 |
| 〜かける | kakeru | 3 | 3 |
| 〜にしても | ni-shite-mo | 4 | 3 |
| 〜てはじめて | te-hajimete | 5 | 3 |
| 〜わりに / 〜わりには | wari-ni-wari-ni-wa | 3 | 3 |
| 〜一方だ | ippou-da | 4 | 4 |
| 〜ことはない | koto-wa-nai | 4 | 4 |
| 〜に従って | ni-shitagatte | 4 | 4 |
| 〜たって / 〜だって | tatte-datte | 5 | 4 |
| 〜わけがない | wake-ga-nai | 4 | 4 |
| 〜づらい | zurai | 7 | 4 |
| 〜まで（even） | made-even | 8 | 5 |
| 〜ものではない | mono-de-wa-nai | 6 | 5 |
| 〜もの / 〜もん | mono-mon | 10 | 5 |
| 〜くせに | kuse-ni | 15 | 6 |
| 〜向き / 〜向け | muki-muke | 7 | 6 |
| 〜らしい（typical of） | rashii-typical-of | 9 | 6 |
| 〜としても | to-shite-mo | 9 | 6 |
| 〜気味 | gimi | 10 | 7 |
| 〜に比べて | ni-kurabete | 7 | 7 |
| 〜てたまらない | te-tamaranai | 7 | 7 |
| 〜とおりに / 〜どおりに | toori-ni-doori-ni | 9 | 7 |
| 〜わけにはいかない | wake-ni-wa-ikanai | 9 | 7 |
| 〜ようとする | you-to-suru | 10 | 7 |
| 〜にしては | ni-shite-wa | 12 | 8 |
| 〜最中に | saichuu-ni | 8 | 8 |
| 〜切る / 〜切れない | kiru-kirenai | 12 | 9 |
| 〜につれて | ni-tsurete | 11 | 9 |
| 〜というより | to-iu-yori | 10 | 10 |
| 〜とともに | to-tomo-ni | 12 | 10 |
| 〜からといって | kara-to-itte | 14 | 11 |
| 〜てばかりいる | te-bakari-iru | 12 | 11 |
| 〜ごとに | goto-ni | 28 | 13 |
| 〜によると / 〜によれば | ni-yoru-to-ni-yoreba | 16 | 13 |
| 〜ということだ | to-iu-koto-da | 19 | 13 |
| 〜ますように | masu-you-ni | 17 | 15 |
| 〜しかない | shika-nai-no-choice | 17 | 15 |
| 〜ば〜ほど | ba-hodo | 19 | 16 |
| 〜そうにない / 〜そうもない | sou-ni-nai-sou-mo-nai | 20 | 16 |
| 〜てしょうがない / 〜てしかたがない | te-shou-ga-nai-te-shikata-ga-nai | 20 | 16 |
| 〜とすれば / 〜としたら | to-sureba-to-shitara | 27 | 16 |
| 〜ところに / 〜ところへ / 〜ところを | tokoro-ni-tokoro-e-tokoro-o | 22 | 16 |
| 〜だけでなく | dake-de-naku | 20 | 18 |
| 〜がち | gachi | 22 | 18 |
| 〜こそ | koso | 39 | 18 |
| 〜ことにしている | koto-ni-shite-iru | 20 | 18 |
| 〜くらい / 〜ぐらい（extent） | kurai-gurai-extent | 28 | 18 |
| 〜というのは | to-iu-no-wa | 27 | 18 |
| 〜ことになっている | koto-ni-natte-iru | 23 | 19 |
| 〜たびに | tabi-ni | 23 | 20 |
| 〜おかげで | okage-de | 29 | 21 |
| 〜だらけ | darake | 32 | 22 |
| 〜たら〜た | tara-ta | 31 | 23 |
| 〜ところだった | tokoro-datta | 35 | 23 |
| 〜場合（は） | baai-wa | 36 | 24 |
| 〜こと（instruction） | koto-instruction | 26 | 24 |
| 〜っぽい | ppoi | 31 | 24 |
| 〜さえ〜ば | sae-ba | 27 | 24 |
| 〜たとたん / 〜たとたんに | ta-totan-ta-totan-ni | 28 | 26 |
| 〜合う | au | 56 | 30 |
| 〜ばいい | ba-ii | 267 | 30 |
| 〜べきだ / 〜べきではない | beki-da-beki-de-wa-nai | 167 | 30 |
| 〜ぶり | buri | 70 | 30 |
| 〜ほど〜はない | hodo-wa-nai | 61 | 30 |
| 〜ほど | hodo | 155 | 30 |
| 〜代わりに | kawari-ni | 47 | 30 |
| 〜気がする | ki-ga-suru | 73 | 30 |
| 〜っけ | kke | 86 | 30 |
| 〜まま | mama | 127 | 30 |
| まるで〜ようだ | marude-you-da | 41 | 30 |
| 〜も〜ば〜も | mo-ba-mo | 45 | 30 |
| 〜ものだ | mono-da | 77 | 30 |
| 〜なんか / 〜なんて | nanka-nante | 305 | 30 |
| 〜直す | naosu | 43 | 30 |
| 〜に違いない | ni-chigai-nai | 53 | 30 |
| 〜に関して / 〜に関する | ni-kanshite-ni-kansuru | 45 | 30 |
| 〜に対して | ni-taishite | 38 | 30 |
| 〜にとって | ni-totte | 111 | 30 |
| 〜について | ni-tsuite | 405 | 30 |
| 〜によって / 〜による | ni-yotte-ni-yoru | 68 | 30 |
| 〜さえ | sae | 57 | 30 |
| 〜せいで | sei-de | 55 | 30 |
| 〜的 | teki | 337 | 30 |
| 〜として | to-shite | 171 | 30 |
| 〜って | tte | 148 | 30 |
| 〜うちに | uchi-ni | 75 | 30 |
| 〜わけではない | wake-de-wa-nai | 42 | 30 |
| 〜ような / 〜ように（like） | you-na-you-ni-like | 292 | 30 |
| 〜ように言う / 〜ように頼む | you-ni-iu-you-ni-tanomu | 85 | 30 |
| 〜ずに | zu-ni | 155 | 30 |

## N2

| Grammar Pattern | Slug | Tatoeba sentences | Questions |
|---|---|---|---|
| 〜あげく | ageku | 0 | 0 |
| 〜ばかりか | bakari-ka | 0 | 0 |
| 〜ばかりに | bakari-ni | 0 | 0 |
| 〜だけあって / 〜だけに | dake-atte-dake-ni | 0 | 0 |
| 〜反面 / 〜半面 | hanmen | 1 | 0 |
| 〜か〜ないかのうちに | ka-nai-ka-no-uchi-ni | 0 | 0 |
| 〜かのようだ | ka-no-you-da | 0 | 0 |
| 〜かというと | ka-to-iu-to | 0 | 0 |
| 〜かぎり | kagiri | 0 | 0 |
| 〜かねない | kanenai | 1 | 0 |
| 〜からいうと / 〜からいって | kara-iu-to-kara-itte | 0 | 0 |
| 〜ことから | koto-kara | 0 | 0 |
| 〜ことは〜が | koto-wa-ga | 0 | 0 |
| 〜もかまわず | mo-kamawazu | 0 | 0 |
| 〜ものがある | mono-ga-aru | 0 | 0 |
| 〜にあたって | ni-atatte | 1 | 0 |
| 〜にほかならない | ni-hoka-naranai | 0 | 0 |
| 〜に限らず | ni-kagirazu | 0 | 0 |
| 〜にこたえて | ni-kotaete | 0 | 0 |
| 〜に際して | ni-saishite | 0 | 0 |
| 〜に先立って | ni-sakidatte | 0 | 0 |
| 〜に相違ない | ni-soui-nai | 0 | 0 |
| 〜にすれば / 〜にしたら | ni-sureba-ni-shitara | 0 | 0 |
| 〜に伴って | ni-tomonatte | 0 | 0 |
| 〜をはじめ | o-hajime | 0 | 0 |
| 〜をきっかけに | o-kikkake-ni | 0 | 0 |
| 〜をこめて | o-komete | 1 | 0 |
| 〜をめぐって | o-megutte | 0 | 0 |
| 〜を問わず | o-towazu | 1 | 0 |
| 〜末（に） | sue-ni | 1 | 0 |
| たとえ〜ても | tatoe-te-mo | 0 | 0 |
| 〜てからでないと | te-kara-de-nai-to | 0 | 0 |
| 〜てこそ | te-koso | 0 | 0 |
| 〜というものだ | to-iu-mono-da | 0 | 0 |
| 〜ようによっては | you-ni-yotte-wa | 0 | 0 |
| 〜ばかりだ | bakari-da | 1 | 1 |
| 〜だけのことはある | dake-no-koto-wa-aru | 2 | 1 |
| 〜どころではない | dokoro-de-wa-nai | 1 | 1 |
| 〜げ | ge | 2 | 1 |
| 〜以上（は） | ijou-wa | 1 | 1 |
| 〜かと思ったら / 〜かと思うと | ka-to-omottara-ka-to-omou-to | 2 | 1 |
| 〜かねる | kaneru | 1 | 1 |
| 〜からこそ | kara-koso | 2 | 1 |
| 〜からには | kara-ni-wa | 1 | 1 |
| 〜からして | kara-shite | 1 | 1 |
| 〜ことだから | koto-dakara | 1 | 1 |
| 〜まい | mai | 2 | 1 |
| 〜ものなら | mono-nara | 1 | 1 |
| 〜に限り | ni-kagiri | 1 | 1 |
| 〜にかかわらず | ni-kakawarazu | 1 | 1 |
| 〜にかけては | ni-kakete-wa | 1 | 1 |
| 〜に加えて | ni-kuwaete | 1 | 1 |
| 〜にしろ / 〜にせよ | ni-shiro-ni-seyo | 1 | 1 |
| 〜につき | ni-tsuki | 1 | 1 |
| 〜を中心に | o-chuushin-ni | 1 | 1 |
| 〜を〜として | o-to-shite | 1 | 1 |
| 〜おそれがある | osore-ga-aru | 1 | 1 |
| 〜せいか | sei-ka | 1 | 1 |
| 〜てならない | te-naranai | 1 | 1 |
| 〜てはいられない | te-wa-irarenai | 2 | 1 |
| 〜といっても | to-itte-mo | 1 | 1 |
| 〜上で | ue-de | 2 | 1 |
| 〜はさておき | wa-sateoki | 1 | 1 |
| 〜はともかく | wa-tomokaku | 2 | 1 |
| 〜ようでは | you-de-wa | 1 | 1 |
| 〜ずに済む / 〜ないで済む | zu-ni-sumu-naide-sumu | 1 | 1 |
| 〜ことか | koto-ka | 2 | 2 |
| 〜ながら（も） | nagara-mo | 2 | 2 |
| 〜ないことには | nai-koto-ni-wa | 4 | 2 |
| 〜に反して | ni-hanshite | 2 | 2 |
| 〜にかかわる | ni-kakawaru | 3 | 2 |
| 〜にわたって | ni-watatte | 5 | 2 |
| 〜のもとで / 〜のもとに | no-moto-de-no-moto-ni | 2 | 2 |
| 〜をもとに | o-moto-ni | 3 | 2 |
| 〜たところ | ta-tokoro | 2 | 2 |
| 〜というものではない | to-iu-mono-de-wa-nai | 2 | 2 |
| 〜つつ / 〜つつも | tsutsu-tsutsu-mo | 2 | 2 |
| 〜がたい | gatai | 5 | 3 |
| 〜ほかない | hoka-nai | 3 | 3 |
| 〜からすると / 〜からすれば | kara-suru-to-kara-sureba | 3 | 3 |
| 〜に越したことはない | ni-koshita-koto-wa-nai | 4 | 3 |
| 〜抜く | nuku | 3 | 3 |
| 〜上（に） | ue-ni | 3 | 3 |
| 〜（よ）うではないか | you-de-wa-nai-ka | 8 | 3 |
| 〜ざるを得ない | zaru-o-enai | 3 | 3 |
| 〜ものの | mono-no | 6 | 4 |
| 〜に限って | ni-kagitte | 6 | 4 |
| 〜を通じて / 〜を通して | o-tsuujite-o-tooshite | 4 | 4 |
| 〜たところで | ta-tokoro-de | 7 | 4 |
| 〜あまり（に） | amari-ni | 5 | 5 |
| 〜どころか | dokoro-ka | 6 | 5 |
| 〜に応じて | ni-oujite | 6 | 5 |
| 〜に過ぎない | ni-suginai | 6 | 5 |
| 〜次第 | shidai | 5 | 5 |
| 〜て以来 | te-irai | 8 | 5 |
| 〜はもちろん / 〜はもとより | wa-mochiron-wa-motoyori | 6 | 5 |
| 〜やら〜やら | yara-yara | 6 | 5 |
| 〜ようがない | you-ga-nai | 6 | 5 |
| 〜っこない | kko-nai | 8 | 6 |
| 〜といえば / 〜というと | to-ieba-to-iu-to | 7 | 6 |
| 〜上 | jou | 7 | 7 |
| 〜ことなく | koto-naku | 10 | 8 |
| 〜に限る | ni-kagiru | 11 | 8 |
| 〜から見ると / 〜から見れば | kara-miru-to-kara-mireba | 10 | 9 |
| 〜を除いて | o-nozoite | 11 | 9 |
| 〜ずにはいられない | zu-ni-wa-irarenai | 9 | 9 |
| 〜ことに（は） | koto-ni-wa | 12 | 10 |
| 〜に向けて | ni-mukete | 13 | 11 |
| 〜に沿って | ni-sotte | 12 | 11 |
| 〜抜きで / 〜抜きに | nuki-de-nuki-ni | 11 | 11 |
| 〜くらいなら / 〜ぐらいなら | kurai-nara-gurai-nara | 19 | 12 |
| 〜ものか | mono-ka | 14 | 12 |
| 〜ないかぎり | nai-kagiri | 14 | 12 |
| 〜において / 〜における | ni-oite-ni-okeru | 16 | 12 |
| 〜きり | kiri | 16 | 15 |
| 〜に基づいて | ni-motozuite | 15 | 15 |
| 〜得る / 〜得ない | uru-enai | 18 | 15 |
| 〜次第だ / 〜次第で | shidai-da-shidai-de | 18 | 16 |
| 〜際（に） | sai-ni | 25 | 18 |
| 〜にもかかわらず | ni-mo-kakawarazu | 19 | 19 |
| 〜つつある | tsutsu-aru | 22 | 19 |
| 〜っぱなし | ppanashi | 38 | 29 |
| 〜とは限らない | to-wa-kagiranai | 37 | 30 |

## N1

| Grammar Pattern | Slug | Tatoeba sentences | Questions |
|---|---|---|---|
| 〜あっての | atte-no | 0 | 0 |
| 〜ばそれまでだ | ba-sore-made-da | 0 | 0 |
| 〜べくもない | beku-mo-nai | 0 | 0 |
| 〜べくして | beku-shite | 0 | 0 |
| 〜だの〜だの | dano-dano | 0 | 0 |
| 〜が早いか | ga-hayai-ka | 0 | 0 |
| 〜ぐるみ | gurumi | 0 | 0 |
| 〜かと思いきや | ka-to-omoikiya | 0 | 0 |
| 〜かいもなく | kai-mo-naku | 0 | 0 |
| 〜かたがた | katagata | 0 | 0 |
| 〜かたわら | katawara | 0 | 0 |
| 〜きらいがある | kirai-ga-aru | 0 | 0 |
| 〜きっての | kitte-no | 0 | 0 |
| 〜ことこの上ない | koto-kono-ue-nai | 0 | 0 |
| 〜ことなしに | koto-nashi-ni | 0 | 0 |
| 〜こととて | koto-tote | 0 | 0 |
| 〜まじき | majiki | 0 | 0 |
| 〜ものを | mono-o | 0 | 0 |
| 〜んがため(に) | n-ga-tame-ni | 0 | 0 |
| 〜ないまでも | nai-made-mo | 0 | 0 |
| 〜ないものでもない | nai-mono-de-mo-nai | 0 | 0 |
| 〜ないとも限らない | nai-to-mo-kagiranai | 0 | 0 |
| 〜ならいざしらず / 〜はいざしらず | nara-iza-shirazu-wa-iza-shirazu | 0 | 0 |
| 〜ならまだしも | nara-mada-shimo | 0 | 0 |
| 〜なり〜なり | nari-nari | 0 | 0 |
| 〜にあって | ni-atte | 0 | 0 |
| 〜にひきかえ | ni-hikikae | 0 | 0 |
| 〜にかこつけて | ni-kakotsukete | 1 | 0 |
| 〜にかまけて | ni-kamakete | 0 | 0 |
| 〜にもまして | ni-mo-mashite | 0 | 0 |
| 〜に則って | ni-nottotte | 0 | 0 |
| 〜にして | ni-shite | 0 | 0 |
| 〜に即して | ni-sokushite | 0 | 0 |
| 〜にとどまらず | ni-todomarazu | 1 | 0 |
| 〜には当たらない | ni-wa-ataranai | 0 | 0 |
| 〜の至り | no-itari | 0 | 0 |
| 〜の極み | no-kiwami | 0 | 0 |
| 〜を踏まえて | o-fumaete | 0 | 0 |
| 〜をいいことに | o-ii-koto-ni | 0 | 0 |
| 〜を限りに | o-kagiri-ni | 0 | 0 |
| 〜を皮切りに | o-kawakiri-ni | 0 | 0 |
| 〜を機に | o-ki-ni | 0 | 0 |
| 〜を禁じ得ない | o-kinjienai | 0 | 0 |
| 〜をものともせず | o-mono-tomo-sezu | 0 | 0 |
| 〜をもって | o-motte | 0 | 0 |
| 〜をおいて | o-oite | 0 | 0 |
| 〜を余儀なくされる | o-yogi-naku-sareru | 0 | 0 |
| 〜をよそに | o-yoso-ni | 0 | 0 |
| 〜始末だ | shimatsu-da | 0 | 0 |
| 〜たら最後 / 〜が最後 | tara-saigo-ga-saigo | 0 | 0 |
| 〜てはばからない | te-habakaranai | 0 | 0 |
| 〜手前 | temae | 0 | 0 |
| 〜と相まって | to-aimatte | 0 | 0 |
| 〜とあって | to-atte | 0 | 0 |
| 〜とばかりに | to-bakari-ni | 0 | 0 |
| 〜といえども | to-iedomo | 0 | 0 |
| 〜といい〜といい | to-ii-to-ii | 0 | 0 |
| 〜ときたら | to-kitara | 0 | 0 |
| 〜とみえる / 〜とみえて | to-mieru-to-miete | 0 | 0 |
| 〜としたところで / 〜にしたところで | to-shita-tokoro-de-ni-shita-tokoro-de | 0 | 0 |
| 〜とはいえ | to-wa-ie | 2 | 0 |
| 〜ともあろう | tomo-arou | 0 | 0 |
| 〜ともなると / 〜ともなれば | tomo-naru-to-tomo-nareba | 0 | 0 |
| 〜うえは | ue-wa | 0 | 0 |
| 〜ずじまい | zu-jimai | 1 | 0 |
| 〜ずにはおかない / 〜ないではおかない | zu-ni-wa-okanai-nai-de-wa-okanai | 0 | 0 |
| 〜ずにはすまない / 〜ないではすまない | zu-ni-wa-sumanai-nai-de-wa-sumanai | 0 | 0 |
| 〜ずとも | zu-tomo | 0 | 0 |
| 〜ばこそ | ba-koso | 1 | 1 |
| 〜べく | beku | 1 | 1 |
| 〜であれ / 〜であれ〜であれ | de-are-de-are-de-are | 1 | 1 |
| 〜がてら | gatera | 1 | 1 |
| 〜いかんで / 〜いかんによらず | ikan-de-ikan-ni-yorazu | 1 | 1 |
| 〜かぎりだ | kagiri-da | 1 | 1 |
| 〜めく | meku | 1 | 1 |
| 〜もさることながら | mo-saru-koto-nagara | 1 | 1 |
| 〜に至る / 〜に至って / 〜に至っては | ni-itaru-ni-itatte-ni-itatte-wa | 1 | 1 |
| 〜に難くない | ni-kataku-nai | 1 | 1 |
| 〜にもほどがある | ni-mo-hodo-ga-aru | 1 | 1 |
| 〜に堪える / 〜に堪えない | ni-taeru-ni-taenai | 1 | 1 |
| 〜に足る | ni-taru | 1 | 1 |
| 〜そばから | soba-kara | 1 | 1 |
| ただ〜のみ | tada-nomi | 1 | 1 |
| 〜たりとも | tari-tomo | 6 | 1 |
| 〜たる | taru | 1 | 1 |
| 〜てもさしつかえない | te-mo-sashitsukae-nai | 1 | 1 |
| 〜てしかるべきだ | te-shikaru-beki-da | 1 | 1 |
| 〜てやまない | te-yamanai | 1 | 1 |
| 〜といったところだ | to-itta-tokoro-da | 1 | 1 |
| 〜はおろか | wa-oroka | 1 | 1 |
| 〜(よ)うにも〜ない | you-ni-mo-nai | 1 | 1 |
| 〜ゆえ(に) | yue-ni | 3 | 1 |
| 〜ずくめ | zukume | 1 | 1 |
| 〜べからず / 〜べからざる | bekarazu-bekarazaru | 3 | 2 |
| 〜だに | dani | 2 | 2 |
| 〜ではあるまいし | de-wa-aru-mai-shi | 3 | 2 |
| 〜ごとき / 〜ごとく | gotoki-gotoku | 2 | 2 |
| 〜じみる / 〜じみた | jimiru-jimita | 2 | 2 |
| 〜なくして(は) | nakushite-wa | 2 | 2 |
| 〜ならでは | nara-de-wa | 2 | 2 |
| 〜に言わせれば | ni-iwasereba | 2 | 2 |
| 〜のみならず | nomi-narazu | 2 | 2 |
| 〜とあれば | to-areba | 2 | 2 |
| 〜つ〜つ | tsu-tsu | 2 | 2 |
| 〜(よ)うものなら | you-mono-nara | 2 | 2 |
| 〜極まる / 〜極まりない | kiwamaru-kiwamari-nai | 3 | 3 |
| 〜までだ / 〜までのことだ | made-da-made-no-koto-da | 3 | 3 |
| 〜んばかり | n-bakari | 4 | 3 |
| 〜なり | nari | 3 | 3 |
| 〜ともなく / 〜ともなしに | to-mo-naku-to-mo-nashi-ni | 4 | 3 |
| 〜といったらない | to-ittara-nai | 5 | 4 |
| 〜ながらに / 〜ながらの | nagara-ni-nagara-no | 6 | 5 |
| 〜なしに(は) | nashi-ni-wa | 5 | 5 |
| 〜てからというもの | te-kara-to-iu-mono | 7 | 5 |
| 〜や否や | ya-ina-ya | 5 | 5 |
| 〜(よ)うが〜まいが / 〜(よ)うと〜まいと | you-ga-mai-ga-you-to-mai-to | 5 | 5 |
| 〜までもない | made-mo-nai | 7 | 7 |
| 〜まみれ | mamire | 10 | 9 |
| 〜すら | sura | 13 | 9 |
| 〜かれ〜かれ | kare-kare | 14 | 13 |
| 〜なりに / 〜なりの | nari-ni-nari-no | 17 | 15 |
| 〜(よ)うが / 〜(よ)うと | you-ga-you-to | 31 | 26 |
| 〜とは | to-wa | 35 | 27 |
