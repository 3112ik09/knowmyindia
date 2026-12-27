// The notes at Hampi, and reading column numbers. The words are in content/.
import { plain } from "./choice";
import { digits, more, moreAt } from "../talk";

/** The five columns, thin to thick. General physics: with the same stone, shape and length, a thicker column shakes faster, so its note is higher.
 *  These are not measurements of the real columns.
 *  The note goes up in step with the thickness. */
export const COLUMNS = [262, 294, 330, 392, 440];
/** The tune, as places in COLUMNS. */
export const TUNE: readonly number[] = [1, 3, 0];

const NUMBERS = ["1 one एक ek ಒಂದು ಒಂದನೇ ಒಂದನೆಯ ಒಂದನೆಯದು ಮೊದಲನೆಯ ಮೊದಲನೆಯದು ಮೊದಲನೇದು ಮೊದಲ ಮೊದಲನೇ ondu १ ೧ ஒன்று ஒண்ணு ஒன்னு ஒன்றாவது முதல் முதலாவது onnu ondru ௧ ఒకటి ఒకటీ ఒకటో మొదటి మొదటిది okati ౧", "2 two to too दो do ಎರಡು ಎರಡನೇ ಎರಡನೆಯ ಎರಡನೆಯದು ಎರಡನೇದು eradu २ ೨ இரண்டு ரெண்டு இரண்டும் ரெண்டும் இரண்டாவது ரெண்டாவது rendu irandu ௨ రెండు రెండూ రెండో రెండవ రెండోది ౨", "3 three तीन teen ಮೂರು ಮೂರನೇ ಮೂರನೆಯ ಮೂರನೆಯದು ಮೂರನೇದು mooru muru ३ ೩ மூன்று மூணு மூன்றும் மூணும் மூன்றாவது மூணாவது moonu moondru ௩ మూడు మూడూ మూడో మూడవ మూడోది moodu mudu ౩", "4 four for चार char chaar ನಾಲ್ಕು ನಾಲ್ಕನೇ ನಾಲ್ಕನೆಯ ನಾಲ್ಕನೆಯದು ನಾಲ್ಕನೇದು ನಾಕು ನಾಕನೇ nalku naalku ४ ೪ நான்கு நாலு நான்கும் நாலும் நான்காவது நாலாவது naalu nalu naangu ௪ నాలుగు నాలుగూ నాలుగో నాలుగవ నాలుగోది nalugu naalugu ౪", "5 five पाँच paanch panch ಐದು ಐದನೇ ಐದನೆಯ ಐದನೆಯದು ಐದನೇದು aidu ५ ೫ ஐந்து அஞ்சு ஐந்தும் அஞ்சும் ஐந்தாவது அஞ்சாவது anju ainthu aindhu ௫ ఐదు ఐదూ అయిదు ఐదో ఐదవ ఐదోది ౫"].map((n, i) => new Set(plain(n + moreAt("notes", i)).split(" ")));
const BETWEEN = new Set(plain("and then और फिर aur phir ಮತ್ತು ಆಮೇಲೆ number column नंबर खंभा ಕಂಬ அப்புறம் பிறகு பின்பு பின்னர் அடுத்து அடுத்தது மற்றும் நம்பர் எண் தூண் appuram తర్వాత తరువాత ఆపై మరియు ఇంకా నంబర్ నెంబర్ స్తంభం tarvata ನಂತರ ಮತ್ತೆ ನಂಬರ್ ಸಂಖ್ಯೆ ಕಂಬವನ್ನು ತಟ್ಟು ನುಡಿಸು" + more("between")).split(" "));
/** "Two, four, one" plays those columns. Null when they are saying anything else. */
export function readNotes(words: string): number[] | null {
  const all = plain(digits(words)).replace(/(\d)/g, " $1 ").match(/[\p{L}\p{M}\p{N}']+/gu) ?? [];
  const said = all.filter((w) => !BETWEEN.has(w)).map((w) => NUMBERS.findIndex((n) => n.has(w)));
  return said.length && said.length <= 5 && said.every((n) => n >= 0) ? said : null;
}
