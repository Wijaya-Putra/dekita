// The small words of a sentence that are no Words and no nouns: Particles, endings and fixed expressions, with what the page says about them (issue #222).
import type { Word } from '@/engine'

export interface FixedWord {
  meaning: string
  /** Why it stands there. Only what is true wherever this word stands. */
  why?: string
  /** The Grammar Pattern that it is. */
  slug?: string
  particle?: true
}

const particle = (meaning: string, why?: string, slug?: string): FixedWord => ({ meaning, why, slug, particle: true })

export const FIXED: Record<string, FixedWord> = {
  は: particle('as for; topic', undefined, 'wa'),
  が: particle('subject; but'),
  を: particle('object', undefined, 'o'),
  に: particle('to; in; at; on'),
  で: particle('at; in; by; with'),
  と: particle('and; with; that'),
  も: particle('also; even', undefined, 'mo'),
  の: particle('of; ’s'),
  へ: particle('to; toward', 'へ marks the direction or the place that you go to.', 'e'),
  や: particle('and (among others)', 'や joins nouns in a list that is not complete.', 'ya'),
  か: particle('question; or'),
  よ: particle('you know', 'よ at the end tells the listener something new.', 'yo'),
  ね: particle('right?', 'ね at the end asks the listener to agree.', 'ne'),
  から: particle('from; because; after'),
  まで: particle('until; as far as', 'まで marks where or when something ends.', 'made'),
  までに: particle('by (a deadline)', 'までに marks the latest time for something.', 'made-ni'),
  より: particle('than', 'より marks what you compare with.', 'yori'),
  だけ: particle('only; just', 'だけ limits the part before it: “only that”.', 'dake'),
  だけでなく: particle('not only … but also', undefined, 'dake-de-naku'),
  しか: particle('only', 'しか takes a negative after it, and the two together mean “only”.', 'shika-nai'),
  ほど: particle('to the extent that; about', undefined, 'hodo'),
  くらい: particle('about; to the extent that'),
  ぐらい: particle('about; to the extent that'),
  など: particle('and so on; such as', undefined, 'nado'),
  ばかり: particle('only; nothing but; just now'),
  こそ: particle('exactly', 'こそ puts strong emphasis on the part before it.', 'koso'),
  さえ: particle('even', undefined, 'sae'),
  ずつ: particle('each; at a time', undefined, 'zutsu'),
  って: particle('that; as for', 'って is the casual word for と, という or は.', 'tte'),
  ので: particle('because; so', 'ので comes after the reason.', 'node'),
  のに: particle('although; in order to'),
  けど: particle('but; although', 'けど joins two sentences.', 'kedo-keredomo'),
  けれど: particle('but; although', 'けれど joins two sentences.', 'kedo-keredomo'),
  けれども: particle('but; although', 'けれども joins two sentences.', 'kedo-keredomo'),
  なら: particle('if', 'なら goes straight after the word that it is about: “if it is ~”.', 'nara'),
  なんて: particle('such a thing as', undefined, 'nanka-nante'),
  かな: particle('I wonder', 'かな at the end asks yourself.', 'kana-kashira'),
  かどうか: { meaning: 'whether or not', why: 'かどうか turns a yes-or-no question into a part of the sentence.', slug: 'ka-dou-ka' },
  んです: { meaning: 'it is that…', why: 'んです gives an explanation or asks for one.', slug: 'n-desu-no-desu' },
  のです: { meaning: 'it is that…', why: 'のです gives an explanation or asks for one.', slug: 'n-desu-no-desu' },
  んだ: { meaning: 'it is that…', why: 'んだ gives an explanation, in casual speech.', slug: 'n-desu-no-desu' },
  のだ: { meaning: 'it is that…', why: 'のだ gives an explanation, in plain speech.', slug: 'n-desu-no-desu' },
  でしょう: { meaning: 'probably; I think', why: 'でしょう is the polite form of だろう: the speaker is not sure.', slug: 'deshou' },
  だろう: { meaning: 'probably; I think', why: 'だろう says that the speaker is not sure.', slug: 'darou' },
  べき: { meaning: 'should; ought to', why: 'べき goes after the dictionary form of a verb.', slug: 'beki-da-beki-de-wa-nai' },
  す: { meaning: 'to do', why: 'Before べき, する is often short: すべき.' },
  ほう: { meaning: 'side; the one that', why: 'ほう names one side of a comparison.' },
  かも: { meaning: 'might; maybe', why: 'かも is short for かもしれない, in casual speech.', slug: 'kamo-shirenai' },
  かもしれない: { meaning: 'might; maybe', why: 'かもしれない goes after a plain Form.', slug: 'kamo-shirenai' },
  かもしれません: { meaning: 'might; maybe', why: 'かもしれません goes after a plain Form. It is the polite form of かもしれない.', slug: 'kamo-shirenai' },
  よう: { meaning: 'way; like; so that' },
  わけ: { meaning: 'reason; (it is) that' },
  とおり: { meaning: 'just as', slug: 'toori-ni-doori-ni' },
  通り: { meaning: 'just as; street' },
  くせに: particle('although', 'くせに says “although” with a complaint.', 'kuse-ni'),
  な: { meaning: 'that is' },
  お: { meaning: '(polite)', why: 'お in front of a word makes it polite.' },
  ご: { meaning: '(polite)', why: 'ご in front of a word makes it polite.' },
  なのに: particle('although', 'なのに is のに after a noun or a な-adjective.', 'noni-although'),
  なので: particle('because; so', 'なので is ので after a noun or a な-adjective.', 'node'),
  とともに: { meaning: 'together with; as' },
  にもかかわらず: { meaning: 'despite', slug: 'ni-mo-kakawarazu' },
  ながら: particle('while; although'),
  つつ: { meaning: 'while; in the middle of', why: 'つつ goes after the ます stem of a verb, in written Japanese.' },
  がち: { meaning: 'tend to', why: 'がち goes after the ます stem of a verb or after a noun.', slug: 'gachi' },
  っけ: particle('was it…?', 'っけ at the end asks for something that you forgot.', 'kke'),
  かしら: particle('I wonder', 'かしら at the end asks yourself.', 'kana-kashira'),
  ぞ: particle('I tell you', 'ぞ at the end is strong and casual.'),
  ぜ: particle('I tell you', 'ぜ at the end is strong and casual.'),
  わ: particle('(softens the end)'),
  もん: particle('because; thing', undefined),
  とか: particle('such as; or something'),
  し: particle('and what is more', 'し joins reasons or facts.', 'shi'),
  ちゃう: { meaning: 'to do completely; to do by accident', why: 'After the stem of a verb, ちゃう is the casual short form of 〜てしまう.', slug: 'te-shimau-chau' },
  ちゃった: { meaning: 'to do completely; to do by accident', why: 'After the stem of a verb, ちゃった is the casual short form of 〜てしまう.', slug: 'te-shimau-chau' },
  ちゃって: { meaning: 'to do completely; to do by accident', why: 'After the stem of a verb, ちゃって is the casual short form of 〜てしまう.', slug: 'te-shimau-chau' },
  ちゃいました: { meaning: 'to do completely; to do by accident', why: 'After the stem of a verb, ちゃいました is the casual short form of 〜てしまう.', slug: 'te-shimau-chau' },
  んでしょう: { meaning: 'probably; I guess', slug: 'deshou' },
  とたんに: { meaning: 'just as; the moment that' },
  につれて: { meaning: 'as; along with', slug: 'ni-tsurete' },
  ごとに: { meaning: 'every; each', slug: 'goto-ni' },
  では: { meaning: 'well then' },
  あまりに: { meaning: 'too; so much' },
  もう少し: { meaning: 'a little more' },
  これから: { meaning: 'from now on' },
  たいして: { meaning: '(not) very' },
  ごろ: { meaning: 'about; around', why: 'ごろ goes after a point in time.', slug: 'goro' },
  頃: { meaning: 'the time when; about', slug: 'goro' },
  どころか: { meaning: 'far from', slug: 'dokoro-ka' },
  なあ: particle('(feeling)', 'なあ at the end shows a feeling.'),
  なさい: { meaning: 'do ~!', why: 'なさい after the ます stem of a verb is a firm command, such as from a parent.', slug: 'nasai' },
  っぽい: { meaning: '-ish; like', slug: 'ppoi' },
  はじめて: { meaning: 'for the first time' },
  わたし: { meaning: 'I; me' },
  あと: { meaning: 'after; the rest' },
  のみ: { meaning: 'only' },
  すら: particle('even', 'すら is a strong “even”, in written Japanese.', 'sura'),
  すぐに: { meaning: 'at once; soon' },
  さあ: { meaning: 'well; come on' },
  さ: particle('(softens the talk)'),
  多く: { meaning: 'many; much' },
  であった: { meaning: 'was', why: 'であった is the written word for だった.' },
  としたら: { meaning: 'if; supposing', slug: 'to-sureba-to-shitara' },
  とすれば: { meaning: 'if; supposing', slug: 'to-sureba-to-shitara' },
  あまりにも: { meaning: 'too; so much' },
  ぜひ: { meaning: 'by all means; really' },
  それに: { meaning: 'besides; also' },
  そこで: { meaning: 'so; then; there' },
  ああ: { meaning: 'oh; like that' },
  やつ: { meaning: 'thing; guy' },
  いっしょに: { meaning: 'together' },
  一緒に: { meaning: 'together', slug: 'to-with' },
  みたい: { meaning: 'like; it seems', why: 'みたい goes straight after a noun or a plain Form.', slug: 'mitai' },
  である: { meaning: 'to be', why: 'である is the written word for だ.' },
  という: { meaning: 'that; called', why: 'という joins a name or a sentence to the noun that it explains.' },
  について: { meaning: 'about', why: 'について goes after a noun and names the topic.', slug: 'ni-tsuite' },
  にとって: { meaning: 'for; to', why: 'にとって goes after the person whose view it is.', slug: 'ni-totte' },
  によって: { meaning: 'by; depending on', slug: 'ni-yotte-ni-yoru' },
  によると: { meaning: 'according to', why: 'によると names the source of what you say.', slug: 'ni-yoru-to-ni-yoreba' },
  に対して: { meaning: 'toward; in contrast to', slug: 'ni-taishite' },
  に関して: { meaning: 'about', why: 'に関して goes after a noun and names the topic. It is more formal than について.', slug: 'ni-kanshite-ni-kansuru' },
  として: { meaning: 'as', why: 'として goes after a noun and names a role.', slug: 'to-shite' },
  この: { meaning: 'this', why: 'この always has a noun after it.', slug: 'kono-sono-ano-dono' },
  その: { meaning: 'that; the', why: 'その always has a noun after it.', slug: 'kono-sono-ano-dono' },
  あの: { meaning: 'that (over there)', why: 'あの always has a noun after it.', slug: 'kono-sono-ano-dono' },
  どの: { meaning: 'which', why: 'どの always has a noun after it.', slug: 'kono-sono-ano-dono' },
  こんな: { meaning: 'such; like this', why: 'こんな always has a noun after it.' },
  そんな: { meaning: 'such; like that', why: 'そんな always has a noun after it.' },
  あんな: { meaning: 'such; like that', why: 'あんな always has a noun after it.' },
  どんな: { meaning: 'what kind of', why: 'どんな always has a noun after it.' },
  こんなに: { meaning: 'so; this much' },
  そんなに: { meaning: 'so; that much' },
  大きな: { meaning: 'big', why: '大きな always has a noun after it.' },
  小さな: { meaning: 'small', why: '小さな always has a noun after it.' },
  いろんな: { meaning: 'various', why: 'いろんな always has a noun after it.' },
  あらゆる: { meaning: 'every; all', why: 'あらゆる always has a noun after it.' },
  ある: { meaning: 'a certain' },
  なぜ: { meaning: 'why' },
  どう: { meaning: 'how' },
  どうして: { meaning: 'why; how' },
  いくら: { meaning: 'how much' },
  そう: { meaning: 'so; that way' },
  こう: { meaning: 'like this' },
  もし: { meaning: 'if', why: 'もし goes with a conditional later in the sentence and makes the “if” clear.' },
  しかし: { meaning: 'but; however', why: 'しかし starts a sentence.' },
  でも: { meaning: 'but; even' },
  だから: { meaning: 'so; that is why', why: 'だから starts a sentence.' },
  そして: { meaning: 'and; and then', why: 'そして starts a sentence or joins the last thing in a list.' },
  それで: { meaning: 'so; because of that' },
  それでも: { meaning: 'even so' },
  ありがとう: { meaning: 'thank you' },
  ありがとうございます: { meaning: 'thank you', why: 'ございます makes ありがとう polite.' },
  ありがとうございました: { meaning: 'thank you (for what you did)', why: 'ございました makes ありがとう polite, for something that is done.' },
  ごめんなさい: { meaning: 'I am sorry' },
  すみません: { meaning: 'excuse me; I am sorry' },
  申し訳ありません: { meaning: 'I am very sorry' },
  申し訳ございません: { meaning: 'I am very sorry' },
  はい: { meaning: 'yes' },
  いいえ: { meaning: 'no' },
  さん: { meaning: 'Mr; Ms', why: 'さん goes after a name and is polite.' },
  ちゃん: { meaning: 'dear (after a name)', why: 'ちゃん goes after the name of a child or a close friend.' },
  くん: { meaning: 'dear (after a name)', why: 'くん goes after the name of a boy or a younger man.' },
  たち: { meaning: 'and others; plural', why: 'たち goes after a word for people and shows that there is more than one.' },
  達: { meaning: 'and others; plural', why: '達 goes after a word for people and shows that there is more than one.' },
}

