import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { findPlace, mapsLink, PLACES, voiceOf } from "@/lib/places";
import type { Language } from "@/lib/languages";
import * as golconda from "@/lib/stories/golconda";
import * as gumbaz from "@/lib/stories/gol-gumbaz";
import * as konark from "@/lib/stories/konark";
import * as daulatabad from "@/lib/stories/daulatabad";
import * as hawa from "@/lib/stories/hawa-mahal";
import * as hampi from "@/lib/stories/hampi";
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
  daulatabad: { story: daulatabad, other: {} }, "hawa-mahal": { story: hawa, other: {} }, hampi: { story: hampi, other: {} },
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
test("every place links to Google Maps with a plain, safe address", () => {
  for (const p of PLACES) {
    const u = new URL(mapsLink(p));
    expect(u.origin + u.pathname).toBe("https://www.google.com/maps/search/");
    expect(u.searchParams.get("query")).toBe(p.mapsQuery);
  }
});
test("Daulatabad: left and right are understood in many languages", () => {
  const say = {
    left: ["Left.", "go left", "Shall we go left?", "बाएँ", "बाएं चलो", "बाईं तरफ़", "लेफ्ट", "उल्टे हाथ", "डावीकडे", "डावीकडे जाऊया.", "ఎడమ", "ಎಡಕ್ಕೆ", "ବାମ", "বাম দিকে", "ડાબી બાજુ", "ਖੱਬੇ", "இடது", "ഇടത്", "bats on the right, so left", "right, no, left", "there are worn steps on the left, so go left", "Not right. Left.", "no, not right, left", "नहीं, बाएँ", "दाएँ नहीं बाएँ", "नाही, डावीकडे", "you are right, go left"],
    right: ["Right!", "the right one", "दाएँ", "दाएं", "दाहिने चलो", "राइट", "सीधे हाथ", "उजवीकडे", "उजव्या बाजूला", "కుడి", "ಬಲಕ್ಕೆ", "ଡାହାଣ", "ডান দিকে", "જમણી બાજુ", "ਸੱਜੇ", "வலது", "വലത്", "there is light on the right, so right", "I feel air on the right so go right", "go towards the light on the right", "हवा दाईं तरफ़ है, दाएँ चलो", "don't go left, go right"],
  };
  for (const [way, list] of Object.entries(say)) for (const w of list) expect(daulatabad.readTurn(w), w).toBe(way);
  for (const w of ["", "left or right?", "बाएँ या दाएँ?", "डावीकडे की उजवीकडे?", "not left", "What is on the left?", "why right", "the bats are on the right", "that's right", "सीधे चलो", "who are you", "I am scared", "बाएँ नहीं", "You are right, it is dark", "that is right", "I'm right here", "right behind you", "right now", "bats on the right, don't go right"]) expect(daulatabad.readTurn(w), w).toBeNull();
  for (const w of ["Which way should I go?", "which way?", "left or right?", "किधर जाऊँ?", "कहाँ जाऊँ?", "कुठे जाऊ?", "बाएँ या दाएँ?"]) expect(daulatabad.asksWay(w), w).toBe(true);
  for (const w of ["Who built this?", "Where are we?", "I am scared"]) expect(daulatabad.asksWay(w), w).toBe(false);
});
test("Daulatabad: each clue points the way the route goes", () => {
  // A clue names one side. Only the bats are a warning, so that turn goes the other way.
  daulatabad.ROUTE.forEach((way, i) => {
    const line = daulatabad.LINES[`clue${i + 1}` as daulatabad.DaulatabadLine]["en-IN"], side = /left/.test(line) ? "left" : "right";
    expect(/bats/.test(line) ? (side === "left" ? "right" : "left") : side).toBe(way);
  });
});
test("Hawa Mahal: small and big windows are understood", () => {
  for (const w of ["small", "open the small windows", "छोटी खिड़कियाँ खोलो", "chhoti wali", "not the big one, the small ones", "बड़ी नहीं, छोटी", "लहान"]) expect(hawa.readWindow(w), w).toBe("small");
  for (const w of ["the big one", "open the huge window", "बड़ी खिड़की खोलो", "badi", "मोठी खिडकी"]) expect(hawa.readWindow(w), w).toBe("big");
  for (const w of ["", "open the windows", "small or big?", "why so small?", "who are you", "छोटी या बड़ी?", "not the big one"]) expect(hawa.readWindow(w), w).toBeNull();
});
test("Hampi: column numbers are understood, and nothing else is taken for them", () => {
  for (const [w, notes] of [["two, four, one", [1, 3, 0]], ["2 4 1", [1, 3, 0]], ["241", [1, 3, 0]], ["दो चार एक", [1, 3, 0]], ["ಎರಡು ನಾಲ್ಕು ಒಂದು", [1, 3, 0]], ["Three.", [2]]] as const) expect(hampi.readNotes(w), w).toEqual(notes);
  for (const w of ["", "how do they sing", "one of these is thick", "why are there five columns", "9"]) expect(hampi.readNotes(w), w).toBeNull();
  expect(hampi.TUNE.every((n) => n in hampi.COLUMNS)).toBe(true);
});
test("Hawa Mahal: asking how many windows there are does not open them", () => {
  expect(hawa.readWindow("छोटी खिड़कियाँ कितनी हैं?")).toBeNull();
  expect(hawa.readWindow("छोटी खिड़कियाँ खोलो")).toBe("small");
});
