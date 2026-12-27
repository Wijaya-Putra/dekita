// English words that have more than one meaning in the same place of a sentence, with the Japanese for each (issue #223).
// Every Japanese word here is in the site's Words or JMdict nouns, with the English as a gloss: meanings.test.ts checks it. The short texts say what tells them apart.
// A pair of near synonyms (綺麗 and 美しい) is one meaning, with the second in `also`.

export interface Meaning {
  /** A Word in its dictionary form, or a noun or an adverb. A Word can have a lead: 置いて and くる. */
  ja: string
  /** What the English word means here, in a few words. */
  en: string
  /** What the translator can write for the same meaning. */
  also?: string[]
  /** The Particle of the person or thing that the English verb acts on. */
  takes?: 'を' | 'に' | 'と'
  /** The site knows this meaning when the translator chose it, but does not offer it: it is wrong here. */
  mistake?: true
  /** The chip shows it with the next word: “quite old”. */
  example?: true
  /** A person or an animal takes いる, a thing ある. */
  alive?: boolean
}

export interface Choice {
  /** The English word, and its other forms when they are not regular. */
  word: string
  forms?: string[]
  as: 'verb' | 'noun' | 'adjective' | 'that'
  /** What must stand before and after the word in the English, or must not. The text is in small letters. */
  before?: RegExp
  after?: RegExp
  notBefore?: RegExp
  notAfter?: RegExp
  /** The whole sentence must not have this. */
  not?: RegExp
  /** The Japanese must not have this, because it tells the meaning already or does not fit the others. */
  notJapanese?: RegExp
  meanings: Meaning[]
}

