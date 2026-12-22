import { beforeAll, describe, expect, it } from 'vitest'
import * as engine from '../src/engine/index.ts'
import { curatedAnswers, DISTRUST, findAnswers, judge, readTrust } from './build-sentences.mjs'
import { makeTokenizer } from './reading.mjs'

let tokenize
let answerIndex
beforeAll(async () => {
  tokenize = await makeTokenizer()
  answerIndex = curatedAnswers(engine).answerIndex
}, 60_000)

const verdictOf = (word, jp, en) => {
  const matches = findAnswers({ jp, en }, answerIndex, tokenize).get(word)
  return matches ? judge(matches, jp) : { ok: false, reason: 'no Accepted Answer' }
}
/** "Form: Blank" that the build gives this Word in the sentence, or null when it does not keep the sentence for the Word. */
const labelOf = (word, jp, en) => {
  const verdict = verdictOf(word, jp, en)
  return verdict.ok ? `${verdict.form}: ${verdict.blank}` : null
}

describe('findAnswers', () => {
  it.each([
    ['the longest Accepted Answer wins', '書く', '手紙を書いたら送ります。', 'I will send the letter when I have written it.', 'conditional: 書いたら'],
    ['a match inside another word does not count', '会う', '駅で出会った。', 'We met at the station.', null],
    ['', '会う', '駅で会った。', 'We met at the station.', 'past: 会った'],
    ['書くなんて is 書く + なんて', '書く', '手紙を書くなんて。', 'Imagine, writing a letter!', 'dictionary: 書く'],
    ['ない is not the negative of ある', 'ある', '申し訳ない。', 'I am sorry.', null],
  ])('%s: %s in %s', (_, word, jp, en, expected) => {
    expect(labelOf(word, jp, en)).toBe(expected)
  })
})

