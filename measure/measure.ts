// Runs the visitor explanations through the live judging steps, counts every call, and works out the marks. measure/run.ts is the command.
import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { isMock } from "@/lib/sarvam";
import { judge } from "@/lib/judge";
import { findPlace } from "@/lib/places";
import type { Language } from "@/lib/languages";

export const VERDICTS = ["yes", "partly", "no", "not_an_answer"] as const;
export type Verdict = (typeof VERDICTS)[number];
export const KINDS = ["right", "half right", "wrong", "question or off topic"] as const;
export type Item = { id: string; place: string; language: Language; kind: (typeof KINDS)[number]; text: string; meaning?: string; label: Verdict; why: string; unsure: boolean };

/** The most real calls for one command, with every retry. No option can raise it. */
export const MAX_CALLS = 400;
/** The most calls one explanation can make: Prism, two asks, each repeated once when slow, and two language checks. We stop before an explanation that might not fit. */
export const WORST = 7;
/** The page stops waiting after this long, so a visitor would never see a later reply. See app/place/visit/useVisit.ts. */
export const PAGE_WAITS_MS = 14_000;

type Call = { what: "prism" | "guide" | "language check"; /** Since the start of this explanation. */ at: number; took: number | null; status: number | null; /** Sarvam's own name for an error. */ code?: string; retryAfter?: number; /** The model's words, before our checks. */ reply?: string; asksAgain?: "slow" | "wrong language" };
type Attempt = { began: number; calls: Call[]; waiting: Promise<unknown>[]; blocked?: true };
type Send = (url: string, init: RequestInit) => Promise<Response>;
const ms = (n: number) => Math.round(n);

/** Stands in front of the network. Nothing gets past it once `max` calls are used. */
export function meter(max: number, send: Send) {
  let used = 0, now: Attempt = { began: performance.now(), calls: [], waiting: [] };
  const start = (): Attempt => (now = { began: performance.now(), calls: [], waiting: [] });
  const count = async (input: string | URL | Request, init: RequestInit = {}) => {
    const mine = now, url = input instanceof Request ? input.url : String(input);
    if (new URL(url).origin !== "https://api.sarvam.ai") throw new Error(`The measuring script does not call ${new URL(url).origin}`);
    if (used >= max) { mine.blocked = true; throw new Error("The call limit is reached"); }
    used++;
    const what = new URL(url).pathname === "/v2/systemone" ? "prism" as const : JSON.parse(String(init.body)).messages[0].content.startsWith("Which language") ? "language check" as const : "guide" as const, before = mine.calls.filter((c) => c.what === "guide"), from = performance.now();
    const call: Call = { what, at: ms(from - mine.began), took: null, status: null, ...(what === "guide" && before.length > 0 && { asksAgain: before.some((c) => c.took === null) ? "slow" : "wrong language" }) };
    mine.calls.push(call);
    const answer = (async () => {
      try {
        const res = await send(url, init), text = await res.text();
        call.status = res.status;
        let json; try { json = JSON.parse(text); } catch { /* an error page */ }
        if (res.ok) call.reply = what === "prism" ? JSON.stringify(json?.answers) : String(json?.choices?.[0]?.message?.content ?? ""); else if (json?.error?.code) call.code = String(json.error.code);
        const later = Number(res.headers.get("retry-after")); if (later > 0) call.retryAfter = later;
        return new Response(text, { status: res.status, headers: { "Content-Type": "application/json" } });
      } finally { call.took = ms(performance.now() - from); }
    })();
    mine.waiting.push(answer.catch(() => {}));
    return answer;
  };
  return { fetch: count as typeof fetch, start, get used() { return used; } };
}

export const told = (a: Attempt, test: (c: Call) => boolean) => a.calls.some(test);
const outOfMoney = (c: Call) => c.status === 402 || c.code === "seat_budget_exhausted_error";
export const refused = (c: Call) => outOfMoney(c) || c.status === 401 || c.status === 403;
export const slowDown = (c: Call) => (c.status === 429 || c.code === "rate_limit_exceeded_error") && !refused(c);

export type Result = Item & {
  run: number;
  /** null: no reply came, so there is nothing to mark. */
  verdict: Verdict | null; correct: boolean | null; error?: string;
  /** From sending the words to the final reply. Waiting because Sarvam said to slow down is not in it. */
  took: number;
  reply?: Omit<Awaited<ReturnType<typeof judge>>, "line">;
  calls: Call[]; retries: { slow: number; wrongLanguage: number; slowDown: number };
  /** Tries that Sarvam told to slow down. They were done again from the start. */
  thrownAway?: { calls: Call[]; waited: number }[];
};
export type File = {
  fake: boolean; note: string; started: string; ended?: string; state: "running" | "finished" | "stopped" | "crashed"; why?: string;
  code?: string; limit: number; callsUsed: number; runs: number; explanations: number; results: Result[];
};
export type Options = {
  items: Item[]; runs?: number; max?: number; send: Send; fake: boolean; out: string; code?: string; log?: (line: string) => void;
  /** Sarvam allows 60 calls a minute on the smallest plan, so we stay under it. */ perMinute?: number;
  /** The first wait after "slow down". It doubles each time. */ waitMs?: number; tries?: number;
};
const sleep = (n: number) => new Promise((r) => setTimeout(r, n));

