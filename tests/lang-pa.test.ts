// What a visitor may say in Punjabi, on the map and at the six places.
import { expect, test } from "vitest";
import { mockReply } from "@/lib/guide";
import { plainMap } from "@/lib/map-talk";
import { findPlace } from "@/lib/places";
import { asksWay, readTurn } from "@/lib/stories/daulatabad";
import { readNotes } from "@/lib/stories/hampi";
import { readShut, readWindow } from "@/lib/stories/hawa-mahal";
import { readHour, wrongHalf } from "@/lib/stories/konark";

test("Punjabi on the map: yes, no, another, and a name", () => {
  const pa = (w: string) => plainMap(w, "pa-IN", "golconda"), to = (place: string) => ({ do: "visit", place });
  for (const w of ["ਹਾਂ", "ਹਾਂਜੀ, ਚੱਲੀਏ!", "ਠੀਕ ਹੈ", "ਚਲੋ", "ਆਹੋ", "ਕਿਉਂ ਨਹੀਂ", "ਕਿਉਂ ਨਾ, ਚੱਲੀਏ", "ਕਿਉ ਨਹੀ"]) expect(pa(w), w).toEqual(to("golconda"));
  for (const w of ["ਨਹੀਂ", "ਨਾ ਜੀ", "ਕਿਤੇ ਹੋਰ", "ਨਹੀਂ, ਕੋਈ ਹੋਰ ਥਾਂ", "ਅਗਲੀ ਜਗ੍ਹਾ"]) expect(pa(w), w).toEqual({ do: "next", place: null });
  for (const w of ["ਹੰਪੀ", "ਹਂਪੀ ਚੱਲੀਏ", "ਹੰਪੀ ਵੇਖਣਾ ਹੈ"]) expect(pa(w), w).toEqual(to("hampi"));
  for (const w of ["ਕੋਨਾਰਕ ਚਲੀਏ", "ਸੂਰਜ ਮੰਦਿਰ ਨੂੰ ਚੱਲੀਏ"]) expect(pa(w), w).toEqual(to("konark"));
  for (const [w, p] of [["ਜੈਪੁਰ", "hawa-mahal"], ["ਗੋਲ ਗੁੰਬਦ", "gol-gumbaz"], ["ਗੋਲਕੋਂਡਾ", "golconda"], ["ਦੌਲਤਾਬਾਦ ਜਾਣਾ ਹੈ", "daulatabad"]] as const) expect(pa(w), w).toEqual(to(p));
  for (const w of ["ਹੰਪੀ ਨਹੀਂ", "ਹੰਪੀ ਵੇਖ ਲਿਆ", "ਹੰਪੀ ਪਹਿਲਾਂ ਹੀ ਵੇਖਿਆ", "ਹੰਪੀ ਕਿੱਥੇ ਹੈ?", "ਹੰਪੀ ਕਿਥੇ ਹੈ", "ਹੰਪੀ ਕੀ ਹੈ?", "ਕਿਉਂ?", "ਮੈਨੂੰ ਪਤਾ ਨਹੀਂ", "ਠੀਕ ਨਹੀਂ"]) expect(pa(w), w).toBeNull();
});
test("Punjabi at Konark: the time", () => {
  for (const [w, h] of [["ਨੌਂ ਵਜੇ", 9], ["ਨੌ ਵੱਜੇ ਨੇ", 9], ["ਮੈਨੂੰ ਲੱਗਦਾ ਨੌਂ", 9], ["ਹੁਣ ਤਿੰਨ ਵੱਜ ਗਏ", 3], ["ਤਿਨ ਵਜੇ", 3], ["ਇੱਕ ਵਜੇ", 1], ["ਬਾਰਾਂ", 12], ["ਦੁਪਹਿਰ", 12], ["ਦੁਪਹਿਰ ਦੇ ਤਿੰਨ ਵਜੇ", 3], ["੯ ਵਜੇ", 9], ["ਸਵੇਰੇ 6 ਵਜੇ", 6], ["ਛੇ", 6], ["ਸਾਢੇ ਨੌਂ", 9.5], ["ਡੇਢ ਵਜੇ", 1.5], ["ਢਾਈ ਵਜੇ", 2.5]] as const) expect(readHour(w), w).toBe(h);
  for (const w of ["ਕਿੰਨੇ ਵਜੇ ਨੇ?", "ਤਿੰਨ ਘੰਟੇ ਕਿਉਂ?", "ਇੱਕ ਸਵਾਲ ਹੈ", "ਸੱਤ ਘੋੜੇ ਨੇ", "ਨੌਂ ਜਾਂ ਤਿੰਨ", "ਸਵਾ ਨੌਂ ਵਜੇ", "ਪੌਣੇ ਨੌਂ ਵਜੇ", "ਨੌਂ ਵਜੇ ਨਹੀਂ", "ਮੈਨੂੰ ਨਹੀਂ ਪਤਾ", "ਮੈਨੂੰ ਦੱਸ", "ਸਾਡੇ ਕੋਲ"]) expect(readHour(w), w).toBeNull();
  for (const [w, h] of [["ਸ਼ਾਮ ਦੇ ਛੇ ਵਜੇ", 6], ["ਸਵੇਰੇ ਛੇ ਵਜੇ", 18], ["ਰਾਤ ਦੇ ਬਾਰਾਂ", 12], ["ਤੜਕੇ ਤਿੰਨ", 15]] as const) expect(wrongHalf(w, h), w).toBe(true);
  for (const [w, h] of [["ਸਵੇਰ ਦੇ ਛੇ", 6], ["ਸ਼ਾਮੀਂ ਛੇ ਵਜੇ", 18], ["ਦੁਪਹਿਰ ਦੇ ਬਾਰਾਂ", 12], ["ਛੇ ਵਜੇ", 18]] as const) expect(wrongHalf(w, h), w).toBe(false);
});
test("Punjabi at Daulatabad: left and right, with no and questions", () => {
  for (const w of ["ਖੱਬੇ", "ਖਬੇ ਪਾਸੇ", "ਖੱਬੇ ਹੱਥ ਮੁੜ", "ਲੈਫਟ", "ਸੱਜੇ ਨਹੀਂ, ਖੱਬੇ", "ਸੱਜੇ ਨਾ ਜਾ, ਖੱਬੇ ਚੱਲ", "ਚਮਗਿੱਦੜ ਸੱਜੇ ਪਾਸੇ ਨੇ, ਖੱਬੇ ਚੱਲੀਏ"]) expect(readTurn(w), w).toBe("left");
  for (const w of ["ਸੱਜੇ", "ਸਜੇ ਪਾਸੇ ਚਲੀਏ", "ਰਾਈਟ", "ਸੱਜੀ ਤਰਫ਼", "ਹਵਾ ਆ ਰਹੀ ਹੈ, ਇਸ ਲਈ ਸੱਜੇ", "ਖੱਬੇ ਨਹੀਂ ਸੱਜੇ"]) expect(readTurn(w), w).toBe("right");
  for (const w of ["ਖੱਬੇ ਕਿ ਸੱਜੇ?", "ਸੱਜੇ ਜਾਂ ਖੱਬੇ?", "ਖੱਬੇ ਜਾ ਸੱਜੇ", "ਖੱਬੇ ਨਹੀਂ", "ਸੱਜੇ ਨਾ ਜਾ", "ਸੱਜੇ ਪਾਸੇ ਕੀ ਹੈ?", "ਸੱਜੇ ਕਿਉਂ", "ਚਮਗਿੱਦੜ ਸੱਜੇ ਪਾਸੇ ਨੇ", "ਹਵਾ ਸੱਜੇ ਪਾਸੇ ਚੱਲ ਰਹੀ ਹੈ", "ਸਹੀ", "ਠੀਕ ਹੈ", "ਤੂੰ ਸਹੀ ਕਿਹਾ", "ਸਿੱਧੇ ਚੱਲੋ", "ਸੱਜਣਾ", "ਮੈਨੂੰ ਡਰ ਲੱਗਦਾ"]) expect(readTurn(w), w).toBeNull();
  for (const w of ["ਕਿਹੜੇ ਪਾਸੇ ਜਾਣਾ?", "ਕਿਧਰ ਜਾਈਏ?", "ਕਿਥੇ ਜਾਵਾਂ", "ਖੱਬੇ ਕਿ ਸੱਜੇ?", "ਫੇਰ ਦੱਸ", "ਮੇਰੀ ਮਦਦ ਕਰ", "ਇਸ਼ਾਰਾ ਦੇ"]) expect(asksWay(w), w).toBe(true);
  for (const w of ["ਇਹ ਕਿਸ ਨੇ ਬਣਾਇਆ?", "ਅਸੀਂ ਕਿੱਥੇ ਹਾਂ?", "ਮੈਨੂੰ ਡਰ ਲੱਗਦਾ"]) expect(asksWay(w), w).toBe(false);
});
test("Punjabi at Hawa Mahal and Hampi: windows and notes", () => {
  for (const w of ["ਛੋਟੀਆਂ ਬਾਰੀਆਂ ਖੋਲ੍ਹ", "ਨਿੱਕੀਆਂ", "ਨਿਕੀਆਂ ਖੋਲ", "ਵੱਡੀ ਨਹੀਂ, ਛੋਟੀ"]) expect(readWindow(w), w).toBe("small");
  for (const w of ["ਵੱਡੀ ਬਾਰੀ ਖੋਲ੍ਹ", "ਵਡੀ", "ਵੱਡੀ ਵਾਲੀ"]) expect(readWindow(w), w).toBe("big");
  for (const w of ["ਛੋਟੀ ਜਾਂ ਵੱਡੀ?", "ਵੱਡੀਆਂ ਬਾਰੀਆਂ ਕਿੰਨੀਆਂ ਨੇ?", "ਵੱਡੀ ਨਹੀਂ", "ਬੜੀ ਗਰਮੀ ਹੈ", "ਬਾਰੀ ਖੋਲ੍ਹ"]) expect(readWindow(w), w).toBeNull();
  for (const w of ["ਬੰਦ ਕਰ", "ਵੱਡੀ ਬਾਰੀ ਬੰਦ ਕਰ ਦੇ", "ਬੰਦ ਕਰ, ਕੋਈ ਵੇਖੇ ਨਾ"]) expect(readShut(w), w).toBe(true);
  for (const w of ["ਬੰਦ ਨਾ ਕਰ", "ਬੰਦ ਕਿਉਂ ਕਰੀਏ", "ਕੋਈ ਬੰਦਾ ਵੇਖਦਾ ਹੈ"]) expect(readShut(w), w).toBe(false);
  for (const w of ["ਦੋ, ਚਾਰ, ਇੱਕ", "ਦੂਜਾ, ਫਿਰ ਚੌਥਾ ਤੇ ਫਿਰ ਪਹਿਲਾ", "੨ ੪ ੧", "ਪਹਿਲਾਂ ਦੋ, ਫੇਰ ਚਾਰ, ਫੇਰ ਇਕ"]) expect(readNotes(w), w).toEqual([1, 3, 0]);
  expect(readNotes("ਤਿੰਨ ਨੰਬਰ ਥੰਮ੍ਹ")).toEqual([2]); expect(readNotes("ਪੰਜਵਾਂ")).toEqual([4]);
  for (const w of ["ਇੱਕ ਮੋਟਾ ਹੈ", "ਪੰਜ ਥੰਮ੍ਹ ਕਿਉਂ?"]) expect(readNotes(w), w).toBeNull();
});
test("Punjabi in practice mode: right and wrong at all six places", () => {
  const say = (id: string, w: string) => mockReply(findPlace(id)!, "pa-IN", w, "after").understood;
  for (const [id, right, wrong] of [
    ["golconda", ["ਗੁੰਬਦ ਕਰਕੇ", "ਆਵਾਜ਼ ਟਕਰਾ ਕੇ ਵਾਪਸ ਆਈ", "ਆਵਾਜ਼ ਗੂੰਜਦੀ ਹੈ"], ["ਹਵਾ ਲੈ ਗਈ", "ਅਸੀਂ ਜ਼ੋਰ ਨਾਲ ਤਾੜੀ ਮਾਰੀ"]],
    ["gol-gumbaz", ["ਕੰਧ ਦੇ ਨਾਲ-ਨਾਲ", "ਕੰਧ ਗੋਲ ਹੈ", "ਦੀਵਾਰ ਘੁੰਮਦੀ ਹੈ"], ["ਕੰਧ ਵਿੱਚ ਪਾਈਪ ਹੈ", "ਗੋਲ ਗੁੰਬਜ਼", "ਸਿੱਧੀ ਵਿਚਾਲਿਓਂ ਲੰਘੀ"]],
    ["konark", ["ਸੂਰਜ ਤੁਰਦਾ ਹੈ", "ਪਰਛਾਵਾਂ ਖਿਸਕਦਾ ਹੈ", "ਸੂਰਜ ਦੇ ਨਾਲ"], ["ਸੂਰਜ ਮੰਦਰ", "ਸੂਰਜ ਦਾ ਮੰਦਰ", "ਪੱਥਰ ਰੰਗ ਬਦਲਦਾ ਹੈ", "ਪਹੀਆ ਹੌਲੀ-ਹੌਲੀ ਘੁੰਮਦਾ ਹੈ"]],
    ["daulatabad", ["ਦੁਸ਼ਮਣ ਉਲਝ ਜਾਵੇ", "ਵੈਰੀ ਗੁਆਚ ਜਾਣ", "ਉਹ ਫਸ ਜਾਂਦੇ"], ["ਇਹ ਛੋਟਾ ਰਾਹ ਹੈ", "ਅੰਦਰ ਠੰਢਕ ਰਹਿੰਦੀ ਹੈ"]],
    ["hawa-mahal", ["ਹਵਾ ਆਉਂਦੀ ਹੈ, ਤੇ ਕੋਈ ਵੇਖ ਨਹੀਂ ਸਕਦਾ", "ਠੰਡ ਰਹੇ ਤੇ ਅਸੀਂ ਲੁਕੇ ਰਹੀਏ"], ["ਹਵਾ ਆਉਣ ਲਈ", "ਕੋਈ ਨਾ ਵੇਖੇ", "ਹਵਾ ਮਹਿਲ ਵੇਖਣ ਲਈ", "ਘੱਟਾ ਘੱਟ ਆਉਂਦਾ ਹੈ"]],
    ["hampi", ["ਹਰ ਇੱਕ ਕੰਬਦਾ ਹੈ", "ਕੋਈ ਮੋਟਾ ਕੋਈ ਪਤਲਾ", "ਸਾਈਜ਼ ਵੱਖਰਾ ਹੈ"], ["ਅੰਦਰੋਂ ਖੋਖਲੇ ਨੇ", "ਅੰਦਰ ਘੰਟੀ ਹੈ"]],
  ] as const) {
    for (const w of right) expect(say(id, w), `${id}: ${w}`).toBe("yes");
    for (const w of wrong) expect(say(id, w), `${id}: ${w}`).toBe("no");
  }
});