describe('the Form label of an Example Sentence (issue #178)', () => {
  it.each([
    // The match is a piece of a longer ending.
    ['読む', '僕らは読めた。', 'We could read.', null],
    ['取り戻す', '遅れを取り戻せればなあ。', 'I wish I could make up for lost time.', null],
    ['食べる', 'ケーキが食べたい。', 'I want to eat cake.', 'desire: 食べたい'],
    ['食べる', '子供がケーキを食べたがる。', 'The child wants to eat cake.', null],
    ['食べる', 'もう食べたらしい。', 'It seems that they have already eaten.', 'past: 食べた'],
    ['食べる', '彼は食べないでしょう。', 'He will probably not eat.', 'negative: 食べない'],
    ['開ける', '窓を開けていただけませんか。', 'Would you mind opening the window?', 'te-form: 開けて'],
    // The match is a piece of a longer verb.
    ['越す', '隣に引っ越した。', 'We moved next door.', null],
    ['続く', '仕事を続ける。', 'I will continue working.', null],
    // A command, and な that is only an exclamation.
    ['読む', 'これを読め！', 'Read this!', 'imperative: 読め'],
    ['触る', '触るな！', "Don't touch!", 'imperative negative: 触るな'],
    ['見える', 'トムは若く見えるな。', 'Tom looks young.', null],
    ['思う', '彼は来ないと思うな。', "I don't think he will come.", null],
    // いる and ある as an ending.
    ['いる', '門の前に犬がいる。', 'There is a dog in front of the gate.', 'dictionary: いる'],
    ['いる', '本を読んでいる。', 'I am reading a book.', null],
    ['いる', '彼女は泣いてばかりいる。', 'She does nothing but cry.', null],
    ['いる', 'お金がいる。', 'I need money.', null],
    ['ある', '部屋に机がある。', 'There is a desk in the room.', 'dictionary: ある'],
    ['ある', '私は学生ではありません。', 'I am not a student.', null],
    ['ある', 'この本は高くありません。', 'This book is not expensive.', null],
    // する and the する verbs.
    ['する', '昨日は何をしたの？', 'What did you do yesterday?', 'past: した'],
    ['する', '昨日は勉強した。', 'I studied yesterday.', null],
    ['勉強', '昨日は勉強した。', 'I studied yesterday.', 'past: 勉強した'],
    ['する', '結果にがっかりした。', 'I was disappointed at the result.', null],
    // Two verbs with one spelling.
    ['降る', '六月は雨が降ります。', 'It rains in June.', 'polite: 降ります'],
    ['降りる', '六月は雨が降ります。', 'It rains in June.', null],
    ['降りる', '次の駅で降ります。', 'I am getting off at the next station.', 'polite: 降ります'],
    ['行う', '医者が手術を行った。', 'The doctor performed the operation.', 'past: 行った'],
    ['行く', '昨日動物園に行った。', 'I went to the zoo yesterday.', 'past: 行った'],
    ['通う', '姉は大学に通っている。', 'My sister goes to college.', 'progressive: 通っている'],
    ['通る', '家の前を馬が通った。', 'A horse passed my house.', 'past: 通った'],
    // The potential, and a Word with the same spelling.
    ['弾く', '彼女はピアノが弾けます。', 'She can play the piano.', 'polite potential: 弾けます'],
    ['入る', 'ここには入れない。', "You can't enter here.", 'potential negative: 入れない'],
    ['入れる', 'コーヒーに砂糖は入れない。', "I don't put sugar in my coffee.", 'negative: 入れない'],
    ['入れる', '中には入れなかったよ。', "I couldn't get in.", null],
    ['入れる', '砂糖は入れなかった。', "I didn't add sugar.", 'past negative: 入れなかった'],
    ['進める', '計画があれば効率よく進められる。', 'With a plan, you can make progress efficiently.', 'potential: 進められる'],
    ['立つ', 'お役に立てないと思います。', "I'm afraid I can't help you.", 'potential negative: 立てない'],
    ['欠く', '努力が欠かせない。', 'Effort is indispensable.', null],
    // Two verbs with one spelling and two readings.
    ['止める', 'タクシーを止めた。', 'I stopped a taxi.', 'past: 止めた'],
    ['止める', '父は煙草を止めた。', 'My father gave up smoking.', null],
    ['抱く', '私は疑問を抱いた。', 'I had doubts.', 'past: 抱いた'],
    ['抱く', '彼女は赤ん坊を抱いた。', 'She held the baby.', null],
    ['空く', 'お腹が空いた。', 'I am hungry.', 'past: 空いた'],
    ['空く', '椅子が二つ空いていた。', 'Two seats were vacant.', null],
    ['開く', 'パーティーを開いた。', 'We had a party.', 'past: 開いた'],
    ['開く', '店は九時まで開いている。', 'The store is open until nine.', null],
    ['開く', '会議は東京で開かれた。', 'The meeting was held in Tokyo.', 'passive past: 開かれた'],
    ['開く', '蕾が開いた。', 'The bud opened.', 'past: 開いた'],
    ['開く(あく)', '店は九時まで開いている。', 'The store is open until nine.', 'progressive: 開いている'],
    ['開く(あく)', 'ドアを押したら、開いた。', 'When I pushed the door, it opened.', 'past: 開いた'],
    ['開く(あく)', 'パーティーを開いた。', 'We had a party.', null],
    ['辛い', 'このカレーは辛い。', 'This curry is hot.', 'dictionary: 辛い'],
    ['辛い', '時差ボケで辛い。', "I've got a bad case of jet lag.", null],
    ['辛い(つらい)', '時差ボケで辛い。', "I've got a bad case of jet lag.", 'dictionary: 辛い'],
    ['辛い(つらい)', 'このカレーは辛い。', 'This curry is hot.', null],
    ['摘む(つむ)', '庭で花を摘んだ。', 'I picked flowers in the garden.', 'past: 摘んだ'],
    ['摘む', '庭で花を摘んだ。', 'I picked flowers in the garden.', null],
    // Words of the JLPT lists that got their level in issue #182.
    ['申し訳ない', '遅れて申し訳ない。', "I'm sorry I'm late.", 'dictionary: 申し訳ない'],
    ['違いない', '母は怒っているに違いない。', 'My mother must be angry.', 'dictionary: 違いない'],
    ['しまう', '財布をしまった。', 'I put away my wallet.', 'past: しまった'],
    ['しまう', '財布をなくしてしまった。', 'I lost my wallet.', null],
    ['欲しい', '水が欲しい。', 'I want water.', 'dictionary: 欲しい'],
    ['欲しい', '約束を守って欲しい。', 'I want you to keep your promise.', null],
    ['臭い', 'このタオル、臭い。', 'This towel is smelly.', 'dictionary: 臭い'],
    ['臭い', 'なんか変な臭いしない？', 'Do you smell something strange?', null],
    ['難い', 'それは想像に難くない。', "It's pretty easy to imagine.", 'negative: 難くない'],
    ['難い', '答え難い質問するなよ。', "Don't ask such difficult questions.", null],
    ['易い', 'とても取っ付き易いよ。', "It's very easy to use.", null],
    ['生ける', '花瓶に花を生けた。', 'I put the flowers in the vase.', 'past: 生けた'],
    ['生ける', '生きとし生けるものは、いつか死ぬ。', 'Everything that lives will die sometime.', null],
    ['捲る(まくる)', '袖をまくってください。', 'Roll up your sleeve, please.', 'te-form: まくって'],
    ['捲る(まくる)', '塩をかけまくって食べた。', 'I put salt on everything.', null],
    ['化する', '建物は、灰と化した。', 'The building turned to ashes.', 'past: 化した'],
    ['化する', '彼らはその小説をドラマ化した。', 'They made the novel into a drama.', null],
    ['良い', '旅行は良かった。', 'The trip was good.', 'past: 良かった'],
    ['いい', '旅行は良かった。', 'The trip was good.', null],
    ['回す', '彼はドアの取っ手を回した。', 'He turned the doorknob.', 'past: 回した'],
    ['回す', '犬がニワトリを追いかけ回した。', 'The dog chased chickens around.', null],
    ['移す', '彼女は本の絵をノートに書き移した。', 'She transferred the picture in the book to her notebook.', null],
    ['賢い', 'ドイツ人はとてもずる賢い。', 'The Germans are very crafty.', null],
    ['脆い', '彼女は情にもろい。', 'She is accessible to pity.', 'dictionary: もろい'],
    ['脆い', '彼女は涙もろい。', 'She is easily moved to tears.', null],
    ['驕る', '驕れる者は久しからず。', 'Pride goes before a fall.', null],
    ['役立つ', '地図は役立った。', 'The map was useful.', 'past: 役立った'],
    ['役立つ', '俺って役立たずだな。', "I'm useless.", null],
    ['お目出度い', 'あいつは本当におめでたい人間だ。', 'He is really a perfect idiot.', null],
    // Two Words of the list with one spelling (issue #180).
    ['吐く', '彼は血を吐いた。', 'He vomited blood.', 'past: 吐いた'],
    ['吐く(つく)', '彼は血を吐いた。', 'He vomited blood.', null],
    ['吐く', 'どうして嘘を吐くの？', 'Why do you lie?', null],
    ['吐く(つく)', 'どうして嘘を吐くの？', 'Why do you lie?', 'dictionary: 吐く'],
    ['抱く(だく)', '私は疑問を抱いた。', 'I had doubts.', null],
    ['抱く(だく)', '彼女は赤ん坊を抱いた。', 'She held the baby.', 'past: 抱いた'],
    ['被る', '会社は大きな損害を被った。', 'The company suffered a heavy loss.', 'past: 被った'],
    ['かぶる', '会社は大きな損害を被った。', 'The company suffered a heavy loss.', null],
    ['被る', '帽子を被ります。', 'I put on a cap.', null],
    ['かぶる', '帽子を被ります。', 'I put on a cap.', 'polite: 被ります'],
    ['潜る', 'くじらが水に潜った。', 'The whale dived.', 'past: 潜った'],
    ['くぐる', '門を潜った。', 'I went through the gate.', 'past: 潜った'],
    ['潜る', '門を潜った。', 'I went through the gate.', null],
    ['突く', 'テーブルにひじを突いた。', 'He rested his elbows on the table.', 'past: 突いた'],
    ['突く(つつく)', '鳥がパンを突いた。', 'The bird pecked at the bread.', 'past: 突いた'],
    ['弾く', 'ピアノを弾いた。', 'I played the piano.', 'past: 弾いた'],
    ['弾く(はじく)', 'ピアノを弾いた。', 'I played the piano.', null],
    ['解く', '問題を解いた。', 'I solved the problem.', 'past: 解いた'],
    ['解く(ほどく)', '問題を解いた。', 'I solved the problem.', null],
    ['解く(ほどく)', '靴のひもを解いた。', 'I untied my shoes.', 'past: 解いた'],
    ['打つ(ぶつ)', 'ホームランを打った。', 'He hit a home run.', null],
    ['来る(きたる)', '友達が来る。', 'A friend is coming.', null],
    ['来る', '来る十日に会議がある。', 'There is a meeting on the coming tenth.', null],
    ['おる', '彼は家の中に居る。', 'He is in the house.', null],
    ['おる', '月曜までここにおります。', 'I will be here until Monday.', 'polite: おります'],
    ['おる', '本を読んでおります。', 'I am reading a book.', null],
    ['堪える', '地震に堪える家だ。', 'It is a house that withstands an earthquake.', 'dictionary: 堪える'],
    ['堪える', '笑いを堪えた。', 'I kept myself from laughing.', null],
    ['くるむ', '赤ん坊を毛布にくるんだ。', 'I wrapped the baby in a blanket.', 'past: くるんだ'],
    ['くるむ', 'いつも遅れてくるんだ。', 'He is always late.', null],
    ['着ける', 'ネクタイを着けた。', 'He put on a tie.', 'past: 着けた'],
    ['着ける', '時間通りには着けないよ。', "You won't get there on time.", null],
    ['着く', '時間通りには着けないよ。', "You won't get there on time.", 'potential negative: 着けない'],
    ['着く', '近頃、ベストは身に着けない。', "I don't wear a vest these days.", null],
    // A verb of its own, not the ending 〜てくれる or another あげる.
    ['くれる', '父が時計をくれた。', 'My father gave me a watch.', 'past: くれた'],
    ['くれる', '友達が手伝ってくれた。', 'A friend gave me a hand.', null],
    ['くれる', '理由を教えてはくれなかった。', "He didn't give me a reason.", null],
    ['あげる', '友達に本をあげた。', 'I gave my friend a book.', 'past: あげた'],
    ['あげる', '友達に本を貸してあげた。', 'I gave my friend my book for a week.', null],
    ['あげる', '彼女は悲鳴をあげた。', 'She gave a scream.', null],
    // A Word that a sentence mostly has in kana.
    ['つける', '電気をつけてください。', 'Please turn on the light.', 'te-form: つけて'],
    ['つける', '車に気をつけてください。', 'Watch out for cars.', null],
    ['いい', '昨日は天気がよかった。', 'The weather was good yesterday.', 'past: よかった'],
    ['いい', 'タバコは健康によくない。', 'Smoking is not good for the health.', 'negative: よくない'],
    ['良い', '頭が良かったら、分かるはずだ。', 'If you are smart, you will understand.', 'conditional: 良かったら'],
    ['いい', 'もっと勉強すればよかった。', 'I should have studied more.', null],
    ['いい', '彼はすごくカッコよかった。', 'He was really cool.', null],
    // The て and たら Forms of an adjective.
    ['暑い', '部屋が暑くて眠れない。', 'The room is so hot that I cannot sleep.', 'te-form: 暑くて'],
    ['暑い', '暑かったら、窓を開けてください。', 'If it is hot, please open the window.', 'conditional: 暑かったら'],
    ['静かだ', 'この村は静かで、空気もいい。', 'This village is quiet, and the air is good.', 'te-form: 静かで'],
    ['静かだ', 'この村は静かではなく、人が多い。', 'This village is not quiet, and there are many people.', null],
    ['十分だ', 'ここから駅まで十分で行ける。', 'You can get to the station in ten minutes.', null],
    ['暇', '今日は暇している。', 'I am free today.', 'progressive: 暇している'],
    ['暇', 'そろそろお暇します。', 'It is time I left here.', null],
    ['埋める', '庭に箱を埋めた。', 'I buried a box in the garden.', 'past: 埋めた'],
    ['埋める', '彼女は枕に顔を埋めた。', 'She buried her face in the pillow.', null],
    ['描く', '彼女は絵を描いた。', 'She painted a picture.', 'past: 描いた'],
    ['描く', '地図を描いてください。', 'Please draw a map.', null],
    ['叩く', '彼はドアを叩いた。', 'He knocked on the door.', 'past: 叩いた'],
    ['叩く', '彼女は彼の頬を引っ叩いた。', 'She slapped his cheek.', null],
    // 〜られる of an ichidan verb is the potential and the passive.
    ['食べる', '魚が食べられない。', "I can't eat fish.", 'potential negative: 食べられない'],
    ['食べる', '子どもの頃、魚が食べられなかった。', "I couldn't eat fish when I was a child.", null],
    ['褒める', '先生に褒められた。', 'I was praised by the teacher.', 'passive past: 褒められた'],
    ['刺す', '蜂に刺された。', 'I was stung by a bee.', 'passive past: 刺された'],
    ['待つ', '一時間も待たされた。', 'I was kept waiting for an hour.', 'causative passive past: 待たされた'],
    // kuromoji reads に関する as one particle.
    ['関する', '魚に関する本を読んだ。', 'I read a book about fish.', 'dictionary: 関する'],
  ])('%s in %s (%s) is %s', (word, jp, en, expected) => {
    expect(labelOf(word, jp, en)).toBe(expected)
  })
})

