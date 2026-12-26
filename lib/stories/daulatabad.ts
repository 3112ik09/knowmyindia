// The way through the passage at Daulatabad, which is invented, and reading "left" and "right". The words are in content/.
import { chosen, list, plain, wordsIn } from "./choice";

export type Way = "left" | "right";
/** The right way at each of the four turns. It matches the clues above. */
export const ROUTE: readonly Way[] = ["right", "left", "left", "right"];

// Whole words, in the app's languages first, then in others that Saaras can hear.
const LEFT = list("left lefts leftward बाएँ बाये बायें बायीं बाईं बाई बायाँ बाया लेफ्ट लेफ़्ट baen baaen baye baayen bayen bayi baayi bayan baayan "
  + "डावी डावीकडे डाव्या डावा डावे डावं डावीकडेच davi davikade dave davya ఎడమ ఎడమా ఎడమవైపు ఎడమకు ఎడమపక్క లెఫ్ట్ edama ಎಡ ಎಡಕ್ಕೆ ಎಡಗಡೆ ಎಡಗಡೆಗೆ ಲೆಫ್ಟ್ edakke edagade ବାମ ବାଁ ବାମକୁ ବାଆଁ bama "
  + "বাম বামে বাঁ বাঁয়ে বাঁদিকে বামদিকে লেফট ડાબી ડાબે ડાબું ડાબા ਖੱਬੇ ਖੱਬੀ ਖੱਬਾ இடது இடதுபுறம் இடப்பக்கம் ഇടത് ഇടത്തോട്ട് ഇടതു ഇടത്തേക്ക് بائیں بایاں");
const RIGHT = list("right rights rightward दाएँ दाये दायें दायीं दाईं दाई दायाँ दाया दाहिने दाहिनी दाहिना राइट daen daaen daye daayen dayen dayi daayi dayan daayan dahine dahina "
  + "उजवी उजवीकडे उजव्या उजवा उजवे उजवं उजवीकडेच ujvi ujavi ujvikade ujavikade ujavya కుడి కుడీ కుడివైపు కుడికి కుడిపక్క రైట్ kudi ಬಲ ಬಲಕ್ಕೆ ಬಲಗಡೆ ಬಲಗಡೆಗೆ ರೈಟ್ balakke balagade ଡାହାଣ ଡାହାଣକୁ dahana "
  + "ডান ডানে ডানদিকে রাইট જમણી જમણે જમણું જમણા ਸੱਜੇ ਸੱਜੀ ਸੱਜਾ வலது வலதுபுறம் வலப்பக்கம் വലത് വലത്തോട്ട് വലതു വലത്തേക്ക് دائیں دایاں");
const CLUE = list("bat bats air wind steps light चमगादड़ हवा सीढ़ियाँ रोशनी वटवाघुळ वटवाघुळं पायऱ्या उजेड");
const GO = list("go so take towards let's चलो चलें जाओ chalo jao चल चला जाऊ जाऊया jauya");

/** Finds "left" or "right" in the visitor's words, in any of these languages, or null when they are saying something else.
 *  When both are said, as in "bats on the right, so left", the last one is the choice. */
export function readTurn(words: string): Way | null {
  const text = wordsIn(words)
    // In Hindi the "straight hand" is the right and the "turned hand" is the left. "सीधे" alone means straight on.
    .replace(/(सीधे|sidhe|seedhe) (हाथ|haath?)/g, "right").replace(/(उल्टे|उलटे|ulte) (हाथ|haath?)/g, "left")
    // "Right" can also mean "correct" or "just".
    .replace(/\b(all|that's|that is|you're|you are|you were|am i|is that) right\b/g, "").replace(/\bright (now|here|there|away|behind)\b/g, "");
  const said = chosen(text, { left: LEFT, right: RIGHT });
  if (!said) return null;
  // "The bats are on the right" only talks about the clue.
  const all = text.split(" ");
  return said.mentions === 1 && all.some((w) => CLUE.has(w)) && !all.some((w) => GO.has(w)) ? null : said.way;
}

/** "Which way?" gets the clue again at once. */
export const asksWay = (words: string) => /which (way|side)|where (do|should|to|now)|left or right|give me a (clue|hint)|help me|किधर|किस (तरफ|ओर)|कहा जा|बाए या दाए|kidhar|कुठे जा|कोणत्या (बाजू|दिश)|कुठल्या बाजू|डावीकडे की उजवीकडे/.test(plain(words));
