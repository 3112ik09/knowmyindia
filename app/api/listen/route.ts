import { CONTENT, isOpen } from "@/lib/content";
import { GUIDES } from "@/lib/guides";
import { practiceWords } from "@/lib/guide";
import { isLanguage } from "@/lib/languages";
import { failure, problem, resting, tooMany } from "@/lib/limit";
import { findPlace, shown } from "@/lib/places";
import { isMock, isOff, listen } from "@/lib/sarvam";
import { WORLDS } from "@/lib/worlds";

/** 30 seconds of our own WAV files (16 kHz, 16 bits, one channel). Sarvam refuses anything longer, so we do not send it. */
const LONGEST_WAV = 44 + 30 * 32_000;
/** `place` is a place's id, or "map". `language` is the visitor's. Without it, Sarvam finds it out. */
export async function POST(req: Request) {
  if (isOff()) return resting();
  if (tooMany(req, "listen")) return problem("Please wait a minute, then try again.", 429, "busy");
  if (Number(req.headers.get("content-length") ?? 0) > 3_000_000) return problem("That recording is too long.", 413);
  const form = await req.formData().catch(() => null);
  const audio = form?.get("audio"), language = form?.get("language") ?? undefined, id = String(form?.get("place"));
  const place = findPlace(id);
  if (!(audio instanceof Blob) || !(place || id === "map") || audio.size < 500 || audio.size > 3_000_000) return problem("I could not use that recording.", 400);
  if (audio.type === "audio/wav" && audio.size > LONGEST_WAV) return problem("That recording is too long.", 413);
  if (language !== undefined && !(isLanguage(language) && isOpen(language))) return problem("No guide speaks that language.", 400);
  if (place && language && !shown(place, language)) return problem("I could not use that recording.", 400);
  // Practice mode cannot hear. The map has no mic then, because a made-up answer would send the visitor somewhere they did not ask for.
  if (isMock()) return Response.json({ text: place ? practiceWords(place) : "", language: "en-IN", mock: true });
  const names = language ? CONTENT[language]!.places : undefined, worlds = language && CONTENT[language]!.worlds;
  // At the doors and on the map they may also name a world, or a dance or instrument that is still to come.
  const expect = !place ? [...Object.values(names ?? {}).map((p) => p.name), ...(worlds ? [...WORLDS.map((w) => worlds[w]), ...Object.values(worlds.soon as Record<string, string>)] : [])] : names ? [names[place.id as keyof typeof names].name, GUIDES[language!]!.name] : [place.name];
  // The drum talk or the names of the notes, in the visitor's own letters. It helps most in Tamil, where "na" is otherwise heard as the word for "I".
  if (place?.world === "music" && language) {
    const ui: Record<string, string> = CONTENT[language]![place.id as "tabla" | "sitar"].ui, notes: string[] = ["na", "ge", "sa", "ga", "pa"].map((n) => ui[n]).filter(Boolean);
    expect.push(...notes, place.id === "tabla" ? `${notes[0]} ${notes[0]} ${notes[1]} ${notes[0]}` : `${notes.join(" ")} ${notes[0]}`);
  }
  try {
    return Response.json(await listen(audio, expect, language));
  } catch (e) { return failure(e, "I could not hear that. You can type instead."); }
}
