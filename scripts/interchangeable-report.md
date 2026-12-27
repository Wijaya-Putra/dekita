# Say It: the AI check of the Interchangeable Patterns

Written by scripts/interchangeable.mjs. Do not edit by hand. The rules of the list are in [interchangeable-patterns.mjs](interchangeable-patterns.mjs).

Pairs: 205. Passed: 129. Failed and dropped: 69. Without a result, so not on the site: 7. No native speaker checked the verdicts.

## The trial

Before the check, the same AI judged 24 planted pairs (interchangeable-planted.mjs). It refused 18 of the 18 false ones and passed 4 of the 6 good ones.

- Refused, but planted as good: 〜はずがない = 〜わけがない. そんな映画見るわけがない→見るはずがない, はずがない is an inference from evidence and is unnatural for the speaker's own firm refusal.
- Refused, but planted as good: 〜あげく = 〜末（に）. 「試行錯誤のあげくに完成したのが、この新しいエンジンだ」 — あげく needs a bad or regrettable result, so it is wrong with a successful outcome, while 末に is neutral.

## Passed

| Pair | Grammar Patterns | Sentences that the AI saw |
|---|---|---|
| 〜なければならない = 〜なければいけない | nakereba-naranai-nakute-wa-ikenai, nakereba-naranai-nakute-wa-ikenai | 10 |
| 〜なければならない = 〜なくてはいけない | nakereba-naranai-nakute-wa-ikenai, nakereba-naranai-nakute-wa-ikenai | 16 |
| 〜なければならない = 〜なくてはならない | nakereba-naranai-nakute-wa-ikenai, nakereba-naranai-nakute-wa-ikenai | 10 |
| 〜なければならない = 〜ないといけない | nakereba-naranai-nakute-wa-ikenai, nai-to-ikenai-nakucha | 20 |
| 〜なければいけない = 〜なくてはいけない | nakereba-naranai-nakute-wa-ikenai, nakereba-naranai-nakute-wa-ikenai | 6 |
| 〜なければいけない = 〜ないといけない | nakereba-naranai-nakute-wa-ikenai, nai-to-ikenai-nakucha | 10 |
| 〜なくてはいけない = 〜なくてはならない | nakereba-naranai-nakute-wa-ikenai, nakereba-naranai-nakute-wa-ikenai | 6 |
| 〜なくてはいけない = 〜ないといけない | nakereba-naranai-nakute-wa-ikenai, nai-to-ikenai-nakucha | 16 |
| 〜なくてはならない = 〜ないといけない | nakereba-naranai-nakute-wa-ikenai, nai-to-ikenai-nakucha | 10 |
| 〜なくてはいけない = 〜なきゃ | nakereba-naranai-nakute-wa-ikenai, no Grammar Pattern | 3 |
| 〜ないといけない = 〜なきゃ | nai-to-ikenai-nakucha, no Grammar Pattern | 1 |
| 〜なくちゃ = 〜なきゃ | nai-to-ikenai-nakucha, no Grammar Pattern | 10 |
| 〜てもいい = 〜ても構わない | te-mo-ii, te-mo-kamawanai | 13 |
| 〜てもさしつかえない = 〜てもいい | te-mo-sashitsukae-nai, te-mo-ii | 3 |
| 〜てもさしつかえない = 〜ても構わない | te-mo-sashitsukae-nai, te-mo-kamawanai | 3 |
| 〜なくてもいい = 〜必要はない | nakute-mo-ii, no Grammar Pattern | 10 |
| 〜てはいけない = 〜てはならない | te-wa-ikenai, no Grammar Pattern | 10 |
| 〜てはいけない = 〜てはだめ | te-wa-ikenai, no Grammar Pattern | 10 |
| 〜てはいけない = 〜ちゃいけない | te-wa-ikenai, no Grammar Pattern | 10 |
| 〜える / 〜られる = 〜ことができる | eru-rareru-potential, koto-ga-dekiru | 20 |
| 〜かもしれない = 〜かも | kamo-shirenai, no Grammar Pattern | 10 |
| 〜ようだ = 〜みたいだ | you-da, mitai | 10 |
| まるで〜ようだ = 〜みたいだ | marude-you-da, mitai | 3 |
| 〜ようだ = 〜みたい | you-da, mitai | 18 |
| 〜のような / 〜のように = 〜みたいな / 〜みたいに | you-na-you-ni-like, mitai | 8 |
| まるで〜ように = 〜みたいな / 〜みたいに | marude-you-da, mitai | 10 |
| 〜そうだ（hearsay） = 〜とのことだ | sou-da-hearsay, no Grammar Pattern | 10 |
| 〜が（but） = 〜けど | ga-but, kedo-keredomo | 10 |
| 〜が（but） = 〜けど | ga-but, kedo-keredomo | 1 |
| 〜としたら = 〜とすれば | to-sureba-to-shitara, to-sureba-to-shitara | 12 |
| 〜によると = 〜によれば | ni-yoru-to-ni-yoreba, ni-yoru-to-ni-yoreba | 10 |
| 〜だけでなく = 〜ばかりでなく | dake-de-naku, bakari-de-naku | 15 |
| 〜だけでなく = 〜だけではなく | dake-de-naku, no Grammar Pattern | 10 |
| 〜ばかりでなく = 〜だけではなく | bakari-de-naku, no Grammar Pattern | 5 |
| 〜だけでなく = 〜だけじゃなく | dake-de-naku, no Grammar Pattern | 10 |
| 〜に決まっている = 〜に違いない | ni-kimatte-iru, ni-chigai-nai | 4 |
| 〜てくれませんか = 〜ていただけませんか | te-kuremasen-ka-te-itadakemasen-ka, te-kuremasen-ka-te-itadakemasen-ka | 10 |
| 〜てくれませんか = 〜てもらえませんか | te-kuremasen-ka-te-itadakemasen-ka, no Grammar Pattern | 10 |
| 〜ばいい = 〜たらいい | ba-ii, no Grammar Pattern | 10 |
| 〜ばよかった = 〜たらよかった | ba-yokatta, no Grammar Pattern | 10 |
| 〜たらどう = 〜てはどう | tara-dou, no Grammar Pattern | 10 |
| 〜てしまう = 〜ちゃう | te-shimau-chau, te-shimau-chau | 20 |
| 〜ておく = 〜とく | te-oku, no Grammar Pattern | 10 |
| 〜んです = 〜のです | n-desu-no-desu, n-desu-no-desu | 10 |
| 〜ではありません / 〜ではない = 〜じゃありません / 〜じゃない | de-wa-arimasen-ja-nai, de-wa-arimasen-ja-nai | 20 |
| 〜ではありません = 〜じゃないです | de-wa-arimasen-ja-nai, no Grammar Pattern | 10 |
| 〜じゃありません = 〜じゃないです | de-wa-arimasen-ja-nai, no Grammar Pattern | 3 |
| 〜ません = 〜ないです | masen, no Grammar Pattern | 10 |
| 〜ませんでした = 〜なかったです | masen-deshita, no Grammar Pattern | 10 |
| 〜という（named） = 〜って | to-iu-named, tte | 10 |
| 〜へ = 〜に（destination） | e, ni-destination | 20 |
| 〜や = 〜とか | ya, no Grammar Pattern | 10 |
| 〜くらい / 〜ぐらい（approximately） = 〜ほど（approximately） | kurai-gurai, no Grammar Pattern | 9 |
| 〜ほど〜はない = 〜くらい〜はない | hodo-wa-nai, no Grammar Pattern | 9 |
| 〜一方だ = 〜ばかりだ | ippou-da, bakari-da | 7 |
| 〜しかない = 〜ほかない | shika-nai-no-choice, hoka-nai | 13 |
| 〜しかない = 〜よりほかない | shika-nai-no-choice, hoka-nai | 12 |
| 〜ほかない = 〜よりほかない | hoka-nai, hoka-nai | 5 |
| 〜てしょうがない = 〜てしかたがない | te-shou-ga-nai-te-shikata-ga-nai, te-shou-ga-nai-te-shikata-ga-nai | 16 |
| 〜てならない = 〜てしかたがない | te-naranai, te-shou-ga-nai-te-shikata-ga-nai | 4 |
| 〜そうにない = 〜そうもない | sou-ni-nai-sou-mo-nai, sou-ni-nai-sou-mo-nai | 10 |
| 〜について = 〜に関して / 〜に関する | ni-tsuite, ni-kanshite-ni-kansuru | 20 |
| 〜につれて = 〜に従って | ni-tsurete, ni-shitagatte | 12 |
| 〜に従って = 〜に伴って | ni-shitagatte, ni-tomonatte | 2 |
| 〜につれて = 〜とともに | ni-tsurete, to-tomo-ni | 10 |
| 〜に比べて = 〜と比べて | ni-kurabete, no Grammar Pattern | 7 |
| 〜ことがある = 〜時がある | koto-ga-aru, no Grammar Pattern | 6 |
| 全然〜ない = まったく〜ない | zenzen-nai, no Grammar Pattern | 10 |
| 〜さえ = 〜すら | sae, sura | 20 |
| 〜たとたん = 〜たとたんに | ta-totan-ta-totan-ni, ta-totan-ta-totan-ni | 20 |
| 〜ないことはない = 〜ないこともない | nai-koto-wa-nai, no Grammar Pattern | 3 |
| 〜のみならず = 〜ばかりか | nomi-narazu, bakari-ka | 8 |
| 〜のみならず = 〜だけでなく | nomi-narazu, dake-de-naku | 5 |
| 〜ばかりか = 〜だけでなく | bakari-ka, dake-de-naku | 3 |
| 〜のみならず = 〜に限らず | nomi-narazu, ni-kagirazu | 6 |
| 〜ばかりか = 〜に限らず | bakari-ka, ni-kagirazu | 4 |
| 〜に限らず = 〜だけでなく | ni-kagirazu, dake-de-naku | 3 |
| 〜っこない = 〜わけがない | kko-nai, wake-ga-nai | 7 |
| 〜っこない = 〜はずがない | kko-nai, hazu-ga-nai | 7 |
| 〜ことなく = 〜ずに | koto-naku, zu-ni | 7 |
| 〜ことなく = 〜ないで | koto-naku, naide | 7 |
| 〜ことなしに = 〜ずに | koto-nashi-ni, zu-ni | 3 |
| 〜なくしては = 〜なしには | nakushite-wa, nashi-ni-wa | 5 |
| 〜ずとも = 〜なくても | zu-tomo, te-mo-de-mo | 3 |
| 〜つつ / 〜つつも = 〜ながら / 〜ながらも | tsutsu-tsutsu-mo, nagara-mo | 5 |
| 〜際（に） = 〜とき | sai-ni, toki | 10 |
| 〜に際して = 〜際（に） | ni-saishite, sai-ni | 1 |
| 〜べく = 〜ために | beku, tame-ni | 1 |
| 〜すべく = 〜するために | beku, tame-ni | 2 |
| 〜んがため(に) = 〜ために | n-ga-tame-ni, tame-ni | 1 |
| 〜たところで = 〜ても / 〜でも | ta-tokoro-de, te-mo-de-mo | 5 |
| 〜(よ)うが = 〜(よ)うと | you-ga-you-to, you-ga-you-to | 18 |
| 〜(よ)うが / 〜(よ)うと = 〜ても / 〜でも | you-ga-you-to, te-mo-de-mo | 10 |
| 〜としたところで / 〜にしたところで = 〜としても | to-shita-tokoro-de-ni-shita-tokoro-de, to-shite-mo | 2 |
| 〜にしろ = 〜にせよ | ni-shiro-ni-seyo, ni-shiro-ni-seyo | 3 |
| 〜たところ = 〜たら〜た | ta-tokoro, tara-ta | 4 |
| 〜や否や = 〜が早いか | ya-ina-ya, ga-hayai-ka | 8 |
| 〜なり = 〜や否や | nari, ya-ina-ya | 3 |
| 〜や否や = 〜たとたん | ya-ina-ya, ta-totan-ta-totan-ni | 5 |
| 〜なり = 〜たとたん | nari, ta-totan-ta-totan-ni | 3 |
| 〜が早いか = 〜たとたん | ga-hayai-ka, ta-totan-ta-totan-ni | 3 |
| 〜次第 = 〜たらすぐ | shidai, no Grammar Pattern | 4 |
| 〜かと思ったら = 〜かと思うと | ka-to-omottara-ka-to-omou-to, ka-to-omottara-ka-to-omou-to | 5 |
| 〜てからでないと = 〜てからでなければ | te-kara-de-nai-to, no Grammar Pattern | 2 |
| 〜ずにはいられない = 〜ないではいられない | zu-ni-wa-irarenai, no Grammar Pattern | 9 |
| 〜極まりない = 〜極まる | kiwamaru-kiwamari-nai, kiwamaru-kiwamari-nai | 4 |
| 〜いかんで = 〜次第で | ikan-de-ikan-ni-yorazu, shidai-da-shidai-de | 2 |
| 〜を通じて = 〜を通して | o-tsuujite-o-tooshite, o-tsuujite-o-tooshite | 4 |
| 〜であるにもかかわらず = 〜なのに | ni-mo-kakawarazu, noni-although | 3 |
| 〜にもかかわらず = 〜のに（although） | ni-mo-kakawarazu, noni-although | 3 |
| 〜とはいえ = 〜といっても | to-wa-ie, to-itte-mo | 6 |
| 〜はもちろん = 〜はもとより | wa-mochiron-wa-motoyori, wa-mochiron-wa-motoyori | 4 |
| 〜はともかく = 〜はさておき | wa-tomokaku, wa-sateoki | 5 |
| 〜からすると = 〜からすれば | kara-suru-to-kara-sureba, kara-suru-to-kara-sureba | 3 |
| 〜ともなると = 〜ともなれば | tomo-naru-to-tomo-nareba, tomo-naru-to-tomo-nareba | 3 |
| 〜ともなく = 〜ともなしに | to-mo-naku-to-mo-nashi-ni, to-mo-naku-to-mo-nashi-ni | 2 |
| 〜ずに済む = 〜ないで済む | zu-ni-sumu-naide-sumu, zu-ni-sumu-naide-sumu | 1 |
| 〜ずにはおかない = 〜ないではおかない | zu-ni-wa-okanai-nai-de-wa-okanai, zu-ni-wa-okanai-nai-de-wa-okanai | 3 |
| 〜ずにはすまない = 〜ないではすまない | zu-ni-wa-sumanai-nai-de-wa-sumanai, zu-ni-wa-sumanai-nai-de-wa-sumanai | 3 |
| 〜ものか = 〜もんか | mono-ka, mono-ka | 12 |
| 〜ようがない = 〜ようもない | you-ga-nai, no Grammar Pattern | 6 |
| 〜をきっかけに = 〜を機に | o-kikkake-ni, o-ki-ni | 6 |
| ただ〜のみ = 〜だけ | tada-nomi, dake | 3 |
| 〜ごとき / 〜ごとく = 〜ような / 〜ように（like） | gotoki-gotoku, you-na-you-ni-like | 4 |
| 〜ばこそ = 〜からこそ | ba-koso, kara-koso | 4 |
| 〜てしかるべきだ = 〜べきだ | te-shikaru-beki-da, beki-da-beki-de-wa-nai | 3 |
| 〜ないものでもない = 〜ないことはない | nai-mono-de-mo-nai, nai-koto-wa-nai | 3 |
| 〜ないものでもない = 〜ないこともない | nai-mono-de-mo-nai, no Grammar Pattern | 3 |
| 〜とみえる = 〜ようだ | to-mieru-to-miete, you-da | 1 |

