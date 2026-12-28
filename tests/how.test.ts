import { expect, test } from "vitest";
import { stepsOf } from "@/lib/how";
import { CONTENT, openLanguages } from "@/lib/content";

const base = { words: "cool wind", by: "typing" as const, judged: true, understood: "partly" as const, judge: "prism" as const, checked: false, line: { text: "Yes, cool air!" }, voiced: true, mock: false };
const short = (k: Parameters<typeof stepsOf>[0]) => stepsOf(k).map((s) => [s.label, s.value ?? s.quote, s.by]);

test("a live reply names each product that ran", () => {
  expect(short({ ...base, by: "voice" })).toEqual([["heard", "cool wind", "Saaras v4"], ["answer", "partly", "Sarvam Prism"], ["reply", "now", "Sarvam 105B"], ["voice", "spoken", "Bulbul v4 Flash"]]);
});
test("the reply it is about is quoted, because the guide may have moved on", () => {
  expect(stepsOf(base).find((s) => s.label === "reply")?.quote).toBe("Yes, cool air!");
});
test("typed words name no hearing, and 105B is named when it judged", () => {
  expect(short({ ...base, judge: "105b" }).slice(0, 2)).toEqual([["wrote", "cool wind", undefined], ["answer", "partly", "Sarvam 105B"]]);
});
test("a line written and recorded earlier says so, and no live voice is claimed", () => {
  expect(short({ ...base, line: { text: "Yes, cool air!", file: "/audio/en/x.mp3" } }).slice(2)).toEqual([["reply", "before", undefined]]);
});
test("no voice step when the sound was off, and no verdict where nothing is asked", () => {
  expect(short({ ...base, voiced: false, judged: false, judge: undefined })).toEqual([["wrote", "cool wind", undefined], ["reply", "now", "Sarvam 105B"]]);
});
test("practice mode never names a Sarvam product", () => {
  expect(stepsOf({ ...base, by: "voice", judge: undefined, mock: true }).some((s) => s.by)).toBe(false);
});
test("every language has the panel's words", () => {
  for (const l of openLanguages()) { const { how } = CONTENT[l]!; expect(how.ask, l).toContain("{guide}"); expect(Object.keys(how), l).toEqual(Object.keys(CONTENT["en-IN"]!.how)); for (const w of Object.values(how)) expect(w.trim(), l).not.toBe(""); }
});
