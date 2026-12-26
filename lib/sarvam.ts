// The only file that talks to Sarvam. It runs on the server, so the key never reaches the browser.
import { z } from "zod";
import type { Language } from "./languages";

export const isMock = () => process.env.SARVAM_MOCK === "1" || !process.env.SARVAM_API_KEY;

export class SarvamError extends Error {
  path: string; status: number;
  constructor(path: string, status: number) { super(`Sarvam ${path} failed (${status || "no answer in time"})`); this.path = path; this.status = status; }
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

/** The recordings browsers make, and the file ending Saaras knows each one by. */
const ENDINGS: Record<string, string> = { "audio/wav": "wav", "audio/webm": "webm", "audio/mp4": "mp4", "audio/mpeg": "mp3", "audio/ogg": "ogg" };
const Heard = z.object({ transcript: z.string().nullish(), language_code: z.string().nullish() });

/** Saaras turns the visitor's voice into text. 30 seconds at most. With `language` "unknown" it also finds out which language it was.
 *  `names` are words it should expect, such as the guide's name. */
export async function listen(recording: Blob, names: string[] = [], language: Language | "unknown" = "unknown") {
  // A browser adds details, as in "audio/webm;codecs=opus", which Saaras refuses.
  const [plain] = recording.type.split(";"), kind = plain in ENDINGS ? plain : "audio/webm";
  const question = new FormData();
  question.set("model", "saaras:v4");
  question.set("language_code", language);
  question.set("file", new File([recording], `speech.${ENDINGS[kind]}`, { type: kind }));
  if (names.length > 0) question.set("keyterms", JSON.stringify(names));

  const reply = await call("/speech-to-text", question, 15_000);
  const { transcript, language_code } = Heard.parse(await reply.json());
  return { text: transcript?.trim() ?? "", language: language_code ?? null };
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

/** A first draft in another language. "Formal", because the casual mode writes English words in Indian letters.
 *  Only scripts/words.mjs uses it, never the live app. */
export async function translate(text: string, language: Language, gender: "Male" | "Female") {
  const r = await (await call("/translate", JSON.stringify({
    input: text, source_language_code: "en-IN", target_language_code: language, model: "mayura:v1", mode: "formal", output_script: "fully-native", speaker_gender: gender,
  }), 20_000, "application/json")).json();
  return String(r.translated_text ?? "");
}
