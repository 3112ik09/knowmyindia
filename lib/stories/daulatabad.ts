// The way through the passage at Daulatabad, which is invented, and reading "left" and "right". The words are in content/.
import { chosen, family, list, plain, wordsIn } from "./choice";
import { moreStarts, moreWords, pattern } from "../talk";

export type Way = "left" | "right";
/** The right way at each of the four turns. It matches the clues above. */
export const ROUTE: readonly Way[] = ["right", "left", "left", "right"];

// Whole words, in the app's languages first, then in others that Saaras can hear.
const LEFT = family("left lefts leftward बाएँ बाये बायें बायीं बाईं बाई बायाँ बाया लेफ्ट लेफ़्ट baen baaen baye baayen bayen bayi baayi bayan baayan "
  + "डावी डावीकडे डाव्या डावा डावे डावं डावीकडेच davi davikade dave davya ఎడమ ఎడమా ఎడమవైపు ఎడమకు ఎడమపక్క లెఫ్ట్ edama ಎಡ ಎಡಕ್ಕೆ ಎಡಗಡೆ ಎಡಗಡೆಗೆ ಲೆಫ್ಟ್ edakke edagade ବାମ ବାଁ ବାମକୁ ବାଆଁ bama "
  + "বাম বামে বাঁ বাঁয়ে বাঁদিকে বামদিকে লেফট ડાબી ડાબે ડાબું ડાબા ਖੱਬੇ ਖੱਬੀ ਖੱਬਾ ഇടത് ഇടത്തോട്ട് ഇടതു ഇടത്തേക്ക് بائیں بایاں idathu idadhu idhathu பீச்சாங்கை" + moreWords("left"), "இடது இடதா இடப்ப ఎడమ లెఫ్ట లెఫ్ట్ லெஃப்ட லெப்ட ಎಡಕ್ಕ ಎಡಗಡ ಎಡಭಾಗ ಎಡಬದಿ ಎಡಪಕ್ಕ ಎಡದ ಎಡಗೈ ಲೆಫ್ಟ" + moreStarts("left"));
const RIGHT = family("right rights rightward दाएँ दाये दायें दायीं दाईं दाई दायाँ दाया दाहिने दाहिनी दाहिना राइट daen daaen daye daayen dayen dayi daayi dayan daayan dahine dahina "
  + "उजवी उजवीकडे उजव्या उजवा उजवे उजवं उजवीकडेच ujvi ujavi ujvikade ujavikade ujavya కుడి కుడీ కుడివైపు కుడికి కుడిపక్క రైట్ kudi ಬಲ ಬಲಕ್ಕೆ ಬಲಗಡೆ ಬಲಗಡೆಗೆ ರೈಟ್ balakke balagade ଡାହାଣ ଡାହାଣକୁ dahana "
  + "ডান ডানে ডানদিকে রাইট જમણી જમણે જમણું જમણા ਸੱਜੇ ਸੱਜੀ ਸੱਜਾ വലത് വലത്തോട്ട് വലതു വലത്തേക്ക് دائیں دایاں valathu valadhu valadu சோத்தாங்கை" + moreWords("right"), "வலது வலதா வலப்ப కుడి కుడా కుడీ రైట్ రైటు ரைட் ಬಲಕ್ಕ ಬಲಗಡ ಬಲಭಾಗ ಬಲಬದಿ ಬಲಪಕ್ಕ ಬಲದ ಬಲಗೈ ರೈಟ" + moreStarts("right"));
const CLUE = family("bat bats air wind steps light चमगादड़ हवा सीढ़ियाँ रोशनी वटवाघुळ वटवाघुळं पायऱ्या उजेड" + moreWords("clue"),
  "வௌவா வெளவா வவ்வா காத்து காற்று காத்த காற்ற படிக்கட்ட படிக படிங்க வெளிச்ச வெளிச்சம் ஒளி గబ్బిల గాలి మెట్ల మెట్లు వెలుగు వెలుతుర కాంతి ಬಾವಲಿ ಗಾಳಿ ಮೆಟ್ಟಿಲ ಬೆಳಕ" + moreStarts("clue"));
