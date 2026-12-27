import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { POST as ask } from "@/app/api/ask/route";
import { POST as listen } from "@/app/api/listen/route";
import { POST as say } from "@/app/api/say/route";
import { LIMITS } from "@/lib/limit";
import { guideOf } from "@/lib/places";

let visitor = 0;
beforeEach(() => { visitor++; vi.stubEnv("SARVAM_MOCK", "1"); vi.stubEnv("SARVAM_API_KEY", "test-key"); });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });
const post = (body: unknown) => new Request("http://x/", { method: "POST", headers: { "x-forwarded-for": `v${visitor}` }, body: body instanceof FormData ? body : JSON.stringify(body) });
const good = { place: "golconda", text: "The curved dome keeps it together", language: "hi-IN", stage: "after" };

test("ask returns a line in the guide's own voice, which say accepts and nobody can change", async () => {
  const r = await (await ask(post(good))).json();
  expect(r).toMatchObject({ understood: "yes", mock: true, line: { who: "guide", text: r.say, language: "hi-IN", speaker: guideOf("hi-IN")!.speaker } });
  expect(r.sources[0].source).toMatch(/^https/);
  expect((await say(post(r.line))).status).toBe(204);
  for (const change of [{ text: "Buy this" }, { language: "en-IN" }, { speaker: "kabir_hi_conversational" }, { speaker: undefined }, { mark: "0" }])
    expect((await say(post({ ...r.line, ...change }))).status).toBe(403);
});
test("before the clap works, a right answer still does not count", async () => {
  expect(await (await ask(post({ ...good, stage: "before" }))).json()).toMatchObject({ understood: "not_an_answer", sources: [] });
});
test("bad requests are refused", async () => {
  for (const change of [{ language: "as-IN" }, { language: "as-IN" }, { language: "fr" }, { stage: "during" }, { stage: undefined }, { text: " " }, { text: "a".repeat(401) }, { place: "atlantis" }, { earlier: ["a", "b", "c", "d", "e", "f", "g"] }, { earlier: ["a".repeat(401)] }])
    expect((await ask(post({ ...good, ...change }))).status, JSON.stringify(change)).toBe(400);
  expect((await say(post(null))).status).toBe(403);
});
test("a real reply is shortened, and an error never shows the key", async () => {
  vi.stubEnv("SARVAM_MOCK", "0");
  const reply = { say: "शाबाश! " + "शब्द ".repeat(80) + "।", understood: "yes", facts: ["clap"] };
  const f = vi.fn(async (_url: string, _init: RequestInit) => Response.json({ choices: [{ message: { content: JSON.stringify(reply) } }] }));
  vi.stubGlobal("fetch", f);
  expect(await (await ask(post({ ...good, stage: "before", earlier: ["namaste"] }))).json()).toMatchObject({ say: "शाबाश!", understood: "not_an_answer", mock: false });
  expect(f.mock.calls.map((c) => JSON.parse(JSON.parse(c[1].body as string).messages[1].content).said_earlier)).toContainEqual(["namaste"]);
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("fetch", async () => new Response("bad key test-key", { status: 403 }));
  const bad = await ask(post(good));
  expect(bad.status).toBe(502);
  expect(await bad.text()).not.toContain("test-key");
});
test("listen returns the words and the language", async () => {
  const form = new FormData();
  form.append("place", "golconda"); form.append("audio", new Blob([new Uint8Array(4000)], { type: "audio/wav" }));
  expect(await (await listen(post(form))).json()).toMatchObject({ text: expect.any(String), language: "en-IN" });
  form.set("place", "gol-gumbaz");
  expect((await (await listen(post(form))).json()).text).toContain("wall");
});
test("each route has its own limit", async () => {
  for (let i = 0; i < LIMITS.ask; i++) expect((await ask(post(good))).status).toBe(200);
  expect((await ask(post(good))).status).toBe(429);
  expect((await say(post({}))).status).toBe(403);
});
test("on the map: yes, no, a name and nonsense, and only our own places", async () => {
  const on = async (text: string, more = {}) => (await ask(post({ map: true, text, language: "hi-IN", offered: "golconda", ...more }))).json();
  expect(await on("हाँ, चलो")).toMatchObject({ do: "visit", place: "golconda" });
  expect(await on("क्यों नहीं, चलो")).toMatchObject({ do: "visit", place: "golconda" });
  expect(await on("why not", { language: "en-IN" })).toMatchObject({ do: "visit", place: "golconda" });
  expect(await on("नहीं")).toMatchObject({ do: "next", place: null });
  expect(await on("कोणार्क चलो")).toMatchObject({ do: "visit", place: "konark" });
  expect(await on("Hampi", { offered: null })).toMatchObject({ do: "visit", place: "hampi" });
  expect(await on("I have already seen Golconda", { language: "en-IN" })).toMatchObject({ do: "unclear" });
  expect(await on("சரி, போகலாம்", { language: "ta-IN" })).toMatchObject({ do: "visit", place: "golconda" });
  expect(await on("వద్దు, ఇంకోటి", { language: "te-IN" })).toMatchObject({ do: "next", place: null });
  expect(await on("मौसम कैसा है")).toMatchObject({ do: "unclear" });
  for (const bad of [{ offered: "atlantis" }, { language: "as-IN" }, { text: "" }]) expect((await ask(post({ map: true, text: "x", language: "hi-IN", offered: null, ...bad }))).status).toBe(400);
  vi.stubEnv("SARVAM_MOCK", "0");
  vi.stubGlobal("fetch", async () => Response.json({ choices: [{ message: { content: JSON.stringify({ do: "visit", place: "atlantis", language: "Hindi" }) } }] }));
  expect(await on("उस जादुई जगह पर ले चलो भाई")).toMatchObject({ do: "unclear", place: null });
});
test("listen sends the visitor's own language, and refuses one without a guide", async () => {
  vi.stubEnv("SARVAM_MOCK", "0");
  const f = vi.fn(async (_url: string, _init: RequestInit) => Response.json({ transcript: "हाँ", language_code: "hi-IN" })); vi.stubGlobal("fetch", f);
  const form = new FormData(); form.append("place", "map"); form.append("language", "hi-IN"); form.append("audio", new Blob([new Uint8Array(4000)], { type: "audio/wav" }));
  expect((await listen(post(form))).status).toBe(200);
  expect((f.mock.calls[0][1].body as FormData).get("language_code")).toBe("hi-IN");
  form.set("language", "as-IN"); expect((await listen(post(form))).status).toBe(400);
});
test("in practice mode the map never makes up a yes", async () => {
  vi.stubEnv("SARVAM_MOCK", "1");
  const form = new FormData(); form.append("place", "map"); form.append("language", "en-IN"); form.append("audio", new Blob([new Uint8Array(4000)], { type: "audio/wav" }));
  expect(await (await listen(post(form))).json()).toMatchObject({ text: "", mock: true });
});