describe('a な-adjective that is a noun after a word that describes it (issue #184)', () => {
  it.each([
    ['馬鹿だ', '彼はばかだ。', 'He is foolish.', 'dictionary: ばかだ'],
    ['馬鹿だ', '彼は文字どおりのばかだ。', 'He is a real fool.', null],
    ['無駄だ', '眠いときに勉強しても無駄だ。', 'It is no use studying when you are sleepy.', 'dictionary: 無駄だ'],
    ['無駄だ', '時間の無駄ですよ。', "You're wasting your time.", null],
    ['陽気だ', '彼女はいつも陽気だ。', 'She is always cheerful.', 'dictionary: 陽気だ'],
    ['陽気だ', '今日は汗ばむような陽気だ。', "It's warm enough today to bring out a slight sweat.", null],
    ['幸せだ', 'これは大きな幸せだ。', 'This is a great happiness.', null],
    ['学生だ', '彼女は優秀な学生だ。', 'She is an excellent student.', 'dictionary: 学生だ'], // The copula stands after a noun.
    ['妙だ', '彼のあだ名は言い得て妙だよね。', 'That nickname fits him perfectly.', null],
    ['妙だ', 'それは妙だ。', 'That is strange.', 'dictionary: 妙だ'],
  ])('%s in %s (%s) is %s', (word, jp, en, expected) => {
    expect(labelOf(word, jp, en)).toBe(expected)
  })
})

