import { CONTENT, isOpen } from "@/lib/content";
import { GUIDES } from "@/lib/guides";
import { practiceWords } from "@/lib/guide";
import { isLanguage } from "@/lib/languages";
import { problem, tooMany } from "@/lib/limit";
import { findPlace, shown } from "@/lib/places";
import { isMock, listen } from "@/lib/sarvam";

/** `place` is a place's id, or "map". `language` is the visitor's. Without it, Sarvam finds it out. */
export async function POST(req: Request) {
  if (tooMany(req, "listen")) return problem("Please wait a minute, then try again.", 429);
  if (Number(req.headers.get("content-length") ?? 0) > 3_000_000) return problem("That recording is too long.", 413);
  const form = await req.formData().catch(() => null);
  const audio = form?.get("audio"), language = form?.get("language") ?? undefined, id = String(form?.get("place"));
  const place = findPlace(id);
  if (!(audio instanceof Blob) || !(place || id === "map") || audio.size < 500 || audio.size > 3_000_000) return problem("I could not use that recording.", 400);
  if (language !== undefined && !(isLanguage(language) && isOpen(language))) return problem("No guide speaks that language.", 400);
  if (place && language && !shown(place, language)) return problem("I could not use that recording.", 400);
  // Practice mode cannot hear. The map has no mic then, because a made-up answer would send the visitor somewhere they did not ask for.
  if (isMock()) return Response.json({ text: place ? practiceWords(place) : "", language: "en-IN", mock: true });
  const names = language ? CONTENT[language]!.places : undefined;
  const expect = !place ? Object.values(names ?? {}).map((p) => p.name) : names ? [names[place.id as keyof typeof names].name, GUIDES[language!]!.name] : [place.name];
  try {
    return Response.json(await listen(audio, expect, language));
  } catch (e) { console.error(e); return problem("I could not hear that. You can type instead.", 502); }
}
