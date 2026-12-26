import { z } from "zod";
import { instructions, mockReply, readReply, replySchema, sign } from "@/lib/guide";
import { isLanguage } from "@/lib/languages";
import { problem, tooMany } from "@/lib/limit";
import { findPlace } from "@/lib/places";
import { isMock, think } from "@/lib/sarvam";

const Body = z.object({ place: z.string(), text: z.string().trim().min(1).max(400), language: z.string() });

export async function POST(req: Request) {
  if (tooMany(req)) return problem("Please wait a minute, then try again.", 429);
  const body = Body.safeParse(await req.json().catch(() => null));
  const place = body.success && findPlace(body.data.place);
  if (!body.success || !place || !isLanguage(body.data.language)) return problem("I did not understand that request.", 400);
  const { text, language } = body.data;
  try {
    const reply = isMock() ? mockReply(place) : readReply(await think(instructions(place, language), text, replySchema), place);
    const sources = place.facts.filter((f) => reply.facts.includes(f.id)).map((f) => ({ text: f.text, source: f.source }));
    return Response.json({ ...reply, sources, language, mark: sign(reply.say, language), mock: isMock() });
  } catch (e) { console.error(e); return problem(`${place.guide.name} did not catch that. Please try again.`, 502); }
}
