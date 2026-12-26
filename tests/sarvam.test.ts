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
test("think returns the model's words", async () => {
  answer(Response.json({ choices: [{ message: { content: "{}" } }] }));
  expect(await think("a", "b", {})).toBe("{}");
});
test("a refusal and a slow answer both become clear errors without the key", async () => {
  answer(new Response("no", { status: 429 }));
  await expect(speak("hi", "en-IN")).rejects.toMatchObject({ status: 429 });
  answer(new DOMException("slow", "TimeoutError"));
  const e = await speak("hi", "en-IN").catch((e) => e);
  expect(e).toBeInstanceOf(SarvamError);
  expect(e.message).not.toContain("test-key");
});
