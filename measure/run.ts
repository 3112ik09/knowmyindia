// How well does the guide judge? Runs all 60 explanations twice through the live judging steps.
// Real, spends credit:  SARVAM_MOCK=0 node measure/run.ts --yes-spend-credit
// Pretend, no calls:    node measure/run.ts --dry    (add --fake=429, 500, slow and so on to try a problem, or --max=50)
// Once, at about half the cost: add --runs=1
// Only look for copied sentences:  node measure/run.ts --check
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import "./load.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const { plan } = await import("./options");
const { expected, measure, summary } = await import("./measure");
const { closeMatches, sources } = await import("./copied");
const { fakeSarvam } = await import("./fake");

const p = plan(process.argv.slice(2), process.env);
if (typeof p === "string") { console.error(p); process.exit(1); }
const items: import("./measure").Item[] = JSON.parse(readFileSync(join(root, "measure/explanations.json"), "utf8"));

if (p.check) {
  const from = sources(root), found = items.flatMap((i) => closeMatches(i.text, from).map((m) => `${i.id}: "${m.match}" is in ${m.file}`));
  console.log(found.length ? found.join("\n") : `No close match in ${items.length} explanations, compared with ${from.length} files.`);
  process.exit(found.length ? 1 : 0);
}

const network = globalThis.fetch;
if (p.dry) Object.assign(process.env, { SARVAM_MOCK: "0", SARVAM_API_KEY: "pretend" });
else {
  const { default: env } = await import("@next/env");
  env.loadEnvConfig(root, true, { info() {}, error: console.error });
  if (!process.env.SARVAM_API_KEY) { console.error("There is no Sarvam key here, so I did not start."); process.exit(1); }
}
const git = (...a: string[]) => { try { return execFileSync("git", a, { cwd: root, encoding: "utf8" }).trim(); } catch { return "?"; } };
const code = `${git("rev-parse", "--short", "HEAD")}${git("status", "--porcelain", "--untracked-files=no") ? " with changes that are not committed" : ""}`;
const when = new Date().toISOString().slice(0, 19).replace("T", " ").replaceAll(":", "-");
const out = p.dry ? join(tmpdir(), "knowmyindia-measure", `FAKE ${when}.json`) : join(root, "measure/results", `${when}.json`);

console.log(`${p.dry ? "DRY RUN with a pretend Sarvam. No real calls." : "REAL calls to Sarvam."} ${items.length} explanations, ${p.runs === 1 ? "once" : "twice"}.`);
console.log(`Expected calls if nothing is slow: ${expected(items, p.runs)}. It stops before ${p.max}. Saving to ${out}`);
const file = await measure({ items, runs: p.runs, max: p.max, fake: p.dry, out, code, log: console.log, send: p.dry ? fakeSarvam(items, p.trouble) : network, ...(p.dry && { perMinute: Infinity, waitMs: 20, tries: 3 }) });
console.log(summary(file, items));
console.log(`Every reply is in ${out}`);
if (file.state !== "finished") process.exitCode = 1;