/** What a verb means after the te-form of another verb, by its key or its reading. */
export const AFTER_TE: Record<string, { meaning: string; why: string; slug: string }> = {
  しまう: { meaning: 'to do completely; to do by accident', why: 'After the te-form, しまう means that something is finished, or that it is a pity.', slug: 'te-shimau-chau' },
  みる: { meaning: 'to try ~', why: 'After the te-form, みる means “to try ~ and see”.', slug: 'te-miru' },
  おく: { meaning: 'to do in advance', why: 'After the te-form, おく means that you do it to be ready, or leave it so.', slug: 'te-oku' },
  くれる: { meaning: 'to do ~ for me', why: 'After the te-form, くれる means that somebody does it for me or for my group.', slug: 'te-kureru' },
  もらう: { meaning: 'to have somebody do ~', why: 'After the te-form, もらう means that you have somebody do it for you.', slug: 'te-morau' },
  あげる: { meaning: 'to do ~ for somebody', why: 'After the te-form, あげる means that you do it for somebody.', slug: 'te-ageru' },
  いただく: { meaning: 'to have somebody do ~ (humble)', why: 'After the te-form, いただく is the humble word for もらう: somebody does it for you.', slug: 'te-kudasaru-te-itadaku' },
  くださる: { meaning: 'to do ~ for me (honorific)', why: 'After the te-form, くださる is the honorific word for くれる: somebody does it for me.', slug: 'te-kudasaru-te-itadaku' },
  くる: { meaning: 'to come', why: 'After the te-form, くる means that you do it and come back, or that a change goes on until now.', slug: 'te-kuru' },
  いく: { meaning: 'to go', why: 'After the te-form, いく means that you do it and go, or that a change goes on from now.', slug: 'te-iku' },
  ある: { meaning: 'to be in the state of ~', why: 'After the te-form, ある means that somebody did it and the result is still there.', slug: 'te-aru' },
  ほしい: { meaning: 'to want somebody to ~', why: 'After the te-form, ほしい means that you want somebody to do it.', slug: 'te-hoshii' },
}
export const KUDASAI = { meaning: 'please ~', why: 'ください after the te-form makes a polite request.', slug: 'te-kudasai' }
const LET_ME = 'somebody lets me do it, not that somebody makes me do it.'
const LET_YOU = 'somebody lets you do it, not that somebody makes you do it.'
/** The same verbs after the te-form of a causative. A learner who wants “made me” must see that it says “let me”. */
export const AFTER_CAUSATIVE_TE: Record<string, { meaning: string; why: string }> = {
  くれる: { meaning: 'to let me ~', why: `After the te-form of a causative, くれる means that ${LET_ME}` },
  くださる: { meaning: 'to let me ~ (honorific)', why: `After the te-form of a causative, くださる means that ${LET_ME}` },
  もらう: { meaning: 'to be allowed to ~', why: `After the te-form of a causative, もらう means that ${LET_YOU}` },
  いただく: { meaning: 'to be allowed to ~ (humble)', why: `After the te-form of a causative, いただく means that ${LET_YOU}` },
}
export const LET_ME_KUDASAI = { meaning: 'please let me ~', why: 'ください after the te-form of a causative asks somebody to let you do it.', slug: 'sasete-kudasai' }

