import { expect, test } from "vitest";
import { BHARATANATYAM } from "@/lib/dance/bharatanatyam";
import { Groove, HUM, hitsFor, lastHits, RATE, render, renderHum, type Hit } from "@/lib/dance/music";
import { Circle } from "@/lib/dance/rhythm";
import { Detector, FRAME_MS, measure } from "@/lib/voice/detect";

const { song } = BHARATANATYAM;
test("all lamps are lit in 9 to 16 seconds at any natural speed, two at a time", () => {
  for (const gap of [150, 300, 450, 600, 800, 1000, 1300]) {
    const c = new Circle(BHARATANATYAM), steps = new Set<number>(); let t = 5000;
    for (; ; t += gap) { const lit = c.clap(t); expect([0, 2]).toContain(lit); steps.add(c.step); if (c.full) break; }
    expect((t - 5000) / 1000, String(gap)).toBeGreaterThanOrEqual(9); expect((t - 5000) / 1000, String(gap)).toBeLessThanOrEqual(16);
    expect([...steps], String(gap)).toEqual([0, 1, 2]); expect(c.joined).toBe(12); // a flower, a deer and a peacock are all seen
  }
});
test("four steps, each quicker", () => { const b = song.steps.map((s) => s.beat); expect(b).toHaveLength(4); b.slice(1).forEach((x, i) => expect(x).toBeLessThan(b[i])); });
test("her drum and bells are sound, not silence, and never too loud", () => {
  expect(Object.keys(song.own!).sort()).toEqual(["bell", "dha", "tin"]);
  for (const own of Object.values(song.own!)) for (const rate of [RATE, 48000]) {
    const s = own.make(rate, 262, 0.3); let top = 0, sum = 0;
    for (const x of s) { expect(Number.isFinite(x)).toBe(true); top = Math.max(top, Math.abs(x)); sum += x * x; }
    expect(top, own.name).toBeLessThanOrEqual(1); expect(top, own.name).toBeGreaterThan(0.5); expect(Math.sqrt(sum / s.length), own.name).toBeGreaterThan(0.03);
    expect(Math.abs(s[0])).toBeLessThan(0.01); expect(Math.abs(s.at(-1)!)).toBeLessThan(0.01);
  }
});
test("the full music plays them, and the soft music does not", () => {
  const names = (hits: Hit[]) => new Set(hits.flatMap((h) => h.own?.name ?? [])), some = (mood: "full" | "soft") => [0, 1, 2, 3].flatMap((s) => Array.from({ length: 8 }, (_, n) => hitsFor(song, s, n, mood)).flat());
  expect(names(some("full")).size).toBe(3); expect(names(some("soft")).size).toBe(0); expect(names(lastHits(song)).size).toBe(3);
});
test("the soft music is never taken for a clap", () => {
  const size = (RATE * FRAME_MS) / 1000, hum = renderHum(song.base), kept = new Map<string, Float32Array>(), sound = (h: Hit) => { const k = JSON.stringify({ ...h, after: 0, loud: 0 }); if (!kept.has(k)) kept.set(k, render(h)); return kept.get(k)!; };
  for (let step = 0; step < 4; step++) {
    const out = new Float32Array(16 * RATE), g = new Groove(song); g.start(0, step);
    for (let i = 0; i < out.length; i++) out[i] = hum[i % hum.length] * HUM.soft;
    for (let t = 0; t < 16_000; t += 50) for (const b of g.due(t, t + 170)) for (const h of hitsFor(song, b.step, b.n, "soft")) { const s = sound(h), at = Math.round(((b.at + h.after) / 1000) * RATE); for (let i = 0; i < s.length && at + i < out.length; i++) out[at + i] += s[i] * h.loud; }
    const loud = Math.sqrt(out.reduce((a, x) => a + x * x, 0) / out.length);
    for (const level of [0.005, 0.015, 0.05, 0.1]) {
      const d = new Detector(); let got = 0;
      for (let i = 0; i + size <= out.length; i += size) if (d.push(measure(out.slice(i, i + size).map((x) => (x * level) / loud), RATE), "beat")) got++;
      expect(got, `step ${step}, ${level}`).toBe(0);
    }
  }
}, 30_000);