const GO = family("go so take towards let's चलो चलें जाओ chalo jao चल चला जाऊ जाऊया jauya போ வா పద పదా పదండి" + moreWords("go"), "போக போகல போலா போவோ போங்க போய வாங்க செல்ல செல்வ திரும்ப அதனால ஆகவே వెళ్దా వెళదా వెళ్ద వెళ్లు వెళ్ళు వెళ్లా వెళ్ళా పోదా తిరుగు కాబట్టి అందుక ಹೋಗ ನಡಿ ನಡೆಯ ತಿರುಗ ಅದಕ್ಕ ಹಾಗಾಗಿ ಆದ್ದರಿಂದ" + moreStarts("go"));

/** Finds "left" or "right" in the visitor's words, in any of these languages, or null when they are saying something else.
 *  When both are said, as in "bats on the right, so left", the last one is the choice. */
export function readTurn(words: string): Way | null {
  const text = wordsIn(words)
    // In Hindi the "straight hand" is the right and the "turned hand" is the left. "सीधे" alone means straight on.
    .replace(/(सीधे|sidhe|seedhe) (हाथ|haath?)/g, "right").replace(/(उल्टे|उलटे|ulte) (हाथ|haath?)/g, "left")
    .replace(/ਸਿੱਧੇ ਹੱਥ/g, "right").replace(/ਉਲਟੇ ਹੱਥ/g, "left") // the same in Punjabi
    // "Right" can also mean "correct" or "just".
    .replace(/\b(all|that's|that is|you're|you are|you were|am i|is that) right\b/g, "").replace(/\bright (now|here|there|away|behind)\b/g, "");
  const said = chosen(text, { left: LEFT, right: RIGHT }, /\?\s*$/.test(words), 5); // "I do not want to go left" has four words between
  if (!said) return null;
  // "The bats are on the right" only talks about the clue.
  const all = text.split(" ");
  return said.mentions === 1 && all.some((w) => CLUE.has(w)) && !all.some((w) => GO.has(w)) ? null : said.way;
}

const SOUTH_WAY = new RegExp(["எந்தப?்?\\s*(பக்க|புற|வழி|திசை|சைடு)", "எங்கே?\\s*(போ|செல்|திரும்ப)", "இடதா.*வலதா", "இடது பக்கமா.*வலது", "இடது.* அல்லது வலது", "உதவி (பண்|செய்)", "ஹெல்ப் பண்", "entha pakkam", "endha pakkam", "enga po",
  "ఏ\\s*(వైపు|పక్క|దారి|దిక్కు)", "(^|\\s)ఎటు(?!వంట)", "ఎక్కడికి\\s*(వెళ్|పోవ)", "ఎడమా.*కుడ", "ఎడమ ?వైపా.*కుడి", "ఎడమ.* (లేదా|లేక) కుడి", "(సాయం|సహాయం|హెల్ప్) చ[ేె]", "(^|\\s)(ye|ey) vaipu", "(^|\\s)etu vell",
  "ಯಾವ\\s*(ಕಡೆ|ಬದಿ|ದಿಕ್ಕ|ದಾರಿ|ಪಕ್ಕ)", "ಎಲ್ಲಿಗೆ\\s*ಹೋಗ", "ಎಡಕ್ಕಾ.*ಬಲಕ್ಕಾ", "ಎಡ.* ಅಥವಾ ಬಲ", "(ಸಹಾಯ|ಹೆಲ್ಪ್) ಮಾಡ", "ಸುಳಿವು", "ಮತ್ತೆ ಹೇಳ", "yaava kade", "ellige hog"].map((x) => plain(x)).join("|"));
const MORE_WAY = new RegExp(plain(pattern("whichWay")), "u");
/** "Which way?" gets the clue again at once. */
export const asksWay = (words: string) => /which (way|side)|where (do|should|to|now)|left or right|give me a (clue|hint)|help me|किधर|किस (तरफ|ओर)|कहा जा|बाए या दाए|kidhar|कुठे जा|कोणत्या (बाजू|दिश)|कुठल्या बाजू|डावीकडे की उजवीकडे/.test(plain(words)) || SOUTH_WAY.test(plain(words)) || MORE_WAY.test(plain(words));
