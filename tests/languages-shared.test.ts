import { expect, test } from "vitest";
import { plainMap } from "@/lib/map-talk";
import { readTurn } from "@/lib/stories/daulatabad";
import { readHour } from "@/lib/stories/konark";
import { readWindow } from "@/lib/stories/hawa-mahal";
import { CONTENT } from "@/lib/content";
import type { Language } from "@/lib/languages";
import { PLACES } from "@/lib/places";

test("a refusal is not a choice, even when the 'not' comes late", () => {
  for (const w of ["বাঁ দিকে যেতে চাই না", "বাঁ দিকে যাওয়া যাবে না"]) expect(readTurn(w), w).toBeNull();
  expect(readTurn("বাঁ দিকে যেতে চাই না, ডান দিকে")).toBe("right");
});
test("asking which of the two is not a choice", () => {
  for (const w of ["বাঁ না ডান?", "বাঁ দিকে, না ডান দিকে?", "Left, right?"]) expect(readTurn(w), w).toBeNull();
  expect(readWindow("ছোট না বড়?")).toBeNull();
  expect(readTurn("বাঁ না, ডান")).toBe("right"); expect(readTurn("Left?")).toBe("left");
});
test("asking where a place is does not open it", () => {
  for (const [w, l] of [["হাম্পি কোথায়?", "bn-IN"], ["हंपी कुठे आहे?", "mr-IN"], ["Where is Hampi?", "en-IN"], ["हम्पी कहाँ है?", "hi-IN"]] as const) expect(plainMap(w, l, null), w).toBeNull();
  expect(plainMap("Hampi", "en-IN", null)).toEqual({ do: "visit", place: "hampi" });
});
test("quarter hours are not read as the full hour", () => {
  for (const w of ["सव्वा नऊ वाजले", "पावणे दहा वाजले", "सवा नौ बजे", "quarter past nine"]) expect(readHour(w), w).toBeNull();
  expect(readHour("नऊ वाजले")).toBe(9);
});
test("\"open the small ones, so nobody sees\" still chooses the small windows", () => {
  for (const w of ["નાની બારીઓ ખોલ, કોઈ ન જુએ", "નાની બારીઓ ખોલ જેથી કોઈ ન જુએ", "ছোট জানলা খোলো, কেউ যেন না দেখে"]) expect(readWindow(w), w).toBe("small");
  expect(readWindow("মোট বড় জানলা খুলব না")).toBeNull();
});
test("Gujarati: a quarter to nine, three in the afternoon, and Modhera", () => {
  expect(readHour("પોણા નવ વાગ્યા")).toBeNull(); expect(readHour("બપોર ના ત્રણ વાગ્યા")).toBe(3); expect(readHour("બપોરના ત્રણ વાગ્યા")).toBe(3);
  expect(plainMap("મોઢેરા સૂર્ય મંદિર", "gu-IN", null)).toEqual({ do: "unclear", place: null });
});
test("Punjabi: the straight hand is the right one", () => {
  expect(readTurn("ਸਿੱਧੇ ਹੱਥ")).toBe("right"); expect(readTurn("ਉਲਟੇ ਹੱਥ ਚੱਲੀਏ")).toBe("left"); expect(readTurn("ਸਿੱਧੇ ਚੱਲੋ")).toBeNull();
});
test("on the map, the name of every open place is understood in every language", () => {
  for (const l of Object.keys(CONTENT) as Language[]) for (const p of PLACES.filter((p) => p.ready)) {
    expect(plainMap((CONTENT[l]!.places as Record<string, { name: string }>)[p.id].name, l, "golconda"), `${l} ${p.id}`).toEqual({ do: "visit", place: p.id });
  }
});
