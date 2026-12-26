import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { findPlace, PLACES, voiceOf } from "@/lib/places";
import { FACTS, LINES, MESSENGER, type GolcondaLanguage } from "@/lib/stories/golconda";
import { MAX_LINE } from "@/lib/story";
test("place and fact ids are unique", () => {
  expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length);
  for (const p of PLACES) expect(new Set(p.facts.map((f) => f.id)).size).toBe(p.facts.length);
});
test("a place marked ready has a scene to open", () => {
  for (const p of PLACES.filter((p) => p.ready)) expect(existsSync(`app/place/${p.id}/page.tsx`)).toBe(true);
});
test("an unknown place is not found", () => expect(findPlace("atlantis")).toBeUndefined());
test("every guide has a voice made for each of their languages, and no two guides share one", () => {
  const all = PLACES.flatMap((p) => p.languages.map((l) => voiceOf(p, l)!));
  expect(new Set(all).size).toBe(all.length);
  for (const p of PLACES) for (const l of p.languages) expect(voiceOf(p, l)).toContain(`_${l === "od-IN" ? "or" : l.slice(0, 2)}_`);
});
test("the messenger never sounds like Bashir", () => {
  for (const [l, speaker] of Object.entries(MESSENGER)) expect(voiceOf(findPlace("golconda")!, l as GolcondaLanguage)).not.toBe(speaker);
});
test("every Golconda line is short enough to say in 10 seconds", () => {
  for (const words of Object.values(LINES)) for (const text of Object.values(words)) expect(text.length).toBeLessThanOrEqual(MAX_LINE);
});
test("every Golconda fact is translated", () => {
  expect(Object.keys(FACTS).sort()).toEqual(findPlace("golconda")!.facts.map((f) => f.id).sort());
});