/** How many calls we expect when nothing is slow or wrong: Prism, one reply, and one language check for three words or more. */
export const expected = (items: Item[], runs = 2) => runs * items.reduce((n, i) => n + (i.text.trim().split(/\s+/).length < 3 ? 2 : 3), 0);

export async function measure({ items, runs = 2, max = MAX_CALLS, send, fake, out, code, log = () => {}, perMinute = 40, waitMs = 15_000, tries = 6 }: Options): Promise<File> {
  if (isMock()) throw new Error("Practice mode is on, so there is nothing to measure.");
  const limit = Math.min(max, MAX_CALLS), m = meter(limit, send), real = globalThis.fetch;
  const file: File = { fake, note: fake ? "FAKE: a dry run with made-up replies. These are not results." : "Real Sarvam replies.", started: new Date().toISOString(), state: "running", code, limit, callsUsed: 0, runs, explanations: items.length, results: [] };
  // A whole new file takes the old one's place, so a crash never leaves half a file.
  const save = () => { file.callsUsed = m.used; writeFileSync(`${out}.part`, JSON.stringify(file, null, 1)); renameSync(`${out}.part`, out); };
  const stop = (why: string) => { file.state = "stopped"; file.why = why; };
  mkdirSync(dirname(out), { recursive: true });
  globalThis.fetch = m.fetch;
  let next = 0, failed = 0;
  try {
    save();
    runs: for (let run = 1; run <= runs; run++) for (const item of items) {
      const thrownAway: NonNullable<Result["thrownAway"]> = [];
      for (;;) {
        if (limit - m.used < WORST) { stop(`the next explanation might not fit in the limit of ${limit} calls`); break runs; }
        await sleep(Math.max(0, next - performance.now()));
        const a = m.start();
        let reply: Awaited<ReturnType<typeof judge>> | undefined, error: string | undefined;
        try { reply = await judge({ place: findPlace(item.place)!, language: item.language, stage: "after", text: item.text }); } catch (e) { error = e instanceof Error ? e.message : String(e); }
        const took = ms(performance.now() - a.began);
        await Promise.all(a.waiting); // a slow first call may still be on its way
        next = a.began + (a.calls.length * 60_000) / perMinute;
        if (a.blocked) { stop("the call limit was reached"); break runs; }
        const stuck = told(a, slowDown) && thrownAway.length >= tries;
        if (told(a, slowDown) && !stuck && !told(a, refused)) {
          // Without its language check a reply is not what a visitor gets on a quiet day, so the whole explanation is done again.
          const wait = Math.max(waitMs && Math.min(waitMs * 2 ** thrownAway.length, 60_000), 1000 * Math.max(0, ...a.calls.map((c) => c.retryAfter ?? 0)));
          log(`  ${item.id}: Sarvam says slow down. Waiting ${(wait / 1000).toFixed(1)} s.`);
          thrownAway.push({ calls: a.calls, waited: wait }); save();
          await sleep(wait);
          continue;
        }
        if (stuck || told(a, refused)) { reply = undefined; error ??= stuck ? "Sarvam kept saying slow down" : "Sarvam refused the call"; }
        // The mark lets our own server speak this line, so it stays out of a file that others may read.
        const { line: _, ...kept } = reply ?? {} as NonNullable<typeof reply>;
        file.results.push({
          ...item, run, verdict: reply?.understood ?? null, correct: reply ? reply.understood === item.label : null, ...(error !== undefined && { error }), took, ...(reply && { reply: kept }), calls: a.calls,
          retries: { slow: a.calls.filter((c) => c.asksAgain === "slow").length, wrongLanguage: a.calls.filter((c) => c.asksAgain === "wrong language").length, slowDown: thrownAway.length }, ...(thrownAway.length > 0 && { thrownAway }),
        });
        save();
        log(`${run}  ${item.id.padEnd(18)} ${item.label.padEnd(13)} -> ${(reply?.understood ?? "ERROR").padEnd(13)} ${String(took).padStart(6)} ms  ${m.used} calls${error ? `  ${error}` : ""}`);
        failed = reply ? 0 : failed + 1;
        if (told(a, outOfMoney)) { stop("Sarvam says there is no credit left"); break runs; }
        if (told(a, refused)) { stop("Sarvam refused the key"); break runs; }
        if (stuck) { stop("Sarvam kept saying slow down"); break runs; }
        if (failed >= 5) { stop("five explanations in a row failed"); break runs; }
        break;
      }
    }
    if (file.state === "running") file.state = "finished";
  } catch (e) { file.state = "crashed"; file.why = String(e); throw e; }
  finally { file.ended = new Date().toISOString(); globalThis.fetch = real; save(); }
  return file;
}

