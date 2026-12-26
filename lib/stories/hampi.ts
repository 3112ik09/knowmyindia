// The notes at Hampi, and reading column numbers. The words are in content/.
import { plain } from "./choice";

/** The five columns, thin to thick. General physics: with the same stone, shape and length, a thicker column shakes faster, so its note is higher.
 *  These are not measurements of the real columns.
 *  The note goes up in step with the thickness. */
export const COLUMNS = [262, 294, 330, 392, 440];
/** The tune, as places in COLUMNS. */
export const TUNE: readonly number[] = [1, 3, 0];

const NUMBERS = ["1 one एक ek ಒಂದು ondu १ ೧", "2 two to too दो do ಎರಡು eradu २ ೨", "3 three तीन teen ಮೂರು mooru muru ३ ೩", "4 four for चार char chaar ನಾಲ್ಕು nalku naalku ४ ೪", "5 five पाँच paanch panch ಐದು aidu ५ ೫"].map((n) => new Set(plain(n).split(" ")));
const BETWEEN = new Set(plain("and then और फिर aur phir ಮತ್ತು ಆಮೇಲೆ number column नंबर खंभा ಕಂಬ").split(" "));
/** "Two, four, one" plays those columns. Null when they are saying anything else. */
export function readNotes(words: string): number[] | null {
  const digits = plain(words).replace(/(\d)/g, " $1 ").match(/[\p{L}\p{M}\p{N}']+/gu) ?? [];
  const said = digits.filter((w) => !BETWEEN.has(w)).map((w) => NUMBERS.findIndex((n) => n.has(w)));
  return said.length && said.length <= 5 && said.every((n) => n >= 0) ? said : null;
}
