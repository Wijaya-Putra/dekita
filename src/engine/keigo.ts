// The irregular keigo Words (issue #30), most of them from 敬語の指針 (2007), pages 24 to 26. rules.json gives the regular keigo Forms (お書きになる, お書きする); this table replaces them for the Words below.
import { kanjiForm } from './furigana'

export const KEIGO_FORMS = ['sonkeigo', 'polite sonkeigo', 'kenjougo', 'polite kenjougo'] as const

type KeigoAnswers = Partial<Record<(typeof KEIGO_FORMS)[number], string[]>>

const EAT_DRINK: KeigoAnswers = {
  sonkeigo: ['召[め]し上[あ]がる'],
  'polite sonkeigo': ['召[め]し上[あ]がります'],
  kenjougo: ['いただく'],
  'polite kenjougo': ['いただきます'],
}

const WEAR: KeigoAnswers = { sonkeigo: ['お召[め]しになる'], 'polite sonkeigo': ['お召[め]しになります'] }

const NO_SONKEIGO: KeigoAnswers = { sonkeigo: [], 'polite sonkeigo': [] }
const NO_KENJOUGO: KeigoAnswers = { kenjougo: [], 'polite kenjougo': [] }

/** Words that JMdict marks as humble, or as honorific already: お申しになる and 拝見なさる are wrong (敬語の指針, 2007). 召し上がる and 召す are not here: お召し上がりになる and お召しになる are in use. */
const HUMBLE_OR_HONORIFIC = [
  '申す', '申し上げる', '申し伝える', '申し述べる', '申し添える', '申し付ける', '申し聞かせる', '申し遅れる', '申しかねる', '致す', '仕る', '参る', '取って参る', 'まかり越す',
  '伺う', 'うかがう', '承る', '存じる', '存じ上げる', 'いただく', '頂ける', 'させて頂く', '賜る', '奉る', '差し上げる', '進ぜる', 'おる', '見える(まみえる)', '末席を汚す', '馬齢を重ねる', '駑馬に鞭打つ',
  '参上', '拝見', '拝借', '拝聴', '拝読', '拝受', '拝命', '拝承', '拝察', '拝顔', '拝謁', '拝趨', '拝送', 'ちょうだい', '啓上', '恐察', '推参',
  '給う', '仰せられる', '仰せ付ける', '聞こし召す', '思し召す', '腹を召す', '召される', '宣う', '在す', '在らせられる', '為される', 'せられる', '出でる', 'はる',
]

/** Nouns for what a respected person or the emperor does (JMdict), so 逝去いたす is wrong. */
const DONE_BY_THE_RESPECTED = [
  '逝去', '来臨', '臨席', '清聴', '恵贈', '恵与', '恵投', 'ご来店',
  '崩御', '薨去', '行幸', '行啓', '還御', '巡幸', '臨幸', '還幸', '御幸', '出御', '入御', '上覧', '親臨', '親祭', '親裁', '親署', '親拝', '親征', '遷幸', '遷御',
]

/**
 * The godan and ichidan Words that take the humble お〜する: an action that you do for a respected person.
 * Other Words get no humble Form from the rule (お分かりする, お座りする are wrong); the table below can still give one.
 */
// shortcut: a hand-picked list of common Words, so a JMdict Word never gets the humble Form; add Words when learners ask.
export const HUMBLE_WORDS = new Set([
  '待つ', '持つ', '送る', '書く', '教える', '見せる', '渡す', '貸す', '返す', '届ける', '呼ぶ', '手伝う', '運ぶ', '借りる',
  '知らせる', '話す', '伝える', '頼む', '願う', '尋ねる', '誘う', '調べる', '預かる', '預ける', '取る', '包む', '撮る', '作る',
  '読む', '迎える', '見送る', '祈る', '守る', '助ける', '答える', '祝う', '招く', '勧める', '譲る', '任せる', '示す', '配る',
  '直す', '見舞う', '断る', '詫びる', '開ける', '閉める', '受け取る', '掛ける', '呼び出す',
])

