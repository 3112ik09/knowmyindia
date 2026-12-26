import { z } from "zod";
import { heardWords, isOpen, kitFor } from "@/lib/content";
import { instructions, mockReply, ownLetters, readReply, replySchema, sendsOn, settle, settleTwo, signLine, STAGES, visitorWords } from "@/lib/guide";
import { isLanguage, type Language } from "@/lib/languages";
import { problem, tooMany } from "@/lib/limit";
import { mapInstructions, mapSchema, plainMap, readMap } from "@/lib/map-talk";
import { findPlace, guideOf, shown } from "@/lib/places";
import { isMock, think } from "@/lib/sarvam";
import { otherLanguage } from "@/lib/spoken";
import type { SignedLine } from "@/lib/story";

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
  const mock = isMock();
  try {
    const ask = async (spoke?: Language) => readReply(await think(instructions(place, language, stage, spoke), visitorWords(text, earlier), replySchema(place, stage)), place, stage, language);
    const [first, speaks] = await Promise.all([mock ? mockReply(place, language, text, stage) : ask(), otherLanguage(text, language)]);
    // The guide must stay in their own language, so when the visitor changes to another one, ask again and say so.
    const own = (r: typeof first) => mock || ownLetters(r.say, language);
    let reply = speaks || !own(first) ? await ask(speaks) : first;
    // Hindi in English letters looks like English, so after a change of language the words are checked too.
    const slipped = !own(reply) || (!!speaks && !!(await otherLanguage(reply.say, language)));
    const kit = kitFor(language), after = stage === "after";
    if (slipped && !(after && kit.lines[`${place.id}-hint`])) throw new Error("The reply was in the wrong language");
    let line: SignedLine = signLine("guide", reply.say, language, guide.speaker);
    if (after) {
      const { understood, ready } = place.reason ? settle(reply, text, earlier, heardWords(place.id)) : place.both ? settleTwo(reply) : { understood: reply.understood, ready: null };
      reply = { ...reply, understood };
      // A right answer that still sends them on, in its only sentence, gets the written line.
      const id = ready ?? (understood === "yes" && place.written ? "yes" : slipped ? (understood === "yes" ? "yes" : "hint") : understood === "yes" && sendsOn(reply.say) ? "yes" : null);
      if (id && kit.lines[`${place.id}-${id}`]) line = kit.lines[`${place.id}-${id}`];
    }
    const sources = place.facts.filter((f) => reply.facts.includes(f.id)).map((f) => ({ text: f.text, source: f.source }));
    return Response.json({ ...reply, say: line.text, sources, line, speaks, mock });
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
