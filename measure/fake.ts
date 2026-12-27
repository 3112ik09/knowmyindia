// A pretend Sarvam for --dry and the tests. It knows our labels, and gets some wrong on purpose so that the misses show.
import type { Item, Verdict } from "./measure";

export const TROUBLES = ["none", "slow", "429", "429-always", "500", "402", "wrong-language", "wrong-language-always", "crash"] as const;
export type Trouble = (typeof TROUBLES)[number];
const chat = (o: object) => Response.json({ choices: [{ message: { content: JSON.stringify(o) } }] });
const fail = (status: number, code: string) => Response.json({ error: { message: "pretend", code } }, { status });
const LESS: Record<Verdict, Verdict> = { yes: "partly", partly: "no", no: "partly", not_an_answer: "no" };

export function fakeSarvam(items: Item[], trouble: Trouble = "none") {
  let calls = 0;
  return async (_url: string, init: RequestInit) => {
    const n = ++calls;
    await new Promise((r) => setTimeout(r, trouble === "slow" && n % 20 === 1 ? 1700 : 2));
    if (trouble === "429-always" || (trouble === "429" && n % 25 === 0)) return fail(429, "rate_limit_exceeded_error");
    if (trouble === "500" && n % 9 === 0) return fail(500, "internal_server_error");
    if (trouble === "402" && n > 30) return fail(402, "insufficient_quota_error");
    if (trouble === "crash" && n > 60) process.kill(process.pid, "SIGKILL"); // no chance to tidy up, like a power cut
    const [system, user] = JSON.parse(String(init.body)).messages.map((m: { content: string }) => m.content), { said } = JSON.parse(user);
    const at = items.findIndex((i) => i.text === said), item = items[at];
    if (!item) throw new Error("The fake Sarvam does not know these words");
    if (system.startsWith("Which language")) return chat({ language: item.language === "hi-IN" ? "Hindi" : "English" });
    const understood = at % 9 === 4 ? LESS[item.label] : item.label, hindi = (item.language === "hi-IN") !== (trouble === "wrong-language-always" || (trouble === "wrong-language" && n % 10 === 1));
    return chat({ asks: understood === "not_an_answer", reason: understood === "yes", ideas: [understood === "yes" || understood === "partly", understood === "yes"], say: hindi ? "यह नकली जवाब है, ठीक है?" : "This is a pretend reply, all right?", understood, facts: [] });
  };
}
