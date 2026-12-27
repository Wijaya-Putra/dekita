// English verbs with more than one meaning (issue #223). All meanings of one line have the same object in English. The rules of the list are in meanings.ts.
import { OVER } from './englishPlaces'
import type { Choice } from './meanings'

export const VERBS: Choice[] = [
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
]
