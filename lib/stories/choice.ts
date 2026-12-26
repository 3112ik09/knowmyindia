// Finds which of two things the visitor chose, such as left or right, in whatever language they said it.

/** Drops the marks that people and speech recognition write in different ways. */
export const plain = (s: string) => s.normalize("NFD").toLowerCase().replace(/[\u200c\u200d\u0901\u0902\u093c]/g, "").replace(/’/g, "'").normalize("NFC");
export const list = (words: string) => new Set(plain(words).split(" "));
/** Only the words, with single spaces between them. */
export const wordsIn = (s: string) => (plain(s).match(/[\p{L}\p{M}']+/gu) ?? []).join(" ");

/** A question is not a choice. It goes to the guide. */
const ASKS = list("what what's why who who's how where when which क्या क्यों कौन कैसे कहाँ कब किधर kya kyon kyun kaun kaise kidhar कितना कितनी कितने kitna kitni kitne "
  + "का काय कोण कसं कसे कुठे कधी kay kuthe ఏమి ఎందుకు ఎవరు ఎక్కడ ಏನು ಯಾಕೆ ಯಾರು ಎಲ್ಲಿ କଣ କାହିଁକି କିଏ କେଉଁଠି");
/** "Not" comes before the word in English and after it in Indian languages. */
const NOT_NEXT = list("not don't dont never"), NOT_LAST = list("नहीं मत nahi nahin mat नाही नको नकोस nako కాదు వద్దు ಅಲ್ಲ ಬೇಡ ନୁହେଁ ନାହିଁ");

/** `text` comes from wordsIn. When both are said, the last one is the choice. Null means they are saying something else. */
export function chosen<W extends string>(text: string, ways: Record<W, Set<string>>): { way: W; mentions: number } | null {
  const all = text.split(" ").filter(Boolean), names = Object.keys(ways) as W[];
  if (all.length > 16 || all.some((w) => ASKS.has(w))) return null;
  const at = all.map((w) => names.find((n) => ways[n].has(w)) ?? null), no = new Set<W>();
  all.forEach((w, i) => {
    const near = NOT_NEXT.has(w) ? at.slice(i + 1, i + 5) : NOT_LAST.has(w) ? at.slice(Math.max(0, i - 2), i).reverse() : [];
    const way = near.find((x) => x); if (way) no.add(way);
  });
  const said = at.filter((x): x is NonNullable<typeof x> => !!x && !no.has(x));
  // "Left or right?" asks. It does not choose.
  if (!said.length || (new Set(said).size > 1 && all.some((w) => ["or", "या", "की", "ya"].includes(w)))) return null;
  return { way: said[said.length - 1], mentions: at.filter(Boolean).length };
}

const YES = list("yes yeah yep ok okay sure go lets let's chalo haan han हाँ हां जी चलो चलें चलिए चलते हैं ठीक है ज़रूर ओके यस");
export const NO = list("no nope not nahi nahin नहीं ना मत"), OTHER = list("another other else next dusri aur दूसरी कहीं और कोई");
// After wordsIn, "क्यों नहीं" has lost its dots.
const WHY_NOT = /why not|क्यो नही|ky(u|o|un|on) nahi/;
/** Only a yes, such as "yes, let's go". */
export const saysYes = (text: string) => { const all = wordsIn(text).replace(WHY_NOT, "yes").split(" ").filter(Boolean); return all.length > 0 && all.length <= 6 && all.every((w) => YES.has(w)); };
