// Finds explanations that are too close to words the app or its tests already have. A test runs it, or: node measure/run.ts --check
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const words = (s: string) => s.normalize("NFC").toLowerCase().match(/[\p{L}\p{M}\p{N}']+/gu) ?? [];
const strings = (x: unknown): string[] => (typeof x === "string" ? [x] : x && typeof x === "object" ? Object.values(x).flatMap(strings) : []);
/** Everything between quotes, and each part of a longer one, so that a short answer in a test is compared as a whole. */
const quoted = (code: string) => (code.match(/"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g) ?? []).flatMap((q) => [q.slice(1, -1), ...q.slice(1, -1).split(/[.!?।:\n]+/)]);

/** Same words in the same order: this many are a close match, because three common ones, as in "so that it", say nothing. */
export const RUN = 4;
/** Or this share of all the different words of the two sentences. */
export const SHARE = 0.6;

export function sources(root: string) {
  const read = (f: string) => ({ file: f, text: readFileSync(join(root, f), "utf8") }), list = (dir: string, end: string) => readdirSync(join(root, dir)).filter((f) => f.endsWith(end)).map((f) => read(`${dir}/${f}`));
  return [
    ...[...list("tests", ".ts"), read("lib/places.ts"), read("lib/guide.ts"), read("lib/spoken.ts")].map(({ file, text }) => ({ file, all: words(text), parts: quoted(text).map(words) })),
    ...list("content", ".json").map(({ file, text }) => { const parts = strings(JSON.parse(text)).map(words); return { file, all: parts.flatMap((p) => [...p, "|"]), parts }; }),
  ];
}

export function closeMatches(text: string, from: ReturnType<typeof sources>) {
  const mine = words(text), found: { file: string; match: string }[] = [];
  const runs = mine.slice(0, Math.max(0, mine.length - RUN + 1)).map((_, i) => ` ${mine.slice(i, i + RUN).join(" ")} `);
  for (const s of from) {
    const all = ` ${s.all.join(" ")} `;
    for (const r of runs) if (all.includes(r)) found.push({ file: s.file, match: r.trim() });
    for (const p of s.parts) {
      if (p.length < 3 || mine.length < 3) continue;
      const a = new Set(mine), b = new Set(p), both = [...a].filter((w) => b.has(w)).length;
      if (both / (a.size + b.size - both) >= SHARE || ` ${mine.join(" ")} `.includes(` ${p.join(" ")} `)) found.push({ file: s.file, match: p.join(" ") });
    }
  }
  return found;
}
