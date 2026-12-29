import { existsSync, readdirSync } from "node:fs";
import { afterEach, expect, onTestFinished, test, vi } from "vitest";
import en from "@/content/en.json";
import { CONTENT, HELLO, kitFor, languageOfTag, openLanguages } from "@/lib/content";
import { GUIDES } from "@/lib/guides";
import type { Language } from "@/lib/languages";
import { PLACES, shown } from "@/lib/places";
import { MAX_LINE } from "@/lib/story";
afterEach(() => vi.unstubAllEnvs());

const languages = Object.keys(CONTENT) as Language[];
/** Every key, with its text. The words in a list are the visitor's own, so languages may have more or fewer. */
const flat = (x: unknown, at = ""): [string, unknown][] => x && typeof x === "object" && !Array.isArray(x) ? Object.entries(x).flatMap(([k, v]) => flat(v, `${at}/${k}`)) : [[at, x]];
/** A place that is not finished may still have no words at all in some languages. Hindi and English always have them. */
const missing = (l: Language) => PLACES.filter((p) => !p.ready && !shown(p, l)).map((p) => p.id);
const needs = (l: Language) => flat(en).filter(([k]) => !missing(l).some((id) => k.split("/").some((x) => x === id || x === `go-${id}`)));
test("every place has its words in Hindi and English, and a finished one in every language", () => {
  for (const l of languages) for (const p of PLACES) if (p.ready || l === "hi-IN" || l === "en-IN") expect(shown(p, l), `${l} ${p.id}`).toBe(true);
});
test("every language has every word that English has, and nothing is empty", () => {
  for (const l of languages) {
    const words = flat(CONTENT[l]);
    expect(words.map(([k]) => k).sort(), l).toEqual(needs(l).map(([k]) => k).sort());
    for (const [k, v] of words) if (k !== "/checked") expect(v, `${l} ${k}`).toSatisfy((x: string | string[]) => x.length > 0 && [x].flat().every((y) => y.trim()));
    for (const [k, v] of needs(l)) if (String(v).includes("{guide}")) expect(String(words.find(([w]) => w === k)![1]), `${l} ${k}`).toContain("{guide}");
  }
});
test("no other script appears in a guide's words", () => {
  const letters: Partial<Record<Language, RegExp>> = { "hi-IN": /\p{Script=Devanagari}/u, "en-IN": /[A-Za-z]/, "ta-IN": /\p{Script=Tamil}/u, "te-IN": /\p{Script=Telugu}/u, "kn-IN": /\p{Script=Kannada}/u,
    "mr-IN": /\p{Script=Devanagari}/u, "bn-IN": /\p{Script=Bengali}/u, "gu-IN": /\p{Script=Gujarati}/u, "ml-IN": /\p{Script=Malayalam}/u, "pa-IN": /\p{Script=Gurmukhi}/u, "od-IN": /\p{Script=Oriya}/u };
  for (const l of languages) {
    for (const [k, v] of flat({ ...CONTENT[l], checked: "", hello: HELLO[l]!.text }).filter(([k]) => !k.includes("/heard/"))) for (const c of String(v).replace(/\{(guide|n)\}/g, "").match(/\p{L}/gu) ?? []) expect(c, `${l} ${k}: ${v}`).toMatch(letters[l]!);
  }
});
test("every line that never changes is short, and its audio is saved", () => {
  for (const l of languages) {
    const lines = Object.values(kitFor(l).lines);
    for (const x of lines) { expect(x.text.length, x.text).toBeLessThanOrEqual(MAX_LINE); expect(existsSync(`public${x.file}`), `Run node scripts/voices.mjs. Missing: ${x.text}`).toBe(true); }
    expect(readdirSync(`public/audio/${GUIDES[l]!.tag}`).filter((f) => f.endsWith(".mp3"))).toHaveLength(lines.length);
  }
});
test("each guide's hello came from Sarvam for this guide, and says their name", () => {
  for (const l of languages) { expect(HELLO[l]!.guide).toBe(GUIDES[l]!.latin); expect(HELLO[l]!.text).toContain(GUIDES[l]!.name); }
});
test("each guide has their own voices, made for their language", () => {
  const all = languages.flatMap((l) => [GUIDES[l]!.speaker, GUIDES[l]!.second]);
  expect(new Set(all).size).toBe(all.length);
  for (const l of languages) for (const s of [GUIDES[l]!.speaker, GUIDES[l]!.second]) expect(s).toContain(`_${GUIDES[l]!.tag}_`);
});
test("the guide can suggest every place", () => {
  for (const l of languages) for (const p of PLACES.filter((p) => shown(p, l))) { expect(kitFor(l).lines[`go-${p.id}`]).toBeDefined(); expect(CONTENT[l]!.places).toHaveProperty(p.id); }
});
test("on the public site, a language that nobody has read is closed", () => {
  expect(openLanguages()).toEqual(languages);
  vi.stubEnv("NODE_ENV", "production"); vi.stubEnv("VERCEL_ENV", "production");
  expect(openLanguages()).toEqual(languages.filter((l) => CONTENT[l]!.checked));
  vi.stubEnv("VERCEL_ENV", "preview"); expect(openLanguages()).toEqual(languages);
  expect(languageOfTag("fr")).toBeUndefined();
});
test("on the public site, nothing about an unfinished place is in what a page is given", () => {
  // Everything as text, with the name of the Taj in each script.
  const all = (l: Language) => JSON.stringify(kitFor(l)), taj = /taj|ताज(?!़|ी|ा)|தாஜ்|తాజ్|ತಾಜ್|তাজমহল|તાજમહેલ|താജ്|ਤਾਜ ਮਹਿਲ|ତାଜମହଲ/i, withTaj = languages.filter((l) => shown(PLACES.find((p) => p.id === "taj-mahal")!, l));
  expect(withTaj).toEqual(languages);
  // Every place is finished now, so this closes one again to see that the rule still holds.
  const place = PLACES.find((p) => p.id === "taj-mahal")!; onTestFinished(() => { place.ready = true; }); place.ready = false;
  const here = () => { for (const l of withTaj) { const k = kitFor(l); expect(k.words).toHaveProperty("taj-mahal"); expect(k.words.places).toHaveProperty("taj-mahal"); expect(k.lines).toHaveProperty("go-taj-mahal"); expect(k.lines).toHaveProperty("taj-mahal-arrive"); } };
  here();
  const before = Object.fromEntries(languages.map((l) => [l, kitFor(l)]));
  vi.stubEnv("NODE_ENV", "production"); vi.stubEnv("VERCEL_ENV", "production");
  for (const l of languages) {
    expect(all(l), l).not.toMatch(taj);
    // and the finished places lose nothing
    for (const p of PLACES.filter((p) => p.ready)) { expect(kitFor(l).words[p.id as "konark"]).toEqual(before[l].words[p.id as "konark"]); expect(kitFor(l).lines[`go-${p.id}`]).toEqual(before[l].lines[`go-${p.id}`]); }
    expect(Object.keys(kitFor(l).lines)).toEqual(Object.keys(before[l].lines).filter((id) => !PLACES.some((p) => !p.ready && id.includes(p.id))));
  }
  vi.stubEnv("VERCEL_ENV", "preview"); here();
});
