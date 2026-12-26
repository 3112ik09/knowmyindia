// Every word the visitor sees or hears, by language. English is the master. Drafts come from scripts/words.mjs.
import en from "@/content/en.json";
import hi from "@/content/hi.json";
import ta from "@/content/ta.json";
import te from "@/content/te.json";
import kn from "@/content/kn.json";
import mr from "@/content/mr.json";
import bn from "@/content/bn.json";
import gu from "@/content/gu.json";
import ml from "@/content/ml.json";
import pa from "@/content/pa.json";
import or from "@/content/or.json";
import hello from "@/content/hello.json";
import { fixedLines, type Fixed } from "./fixed";
import { GUIDES, type Guide } from "./guides";
import type { Language } from "./languages";
import type { SignedLine } from "./story";

export type Content = typeof en;
export const CONTENT: Partial<Record<Language, Content>> = { "hi-IN": hi, "en-IN": en, "ta-IN": ta, "te-IN": te, "kn-IN": kn, "mr-IN": mr, "bn-IN": bn, "gu-IN": gu, "ml-IN": ml, "pa-IN": pa, "od-IN": or };
export const HELLO: Partial<Record<Language, { guide: string; text: string }>> = hello;

/** A language nobody has read yet is shown only while we work on it, never on the public site. */
const working = () => process.env.NODE_ENV !== "production" || process.env.VERCEL_ENV === "preview";
export const openLanguages = () => (Object.keys(GUIDES) as Language[]).filter((l) => CONTENT[l] && HELLO[l] && (CONTENT[l].checked || working()));
export const isOpen = (l: Language) => openLanguages().includes(l);

/** Puts the guide's name into the words that mention it. */
const named = <T,>(x: T, name: string): T =>
  (typeof x === "string" ? x.replaceAll("{guide}", name) : Array.isArray(x) ? x.map((y) => named(y, name)) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, named(v, name)])) : x) as T;

export type LineOf = SignedLine & { file: string };
export type Kit = { language: Language; guide: Guide; words: Content; lines: Record<string, LineOf>; /** The other open languages: the question to change to them, in that language, and their tag. */ offers: Partial<Record<Language, { ask: string; tag: string }>> };
const spoken = (l: Language, f: Fixed): LineOf => ({ who: f.who, text: f.text, language: l, speaker: f.speaker, mark: f.file, file: f.file });

/** Everything a page needs for one guide. Call it only for an open language. */
export function kitFor(language: Language): Kit {
  const guide = GUIDES[language]!, words = named(CONTENT[language]!, guide.name), others = openLanguages().filter((l) => l !== language);
  return {
    language, guide, words,
    lines: Object.fromEntries(fixedLines(guide, words, HELLO[language]!.text).map((f) => [f.id, spoken(language, f)])),
    offers: Object.fromEntries(others.map((l) => [l, { ask: CONTENT[l]!.common.offer, tag: GUIDES[l]!.tag }])),
  };
}
/** The places whose words are in content/. */
export type StoryId = keyof Content["places"];
type Heard = { reason: string[]; near: string[] };
/** The telling words of a place in every open language, because a visitor may answer in another one. */
export const heardWords = (place: string) => { const all = openLanguages().map((l) => (CONTENT[l]![place as StoryId] as { heard?: Heard } | undefined)?.heard ?? { reason: [], near: [] }); return { reason: all.flatMap((h) => h.reason), near: all.flatMap((h) => h.near) }; };
export const languageOfTag = (tag: unknown) => openLanguages().find((l) => GUIDES[l]!.tag === tag);