const helper = (dictionary: string, group: string, meaning: string): Word => ({ group, dictionary, reading: dictionary, meaning, word: dictionary, sentences: ['', ''], tags: [], notes: [] })
/** Words that only stand after another Word. They conjugate, so they are here as Words. */
export const HELPERS: Record<string, { word: Word; why: string; slug: string }> = {
  にくい: { word: helper('にくい', 'i-adjective', 'hard to ~'), why: 'にくい goes after the ます stem of a verb and conjugates as an い-adjective.', slug: 'yasui-nikui' },
  やすい: { word: helper('やすい', 'i-adjective', 'easy to ~'), why: 'やすい goes after the ます stem of a verb and conjugates as an い-adjective.', slug: 'yasui-nikui' },
  づらい: { word: helper('づらい', 'i-adjective', 'hard to ~'), why: 'づらい goes after the ます stem of a verb and conjugates as an い-adjective.', slug: 'zurai' },
  すぎる: { word: helper('すぎる', 'ichidan', 'too much'), why: 'すぎる goes after the ます stem of a verb or the stem of an adjective.', slug: 'sugiru' },
  過ぎる: { word: helper('過ぎる', 'ichidan', 'too much'), why: '過ぎる goes after the ます stem of a verb or the stem of an adjective.', slug: 'sugiru' },
  始める: { word: helper('始める', 'ichidan', 'to start ~ing'), why: 'After the ます stem of a verb, 始める means “to start ~ing”.', slug: 'hajimeru-owaru-tsuzukeru' },
  続ける: { word: helper('続ける', 'ichidan', 'to keep ~ing'), why: 'After the ます stem of a verb, 続ける means “to keep ~ing”.', slug: 'hajimeru-owaru-tsuzukeru' },
  終わる: { word: helper('終わる', 'godan', 'to finish ~ing'), why: 'After the ます stem of a verb, 終わる means “to finish ~ing”.', slug: 'hajimeru-owaru-tsuzukeru' },
  たがる: { word: helper('たがる', 'godan', 'to want to ~'), why: 'たがる goes after the ます stem of a verb, for what somebody else wants.', slug: 'tagaru' },
  がたい: { word: helper('がたい', 'i-adjective', 'hard to ~'), why: 'がたい goes after the ます stem of a verb: “hard to do”, in written Japanese.', slug: 'gatai' },
  出す: { word: helper('出す', 'godan', 'to start to ~'), why: 'After the ます stem of a verb, 出す means that something starts suddenly, or that it comes out.', slug: 'dasu' },
  だす: { word: helper('だす', 'godan', 'to start to ~'), why: 'After the ます stem of a verb, だす means that something starts suddenly, or that it comes out.', slug: 'dasu' },
  合う: { word: helper('合う', 'godan', 'each other'), why: 'After the ます stem of a verb, 合う means that people do it to each other.', slug: 'au' },
  きる: { word: helper('きる', 'godan', 'to do ~ completely'), why: 'After the ます stem of a verb, きる means “to do it completely”.', slug: 'kiru-kirenai' },
  切る: { word: helper('切る', 'godan', 'to do ~ completely'), why: 'After the ます stem of a verb, 切る means “to do it completely”.', slug: 'kiru-kirenai' },
  だ: { word: helper('だ', 'copula', 'to be'), why: '', slug: 'da' },
  らしい: { word: helper('らしい', 'i-adjective', 'it seems; I hear; typical of'), why: 'らしい goes straight after a noun or a plain Form.', slug: 'rashii' },
}
HELPERS.過ぎる.word.reading = 'すぎる'
HELPERS.切る.word.reading = 'きる'
HELPERS.始める.word.reading = 'はじめる'
HELPERS.続ける.word.reading = 'つづける'
HELPERS.出す.word.reading = 'だす'
HELPERS.合う.word.reading = 'あう'
HELPERS.終わる.word.reading = 'おわる'

