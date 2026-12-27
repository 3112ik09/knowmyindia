import { z } from "zod";
import { isOpen } from "@/lib/content";
import { STAGES, visitorWords } from "@/lib/guide";
import { judge } from "@/lib/judge";
import { isLanguage, type Language } from "@/lib/languages";
import { problem, tooMany } from "@/lib/limit";
import { mapInstructions, mapSchema, plainMap, readMap } from "@/lib/map-talk";
import { findPlace, guideOf, shown } from "@/lib/places";
import { isMock, think } from "@/lib/sarvam";
import { otherLanguage } from "@/lib/spoken";

const Words = z.string().trim().min(1).max(400);
const Lang = z.custom<Language>(isLanguage);
const Body = z.object({
  place: z.string(), text: Words, language: Lang, stage: z.enum(STAGES),
  /** The visitor's own earlier words. */
  earlier: z.array(Words).max(6).default([]),
});
/** On the map: did they say yes, no, or a place? `offered` is the place the guide suggested. */
const OnMap = z.object({ map: z.literal(true), text: Words, language: Lang, offered: z.string().nullable() });

export async function POST(req: Request) {
  if (tooMany(req, "ask")) return problem("Please wait a minute, then try again.", 429);
  const json = await req.json().catch(() => null);
  if (json?.map) return onMap(OnMap.safeParse(json).data);
  const body = Body.safeParse(json), place = body.success && findPlace(body.data.place);
  if (!body.success || !place) return problem("I did not understand that request.", 400);
  const { text, language, stage, earlier } = body.data, guide = guideOf(language);
  if (!guide) return problem("No guide speaks that language.", 400);
  if (!shown(place, language)) return problem("I did not understand that request.", 400);
  try {
    return Response.json(await judge({ place, language, stage, text, earlier }));
  } catch (e) { console.error(e); return problem(`${guide.name} did not catch that. Please try again.`, 502); }
}

async function onMap(b: z.infer<typeof OnMap> | undefined) {
  if (!b || !isOpen(b.language) || (b.offered && !findPlace(b.offered))) return problem("I did not understand that request.", 400);
  const plain = plainMap(b.text, b.language, b.offered), mock = isMock();
  if (plain || mock) return Response.json({ ...(plain ?? { do: "unclear", place: null }), mock });
  try {
    const [reply, speaks] = await Promise.all([think(mapInstructions(b.language, b.offered), visitorWords(b.text), mapSchema(b.language)), otherLanguage(b.text, b.language)]);
    return Response.json({ ...readMap(reply, b.language, b.offered), speaks, mock });
  } catch (e) { console.error(e); return problem("I did not catch that. Please try again.", 502); }
}