/** Adjectives that can be “pretty ~”: pretty old, pretty hard. With a noun after them, both readings are possible. */
const ADJECTIVE = '(?:old|young|big|small|tall|short|long|large|little|good|bad|new|cheap|expensive|hot|cold|warm|cool|hard|easy|difficult|strong|weak|dark|light|heavy|fast|slow|quiet|loud|busy|clean|dirty|high|low|deep|thin|thick|fat|rich|poor|smart|strange|funny|nice|sweet|happy|sad|tired|boring|interesting|serious|popular|famous|important|similar|different|common|rare|simple|safe|dangerous|modern|traditional|expensive|well|much|sure|soon|often|bright|wide|narrow|\\w{3,}(?:er|ous|ful|ive|ing|ed))'
const PERSON = '(?:man|men|woman|women|guy|boy|girl|person|people|child|children|kid|kids|lady|student|teacher|friend|old man|old woman|family|families)'
/** The end of the clause: nothing more that would tell the meaning. */
const OVER = /^\s*(?:$|[.!?,;]|(?:yesterday|today|tonight|tomorrow|now|again|here|too|and|but|so|last \w+|this \w+)\b)/
const HE_IS = /\b(?:he|she|\w+ (?:brother|sister|father|mother|boss|teacher|friend|son|daughter|husband|wife|uncle|aunt|neighbor|dog|cat))(?: is|'s| was| looks| seems)(?: a| an| very| so| really| not| always)*$/
/** 寒く見える is no natural Japanese for “looks cold”. */
const IS_ONLY = new RegExp(HE_IS.source.replace(/\| looks\| seems/, ''))
const WHOSE = "(?:my|his|her|our|their|your|the|a|this|that|\\w+'s)"

export const CHOICES: Choice[] = [
  // ---- Adjectives ----
  {
    word: 'pretty',
    as: 'adjective',
    after: new RegExp(`^ ${ADJECTIVE} (?!and\\b|but\\b|yesterday|today|for\\b|to\\b|in\\b|at\\b|on\\b|when\\b|because\\b|that\\b|now\\b|here\\b|so\\b|than\\b)[a-z]+`),
    before: /\b(?:a|an|the|some|two|three|many|with|like|likes|liked|love|loves|loved|prefer|prefers|want|wants|see|saw|met|know|knows|have|has|had|those|these|of|about|are|were)$/,
    not: /\b(?:is|was|are|were|feels?|looks?|seems?) pretty\b/,
    meanings: [{ ja: '綺麗だ', en: 'beautiful', also: ['美しい', '素敵だ'] }, { ja: '可愛い', en: 'cute', also: ['可愛らしい'] }, { ja: 'かなり', en: 'quite', example: true, also: ['とても', '結構', 'なかなか', 'すごく', '非常に', 'ずいぶん'] }],
  },
  {
    word: 'pretty',
    as: 'adjective',
    notAfter: new RegExp(`^ ${ADJECTIVE}\\b`),
    meanings: [{ ja: '綺麗だ', en: 'beautiful', also: ['美しい', '素敵だ'] }, { ja: '可愛い', en: 'cute', also: ['可愛らしい'] }],
  },
  {
    word: 'hot',
    as: 'adjective',
    before: /\b(?:soup|food|curry|sauce|dish|noodles?|ramen|meal|pizza|stew|this|that|it)(?: is|'s| was| are| looks)(?: very| so| too| really)*$/,
    after: OVER,
    not: /\b(?:today|yesterday|tomorrow|tonight|outside|summer|weather|room|morning|night|day)\b/,
    meanings: [{ ja: '熱い', en: 'very warm to touch' }, { ja: '辛い', en: 'spicy' }],
  },
  { word: 'cold', as: 'adjective', before: IS_ONLY, after: OVER, not: /\b(?:dog|cat|outside|winter|today|night|tonight)\b/, meanings: [{ ja: '寒い', en: 'feels the cold' }, { ja: '冷たい', en: 'not kind' }] },
  { word: 'happy', as: 'adjective', before: /\bi(?:'m| am| was| feel| felt)(?: very| so| really)*$/, after: OVER, meanings: [{ ja: '嬉しい', en: 'glad about something' }, { ja: '幸せだ', en: 'happy with your life' }] },
  { word: 'poor', as: 'adjective', after: new RegExp(`^ (?:old |little |young )?${PERSON}\\b`), meanings: [{ ja: '貧しい', en: 'without money', also: ['貧乏だ'] }, { ja: 'かわいそうだ', en: 'unlucky; you feel sorry' }] },
  { word: 'strong', as: 'adjective', before: /\b(?:coffee|tea)(?: is| was|'s)(?: very| so| too| really)*$/, meanings: [{ ja: '濃い', en: 'strong in taste' }, { ja: '強い', en: 'powerful', mistake: true }] },
  { word: 'quiet', as: 'adjective', before: HE_IS, after: new RegExp(`^(?: ${PERSON}\\b.*|${OVER.source.slice(1)})`), not: /\b(?:today|now|yesterday|tonight)\b/, meanings: [{ ja: '静かだ', en: 'makes no noise' }, { ja: '無口だ', en: 'does not talk much' }] },
  { word: 'quiet', as: 'adjective', after: new RegExp(`^ ${PERSON}\\b`), meanings: [{ ja: '静かだ', en: 'makes no noise' }, { ja: '無口だ', en: 'does not talk much' }] },
  { word: 'hard', as: 'adjective', before: /\b(?:this|that|it)(?: is|'s| was| looks)(?: very| so| too| really)*$/, after: OVER, meanings: [{ ja: '難しい', en: 'difficult' }, { ja: '硬い', en: 'not soft' }] },
  { word: 'hard', as: 'adjective', before: /\b(?:job|work|life)(?: is|'s| was)(?: very| so| too| really)*$/, after: OVER, meanings: [{ ja: '大変だ', en: 'takes a lot of effort', also: ['厳しい'] }, { ja: '難しい', en: 'difficult' }] },
  { word: 'light', as: 'adjective', before: /\b(?:room|kitchen|house|sky|office|apartment)(?: is| was|'s)(?: very| so| too| really| still)*$/, meanings: [{ ja: '明るい', en: 'not dark' }, { ja: '軽い', en: 'not heavy', mistake: true }] },
  { word: 'light', as: 'adjective', before: /\b(?:it)(?: is| was|'s)(?: very| so| too| really| still)*$/, after: OVER, meanings: [{ ja: '軽い', en: 'not heavy' }, { ja: '明るい', en: 'not dark' }] },
  { word: 'funny', as: 'adjective', before: /\b(?:he|she|this|that|it)(?: is|'s| was)(?: very| so| really| a)*$/, after: new RegExp(`^(?: ${PERSON}\\b.*|${OVER.source.slice(1)})`), meanings: [{ ja: '面白い', en: 'makes you laugh', also: ['おかしい'] }, { ja: '変だ', en: 'strange' }] },
  { word: 'funny', as: 'adjective', before: /\b(?:a|the|this|that|his|her|some)$/, after: /^ (?:picture|photo|face|name|hat|voice|sign|dance|walk|story|movie|video|man|woman|guy|boy|girl)\b/, meanings: [{ ja: '面白い', en: 'makes you laugh', also: ['おかしい'] }, { ja: '変だ', en: 'strange' }] },
  { word: 'old', as: 'adjective', after: /^ (?:teacher|boss|student|classmate|neighbor|coach|doctor)\b/, meanings: [{ ja: '昔の', en: 'from the past', also: ['元の', '以前の', 'かつての', '前の'] }, { ja: '年配の', en: 'not young', also: ['高齢の'] }] },
  { word: 'nice', as: 'adjective', after: new RegExp(`^ ${PERSON}\\b`), meanings: [{ ja: 'いい', en: 'good', also: ['良い'] }, { ja: '優しい', en: 'kind', also: ['親切だ'] }, { ja: '素敵だ', en: 'attractive; lovely' }] },
  { word: 'sweet', as: 'adjective', after: new RegExp(`^ ${PERSON}\\b`), meanings: [{ ja: '優しい', en: 'kind' }, { ja: '可愛い', en: 'cute' }, { ja: '甘い', en: 'like sugar', mistake: true }] },
  { word: 'sweet', as: 'adjective', after: /^ (?:voice|smile)\b/, meanings: [{ ja: '優しい', en: 'gentle' }, { ja: '可愛い', en: 'cute' }, { ja: '甘い', en: 'soft, like sugar' }] },
  { word: 'sweet', as: 'adjective', before: HE_IS, after: OVER, meanings: [{ ja: '優しい', en: 'kind' }, { ja: '可愛い', en: 'cute' }, { ja: '甘い', en: 'like sugar', mistake: true }] },
  { word: 'free', as: 'adjective', before: /\b(?:are you|i am|i'm|is (?:he|she)|(?:he|she|we|they)(?: is| are|'s|'re)|(?:will|'ll) be)$/, after: /^(?: on \w+| this \w+| tomorrow| today| tonight| now| next \w+| after \w+| at \w+)/, meanings: [{ ja: '暇だ', en: 'has time' }, { ja: '自由だ', en: 'can do what you want', mistake: true }] },
  { word: 'free', as: 'adjective', before: /\b(?:are you|i am|i'm|is (?:he|she)|(?:he|she|we|they)(?: is| are|'s|'re))(?: finally)?$/, after: /^\s*(?:$|[.!?])/, meanings: [{ ja: '暇だ', en: 'has time' }, { ja: '自由だ', en: 'can do what you want' }] },
  { word: 'cheap', as: 'adjective', after: /^ (?:watch|bag|dress|suit|shirt|car|ring|clothes|shoes|furniture|necklace|jacket|coat)\b/, not: /\b(?:want|need|looking for|find)\b/, meanings: [{ ja: '安い', en: 'costs little' }, { ja: '安っぽい', en: 'looks low in quality' }] },
  { word: 'serious', as: 'adjective', before: HE_IS, after: new RegExp(`^(?: ${PERSON}\\b.*|${OVER.source.slice(1)})`), not: /\ba serious\b/, meanings: [{ ja: '真面目だ', en: 'works hard; not playful' }, { ja: '本気だ', en: 'means it; not joking' }] },
  { word: 'great', as: 'adjective', after: /^ (?:man|men|woman|women|person|people|leader|teacher|writer|artist|scientist|singer|player|king)\b/, meanings: [{ ja: '偉大だ', en: 'important in history' }, { ja: '素晴らしい', en: 'wonderful' }, { ja: '凄い', en: 'amazing' }] },
  { word: 'fine', as: 'adjective', before: /\b(?:i am|i'm|he is|he's|she is|she's|\w+ (?:mother|father|son|daughter|brother|sister|wife|husband) is)$/, after: OVER, meanings: [{ ja: '元気だ', en: 'healthy; well' }, { ja: '大丈夫だ', en: 'all right; no problem' }] },

  // ---- Nouns ----
  { word: 'brother', as: 'noun', before: new RegExp(`${WHOSE}$|\\ba$`), notBefore: /\b(?:older|elder|big|younger|little|twin|step|baby|oldest|youngest|eldest)$/, meanings: [{ ja: '兄', en: 'older brother', also: ['お兄さん', '兄さん', '兄貴'], alive: true }, { ja: '弟', en: 'younger brother', also: ['弟さん'], alive: true }] },
  { word: 'sister', as: 'noun', before: new RegExp(`${WHOSE}$|\\band$`), notBefore: /\b(?:older|elder|big|younger|little|twin|step|baby|oldest|youngest|eldest)$/, meanings: [{ ja: '姉', en: 'older sister', also: ['お姉さん', '姉さん'], alive: true }, { ja: '妹', en: 'younger sister', also: ['妹さん'], alive: true }] },
  { word: 'picture', as: 'noun', not: /\b(?:tak(?:e|es|ing|en)|took|draw\w*|drew|paint\w*|camera|phone|post\w*)\b|picture book/, notJapanese: /[撮描]/, meanings: [{ ja: '写真', en: 'photo' }, { ja: '絵', en: 'drawing or painting' }] },
  { word: 'rice', as: 'noun', not: /\b(?:eat\w*|ate|buy\w*|bought|sell\w*|sold|bowl|fried|grow\w*|field\w*|bag|kilo\w*|farmer\w*|cooker|wash\w*|ready|delicious|hot|warm|dinner|lunch|breakfast|cold)\b/, meanings: [{ ja: 'ご飯', en: 'cooked rice' }, { ja: '米', en: 'uncooked rice; the plant', also: ['お米'] }] },
  { word: 'tea', as: 'noun', notBefore: /\b(?:green|black|barley|milk|iced|herbal|english|ice|oolong|japanese)$/, notAfter: /^ (?:ceremony|leaves|cup|house|pot|shop|bag)/, meanings: [{ ja: 'お茶', en: 'green tea, or any tea' }, { ja: '紅茶', en: 'black tea' }] },
  { word: 'game', as: 'noun', before: /\b(?:the|this|that|a)$/, not: /\b(?:computer|video|online|board|card|baseball|soccer|football|basketball|tennis|stadium|team|players?|smartphone|console|buy|bought|sell|cancel\w*|rain\w*)\b/, meanings: [{ ja: '試合', en: 'sports match' }, { ja: 'ゲーム', en: 'video game or board game' }] },
  { word: 'paper', as: 'noun', before: /\bread(?:s|ing)? (?:the|a|this|that|my|his|her)$/, meanings: [{ ja: '新聞', en: 'newspaper' }, { ja: '論文', en: 'academic article' }, { ja: '紙', en: 'a sheet to write on', mistake: true }] },
  { word: 'class', as: 'noun', before: /\b(?:the|this|my|our|his|her|that)$/, after: /^ (?:is|was) (?!over|cancel|at\b|on\b|from\b|start|begin)/, meanings: [{ ja: '授業', en: 'lesson' }, { ja: 'クラス', en: 'group of students' }] },
  { word: 'country', as: 'noun', before: /\b(?:in|to) the$/, after: /^\s*(?:$|[.!?,])/, meanings: [{ ja: '田舎', en: 'away from the city' }, { ja: '国', en: 'nation', also: ['その国', 'この国'] }] },
  { word: 'interview', as: 'noun', before: /\b(?:an|the|his|her|my)$/, notBefore: /\bjob$/, not: /\b(?:job|tv|television|magazine|newspaper|reporter|company)\b/, meanings: [{ ja: '面接', en: 'for a job or a school' }, { ja: 'インタビュー', en: 'questions from a reporter' }] },
  { word: 'student', as: 'noun', notBefore: /\b(?:university|college|school|exchange|elementary|medical|graduate|foreign|international)$/, not: /\b(?:university|college|school|professor|kindergarten|pupils?)\b/, meanings: [{ ja: '学生', en: 'at a university or college', alive: true }, { ja: '生徒', en: 'at a school', alive: true }] },
  { word: 'apartment', as: 'noun', notAfter: /^ building/, meanings: [{ ja: 'アパート', en: 'in a small, simple building' }, { ja: 'マンション', en: 'in a large concrete building' }] },
  { word: 'glasses', forms: ['glasses'], as: 'noun', before: /\bthe$/, not: /\b(?:wear\w*|wore|put on|take off|took off|read|see|eyes?|wine|beer|broke|broken|break)\b/, notJapanese: /[壊割]/, meanings: [{ ja: '眼鏡', en: 'for your eyes', also: ['メガネ', 'めがね'] }, { ja: 'グラス', en: 'for drinks', also: ['コップ'] }] },
  { word: 'dishes', forms: ['dishes'], as: 'noun', before: /\b(?:the|these|those)$/, after: /^ (?:is|are|was|were)\b/, not: /\b(?:delicious|wash\w*|cook\w*|dirty|clean|spicy|hot|cold|broken)\b/, meanings: [{ ja: 'お皿', en: 'plates', also: ['皿', '食器'] }, { ja: '料理', en: 'food' }] },
  { word: 'mouse', forms: ['mouse'], as: 'noun', not: /\b(?:computer|laptop|click\w*|wireless|cat|cheese|catch|caught|ran|eat|ate|usb|kitchen|trap)\b/, meanings: [{ ja: 'ネズミ', en: 'small animal', also: ['鼠', 'ねずみ'], alive: true }, { ja: 'マウス', en: 'for a computer', alive: false }] },
  { word: 'chicken', as: 'noun', before: /\b(?:like|love|likes|loves|hate|hates)$/, meanings: [{ ja: '鶏肉', en: 'the meat' }, { ja: '鶏', en: 'the bird', also: ['ニワトリ'] }] },
  { word: 'date', as: 'noun', before: /\b(?:the|our|my)$/, after: /^\s*(?:$|[.!?])/, not: /\b(?:book\w*|birth|check\w*|change|write|wrote|meeting)\b/, meanings: [{ ja: '日付', en: 'day on the calendar' }, { ja: 'デート', en: 'romantic meeting' }] },
  { word: 'letter', as: 'noun', before: /\b(?:this|that|the)$/, not: /\b(?:send|sent|write|wrote|from|got|receiv\w*|mail|post|alphabet|word|capital)\b/, meanings: [{ ja: '手紙', en: 'message on paper' }, { ja: '文字', en: 'a sign such as A or あ' }] },
  { word: 'holiday', as: 'noun', before: /\bis a$/, meanings: [{ ja: '休日', en: 'day off', also: ['休み'] }, { ja: '祝日', en: 'national holiday' }] },
  { word: 'plant', as: 'noun', before: /\b(?:the|this|that|a|big|large|new)$/, not: /\b(?:water\w*|grow\w*|garden|leaf|leaves|flower\w*|power|nuclear|work\w*|car|pot|sun)\b/, meanings: [{ ja: '植物', en: 'a living plant' }, { ja: '工場', en: 'factory' }] },
  { word: 'mail', forms: ['mail'], as: 'noun', before: /\b(?:my|your|the|his|her)$/, not: /\b(?:carrier|box|office|address|computer)\b/, meanings: [{ ja: '郵便', en: 'letters and parcels', also: ['郵便物'] }, { ja: 'メール', en: 'email' }] },
  { word: 'drink', as: 'noun', before: /\b(?:a|some|another)$/, meanings: [{ ja: '飲み物', en: 'something to drink' }, { ja: 'お酒', en: 'alcohol', also: ['酒'] }] },
  { word: 'heart', as: 'noun', before: /\b(?:my|his|her|your)$/, after: /^ (?:hurts?|aches?|is weak|is strong|is bad|stopped)\b/, meanings: [{ ja: '心', en: 'feelings' }, { ja: '心臓', en: 'part of the body' }, { ja: '胸', en: 'chest' }] },
  { word: 'football', as: 'noun', not: /\b(?:american|goal\w*|world cup)\b/, meanings: [{ ja: 'サッカー', en: 'soccer' }, { ja: 'アメリカンフットボール', en: 'the American game', also: ['アメフト'] }] },

  // ---- Verbs: all meanings of one line have the same object in English. ----
  { word: 'return', as: 'verb', notAfter: /^ (?:\w+ )*(?:money|loan|change|shoes|shirt|dress|clothes|jacket|coat)\b| to (?:me|him|her|them|us|you|(?:my|his|her|our|their|the) (?:friend|teacher|owner|library|store|shop|company|boss|neighbor))\b/, meanings: [{ ja: '返す', en: 'to give back', takes: 'を', also: ['返却する'] }, { ja: '戻す', en: 'to put back', takes: 'を' }] },
  { word: 'return', as: 'verb', meanings: [{ ja: '帰る', en: 'to go home', takes: 'に', also: ['帰国する'] }, { ja: '戻る', en: 'to go back to a place', takes: 'に' }] },
  {
    word: 'call',
    as: 'verb',
    before: /\b(?:i|we|he|she|they|you|to|will|'ll|won't|can|can't|cannot|could|couldn't|would|not|please|should|must|did|didn't|don't|let's|and|have|has|had|just|\w+ (?:mother|father|wife|husband|boss|teacher|friend|brother|sister))$|^$/,
    after: /^ (?:me|him|her|them|you|us|(?:my|his|her|your|our|their|the) \w+|a (?:taxi|doctor|friend)|an ambulance)\b/,
    notAfter: /^ (?:me|him|her|them|you|us) (?:a|an|the|by|back|later|at|on|when|from)\b/,
    meanings: [{ ja: '電話する', en: 'to phone', takes: 'に', also: ['電話をかける', '電話をする'] }, { ja: '呼ぶ', en: 'to ask to come', takes: 'を' }],
  },
  { word: 'ask', as: 'verb', after: /^ (?:me|him|her|them|you|us|(?:my|his|her|the|our) \w+)(?=\s*(?:$|[.!?,]| yesterday| again| today| tomorrow| tonight))/, meanings: [{ ja: '聞く', en: 'to ask a question', takes: 'に', also: ['尋ねる', '質問する', '訊く'] }, { ja: '頼む', en: 'to ask for help', takes: 'に', also: ['お願いする'] }] },
  { word: 'fall', forms: ['fell', 'fallen', 'falling', 'falls'], as: 'verb', before: /\b(?:i|he|she|we|they|you|\w+ (?:grandmother|grandfather|mother|father|son|daughter|brother|sister|friend|child|baby)|almost|has|have)$/, after: OVER, meanings: [{ ja: '転ぶ', en: 'to trip', also: ['転倒する'] }, { ja: '落ちる', en: 'to drop from a high place' }, { ja: '倒れる', en: 'to collapse' }] },
  { word: 'move', as: 'verb', notBefore: /\b(?:don't|not|can't|cannot|won't|not to)$/, before: /\b(?:i|he|she|we|they|you|has|have|to|will|'ll)$/, after: /^\s*(?:$|[.!?])/, meanings: [{ ja: '引っ越す', en: 'to go and live somewhere else', also: ['引っ越しする'] }, { ja: '動く', en: 'to change your position' }] },
  { word: 'stop', as: 'verb', before: /\b(?:i|he|she|we|they|you|suddenly|should|must|please|to|will|didn't|and)$|^$/, after: /^\s*(?:$|[.!?])/, not: /\b(?:rain|train|bus|car|clock|music)\b/, meanings: [{ ja: '止まる', en: 'to stand still', also: ['立ち止まる', '停止する'] }, { ja: 'やめる', en: 'to end what you do', also: ['中止する', '辞める'] }] },
  { word: 'leave', forms: ['left', 'leaves', 'leaving'], as: 'verb', after: new RegExp(`^ (?:my|his|her|the|our|their|your) (?:\\w+ )?\\w+ (?:at|on|in) `), notJapanese: /で[^すし]/, meanings: [{ ja: '忘れる', en: 'by accident', takes: 'を', also: ['置き忘れる'] }, { ja: '置いてくる', en: 'on purpose', takes: 'を', also: ['残す', '置いていく', '置く', '置き去りにする'] }] },
  { word: 'leave', forms: ['left', 'leaves', 'leaving'], as: 'verb', before: /\b(?:i|he|she|we|they|already|has|have|had|just|must|should|to|will|'ll|\w+ (?:father|mother|friend|wife|husband|brother|sister|boss))$/, after: /^\s*(?:$|[.!?,]|so early|early|yesterday|already|at \w+|without)/, meanings: [{ ja: '帰る', en: 'to go home' }, { ja: '去る', en: 'to go away', also: ['立ち去る'] }, { ja: '出発する', en: 'to start a trip' }] },
  { word: 'fight', forms: ['fought', 'fights', 'fighting'], as: 'verb', after: /^(?: with \w+(?: \w+)?)?(?: yesterday| again| every day| often| all \w+| all the time| last \w+)?\s*(?:$|[.!?,])/, not: /\b(?:war|army|soldiers?|enemy|country|cancer)\b/, meanings: [{ ja: '戦う', en: 'in a war or a match', takes: 'と', also: ['闘う'] }, { ja: '喧嘩する', en: 'to argue or hit each other', takes: 'と', also: ['けんかする', 'ケンカする'] }] },
  { word: 'save', as: 'verb', after: /^ (?:some |more |enough |a lot of |his |her |my |our |your )?money\b/, notAfter: / money (?:for|to)\b/, meanings: [{ ja: '貯める', en: 'to put money aside', takes: 'を', also: ['貯金する', '溜める', '貯蓄する'] }, { ja: '節約する', en: 'to spend less', takes: 'を' }] },
  { word: 'rent', as: 'verb', after: /^ (?:a|an|the|this|my|his|her|our) (?:\w+ )?(?:room|house|apartment|office)\b/, notAfter: /^ .*\b(?:from|to)\b/, meanings: [{ ja: '借りる', en: 'to pay to use it', takes: 'を', also: ['賃借する'] }, { ja: '貸す', en: 'to let others use it', takes: 'を', also: ['賃貸する'] }] },
  { word: 'see', forms: ['saw', 'seen'], as: 'verb', after: /^ (?:him|her|them|you|(?:my|his|her|our|your) (?:\w+ )?(?:friend|friends|teacher|brother|sister|mother|father|uncle|aunt|boss|cousin|neighbor))(?=\s*(?:$|[.!?,]| yesterday| today| again| last| this| at| in| on))/, meanings: [{ ja: '会う', en: 'to meet and talk', takes: 'に' }, { ja: '見かける', en: 'to notice', takes: 'を', also: ['見掛ける', '見る'] }] },
  { word: 'paint', as: 'verb', after: /^ (?:the|a|his|her|my|our|their|that|this) (?:\w+ )?(?:house|bridge|boat|car|door|chair|fence|tree|building)\b(?! (?:red|blue|white|green|black|yellow|pink|brown))/, meanings: [{ ja: '塗る', en: 'to cover with paint', takes: 'を' }, { ja: '描く', en: 'to make a picture of it', takes: 'を' }] },

  // ---- that ~ ----
  { word: 'that', forms: ['that', 'those'], as: 'that', before: /^$|\b(?:is|are|was|were|like|likes|want|wants|buy|buys|bought|know|knows|see|sees|saw|read|reads|watch|watched|in|on|at|to|of|for|with|from|love|loves|hate|use|used|open|close|take|bring|eat|ate|visit|who is|what is|where is|under|near|think|believe)$/, after: /^ (?!is\b|was\b|are\b|were\b|has\b|have\b|had\b|will\b|can\b|could\b|would\b|should\b|day\b|night\b|time\b|year\b|week\b|month\b|morning\b|way\b|much\b|many\b|i\b|you\b|he\b|she\b|we\b|they\b|it\b|makes\b|made\b|looks\b|sounds\b|means\b|depends\b|happened\b|\w+ly\b)[a-z]+/, meanings: [{ ja: 'その', en: 'near you, or just mentioned', also: ['それらの'] }, { ja: 'あの', en: 'away from both of us', also: ['あれらの'] }] },
]
