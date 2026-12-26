# Say It: questions for each Grammar Pattern

Written by scripts/build-say-it.mjs. A pattern gets up to 30 questions, and each sentence has one Target Pattern.

| Level | Patterns | With a question | With fewer than 10 | Questions |
|---|---|---|---|---|
| N5 | 81 | 81 | 2 | 2347 |
| N4 | 98 | 98 | 11 | 2541 |
| N3 | 101 | 98 | 35 | 1749 |
| N2 | 123 | 90 | 105 | 510 |
| N1 | 123 | 58 | 118 | 209 |

Main words (main-words.mjs): 13336 in 7356 questions. 597 questions have none, because no meaning could be proved or the only word is the answer.

Sentences that the build left out, counted once for each pattern that wanted them:

- 502: the sentence has a number that kuromoji misreads
- 137: the sentence is more than one sentence
- 106: the sentence has quotes
- 84: the sentence has the pattern only inside another word
- 25: the sentence mixes polite and casual
- 24: the sentence failed the AI check
- 16: the sentence is not suited for every learner
- 12: the sentence has Latin letters
- 7: the sentence has a word that kuromoji does not know

## No text search

| Grammar Pattern | Slug | Tatoeba sentences | Questions |
|---|---|---|---|

## N5

| Grammar Pattern | Slug | Tatoeba sentences | Questions |
|---|---|---|---|
| 〜たり〜たりする | tari-tari-suru | 10 | 8 |
| 〜と〜とどちらが | to-to-dochira-ga | 9 | 9 |
| 〜後で | ato-de | 17 | 15 |
| 〜くらい / 〜ぐらい（approximately） | kurai-gurai | 44 | 15 |
| 〜ごろ | goro | 31 | 24 |
| 〜の中で〜が一番 | no-naka-de-ga-ichiban | 37 | 28 |
| 〜という（named） | to-iu-named | 40 | 28 |
| あまり〜ない | amari-nai | 301 | 30 |
| 〜だ | da | 2888 | 30 |
| 〜だけ | dake | 1691 | 30 |
| 〜で（means） | de-means | 515 | 30 |
| 〜で（place of action） | de-place | 948 | 30 |
| 〜ではありません / 〜じゃない | de-wa-arimasen-ja-nai | 447 | 30 |
| 〜でした | deshita | 627 | 30 |
| 〜でしょう | deshou | 555 | 30 |
| 〜です | desu | 10047 | 30 |
| 〜へ | e | 324 | 30 |
| 〜がある / 〜がいる | ga-aru-ga-iru | 2102 | 30 |
| 〜が（but） | ga-but | 447 | 30 |
| 〜がほしい | ga-hoshii | 226 | 30 |
| 〜が上手 / 〜が下手 | ga-jouzu-ga-heta | 109 | 30 |
| 〜が（subject） | ga-subject | 4625 | 30 |
| 〜が好き / 〜が嫌い | ga-suki-ga-kirai | 1332 | 30 |
| 〜か（or） | ka-or | 45 | 30 |
| 〜か（question） | ka-question | 6442 | 30 |
| 〜から（from） | kara-from | 507 | 30 |
| 〜から（reason） | kara-reason | 487 | 30 |
| ここ / そこ / あそこ / どこ | koko-soko-asoko-doko | 2384 | 30 |
| この / その / あの / どの | kono-sono-ano-dono | 8685 | 30 |
| これ / それ / あれ / どれ | kore-sore-are-dore | 2431 | 30 |
| 〜くない / 〜かった / 〜くなかった | ku-nai-katta-ku-nakatta | 432 | 30 |
| 〜くなる / 〜になる | ku-naru-ni-naru | 1932 | 30 |
| 〜くて / 〜で | kute-de | 44 | 30 |
| まだ〜ていない | mada-te-inai | 93 | 30 |
| 〜まで（until） | made | 740 | 30 |
| 〜前に | mae-ni | 352 | 30 |
| 〜ませんでした | masen-deshita | 189 | 30 |
| 〜ませんか | masen-ka | 535 | 30 |
| 〜ません | masen | 1456 | 30 |
| 〜ました | mashita | 3368 | 30 |
| 〜ましょうか | mashou-ka | 84 | 30 |
| 〜ましょう | mashou | 400 | 30 |
| 〜ます | masu | 5477 | 30 |
| 〜も | mo | 309 | 30 |
| もう〜た | mou-ta | 102 | 30 |
| 〜な（na-adjective） | na-na-adjective | 1033 | 30 |
| 〜ながら（while） | nagara | 122 | 30 |
| 〜ない | nai | 3632 | 30 |
| 〜ないでください | naide-kudasai | 145 | 30 |
| 〜なければならない / 〜なくてはいけない | nakereba-naranai-nakute-wa-ikenai | 225 | 30 |
| 〜なくてもいい | nakute-mo-ii | 56 | 30 |
| 何か / 誰か / どこか | nani-ka-dare-ka-doko-ka | 1044 | 30 |
| 何も〜ない / 誰も〜ない | nani-mo-nai-dare-mo-nai | 440 | 30 |
| 〜ね | ne | 3017 | 30 |
| 〜に（destination） | ni-destination | 1244 | 30 |
| 〜に（frequency） | ni-frequency | 89 | 30 |
| 〜に行く | ni-iku | 410 | 30 |
| 〜に（indirect object） | ni-indirect-object | 553 | 30 |
| 〜に（place of existence） | ni-location | 1040 | 30 |
| 〜にする（decide） | ni-suru | 268 | 30 |
| 〜に（time） | ni-time | 440 | 30 |
| 〜の方が〜より | no-hou-ga-yori | 168 | 30 |
| 〜の（possessive） | no | 17014 | 30 |
| 〜をください | o-kudasai | 105 | 30 |
| 〜を | o | 26852 | 30 |
| 〜たことがある | ta-koto-ga-aru | 378 | 30 |
| 〜た | ta | 17976 | 30 |
| 〜たい | tai | 2283 | 30 |
| 〜ている | te-iru | 6491 | 30 |
| 〜てから | te-kara | 171 | 30 |
| 〜てください | te-kudasai | 1621 | 30 |
| 〜てもいい | te-mo-ii | 381 | 30 |
| 〜てはいけない | te-wa-ikenai | 163 | 30 |
| 〜て | te | 282 | 30 |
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
| 〜でございます | de-gozaimasu | 4 | 3 |
| 〜ても構わない | te-mo-kamawanai | 3 | 3 |
| 〜ことにする | koto-ni-suru | 6 | 4 |
| 〜おきに | oki-ni | 27 | 4 |
| 〜など | nado | 6 | 5 |
| 〜てくださる / 〜ていただく | te-kudasaru-te-itadaku | 6 | 5 |
| 〜ことがある | koto-ga-aru | 8 | 6 |
| 〜ようにする | you-ni-suru | 6 | 6 |
| 〜目 | me | 57 | 7 |
| 〜ないで | naide | 8 | 7 |
| 〜とか〜とか | toka-toka | 12 | 9 |
| 〜と言う | to-iu-say | 32 | 10 |
| 〜はずがない | hazu-ga-nai | 18 | 13 |
| 〜ようになる | you-ni-naru | 19 | 13 |
| 〜のに（purpose） | noni-purpose | 19 | 17 |
| 〜しか〜ない | shika-nai | 45 | 17 |
| 〜たがる | tagaru | 18 | 17 |
| 〜ことになる | koto-ni-naru | 26 | 20 |
| 〜させてください | sasete-kudasai | 23 | 22 |
| 〜ずつ | zutsu | 41 | 22 |
| 〜てもらう | te-morau | 27 | 24 |
| なかなか〜ない | nakanaka-nai | 29 | 28 |
| 〜せられる / 〜させられる | serareru-saserareru | 33 | 29 |
| あげる / くれる / もらう | ageru-kureru-morau | 103 | 30 |
| 〜間 / 〜間に | aida-aida-ni | 123 | 30 |
| 〜ばよかった | ba-yokatta | 122 | 30 |
| 〜ば | ba | 1534 | 30 |
| 〜ばかり | bakari | 136 | 30 |
| 〜中 | chuu-juu | 252 | 30 |
| 〜だろう | darou | 786 | 30 |
| 〜出す | dasu | 301 | 30 |
| 〜でも（suggestion） | de-mo-suggestion | 45 | 30 |
| 〜え / 〜ろ | e-ro | 47 | 30 |
| 〜える / 〜られる（potential） | eru-rareru-potential | 739 | 30 |
| 〜がする | ga-suru | 178 | 30 |
| 〜がる | garu | 73 | 30 |
| 〜始める / 〜終わる / 〜続ける | hajimeru-owaru-tsuzukeru | 322 | 30 |
| 〜はずだ | hazu-da | 74 | 30 |
| 〜ほど〜ない | hodo-nai | 218 | 30 |
| 〜ほうがいい | hou-ga-ii | 123 | 30 |
| 〜かどうか | ka-dou-ka | 152 | 30 |
| 〜か（embedded question） | ka-embedded-question | 559 | 30 |
| 〜かもしれない | kamo-shirenai | 219 | 30 |
| 〜かな / 〜かしら | kana-kashira | 634 | 30 |
| 〜方 | kata | 355 | 30 |
| 〜けど / 〜けれども | kedo-keredomo | 1169 | 30 |
| 謙譲語 | kenjougo | 187 | 30 |
| 〜ことができる | koto-ga-dekiru | 84 | 30 |
| 〜くする / 〜にする（make） | ku-suru-ni-suru | 85 | 30 |
| 〜までに | made-ni | 229 | 30 |
| 〜みたい | mitai | 135 | 30 |
| 〜も（emphasis） | mo-emphasis | 163 | 30 |
| 〜んです / 〜のです | n-desu-no-desu | 1659 | 30 |
| 〜な（prohibition） | na-prohibition | 394 | 30 |
| 〜ないといけない / 〜なくちゃ | nai-to-ikenai-nakucha | 214 | 30 |
| 〜なら | nara | 148 | 30 |
| 〜なさい | nasai | 1202 | 30 |
| 〜の / 〜こと（nominalizer） | no-koto-nominalizer | 397 | 30 |
| 〜ので | node | 308 | 30 |
| 〜のに（although） | noni-although | 89 | 30 |
| お〜になる | o-ni-naru | 54 | 30 |
| お〜する | o-suru | 466 | 30 |
| 〜おう / 〜よう | ou-you | 193 | 30 |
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
| 〜たらどう | tara-dou | 63 | 30 |
| 〜たら | tara | 638 | 30 |
| 〜てあげる | te-ageru | 110 | 30 |
| 〜てある | te-aru | 109 | 30 |
| 〜てほしい | te-hoshii | 82 | 30 |
| 〜ていく | te-iku | 189 | 30 |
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
| 〜ように（purpose） | you-ni | 39 | 30 |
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
| 〜わりに / 〜わりには | wari-ni-wari-ni-wa | 3 | 3 |
| 〜一方だ | ippou-da | 4 | 4 |
| 〜ことはない | koto-wa-nai | 4 | 4 |
| 〜たって / 〜だって | tatte-datte | 5 | 4 |
| 〜てはじめて | te-hajimete | 5 | 4 |
| 〜わけがない | wake-ga-nai | 4 | 4 |
| 〜まで（even） | made-even | 8 | 5 |
| 〜ものではない | mono-de-wa-nai | 7 | 6 |
| 〜もの / 〜もん | mono-mon | 10 | 6 |
| 〜としても | to-shite-mo | 9 | 6 |
| 〜づらい | zurai | 7 | 6 |
| 〜向き / 〜向け | muki-muke | 7 | 7 |
| 〜に比べて | ni-kurabete | 7 | 7 |
| 〜てたまらない | te-tamaranai | 7 | 7 |
| 〜わけにはいかない | wake-ni-wa-ikanai | 9 | 7 |
| 〜気味 | gimi | 10 | 8 |
| 〜らしい（typical of） | rashii-typical-of | 9 | 8 |
| 〜最中に | saichuu-ni | 8 | 8 |
| 〜とおりに / 〜どおりに | toori-ni-doori-ni | 9 | 8 |
| 〜くせに | kuse-ni | 15 | 9 |
| 〜ようとする | you-to-suru | 10 | 9 |
| 〜というより | to-iu-yori | 10 | 10 |
| 〜切る / 〜切れない | kiru-kirenai | 12 | 11 |
| 〜に従って | ni-shitagatte | 11 | 11 |
| 〜につれて | ni-tsurete | 11 | 11 |
| 〜てばかりいる | te-bakari-iru | 12 | 11 |
| 〜からといって | kara-to-itte | 14 | 12 |
| 〜とともに | to-tomo-ni | 12 | 12 |
| 〜にしては | ni-shite-wa | 20 | 14 |
| 〜によると / 〜によれば | ni-yoru-to-ni-yoreba | 16 | 14 |
| 〜ごとに | goto-ni | 28 | 15 |
| 〜ますように | masu-you-ni | 17 | 15 |
| 〜しかない | shika-nai-no-choice | 17 | 15 |
| 〜ということだ | to-iu-koto-da | 19 | 15 |
| 〜てしょうがない / 〜てしかたがない | te-shou-ga-nai-te-shikata-ga-nai | 20 | 16 |
| 〜ば〜ほど | ba-hodo | 19 | 17 |
| 〜そうにない / 〜そうもない | sou-ni-nai-sou-mo-nai | 20 | 17 |
| 〜だけでなく | dake-de-naku | 20 | 20 |
| 〜こそ | koso | 39 | 20 |
| 〜ことにしている | koto-ni-shite-iru | 20 | 20 |
| 〜というのは | to-iu-no-wa | 27 | 20 |
| 〜ところに / 〜ところへ / 〜ところを | tokoro-ni-tokoro-e-tokoro-o | 22 | 20 |
| 〜たびに | tabi-ni | 23 | 21 |
| 〜がち | gachi | 22 | 22 |
| 〜とすれば / 〜としたら | to-sureba-to-shitara | 27 | 22 |
| 〜こと（instruction） | koto-instruction | 26 | 24 |
| 〜ことになっている | koto-ni-natte-iru | 28 | 24 |
| 〜おかげで | okage-de | 29 | 24 |
| 〜さえ〜ば | sae-ba | 27 | 24 |
| 〜だらけ | darake | 32 | 25 |
| 〜くらい / 〜ぐらい（extent） | kurai-gurai-extent | 50 | 26 |
| 〜っぽい | ppoi | 31 | 27 |
| 〜たとたん / 〜たとたんに | ta-totan-ta-totan-ni | 28 | 27 |
| 〜たら〜た | tara-ta | 31 | 27 |
| 〜合う | au | 56 | 30 |
| 〜ばいい | ba-ii | 267 | 30 |
| 〜場合（は） | baai-wa | 36 | 30 |
| 〜べきだ / 〜べきではない | beki-da-beki-de-wa-nai | 167 | 30 |
| 〜ぶり | buri | 70 | 30 |
| 〜ほど〜はない | hodo-wa-nai | 79 | 30 |
| 〜ほど | hodo | 155 | 30 |
| 〜代わりに | kawari-ni | 47 | 30 |
| 〜気がする | ki-ga-suru | 73 | 30 |
| 〜っけ | kke | 86 | 30 |
| 〜まま | mama | 127 | 30 |
| まるで〜ようだ | marude-you-da | 41 | 30 |
| 〜も〜ば〜も | mo-ba-mo | 45 | 30 |
| 〜ものだ | mono-da | 77 | 30 |
| 〜なんか / 〜なんて | nanka-nante | 305 | 30 |
| 〜直す | naosu | 44 | 30 |
| 〜に違いない | ni-chigai-nai | 53 | 30 |
| 〜に関して / 〜に関する | ni-kanshite-ni-kansuru | 45 | 30 |
| 〜に対して | ni-taishite | 38 | 30 |
| 〜にとって | ni-totte | 111 | 30 |
| 〜について | ni-tsuite | 411 | 30 |
| 〜によって / 〜による | ni-yotte-ni-yoru | 68 | 30 |
| 〜さえ | sae | 57 | 30 |
| 〜せいで | sei-de | 55 | 30 |
| 〜的 | teki | 337 | 30 |
| 〜として | to-shite | 194 | 30 |
| 〜ところだった | tokoro-datta | 63 | 30 |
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
| 〜かねない | kanenai | 1 | 1 |
| 〜かねる | kaneru | 1 | 1 |
| 〜からこそ | kara-koso | 2 | 1 |
| 〜からには | kara-ni-wa | 1 | 1 |
| 〜からして | kara-shite | 1 | 1 |
| 〜ことだから | koto-dakara | 1 | 1 |
| 〜ものなら | mono-nara | 1 | 1 |
| 〜に限り | ni-kagiri | 1 | 1 |
| 〜にかかわらず | ni-kakawarazu | 1 | 1 |
| 〜にかけては | ni-kakete-wa | 1 | 1 |
| 〜に加えて | ni-kuwaete | 1 | 1 |
| 〜にしろ / 〜にせよ | ni-shiro-ni-seyo | 1 | 1 |
| 〜につき | ni-tsuki | 1 | 1 |
| 〜を中心に | o-chuushin-ni | 1 | 1 |
| 〜を〜として | o-to-shite | 1 | 1 |
| 〜を問わず | o-towazu | 1 | 1 |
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
| 〜かと思ったら / 〜かと思うと | ka-to-omottara-ka-to-omou-to | 2 | 2 |
| 〜ことか | koto-ka | 2 | 2 |
| 〜まい | mai | 2 | 2 |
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
| 〜ざるを得ない | zaru-o-enai | 3 | 3 |
| 〜を通じて / 〜を通して | o-tsuujite-o-tooshite | 4 | 4 |
| 〜あまり（に） | amari-ni | 5 | 5 |
| 〜どころか | dokoro-ka | 6 | 5 |
| 〜ものの | mono-no | 6 | 5 |
| 〜次第 | shidai | 5 | 5 |
| 〜たところで | ta-tokoro-de | 7 | 5 |
| 〜て以来 | te-irai | 8 | 5 |
| 〜はもちろん / 〜はもとより | wa-mochiron-wa-motoyori | 6 | 5 |
| 〜（よ）うではないか | you-de-wa-nai-ka | 8 | 5 |
| 〜に限って | ni-kagitte | 6 | 6 |
| 〜に応じて | ni-oujite | 6 | 6 |
| 〜に過ぎない | ni-suginai | 6 | 6 |
| 〜といえば / 〜というと | to-ieba-to-iu-to | 7 | 6 |
| 〜やら〜やら | yara-yara | 6 | 6 |
| 〜ようがない | you-ga-nai | 6 | 6 |
| 〜上 | jou | 7 | 7 |
| 〜っこない | kko-nai | 8 | 7 |
| 〜から見ると / 〜から見れば | kara-miru-to-kara-mireba | 10 | 9 |
| 〜ことなく | koto-naku | 10 | 9 |
| 〜を除いて | o-nozoite | 11 | 9 |
| 〜ずにはいられない | zu-ni-wa-irarenai | 9 | 9 |
| 〜に限る | ni-kagiru | 11 | 10 |
| 〜ことに（は） | koto-ni-wa | 12 | 11 |
| 〜抜きで / 〜抜きに | nuki-de-nuki-ni | 11 | 11 |
| 〜ものか | mono-ka | 14 | 12 |
| 〜に沿って | ni-sotte | 12 | 12 |
| 〜に向けて | ni-mukete | 13 | 13 |
| 〜ないかぎり | nai-kagiri | 14 | 14 |
| 〜に基づいて | ni-motozuite | 15 | 15 |
| 〜において / 〜における | ni-oite-ni-okeru | 16 | 15 |
| 〜きり | kiri | 16 | 16 |
| 〜得る / 〜得ない | uru-enai | 18 | 16 |
| 〜くらいなら / 〜ぐらいなら | kurai-nara-gurai-nara | 19 | 17 |
| 〜次第だ / 〜次第で | shidai-da-shidai-de | 18 | 18 |
| 〜にもかかわらず | ni-mo-kakawarazu | 19 | 19 |
| 〜つつある | tsutsu-aru | 22 | 21 |
| 〜際（に） | sai-ni | 25 | 22 |
| 〜っぱなし | ppanashi | 38 | 30 |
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
| 〜ともあろう | tomo-arou | 0 | 0 |
| 〜ともなると / 〜ともなれば | tomo-naru-to-tomo-nareba | 0 | 0 |
| 〜うえは | ue-wa | 0 | 0 |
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
| 〜にとどまらず | ni-todomarazu | 1 | 1 |
| 〜そばから | soba-kara | 1 | 1 |
| ただ〜のみ | tada-nomi | 1 | 1 |
| 〜たる | taru | 1 | 1 |
| 〜てもさしつかえない | te-mo-sashitsukae-nai | 1 | 1 |
| 〜てしかるべきだ | te-shikaru-beki-da | 1 | 1 |
| 〜てやまない | te-yamanai | 1 | 1 |
| 〜といったところだ | to-itta-tokoro-da | 1 | 1 |
| 〜とはいえ | to-wa-ie | 2 | 1 |
| 〜はおろか | wa-oroka | 1 | 1 |
| 〜(よ)うにも〜ない | you-ni-mo-nai | 1 | 1 |
| 〜ずじまい | zu-jimai | 1 | 1 |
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
| 〜ゆえ(に) | yue-ni | 3 | 2 |
| 〜極まる / 〜極まりない | kiwamaru-kiwamari-nai | 3 | 3 |
| 〜までだ / 〜までのことだ | made-da-made-no-koto-da | 3 | 3 |
| 〜なり | nari | 3 | 3 |
| 〜たりとも | tari-tomo | 6 | 3 |
| 〜ともなく / 〜ともなしに | to-mo-naku-to-mo-nashi-ni | 4 | 3 |
| 〜んばかり | n-bakari | 4 | 4 |
| 〜といったらない | to-ittara-nai | 5 | 4 |
| 〜(よ)うが〜まいが / 〜(よ)うと〜まいと | you-ga-mai-ga-you-to-mai-to | 5 | 4 |
| 〜なしに(は) | nashi-ni-wa | 5 | 5 |
| 〜てからというもの | te-kara-to-iu-mono | 7 | 5 |
| 〜や否や | ya-ina-ya | 5 | 5 |
| 〜ながらに / 〜ながらの | nagara-ni-nagara-no | 6 | 6 |
| 〜までもない | made-mo-nai | 7 | 7 |
| 〜まみれ | mamire | 10 | 9 |
| 〜すら | sura | 13 | 10 |
| 〜かれ〜かれ | kare-kare | 14 | 13 |
| 〜なりに / 〜なりの | nari-ni-nari-no | 17 | 15 |
| 〜(よ)うが / 〜(よ)うと | you-ga-you-to | 31 | 27 |
| 〜とは | to-wa | 35 | 28 |
