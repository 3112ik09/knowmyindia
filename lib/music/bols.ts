// Reads drum talk, such as "na na ge na", out of what speech to text wrote down.
// It writes these tiny sounds in many ways: "nana gena", "no no gay na", "नाना गेना", "না না গে না".
// To accept one more way of writing a sound, add it to LATIN or INDIC below. To make a real word harder to mistake for drum talk, add it to DOUBTFUL.
import { asks, plain } from "../stories/choice";

export type Bol = "na" | "ge";

/** One sound in English letters. The longest spellings come first. "no" is also a "na", but see DOUBTFUL. */
export const LATIN: Record<Bol, string[]> = {
  na: ["n+a+h?", "n+eh?", "n+a[ey]", "n+uh", "n+oh?", "[td]h?a+h?"],
  ge: ["gh?e[yh]?e*", "gh?a[ey]e?", "gh?e?ei", "gh?a+h?", "gh?i+", "kh?e+[yh]?", "kh?ae?y"],
};
/** The same sounds in the Indian scripts. All of them keep a letter at the same place in their own block, so this is written once, in Devanagari.
 *  "" is a letter with no vowel sign. */
export const INDIC: Record<Bol, { letters: string; vowels: string[] }> = {
  na: { letters: "नणतथदधटठडढ", vowels: ["", "ा", "े", "ॆ", "ै", "ो", "ॊ"] },
  ge: { letters: "गघ", vowels: ["", "ा", "े", "ॆ", "ै", "ि", "ी", "ए", "ये"] },
};
/** "ke" is a close sound. Tamil writes k and g with one letter, so there every vowel counts. */
export const K = { letters: "कख", vowels: ["े", "ॆ", "ै"] };
/** Real words that look like drum talk. They count only in a clear beat: at least three sounds, with both drums in it.
 *  Also doubtful: every "no", and a word with a silent last vowel, such as नान or दान. */
export const DOUBTFUL = ["nah", "nay", "ne", "data", "dada", "dana", "tana", "gana", "gaana", "gaga", "gay", "guy", "key", "ga", "da", "ta", "tada", "गाना", "दादा", "दाना", "ताना", "तो", "दो", "ने", "दे", "ते", "था", "ता", "गए", "गई", "के"];
/** Said around the beat, and dropped. */
export const FILLERS = ["um", "uh", "hmm", "ok", "okay", "oh", "ah", "and", "so", "like", "this", "yes", "haan", "aur", "हाँ", "और", "अच्छा", "ओके"];
/** No longer than this is played back. */
export const LONGEST = 16;

const TAMIL = 0x0b80;
const block = (c: number) => (c >= 0x0900 && c < 0x0d80 ? c & ~0x7f : 0);
/** Any Indian script, letter by letter, as Devanagari. */
export const nagari = (w: string) => [...w].map((ch) => { const c = ch.codePointAt(0)!; return block(c) ? String.fromCodePoint(0x0900 | (c & 0x7f)) : ch; }).join("");
/** The second Tamil n becomes the first. Dots over a letter, a breath at its end, the Punjabi doubling mark, and a vowel that is only held longer (नाआ) are dropped. */
const bare = (w: string) => w.replace(/[\u0900-\u0903\u093c\u0970\u0971]/g, "").replace(/ऩ/g, "न").replace(/([ाेै])[आएअ]+/g, "$1");

const vowels = (v: string[]) => `(?:${[...v].sort((a, b) => b.length - a.length).join("|")})(?![\\u093e-\\u094d])`;
const indic = (tamil: boolean): Record<Bol, string> => ({
  na: `[${INDIC.na.letters}]${vowels(INDIC.na.vowels)}`,
  ge: `(?:[${INDIC.ge.letters}${tamil ? K.letters : ""}]${vowels(INDIC.ge.vowels)}|[${K.letters}]${vowels(K.vowels)})`,
});
const latin: Record<Bol, string> = { na: `(?:${LATIN.na.join("|")})`, ge: `(?:${LATIN.ge.join("|")})` };
const reader = (s: Record<Bol, string>) => ({ all: new RegExp(`^(?:${s.na}|${s.ge})+$`), each: new RegExp(`(${s.na})|${s.ge}`, "g") });
const READ = { latin: reader(latin), indic: reader(indic(false)), tamil: reader(indic(true)) };

const doubtful = new Set(DOUBTFUL.map((w) => bare(plain(w))));
const fillers = new Set(FILLERS.map(plain));
const NO = /^(n+oh?)+$|न[ोॊ]/;
/** Hindi and its neighbours do not say the last bare vowel of a word, so नान is "naan" and not "na na". */
const SILENT = new Set([0x0900, 0x0980, 0x0a00, 0x0a80]);

type Word = { bols: Bol[]; sure: boolean };
function readWord(word: string): Word | null {
  const script = block(word.codePointAt(0)!), full = script ? bare(nagari(word)) : word;
  // A sound that rings on is heard as an n at the end: "நான் நான் கே நான்". Alone, that word means "I", so it is doubtful.
  const w = SILENT.has(script) ? full : full.replace(/[नण]्$|ൻ$/, ""), rang = w !== full;
  const { all, each } = script === TAMIL ? READ.tamil : script ? READ.indic : READ.latin;
  if (!w || !all.test(w)) return null;
  const bols = [...w.matchAll(each)].map((m): Bol => (m[1] ? "na" : "ge"));
  const silent = SILENT.has(script) && bols.length > 1 && /[क-ह]$/.test(w);
  return { bols, sure: !doubtful.has(w) && !NO.test(w) && !silent && !rang };
}
/** Letters spelled out one by one: "G A N A G G G". */
const SPELLED = /^(?:[ng][aeh]*)+$/;
/** Enough to be a beat, and not a word that happens to sound like one. */
const beat = (b: Bol[]) => b.length >= 3 && b.includes("na") && b.includes("ge");

/** The drums they named, in their order. Null when they are saying something else, such as a question or a plain "no".
 *  `easy`: they have just been asked for drum talk, so two sounds are enough, even when they were written down as real words: "gay na", "no no". */
export function readBols(words: string, easy = false): Bol[] | null {
  const all = (plain(words).match(/[\p{L}\p{M}]+/gu) ?? []).filter((w) => !fillers.has(w));
  if (!all.length) return null;
  if (all.length >= 3 && all.every((w) => /^[a-z]$/.test(w)) && SPELLED.test(all.join(""))) return all.filter((w) => w === "n" || w === "g").map((w): Bol => (w === "n" ? "na" : "ge")).slice(0, LONGEST);
  const read = all.map(readWord), said = read.flatMap((r) => r?.bols ?? []);
  if (read.every((r) => r)) return read.every((r) => r!.sure) || beat(said) || (easy && said.length > 1) ? said.slice(0, LONGEST) : null;
  // "Teacher, na na ge na": one or two other words around a clear beat. A question about the beat is still a question.
  const other = read.filter((r) => !r).length, first = read.findIndex((r) => r), last = read.findLastIndex((r) => r);
  const clear = read.slice(first, last + 1).every((r) => r) && read.every((r) => !r || r.sure);
  return other <= 2 && clear && said.length >= 4 && beat(said) && !/[?？]/.test(words) && !all.some(asks) ? said.slice(0, LONGEST) : null;
}
