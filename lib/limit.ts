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
export const problem = (message: string, status: number) => Response.json({ error: message }, { status });
