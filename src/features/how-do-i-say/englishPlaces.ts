// Pieces of the regular expressions that say where an English word can have its meanings (issue #223).

/** Adjectives that can be “pretty ~”: pretty old, pretty hard. With a noun after them, both readings are possible. */
export const ADJECTIVE = '(?:old|young|big|small|tall|short|long|large|little|good|bad|new|cheap|expensive|hot|cold|warm|cool|hard|easy|difficult|strong|weak|dark|light|heavy|fast|slow|quiet|loud|busy|clean|dirty|high|low|deep|thin|thick|fat|rich|poor|smart|strange|funny|nice|sweet|happy|sad|tired|boring|interesting|serious|popular|famous|important|similar|different|common|rare|simple|safe|dangerous|modern|traditional|expensive|well|much|sure|soon|often|bright|wide|narrow|\\w{3,}(?:er|ous|ful|ive|ing|ed))'
export const PERSON = '(?:man|men|woman|women|guy|boy|girl|person|people|child|children|kid|kids|lady|student|teacher|friend|old man|old woman|family|families)'
/** The end of the clause: nothing more that would tell the meaning. */
export const OVER = /^\s*(?:$|[.!?,;]|(?:yesterday|today|tonight|tomorrow|now|again|here|too|and|but|so|last \w+|this \w+)\b)/
export const HE_IS = /\b(?:he|she|\w+ (?:brother|sister|father|mother|boss|teacher|friend|son|daughter|husband|wife|uncle|aunt|neighbor|dog|cat))(?: is|'s| was| looks| seems)(?: a| an| very| so| really| not| always)*$/
/** 寒く見える is no natural Japanese for “looks cold”. */
export const IS_ONLY = new RegExp(HE_IS.source.replace(/\| looks\| seems/, ''))
export const WHOSE = "(?:my|his|her|our|their|your|the|a|this|that|\\w+'s)"
/** Before a noun: the ~, a new ~, some ~. */
export const DET = /\b(?:the|a|an|some|any|no|my|your|his|her|our|their|this|that|these|those|another|more|enough|\w+'s)(?: (?!of\b|in\b|on\b|at\b|is\b|are\b)\w+)?$/
/** Before a verb: its subject, or a word such as “to” or “will”, or nothing. */
export const DOER = /^$|\b(?:i|you|he|she|we|they|to|will|'ll|can|can't|cannot|could|couldn't|would|not|please|should|shouldn't|must|did|didn't|don't|doesn't|won't|let's|let me|and|have|has|had|just|never|always|often|already|\w+ (?:mother|father|wife|husband|boss|teacher|friend|friends|brother|sister|son|daughter|dog|cat))$|, $|,$/
/** The verb has nothing after it but a time. */
export const ALONE = /^(?: (?:yesterday|today|tonight|tomorrow|now|again|here|together|slowly|suddenly|last \w+|this \w+))?\s*(?:$|[.!?])/
/** After a verb: one thing that the English does not name. */
export const IT = /^ (?:it|this|that|them|these|those)(?: one)?\b(?=\s*(?:$|[.!?,]| (?:yesterday|today|tonight|tomorrow|now|again|here|please|by|for|with)\b))/
/** “it is ~” about a thing. */
export const IT_IS = /\b(?:this|that|it|\w+ (?:thing|one))(?: is|'s| was| looks| isn't| wasn't)(?: a bit| a little)?(?: very| so| too| really| not| pretty| quite)*$|^is (?:this|that|it)$/