/** Entries of the Word list that are an ending or a whole expression, so they are no part of their own. */
export const NOT_WORDS = new Set(
  '学生だ 様になる そうだ みたいだ らしい たい がる たがる っぽい される させる したい となる しかない べきではない でもない までもない ではない じゃない ないといけない でしかない にくい ちゃう てる しようと いいね どこにもない どうにもならない と とく めく どうぞ どうか しない ひょっと とんとんだ ＯＵＴだ Ｈだ Ｈ ＯＮ ＯＫ ＫＯ それらしい 来る(きたる) 在る; 有る つかえる 為る 成る 居る 有る 在る'.split(' '),
)

/** Meanings that read better in a sentence than the short one of the Word list. */
export const MEANINGS: Record<string, string> = {
  貯める: 'to save up (money)', 好きだ: 'to like', 大好きだ: 'to love; to like very much', 嫌いだ: 'to dislike', 大嫌いだ: 'to hate', 上手だ: 'good at', 下手だ: 'bad at', 得意だ: 'good at', 苦手だ: 'bad at', 欲しい: 'to want', ある: 'to be; to have (things)', いる: 'to be; to have (people and animals)', いい: 'good',
}

/** The Words that take が for the thing that is liked, wanted or understood, by reading. */
export const TAKES_GA: Record<string, string> = { すきだ: 'you like', だいすきだ: 'you like', きらいだ: 'you dislike', だいきらいだ: 'you dislike', じょうずだ: 'somebody is good at', へただ: 'somebody is bad at', とくいだ: 'somebody is good at', にがてだ: 'somebody is bad at', ほしい: 'you want', わかる: 'you understand', できる: 'somebody can do', ひつようだ: 'you need', いる: 'you need' }

