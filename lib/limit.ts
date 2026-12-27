import { SarvamError } from "./sarvam";
import type { Why } from "./voice/why";

// A simple limit per visitor and per route. It resets when the server restarts, so it slows abuse but does not fully stop it.
// One visit makes about 8 say calls plus one for each reply, so say gets the most room.
export const LIMITS = { say: 60, ask: 20, listen: 20 };
const seen = new Map<string, number[]>();
export function tooMany(req: Request, route: keyof typeof LIMITS, max = LIMITS[route], windowMs = 60_000, now = Date.now()) {
  const who = `${route} ${req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local"}`;
  const recent = (seen.get(who) ?? []).filter((t) => now - t < windowMs);
  const over = recent.length >= max;
  if (!over) recent.push(now);
  if (seen.size > 5000) seen.clear();
  seen.set(who, recent);
  return over;
}
/** `reason` lets the browser choose a kind sentence in the visitor's language. The message itself is never shown to them. */
export const problem = (message: string, status: number, reason?: Why) => Response.json({ error: message, reason }, { status });
/** The answer when live calls are switched off. */
export const resting = () => problem("Live voices and replies are switched off.", 503, "off");
/** The answer after an error, with its reason. Nothing from the error itself is sent. */
export function failure(e: unknown, message: string) {
  const status = e instanceof SarvamError ? e.status : 0;
  if (status === "off") return resting();
  console.error(e);
  if (status === 402) return problem(message, 503, "off"); // Sarvam's code for "no credit left". Trying again does not help.
  return status === 429 ? problem(message, 429, "busy") : problem(message, 502, "failed");
}
