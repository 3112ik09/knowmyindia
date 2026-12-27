import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import explanations from "@/measure/explanations.json";
import { closeMatches, sources } from "@/measure/copied";
import { fakeSarvam, type Trouble } from "@/measure/fake";
import { expected, KINDS, MAX_CALLS, measure, meter, summary, WORST, type File, type Item } from "@/measure/measure";
import { plan } from "@/measure/options";

const items = explanations as Item[], root = join(import.meta.dirname, "..");
let folder: string;
beforeEach(() => { folder = mkdtempSync(join(tmpdir(), "kmi-measure-")); vi.stubEnv("SARVAM_MOCK", "0"); vi.stubEnv("SARVAM_API_KEY", "pretend"); vi.spyOn(console, "error").mockImplementation(() => {}); });
afterEach(() => { rmSync(folder, { recursive: true }); vi.unstubAllEnvs(); vi.restoreAllMocks(); });
const out = () => join(folder, "r.json"), saved = (): File => JSON.parse(readFileSync(out(), "utf8"));
const run = (trouble: Trouble = "none", more = {}) => measure({ items, send: fakeSarvam(items, trouble), fake: true, out: out(), perMinute: Infinity, waitMs: 1, tries: 3, ...more });

test("the 60 explanations are spread the way we say", () => {
  const LABEL = { right: "yes", "half right": "partly", wrong: "no", "question or off topic": "not_an_answer" };
  expect(items).toHaveLength(60); expect(new Set(items.map((i) => i.id)).size).toBe(60); expect(new Set(items.map((i) => i.text)).size).toBe(60);
  for (const p of ["golconda", "gol-gumbaz", "konark", "daulatabad", "hawa-mahal", "hampi"]) {
    const here = items.filter((i) => i.place === p);
    expect(KINDS.map((k) => here.filter((i) => i.kind === k).length), p).toEqual([3, 3, 3, 1]);
    expect(here.filter((i) => i.language === "hi-IN"), p).toHaveLength(5); expect(here.filter((i) => i.language === "en-IN"), p).toHaveLength(5);
  }
  for (const i of items) { expect(i.why.length, i.id).toBeGreaterThan(5); expect(!!i.meaning, i.id).toBe(i.language === "hi-IN"); expect(i.text.length).toBeLessThanOrEqual(400); expect(Object.values(LABEL)).toContain(i.label); }
});
test("no explanation is copied from the tests, the places, the words or the prompts", () => {
  const from = sources(root).filter((s) => !s.file.endsWith("measure.test.ts"));
  expect(items.flatMap((i) => closeMatches(i.text, from).map((m) => `${i.id}: ${m.match} (${m.file})`))).toEqual([]);
  expect(closeMatches("well, the sun moves across the sky", from).length).toBeGreaterThan(0);
  expect(closeMatches("हर खंभा अपने ढंग से काँपता है", from).length).toBeGreaterThan(0);
}, 20000); // it reads every word of the app in 11 languages
test("two full runs save every reply, and the marks add up", async () => {
  const f = await run();
  expect(f).toMatchObject({ state: "finished", fake: true, callsUsed: expected(items) }); expect(saved()).toEqual(JSON.parse(JSON.stringify(f)));
  expect(f.results).toHaveLength(120); expect(f.results.every((r) => r.reply!.say && r.calls.length === 2 && r.calls[0].reply)).toBe(true);
  expect(readFileSync(out(), "utf8")).not.toMatch(/"mark"|pretend"/); // no signed line and no key
  const s = summary(f, items), right = f.results.filter((r) => r.run === 1 && r.correct).length;
  expect(s).toContain("*** FAKE"); expect(s).toContain(`RUN 1: ${right} right out of 60`); expect(right).toBeLessThan(60); expect(s).not.toContain("not run");
});
test("it stops before the limit, and says what was not run", async () => {
  const f = await run("none", { max: 50 });
  expect(f.state).toBe("stopped"); expect(f.callsUsed).toBeLessThanOrEqual(50); expect(50 - f.callsUsed).toBeLessThan(WORST);
  expect(summary(f, items)).toMatch(/RUN 1: \d+ right out of 60, \d+ not run[\s\S]*Not run: .*hampi-en-5[\s\S]*STOPPED EARLY/);
  expect((await run("429-always", { max: 9999, tries: 1000, waitMs: 0 })).callsUsed).toBeLessThanOrEqual(MAX_CALLS);
}, 20_000);
test("the meter itself lets nothing past the limit, or to anyone but Sarvam", async () => {
  const send = vi.fn(fakeSarvam(items)), m = meter(2, send), body = JSON.stringify({ messages: [{ content: "You are" }, { content: JSON.stringify({ said: items[0].text }) }] });
  const call = (url = "https://api.sarvam.ai/v2/chat/completions") => m.fetch(url, { body });
  await expect(call("https://example.com/")).rejects.toThrow("does not call");
  await call(); await call(); await expect(call()).rejects.toThrow("limit"); expect(send).toHaveBeenCalledTimes(2); expect(m.used).toBe(2);
});
test("after a 429 it waits and does that explanation again, and the wait is not in the time", async () => {
  const f = await run("429", { runs: 1, waitMs: 300 }), again = f.results.filter((r) => r.retries.slowDown);
  expect(f.state).toBe("finished"); expect(f.results.every((r) => r.verdict)).toBe(true); expect(again.length).toBeGreaterThan(0);
  for (const r of again) { expect(r.thrownAway![0].waited).toBe(300); expect(r.took).toBeLessThan(300); expect(r.calls.every((c) => c.status === 200)).toBe(true); }
  const stuck = await run("429-always");
  expect(stuck).toMatchObject({ state: "stopped", why: "Sarvam kept saying slow down" }); expect(stuck.results).toMatchObject([{ verdict: null, correct: null }]);
});
test("a 500 is an error, not a wrong verdict", async () => {
  const f = await run("500", { runs: 1 }), bad = f.results.filter((r) => r.error);
  expect(bad.length).toBeGreaterThan(0); for (const r of bad) expect([r.verdict, r.correct]).toEqual([null, null]);
  expect(summary(f, items)).toContain(`${bad.length} with an error`);
  expect(summary(f, items)).toContain("ERROR Sarvam /v2/chat/completions failed (500)");
});
test("with no credit left it stops at once", async () => {
  const f = await run("402"); expect(f).toMatchObject({ state: "stopped", why: "Sarvam says there is no credit left" }); expect(f.results.at(-1)!.verdict).toBeNull(); expect(f.callsUsed).toBeLessThan(35);
});
test("asking again is counted, for a slow reply and for the wrong language", async () => {
  const some = items.slice(0, 10);
  const slow = (await run("slow", { items: some, runs: 1 })).results[0]; expect(slow.retries).toEqual({ slow: 1, wrongLanguage: 0, slowDown: 0 }); expect(slow.took).toBeGreaterThan(1400);
  const f = await run("wrong-language", { items: some, runs: 1 }); expect(f.results[0].retries.wrongLanguage).toBe(1); expect(f.callsUsed).toBe(f.results.reduce((n, r) => n + r.calls.length, 0));
});
test("it starts only when live mode and the flag are both there", () => {
  const live = { SARVAM_MOCK: "0" }, yes = "--yes-spend-credit";
  for (const [args, env] of [[[], live], [[yes], {}], [[yes], { SARVAM_MOCK: "1" }], [[yes, "--dry"], live], [[yes, "--max=401"], live], [[yes, "--fake=429"], live], [["--dry", "--fake=x"], {}], [["--yes"], live]] as const) expect(typeof plan([...args], env), args.join()).toBe("string");
  expect(plan([yes], live)).toMatchObject({ dry: false, max: 400 }); expect(plan(["--dry"], {})).toMatchObject({ dry: true });
});
test("the command: a sudden death halfway loses nothing that was done", () => {
  const { SARVAM_API_KEY: _, ...env } = process.env;
  const go = (...args: string[]) => spawnSync(process.execPath, [join(root, "measure/run.ts"), ...args], { cwd: root, encoding: "utf8", env: { ...env, SARVAM_MOCK: "1", TMPDIR: folder, TEMP: folder } });
  const r = go("--dry", "--fake=crash"), path = r.stdout.match(/Saving to (.*\.json)/)![1];
  expect(r.signal).toBe("SIGKILL"); expect(path).toContain("FAKE"); expect(path).not.toContain("measure/results");
  const f: File = JSON.parse(readFileSync(path, "utf8")); expect(f).toMatchObject({ fake: true, state: "running" }); expect(f.results).toHaveLength(30);
  const no = go(); expect([no.status, no.stdout]).toEqual([1, ""]); expect(no.stderr).toContain("spends credit");
}, 20_000);
