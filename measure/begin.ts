// What the two Gemini commands share: whether they may start, the key, and where the file goes.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { gemini, TROUBLES, type Send } from "./gemini";
import type { Item } from "./measure";
import { smallPlan } from "./options";

const root = fileURLToPath(new URL("../", import.meta.url));
const no = (why: string): never => { console.error(why); process.exit(1); };
export const items: Item[] = JSON.parse(readFileSync(join(root, "measure/explanations.json"), "utf8"));

export async function begin(name: string, max: number, sarvam: boolean, fake: (trouble: string) => Send) {
  const p = smallPlan(process.argv.slice(2), process.env, sarvam, TROUBLES);
  if (typeof p === "string") return no(p);
  const network: Send = globalThis.fetch;
  if (p.dry) Object.assign(process.env, { SARVAM_MOCK: "0", SARVAM_API_KEY: "pretend-key", GEMINI_API_KEY: "pretend-key" });
  else {
    const { default: env } = await import("@next/env");
    env.loadEnvConfig(root, true, { info() {}, error: console.error });
    if (!process.env.GEMINI_API_KEY) return no("There is no GEMINI_API_KEY here, so I did not start.");
    if (sarvam && !process.env.SARVAM_API_KEY) return no("There is no Sarvam key here, so I did not start.");
  }
  const when = new Date().toISOString().slice(0, 19).replace("T", " ").replaceAll(":", "-");
  const folder = p.dry ? join(tmpdir(), "knowmyindia-measure") : join(root, "measure/results"), out = join(folder, `${p.dry ? "FAKE " : ""}${name} ${when}.json`);
  mkdirSync(folder, { recursive: true });
  console.log(`${p.dry ? "*** FAKE: a dry run with made-up replies. These are not results. ***" : "REAL calls."} Saving to ${out}`);
  return {
    dry: p.dry, network, ai: gemini({ key: process.env.GEMINI_API_KEY!, max, send: p.dry ? fake(p.trouble) : network, ...(p.dry && { waitMs: 5 }) }),
    save: (data: object) => { writeFileSync(`${out}.part`, JSON.stringify({ fake: p.dry, ...data }, null, 1)); renameSync(`${out}.part`, out); },
  };
}
