// The only file that talks to Sarvam. It runs on the server, so the key never reaches the browser.
import type { Language } from "./languages";

export const isMock = () => process.env.SARVAM_MOCK === "1" || !process.env.SARVAM_API_KEY;

export class SarvamError extends Error {
  constructor(public path: string, public status: number) { super(`Sarvam ${path} failed (${status || "no answer in time"})`); }
}

async function call(path: string, body: BodyInit, limit: number, type?: string) {
  let res: Response;
  try {
    res = await fetch(`https://api.sarvam.ai${path}`, {
      method: "POST", body, signal: AbortSignal.timeout(limit),
      headers: { "api-subscription-key": process.env.SARVAM_API_KEY!, ...(type && { "Content-Type": type }) },
    });
  } catch { throw new SarvamError(path, 0); }
  if (!res.ok) throw new SarvamError(path, res.status);
  return res;
}

/** Saaras: speech to text. Up to 30 seconds. It works out the language itself. */
export async function listen(audio: Blob, keyterms: string[] = []) {
  // Browsers send "audio/webm;codecs=opus". Only the first part is kept.
  const type = audio.type.split(";")[0] || "audio/webm";
  const form = new FormData();
  form.append("file", new Blob([audio], { type }), `speech.${type.split("/")[1]}`);
  form.append("model", "saaras:v4");
  form.append("language_code", "unknown");
  if (keyterms.length) form.append("keyterms", JSON.stringify(keyterms));
  const r = await (await call("/speech-to-text", form, 15_000)).json();
  return { text: String(r.transcript ?? "").trim(), language: (r.language_code ?? null) as string | null };
}

/** Sarvam 105B, the version tuned for live talk. It never "thinks" first, so no reasoning setting is needed. Returns JSON text. */
export async function think(system: string, user: string, schema: object) {
  const r = await (await call("/v2/chat/completions", JSON.stringify({
    model: "sarvam-105b-conversations", temperature: 0.4, max_tokens: 500,
    messages: [{ role: "system", content: system }, { role: "user", content: user }],
    response_format: { type: "json_schema", json_schema: { name: "reply", strict: true, schema } },
  }), 12_000, "application/json")).json();
  return String(r.choices?.[0]?.message?.content ?? "");
}

/** Bulbul: text to speech, sent on as MP3 while it is still being made. */
export async function speak(text: string, language: Language, speaker: string) {
  return (await call("/text-to-speech/stream", JSON.stringify({ text, language_code: language, model: "bulbul:v4-flash", speaker }), 20_000, "application/json")).body!;
}
