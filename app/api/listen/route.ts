import { practiceWords } from "@/lib/guide";
import { problem, tooMany } from "@/lib/limit";
import { findPlace } from "@/lib/places";
import { isMock, listen } from "@/lib/sarvam";

export async function POST(req: Request) {
  if (tooMany(req, "listen")) return problem("Please wait a minute, then try again.", 429);
  if (Number(req.headers.get("content-length") ?? 0) > 3_000_000) return problem("That recording is too long.", 413);
  const form = await req.formData().catch(() => null);
  const audio = form?.get("audio");
  const place = findPlace(String(form?.get("place")));
  if (!(audio instanceof Blob) || !place || audio.size < 500 || audio.size > 3_000_000) return problem("I could not use that recording.", 400);
  if (isMock()) return Response.json({ text: practiceWords(place), language: "en-IN", mock: true });
  try {
    return Response.json(await listen(audio, [place.name, place.guide.name]));
  } catch (e) { console.error(e); return problem("I could not hear that. You can type instead.", 502); }
}
