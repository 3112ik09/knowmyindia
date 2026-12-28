// What the guide makes of the visitor's words: Prism judges an explanation, then Sarvam 105B writes the reply. When Prism is unsure or fails, 105B does both. The live route and measure/run.ts both use it, so what we measure is what visitors get.
import { heardWords, kitFor } from "./content";
import { instructions, judged, mockReply, ownLetters, readReply, replySchema, sendsOn, settle, settleTwo, signLine, visitorWords, type Stage } from "./guide";
import type { Language } from "./languages";
import { guideOf, type Place } from "./places";
import { rule } from "./prism";
import { isMock, think } from "./sarvam";
import { otherLanguage } from "./spoken";
import type { SignedLine } from "./story";

/** `earlier`: the visitor's own earlier words. Call it only for an open language. It throws when no good reply came. */
export async function judge({ place, language, stage, text, earlier = [] }: { place: Place; language: Language; stage: Stage; text: string; earlier?: string[] }) {
  const mock = isMock(), guide = guideOf(language)!;
  const checking = otherLanguage(text, language), ruling = mock ? undefined : await rule(place, stage, text, earlier);
  const ask = async (spoke?: Language) => readReply(await think(instructions(place, language, stage, spoke, ruling), visitorWords(text, earlier), replySchema(place, stage)), place, stage, language, ruling);
  const [first, speaks] = await Promise.all([mock ? mockReply(place, language, text, stage) : ask(), checking]);
  // The guide must stay in their own language, so when the visitor changes to another one, ask again and say so.
  const own = (r: typeof first) => mock || ownLetters(r.say, language);
  let reply = speaks || !own(first) ? await ask(speaks) : first;
  // Hindi in English letters looks like English, so after a change of language the words are checked too.
  const slipped = !own(reply) || (!!speaks && !!(await otherLanguage(reply.say, language)));
  const kit = kitFor(language), after = judged(place, stage);
  if (slipped && !(after && kit.lines[`${place.id}-hint`])) throw new Error("The reply was in the wrong language");
  /** Our own check of the words changed the model's verdict. */
  let checked = false;
  let line: SignedLine = signLine("guide", reply.say, language, guide.speaker);
  if (after) {
    const { understood, ready } = place.reason ? settle(reply, text, earlier, heardWords(place.id)) : place.both ? settleTwo(reply) : { understood: reply.understood, ready: null };
    checked = understood !== reply.understood;
    reply = { ...reply, understood };
    // A right answer that still sends them on, in its only sentence, gets the written line.
    const id = ready ?? (understood === "yes" && place.written ? "yes" : slipped ? (understood === "yes" ? "yes" : "hint") : understood === "yes" && sendsOn(reply.say) ? "yes" : null);
    if (id && kit.lines[`${place.id}-${id}`]) line = kit.lines[`${place.id}-${id}`];
  }
  const sources = place.facts.filter((f) => reply.facts.includes(f.id)).map((f) => ({ text: f.text, source: f.source }));
  /** Who gave the verdict, where there is one. */
  const judge = !after || mock ? undefined : ruling ? "prism" as const : "105b" as const;
  return { ...reply, say: line.text, sources, line, speaks, mock, judge, checked, sure: ruling?.sure };
}
