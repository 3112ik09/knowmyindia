// Finds which of two things the visitor chose, such as left or right, in whatever language they said it.
import { more, pattern } from "../talk";

/** Drops the marks that people and speech recognition write in different ways. */
export const plain = (s: string) => s.normalize("NFD").toLowerCase().replace(/[\u200c\u200d\u0901\u0902\u093c]/g, "").replace(/’/g, "'").normalize("NFC");
export const list = (words: string) => new Set(plain(words).split(" "));
export type Words = { has: (w: string) => boolean };
/** Tamil and Telugu join their endings to the word, so for those we also give how the word starts. */
export const family = (words: string, starts: string): Words => {
  const all = list(words), start = new RegExp(`^(${plain(starts).split(" ").join("|")})`);
  return { has: (w) => all.has(w) || start.test(w) };
};
/** Only the words, with single spaces between them. */
export const wordsIn = (s: string) => (plain(s).match(/[\p{L}\p{M}']+/gu) ?? []).join(" ");

/** Question words in Tamil, Telugu and Kannada. */
const SOUTH_WORDS = list("என்ன என்னது ஏன் எதுக்கு எதற்கு எதனால எதனால் எதுனால யார் யாரு எப்படி எங்க எங்கே எங்கு எங்கேயிருக்கு எப்போ எப்ப எப்போது எது எந்த எந்தப் எவ்வளவு எவ்ளோ எத்தனை எத்தன enna yaar yaaru eppadi enga engae edhukku ethukku evlo "
  + "ఏమి ఏమిటి ఏంటి ఏం ఎందుకు ఎవరు ఎలా ఎక్కడ ఎక్కడికి ఎప్పుడు ఏది ఏవి ఏ ఎటు ఎంత ఎన్ని enduku evaru ekkada eppudu emiti enti entha enni "
  + "ಏನು ಏನ್ ಏನಿದು ಯಾಕೆ ಯಾಕ ಏಕೆ ಯಾರು ಹೇಗೆ ಹೆಂಗೆ ಎಲ್ಲಿ ಎಲ್ಲಿದೆ ಎಲ್ಲಿಗೆ ಯಾವಾಗ ಯಾವುದು ಯಾವ ಎಷ್ಟು enu yaake yaru hege elli yaavaga yaava eshtu");
/** Kannada joins question words to the verb, as in ಏನಿದೆ and ಅಂದರೇನು. With a long "oo" at the end they mean "nobody" or "any", which asks nothing. */
const KANNADA_ASKS = /^(ಏನ|ಯಾಕ|ಯಾರ|ಯಾವ|ಹೇಗ|ಹೆಂಗ|ಎಲ್ಲಿ|ಎಷ್ಟ)(?!.*ೂ$)|ರೇನು?$/;
export const SOUTH_ASKS: Words = { has: (w) => SOUTH_WORDS.has(w) || KANNADA_ASKS.test(w) };
/** "Is it far?" in Kannada, as in ದೂರ ಇದೆಯಾ. */
export const ASKS_IF = new RegExp(`(ದೆಯಾ|ದೆಯೇ|ದ್ಯಾ|ತ್ತಾ|ವೆಯಾ)$|${pattern("asksIf")}`, "u");
/** A question is not a choice. It goes to the guide. */
const ASKS = list("what what's why who who's how where when which क्या क्यों कौन कैसे कहाँ कब किधर kya kyon kyun kaun kaise kidhar कितना कितनी कितने kitna kitni kitne "
  + "का काय कोण कसं कसे कुठे कधी kay kuthe ఏమి ఎందుకు ఎవరు ఎక్కడ ಏನು ಯಾಕೆ ಯಾರು ಎಲ್ಲಿ କଣ କାହିଁକି କିଏ କେଉଁଠି" + more("asks"));
export const asks = (w: string) => ASKS.has(w) || SOUTH_ASKS.has(w) || ASKS_IF.test(w);
/** Tamil and Telugu put "not" at the end of the verb, as in போகவேண்டாம் and వెళ్లొద్దు. */
const NOT_ENDING = new RegExp(`(வேண்டாம்|வேணாம்|வேண்டாங்க|வேணாங்க|மாட்டேன்|மாட்டோம்|கூடாது|காதீங்க|காதே|వద్దు|ొద్దు|కూడదు|లేదు|ಬೇಡ|ಬಾರದು|(?<![ಎೆಕ])ಲ್ಲ|${pattern("notEnding")})$`, "u"); // but not ಎಲ್ಲ, "all"
/** "Not" comes before the word in English and after it in Indian languages. */
export const NOT_NEXT = list("not don't dont never"), NOT_LAST = list("नहीं मत nahi nahin mat नाही नको नकोस nako కాదు వద్దు ಅಲ್ಲ ಬೇಡ ନୁହେଁ ନାହିଁ இல்ல இல்லை இல்லீங்க அல்ல வேண்டாம் வேணாம் illa illai vendam venam లేదు కాదండి vaddu kaadu ಇಲ್ಲ ಅಲ್ಲಾ ಬೇಡಾ illa beda" + more("notAfter"));
const SOUTH = /[\u0980-\u0dff]/;
/** "இடதா வலதா?" and "ఎడమ వైపా కుడి వైపా?" have no word for "or": both sides end in a long "aa". */
const ASKED = /[\u0bbe\u0c3e\u0cbe\u0ccb]$|^కుడీ$/;

const OR = list(more("or").trim());

/** `text` comes from wordsIn, which drops the question mark, so `asked` says that there was one.
 *  `reach` is how many words back a "not" may look, in the languages that put it last. When both are said, the last one is the choice. Null means they are saying something else. */
export function chosen<W extends string>(text: string, ways: Record<W, Words>, asked = false, reach = 3): { way: W; mentions: number } | null {
  const all = text.split(" ").filter(Boolean), names = Object.keys(ways) as W[];
  if (all.length > 16 || all.some(asks)) return null;
  const at = all.map((w) => names.find((n) => ways[n].has(w)) ?? null), no = new Set<W>();
  const both = new Set(at.filter(Boolean)).size > 1;
  // "বাঁ না ডান?" is "left or right?", though without the question mark it is "not left, right".
  if (both && asked) return null;
  if (both && at.every((x, i) => !x || ASKED.test(all[i]) || ASKED.test(all[i + 1] ?? ""))) return null;
  all.forEach((w, i) => {
    const near = NOT_NEXT.has(w) ? at.slice(i + 1, i + 5) : NOT_LAST.has(w) || NOT_ENDING.test(w) ? at.slice(Math.max(0, i - (SOUTH.test(w) ? reach : 2)), i).reverse() : [];
    const way = near.find((x) => x); if (way) no.add(way);
  });
  const said = at.filter((x): x is NonNullable<typeof x> => !!x && !no.has(x));
  // "Left or right?" asks. It does not choose.
  if (!said.length || (new Set(said).size > 1 && all.some((w) => ["or", "या", "की", "ya", "அல்லது", "లేదా", "లేక", "ಅಥವಾ", "ಇಲ್ಲವೇ"].includes(w) || OR.has(w)))) return null;
  return { way: said[said.length - 1], mentions: at.filter(Boolean).length };
}

/** "Let's go", as people say it in Tamil, Telugu and Kannada. */
const GO = "போகலாம் போகலாமே போலாம் போலாமே போவோம் போயிடலாம் செல்லலாம் கிளம்பலாம் pogalam polam polaam వెళ్దాం వెళదాం వెళ్దాము వెళదాము వెళ్లదాం పోదాం పోదాము పద పదా పదండి veldam veldaam podam padandi ಹೋಗೋಣ ಹೋಗೋಣಾ ಹೋಗೋಣವೇ ಹೋಗುವ ಹೋಗಣ ನಡಿ ನಡೀರಿ ಬಾ ಬನ್ನಿ hogona hogana nadi";
const YES = list(`yes yeah yep ok okay sure go lets let's chalo haan han हाँ हां जी चलो चलें चलिए चलते हैं ठीक है ज़रूर ओके यस ${GO} `
  + "ஆமா ஆமாம் ஆமாங்க ஆம் சரி சரிங்க ஓகே யெஸ் எஸ் வாங்க நிச்சயமா நிச்சயமாக கண்டிப்பா கண்டிப்பாக தாராளமா அங்க அங்கே அங்கேயே வேணும் முயற்சி ட்ரை பண்ணலாம் செய்யலாம் aama aamaa aamam sari seri vaanga kandippa "
  + "అవును ఔను అవునండి సరే సరేనండి ఓకే యెస్ ఎస్ యస్ ఆ హా అలాగే తప్పకుండా తప్పక ఖచ్చితంగా కచ్చితంగా రా రండి అక్కడికి అక్కడికే కావాలి ట్రై చేద్దాం ప్రయత్నిద్దాం avunu sare alage tappakunda "
  + "ಹೌದು ಹೂಂ ಹೂ ಹ್ಞೂಂ ಹ್ಞೂ ಹಾಂ ಸರಿ ಆಯ್ತು ಆಯಿತು ಓಕೆ ಒಕೆ ಯೆಸ್ ಎಸ್ ಖಂಡಿತ ಖಂಡಿತವಾಗಿ ಖಂಡಿತಾ ಆಗಲಿ ಅಲ್ಲಿಗೆ ಅಲ್ಲಿಗೇ ಬೇಕು ಪ್ರಯತ್ನಿಸೋಣ ನೋಡೋಣ ಟ್ರೈ ಮಾಡೋಣ howdu haudu sari aytu khandita" + more("yes"));
export const NO = list("no nope not nahi nahin नहीं ना मत இல்ல இல்லை இல்லீங்க வேண்டாம் வேணாம் வேண்டாங்க வேணாங்க நோ illa illai vendam vendaam venam venaam వద్దు వద్దండి వద్దులే కాదు కాదండి లేదు లేదండి నో vaddu vaddhu kaadu ledu ಇಲ್ಲ ಇಲ್ಲಾ ಬೇಡ ಬೇಡಾ ಅಲ್ಲ ನೋ illa beda" + more("no"));
/** Also a "no" joined to a verb. */
export const refuses = (w: string) => NO.has(w) || NOT_ENDING.test(w);
export const OTHER = list(`another other else next dusri aur दूसरी कहीं और कोई ${GO} `
  + "வேற வேறு வேறொரு வேறெங்காவது இன்னொரு இன்னொண்ணு இன்னொன்று அடுத்த அடுத்தது மற்ற ஒரு இடம் எடம் இடத்துக்கு இடத்துக்குப் எடத்துக்கு எங்காவது எங்கயாவது ஏதாவது நெக்ஸ்ட் ப்ளேஸ் பிளேஸ் vera veru innoru adutha idam "
  + "వేరే వేరేది వేరేచోటు వేరేచోటికి వేరొక ఇంకో ఇంకొక ఇంకోటి ఇంకొకటి మరో మరొక మరొకటి మరోటి తర్వాత తరువాత తర్వాతది తరువాతది చోటు చోటికి స్థలం స్థలానికి ప్రదేశం ప్రదేశానికి ప్లేస్ ఎక్కడికైనా ఏదైనా నెక్స్ట్ vere inko inkoti maro "
  + "ಬೇರೆ ಬೇರೆಯದು ಬೇರೇದು ಇನ್ನೊಂದು ಮತ್ತೊಂದು ಮುಂದಿನ ಮುಂದಿನದು ಇನ್ಯಾವುದಾದರೂ ಯಾವುದಾದರೂ ಎಲ್ಲಾದರೂ ಕಡೆ ಕಡೆಗೆ ಜಾಗ ಜಾಗಕ್ಕೆ ಸ್ಥಳ ಸ್ಥಳಕ್ಕೆ ಪ್ಲೇಸ್ ನೆಕ್ಸ್ಟ್ bere innondu mundina" + more("other"));
// After wordsIn, "क्यों नहीं" has lost its dots.
const WHY_NOT = /why not|क्यो नही|ky(u|o|un|on) nahi|ஏன் (போகக்?\s?)?கூடாது|ஏன் இல்லை?|வொய் நாட்|வை நாட்|ఎందుకు (కాదు|వద్దు|కూడదు|వెళ్[లళ]కూడదు)|వై నాట్|ಯಾಕೆ (ಬೇಡ|ಆಗಬಾರದು|ಹೋಗಬಾರದು|ಇಲ್ಲ)|ಯಾಕಾಗಬಾರದು|ವೈ ನಾಟ್/;
/** Only a yes, such as "yes, let's go". */
const MORE_WHY_NOT = new RegExp(plain(pattern("whyNot")), "u");
export const saysYes = (text: string) => { const all = wordsIn(text).replace(WHY_NOT, "yes").replace(MORE_WHY_NOT, "yes").split(" ").filter(Boolean); return all.length > 0 && all.length <= 6 && all.every((w) => YES.has(w)); };
