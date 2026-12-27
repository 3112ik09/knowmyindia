// The three doors and the map with three worlds: what the visitor may say, and what the server makes of it.
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { POST as ask } from "@/app/api/ask/route";
import { POST as listen } from "@/app/api/listen/route";
import { suggestion } from "@/app/map/suggest";
import en from "@/content/en.json";
import { mapInstructions, mapSchema, plainMap, readMap } from "@/lib/map-talk";
import { PLACES } from "@/lib/places";
import { mapPath, pathOf, SOON, worldIn, WORLDS } from "@/lib/worlds";

beforeEach(() => { vi.stubEnv("SARVAM_MOCK", "1"); vi.stubEnv("SARVAM_API_KEY", "test-key"); });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
const hi = (s: string, offered: string | null = null) => plainMap(s, "hi-IN", offered), say = (s: string, offered: string | null = null) => plainMap(s, "en-IN", offered);
const to = (world: string) => ({ do: "world", place: null, world }), visit = (place: string) => ({ do: "visit", place }), next = { do: "next", place: null };

test("a world is understood without the model, at the doors and on any map", () => {
  for (const offered of [null, "golconda"]) {
    for (const w of ["Dances", "I want to dance", "let's go dancing", "yes, dances please"]) expect(say(w, offered), w).toEqual(to("dances"));
    for (const w of ["music", "Show me the instruments", "play some music"]) expect(say(w, offered), w).toEqual(to("music"));
    for (const w of ["नाच", "मुझे नाचना है", "नाच देखना है", "डांस", "डान्स करना है"]) expect(hi(w, offered), w).toEqual(to("dances"));
    for (const w of ["संगीत", "संगीत सुनना है", "म्यूज़िक", "music"]) expect(hi(w, offered), w).toEqual(to("music"));
  }
  for (const w of ["इमारतें", "इमारतों में चलो"]) expect(hi(w, "garba"), w).toEqual(to("monuments"));
  expect(say("monuments")).toEqual(to("monuments"));
});
test("a place in another world opens from anywhere", () => {
  for (const offered of [null, "golconda", "tabla"]) {
    expect(say("take me to Gujarat", offered)).toEqual(visit("garba")); expect(hi("गरबा", offered)).toEqual(visit("garba"));
    expect(say("Hampi", offered)).toEqual(visit("hampi"));
  }
  expect(hi("तबला बजाना है")).toEqual(visit("tabla")); expect(say("tabla", "garba")).toEqual(visit("tabla"));
});
test("what is still to come is named, and never opened", () => {
  expect(say("Bhangra")).toEqual({ ...to("dances"), soon: "bhangra" }); expect(say("take me to Punjab", "golconda")).toEqual({ ...to("dances"), soon: "bhangra" });
  expect(hi("सितार")).toEqual({ ...to("music"), soon: "sitar" }); expect(hi("असम चलो")).toEqual({ ...to("dances"), soon: "bihu" });
});
test("agreeing to a dance opens it, and asking for another does not", () => {
  for (const w of ["yes, let's dance", "I want to dance"]) expect(say(w, "garba"), w).toEqual(visit("garba"));
  expect(hi("चलो नाचें", "garba")).toEqual(visit("garba"));
  expect(say("another dance", "garba")).toEqual(next); expect(hi("कोई दूसरा नाच", "garba")).toEqual(next);
  expect(say("another monument", "golconda")).toEqual(next); expect(say("monuments", "golconda")).toEqual(to("monuments"));
});
test("a question, a refusal, or two worlds at once is left to the model", () => {
  for (const w of ["What is music?", "no dances", "dances or music", "I have seen the dances"]) expect(say(w), w).toBeNull();
  for (const w of ["नाच क्या है?", "नाच नहीं", "नाच या संगीत"]) expect(hi(w), w).toBeNull();
});
test("yes, no and somewhere else are as before", () => {
  for (const w of ["yes", "ok let's go", "why not"]) expect(say(w, "golconda"), w).toEqual(visit("golconda"));
  for (const w of ["no", "another", "next"]) expect(say(w, "golconda"), w).toEqual(next);
  for (const w of ["yes", "no"]) expect(say(w), w).toBeNull(); // nothing was offered at the doors
});
test("the model may name a world, and only one of ours", () => {
  const read = (x: object, offered: string | null = null) => readMap(JSON.stringify(x), "en-IN", offered);
  expect(read({ do: "world", place: "", world: "music" })).toEqual(to("music"));
  expect(read({ do: "world", place: "bihu", world: "music" })).toEqual({ ...to("dances"), soon: "bihu" }); // the name decides
  expect(read({ do: "world", place: "", world: "food" })).toEqual({ do: "unclear", place: null });
  expect(read({ do: "visit", place: "bhangra", world: "dances" })).toEqual({ do: "unclear", place: null });
  expect(read({ do: "visit", place: "" }, "golconda")).toEqual(visit("golconda"));
  expect(mapSchema("en-IN").properties.do.enum).toContain("world");
  for (const id of WORLDS.flatMap((w) => [...SOON[w]])) expect(mapInstructions("en-IN", null)).toContain(`[${id}]`);
});
test("the ask route passes a world on", async () => {
  const on = async (text: string) => (await ask(new Request("http://x/", { method: "POST", headers: { "x-forwarded-for": "worlds" }, body: JSON.stringify({ map: true, text, language: "en-IN", offered: null }) }))).json();
  expect(await on("I want to dance")).toMatchObject({ do: "world", world: "dances", mock: true });
  vi.stubEnv("SARVAM_MOCK", "0");
  vi.stubGlobal("fetch", async () => Response.json({ choices: [{ message: { content: JSON.stringify({ do: "world", place: "", world: "music" }) } }] }));
  expect(await on("could I perhaps hear something nice to listen to")).toMatchObject({ do: "world", world: "music", mock: false });
});
test("at the doors and on the map, speech recognition expects the names of the worlds", async () => {
  vi.stubEnv("SARVAM_MOCK", "0");
  const f = vi.fn(async (_url: string, _init: RequestInit) => Response.json({ transcript: "music", language_code: "en-IN" })); vi.stubGlobal("fetch", f);
  const form = new FormData(); form.append("place", "map"); form.append("language", "en-IN"); form.append("audio", new Blob([new Uint8Array(4000)], { type: "audio/wav" }));
  expect((await listen(new Request("http://x/", { method: "POST", headers: { "x-forwarded-for": "worlds" }, body: form }))).status).toBe(200);
  const terms = JSON.parse((f.mock.calls[0][1].body as FormData).get("keyterms") as string);
  for (const n of ["Monuments", "Dances", "Music", "Garba", "Sitar", "Golconda Fort"]) expect(terms).toContain(n);
  expect(terms.length).toBeLessThanOrEqual(50); // the limit in Sarvam's documentation
});
test("every world has an address, and every place on the map is in one of them", () => {
  expect(mapPath("hi")).toBe("/map?lang=hi"); expect(mapPath("hi", "music")).toBe("/map?lang=hi&world=music"); expect(worldIn("food")).toBe("monuments");
  for (const p of PLACES) { expect(WORLDS).toContain(p.world); expect(pathOf(p)).toMatch(/^\/(place|dance|music)\/[a-z-]+$/); }
  for (const w of WORLDS) for (const id of SOON[w]) { expect(PLACES.some((p) => p.id === id), id).toBe(false); expect(en.worlds.soon).toHaveProperty(id); }
});
test("\"you have seen every place\" is said only when every place that can be opened has a stamp, in all worlds", () => {
  const open = PLACES.map(({ id, world }) => ({ id, world })), ids = open.map((p) => p.id), of = (w: string) => open.filter((p) => p.world === w).map((p) => p.id);
  const all = { say: "all" }, where = { say: "where" };
  for (const w of WORLDS) {
    expect(suggestion(open, ids, w, null)).toEqual(all);
    for (const id of ids) expect(suggestion(open, ids.filter((x) => x !== id), w, null), `${w}, without ${id}`).toEqual({ id }); // one missing anywhere is enough
    expect(suggestion(open, [], w, null)).toEqual({ id: of(w)[0] }); // this world first
  }
  expect(suggestion(open, ["tabla"], "music", null)).toEqual({ id: of("monuments")[0] }); // only the tabla is done
  expect(suggestion(open, [...of("dances"), ...of("music")], "music", null)).toEqual({ id: of("monuments")[0] });
  // a place the visitor cannot open does not count
  const ready = open.filter((p) => p.world === "monuments" && p.id !== "taj-mahal");
  expect(suggestion(ready, ready.map((p) => p.id), "monuments", null)).toEqual(all);
});
test("\"somewhere else\" goes through every world once, and then the visitor chooses", () => {
  const open = PLACES.map(({ id, world }) => ({ id, world })), walk = (stamps: string[]) => { const seen: string[] = []; for (let at: string | null = null; ;) { const s = suggestion(open, stamps, "music", at); if (!("id" in s)) return [...seen, s.say]; seen.push(at = s.id); if (seen.length > 30) throw new Error("no end"); } };
  expect(walk([]).sort()).toEqual([...open.map((p) => p.id), "where"].sort()); expect(walk([])[0]).toBe("tabla");
  expect(walk(["tabla"])).not.toContain("tabla");
  expect(suggestion(open, ["tabla"], "music", "golconda", true)).toEqual({ say: "where" }); // they asked for music, and it is finished
});
