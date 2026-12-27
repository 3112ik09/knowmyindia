// What the music game needs to know about each instrument. The words are in content/, the picture is in app/music/<instrument>.
// No browser code here. A new instrument is a new entry: its sounds, its short pattern, and how to read it from speech.
import { readBols } from "./bols";
import { tablaBig, tablaBigEdge, tablaSmall, tablaSmallEdge } from "./synth";

/** A place on the instrument that can be touched. */
export type Part = {
  /** What it counts as when the visitor copies the pattern. Its name is the word `ui.<note>`. */
  note: string;
  /** Parts of one body share a string or a skin, so a new sound there ends the old one. */
  body: string;
  sound: (rate: number) => Float32Array;
  /** Seconds that it can be heard. The microphone waits that long. */
  lasts: number;
  volume: number;
};
export type Instrument = {
  id: "tabla";
  parts: Record<string, Part>;
  /** Which part plays each note, when the instrument plays by itself. In the order of the buttons. */
  notes: Record<string, string>;
  /** The guide's short pattern, in notes. */
  pattern: readonly string[];
  /** Milliseconds from one note to the next. */
  step: number;
  /** The notes in the visitor's words, or null when they are saying something else. */
  read: (words: string) => string[] | null;
  /** The keyboard, by where a key is (KeyboardEvent.code), so it works on every layout. */
  keys: Record<string, string>;
};

export const TABLA: Instrument = {
  id: "tabla",
  parts: {
    big: { note: "ge", body: "big", sound: tablaBig, lasts: 0.55, volume: 0.62 },
    bigEdge: { note: "ge", body: "big", sound: tablaBigEdge, lasts: 0.16, volume: 0.4 },
    small: { note: "na", body: "small", sound: tablaSmall, lasts: 0.32, volume: 0.45 },
    smallEdge: { note: "na", body: "small", sound: tablaSmallEdge, lasts: 0.55, volume: 0.4 },
  },
  notes: { ge: "big", na: "smallEdge" },
  pattern: ["na", "na", "ge", "na"],
  step: 480,
  read: readBols,
  // Left hand on the big drum, right hand on the small one.
  keys: { KeyF: "big", KeyD: "bigEdge", ArrowLeft: "big", KeyJ: "small", KeyK: "smallEdge", ArrowRight: "smallEdge" },
};

/** Try number three is right whatever it was. Nobody gets stuck. */
const KIND_AFTER = 2;
/** How many notes must be added, dropped or changed to turn one into the other. */
function distance(a: readonly string[], b: readonly string[]) {
  let row = b.map((_, i) => i + 1);
  a.forEach((x, i) => { let left = i + 1; row = row.map((up, j) => (left = Math.min(up + 1, left + 1, (j ? row[j - 1] : i) + (x === b[j] ? 0 : 1)))); });
  return row.at(-1)!;
}
/** `spoken`: speech to text can drop or add a sound, so one slip is fine if every drum was named. Fingers must be exact. */
export function matches(said: readonly string[], pattern: readonly string[], spoken: boolean, missed: number) {
  if (missed >= KIND_AFTER && said.length > 0) return true;
  if (!spoken) return said.join() === pattern.join();
  return `,${said.join()},`.includes(`,${pattern.join()},`) || (pattern.every((n) => said.includes(n)) && distance(said, pattern) <= 1);
}