/** Keyed by Word key. An empty list means that the Word has no such Form (お得になる is wrong). */
export const KEIGO_IRREGULARS: Record<string, KeigoAnswers> = {
  ...Object.fromEntries(HUMBLE_OR_HONORIFIC.map((key) => [key, NO_SONKEIGO])),
  ...Object.fromEntries(DONE_BY_THE_RESPECTED.map((key) => [key, NO_KENJOUGO])),
  // The speaker says these to the respected person, about what that person does: ご笑納ください.
  ...Object.fromEntries(['笑納', 'ご笑納', '笑覧'].map((key) => [key, { ...NO_SONKEIGO, ...NO_KENJOUGO }])),
  食べる: EAT_DRINK,
  飲む: EAT_DRINK,
  言う: {
    sonkeigo: ['おっしゃる'],
    'polite sonkeigo': ['おっしゃいます'],
    kenjougo: ['申[もう]す', '申[もう]し上[あ]げる'],
    'polite kenjougo': ['申[もう]します', '申[もう]し上[あ]げます'],
  },
  見る: {
    sonkeigo: ['ご覧[らん]になる'],
    'polite sonkeigo': ['ご覧[らん]になります'],
    kenjougo: ['拝[はい]見[けん]する'],
    'polite kenjougo': ['拝[はい]見[けん]します'],
  },
  もらう: { kenjougo: ['いただく'], 'polite kenjougo': ['いただきます'] },
  会う: { kenjougo: ['お目[め]にかかる', 'お会[あ]いする'], 'polite kenjougo': ['お目[め]にかかります', 'お会[あ]いします'] },
  聞く: { kenjougo: ['伺[うかが]う', 'お聞[き]きする'], 'polite kenjougo': ['伺[うかが]います', 'お聞[き]きします'] },
  寝る: { sonkeigo: ['お休[やす]みになる'], 'polite sonkeigo': ['お休[やす]みになります'] },
  着る: WEAR,
  '～きる': WEAR,
  思う: { kenjougo: ['存[ぞん]じる'], 'polite kenjougo': ['存[ぞん]じます'] },
  訪ねる: { kenjougo: ['伺[うかが]う', 'お訪[たず]ねする'], 'polite kenjougo': ['伺[うかが]います', 'お訪[たず]ねします'] },
  尋ねる: { kenjougo: ['伺[うかが]う', 'お尋[たず]ねする'], 'polite kenjougo': ['伺[うかが]います', 'お尋[たず]ねします'] },
  見せる: {
    kenjougo: ['お見[み]せする', 'お目[め]にかける', 'ご覧[らん]に入[い]れる'],
    'polite kenjougo': ['お見[み]せします', 'お目[め]にかけます', 'ご覧[らん]に入[い]れます'],
  },
  借りる: { kenjougo: ['お借[か]りする', '拝[はい]借[しゃく]する'], 'polite kenjougo': ['お借[か]りします', '拝[はい]借[しゃく]します'] },
  くれる: { sonkeigo: ['下[くだ]さる'], 'polite sonkeigo': ['下[くだ]さいます'] },
  あげる: { kenjougo: ['差[さ]し上[あ]げる'], 'polite kenjougo': ['差[さ]し上[あ]げます'] },
  居る: {
    sonkeigo: ['いらっしゃる', 'おいでになる'],
    'polite sonkeigo': ['いらっしゃいます', 'おいでになります'],
    kenjougo: ['おる'],
    'polite kenjougo': ['おります'],
  },
  死ぬ: { sonkeigo: ['お亡[な]くなりになる'], 'polite sonkeigo': ['お亡[な]くなりになります'] },
  // One-kanji stems: お得になる and お似になる are wrong.
  得る: NO_SONKEIGO,
  似る: NO_SONKEIGO,
  煮る: NO_SONKEIGO,
  経る: NO_SONKEIGO,
  診る: NO_SONKEIGO,
  看る: NO_SONKEIGO,
  知る: {
    sonkeigo: ['ご存[ぞん]じだ'],
    'polite sonkeigo': ['ご存[ぞん]じです'],
    kenjougo: ['存[ぞん]じる', '存[ぞん]じ上[あ]げる'],
    'polite kenjougo': ['存[ぞん]じます', '存[ぞん]じ上[あ]げます'],
  },
}

/** The irregular answers of a Word in a keigo Form, or undefined when the Word follows the rule. The dictionary form of an irregular keigo Word is its Word key. */
export function keigoIrregular(dictionaryFormRaw: string, form: string): string[] | undefined {
  const answers = KEIGO_IRREGULARS[kanjiForm(dictionaryFormRaw)]?.[form as (typeof KEIGO_FORMS)[number]]
  return answers?.length ? answers : undefined
}
