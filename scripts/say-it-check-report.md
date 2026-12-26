# Say It: the AI check of the questions

Written by scripts/say-it-check.mjs. Do not edit by hand. The number of questions for each Grammar Pattern is in [say-it-report.md](say-it-report.md).

## The random sample, and the decision

The rule was written before the first result: all questions need the check when more than 2% of the sample fail, or more than 5% of one JLPT Level. 33 of 350 random questions failed (9.4%), judged by opus. **So all questions need the check.**

| Level | Checked | Failed | |
|---|---|---|---|
| N5 | 70 | 9 | 12.9% |
| N4 | 70 | 7 | 10.0% |
| N3 | 70 | 9 | 12.9% |
| N2 | 70 | 2 | 2.9% |
| N1 | 70 | 6 | 8.6% |

Faults of the sample; a question can have more than one: pattern 14, english 8, words 7, reading 5, style 2, unsuitable 2, japanese 1.

## All results

The questions of the site now: 7356. Passed: 314. Not checked: 7042. Failed and still there: 0.

Checked in all, with those that a later build changed or left out: 350. Failed: 33. By fault: pattern 14, english 8, words 7, reading 5, unsuitable 2, style 2, japanese 1.

The AI checks the Japanese, the English, the readings, the Target Pattern, the style, the main words, and if the sentence suits every learner. It does not see the other known translations that a reply may match. No native speaker checked its verdicts.

## Questions that failed

The build leaves these out.

| Grammar Pattern and Tatoeba ID | Fault | Reason |
|---|---|---|
| chuu-juu 11878770 | pattern, unsuitable | The 中 in 中毒 is part of the word for addiction, not the suffix 〜中, and the sentence is a negative stereotype of a whole people. |
| darake 8901604 | unsuitable | It describes a man beating a woman until she is covered in bruises. |
| deshita 142999 | reading | 後 in the weather phrase 晴れ後曇り is read のち, not ご. |
| kara-to-itte 145287 | words | 限る in とは限らない means to be necessarily so, not to be best. |
| ki-ga-suru 9699402 | reading | 日本通 (Japan expert) is read にほんつう, not にほんどおり. |
| koto-ni-natte-iru 2121419 | pattern | 面倒なことになっている means 'have ended up in a troublesome situation', not the arrangement or rule pattern 〜ことになっている. |
| ku-nai-katta-ku-nakatta 125689 | english | The Japanese says "please make it so that it doesn't hurt", which a learner could not reach from "Please be gentle". |
| masen 10193299 | english, pattern, style | すみません is a set apology rather than a 'do not' negative, it is polite rather than casual, and the Japanese says nothing about asking questions. |
| masen-ka 171059 | reading | The words are 今夜(こんや) and 遊(あそ)び, but the readings wrongly split them as 今(こん) and 夜遊(よあそ)び. |
| mashita 227089 | english | お邪魔しました is a leave-taking phrase meaning "sorry to have intruded", so a learner could not reach it from "Thank you very much for your hospitality". |
| mono-da 10675374 | pattern | もの here is a plain noun referring to the rumor (a groundless one), not the ものだ of natural truth, nostalgia or deep feeling. |
| mono-no 198491 | words | 進む is glossed "to go forward", but here it is part of the idiom 気が進まない, "to not feel like it". |
| nai 10276739 | pattern | じゃない here negates the pronoun これ (is not), not a verb (do not; will not). |
| nai 2432348 | pattern | The ない in 危ない is part of the i-adjective itself, not the plain negative of a verb. |
| nari-ni-nari-no 10329997 | pattern | 言いなりになる is a set noun meaning doing as one is told, not 〜なりに 'in one's own way'. |
| ni-kagiru 10838458 | english | "a ice cold beer" is incorrect English and should be "an ice-cold beer". |
| ni-kakotsukete 3598515 | english | The English leaves out the idea of using things as a pretext (にかこつけて), so a learner could not reach this Japanese. |
| ni-suru 11668622 | reading, pattern | 細切り is read ほそぎり, and にします here means 'make into (strips)', not 'decide on' or 'choose'. |
| shika-nai-no-choice 4865464 | japanese, words | 選挙を通った独裁者 wrongly says a dictator who passed an election instead of 選挙を通して (by means of elections), and 通る does not mean to use. |
| sou-da-appearance 190685 | english | The Japanese says it looks like a shower is coming and never mentions the sky, so a learner could not reach it from this English. |
| sou-da-appearance 80188 | english | 面白そうな means it sounds or looks interesting, but the English flatly says it is interesting. |
| te-iku 187853 | pattern, english | いった here is 言った (said), not 〜ていく, and the Japanese asks "What did you say?" rather than stating "I didn't hear". |
| te-kureru 2419784 | words | 取る here means to take or pass, not "to give"; the giving sense comes from くれる. |
| te-reason 126671 | style | The sentence is labelled casual but ends in the polite form すみません. |
| to-shite 2242022 | pattern | 唖然として is the adverbial/たる-adjective form in 唖然としている ('be dumbfounded'), not 〜として meaning 'as; in the role of'. |
| to-shite 9671255 | pattern | 必要としている is the verb 必要とする ('to need') in its ている form, not 〜として meaning 'as; in the role of'. |
| to-wa 121126 | pattern | とは here is the quotative と plus contrastive は with 思わなかった, not the sentence-ending とは of surprise. |
| to-wa 8724716 | pattern | This is just quotative と plus contrastive は with a negated 思う, with no surprise as in the N1 とは. |
| tokoro-datta 108681 | words | ひかれる here means to be run over (轢かれる), not to be charmed by. |
| wa 83293 | words | 勉強 here means study or school work, not 'working hard'. |
| you-ga-you-to 10982659 | reading | 何と言われようと is read なんと, not なにと. |
| you-ga-you-to 9941997 | words | 言う is glossed "to go", but it means "to say". |
| you-ni 2158889 | pattern | やめるように言う is an indirect command (tell someone to do), not ように of purpose. |
