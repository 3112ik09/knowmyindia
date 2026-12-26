// A simple limit per visitor. It resets when the server restarts, so it slows abuse but does not fully stop it.
const seen = new Map<string, number[]>();
export function tooMany(req: Request, max = 20, windowMs = 60_000, now = Date.now()) {
  const who = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const recent = (seen.get(who) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  seen.set(who, recent);
  if (seen.size > 5000) seen.clear();
  return recent.length > max;
}
export const problem = (message: string, status: number) => Response.json({ error: message }, { status });
