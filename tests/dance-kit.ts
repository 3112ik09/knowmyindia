// What must be true of every dance on a field. Used by bhangra.test.ts and bihu.test.ts.
import { expect, test } from "vitest";
import type { Dance } from "@/lib/dance/dances";
import { clapHits, Groove, HUM, hitsFor, joinHits, keyOf, lastHits, RATE, render, renderHum, type Hit, type Mood } from "@/lib/dance/music";
import { Circle } from "@/lib/dance/rhythm";
import { Detector, FRAME_MS, measure } from "@/lib/voice/detect";

type Field = (w: number, h: number) => { free: number; spots: { x: number; y: number; k: number }[] };
export function checkDance(dance: Dance, fieldFor: Field) {
  const { song } = dance, kept = new Map<string, Float32Array>(), sound = (h: Hit) => { const k = keyOf(h); if (!kept.has(k)) kept.set(k, render(h)); return kept.get(k)!; };
  test("fills in 9 to 16 seconds at natural speeds, and the beat changes on the way", () => {
    for (const gap of [150, 300, 450, 600, 800, 1000, 1300]) {
      const c = new Circle(dance), steps = new Set<number>(); let t = 5000; for (; ; t += gap) { c.clap(t); steps.add(c.step); if (c.full) break; }
      expect((t - 5000) / 1000, String(gap)).toBeGreaterThanOrEqual(9); expect((t - 5000) / 1000, String(gap)).toBeLessThanOrEqual(16); expect([...steps]).toEqual([0, 1, 2]);
    }
  });
  test("each of the four steps is quicker", () => {
    const beats = song.steps.map((s) => s.beat); expect(beats).toHaveLength(4); beats.slice(1).forEach((b, i) => expect(b).toBeLessThan(beats[i]));
    for (const s of song.steps) for (const p of [s.dha, s.tin, s.clap, s.bell]) { expect(p).toMatch(/^[xo.]*$/); expect(p.length % song.pulses).toBe(0); }
    expect(song.tune.length % song.pulses).toBe(0);
  });
  test("its own sounds are finite, never above 1, not silent, and end without a click", () => {
    const hits = [0, 1, 2, 3].flatMap((step) => Array.from({ length: song.tune.length / song.pulses }, (_, n) => hitsFor(song, step, n, "full"))).flat(), own = [...hits, ...lastHits(song), ...clapHits(song, "full", 0), ...clapHits(song, "full", 3)].filter((h) => h.own);
    expect(new Set(own.map((h) => h.voice))).toEqual(new Set(["dha", "tin", "string"]));
    for (const h of own) { const s = sound(h); let most = 0, sum = 0; for (const x of s) { most = Math.max(most, Math.abs(x)); sum += x; } expect(Number.isFinite(sum), h.voice).toBe(true); expect(most, h.voice).toBeGreaterThan(0.5); expect(most, h.voice).toBeLessThanOrEqual(1); expect(Math.abs(s[s.length - 1]), h.voice).toBeLessThan(0.02); }
  });
  test("with the microphone on, its soft music is never taken for a clap, and real claps over it are heard", () => {
    let seed = 7; const noise = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * 2 - 1; };
    const size = (RATE * FRAME_MS) / 1000, secs = 12, hum = renderHum(song.base);
    const put = (out: Float32Array, hits: Hit[], from: number) => hits.forEach((h) => { const s = sound(h), at = Math.round(((from + h.after) / 1000) * RATE); for (let i = 0; i < s.length && at + i < out.length; i++) out[at + i] += s[i] * h.loud; });
    const heard = (step: number, mood: Mood, level: number, claps: number[] = []) => {
      const out = new Float32Array(secs * RATE), g = new Groove(song); g.start(0, step); for (let i = 0; i < out.length; i++) out[i] = hum[i % hum.length] * HUM[mood];
      for (let t = 0; t < secs * 1000; t += 50) for (const b of g.due(t, t + 170)) put(out, hitsFor(song, b.step, b.n, mood), b.at);
      const scale = level / Math.sqrt(out.reduce((a: number, x: number) => a + x * x, 0) / out.length), d = new Detector(); let n = 0;
      for (let i = 0; i < out.length; i++) { out[i] = out[i] * scale + noise() * 0.002; for (const c of claps) { const t = i / RATE - c / 1000; if (t >= 0 && t < 0.3) out[i] += noise() * 0.8 * Math.exp(-t / 0.012); } }
      for (let i = 0; i + size <= out.length; i += size) if (d.push(measure(out.slice(i, i + size), RATE), "beat")) n++;
      return n;
    };
    for (let step = 0; step < 4; step++) for (const level of [0.005, 0.015, 0.05, 0.1]) expect(heard(step, "soft", level), `step ${step}, ${level}`).toBe(0);
    const claps = Array.from({ length: 14 }, (_, i) => 1500 + i * 613); for (let step = 0; step < 3; step++) expect(heard(step, "soft", 0.015, claps), `claps, step ${step}`).toBe(claps.length);
  }, 30_000);
  test("everyone has their own place, and stands whole on the picture, on phones and on a desktop", () => {
    for (const [w, h] of [[390, 466], [390, 683], [360, 343], [360, 561], [768, 600], [1440, 664], [1440, 764]]) {
      const { spots, free } = fieldFor(w, h); expect(spots).toHaveLength(dance.full);
      spots.forEach((s, i) => {
        const on = `${w}x${h}, dancer ${i}`; expect(s.x - 15 * s.k, on).toBeGreaterThan(0); expect(s.x + 15 * s.k, on).toBeLessThan(w); expect(s.y, on).toBeLessThan(h - 10); expect(s.y - 100 * s.k, on).toBeGreaterThan(free);
        for (const o of spots.slice(i + 1)) expect(Math.hypot(s.x - o.x, s.y - o.y), on).toBeGreaterThan(22 * Math.min(s.k, o.k));
      });
    }
  });
}
