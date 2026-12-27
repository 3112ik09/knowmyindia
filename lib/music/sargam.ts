// Reads the names of notes, such as "sa ga pa sa", out of what speech to text wrote down, in English letters or any Indian script.
// Our instruments play three of the seven notes. The others count as the nearest one, because any try is welcome.
import { asks, plain } from "../stories/choice";
import { FILLERS, LONGEST, nagari } from "./bols";

export type Note = "sa" | "ga" | "pa";
/** Longer spellings first. */
const LATIN: [Note, string][] = [["sa", "saah?|sah?|shaa?"], ["ga", "gaah?|gah?|reh?|ray|maah?|mah?"], ["pa", "paah?|pah?|dhaa?|nih?|nee"]];
/** All scripts are read as Devanagari. Tamil has one letter for ka and ga, and one for cha and sa. */
const INDIC: [Note, string][] = [["sa", "[सशषचछ][ाॅ]?"], ["ga", "[गघक][ाॅ]?|रे|रॆ|र[ीि]|म[ाॅ]?"], ["pa", "[पफब][ाॅे]?|ध[ाॅ]?|न[ीि]"]];
const reader = (names: [Note, string][]) => ({ all: new RegExp(`^(?:${names.map(([, s]) => s).join("|")})+$`), each: new RegExp(names.map(([, s]) => `(${s})`).join("|"), "g"), names });
const READ = { latin: reader(LATIN), indic: reader(INDIC) };
const fillers = new Set(FILLERS.map(plain));

function readWord(word: string): Note[] | null {
  const w = nagari(word).replace(/[\u0900-\u0903\u093c]/g, "").replace(/ा[आअ]+/g, "ा"), { all, each, names } = /[a-z]/.test(w) ? READ.latin : READ.indic;
  return all.test(w) ? [...w.matchAll(each)].map((m) => names[m.slice(1).findIndex((x) => x !== undefined)][0]) : null;
}
/** The notes they named, in their order. Null when they are saying something else.
 *  `easy`: they have just been asked for notes, so one is enough. Otherwise it takes three, and two different ones: "papa" is a word too. */
export function readSargam(words: string, easy = false): Note[] | null {
  // Speech to text sometimes spells "pa" as "P A".
  const all = (plain(words).replace(/\b([spg]) a\b/g, "$1a").match(/[\p{L}\p{M}]+/gu) ?? []).filter((w) => !fillers.has(w)), read = all.map(readWord);
  if (!all.length || /[?？]/.test(words) || all.some(asks) || !read.every((r) => r)) return null;
  const said = read.flatMap((r) => r!);
  return easy || (said.length >= 3 && new Set(said).size > 1) ? said.slice(0, LONGEST) : null;
}
