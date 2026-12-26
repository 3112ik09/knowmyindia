import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { findPlace, PLACES, voiceOf } from "@/lib/places";
import type { Language } from "@/lib/languages";
import * as golconda from "@/lib/stories/golconda";
import * as gumbaz from "@/lib/stories/gol-gumbaz";
import * as konark from "@/lib/stories/konark";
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
const STORIES = {
  golconda: { story: golconda, other: golconda.MESSENGER }, "gol-gumbaz": { story: gumbaz, other: gumbaz.FRIEND }, konark: { story: konark, other: {} },
};
test("the second voice never sounds like the guide", () => {
  for (const [id, { other }] of Object.entries(STORIES))
    for (const [l, speaker] of Object.entries(other)) expect(voiceOf(findPlace(id)!, l as Language)).not.toBe(speaker);
});
test("every written line is short enough to say in 10 seconds", () => {
  for (const { story } of Object.values(STORIES))
    for (const words of Object.values(story.LINES)) for (const text of Object.values(words) as string[]) expect(text.length).toBeLessThanOrEqual(MAX_LINE);
});
test("every line, screen word and fact is in all three languages", () => {
  for (const [id, { story }] of Object.entries(STORIES)) {
    const place = findPlace(id)!;
    for (const words of [...Object.values(story.LINES), ...Object.values(story.UI)]) expect(Object.keys(words)).toEqual(place.languages);
    expect(Object.keys(story.FACTS).sort()).toEqual(place.facts.map((f) => f.id).sort());
  }
});
test("Konark: the sun stops on wide spokes, and the right time is always offered", () => {
  for (let h = 6; h <= 18; h += 0.1) {
    const at = konark.nearestSpoke(h);
    expect(at % 3).toBe(0);
    expect(konark.choices(at)).toContain(at);
    expect(new Set(konark.choices(at).map((c) => konark.hourText(c, "en-IN"))).size).toBe(3);
  }
});
test("Konark: a time is understood in the visitor's words", () => {
  for (const [words, hour] of [["It is nine o'clock", 9], ["नौ बजे", 9], ["तीन बजे हैं", 3], ["दोपहर के बारह", 12], ["ନଅଟା", 9], ["ତିନିଟା ବାଜିଛି", 3], ["୯ଟା", 9], ["3 pm", 3], ["9:00", 9], ["साढ़े 7 बजे", 7.5], ["9am", 9], ["3pm", 3], ["9 a.m.", 9], ["9:00am", 9], ["nau baje", 9], ["do baje", 2], ["tinita bajichi", 3], ["Is it nine?", 9], ["I think it's nine", 9], ["दोपहर के तीन बजे", 3], ["half past nine", 9.5], ["डेढ़ बजे", 1.5], ["क्या नौ बजे हैं?", 9], ["noon", 12], ["ବାରଟା", 12]] as const)
    expect(konark.readHour(words), words).toBe(hour);
  for (const words of ["Why is it round?", "nine or three", "मुझे नहीं पता", "who are you", "What is the height of the temple?", "Is this one real?", "Why three hours?", "Do seven horses pull it?", "दोस्त, यह पहिया किसने बनाया?", "मेरे विचार से यह सुंदर है", "ଗୋଟିଏ ପ୍ରଶ୍ନ ଅଛି", "It has 24 wheels", "What happens at nine o'clock?"]) expect(konark.readHour(words), words).toBeNull();
  expect(konark.sameTime(3, 15)).toBe(true);
  expect(konark.sameTime(9, 15)).toBe(false);
});