const middle = (n: number[]) => { const s = [...n].sort((a, b) => a - b), h = s.length >> 1; return s.length % 2 ? s[h] : Math.round((s[h - 1] + s[h]) / 2); };
/** The worst first: a right answer called something less upsets people most. */
const worst = (r: Result) => (r.label === "yes" ? 0 : r.verdict === "yes" ? 1 : 2);

/** What we print at the end. Errors and what was not run are always counted apart, never as right or wrong. */
export function summary(file: File, items: Item[]) {
  const out: string[] = [], say = (s = "") => out.push(s);
  if (file.fake) say("*** FAKE: a dry run with made-up replies. These are not results. ***");
  const marks = (r: Result[], of: number) => { const e = r.filter((x) => x.verdict === null).length, left = of - r.length; return `${r.filter((x) => x.correct).length} right out of ${of}${e ? `, ${e} with an error` : ""}${left ? `, ${left} not run` : ""}`; };
  for (let run = 1; run <= file.runs; run++) {
    const all = file.results.filter((r) => r.run === run), good = all.filter((r) => r.verdict !== null);
    say(); say(`RUN ${run}: ${marks(all, items.length)}`);
    for (const [l, name] of [["hi-IN", "Hindi"], ["en-IN", "English"]]) say(`  ${name.padEnd(22)} ${marks(all.filter((r) => r.language === l), items.filter((i) => i.language === l).length)}`);
    for (const k of KINDS) say(`  ${k.padEnd(22)} ${marks(all.filter((r) => r.kind === k), items.filter((i) => i.kind === k).length)}`);
    say(); say(`  ${"our label".padEnd(15)}${[...VERDICTS, "error"].map((v) => v.padStart(15)).join("")}   <- the guide's verdict`);
    for (const l of VERDICTS) say(`  ${l.padEnd(15)}${[...VERDICTS, null].map((v) => String(all.filter((r) => r.label === l && r.verdict === v).length).padStart(15)).join("")}`);
    if (good.length) {
      const times = good.map((r) => r.took), late = times.filter((t) => t > PAGE_WAITS_MS).length;
      say(); say(`  Time for a reply: middle ${middle(times)} ms, slowest ${Math.max(...times)} ms (${times.length} replies)${late ? `. ${late} came after the page stops waiting` : ""}`);
    }
    const by = good.filter((r) => r.reply!.judge === "prism");
    if (good.length) say(`  Judged by Prism: ${by.length}, ${by.filter((r) => r.correct).length} right. By Sarvam 105B, because Prism was unsure or failed: ${good.length - by.length}, ${good.filter((r) => r.correct).length - by.filter((r) => r.correct).length} right`);
    const add = (k: keyof Result["retries"]) => all.reduce((n, r) => n + r.retries[k], 0);
    say(`  Asked again: ${add("slow")} because slow, ${add("wrongLanguage")} because of the language, ${add("slowDown")} because Sarvam said slow down`);
    const misses = good.filter((r) => !r.correct).sort((a, b) => worst(a) - worst(b));
    say(); say(`  Misses: ${misses.length}`);
    for (const r of misses) { say(`  - ${r.id}: we say ${r.label}, the guide says ${r.verdict}${r.unsure ? " (we were unsure of this label)" : ""}`); say(`      visitor: ${r.text}${r.meaning ? `  [${r.meaning}]` : ""}`); say(`      guide:   ${r.reply!.say}`); }
    for (const r of all.filter((r) => r.verdict === null)) say(`  ! ${r.id}: ERROR ${r.error}`);
    const left = items.filter((i) => !all.some((r) => r.id === i.id)).map((i) => i.id);
    if (left.length) say(`  Not run: ${left.join(", ")}`);
  }
  if (file.runs === 2) {
    const both = items.map((i) => file.results.filter((r) => r.id === i.id && r.verdict !== null)).filter((r) => r.length === 2);
    if (both.length) { say(); say(`Different verdict in the two runs: ${both.filter(([a, b]) => a.verdict !== b.verdict).length} of ${both.length}`); }
  }
  say(); say(`${file.state === "finished" ? "Finished" : `STOPPED EARLY: ${file.why}`}. ${file.callsUsed} calls used, limit ${file.limit}.`);
  return out.join("\n");
}
