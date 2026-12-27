// The words a visitor may say, for each language added after the first five. One file for each language, so a new one is only data.
// Words are separated by spaces. Give every form people really say, and how speech recognition may write it.
import bn from "./bn";
import gu from "./gu";
import ml from "./ml";
import mr from "./mr";
import or from "./or";
import pa from "./pa";

/** `starts` are beginnings of words, for endings that are joined to the word. */
export type Said = { words: string; starts?: string };
type Twelve = [string, string, string, string, string, string, string, string, string, string, string, string];
type Five = [string, string, string, string, string];
type PlaceId = "golconda" | "gol-gumbaz" | "konark" | "daulatabad" | "hawa-mahal" | "hampi";
export type Talk = {
  /** On the map. `yes` also has "let's go". `other` has the words of "somewhere else" and "the next place". `seen`: "I have already been there". */
  yes: string; no: string; other: string; seen: Said;
  /** "Why not?" is a yes. A pattern. */ whyNot: string;
  /** Question words. Whoever says one is not choosing. */ asks: string;
  /** Endings that make a question, as a pattern for one word. */ asksIf?: string;
  /** "Not", when it comes after the word it is about. */ notAfter: string;
  /** "Not" joined to the end of a verb, as a pattern for the end of one word. */ notEnding?: string;
  /** "Or", between two choices. */ or: string;
  /** Daulatabad. `clue`: bats, air, steps, light. `go`: "go", "so", "turn". `whichWay`: a pattern for "which way?", "give me a hint" and "help me". */
  left: Said; right: Said; clue: Said; go: Said; whichWay: string;
  /** Hawa Mahal. */ small: Said; big: Said; shut: Said;
  /** Hampi: one to five, also "first" and "the third one". `between`: "and", "then", "number", "column". */ notes: Five; between: string;
  /** Konark. The hours one to twelve. `oclock`: the hours joined to "o'clock", if people do that. `halfHours`: "half past one" to "half past twelve" as one word, if there is one. */
  hours: Twelve; oclock?: Twelve; halfHours?: Twelve;
  /** "One" when it can also mean "a". */ a?: string;
  /** "O'clock" by itself. */ clock: Said; noon: string; /** "Half", said before the hour. */ half: string; oneAndHalf?: string;
  /** Harmless words around a time: "it is", "now", "I think", "about", "in the morning". */ around: string;
  /** Beginnings of words. */ early: string; late: string; night: string;
  /** Words that send the visitor on, as the guide says them: look, tell, think, listen, do, go. */ sendsOn: string;
  whatElse: string; tryFirst: string;
  /** Practice mode. `right` is a pattern for a right answer in this language. */
  practice: Record<PlaceId, { right: string; yes: string; no: string; read?: string }>;
  /** For the question "which language is this?": small words of this language, and a sentence of it in the letters of another. */ example: string;
};
export const TALK = { "bn-IN": bn, "gu-IN": gu, "ml-IN": ml, "mr-IN": mr, "od-IN": or, "pa-IN": pa } as const satisfies Record<string, Talk>;
const all: Talk[] = Object.values(TALK);

type Text = { [K in keyof Talk]-?: NonNullable<Talk[K]> extends string ? K : never }[keyof Talk];
type Pair = { [K in keyof Talk]-?: NonNullable<Talk[K]> extends Said ? K : never }[keyof Talk];
type Row = "hours" | "oclock" | "halfHours" | "notes";
/** These words in every one of these languages, with a space in front, to join to a list. */
export const more = (key: Text) => all.map((t) => t[key]).filter(Boolean).map((w) => ` ${w}`).join("");
export const moreWords = (key: Pair) => all.map((t) => ` ${t[key].words}`).join("");
export const moreStarts = (key: Pair) => all.map((t) => t[key].starts).filter(Boolean).map((w) => ` ${w}`).join("");
/** The words for the number at this place in the list. */
export const moreAt = (key: Row, i: number) => all.map((t) => t[key]?.[i]).filter(Boolean).map((w) => ` ${w}`).join("");
/** All the patterns as one, or one that never matches. */
export const pattern = (key: Text) => all.map((t) => t[key]).filter(Boolean).map((p) => `(?:${p})`).join("|") || "(?!)";
/** Something for each language, keyed by language. */
export const each = <T,>(get: (t: Talk) => T) => Object.fromEntries(Object.entries(TALK).map(([l, t]) => [l, get(t)])) as Record<keyof typeof TALK, T>;
/** Every Indian digit as 0 to 9. The blocks are 128 letters apart. */
export const digits = (s: string) => s.replace(/[०-९০-৯੦-੯૦-૯୦-୯௦-௯౦-౯೦-೯൦-൯]/g, (d) => String((d.charCodeAt(0) - 0x966) % 0x80));
