import { signed } from "@/lib/guide";
import { isLanguage } from "@/lib/languages";
import { failure, problem, resting, tooMany } from "@/lib/limit";
import { isMock, isOff, speak } from "@/lib/sarvam";

export async function POST(req: Request) {
  if (isOff()) return resting();
  if (tooMany(req, "say")) return problem("Please wait a minute, then try again.", 429, "busy");
  const b = await req.json().catch(() => null);
  if (typeof b?.text !== "string" || typeof b?.speaker !== "string" || typeof b?.mark !== "string" || !isLanguage(b.language) || !signed(b.text, b.language, b.speaker, b.mark)) return problem("I can only speak the guide's own words.", 403);
  if (isMock()) return new Response(null, { status: 204 });
  try {
    return new Response(await speak(b.text, b.language, b.speaker), { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
  } catch (e) { return failure(e, "The voice is not working right now."); }
}
