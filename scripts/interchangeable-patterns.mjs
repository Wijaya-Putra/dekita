// The list of Interchangeable Patterns (issue #218): the candidates, before the AI check. interchangeable.mjs reads it.
//
// THE RULES OF THE LIST, written before the check:
// 1. Two patterns are in one group only when each can stand in the other's sentence with the same meaning. A difference in tone alone is fine while the
//    sentence stays natural.
// 2. Where that depends on the sentence, the pair is left out, or the group has a limit that a script can check: the pattern of the sentence (only),
//    its style, its text (when, not), or what follows (next).
// 3. An expression that is not a Grammar Pattern: look for it in content/grammar first. 〜てもかまわない is one (〜ても構わない). If it is none, it can be in a
//    group as another way to say a Grammar Pattern, with null for its slug. A reply with it is Correct, and the note names it. It is never a Target
//    Pattern or a choice of a hint, and it has no page. Two such expressions make no pair.
// 4. A pair that fails the AI check is dropped by the script. Do not change its limits to make it pass.
//
// LEFT OUT, because it depends on the sentence in a way that no script can check:
//   〜たら 〜ば 〜と 〜なら · 〜から 〜ので 〜て（reason） · 〜てから 〜た後で · 〜たばかり 〜たところだ · 〜そうだ 〜らしい 〜ようだ · 〜だけ 〜しか〜ない (the verb changes too) ·
//   〜ために 〜ように 〜のに（purpose） · 〜つもり 〜予定 〜(よ)うと思う · 〜ほど 〜くらい（extent） · 〜始める 〜出す · 〜まま 〜っぱなし · 〜にくい 〜がたい · 〜に基づいて 〜をもとに ·
//   〜とは限らない 〜わけではない · 〜しかない 〜ざるを得ない · 〜としても 〜にしても · 〜つつある 〜ている · 〜ませんか 〜ましょう · 〜てください 〜てくれませんか (a request and an
//   order) · 〜なさい 〜ろ (tone) · 〜だ 〜です and other pairs that differ in style only: a question asks for one style.
//
// A group: { ways: [[slug or null, name, texts]], ...limits }. The texts of all ways have the same order: the first text of one way stands for the first of
// the others. '-' is a text that a way does not have. The longest text that is in the sentence counts. {form} at the start of a text is the Word before it in that
// Form (FORMS in interchangeable.mjs); the Word keeps its negative and its passive, potential and so on, unless the form says something else.
// one: a pair must have one of these names. Limits: only: the Target Patterns that can be replaced; style; when and not: tests of the sentence without readings; after and next: tests of
// the text in front of the pattern and behind it.

/** The end of a sentence, with or without a particle that every plain form takes. */
const END = /^(?:[よねな]*[。！？!?…]|$)/
const VERB = '[うくぐすつぬぶむる]'

