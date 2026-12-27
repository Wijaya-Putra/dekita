// What each Grammar Pattern says, for the hint of Say It (issue #216): the 3 wrong patterns of a hint must not say anything that the sentence says.
// en: English words that can mean the sense. They name too many sentences rather than too few, because a wrong pattern that is correct after all misleads a learner.
// patterns: the slugs of content/grammar/ that have the sense. A pattern can have several.

const words = (text) => text.trim().split(/\s+/)
const sense = (en, patterns) => ({ en: new RegExp(String.raw`\b(?:${en})\b`, 'i'), patterns: words(patterns) })
/** An English sentence that starts with none of these words can be a command: "Open the window." */
const NOT_A_COMMAND =
  /^["“'’]?(?:i|you|he|she|it|we|they|one|this|that|these|those|the|an?|my|your|his|her|its|our|their|there|here|is|isn['’]t|are|aren['’]t|am|was|were|do you|do i|do we|do they|does|did|have you|has|had|can|could|will|would|shall|should|may|might|must|what|whats|who|whose|where|when|why|how|which|if|because|although|though|while|since|as|after|before|in|on|at|by|with|for|from|no|nobody|nothing|everyone|everybody|everything|someone|somebody|something|some|many|most|few|all|both|every|each|any|tom|mary|john|japan|japanese|tokyo|children|people|today|yesterday|tomorrow|last|next)(?:['’](?:s|re|m|ve|ll|d))?\b/i

export const SENSES = {
  ability: sense(
    String.raw`can|can['’]?t|cannot|could|couldn['’]t|able|unable|possible|impossible|possibly|manage[sd]?|know how|speaks?|swims?|good at|enough|no way|hard|difficult`,
    'eru-rareru-potential koto-ga-dekiru uru-enai kaneru you-ga-nai kiru-kirenai you-ni-mo-nai gatai nakanaka-nai beku-mo-nai nai-koto-wa-nai mono-nara ni-taeru-ni-taenai yasui-nikui zurai wake-ga-nai zu-ni-wa-irarenai',
  ),
  permission: sense(
    String.raw`may|can|could|okay|ok|all right|alright|fine|allow(?:s|ed)?|permi\w+|mind|let|lets|free to|good|matter|care`,
    'te-mo-ii te-mo-kamawanai te-mo-sashitsukae-nai sasete-kudasai nakute-mo-ii ba-ii',
  ),
  prohibition: sense(
    String.raw`must|mustn['’]t|may not|can['’]t|cannot|don['’]t|shouldn['’]t|should|never|no|not|forbidden|prohibited|allowed|stop|avoid|without`,
    'te-wa-ikenai na-prohibition naide-kudasai bekarazu-bekarazaru majiki mono-de-wa-nai wake-ni-wa-ikanai beki-da-beki-de-wa-nai te-wa-irarenai dokoro-de-wa-nai',
  ),
  obligation: sense(
    String.raw`must|have to|has to|had to|having to|have got to|gotta|got to|need\w*|necessary|should|ought|supposed|forced?|required?|obliged|choice|duty|better|can['’]t|cannot|can only|only|help`,
    'nakereba-naranai-nakute-wa-ikenai nai-to-ikenai-nakucha zaru-o-enai hoka-nai shika-nai-no-choice o-yogi-naku-sareru zu-ni-wa-sumanai-nai-de-wa-sumanai koto-instruction beki-da-beki-de-wa-nai koto-ni-natte-iru wake-ni-wa-ikanai te-shikaru-beki-da serareru-saserareru te-wa-irarenai mono-da zu-ni-wa-okanai-nai-de-wa-okanai zu-ni-wa-irarenai hou-ga-ii',
  ),
  noNeed: sense(
    String.raw`need\w*|don['’]t have to|doesn['’]t have to|didn['’]t have to|not have to|necessary|unnecessary|without|no use|worth|bother|not|don['’]t|no`,
    'nakute-mo-ii koto-wa-nai made-mo-nai ni-wa-ataranai zu-ni-sumu-naide-sumu zu-tomo',
  ),
  advice: sense(
    String.raw`should\w*|had better|better|ought|why don['’]t|why not|how about|what about|best|must|need|advi[sc]e\w*|recommend\w*|suggest\w*|have to|try|supposed|may as well|might as well`,
    'hou-ga-ii ba-ii tara-dou koto-da beki-da-beki-de-wa-nai ni-koshita-koto-wa-nai ni-kagiru mono-da te-shikaru-beki-da ba-yokatta mono-de-wa-nai de-mo-suggestion',
  ),
  request: sense(
    String.raw`please|could you|would you|can you|will you|won['’]t you|do me|favou?r|mind|ask\w*|tell|told|let me|want you|i['’]d like you|help|give me|i['’]ll have|i['’]ll take|don['’]t|let['’]?s|must|should`,
    'te-kudasai naide-kudasai te-kuremasen-ka-te-itadakemasen-ka nasai e-ro o-kudasai na-prohibition sasete-kudasai te-hoshii you-ni-iu-you-ni-tanomu masen-ka koto-instruction te-kudasaru-te-itadaku tara-dou ni-suru',
  ),
  want: sense(
    String.raw`want\w*|would like|['’]d like|like|love|wish\w*|hope\w*|feel like|felt like|long\w*|eager|dying|desire\w*|prefer\w*|rather|would|wanna|look(?:ing)? forward|need\w*|interested|please|going to|may|if only`,
    'tai te-hoshii ga-hoshii tagaru you-ni-mo-nai masu-you-ni mono-nara te-yamanai te-tamaranai ba-ii ba-yokatta tara-dou',
  ),
  plan: sense(
    String.raw`let['’]?s|let us|shall|will|won['’]t|['’]ll|going to|gonna|intend\w*|intention\w*|mean|meant|plan\w*|decid\w*|decision|scheduled?|think\w* of|thinking about|about to|suppose[ds]?|expect\w*|arranged?|due|make it a rule|rule|why don['’]t we|determined|resolv\w*|would|want\w*|be \w+ing|(?:am|is|are|['’]m|['’]s|['’]re) \w+ing|try|tried|trying`,
    'mashou mashou-ka ou-you tsumori yotei you-to-omou koto-ni-suru koto-ni-naru koto-ni-natte-iru koto-ni-shite-iru mai ni-suru masen-ka you-de-wa-nai-ka you-to-suru you-ni-suru made-da-made-no-koto-da mono-ka de-mo-suggestion n-ga-tame-ni zu-ni-wa-okanai-nai-de-wa-okanai',
  ),
  attempt: sense(
    String.raw`try|tried|trying|tries|attempt\w*|make sure|sure to|effort|taste\w*|test\w*|check\w*|see (?:if|what|how)|go and see|look\w*|ask\w*|visit\w*|about to|careful|be`,
    'te-miru you-to-suru you-ni-suru',
  ),
  experience: sense(String.raw`have|has|had|['’]ve|ever|never|once|before|experience\w*|first time|been|used to|sometimes|times?|occasionally`, 'ta-koto-ga-aru koto-ga-aru buri te-hajimete'),
  yet: sense(String.raw`already|yet|still|by now|have|has|had|['’]ve|just`, 'mou-ta mada-te-inai ta-bakari'),
  passive: sense(String.raw`be|is|are|am|was|were|been|being|gets?|got|had|have|by|['’](?:s|re|m)`, 'reru-rareru-passive serareru-saserareru ni-yotte-ni-yoru te-aru o-yogi-naku-sareru'),
  causative: sense(String.raw`ma[dk]e[s]?|making|let|lets|letting|allow\w*|forced?|have|has|had|gets?|got|cause[ds]?|permi\w+|keep|kept|leave|left|ask\w*|\w+en(?:s|ed)?|surpris\w+|worr\w+|disappoint\w+`, 'seru-saseru serareru-saserareru sasete-kudasai ku-suru-ni-suru zu-ni-wa-okanai-nai-de-wa-okanai'),
  favour: sense(
    String.raw`me|us|him|her|them|you|for|help\w*|gives?|gave|given|giving|received?|got|get|had|have|show\w*|teach\w*|taught|kind\w*|thank\w*|let|please|lend|lent|ask\w*|presents?|gifts?`,
    'ageru-kureru-morau te-ageru te-kureru te-morau te-kudasaru-te-itadaku te-kuremasen-ka-te-itadakemasen-ka te-hoshii',
  ),
  seems: sense(
    String.raw`seem\w*|look\w*|appear\w*|sounds?|like|as if|as though|apparent\w*|evident\w*|obvious\w*|hear\w*|sa(?:y|ys|id)|told|tells?|rumou?r\w*|according|report\w*|they say|probably|perhaps|maybe|may|might|must|likely|about to|going to|almost|nearly|pretend\w*|suppos\w+|think|feel\w*|taste\w*|smell\w*|kind of|sort of|resembl\w*|typical|\w+ish|show\w*|will|sure`,
    'mitai rashii rashii-typical-of sou-da-appearance sou-da-hearsay you-da to-mieru-to-miete to-iu-koto-da toka-hearsay marude-you-da ka-no-you-da furi-o-suru you-na-you-ni-like ppoi ge jimiru-jimita meku gotoki-gotoku n-bakari to-bakari-ni sou-ni-nai-sou-mo-nai ni-yoru-to-ni-yoreba tte garu ga-suru ki-ga-suru gimi gachi kana-kashira teki deshou darou kamo-shirenai hazu-da ni-chigai-nai ni-kimatte-iru ni-soui-nai',
  ),
  guess: sense(
    String.raw`probabl\w*|perhaps|maybe|may|might|must|likely|unlikely|possib\w*|could|should|can['’]t|cannot|couldn['’]t|suppose\w*|think|thought|guess\w*|wonder\w*|sure|surely|certain\w*|no doubt|doubt\w*|definitely|bound|expect\w*|will|won['’]t|['’]ll|would|seem\w*|afraid|risk|danger\w*|chance|no way|impossible|believe\w*|hope|(?:is|are|was|were|do|does|did|has|have)n['’]t (?:it|he|she|they|you|we|I)|right|has to be|have to be|who|what|where|when|why|how|which|looks?|apparently|unless|never|of course|going to`,
    'deshou darou kamo-shirenai hazu-da hazu-ga-nai ni-chigai-nai ni-kimatte-iru ni-soui-nai wake-ga-nai kana-kashira mai osore-ga-aru kanenai kko-nai to-omou nai-to-mo-kagiranai nai-mono-de-mo-nai ki-ga-suru ka-dou-ka uru-enai to-wa-kagiranai mono-ka ni-kataku-nai ni-hoka-naranai mitai rashii sou-da-appearance sou-da-hearsay you-da to-mieru-to-miete sou-ni-nai-sou-mo-nai toka-hearsay',
  ),
  opinion: sense(String.raw`think\w*|thought|believe\w*|feel\w*|felt|guess\w*|suppose\w*|find|found|consider\w*|opinion|seem\w*|afraid|sure|hope|say|says|said|tell|told|ask\w*|call\w*|mean\w*|hear\w*|know|knew`, 'to-omou to-iu-say tte ki-ga-suru ni-iwasereba you-ni-iu-you-ni-tanomu to-iu-no-wa to-iu-koto-da to-iu-named kke'),
  reason: sense(
    String.raw`because|since|so|as|due|for|why|thank\w*|reason\w*|therefore|cause\w*|owing|from|with|now that|result|account|that['’]s|sorry|glad|happy|sad|surpris\w*|to hear|to see|and|too|if`,
    'kara-reason node te-reason te kute-de okage-de sei-de sei-ka kara-koso ba-koso mono-dakara-mono-de mono-mon tame-ni bakari-ni dake-atte-dake-ni koto-dakara koto-kara amari-ni ijou-wa kara-ni-wa ue-wa yue-ni koto-tote to-atte ni-tsuki shi wake-da kara-to-itte n-desu-no-desu temae de-wa-aru-mai-shi dake-no-koto-wa-aru ni-yotte-ni-yoru atte-no to-aimatte o-kikkake-ni ka-to-iu-to beku-shite ni-hoka-naranai',
  ),
  contrast: sense(
    String.raw`but|although|though|however|despite|spite|even|while|still|yet|whereas|nevertheless|regardless|only to|other hand|unlike|contrary|and|not`,
    'ga-but kedo-keredomo noni-although mono-no nagara-mo kuse-ni ni-mo-kakawarazu to-itte-mo to-wa-ie to-iedomo tsutsu-tsutsu-mo hanmen ippou-de ni-taishite koto-wa-ga mono-o ni-hanshite ka-to-omoikiya kai-mo-naku ni-hikikae wari-ni-wari-ni-wa ni-shite-wa dokoro-ka kawari-ni to-iu-yori ka-to-iu-to nara-iza-shirazu-wa-iza-shirazu nara-mada-shimo nai-made-mo wake-de-wa-nai kara-to-itte to-iu-mono-de-wa-nai to-wa-kagiranai wa',
  ),
  condition: sense(
    String.raw`if|when|whenever|unless|once|provided|in case|as long as|suppos\w*|assum\w*|otherwise|without|or|and|would|wish|were to|until|as far as|after|depend\w*|should|where|the more|only`,
    'ba tara to nara toki baai-wa sae-ba to-sureba-to-shitara nai-kagiri kagiri nai-koto-ni-wa mono-nara ba-hodo tara-ta ba-ii ba-yokatta you-mono-nara tara-saigo-ga-saigo ba-sore-made-da you-de-wa te-kara-de-nai-to to-areba tara-dou kurai-nara-gurai-nara nakushite-wa nashi-ni-wa to-ieba-to-iu-to sai-ni ijou-wa you-ni-yotte-wa mono-o to-kitara',
  ),
  evenIf: sense(
    String.raw`even|no matter|whatever|whoever|however|wherever|whichever|whether|regardless|although|though|any\w*|if|but|still|despite|or|all|every\w*`,
    'te-mo-de-mo tatte-datte tatoe-te-mo to-shite-mo ni-shite-mo ta-tokoro-de ni-shiro-ni-seyo you-ga-you-to you-ga-mai-ga-you-to-mai-to to-shita-tokoro-de-ni-shita-tokoro-de de-are-de-are-de-are kare-kare zu-tomo to-iedomo ni-kakawarazu o-towazu ikan-de-ikan-ni-yorazu ka-dou-ka mo-kamawazu wa-tomokaku nari-nari to-ii-to-ii',
  ),
  whileDoing: sense(
    String.raw`while|as|during|when|whenever|at the same time|meanwhile|and|\w+ing|in|middle|on|through\w*|all|with|within|along|before|busy|between|whole`,
    'nagara aida-aida-ni uchi-ni saichuu-ni chuu-juu toki tokoro-da tsuide-ni katawara gatera katagata tsutsu-tsutsu-mo ippou-de te-iru tsutsu-aru ue-de ni-saishite ni-atatte sai-ni tokoro-ni-tokoro-e-tokoro-o ni-atte mama tabi-ni nagara-ni-nagara-no ni-watatte to-tomo-ni',
  ),
  before: sense(String.raw`before|ago|prior|earlier|until|till|by|in advance|first|not|when`, 'mae-ni made-ni ni-sakidatte made uchi-ni ni-mukete'),
  after: sense(
    String.raw`after\w*|then|since|when|as soon as|once|immediately|the moment|moment|no sooner|hardly|scarcely|instant|minute|just|finally|end\w*|later|until|till|and|before|on|upon|first|right away|having|at last|follow\w*`,
    'ato-de te-kara te ta-totan-ta-totan-ni ta-tokoro ue-de sue-ni ageku shidai ka-nai-ka-no-uchi-ni ka-to-omottara-ka-to-omou-to nari ga-hayai-ka ya-ina-ya soba-kara te-irai te-kara-to-iu-mono te-hajimete te-kara-de-nai-to kiri tara tara-ta ta-bakari zu-jimai to toki te-koso o-kikkake-ni o-ki-ni shimatsu-da ta',
  ),
  until: sense(String.raw`until|till|by|to|up to|as far as|from|through|over|all|end|even|before|not|no later`, 'made made-ni kara-ni-kakete ni-watatte ni-itaru-ni-itatte-ni-itatte-wa e o-kagiri-ni'),
  change: sense(
    String.raw`become\w*|became|becoming|gets?|got|getting|gotten|turn\w*|gr[eo]w\w*|comes?|came|coming|change\w*|more|less|increas\w*|decreas\w*|differ\w*|var(?:y|ies|ied)|gradual\w*|\w+er|learn\w*|make|made|began|begun|begin\w*|start\w*|used to|now|will be|worse|better|\w+en(?:s|ed)?|went|go(?:es|ing)?|as`,
    'ku-naru-ni-naru you-ni-naru ippou-da bakari-da ni-tsurete ni-shitagatte ni-tomonatte tsutsu-aru te-iku te-kuru ku-suru-ni-suru meku to-tomo-ni ba-hodo koto-ni-naru goto-ni tabi-ni',
  ),
  degree: sense(
    String.raw`too|so|such|very|extremely|much|enough|excessive\w*|over\w*|terribl\w*|awful\w*|really|badly|incredibl\w*|unbearabl\w*|dying|can['’]t|how|what an?|that|deeply|\w+ly|at all|help|most|best|beyond|as|extent|to|completely|limit|even|worth|enough|sufficient`,
    'sugiru te-tamaranai te-shou-ga-nai-te-shikata-ga-nai te-naranai hodo kurai-gurai-extent amari-ni kagiri-da kiwamaru-kiwamari-nai koto-kono-ue-nai to-ittara-nai no-itari no-kiwami ni-mo-hodo-ga-aru koto-ka mono-ga-aru zu-ni-wa-irarenai o-kinjienai nanka-nante ni-taeru-ni-taenai koto-ni-wa to-wa nuku kiru-kirenai mo-emphasis te-yamanai ni-taru to-iu-mono-da',
  ),
  compare: sense(
    String.raw`than|more|most|less|least|better|best|worse|worst|\w+er|\w+est|rather|prefer\w*|compar\w*|as|like|instead|equal\w*|same|so|favou?rite|other|only|nothing|no one|nobody|unlike|which|first|between`,
    'yori no-hou-ga-yori no-naka-de-ga-ichiban to-to-dochira-ga hodo-nai hodo-wa-nai ni-kurabete to-iu-yori kurai-nara-gurai-nara ni-mo-mashite ni-kagiru ni-hikikae kitte-no nara-de-wa o-oite koto-kono-ue-nai ni-shite-wa wari-ni-wari-ni-wa hodo hou-ga-ii ni-koshita-koto-wa-nai',
  ),
  only: sense(
    String.raw`only|just|nothing|nobody|no one|none|merely|except\w*|alone|sole\w*|but|all|always|simply|mere|limited|other than|apart|exclu\w*|few|little|no|not|single|one|unique|last|keep\w*|kept|entirely|full|choice`,
    'dake shika-nai bakari ni-suginai kiri ni-kagiri ni-kagitte tada-nomi made-da-made-no-koto-da te-bakari-iru o-oite nara-de-wa ni-shite zukume ni-hoka-naranai te-koso te-hajimete shika-nai-no-choice hoka-nai o-nozoite koso to-itta-tokoro-da',
  ),
  andAlso: sense(
    String.raw`and|also|too|both|as well|not only|besides|addition\w*|moreover|includ\w*|even|either|neither|nor|let alone|mention|of course|together|with|plus|other|all|as|but`,
    'dake-de-naku bakari-de-naku bakari-ka ni-kagirazu ni-todomarazu nomi-narazu mo-ba-mo ue-ni ni-kuwaete wa-mochiron-wa-motoyori mo-saru-koto-nagara wa-oroka o-hajime gurumi mo shi to-tomo-ni to-aimatte dokoro-ka o-kawakiri-ni to-ii-to-ii ni-shite to-with to-and kute-de te',
  ),
  examples: sense(String.raw`and|or|such|like|etc|things?|so on|for example|for instance|includ\w*|sometimes|stuff|other|some|either|among|all sorts|say|perhaps|how about|alternately|back`, 'ya nado toka-toka tari-tari-suru yara-yara dano-dano nari-nari nanka-nante de-mo-suggestion ka-or kare-kare tsu-tsu to-ii-to-ii o-hajime shi'),
  even: sense(String.raw`even|not a|single|so much as|at all|as many as|as much as|let alone|not|nothing|nobody|no|too|also|if only|any\w*|never`, 'sae sura dani made-even mo-emphasis tari-tomo wa-oroka koso kara-shite nanka-nante sae-ba mo'),
  purpose: sense(String.raw`to|for|in order|so that|so as|so|purpose|aim\w*|sake|use[ds]?|useful|toward\w*|and`, 'tame-ni noni-purpose you-ni ni-iku beku n-ga-tame-ni ni-mukete muki-muke you-ni-suru masu-you-ni tsumori you-to-suru'),
  about: sense(String.raw`about|on|regarding|concern\w*|of|over|with|relat\w*|as for|in terms|when it comes|matter|subject|topic|what|surrounding|speak\w*|to`, 'ni-tsuite ni-kanshite-ni-kansuru o-megutte ni-kakawaru to-ieba-to-iu-to to-kitara ni-kakete-wa to-iu-no-wa to-wa wa-sateoki wa ni-taishite tte'),
  viewpoint: sense(
    String.raw`for|to|as|according|view\w*|opinion|judg\w*|standpoint|terms|perspective|from|by|in|consider\w*|seen|eyes|role|position|like|says?|said|hear\w*|if you ask`,
    'ni-totte to-shite kara-iu-to-kara-itte kara-miru-to-kara-mireba kara-suru-to-kara-sureba kara-shite ni-sureba-ni-shitara jou teki ni-iwasereba ni-yoru-to-ni-yoreba tomo-naru-to-tomo-nareba tomo-arou taru nari-ni-nari-no o-to-shite ni-shite-wa wari-ni-wari-ni-wa ni-shite to-shite-mo majiki',
  ),
  basis: sense(
    String.raw`according\w*|accord\w*|based|basis|follow\w*|along|by|through\w*|with|under|as|depend\w*|respon\w*|line|via|means?|using|on|from|in|just|like|way|light|told|for|affect\w*|influence\w*`,
    'ni-shitagatte ni-motozuite o-moto-ni ni-sotte ni-oujite ni-kotaete toori-ni-doori-ni no-moto-de-no-moto-ni o-fumaete ni-nottotte ni-sokushite ni-yotte-ni-yoru o-tsuujite-o-tooshite shidai-da-shidai-de ikan-de-ikan-ni-yorazu o-motte de-means ni-hanshite o-komete you-ni-yotte-wa o-chuushin-ni ni-oite-ni-okeru',
  ),
  startStop: sense(
    String.raw`start\w*|beg[aiu]n\w*|finish\w*|end\w*|stop\w*|quit|keep\w*|kept|continu\w*|still|go on|went on|burst\w*|sudden\w*|half|about to|broke|complete\w*|through|over|again|re\w+|out|up|down|off|on|leave|left|together|each other|one another|all|well|exhaust\w*|tired|used up|correct\w*|fix\w*|repair\w*|change\w*|thorough\w*`,
    'hajimeru-owaru-tsuzukeru dasu kakeru kiru-kirenai nuku ppanashi naosu te-bakari-iru o-kawakiri-ni zu-jimai mama soba-kara',
  ),
  mutual: sense(String.raw`each other|one another|together|both|we|us|they|them|our|their|talk\w*|discuss\w*|meet\w*|met|help\w*|know|knew|love\w*|fight\w*|fought|argu\w*|shar\w+|friends?|agree\w*|with|match\w*|suit\w*|consult\w*`, 'au'),
  easyHard: sense(String.raw`easy|easily|hard|difficult\w*|easier|harder|tough|uncomfortable|comfortable|simple|well|hardly|can['’]t|cannot|readily|unbearabl\w*|painful`, 'yasui-nikui zurai gatai nakanaka-nai ni-taeru-ni-taenai ni-kataku-nai'),
  almost: sense(String.raw`almost|nearly|about to|going to|just|close|was to|would have|on the point|verge|narrowly|start\w*|try|tried|trying`, 'tokoro-datta tokoro-da kakeru you-to-suru n-bakari ta-bakari sou-da-appearance'),
  pretend: sense(String.raw`pretend\w*|act\w*|as if|as though|like|excuse|pretext|look\w*|fak\w*|made believe|make believe`, 'furi-o-suru ni-kakotsukete o-ii-koto-ni ka-no-you-da marude-you-da to-bakari-ni'),
  every: sense(String.raw`every|each|per|other|interval\w*|at a time|by|one|always|whenever|times?|a (?:day|week|month|year)|an hour|daily|weekly|respective\w*|both|apart|first time|in`, 'goto-ni oki-ni zutsu tabi-ni ni-frequency ni-tsuki buri me'),
  tendency: sense(String.raw`tend\w*|often|prone|always|usually|likely|easily|bit|slight\w*|somewhat|a little|touch|frequent\w*|apt|inclin\w*|sometimes|habit|every|never|used to|\w+ish|rather|kind of`, 'gachi gimi ppoi kirai-ga-aru koto-ga-aru te-bakari-iru jimiru-jimita koto-ni-shite-iru'),
  covered: sense(String.raw`full|cover\w*|all over|riddled|filled|smeared|stained|soaked|bloody|mudd\w*|dirty|dusty|lots?|many|nothing but|everywhere|all`, 'darake mamire zukume'),
  method: sense(String.raw`how|way|manner|method|use|means|like`, 'kata you-ga-nai buri you-ni-yotte-wa toori-ni-doori-ni'),
  exists: sense(String.raw`there|have|has|had|having|own\w*|got|with|exist\w*|is|are|was|were|in|on|at|['’](?:s|re|ve)`, 'ga-aru-ga-iru ni-location ni-atte ni-oite-ni-okeru'),
  liking: sense(String.raw`like[sd]?|love[sd]?|hate[sd]?|dislike\w*|fond|favou?rite|enjoy\w*|prefer\w*|care|into|interest\w*|fan|crazy|can['’]t stand|want\w*|best|better`, 'ga-suki-ga-kirai'),
  skill: sense(String.raw`good|well|bad|badly|poor\w*|skil\w*|excellent|great|terrible|expert|best|better|fluent\w*|speaks?|clumsy|\w+er|improve\w*`, 'ga-jouzu-ga-heta ni-kakete-wa'),
  named: sense(String.raw`call\w*|name\w*|known as|titled|by the name|mean\w*|say|said|says`, 'to-iu-named to-iu-no-wa'),
  negative: sense(
    String.raw`not|no|never|\w+n['’]t|cannot|nothing|nobody|none|nowhere|neither|nor|without|hardly|rarely|seldom|scarcely|barely|few|little|un\w+|im\w+|dis\w+|fail\w*|lack\w*|any\w*|at all|quite|instead|dislike\w*|hate\w*`,
    'amari-nai zenzen-nai nani-mo-nai-dare-mo-nai mada-te-inai nai masen masen-deshita de-wa-arimasen-ja-nai ku-nai-katta-ku-nakatta nakanaka-nai kko-nai wake-de-wa-nai to-wa-kagiranai to-iu-mono-de-wa-nai hazu-ga-nai wake-ga-nai shika-nai mai mono-ka nai-koto-wa-nai nai-mono-de-mo-nai nai-to-mo-kagiranai sou-ni-nai-sou-mo-nai ta-koto-ga-aru koto-wa-nai hodo-nai hodo-wa-nai dokoro-de-wa-nai kaneru beku-mo-nai zu-jimai ni-kagitte to-mo-naku-to-mo-nashi-ni te-habakaranai',
  ),
  without: sense(String.raw`without|instead|not|never|no|\w+n['’]t|unless|leaving|rather than|free|excuse|unless|exchange|replac\w*|behalf|for|place`, 'naide zu-ni koto-naku koto-nashi-ni nashi-ni-wa nakushite-wa nuki-de-nuki-ni o-nozoite wa-sateoki wa-tomokaku mo-kamawazu ni-kakawarazu o-towazu o-yoso-ni o-mono-tomo-sezu ni-kawatte kawari-ni ni-kamakete zu-ni-sumu-naide-sumu to-mo-naku-to-mo-nashi-ni te-habakaranai zu-tomo'),
  approx: sense(String.raw`about|around|approximately|some|or so|nearly|almost|roughly|at (?:least|most)|more or less|as (?:many|much|long|far) as|at|o['’]clock|time|when|how|only|just`, 'goro kurai-gurai to-itta-tokoro-da mo-emphasis kurai-gurai-extent'),
  something: sense(String.raw`some\w*|any\w*|no|nothing|nobody|nowhere|every\w*|a|an|one`, 'nani-ka-dare-ka-doko-ka nani-mo-nai-dare-mo-nai ka-embedded-question'),
  unclear: sense(String.raw`whether|if|wonder\w*|know|knew|what|who|where|when|why|how|which|ask\w*|sure|tell|decide\w*|or not|remember|forg[eo]t\w*|question|see|doubt\w*|was it|again`, 'ka-dou-ka ka-embedded-question kana-kashira kke you-ga-mai-ga-you-to-mai-to'),
}

/**
 * Patterns that a hint never offers as a wrong choice, because no English word tells that they do not fit. Many sentences can have them:
 * endings, Particles, こそあど, and words that Japanese adds where the English says nothing, such as 〜てしまう, 〜てみる, 〜し and 〜んです.
 */
export const NEVER_WRONG = new Set(
  words(`da desu deshita de-gozaimasu masu mashita masen masen-deshita ta te nai kute-de ku-nai-katta-ku-nakatta de-wa-arimasen-ja-nai na-na-adjective
    wa o e mo no ya ne yo to-and to-with ga-subject ga-but de-means de-place kara-from ka-or ka-question ni-destination ni-frequency ni-indirect-object ni-location ni-time
    koko-soko-asoko-doko kono-sono-ano-dono kore-sore-are-dore ga-aru-ga-iru te-iru
    te-shimau-chau te-oku te-iku te-kuru te-aru te-kureru te-kudasaru-te-itadaku n-desu-no-desu no-koto-nominalizer koto-ni-naru sa sonkeigo kenjougo o-ni-naru o-suru
    tte nado nanka-nante koso ga-suru garu ka-embedded-question kedo-keredomo te-reason tara to teki made mama toki chuu-juu mono-mon node kara-reason ni-shite kiri
    shi to-omou te-miru wake-da to-iu-koto-da to-iu-mono-da mono-da`),
)

/** The senses that the English can have. */
export const sensesInEnglish = (en) => Object.keys(SENSES).filter((name) => SENSES[name].en.test(en) || (name === 'request' && !NOT_A_COMMAND.test(en)))

/** The senses of a pattern. */
export const sensesOf = (slug) => Object.keys(SENSES).filter((name) => SENSES[name].patterns.includes(slug))
