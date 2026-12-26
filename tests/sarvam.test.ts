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
test("a name with a comma is sent as two words, because Saaras refuses the recording otherwise", async () => {
  const f = answer(Response.json({ transcript: "" }));
  await listen(new Blob(["x"], { type: "audio/wav" }), ["हवा महल", "विट्ठल मंदिर, हम्पी"], "hi-IN");
  expect(JSON.parse((f.mock.calls[0][1].body as FormData).get("keyterms") as string)).toEqual(["हवा महल", "विट्ठल मंदिर", "हम्पी"]);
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
test("a slow reply is asked for once more, and the first answer counts", async () => {
  vi.useFakeTimers();
  const said = (content: string) => Response.json({ choices: [{ message: { content } }] });
  let n = 0;
  const f = vi.fn(async () => { if (++n > 1) return said("second"); await new Promise((r) => setTimeout(r, 9000)); return said("first"); }); vi.stubGlobal("fetch", f);
  const slow = think("a", "b", {});
  await vi.advanceTimersByTimeAsync(1400); expect(f).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(200); expect(await slow).toBe("second");
  await vi.advanceTimersByTimeAsync(20_000); expect(f).toHaveBeenCalledTimes(2);
  vi.useRealTimers();
});
test("an empty second answer does not win over a good first one", async () => {
  vi.useFakeTimers();
  let n = 0; const said = (content: string) => Response.json({ choices: [{ message: { content } }] });
  vi.stubGlobal("fetch", vi.fn(async () => { if (++n > 1) return said(""); await new Promise((r) => setTimeout(r, 2500)); return said("good"); }));
  const slow = think("a", "b", {}); await vi.advanceTimersByTimeAsync(3000); expect(await slow).toBe("good");
  vi.useRealTimers();
});
test("a quick reply or a refusal is never asked for twice", async () => {
  vi.useFakeTimers();
  const quick = answer(Response.json({ choices: [{ message: { content: "{}" } }] }));
  await think("a", "b", {}); await vi.advanceTimersByTimeAsync(5000); expect(quick).toHaveBeenCalledTimes(1);
  const no = answer(new Response("no", { status: 429 }));
  await expect(think("a", "b", {})).rejects.toMatchObject({ status: 429 }); await vi.advanceTimersByTimeAsync(5000); expect(no).toHaveBeenCalledTimes(1);
  vi.useRealTimers();
});
