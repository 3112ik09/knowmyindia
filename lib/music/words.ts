// What the visitor's words mean in the music game: drum talk, a yes, a no, or something for the guide.
// The yes and no come from the same reader as on the map (lib/stories/choice.ts). lib/map-talk.ts itself is for the server: it brings every language's words along.
import { asks, list, refuses, saysYes, wordsIn } from "../stories/choice";
import type { Instrument } from "./instruments";

type Reads = Pick<Instrument, "read" | "notes">;
/** One spoken sound, such as "dhin" or "boo". */
const SOUND = /^[^aeiouy]*[aeiouy]+[^aeiouy]*$/;
const isSound = (w: string) => (/^[a-z]+$/.test(w) ? w.length <= 5 && SOUND.test(w) : w.length <= 4 && !/[a-z']/.test(w));

/** The notes they said. Any other run of sounds with a repeat in it, such as "dum dum tak", is a good try too: each new sound is the next note. Null means they are saying something else. */
export function readTry(words: string, { read, notes }: Reads): string[] | null {
  const known = read(words, true); if (known) return known;
  const all = wordsIn(words).split(" ").filter(Boolean), kinds = [...new Set(all)], names = Object.keys(notes).reverse();
  if (all.length < 3 || all.length > 16 || kinds.length > 3 || kinds.length === all.length || /[?？]/.test(words)) return null;
  if (!all.every((w) => isSound(w) && !asks(w) && !refuses(w) && !saysYes(w))) return null;
  return all.map((w) => names[kinds.indexOf(w) % names.length]);
}

/** Said around a no: "no, thank you", "not now". */
const AROUND = list("thanks thank you now please धन्यवाद शुक्रिया थैंक्स थैंक यू अभी बस आता நன்றி இப்ப இப்போ தேங்க்ஸ் ధన్యవాదాలు ఇప్పుడు థాంక్స్ ಧನ್ಯವಾದ ಧನ್ಯವಾದಗಳು ಈಗ ಥ್ಯಾಂಕ್ಸ್ ধন্যবাদ এখন থাক આભાર હમણાં હવે നന്ദി ഇപ്പോൾ ഇപ്പോ ਧੰਨਵਾਦ ਹੁਣ ଧନ୍ୟବାଦ ଏବେ");
/** "Nah", and "no" as Hindi and its neighbours write it. */
const NAH = /^n+a+h*$|^(नो|નો|নো|ਨੋ|ନୋ|നോ)$/;

/** The answer to "Want to make your own tune?". Notes mean that they have already begun.
 *  "Na" is a drum sound, and also "no" in many languages. Once or twice is a no. Three times, or with the other drum, is playing. Where "na" is no word for no, it is always playing. */
export function readInvite(words: string, i: Reads): "yes" | "no" | string[] | null {
  const said = wordsIn(words), all = said.split(" ").filter(Boolean), no = (w: string) => refuses(w) || NAH.test(w);
  const refused = all.some(no) && all.every((w) => no(w) || AROUND.has(w)), notes = i.read(words);
  if (refused && (!notes || notes.length <= 2)) return "no";
  if (notes) return notes;
  if (all.length && all.length <= 6 && !/[?？]/.test(words) && !all.some((w) => asks(w) || refuses(w)) && saysYes(all[0])) return "yes";
  return saysYes(said) ? "yes" : readTry(words, i);
}