/** Counters and what they count. 三匹 is one part. */
export const COUNTERS: Record<string, string> = {
  時: 'o’clock', 時間: 'hours', 分: 'minutes', 秒: 'seconds', 日: 'day; days', 日間: 'days', 週間: 'weeks', か月: 'months', ヶ月: 'months', カ月: 'months', ヵ月: 'months', か月間: 'months', ヶ月間: 'months', 月: 'month', 年: 'year; years', 年間: 'years', 人: 'people', 人分: 'portions, for so many people', 匹: 'small animals', 頭: 'large animals', 羽: 'birds', 本: 'long things', 枚: 'flat things', 冊: 'books', 台: 'machines and vehicles', 個: 'small things', 杯: 'cups and glasses', 回: 'times', 度: 'times; degrees', 歳: 'years old', 才: 'years old', 階: 'floors', 番: 'number', 円: 'yen', ドル: 'dollars', つ: 'things', キロ: 'kilometres; kilograms', メートル: 'metres', 倍: 'times as much', 足: 'pairs of shoes or socks', 軒: 'houses', か国: 'countries', カ国: 'countries', ヶ国: 'countries', か国語: 'languages', カ国語: 'languages', ヶ国語: 'languages', パーセント: 'percent', '%': 'percent', 番目: 'place in an order', つ目: 'place in an order', 回目: 'time in an order',
}

