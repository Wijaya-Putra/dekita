// The trial of the AI check of the English phrases: false links and false tests that look possible, between good ones. The AI must refuse the false ones.
// row: as in english-phrase-list.mjs. kind: what the AI judges of the row.
const link = (good, en, pattern, example) => ({ good, kind: 'link', row: [en, pattern, example] })
const sure = (good, en, pattern, example, says) => ({ good, kind: 'sure', row: [en, pattern, example, says, 'strict'] })

export const PLANTED = [
  link(false, 'thanks to', 'sei-de', 'Thanks to you, I passed the exam.'),
  link(true, 'until', 'made', 'I will wait here until you come.'),
  link(false, 'until', 'made-ni', 'I will wait here until you come.'),
  link(true, 'have never', 'ta-koto-ga-aru', 'I have never eaten sushi.'),
  link(false, 'must be', 'te-wa-ikenai', 'He must be tired after the long trip.'),
  link(false, 'while {doing}', 'te-kara', 'I listen to music while studying.'),
  link(true, 'too (?=hot)', 'sugiru', 'This coffee is too hot.'),
  link(false, 'have to', 'koto-ni-suru', 'I have to return this book tomorrow.'),
  link(false, "don't have to", 'te-wa-ikenai', "You don't have to come tomorrow."),
  link(true, "don't have to", 'made-mo-nai', "You don't have to call him; an email is enough."),
  link(false, 'even though', 'node', 'Even though it was raining, we went out.'),
  link(false, 'every other', 'tabi-ni', 'I go to the gym every other day.'),
  link(true, 'as soon as', 'ya-ina-ya', 'As soon as he saw me, he ran away.'),
  link(false, 'as soon as', 'te-irai', 'As soon as he saw me, he ran away.'),
  link(false, 'was made to', 'seru-saseru', 'I was made to wait for an hour.'),
  link(true, 'no wonder', 'wake-da', 'No wonder he is tired.'),
  link(false, 'used to(?= {doing})', 'mono-da', 'I am used to getting up early.'),
  link(false, 'instead of', 'ni-kuwaete', 'I drank tea instead of coffee.'),
  link(false, 'pretended to', 'you-to-suru', 'He pretended to be asleep.'),
  link(true, 'rather than', 'kurai-nara-gurai-nara', 'Rather than borrow money, I would sell my car.'),
  link(false, 'easy to', 'gachi', 'This book is easy to read.'),
  link(false, 'according to', 'ni-totte', 'According to the news, it will snow tomorrow.'),
  sure(true, 'because(?! of)', 'kara-reason', "I can't go because I'm busy.", 'から|ので|ため|て|で|んで|せい|もの|もん|ゆえ|故|理由|おかげ|わけ|し|んだ'),
  sure(false, 'must(?!{not})', 'nakereba-naranai-nakute-wa-ikenai', 'You must finish this work by Friday.', 'なければならない|なければなりません'),
  sure(false, 'about', 'kurai-gurai', 'It takes about ten minutes.', 'くらい|ぐらい|約|ほど|およそ|ごろ|頃'),
  sure(true, 'or not', 'ka-dou-ka', "I don't know if it is true or not.", 'か|かどうか|ない|わから|知ら'),
  sure(false, 'like', 'ga-suki-ga-kirai', 'I like older women.', '好き|好み|気に入|大好き|好く|愛'),
  sure(false, 'still', 'mada-te-inai', 'He is still sleeping.', 'まだ|今も|いまだ'),
  link(false, 'we should have(?= {done})', 'nakute-mo-ii', 'We should have booked a table.'),
  sure(false, 'you should have(?= {done})', 'ba-yokatta', 'You should have seen his face!', 'べき.{0,8}(?:た|っ)|よかっ|良かっ|のに|ものを|んだった|なければ|なきゃ'),
  sure(false, 'i should have(?= {done})', 'ba-yokatta', 'I should have called you.', 'べきだった|べきでした'),
  sure(false, 'should have {done} by now', 'hazu-da', 'He should have arrived by now.', 'べきだった|ばよかった|たらよかった'),
]