export const GROUPS = [
  // ---- N5 to N3 ----
  {
    ways: [
      ['nakereba-naranai-nakute-wa-ikenai', '〜なければならない', 'なければならない なければなりません なければならなかった なければなりませんでした'],
      ['nakereba-naranai-nakute-wa-ikenai', '〜なければいけない', 'なければいけない なければいけません なければいけなかった なければいけませんでした'],
      ['nakereba-naranai-nakute-wa-ikenai', '〜なくてはいけない', 'なくては(わ)いけない なくては(わ)いけません なくては(わ)いけなかった なくては(わ)いけませんでした'],
      ['nakereba-naranai-nakute-wa-ikenai', '〜なくてはならない', 'なくては(わ)ならない なくては(わ)なりません なくては(わ)ならなかった なくては(わ)なりませんでした'],
      ['nai-to-ikenai-nakucha', '〜ないといけない', 'ないといけない ないといけません ないといけなかった ないといけませんでした'],
    ],
  },
  {
    style: 'casual',
    next: END,
    one: ['〜なくちゃ', '〜なきゃ'],
    ways: [
      ['nakereba-naranai-nakute-wa-ikenai', '〜なければならない', 'なければならない'],
      ['nakereba-naranai-nakute-wa-ikenai', '〜なくてはいけない', 'なくては(わ)いけない'],
      ['nai-to-ikenai-nakucha', '〜ないといけない', 'ないといけない'],
      ['nai-to-ikenai-nakucha', '〜なくちゃ', 'なくちゃ'],
      [null, '〜なきゃ', 'なきゃ'],
    ],
  },
  {
    ways: [
      ['te-mo-ii', '〜てもいい', 'もいいです もいい'],
      ['te-mo-kamawanai', '〜ても構わない', 'も構(かま)いません も構(かま)わない'],
    ],
  },
  { next: /^(?:[。！？!?]|$)/, ways: [['te-mo-ii', '〜てもいい', 'もいいですか もいいです もいいですよ もいいよ もいい'], [null, '〜ても大丈夫', 'も大丈夫(だいじょうぶ)ですか も大丈夫(だいじょうぶ)です も大丈夫(だいじょうぶ)ですよ も大丈夫(だいじょうぶ)だよ も大丈夫(だいじょうぶ)']] },
  { only: ['te-mo-sashitsukae-nai'], ways: [['te-mo-sashitsukae-nai', '〜てもさしつかえない', 'もさしつかえありません もさしつかえない'], ['te-mo-ii', '〜てもいい', 'もいいです もいい'], ['te-mo-kamawanai', '〜ても構わない', 'も構(かま)いません も構(かま)わない']] },
  {
    ways: [
      ['nakute-mo-ii', '〜なくてもいい', '{te negative}もいいです {te negative}もいい'],
      ['te-mo-kamawanai', '〜なくても構わない', '{te negative}も構(かま)いません {te negative}も構(かま)わない'],
      [null, '〜必要はない', '{verb}必要(ひつよう)は(わ)ありません {verb}必要(ひつよう)は(わ)ない'],
    ],
  },
  { only: ['koto-wa-nai'], ways: [['koto-wa-nai', '〜ことはない', '{verb}ことは(わ)ありません {verb}ことは(わ)ない'], ['nakute-mo-ii', '〜なくてもいい', '{te negative}もいいです {te negative}もいい'], [null, '〜必要はない', '{verb}必要(ひつよう)は(わ)ありません {verb}必要(ひつよう)は(わ)ない']] },
  { ways: [['te-wa-ikenai', '〜てはいけない', 'は(わ)いけない は(わ)いけません'], [null, '〜てはならない', 'は(わ)ならない は(わ)なりません']] },
  { next: /^(?:[よね]*[。！？!?]|$)/, ways: [['te-wa-ikenai', '〜てはいけない', 'は(わ)いけない は(わ)いけません'], [null, '〜てはだめ', 'は(わ)だめだ は(わ)だめです']] },
  { style: 'casual', ways: [['te-wa-ikenai', '〜てはいけない', 'ては(わ)いけない では(わ)いけない'], [null, '〜ちゃいけない', 'ちゃいけない じゃいけない']] },
  {
    ways: [
      ['eru-rareru-potential', '〜える / 〜られる', '{can} {can polite} {can negative} {can polite negative} {can past} {can polite past} {can past negative} {can polite past negative}'],
      ['koto-ga-dekiru', '〜ことができる', '{word}ことができる {word}ことができます {word}ことができない {word}ことができません {word}ことができた {word}ことができました {word}ことができなかった {word}ことができませんでした'],
    ],
  },
  { style: 'casual', next: /^(?:[ねな]?[。！？!?]|$)/, ways: [['kamo-shirenai', '〜かもしれない', 'かもしれない'], [null, '〜かも', 'かも']] },
  { next: /^(?:[。！？!?…、と]|$)/, ways: [['kana-kashira', '〜かな', 'かな'], ['kana-kashira', '〜かしら', 'かしら']] },
  // The noun loses its の: 雨のようだ, 雨みたいだ. Back again a script cannot know if the word before is a noun.
  { only: ['you-da', 'marude-you-da'], ways: [['you-da', '〜ようだ', 'のようだ のようです のようだった のようでした'], ['marude-you-da', 'まるで〜ようだ', 'のようだ のようです のようだった のようでした'], ['mitai', '〜みたいだ', 'みたいだ みたいです みたいだった みたいでした']] },
  { after: new RegExp(`(?:${VERB}|[たいんだ])$`), ways: [['you-da', '〜ようだ', 'ようだ ようです ようだった ようでした ようなんです'], ['mitai', '〜みたいだ', 'みたいだ みたいです みたいだった みたいでした みたいなんです']] },
  { style: 'casual', next: /^(?:[よね]?[。！？!?…]|$)/, after: new RegExp(`(?:${VERB}|[たいんだ])$`), ways: [['you-da', '〜ようだ', 'ようだ'], ['mitai', '〜みたい', 'みたい']] },
  { only: ['you-na-you-ni-like', 'marude-you-da'], not: /(?:[どこそあか]|次|以下)のよう/, ways: [['you-na-you-ni-like', '〜のような / 〜のように', 'のような のように'], ['marude-you-da', 'まるで〜ように', 'のような のように'], ['mitai', '〜みたいな / 〜みたいに', 'みたいな みたいに']] },
  { ways: [['sou-da-hearsay', '〜そうだ（hearsay）', 'そうだ そうです'], [null, '〜とのことだ', 'とのことだ とのことです']] },
  // 〜ということだ also explains a meaning, so its own sentences stay out.
  { only: ['sou-da-hearsay'], ways: [['sou-da-hearsay', '〜そうだ（hearsay）', 'そうだ そうです'], ['to-iu-koto-da', '〜ということだ', 'ということだ ということです']] },
  { only: ['ga-but'], when: /[いうるただす]が、/, next: /^、/, ways: [['ga-but', '〜が（but）', 'が が'], ['kedo-keredomo', '〜けど', 'けど けれど']] },
  { only: ['kedo-keredomo'], style: 'polite', next: /^、/, ways: [['ga-but', '〜が（but）', 'ですが ますが ませんが ましたが でしたが'], ['kedo-keredomo', '〜けど', 'ですけど ますけど ませんけど ましたけど でしたけど']] },
  { next: /^(?:[^ね。]|$)/, when: /と(?:したら|すれば)/, not: /[うよ]と(?:したら|すれば)/, ways: [['to-sureba-to-shitara', '〜としたら', 'としたら'], ['to-sureba-to-shitara', '〜とすれば', 'とすれば']] },
  { ways: [['ni-yoru-to-ni-yoreba', '〜によると', 'によると'], ['ni-yoru-to-ni-yoreba', '〜によれば', 'によれば']] },
  { ways: [['dake-de-naku', '〜だけでなく', 'だけでなく'], ['bakari-de-naku', '〜ばかりでなく', 'ばかりでなく'], [null, '〜だけではなく', 'だけでは(わ)なく']] },
  { style: 'casual', ways: [['dake-de-naku', '〜だけでなく', 'だけでなく'], [null, '〜だけじゃなく', 'だけじゃなく']] },
  { ways: [['hazu-ga-nai', '〜はずがない', 'はずがない はずがありません'], ['wake-ga-nai', '〜わけがない', 'わけがない わけがありません']] },
  { ways: [['ni-chigai-nai', '〜に違いない', 'に違(ちが)いない に違(ちが)いありません'], ['ni-soui-nai', '〜に相違ない', 'に相違(そうい)ない に相違(そうい)ありません']] },
  { only: ['ni-kimatte-iru'], ways: [['ni-kimatte-iru', '〜に決まっている', 'に決(き)まっている に決(き)まっています'], ['ni-chigai-nai', '〜に違いない', 'に違(ちが)いない に違(ちが)いありません']] },
  { ways: [['te-kuremasen-ka-te-itadakemasen-ka', '〜てくれませんか', 'くれませんか'], ['te-kuremasen-ka-te-itadakemasen-ka', '〜ていただけませんか', 'いただけませんか'], [null, '〜てもらえませんか', 'もらえませんか']] },
  { next: /^(?!欲|ほし|くだ|下さ)/, ways: [['naide', '〜ないで', 'しないで ないで'], ['zu-ni', '〜ずに', 'せずに ずに']] },
  { ways: [['ba-ii', '〜ばいい', '{ba}いい'], [null, '〜たらいい', '{tara}いい']] },
  { ways: [['ba-yokatta', '〜ばよかった', '{ba}よかった'], [null, '〜たらよかった', '{tara}よかった']] },
  { next: /^(?:[。？！?!だ]|$)/, ways: [['tara-dou', '〜たらどう', '{tara}どうですか {tara}どう'], [null, '〜てはどう', '{te}は(わ)どうですか {te}は(わ)どう']] },
  { style: 'casual', ways: [['te-mo-de-mo', '〜ても / 〜でも', 'ても でも'], ['tatte-datte', '〜たって / 〜だって', 'たって だって']] },
  { only: ['zurai'], ways: [['zurai', '〜づらい', 'づらい づらかった'], ['yasui-nikui', '〜にくい', 'にくい にくかった']] },
  { ways: [['te-shimau-chau', '〜てしまう', 'てしまう でしまう てしまった でしまった てしまいます でしまいます てしまいました でしまいました'], ['te-shimau-chau', '〜ちゃう', 'ちゃう じゃう ちゃった じゃった ちゃいます じゃいます ちゃいました じゃいました']] },
  { style: 'casual', next: /^(?!れ)/, ways: [['te-oku', '〜ておく', 'ておく でおく ておいた でおいた'], [null, '〜とく', 'とく どく といた どいた']] },
  { after: new RegExp(`(?:${VERB}|[たいな])$`), next: /^(?!ぐ)/, ways: [['n-desu-no-desu', '〜んです', 'んです んだ'], ['n-desu-no-desu', '〜のです', 'のです のだ']] },
  { ways: [['de-wa-arimasen-ja-nai', '〜ではありません / 〜ではない', 'では(わ)ありません では(わ)ない'], ['de-wa-arimasen-ja-nai', '〜じゃありません / 〜じゃない', 'じゃありません じゃない']] },
  { one: ['〜じゃないです'], ways: [['de-wa-arimasen-ja-nai', '〜ではありません', 'では(わ)ありません'], ['de-wa-arimasen-ja-nai', '〜じゃありません', 'じゃありません'], [null, '〜じゃないです', 'じゃないです']] },
  { next: /^(?!か)/, ways: [['masen', '〜ません', '{plain polite negative}'], [null, '〜ないです', '{plain negative}です']] },
  { not: /すみません/, ways: [['masen-deshita', '〜ませんでした', '{plain polite past negative}'], [null, '〜なかったです', '{plain past negative}です']] },
  { only: ['to-iu-named'], style: 'casual', not: /[何なん]という/, ways: [['to-iu-named', '〜という（named）', 'という'], ['tte', '〜って', 'って']] },
  { next: /^(?!の|ようこそ)/, ways: [['e', '〜へ', 'へ(え)'], ['ni-destination', '〜に（destination）', 'に']] },
  { only: ['ya'], style: 'casual', ways: [['ya', '〜や', 'や'], [null, '〜とか', 'とか']] },
  { not: /時(?:くらい|ぐらい|ほど)/, ways: [['kurai-gurai', '〜くらい / 〜ぐらい（approximately）', 'くらい ぐらい'], [null, '〜ほど（approximately）', 'ほど ほど']] },
  { when: /時(?:半|[\d０-９一二三四五十]+分)?(?:ごろ|頃|くらい|ぐらい)/, ways: [['goro', '〜ごろ', 'ごろ ごろ 頃(ごろ) 頃(ごろ)'], ['kurai-gurai', '〜くらい / 〜ぐらい（approximately）', 'くらい ぐらい くらい ぐらい']] },
  { when: /(?:ほど|くらい|ぐらい).*(?:もの|物|こと|事|人)は(?:ない|いない)/, ways: [['hodo-wa-nai', '〜ほど〜はない', 'ほど'], [null, '〜くらい〜はない', 'くらい']] },
  { ways: [['ippou-da', '〜一方だ', '一方(いっぽう)だ 一方(いっぽう)です 一方(いっぽう)だった 一方(いっぽう)でした'], ['bakari-da', '〜ばかりだ', 'ばかりだ ばかりです ばかりだった ばかりでした']] },
  { ways: [['shika-nai-no-choice', '〜しかない', 'しかない しかありません'], ['hoka-nai', '〜ほかない', 'ほかない ほかありません'], ['hoka-nai', '〜よりほかない', 'よりほかない よりほかありません']] },
  {
    ways: [
      ['te-shou-ga-nai-te-shikata-ga-nai', '〜てしょうがない', 'しょうがない しょうがありません'],
      ['te-shou-ga-nai-te-shikata-ga-nai', '〜てしかたがない', '仕方(しかた)がない 仕方(しかた)がありません'],
      ['te-tamaranai', '〜てたまらない', 'たまらない たまりません'],
    ],
  },
  { only: ['te-naranai'], ways: [['te-naranai', '〜てならない', 'ならない なりません'], ['te-tamaranai', '〜てたまらない', 'たまらない たまりません'], ['te-shou-ga-nai-te-shikata-ga-nai', '〜てしかたがない', '仕方(しかた)がない 仕方(しかた)がありません']] },
  { ways: [['sou-ni-nai-sou-mo-nai', '〜そうにない', 'そうにない そうにありません'], ['sou-ni-nai-sou-mo-nai', '〜そうもない', 'そうもない そうもありません']] },
  { ways: [['ni-tsuite', '〜について', 'についての について'], ['ni-kanshite-ni-kansuru', '〜に関して / 〜に関する', 'に関(かん)する に関(かん)して']] },
  // With a noun such as 指示, 〜に従って means "following".
  {
    after: new RegExp(`${VERB}$`),
    ways: [['ni-tsurete', '〜につれて', 'につれて'], ['ni-shitagatte', '〜に従って', 'に従(したが)って'], ['ni-tomonatte', '〜に伴って', 'に伴(ともな)って']],
  },
  // 〜とともに also means "at the same time as", so its own sentences stay out.
  { only: ['ni-tsurete', 'ni-shitagatte', 'ni-tomonatte'], one: ['〜とともに'], after: new RegExp(`${VERB}$`), ways: [['ni-tsurete', '〜につれて', 'につれて'], ['ni-shitagatte', '〜に従って', 'に従(したが)って'], ['ni-tomonatte', '〜に伴って', 'に伴(ともな)って'], ['to-tomo-ni', '〜とともに', 'とともに']] },
  { ways: [['ni-kurabete', '〜に比べて', 'に比(くら)べて'], [null, '〜と比べて', 'と比(くら)べて']] },
  { only: ['ni-kawatte'], ways: [['ni-kawatte', '〜に代わって', 'に代(か)わって'], ['kawari-ni', '〜代わりに', 'の代(か)わりに']] },
  { ways: [['koto-ga-aru', '〜ことがある', 'ことがある ことがあります'], [null, '〜時がある', '時(とき)がある 時(とき)があります']] },
  { ways: [['zenzen-nai', '全然〜ない', '全然(ぜんぜん)'], [null, 'まったく〜ない', 'まったく']] },
  { ways: [['sae', '〜さえ', 'でさえ さえ'], ['sura', '〜すら', 'ですら すら']] },
  { ways: [['ta-totan-ta-totan-ni', '〜たとたん', 'とたん'], ['ta-totan-ta-totan-ni', '〜たとたんに', 'とたんに']] },
  { ways: [['nai-koto-wa-nai', '〜ないことはない', 'ないことは(わ)ない ないことは(わ)ありません'], [null, '〜ないこともない', 'ないこともない ないこともありません']] },
  // ---- N2 and N1 ----
  { only: ['nomi-narazu', 'bakari-ka'], ways: [['nomi-narazu', '〜のみならず', 'のみならず'], ['bakari-ka', '〜ばかりか', 'ばかりか'], ['dake-de-naku', '〜だけでなく', 'だけでなく']] },
  // After a noun.
  { only: ['nomi-narazu', 'bakari-ka', 'ni-kagirazu', 'ni-todomarazu'], one: ['〜に限らず', '〜にとどまらず'], after: /[^たるいう]$/, ways: [['nomi-narazu', '〜のみならず', 'のみならず'], ['bakari-ka', '〜ばかりか', 'ばかりか'], ['ni-kagirazu', '〜に限らず', 'に限(かぎ)らず'], ['ni-todomarazu', '〜にとどまらず', 'にとどまらず'], ['dake-de-naku', '〜だけでなく', 'だけでなく']] },
  { only: ['kko-nai'], ways: [['kko-nai', '〜っこない', '{masu}っこない'], ['wake-ga-nai', '〜わけがない', '{verb}わけがない'], ['hazu-ga-nai', '〜はずがない', '{verb}はずがない']] },
  { only: ['koto-naku', 'koto-nashi-ni'], ways: [['koto-naku', '〜ことなく', '{verb}ことなく'], ['koto-nashi-ni', '〜ことなしに', '{verb}ことなしに'], ['zu-ni', '〜ずに', '{zu}に'], ['naide', '〜ないで', '{plain negative}で']] },
  { ways: [['nakushite-wa', '〜なくしては', 'なくしては(わ)'], ['nashi-ni-wa', '〜なしには', 'なしには(わ)']] },
  { only: ['zu-tomo'], ways: [['zu-tomo', '〜ずとも', 'せずとも ずとも'], ['te-mo-de-mo', '〜なくても', 'しなくても なくても']] },
  { only: ['tsutsu-tsutsu-mo'], ways: [['tsutsu-tsutsu-mo', '〜つつ / 〜つつも', 'つつも つつ'], ['nagara-mo', '〜ながら / 〜ながらも', 'ながらも ながら']] },
  { only: ['sai-ni'], not: /この際/, ways: [['sai-ni', '〜際（に）', 'の際(さい) 際(さい)'], ['toki', '〜とき', 'のとき とき']] },
  { when: /\p{Script=Han}に(?:際|あた|当た)/u, ways: [['ni-atatte', '〜にあたって', 'にあたって'], ['ni-saishite', '〜に際して', 'に際(さい)して']] },
  { only: ['ni-saishite'], when: /\p{Script=Han}に際/u, next: /^(?!の)/, ways: [['ni-saishite', '〜に際して', 'に際(さい)して'], ['sai-ni', '〜際（に）', 'の際(さい)に']] },
  { only: ['beku'], not: /(?:\p{Script=Han}{2}|を)すべく/u, ways: [['beku', '〜べく', 'べく'], ['tame-ni', '〜ために', 'ために']] },
  { only: ['beku'], when: /(?:\p{Script=Han}{2}|を)すべく/u, ways: [['beku', '〜すべく', 'すべく'], ['tame-ni', '〜するために', 'するために']] },
  { only: ['n-ga-tame-ni'], not: /せんがため/, ways: [['n-ga-tame-ni', '〜んがため(に)', '{nai}んがために {nai}んがため'], ['tame-ni', '〜ために', '{verb}ために {verb}ため']] },
  { only: ['yue-ni'], ways: [['yue-ni', '〜ゆえ(に)', 'のゆえに がゆえに ゆえに'], ['tame-ni', '〜ために', 'のために ために のために']] },
  { only: ['ta-tokoro-de'], ways: [['ta-tokoro-de', '〜たところで', '{ta}ところで'], ['te-mo-de-mo', '〜ても / 〜でも', '{te}も']] },
  { ways: [['you-ga-you-to', '〜(よ)うが', '{you}が'], ['you-ga-you-to', '〜(よ)うと', '{you}と']] },
  { only: ['you-ga-you-to'], when: /何|なに|誰|だれ|ど[こうれのんち]|いつ|いくら|いかに|たとえ/, ways: [['you-ga-you-to', '〜(よ)うが / 〜(よ)うと', '{you}が {you}と'], ['te-mo-de-mo', '〜ても / 〜でも', '{te}も {te}も']] },
  { only: ['to-shita-tokoro-de-ni-shita-tokoro-de'], ways: [['to-shita-tokoro-de-ni-shita-tokoro-de', '〜としたところで / 〜にしたところで', 'としたところで'], ['to-shite-mo', '〜としても', 'としても']] },
  { ways: [['ni-shiro-ni-seyo', '〜にしろ', 'にしろ'], ['ni-shiro-ni-seyo', '〜にせよ', 'にせよ']] },
  { only: ['ta-tokoro'], ways: [['ta-tokoro', '〜たところ', '{ta}ところ'], ['tara-ta', '〜たら〜た', '{tara}']] },
  { ways: [['ya-ina-ya', '〜や否や', 'や否(いな)や'], ['ga-hayai-ka', '〜が早いか', 'が早(はや)いか']] },
  { only: ['nari'], ways: [['nari', '〜なり', 'なり'], ['ya-ina-ya', '〜や否や', 'や否(いな)や']] },
  { only: ['ya-ina-ya', 'nari', 'ga-hayai-ka'], one: ['〜たとたん'], ways: [['ya-ina-ya', '〜や否や', '{verb}や否(いな)や'], ['nari', '〜なり', '{verb}なり'], ['ga-hayai-ka', '〜が早いか', '{verb}が早(はや)いか'], ['ta-totan-ta-totan-ni', '〜たとたん', '{ta}とたん']] },
  { only: ['shidai'], ways: [['shidai', '〜次第', '{masu}次第(しだい)'], [null, '〜たらすぐ', '{tara}すぐ']] },
  { ways: [['ka-to-omottara-ka-to-omou-to', '〜かと思ったら', 'かと思(おも)ったら'], ['ka-to-omottara-ka-to-omou-to', '〜かと思うと', 'かと思(おも)うと']] },
  { ways: [['te-irai', '〜て以来', '以来(いらい)'], ['te-kara-to-iu-mono', '〜てからというもの', 'からというもの']] },
  { only: ['te-irai', 'te-kara-to-iu-mono'], one: ['〜てから'], ways: [['te-irai', '〜て以来', '以来(いらい)'], ['te-kara-to-iu-mono', '〜てからというもの', 'からというもの'], ['te-kara', '〜てから', 'から']] },
  { only: ['nai-kagiri', 'nai-koto-ni-wa'], ways: [['nai-kagiri', '〜ないかぎり', 'ない限(かぎ)り'], ['nai-koto-ni-wa', '〜ないことには', 'ないことには(わ)'], ['ba', '〜なければ', 'なければ']] },
  { ways: [['te-kara-de-nai-to', '〜てからでないと', 'からでないと'], [null, '〜てからでなければ', 'からでなければ']] },
  { ways: [['ijou-wa', '〜以上（は）', '以上(いじょう)は(わ) 以上(いじょう)'], ['kara-ni-wa', '〜からには', 'からには(わ) からには(わ)'], ['ue-wa', '〜うえは', 'うえは(わ) うえは(わ)']] },
  { ways: [['zu-ni-wa-irarenai', '〜ずにはいられない', 'せずには(わ)いられない せずには(わ)いられません ずには(わ)いられない ずには(わ)いられません'], [null, '〜ないではいられない', 'しないでは(わ)いられない しないでは(わ)いられません ないでは(わ)いられない ないでは(わ)いられません']] },
  { ways: [['kiwamaru-kiwamari-nai', '〜極まりない', '極(きわ)まりない'], ['kiwamaru-kiwamari-nai', '〜極まる', '極(きわ)まる']] },
  { only: ['koto-kono-ue-nai'], when: /なことこの上/, ways: [['koto-kono-ue-nai', '〜ことこの上ない', 'なことこの上(うえ)ない'], ['kiwamaru-kiwamari-nai', '〜極まりない', '極(きわ)まりない']] },
  { only: ['ni-oite-ni-okeru'], ways: [['ni-oite-ni-okeru', '〜において / 〜における', 'において における'], ['de-place', '〜で / 〜での', 'で での']] },
  { only: ['shidai-da-shidai-de'], next: /^(?![すあし])/, ways: [['shidai-da-shidai-de', '〜次第で', '次第(しだい)で'], ['ni-yotte-ni-yoru', '〜によって', 'によって']] },
  { only: ['ikan-de-ikan-ni-yorazu'], ways: [['ikan-de-ikan-ni-yorazu', '〜いかんで', 'いかんで'], ['shidai-da-shidai-de', '〜次第で', '次第(しだい)で']] },
  { only: ['ikan-de-ikan-ni-yorazu', 'ni-kakawarazu'], after: /\p{Script=Han}$/u, ways: [['ikan-de-ikan-ni-yorazu', '〜いかんによらず', 'のいかんによらず のいかんにかかわらず'], ['ni-kakawarazu', '〜にかかわらず', 'にかかわらず にかかわらず']] },
  { after: /\p{Script=Han}$/u, ways: [['o-towazu', '〜を問わず', 'を問(と)わず'], ['ni-kakawarazu', '〜にかかわらず', 'にかかわらず']] },
  { ways: [['o-tsuujite-o-tooshite', '〜を通じて', 'を通(つう)じて'], ['o-tsuujite-o-tooshite', '〜を通して', 'を通(とお)して']] },
  // After a noun alone it depends on the noun: 雨なのに, but not 反対なのに.
  { only: ['ni-mo-kakawarazu'], ways: [['ni-mo-kakawarazu', '〜であるにもかかわらず', 'であるにもかかわらず'], ['noni-although', '〜なのに', 'なのに']] },
  { only: ['ni-mo-kakawarazu'], when: /(?<!であ)[たるいう]にもかかわらず/, ways: [['ni-mo-kakawarazu', '〜にもかかわらず', 'にもかかわらず'], ['noni-although', '〜のに（although）', 'のに']] },
  { only: ['kuse-ni'], ways: [['kuse-ni', '〜くせに', 'のくせに くせに'], ['noni-although', '〜のに（although）', 'なのに のに']] },
  { only: ['mono-no'], ways: [['mono-no', '〜ものの', 'ものの'], ['kedo-keredomo', '〜けど / 〜けれども', 'けれど'], ['ga-but', '〜が（but）', 'が']] },
  { ways: [['to-wa-ie', '〜とはいえ', 'とは(わ)いえ'], ['to-itte-mo', '〜といっても', 'といっても']] },
  { only: ['dani'], ways: [['dani', '〜だに', 'だに'], ['sae', '〜さえ', 'さえ'], ['sura', '〜すら', 'すら']] },
  { only: ['mamire'], ways: [['mamire', '〜まみれ', 'まみれ'], ['darake', '〜だらけ', 'だらけ']] },
  { only: ['tari-tomo'], when: /[\p{Script=Han}ーつ]たりとも/u, ways: [['tari-tomo', '〜たりとも', 'たりとも'], ['mo-emphasis', '〜も（emphasis）', 'も']] },
  { next: /^(?!のこと)/, ways: [['wa-mochiron-wa-motoyori', '〜はもちろん', 'は(わ)もちろん'], ['wa-mochiron-wa-motoyori', '〜はもとより', 'は(わ)もとより']] },
  { only: ['wa-oroka'], ways: [['wa-oroka', '〜はおろか', 'は(わ)おろか'], ['dokoro-ka', '〜どころか', 'どころか']] },
  { next: /^(?!として)/, ways: [['wa-tomokaku', '〜はともかく', 'は(わ)ともかく'], ['wa-sateoki', '〜はさておき', 'は(わ)さておき']] },
  { ways: [['kara-miru-to-kara-mireba', '〜から見ると', 'から見(み)ると'], ['kara-miru-to-kara-mireba', '〜から見れば', 'から見(み)れば']] },
  { ways: [['kara-suru-to-kara-sureba', '〜からすると', 'からすると'], ['kara-suru-to-kara-sureba', '〜からすれば', 'からすれば']] },
  { only: ['kara-suru-to-kara-sureba', 'kara-iu-to-kara-itte'], ways: [['kara-suru-to-kara-sureba', '〜からすると', 'からすると'], ['kara-iu-to-kara-itte', '〜からいうと', 'からいうと'], ['kara-miru-to-kara-mireba', '〜から見ると', 'から見(み)ると']] },
  { ways: [['to-ieba-to-iu-to', '〜といえば', 'といえば'], ['to-ieba-to-iu-to', '〜というと', 'というと']] },
  { ways: [['tomo-naru-to-tomo-nareba', '〜ともなると', 'ともなると'], ['tomo-naru-to-tomo-nareba', '〜ともなれば', 'ともなれば']] },
  { when: new RegExp(`${VERB}ともな`), ways: [['to-mo-naku-to-mo-nashi-ni', '〜ともなく', 'ともなく'], ['to-mo-naku-to-mo-nashi-ni', '〜ともなしに', 'ともなしに']] },
  { ways: [['zu-ni-sumu-naide-sumu', '〜ずに済む', 'せずに済(す) ずに済(す)'], ['zu-ni-sumu-naide-sumu', '〜ないで済む', 'しないで済(す) ないで済(す)']] },
  { ways: [['zu-ni-wa-okanai-nai-de-wa-okanai', '〜ずにはおかない', 'せずには(わ)おかない ずには(わ)おかない'], ['zu-ni-wa-okanai-nai-de-wa-okanai', '〜ないではおかない', 'しないでは(わ)おかない ないでは(わ)おかない']] },
  { ways: [['zu-ni-wa-sumanai-nai-de-wa-sumanai', '〜ずにはすまない', 'せずには(わ)すまない ずには(わ)すまない'], ['zu-ni-wa-sumanai-nai-de-wa-sumanai', '〜ないではすまない', 'しないでは(わ)すまない ないでは(わ)すまない']] },
  { ways: [['mono-ka', '〜ものか', 'ものか'], ['mono-ka', '〜もんか', 'もんか']] },
  { ways: [['you-ga-nai', '〜ようがない', 'ようがない ようがありません'], [null, '〜ようもない', 'ようもない ようもありません']] },
  // After a noun, 〜だけだ means "nobody else".
  { only: ['ni-suginai'], after: /[たるい]$/, ways: [['ni-suginai', '〜に過ぎない', 'に過(す)ぎない に過(す)ぎません'], ['dake', '〜だけ', 'だけだ だけです']] },
  { ways: [['kanenai', '〜かねない', '{masu}かねない {masu}かねません'], ['osore-ga-aru', '〜おそれがある', '{verb}おそれがある {verb}おそれがあります']] },
  { only: ['ageku'], ways: [['ageku', '〜あげく', 'あげくに あげく'], ['sue-ni', '〜末（に）', '末(すえ)に 末(すえ)に']] },
  { ways: [['o-kikkake-ni', '〜をきっかけに', 'をきっかけに'], ['o-ki-ni', '〜を機に', 'を機(き)に']] },
  { only: ['hanmen'], ways: [['hanmen', '〜反面 / 〜半面', '反面(はんめん)'], ['ippou-de', '〜一方で', '一方(いっぽう)で']] },
  { only: ['ni-hikikae'], ways: [['ni-hikikae', '〜にひきかえ', 'にひきかえ'], ['ni-taishite', '〜に対して', 'に対(たい)して']] },
  { only: ['ni-nottotte'], ways: [['ni-nottotte', '〜に則って', 'に則(のっと)って'], ['ni-shitagatte', '〜に従って', 'に従(したが)って']] },
  { only: ['tada-nomi'], ways: [['tada-nomi', 'ただ〜のみ', 'のみ'], ['dake', '〜だけ', 'だけ']] },
  { only: ['gotoki-gotoku'], ways: [['gotoki-gotoku', '〜ごとき / 〜ごとく', 'のごとく'], ['you-na-you-ni-like', '〜ような / 〜ように（like）', 'のように']] },
  { ways: [['nuki-de-nuki-ni', '〜抜きで', '抜(ぬ)きで'], [null, '〜なしで', 'なしで']] },
  { only: ['ba-koso'], ways: [['ba-koso', '〜ばこそ', '{ba}こそ'], ['kara-koso', '〜からこそ', '{verb}からこそ']] },
  { only: ['made-mo-nai'], not: /[言い]うまで/, ways: [['made-mo-nai', '〜までもない', 'までもない'], [null, '〜必要はない', '必要(ひつよう)は(わ)ない']] },
  { only: ['ni-wa-ataranai'], ways: [['ni-wa-ataranai', '〜には当たらない', 'には(わ)当(あ)たらない'], ['koto-wa-nai', '〜ことはない', 'ことは(わ)ない'], [null, '〜必要はない', '必要(ひつよう)は(わ)ない']] },
  { only: ['te-shikaru-beki-da'], ways: [['te-shikaru-beki-da', '〜てしかるべきだ', '{te}しかるべきだ'], ['beki-da-beki-de-wa-nai', '〜べきだ', '{verb}べきだ']] },
  { only: ['koto-tote'], ways: [['koto-tote', '〜こととて', 'のこととて こととて'], ['node', '〜ので', 'なので ので']] },
  { only: ['nai-to-mo-kagiranai'], ways: [['nai-to-mo-kagiranai', '〜ないとも限らない', '{plain negative}とも限(かぎ)らない'], ['kamo-shirenai', '〜かもしれない', '{verb}かもしれない']] },
  { only: ['nai-mono-de-mo-nai'], ways: [['nai-mono-de-mo-nai', '〜ないものでもない', 'ないものでもない'], ['nai-koto-wa-nai', '〜ないことはない', 'ないことは(わ)ない'], [null, '〜ないこともない', 'ないこともない']] },
  { only: ['to-mieru-to-miete'], when: /[たるい]とみえる/, ways: [['to-mieru-to-miete', '〜とみえる', 'とみえる'], ['you-da', '〜ようだ', 'ようだ']] },
]