/** Verbs that decide what に means, by reading. */
export const NI_VERBS: Array<[words: string[], why: string, slug?: string]> = [
  ['いる ある すむ とまる のこる'.split(' '), 'に marks where something or somebody is, with #.', 'ni-location'],
  ['いく くる かえる つく もどる むかう でかける とうちゃくする ひっこす いどうする'.split(' '), 'に marks where # leads to.', 'ni-destination'],
  ['のる はいる すわる のぼる ならぶ たつ とまる おちる'.split(' '), 'に marks where you end up, with #.', 'ni-destination'],
  ['あげる おくる みせる おしえる かす わたす くれる いう はなす つたえる でんわする へんじする こたえる きく たのむ あう しょうかいする しつもんする てつだう ちゅういする そうだんする あやまる'.split(' '), 'に marks the person that # is directed at.', 'ni-indirect-object'],
  ['もらう かりる ならう おそわる'.split(' '), 'に marks the person that you get it from, with #.'],
  ['なる'.split(' '), 'に marks what something becomes, before #.', 'ku-naru-ni-naru'],
  ['おどろく びっくりする かんどうする まんぞくする こまる つかれる おこる がっかりする しつぼうする かんしゃする'.split(' '), 'に marks what causes the feeling, with #.'],
  ['ごうかくする しっぱいする せいこうする さんかする しゅっせきする まける かつ なれる きづく にる よる かんする たいする'.split(' '), '# takes に for the thing that it is about.'],
]
/** Nouns that say what somebody goes for. A noun such as 見送り, which ends like a ます stem, is one of them too. */
export const PURPOSES = /^(?:旅行|散歩|食事|仕事|出張|留学|見学|観光|参加|\p{sc=Han}+[いきぎしちにびみり])$/u
/** Verbs that move through a place or leave one, by reading: their を marks no object. */
export const PATH_VERBS = new Set('あるく わたる とおる はしる さんぽする とぶ まがる すぎる こえる のぼる およぐ すすむ とおりすぎる よこぎる'.split(' '))
export const LEAVE_VERBS = new Set('でる おりる そつぎょうする はなれる さる しゅっぱつする'.split(' '))
/** Verbs that take と for what is said or thought, by reading. */
export const QUOTE_VERBS = new Set('おもう いう きく かんがえる ねがう しんじる かんじる つたえる こたえる かく よぶ しる わかる しらせる やくそくする いのる きめる もうす ききます はなす せつめいする ほうこくする いわれる'.split(' '))
export const TOGETHER_VERBS = new Set('あう はなす けっこんする わかれる たたかう けんかする あそぶ くらす いく つきあう そうだんする くらべる'.split(' '))
export const ASK_VERBS = new Set('しる わかる きく きめる おぼえる おしえる かんがえる たずねる しらべる せつめいする わすれる'.split(' '))
/** Verbs that make a vehicle before で the means: バスで行く. */
export const MOVE_VERBS = new Set('いく くる かえる かよう いどうする りょこうする むかう はこぶ つく でかける もどる しゅっきんする'.split(' '))
export const VEHICLES = new Set('バス 電車 車 自転車 タクシー 飛行機 船 地下鉄 列車 新幹線 バイク 徒歩'.split(' '))
export const TOOLS = new Set('箸 はし ペン 鉛筆 ナイフ 英語 日本語 フランス語 スペイン語 中国語 電話 メール フォーク スプーン はさみ 手 クレジットカード 現金 インターネット'.split(' '))
export const CAUSES = new Set('病気 風邪 事故 雪 地震 台風 火事 けが 怪我 大雨 大雪 嵐'.split(' '))
/** English words that name a place, to find out from the JMdict meaning of a noun whether で marks a place. */
export const PLACE_MEANING = /\b(?:here|there|where|place|station|school|university|park|house|home|room|kitchen|classroom|office|company|shop|store|restaurant|cafe|hospital|library|museum|airport|hotel|bank|town|city|village|country|state|garden|yard|sea|beach|ocean|river|mountain|forest|pool|street|road|theatre|theater|cinema|church|temple|shrine|factory|farm|bridge|stage|floor|front|inside|interior|outside|exterior|vicinity|neighbou?rhood|japan|tokyo|kyoto|osaka|world|stadium|gym|zoo|market|supermarket|bathroom|toilet|corridor|desert|island|world)\b/i
export const TIME_WORDS = /(?:時|時半|曜日|月|年|日|朝|晩|夜|昼|頃|ころ|とき|前|後|後半|前半|週末|春|夏|秋|冬|休み|午前|午後|最初|最後|今度|分|世紀|当時|夕方|正午|誕生日|時間|クリスマス|途中)$/
/** Words that ask, so that か after them and a noun does not end the sentence. */
export const QUESTION_WORDS = /^(?:何|なに|なん|誰|だれ|どこ|いつ|どう|なぜ|どうして|どの|どれ|どちら|どんな|いくつ|いくら)/
export const PRONOUNS = new Set('私 僕 俺 彼 彼女 あなた 君 誰 これ それ あれ どれ ここ そこ あそこ どこ 私たち 彼ら みんな 皆 自分 だれ わたし'.split(' '))
/** Kana nouns that are more often two parts: いる and か, はい and り. */
export const NOT_NOUNS = new Set('ジョン いいね いるか よりも までも とかく それな たので ことに ともに'.split(' '))
/** Kana nouns and adverbs of 1 or 2 letters that are common. Any other short kana text is more often a part of something else: はか, かに, ない. */
export const SHORT_KANA = new Set('くせ せい ごく ここ そこ どこ これ それ あれ どれ とき もの こと ため うち もう まだ よく すぐ ほか いつ もし ただ ほぼ つい まま たび わけ はず いま うそ みな ほう あと まえ まず また ひと どう そう パン ドア バス ペン ガス ビル メモ シャツ ズボン ベル'.split(' '))
/** Nouns whose first JMdict meaning is a rare one. */
export const NOUN_MEANINGS: Record<string, string> = {
  僕: 'I; me (used by men)', 前: 'before; in front', 中: 'inside; middle', 内: 'inside', 方: 'side; way', 家: 'house; home', 人: 'person; people', 日: 'day', 何: 'what', 上: 'top; on', 下: 'under; below', 後: 'after', 間: 'between; while', 時: 'time; when', とき: 'time; when', こと: 'thing; (the act of)', 事: 'thing; matter', もの: 'thing', 物: 'thing', ため: 'for; because of', うち: 'inside; while; my home', 本: 'book', 一つ: 'one (thing)', 二つ: 'two (things)', 三つ: 'three (things)', 四つ: 'four (things)', 五つ: 'five (things)', 六つ: 'six (things)', 七つ: 'seven (things)', 八つ: 'eight (things)', 九つ: 'nine (things)', 一分: 'one minute', 二分: 'two minutes', 五分: 'five minutes', 十分: 'ten minutes; enough', 十二分: 'twelve minutes', 何分: 'how many minutes', 五月: 'May', 二度: 'twice; two degrees', 一時: 'one o’clock; for a time',
  目: 'eye', 手: 'hand', 気: 'feeling; mind', もう: 'already; (not) any more', よく: 'well; often', まだ: 'still; (not) yet',
}
/** Other kanji for a Word of the site. The Word lists have only the usual spelling. */
export const VARIANTS: Record<string, string> = {
  温かい: '暖かい', 貯める: '溜める', 聴く: '聞く', 観る: '見る', 逢う: '会う', 恐い: '怖い', 淋しい: '寂しい', 創る: '作る', 造る: '作る', 獲る: '取る', 軟らかい: '柔らかい', 誉める: '褒める', 哀しい: '悲しい', 有難い: 'ありがたい', 聴こえる: '聞こえる', 見付ける: '見つける', 上手い: 'うまい', 旨い: 'うまい', 凄い: 'すごい', 酷い: 'ひどい',
}
/** A verb whose meaning depends on its noun, as “noun reading”. */
export const PAIRS: Record<string, string> = {
  '電話 かける': 'to make (a phone call)', '鍵 かける': 'to lock', '眼鏡 かける': 'to wear (glasses)', 'メガネ かける': 'to wear (glasses)', '時間 かかる': 'to take (time)', 'お金 かかる': 'to cost (money)',
  '電話 かかる': 'to come in (a phone call)', '傘 さす': 'to put up (an umbrella)', '風邪 ひく': 'to catch (a cold)', '薬 のむ': 'to take (medicine)', '年 とる': 'to get older', '電気 つける': 'to turn on', '電気 けす': 'to turn off', 'テレビ つける': 'to turn on', 'テレビ けす': 'to turn off', '明かり けす': 'to turn off', 'エアコン つける': 'to turn on', 'エアコン けす': 'to turn off', '気 つける': 'to be careful', '窓 わる': 'to break', '窓ガラス わる': 'to break', 'ガラス わる': 'to break', 'お腹 すく': 'to get hungry', 'おなか すく': 'to get hungry', '夢 みる': 'to have (a dream)',
}
