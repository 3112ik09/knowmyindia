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
// lib/places.ts reads this file too. That is safe only while both use each other inside functions, never while loading.
import { PLACES, shown } from "./places";
import type { SignedLine } from "./story";

export type Content = typeof en;
/** A place that is not `ready` may still have no words in some languages. Those guides do not know it: see `shown` in lib/places.ts. */
export const CONTENT: Partial<Record<Language, Content>> = { "hi-IN": hi, "en-IN": en, "ta-IN": ta as Content, "te-IN": te as Content, "kn-IN": kn as Content, "mr-IN": mr as Content, "bn-IN": bn as Content, "gu-IN": gu as Content, "ml-IN": ml as Content, "pa-IN": pa as Content, "od-IN": or as Content };
export const HELLO: Partial<Record<Language, { guide: string; text: string }>> = hello;

/** A language nobody has read yet, or a place that is not finished, is shown only while we work on it, never on the public site.
 *  SHOW_UNFINISHED=1 is for one staged build with live calls, to try on a phone. Never set it in the project's own settings. */
export const working = () => process.env.NODE_ENV !== "production" || process.env.VERCEL_ENV === "preview" || process.env.SHOW_UNFINISHED === "1";
export const openLanguages = () => (Object.keys(GUIDES) as Language[]).filter((l) => CONTENT[l] && HELLO[l] && (CONTENT[l].checked || working()));
export const isOpen = (l: Language) => openLanguages().includes(l);

/** Puts the guide's name into the words that mention it. */
const named = <T,>(x: T, name: string): T =>
  (typeof x === "string" ? x.replaceAll("{guide}", name) : Array.isArray(x) ? x.map((y) => named(y, name)) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, named(v, name)])) : x) as T;

export type LineOf = SignedLine & { file: string };
export type Kit = { language: Language; guide: Guide; words: Content; lines: Record<string, LineOf>; /** The other open languages: the question to change to them, in that language, and their tag. */ offers: Partial<Record<Language, { ask: string; tag: string }>> };
const spoken = (l: Language, f: Fixed): LineOf => ({ who: f.who, text: f.text, language: l, speaker: f.speaker, mark: f.file, file: f.file });

/** The words without the places this guide may not show here, so that nobody finds an unfinished place in the page's data. */
function openWords(language: Language): Content {
  const words = CONTENT[language]!, shut = PLACES.filter((p) => !shown(p, language)).map((p) => p.id);
  const without = <T extends object>(from: T, keys: string[]) => Object.fromEntries(Object.entries(from).filter(([k]) => !keys.includes(k))) as T;
  return { ...without(words, shut), places: without(words.places, shut), lines: without(words.lines, shut.map((id) => `go-${id}`)) };
}
/** Everything a page needs for one guide. Call it only for an open language. */
export function kitFor(language: Language): Kit {
  const guide = GUIDES[language]!, words = named(openWords(language), guide.name), others = openLanguages().filter((l) => l !== language);
  return {
    language, guide, words,
    lines: Object.fromEntries(fixedLines(guide, words, HELLO[language]!.text).map((f) => [f.id, spoken(language, f)])),
    offers: Object.fromEntries(others.map((l) => [l, { ask: CONTENT[l]!.common.offer, tag: GUIDES[l]!.tag }])),
  };
}
/** The places whose words are in content/. */
export type StoryId = keyof Content["places"];
/** `repeats`: words that only say our question back. They count for nothing, unless one of `adds` is there too. */
export type Heard = { reason: string[]; near: string[]; repeats?: string[]; adds?: string[] };
/** The telling words of a place in every open language, because a visitor may answer in another one. */
export const heardWords = (place: string) => {
  const all = openLanguages().map((l) => (CONTENT[l]![place as StoryId] as { heard?: Heard } | undefined)?.heard), join = (k: keyof Heard) => all.flatMap((h) => h?.[k] ?? []);
  return { reason: join("reason"), near: join("near"), repeats: join("repeats"), adds: join("adds") };
};
export const languageOfTag = (tag: unknown) => openLanguages().find((l) => GUIDES[l]!.tag === tag);
