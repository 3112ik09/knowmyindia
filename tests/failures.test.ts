import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { POST as ask } from "@/app/api/ask/route";
import { POST as listen } from "@/app/api/listen/route";
import { POST as say } from "@/app/api/say/route";
import { openPlace } from "@/app/place/visit/open";
import { signLine } from "@/lib/guide";
import { failure, LIMITS } from "@/lib/limit";
import { isMock, isOff, listen as hear, SarvamError, speak, think, translate } from "@/lib/sarvam";
import { Ear } from "@/lib/voice/ear";
import { whyNot } from "@/lib/voice/why";

const KEY = "test-key-not-real";
let visitor = 0, logged = "";
beforeEach(() => {
  visitor++; logged = "";
  vi.stubEnv("SARVAM_API_KEY", KEY); vi.stubEnv("SARVAM_MOCK", "0"); vi.stubEnv("SARVAM_OFF", "");
  vi.spyOn(console, "error").mockImplementation((...a) => { logged += a.map((e) => (e instanceof Error ? `${e.stack} ${JSON.stringify(e)} ${e.cause}` : String(e))).join(" "); });
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const sarvam = (answer: () => Response | Promise<Response>) => { const f = vi.fn(async (_url: string, _init: RequestInit) => answer()); vi.stubGlobal("fetch", f); return f; };
const post = (body: unknown) => new Request("http://x/", { method: "POST", headers: { "x-forwarded-for": `f${visitor}` }, body: body instanceof FormData ? body : JSON.stringify(body) });
const recording = (bytes = 4000) => { const f = new FormData(); f.append("place", "golconda"); f.append("language", "hi-IN"); f.append("audio", new Blob([new Uint8Array(bytes)], { type: "audio/wav" })); return f; };
const line = () => signLine("guide", "नमस्ते", "hi-IN", "aarti_hi_customer");
const question = { place: "golconda", text: "The dome sends it up", language: "hi-IN", stage: "after" };

test("the off switch stops every kind of call, and wins over practice mode", async () => {
  const f = sarvam(() => Response.json({}));
  vi.stubEnv("SARVAM_OFF", "1");
  for (const mock of ["0", "1"]) {
    vi.stubEnv("SARVAM_MOCK", mock);
    expect([isOff(), isMock()]).toEqual([true, false]);
    for (const go of [() => hear(new Blob(["x"])), () => think("a", "b", {}), () => speak("a", "hi-IN", "b"), () => translate("a", "hi-IN", "Female")])
      await expect(go()).rejects.toMatchObject({ status: "off" });
    for (const r of [await listen(post(recording())), await say(post(line()))]) { expect(r.status).toBe(503); expect(await whyNot(r)).toBe("off"); }
    const r = await ask(post(question));
    expect(r.ok).toBe(false); expect(await r.json()).not.toHaveProperty("understood"); // nobody pretends to be the guide
  }
  expect(f).not.toHaveBeenCalled();
});
test("only empty, 0 and false leave the calls on", () => {
  for (const [value, off] of [["", false], ["0", false], ["false", false], [" ", false], ["1", true], ["true", true], ["yes", true]] as const) { vi.stubEnv("SARVAM_OFF", value); expect(isOff(), value).toBe(off); }
});
test("with live calls off, the map still understands a plain yes, no or name", async () => {
  const f = sarvam(() => Response.json({}));
  vi.stubEnv("SARVAM_OFF", "1");
  const on = async (text: string) => (await ask(post({ map: true, text, language: "hi-IN", offered: "golconda" }))).json();
  expect(await on("हाँ, चलो")).toMatchObject({ do: "visit", place: "golconda" });
  expect(await on("नहीं")).toMatchObject({ do: "next" });
  expect(await on("कोणार्क चलो")).toMatchObject({ do: "visit", place: "konark" });
  expect(f).not.toHaveBeenCalled();
});
test("a page knows whether live calls are off", async () => {
  const open = async () => (await openPlace("golconda", ["clap"], Promise.resolve({ lang: "hi" })));
  expect(await open()).toMatchObject({ mock: false, kit: { off: false } });
  vi.stubEnv("SARVAM_OFF", "1"); vi.stubEnv("SARVAM_MOCK", "1");
  expect(await open()).toMatchObject({ mock: false, kit: { off: true } });
});
test("each Sarvam error gets its reason, and never shows or logs the key", async () => {
  for (const [status, reason] of [[429, "busy"], [402, "off"], [500, "failed"], [503, "failed"], [403, "failed"]] as const) {
    sarvam(() => new Response(`no ${KEY}`, { status }));
    for (const r of [await listen(post(recording())), await say(post(line()))]) {
      const text = await r.text();
      expect(r.ok).toBe(false); expect(JSON.parse(text).reason, String(status)).toBe(reason); expect(text).not.toContain(KEY);
    }
  }
  sarvam(() => { throw new DOMException("slow", "TimeoutError"); });
  expect(await (await listen(post(recording()))).json()).toMatchObject({ reason: "failed" });
  expect(logged).not.toBe(""); expect(logged).not.toContain(KEY);
});
test("a key with a line break in it is refused by fetch, which names the key. That must not get out", async () => {
  vi.unstubAllGlobals(); vi.stubEnv("SARVAM_API_KEY", `${KEY}\nx`); // the real fetch: it fails before anything is sent
  const r = await say(post(line()));
  expect(await r.text()).not.toContain(KEY); expect(logged).toContain("Sarvam /text-to-speech"); expect(logged).not.toContain(KEY);
});
test("our own limit says busy", async () => {
  sarvam(() => Response.json({ transcript: "हाँ" }));
  for (let i = 0; i < LIMITS.listen; i++) expect((await listen(post(recording()))).status).toBe(200);
  const r = await listen(post(recording()));
  expect(r.status).toBe(429); expect(await whyNot(r)).toBe("busy");
});
test("an unknown error is a plain failure", async () => {
  expect(await failure(new SyntaxError(KEY), "Sorry.").json()).toEqual({ error: "Sorry.", reason: "failed" });
  expect(await failure(new SarvamError("/x", 429), "Sorry.").json()).toEqual({ error: "Sorry.", reason: "busy" });
});
test("the browser copes with an answer that has no reason, or is not ours", async () => {
  expect(await whyNot(Response.json({ error: "x" }, { status: 502 }))).toBe("failed");
  expect(await whyNot(Response.json({ error: "x" }, { status: 429 }))).toBe("busy");
  expect(await whyNot(new Response("<html>", { status: 429 }))).toBe("busy");
  expect(await whyNot(Response.json({ reason: "surprise" }, { status: 500 }))).toBe("failed");
  expect(await whyNot(Response.json(null, { status: 500 }))).toBe("failed");
});
test("a recording over 30 seconds is not sent to Sarvam", async () => {
  const f = sarvam(() => Response.json({ transcript: "हाँ" }));
  expect((await listen(post(recording(44 + 31 * 32_000)))).status).toBe(413); expect(f).not.toHaveBeenCalled();
  expect((await listen(post(recording(44 + 27 * 32_000)))).status).toBe(200);
});
test("someone who never stops talking is sent in parts under 30 seconds, and not again and again", () => {
  let busy = false;
  const sent: number[] = [], none = () => {};
  const ear = new Ear({ want: () => "talk", guide: () => false, busy: () => busy, onMic: none, onClap: none, onWhisper: none, onShout: none, onNothing: none,
    onSpeechStart: () => { busy = false; }, onSpeech: (wav) => { sent.push((wav.size - 44) / 32_000); busy = true; } });
  const RATE = 48_000, PIECE = 960; let t = 0;
  const hearFor = (s: number, loud: boolean) => { for (let i = 0; i < s * 50; i++) (ear as unknown as { hear(x: Float32Array): void }).hear(Float32Array.from({ length: PIECE }, () => { t++; return (Math.random() - .5) * .002 + (loud ? .25 * (0.55 + .45 * Math.sin(t / RATE * 25)) * Math.sin(t / RATE * 2 * Math.PI * 180) : 0); })); };
  hearFor(1, false); hearFor(20, true); // not full yet, then a short pause that ends it
  hearFor(1.5, false); hearFor(30, true);
  expect(Math.max(...sent)).toBeLessThan(28); expect(sent.length).toBe(2);
});

// Words that are not a plain yes, no or name, so the map has to ask Sarvam too.
const asked = { place: question, map: { map: true, text: "उस जादुई जगह पर ले चलो भाई", language: "hi-IN", offered: "golconda" } };
for (const [where, body] of Object.entries(asked)) {
  test(`${where}: each Sarvam error gets its reason, and never shows or logs the key`, async () => {
    for (const [status, reason] of [[429, "busy"], [402, "off"], [500, "failed"], [503, "failed"], [403, "failed"]] as const) {
      const f = sarvam(() => new Response(`no ${KEY}`, { status })), r = await ask(post(body)), text = await r.text();
      expect(f).toHaveBeenCalled(); expect(r.ok).toBe(false);
      expect(JSON.parse(text).reason, String(status)).toBe(reason); expect(text).not.toContain(KEY);
    }
    sarvam(() => { throw new DOMException("slow", "TimeoutError"); });
    expect(await (await ask(post(body))).json()).toMatchObject({ reason: "failed" });
    sarvam(() => Response.json({ choices: [{ message: { content: "not JSON" } }] }));
    expect(await (await ask(post(body))).json()).toMatchObject({ reason: "failed" });
    expect(logged).toContain("(429)"); expect(logged).not.toContain(KEY);
  });
  test(`${where}: the off switch says off, without a call or a line in the log`, async () => {
    const f = sarvam(() => Response.json({}));
    vi.stubEnv("SARVAM_OFF", "1");
    const r = await ask(post(body));
    expect(r.status).toBe(503); expect(await whyNot(r)).toBe("off"); expect(f).not.toHaveBeenCalled(); expect(logged).toBe("");
  });
  test(`${where}: our own limit says busy`, async () => {
    vi.stubEnv("SARVAM_MOCK", "1");
    for (let i = 0; i < LIMITS.ask; i++) expect((await ask(post(body))).status).toBe(200);
    const r = await ask(post(body));
    expect(r.status).toBe(429); expect(await r.json()).toMatchObject({ reason: "busy" });
  });
}