describe('a する verb that is a noun with a dropped を: そんな怪我した (issue #185)', () => {
  it.each([
    ['怪我', '注意しないと、怪我するよ。', "You will hurt yourself if you're not careful.", 'dictionary: 怪我する'],
    ['怪我', '何やっててそんな怪我したの？', 'What were you doing to get that injury?', null],
    ['成人', '私の成人した息子は今留学しています。', 'My grown-up son is studying abroad now.', 'past: 成人した'], // 私の belongs to 息子
    ['はっきり', '彼がいつ来るのかはっきりしない。', "I don't know for certain when he will come.", 'negative: はっきりしない'],
    ['はっきり', 'はっきり言うよ。', 'I will be frank.', null],
    ['成人', '私の成人したいとこは今留学しています。', 'My grown-up cousin is studying abroad now.', 'past: 成人した'],
    ['練習', 'サッカーの練習した後に帰るよ。', 'I will go home after soccer practice.', null],
  ])('%s in %s (%s) is %s', (word, jp, en, expected) => {
    expect(labelOf(word, jp, en)).toBe(expected)
  })
})

describe('judge (rule 3)', () => {
  it('drops a sentence with two Accepted Answers of the Word', () => {
    expect(verdictOf('会う', '会った人にまた会う。', 'I meet again the person that I met.')).toMatchObject({ ok: false, reason: 'contains more than one Accepted Answer of the Word' })
  })

  it('drops a sentence whose Accepted Answer fits more than one Form', () => {
    expect(judge([{ text: '静かなら', forms: ['provisional', 'conditional'] }], '静かなら寝る。')).toEqual({ ok: false, reason: 'the Accepted Answer fits more than one Form' })
  })

  it('drops a sentence whose blank text appears twice, even when findAnswers skipped one copy', () => {
    expect(verdictOf('いい', '「吸ってもいいですか」「はい、いいですよ」', '"May I smoke?" "Yes, go ahead."').ok).toBe(false)
  })
})

describe('readTrust, the native-speaker and quality filter (issue #119)', () => {
  const users = ['jpn\t5\tkenji\t', 'jpn\t4\tsam\t', 'eng\t5\tsam\t']
  const ratings = ['kenji\t10\t1\tx\tx', 'sam\t11\t-1\tx\tx', 'sam\t12\t0\tx\tx']

  it('trusts a sentence only when a native Japanese speaker owns it and no user marks it as not OK', async () => {
    const trust = await readTrust(users, ratings)
    expect(trust.reason({ id: 10, user: 'kenji' })).toBeNull()
    expect(trust.reason({ id: 10, user: 'sam' })).toBe(DISTRUST.native)
    expect(trust.reason({ id: 11, user: 'kenji' })).toBe(DISTRUST.notOk)
    expect(trust.reason({ id: 12, user: 'kenji' })).toBeNull()
  })

  it('stops with a clear message when the export lacks the user-language or the quality data', async () => {
    await expect(readTrust([], ratings)).rejects.toThrow(/user-language data/)
    await expect(readTrust(users, [])).rejects.toThrow(/quality data/)
  })
})
