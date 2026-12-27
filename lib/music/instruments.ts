// What the music game needs to know about each instrument. The words are in content/, the picture is in app/music/<instrument>.
// No browser code here. A new instrument is a new entry: its sounds, its short pattern, and how to read it from speech.
import { readBols } from "./bols";
import { tablaBig, tablaBigEdge, tablaSmall, tablaSmallEdge } from "./synth";

/** A place on the instrument that can be touched. */
export type Part = {
  /** What it counts as when it is shown or spoken. Its name is the word `ui.<note>`. */
  note: string;
  /** Parts of one body share a string or a skin, so a new sound there ends the old one. */
  body: string;
  sound: (rate: number) => Float32Array;
  /** Seconds that it can be heard. The microphone waits that long. */
  lasts: number;
  volume: number;
};
export type Instrument = {
  id: "tabla" | "ektara" | "bansuri" | "sitar" | "santoor" | "jal-tarang" | "shehnai";
  parts: Record<string, Part>;
  /** Which part plays each note, when the instrument plays by itself. The one that is said first comes last. */
  notes: Record<string, string>;
  /** The guide's short pattern, in notes. */
  pattern: readonly string[];
  /** Milliseconds from one note to the next. */
  step: number;
  /** The notes in the visitor's words, or null when they are saying something else. `easy`: they were just asked for them, so give them the benefit of the doubt. */
  read: (words: string, easy?: boolean) => string[] | null;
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
