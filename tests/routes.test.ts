import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { POST as ask } from "@/app/api/ask/route";
import { POST as listen } from "@/app/api/listen/route";
import { POST as say } from "@/app/api/say/route";
import { LIMITS } from "@/lib/limit";
import { findPlace, voiceOf } from "@/lib/places";

let visitor = 0;
beforeEach(() => { visitor++; vi.stubEnv("SARVAM_MOCK", "1"); vi.stubEnv("SARVAM_API_KEY", "test-key"); });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });
const post = (body: unknown) => new Request("http://x/", { method: "POST", headers: { "x-forwarded-for": `v${visitor}` }, body: body instanceof FormData ? body : JSON.stringify(body) });
const good = { place: "golconda", text: "The curved dome keeps it together", language: "te-IN", stage: "after" };

test("ask returns a line in the guide's own voice, which say accepts and nobody can change", async () => {
  const r = await (await ask(post(good))).json();
  expect(r).toMatchObject({ understood: "yes", mock: true, line: { who: "guide", text: r.say, language: "te-IN", speaker: voiceOf(findPlace("golconda")!, "te-IN") } });
  expect(r.sources[0].source).toMatch(/^https/);
  expect((await say(post(r.line))).status).toBe(204);
  for (const change of [{ text: "Buy this" }, { language: "hi-IN" }, { speaker: "kabir_hi_conversational" }, { speaker: undefined }, { mark: "0" }])
    expect((await say(post({ ...r.line, ...change }))).status).toBe(403);
});
test("before the clap works, a right answer still does not count", async () => {
  expect(await (await ask(post({ ...good, stage: "before" }))).json()).toMatchObject({ understood: "not_an_answer", sources: [] });
});
test("bad requests are refused", async () => {
  for (const change of [{ language: "kn-IN" }, { language: "fr" }, { stage: "during" }, { stage: undefined }, { text: " " }, { text: "a".repeat(401) }, { place: "atlantis" }, { earlier: ["a", "b", "c", "d", "e", "f", "g"] }, { earlier: ["a".repeat(401)] }])
    expect((await ask(post({ ...good, ...change }))).status, JSON.stringify(change)).toBe(400);
  expect((await say(post(null))).status).toBe(403);
});
test("a real reply is shortened, and an error never shows the key", async () => {
  vi.stubEnv("SARVAM_MOCK", "0");
  const reply = { say: "Shabash! " + "word ".repeat(80) + ".", understood: "yes", facts: ["clap"] };
  const f = vi.fn(async (_url: string, _init: RequestInit) => Response.json({ choices: [{ message: { content: JSON.stringify(reply) } }] }));
  vi.stubGlobal("fetch", f);
  expect(await (await ask(post({ ...good, stage: "before", earlier: ["namaste"] }))).json()).toMatchObject({ say: "Shabash!", understood: "not_an_answer", mock: false });
  expect(JSON.parse(JSON.parse(f.mock.calls[0][1].body as string).messages[1].content).said_earlier).toEqual(["namaste"]);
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
