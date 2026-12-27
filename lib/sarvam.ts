// The only file that talks to Sarvam. It runs on the server, so the key never reaches the browser.
import { z } from "zod";
import type { Language } from "./languages";

/** The off switch, SARVAM_OFF=1: no live call at all, and nothing made up in its place. Any value but 0 or false counts, so a slip cannot leave it on. */
export const isOff = () => !["", "0", "false"].includes((process.env.SARVAM_OFF ?? "").trim().toLowerCase());
/** Practice mode: made-up replies. The off switch wins over it. */
export const isMock = () => !isOff() && (process.env.SARVAM_MOCK === "1" || !process.env.SARVAM_API_KEY);

export class SarvamError extends Error {
  path: string; status: number | "off"; // 0 means no answer in time
  constructor(path: string, status: number | "off") { super(`Sarvam ${path} failed (${status || "no answer in time"})`); this.path = path; this.status = status; }
}

async function call(path: string, body: BodyInit, limit: number, type?: string) {
  if (isOff()) throw new SarvamError(path, "off");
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
  // Saaras refuses the whole recording if one name has a comma, as in "विट्ठल मंदिर, हम्पी". So each part goes on its own.
  const words = names.flatMap((name) => name.split(",")).map((word) => word.trim()).filter(Boolean);
  if (words.length > 0) question.set("keyterms", JSON.stringify(words));

  const reply = await call("/speech-to-text", question, 15_000);
  const { transcript, language_code } = Heard.parse(await reply.json());
  return { text: transcript?.trim() ?? "", language: language_code ?? null };
}

/** Most replies take well under a second, but now and then one takes ten. So after this long we ask once more, and the first answer counts. */
const ASK_AGAIN_MS = 1500;
function firstOf<T>(ask: () => Promise<T>, twice: boolean): Promise<T> {
  return new Promise((done, fail) => {
    let open = 1;
    const lost = (e: unknown) => { clearTimeout(again); if (--open === 0) fail(e); }; // a refused call is not repeated
    const again = twice ? setTimeout(() => { open++; ask().then(done, lost); }, ASK_AGAIN_MS) : undefined;
    ask().then((x) => { clearTimeout(again); done(x); }, lost);
  });
}

/** Sarvam 105B, the version tuned for live talk. It never "thinks" first, so no reasoning setting is needed. Returns JSON text. */
export const think = (system: string, user: string, schema: object, twice = true) => firstOf(async () => {
  const r = await (await call("/v2/chat/completions", JSON.stringify({
    model: "sarvam-105b-conversations", temperature: 0.4, max_tokens: 500,
    messages: [{ role: "system", content: system }, { role: "user", content: user }],
    response_format: { type: "json_schema", json_schema: { name: "reply", strict: true, schema } },
  }), 12_000, "application/json")).json();
  const said = String(r.choices?.[0]?.message?.content ?? "");
  if (!said.trim()) throw new SarvamError("/v2/chat/completions", 0); // an empty answer must not win over a good one
  return said;
}, twice);

export type Question = { type: "noul"; instructions: string; criteria: { true: string; false: string } } | { type: "choice"; instructions: string; criteria: Record<string, string> };
const Chance = z.number().min(0).max(1);
const Decided = z.object({ answers: z.record(z.string(), z.discriminatedUnion("type", [z.object({ type: z.literal("noul"), noul: Chance }), z.object({ type: z.literal("choice"), choice: z.string(), probabilities: z.record(z.string(), Chance) })])) });
/** The guide judges alone after this long, so a slow Prism never costs the visitor their reply. */
const DECIDE_MS = 1500;
/** Sarvam Prism: answers questions about `state` with probabilities. It writes no text. */
export async function decide(state: object, questions: Record<string, Question>) {
  return Decided.parse(await (await call("/v2/systemone", JSON.stringify({ model: "sarvam-prism", state, questions }), DECIDE_MS, "application/json")).json()).answers;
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
