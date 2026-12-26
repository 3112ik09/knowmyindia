import { z } from "zod";
import { instructions, mockReply, readReply, replySchema, signLine, STAGES, visitorWords } from "@/lib/guide";
import { isLanguage } from "@/lib/languages";
import { problem, tooMany } from "@/lib/limit";
import { findPlace, voiceOf } from "@/lib/places";
import { isMock, think } from "@/lib/sarvam";

const Words = z.string().trim().min(1).max(400);
const Body = z.object({
  place: z.string(), text: Words, language: z.custom(isLanguage), stage: z.enum(STAGES),
  /** The visitor's own earlier words. */
  earlier: z.array(Words).max(6).default([]),
});

export async function POST(req: Request) {
  if (tooMany(req, "ask")) return problem("Please wait a minute, then try again.", 429);
  const body = Body.safeParse(await req.json().catch(() => null));
  const place = body.success && findPlace(body.data.place);
  if (!body.success || !place || !isLanguage(body.data.language)) return problem("I did not understand that request.", 400);
  const { text, language, stage, earlier } = body.data;
  const speaker = voiceOf(place, language);
  if (!place.languages.includes(language) || !speaker) return problem(`${place.guide.name} does not speak that language.`, 400);
  const mock = isMock();
  try {
    const reply = mock ? mockReply(place, language, text, stage)
      : readReply(await think(instructions(place, language, stage), visitorWords(text, earlier), replySchema(place, stage)), place, stage, language);
    const sources = place.facts.filter((f) => reply.facts.includes(f.id)).map((f) => ({ text: f.text, source: f.source }));
    return Response.json({ ...reply, sources, line: signLine("guide", reply.say, language, speaker), mock });
  } catch (e) { console.error(e); return problem(`${place.guide.name} did not catch that. Please try again.`, 502); }
}
