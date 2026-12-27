import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { fakeGemini, gemini } from "@/measure/gemini";
import { plan, smallPlan } from "@/measure/options";

const root = join(import.meta.dirname, "..");
let folder: string;
beforeEach(() => { folder = mkdtempSync(join(tmpdir(), "kmi-visitor-")); });
afterEach(() => rmSync(folder, { recursive: true }));
const { SARVAM_API_KEY: _s, GEMINI_API_KEY: _g, ...env } = process.env;
const go = (file: string, ...args: string[]) => {
  const r = spawnSync(process.execPath, [join(root, "measure", file), ...args], { cwd: root, encoding: "utf8", env: { ...env, SARVAM_MOCK: "1", TMPDIR: folder, TEMP: folder } }), path = r.stdout.match(/Saving to (.*\.json)/)?.[1];
  return { ...r, path, file: path && readdirSync(join(path, "..")).length ? JSON.parse(readFileSync(path, "utf8")) : null };
};

test("Gemini is never in the app: nothing in app/ or lib/ names it, calls Google's API or uses measure/", () => {
  const code = ["app", "lib"].flatMap((d) => readdirSync(join(root, d), { recursive: true, withFileTypes: true }).filter((f) => f.isFile() && /\.(tsx?|m?js|json|css)$/.test(f.name)).map((f) => join(f.parentPath, f.name)));
  expect(code.length).toBeGreaterThan(40);
  expect(code.filter((f) => /gemini|generativelanguage|GOOGLE_API_KEY|@google\/|["'/]measure\//i.test(readFileSync(f, "utf8")))).toEqual([]);
  expect(readFileSync(join(root, "package.json"), "utf8")).not.toMatch(/@google/);
});
test("the Gemini limit counts every try, and the key goes only in the header", async () => {
  const send = vi.fn(fakeGemini(() => ({ ok: true }), "none")), ai = gemini({ key: "my-key", max: 2, send, waitMs: 1 });
  await ai.ask("s", "i", {}, 9); await ai.ask("s", "i", {}, 9);
  await expect(ai.ask("s", "i", {}, 9)).rejects.toMatchObject({ stop: true, message: expect.stringContaining("limit") }); expect(send).toHaveBeenCalledTimes(2);
  const [url, init] = send.mock.calls[0]; expect(url + init.body).not.toContain("my-key"); expect(init.headers).toMatchObject({ "x-goog-api-key": "my-key" });
  const busy = vi.fn(async () => Response.json({ error: { code: "rate_limit_exceeded", message: "my-key" } }, { status: 429 }));
  await expect(gemini({ key: "my-key", max: 2, send: busy, waitMs: 1, tries: 9 }).ask("s", "i", {}, 9)).rejects.toThrow("limit"); expect(busy).toHaveBeenCalledTimes(2);
  const bad = vi.fn(async () => Response.json({ error: { code: "authentication", message: "bad my-key" } }, { status: 401 }));
  const e = await gemini({ key: "my-key", max: 5, send: bad, waitMs: 1 }).ask("s", "i", {}, 9).catch((e: Error) => e) as Error; expect(e).toMatchObject({ stop: true }); expect(e.message).not.toContain("my-key"); expect(bad).toHaveBeenCalledTimes(1);
});
test("real calls need the flag, and no option raises a limit", () => {
  const yes = "--yes-spend-credit", live = { SARVAM_MOCK: "0" };
  for (const [args, env, sarvam] of [[[], live, true], [[yes], {}, true], [[], {}, false], [[yes, "--max=100"], live, true], [["--dry", "--runs=2"], {}, false], [[yes, "--dry"], live, true]] as const) expect(typeof smallPlan([...args], env, sarvam, ["none"]), args.join()).toBe("string");
  expect(smallPlan([yes], live, true, ["none"])).toMatchObject({ dry: false }); expect(smallPlan([yes], {}, false, ["none"])).toMatchObject({ dry: false });
  expect(plan(["--dry", "--runs=1"], {})).toMatchObject({ runs: 1 }); expect(plan(["--dry"], {})).toMatchObject({ runs: 2 }); expect(plan(["--dry", "--runs=3"], {})).toContain("--runs");
});
test("dry runs stay inside the limits, are marked as fake, and keep what was done", () => {
  for (const trouble of ["none", "429", "500", "not-valid", "bad-key", "limit", "crash"]) {
    const v = go("visitor.ts", "--dry", `--fake=${trouble}`), s = go("second-opinion.ts", "--dry", `--fake=${trouble}`);
    for (const r of [v, s]) { expect(r.stdout, trouble).toContain("FAKE"); expect(r.path, trouble).toContain("FAKE"); expect(r.path).not.toContain("measure/results"); expect(r.file.fake).toBe(true); expect(r.stdout + r.stderr + JSON.stringify(r.file)).not.toContain("pretend-key"); }
    if (trouble === "crash") { expect(v.signal).toBe("SIGKILL"); expect(v.file.talks[0].turns.length).toBeGreaterThan(0); expect(s.signal).toBe("SIGKILL"); expect(s.file.found).toHaveLength(30); continue; }
    expect(v.file.sarvamCalls).toBeLessThanOrEqual(60); expect(v.file.gemini.used).toBeLessThanOrEqual(30); expect(s.file.calls.used).toBeLessThanOrEqual(6);
    if (trouble === "none") { expect([v.status, s.status]).toEqual([0, 0]); expect(v.file.talks).toHaveLength(6); expect(v.file.opinions).toHaveLength(6); expect(s.file.found).toHaveLength(60); }
    if (trouble === "bad-key") { expect([v.file.gemini.used, s.file.calls.used]).toEqual([1, 1]); expect(v.file.sarvamCalls).toBe(0); }
    if (trouble === "limit") { expect(v.file.sarvamCalls).toBe(60); expect(v.stdout).toContain("STOPPED EARLY: the limit of 60 Sarvam calls"); }
    if (trouble === "not-valid") expect(s.stdout).toContain("NOT DONE gol-gumbaz: Gemini's reply was not valid");
  }
}, 60_000);
test("the key check finds both kinds of Google key in a file that Git could commit", () => {
  execFileSync("git", ["init", "-q"], { cwd: folder });
  const look = (text: string) => { writeFileSync(join(folder, "a.txt"), text); return spawnSync(process.execPath, [join(root, "scripts/check-key.mjs")], { cwd: folder, encoding: "utf8", env: { ...env, GEMINI_API_KEY: "some-odd-key-in-another-shape" } }); };
  for (const key of ["AIza" + "Sy" + "a1B2-".repeat(7), "AQ." + "Ab8_".repeat(10), "some-odd-key-in-" + "another-shape"]) { const r = look(`x = "${key}"`); expect(r.status, key.slice(0, 4)).toBe(1); expect(r.stderr).not.toContain(key); }
  expect(look("nothing here").status).toBe(0);
});