## Failed

| Pair | Fault | Reason |
|---|---|---|
| 〜なければならない = 〜なくちゃ | english | 人生、こうでなければならない！ - こうでなくちゃ！ is a delighted exclamation ("this is the life"), but the changed sentence states a stern rule that life must be like this. |
| 〜なければならない = 〜なきゃ | english | 人生、こうでなきゃ！ → 人生、こうでなければならない！ - not in the lines shown, but in the same everyday shape 〜でなきゃ！ expresses delight or approval, while 〜でなければならない states an obligation. |
| 〜なくてはいけない = 〜なくちゃ | english | 人生、こうでなくてはいけない！ - こうでなくちゃ！ is a delighted exclamation ("this is the life"), but the changed sentence states a rule that life must be like this. |
| 〜ないといけない = 〜なくちゃ | japanese, english | 人生、こうでないといけない！ - the set exclamation of delight こうでなくちゃ becomes a stiff statement of obligation that no native speaker would say here. |
| 〜てもいい = 〜ても大丈夫 | english | これ食べても大丈夫？ / 運動しても大丈夫ですか？ - these mainly ask whether it is safe or causes no problem, not whether it is permitted. |
| 〜なくてもいい = 〜なくても構わない | japanese, english | もう心配しなくても構わない - as reassurance this is unnatural, because it says 'I don't mind if you don't worry' instead of 'there is no need to worry'. |
| 〜ことはない = 〜なくてもいい | english | 過度に心配しなくてもいい works here, but the pair depends on the sentence: 明日は来なくてもいい (no obligation) becomes 明日は来ることはない, which reads as 'will not come' or as advice that it isn't worth coming. |
| 〜ことはない = 〜必要はない | english | 過度に心配する必要はない works here, but the pair depends on the sentence: 予約する必要はありません (not required) becomes 予約することはありません, which reads as 'never makes a reservation'. |
| 〜かな = 〜かしら | japanese | 俺、太ってるかしら？ - かしら is strongly feminine in modern speech and clashes with the masculine 俺, so a native speaker would not normally say it. |
| 〜ようだ = 〜みたいだ | english | 凍えるみたいだわ - 凍えるようだ is a simile for how cold it feels, but 凍えるみたいだ after a plain verb reads as a guess that someone will freeze. |
| 〜そうだ（hearsay） = 〜ということだ | english | 結婚されるということですね / 緑だということですね, with ですね this reads as the speaker's own conclusion or a check ("so that means..."), not as hearsay. |
| 〜はずがない = 〜わけがない | english | そんな映画見るはずがない, はずがない is an inference from evidence, so it does not express the speaker's own refusal ("no way I'd watch") and reads as being about someone else. |
| 〜に違いない = 〜に相違ない | japanese | 燃えてるに相違ないよ, the stiff literary に相違ない clashes with the casual 燃えてる and よ, so no native speaker would say it. |
| 〜ないで = 〜ずに | japanese | そこに居合わせずに本当によかった - 〜ないでよかった does not naturally become 〜ずによかった (it needs 〜ずに済んでよかった), and likewise 〜ないでください cannot become 〜ずにください. |
| 〜ても / 〜でも = 〜たって / 〜だって | japanese | 富があったって、彼は満足していない - 〜たって is unnatural for a plain statement of an actual fact, and likewise 薬を飲んでも治らなかった and 食べてもいいですか do not naturally take 〜たって. |
| 〜づらい = 〜にくい | japanese | the listed lines are fine, but the pair depends on the verb: このガラスは割れにくい → 割れづらい and 燃えにくい → 燃えづらい are unnatural, because 〜づらい expresses a person's difficulty in doing something, not a thing's low tendency. |
| 〜ごろ = 〜くらい / 〜ぐらい（approximately） | japanese | 「父は夜９時くらい仕事から帰ってきます」「５時くらいあなたに電話しましょう」「明日の朝９時くらい伺います」 - ごろ can mark a point in time without に, but くらい needs に here, so these sound ungrammatical. |
| 〜てしょうがない = 〜てたまらない | japanese | 「目がさえてたまらない」「馬鹿な考えばかり浮かんでたまらない」, because たまらない needs an unbearable feeling, sensation or desire and does not follow verbs of spontaneous occurrence like these. |
| 〜てしかたがない = 〜てたまらない | japanese | 「日曜日のような気がしてたまらない」, because 気がする takes 仕方がない or ならない, not たまらない. |
| 〜てならない = 〜てたまらない | japanese | 「悔やまれてたまらない」「裏があるような気がしてたまらない」, because spontaneous verbs like 悔やまれる and 気がする take ならない, not たまらない. |
| 〜につれて = 〜に伴って | japanese | 「大人になるに伴って綺麗になった」「年をとるに伴って忘れっぽくなるんだよ」, because に伴って normally follows a noun or のに and is unnatural directly after the verb in such everyday gradual changes; also, one-time events like 「移転に伴って」 cannot take につれて. |
| 〜に従って = 〜とともに | japanese | 高く登るとともに、気温が下がっていった – with a deliberate action like 登る, とともに reads as two simultaneous events, not gradual proportional change, so it sounds unnatural. |
| 〜に代わって = 〜代わりに | japanese | コーヒーの代わりに紅茶を飲んだ → コーヒーに代わって紅茶を飲んだ – the listed lines work, but に代わって is unnatural when someone simply chooses one thing instead of another, so the pair depends on the sentence. |
| 〜のみならず = 〜にとどまらず | japanese | 一時的なブームのみならず、社会の意識を大きく変えた – のみならず needs a parallel item to add to, but 'ブーム' is a stage the movement went beyond, so the sentence does not connect. |
| 〜ばかりか = 〜にとどまらず | japanese | 一時的なブームばかりか、社会の意識を大きく変えた – ばかりか after this noun has no parallel item to add to, so the sentence is broken; only にとどまらず can mean 'went beyond being a fad'. |
| 〜に限らず = 〜にとどまらず | japanese | 一時的なブームに限らず、社会の意識を大きく変えた – に限らず means 'not limited to this category' and cannot express going beyond the stage of a fad. |
| 〜にとどまらず = 〜だけでなく | japanese | 一時的なブームだけでなく、社会の意識を大きく変えた – the noun has no parallel item or predicate, so it would have to be ブームであっただけでなく or ブームにとどまらず. |
| 〜ことなく = 〜ことなしに | japanese | 彼女に気づくことなしに走り過ぎた – ことなしに is mainly used for a necessary condition ('unless/without doing X, not Y') and is unnatural for simply failing to notice something. |
| 〜ことなしに = 〜ないで | japanese | 「基礎を固めないで、応用力は身につかない」「痛みを伴わないで、…成し遂げることはできない」 - plain ないで does not naturally express the necessary condition 'unless/without X, Y is impossible'; it needs ないでは, なければ or ずに(は). |
| 〜にあたって = 〜に際して | japanese | the listed lines are fine, but the pair depends on the sentence: 「危機に際して」 cannot become 「危機にあたって」, because にあたって is for planned, deliberately undertaken occasions, not unexpected events. |
| 〜ゆえ(に) = 〜ために | english | 愛ゆえに → 愛のために, 子どもゆえに → 子どものために; the lines shown are fine, but after a plain noun のために is easily read as purpose or benefit ("for the sake of") instead of cause. |
| 〜て以来 = 〜てからというもの | japanese | 「今世紀が始まってからというもの、多くの進歩があった」 is awkward, because てからというもの needs a lasting changed state; likewise 「卒業して以来、初めて会った」 cannot become 「卒業してからというもの、初めて会った」. |
| 〜て以来 = 〜てから | japanese | the listed lines are fine, but the pair depends on the sentence, because てから also marks simple sequence: 「手を洗ってから食べる」 cannot become 「手を洗って以来食べる」. |
| 〜てからというもの = 〜てから | japanese | the listed lines are fine, but the pair depends on the sentence, because てから also marks simple sequence: 「宿題をしてから遊ぶ」 cannot become 「宿題をしてからというもの遊ぶ」. |
| 〜ないかぎり = 〜ないことには | japanese | 「私が言わないことには、動かないで」「連絡がないことには、五時に会う予定でいます」「話しかけられないことには、話さなかった」, because ないことには needs a result that cannot happen, not a request, plan or intention. |
| 〜ないかぎり = 〜なければ | japanese | 「私が言わなければ、動かないで」「私が来るように言わなければ、来たらダメだからね」, because plain なければ does not naturally express the standing exception 'unless' before a prohibition. |
| 〜ないことには = 〜なければ | japanese | the listed lines are fine, but the pair depends on the sentence, because ないことには needs a negative or impossible result: 「雨が降らなければ、出かけよう」 cannot become 「雨が降らないことには、出かけよう」. |
| 〜以上（は） = 〜からには | japanese | 「証拠がないからには、彼を犯人と決めつけることはできない」「安全だと判断できないからには」, because からには needs a commitment or resolve and is unnatural with a mere negative circumstance. |
| 〜以上（は） = 〜うえは | japanese | 「プロであるうえは」「証拠がないうえは」「安全だと判断できないうえは」, because うえは follows a decisive act or development and is unnatural with a plain state. |
| 〜からには = 〜うえは | japanese | 「やるうえは最善を尽くしなさい」「オリンピックに出るうえは、メダルを狙いたい」, because うえは is unnatural in these everyday sentences and with a plain dictionary form reads like うえでは 'in doing'. |
| 〜において / 〜における = 〜で / 〜での | japanese | 「現代で電気のない生活は」「学習で最善の手段です」「アメリカで労働は、」 - plain で is unnatural here where において sets an abstract or topical frame. |
| 〜次第で = 〜によって | japanese | 「国によって習慣が違う」→「国次第で習慣が違う」 - 次第で only fits a deciding factor, not simple variation from case to case, so the pair depends on the sentence. |
| 〜いかんによらず = 〜にかかわらず | japanese | 「経験の有無のいかんによらず」 - いかん is redundant after 有無, so natives say 有無にかかわらず or 有無によらず. |
| 〜を問わず = 〜にかかわらず | japanese | 「国内外にかかわらず」 - natives say 国内外を問わず; にかかわらず is unnatural with this noun. |
| 〜くせに = 〜のに（although） | english, japanese | 「私なしじゃ、生きられないのに」 - it loses the taunt of くせに and sounds like regret; in reverse, 「雨なのに出かけた」→「雨のくせに出かけた」 is wrong because くせに needs a blamed subject shared by both clauses. |
| 〜ものの = 〜けど / 〜けれども | japanese | 「高いけど、買ってください」→「高いものの、買ってください」 - ものの cannot lead into a request or serve as a simple contrast or softener as けど does, so the pair depends on the sentence. |
| 〜ものの = 〜が（but） | japanese | 兄は行くものの、弟は行かない (for 兄は行くが、弟は行かない) – the listed lines are fine, but ものの cannot replace が in a plain contrast of two subjects or in a softening preface. |
| 〜だに = 〜さえ | japanese | 微動さえしない / 微動さえせず – 微動だにしない is a set phrase, and in the other direction 水さえ飲めない cannot become 水だに飲めない in everyday Japanese. |
| 〜だに = 〜すら | japanese | 漢字だに読めない (for 漢字すら読めない) – だに survives only in set phrases such as 想像だに and 微動だに, so it cannot freely replace すら. |
| 〜まみれ = 〜だらけ | japanese | 間違いまみれ / 傷まみれ (for 間違いだらけ / 傷だらけ) – the listed lines are fine, but まみれ needs a substance that sticks to a surface, so it cannot replace だらけ for mistakes, wounds or holes. |
| 〜たりとも = 〜も（emphasis） | japanese | 三時間たりとも待った (for 三時間も待った) – the listed lines are fine, but たりとも works only with a minimal amount plus a negative, not with も that stresses a large amount. |
| 〜はおろか = 〜どころか | japanese | 走ることどころか is awkward (natural: 走るどころか), and 静かどころか、うるさい cannot become 静かはおろか because はおろか has no 'far from it, the opposite' use. |
| 〜から見ると = 〜から見れば | japanese | 空から見れば、その島はとても美しかった / 空から見れば家も車もごく小さく見えた – for literally looking and seeing something on a past occasion, と is needed and ば is unnatural. |
| 〜からすると = 〜からいうと | japanese | みんなの話からいうと、それは真実だろう / 空模様からいうと – からいうと states a judgment from a criterion or standpoint and is unnatural for inferring from evidence or hearsay. |
| 〜からすると = 〜から見ると | japanese | みんなの話から見ると、それは真実だろう – 〜から見ると does not go naturally with hearsay such as 話; a native says 話からすると. |
| 〜からいうと = 〜から見ると | japanese | 結論から見ると、… for 結論からいうと、… – the listed lines are fine, but in everyday sentences where いう keeps its sense of speaking (結論からいうと, 正直な気持ちからいうと) 見ると does not work. |
| 〜といえば = 〜というと | japanese | 音楽というと、君はどんな音楽がすきなの – といえば can shift the topic ('talking of'), but というと introduces a typical association and is unnatural before this question. |
| 〜に過ぎない = 〜だけ | japanese | 彼は学生だけだ for 彼は学生に過ぎない – the listed line is fine after a verb, but after a noun だけだ does not work as 'is merely a ...'. |
| 〜かねない = 〜おそれがある | japanese | この薬は眠くなりかねないので / 雪が強まりかねない – かねない is a speaker's critical worry about a bad outcome and is unnatural in neutral medicine warnings and weather forecasts. |
| 〜あげく = 〜末（に） | japanese | 努力のあげく、合格した (for 努力の末に、合格した): the listed lines are fine, but あげく needs a bad or regrettable result, so it fails where 末に leads to a good one. |
| 〜反面 / 〜半面 = 〜一方で | japanese | 彼は働く反面、大学にも通っている (for 働く一方で): the listed lines are fine, but 反面 needs two opposite sides of one thing, so it fails for parallel activities or two different subjects. |
| 〜にひきかえ = 〜に対して | japanese | 日本が左側通行なのにひきかえ、アメリカは右側通行だ (for なのに対して): にひきかえ needs a good/bad evaluation, so it is unnatural in a neutral contrast. |
| 〜に則って = 〜に従って | japanese | 矢印に則って進んでください (for 矢印に従って): the listed lines are fine, but に則って only takes rules, norms or traditions, not signs or a person's instructions. |
| 〜抜きで = 〜なしで | japanese | 許可抜きで入らないでください (for 許可なしで): 抜きで means leaving out something normally included, so it is unnatural for simply lacking permission, a dictionary, etc. |
| 〜までもない = 〜必要はない | english | お金を払うまでもない (for お金を払う必要はない): までもない says something is too minor or obvious to bother with, not simply that it is not required. |
| 〜には当たらない = 〜ことはない | japanese | 時間はあるから、急ぐには当たらない (for 急ぐことはない): the listed lines are fine, but には当たらない goes with reactions such as 驚く, 責める or 心配する, not ordinary actions. |
| 〜には当たらない = 〜必要はない | japanese | 予約するには当たらない (for 予約する必要はない): the listed lines are fine, but には当たらない goes with reactions or judgements, not with practical actions that are not required. |
| 〜こととて = 〜ので | japanese | 「子どものしたので」 is ungrammatical, because の + した cannot be followed by ので (it needs 子どものしたことなので); 「急なので」 is also unnatural for a past event (急だったので / 急なことだったので). |
| 〜ないとも限らない = 〜かもしれない | japanese | 「誰が聞いているかもしれない」 and 「いつ起きるかもしれない」 are ungrammatical, because かもしれない cannot take a question word like 誰が or いつ (it needs 誰かが聞いているかもしれない, いつ起きるかわからない). |

## Without a result

No question and no example has a sentence for them, or the check did not run yet.

- 〜なければいけない = 〜なくてはならない
- 〜なくても構わない = 〜必要はない
- 〜ようだ = まるで〜ようだ
- 〜のような / 〜のように = まるで〜ように
- 〜ていただけませんか = 〜てもらえませんか
- 〜に伴って = 〜とともに
- 〜ことこの上ない = 〜極まりない
