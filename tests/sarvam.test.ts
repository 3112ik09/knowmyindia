import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { listen, SarvamError, speak, think } from "@/lib/sarvam";
beforeEach(() => vi.stubEnv("SARVAM_API_KEY", "test-key"));
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
const answer = (r: Response | Error) => { const f = vi.fn(async (_url: string, _init: RequestInit) => { if (r instanceof Error) throw r; return r; }); vi.stubGlobal("fetch", f); return f; };

test("listen sends plain audio and finds the language itself", async () => {
  const f = answer(Response.json({ transcript: " ताली ", language_code: "hi-IN" }));
  expect(await listen(new Blob(["x"], { type: "audio/webm;codecs=opus" }))).toEqual({ text: "ताली", language: "hi-IN" });
  const form = f.mock.calls[0][1].body as FormData;
  expect((form.get("file") as File).type).toBe("audio/webm");
  expect(form.get("language_code")).toBe("unknown");
});
test("a Safari recording and a WAV file keep a type Sarvam knows", async () => {
  for (const [type, name] of [["audio/mp4;codecs=mp4a.40.2", "speech.mp4"], ["audio/wav", "speech.wav"]]) {
    const f = answer(Response.json({ transcript: "" }));
    await listen(new Blob(["x"], { type }));
    expect(((f.mock.calls[0][1].body as FormData).get("file") as File).name).toBe(name);
  }
});
test("the voice always gets its speaker", async () => {
  const f = answer(new Response("mp3"));
  await speak("Salaam", "hi-IN", "ashok_hi_character");
  expect(JSON.parse(f.mock.calls[0][1].body as string)).toEqual({ text: "Salaam", language_code: "hi-IN", model: "bulbul:v4-flash", speaker: "ashok_hi_character" });
});
test("think returns the model's words, and uses the live-talk model without a reasoning setting", async () => {
  const f = answer(Response.json({ choices: [{ message: { content: "{}" } }] }));
  expect(await think("a", "b", {})).toBe("{}");
  const sent = JSON.parse(f.mock.calls[0][1].body as string);
  expect(sent.model).toBe("sarvam-105b-conversations");
  expect(sent).not.toHaveProperty("reasoning_effort");
});
test("a refusal and a slow answer both become clear errors without the key", async () => {
  answer(new Response("no", { status: 429 }));
  await expect(speak("hi", "en-IN", "girish_en_documentary")).rejects.toMatchObject({ status: 429 });
  answer(new DOMException("slow", "TimeoutError"));
  const e = await speak("hi", "en-IN", "girish_en_documentary").catch((e) => e);
  expect(e).toBeInstanceOf(SarvamError);
  expect(e.message).not.toContain("test-key");
});
