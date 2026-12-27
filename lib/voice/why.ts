/** Why there was no answer. "off": live calls are switched off, or the credit is used up. "busy": at a limit for now. "failed": anything else. */
export type Why = "off" | "busy" | "failed";
/** Reads the reason from a refused request. It never fails, because the answer may come from Vercel and not from us. */
export async function whyNot(r: Response): Promise<Why> {
  const given = (await r.json().catch(() => null))?.reason;
  return given === "off" || given === "busy" || given === "failed" ? given : r.status === 429 ? "busy" : "failed";
}
