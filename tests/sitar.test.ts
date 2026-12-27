import { expect, test } from "vitest";
import { EKTARA } from "@/lib/music/ektara";
import { hum, HUM_AFTER, pluck, SITAR, SITAR_HZ } from "@/lib/music/sitar";

const RATE = 44100, NOTES = ["sa", "ga", "pa"] as const;
function tone(s: Float32Array, hz: number, from: number, to: number) {
  const cut = piece(s, from, to), c = 2 * Math.cos((2 * Math.PI * hz) / RATE); let a = 0, b = 0;
  for (const v of cut) { const x = v + c * a - b; b = a; a = x; }
  return Math.sqrt(a * a + b * b - c * a * b) / cut.length;
}
/** The piece between two moments, faded at both ends. It is cut out once and kept, and each sample then costs one multiplication (Goertzel), so this is quick. */
const cuts = new WeakMap<Float32Array, Map<string, Float64Array>>();
function piece(s: Float32Array, from: number, to: number) {
  const kept = cuts.get(s) ?? new Map<string, Float64Array>(), key = `${from}-${to}`, i0 = Math.round(from * RATE), n = Math.round(to * RATE) - i0; cuts.set(s, kept);
  if (!kept.has(key)) kept.set(key, Float64Array.from({ length: n }, (_, i) => s[i0 + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n))));
  return kept.get(key)!;
}
function pitch(s: Float32Array, about: number, from: number, to: number) {
  let best = 0, top = 0;
  for (let c = -300; c <= 300; c += 4) { const hz = about * 2 ** (c / 1200), v = [1, 2, 3].reduce((n, h) => n + tone(s, hz * h, from, to), 0); if (v > top) { top = v; best = hz; } }
  return best;
}
const cents = (a: number, b: number) => 1200 * Math.log2(a / b);
const loud = (s: Float32Array, from: number, to: number) => { let n = 0; const i0 = Math.round(from * RATE), i1 = Math.round(to * RATE); for (let i = i0; i < i1; i++) n += s[i] ** 2; return Math.sqrt(n / (i1 - i0)); };

test("after the small bend the notes are sa (a D), ga and pa", () => {
  for (const [n, ratio] of [["sa", 1], ["ga", 5 / 4], ["pa", 3 / 2]] as const) expect(Math.abs(cents(pitch(SITAR.parts[n].sound(RATE), 293.66 * ratio, 0.35, 0.9), 293.66 * ratio)), n).toBeLessThan(10);
});
test("the thin strings hum after the pluck, and swell while it fades", () => {
  for (const n of NOTES) {
    const h = hum(RATE, SITAR_HZ[n]), p = pluck(RATE, SITAR_HZ[n]);
    expect(loud(h, 0, 0.1)).toBe(0); expect(loud(h, HUM_AFTER, HUM_AFTER + 0.1)).toBeGreaterThan(0);
    expect(loud(h, 0.5, 0.6)).toBeGreaterThan(loud(h, HUM_AFTER, HUM_AFTER + 0.1) * 1.5); expect(loud(p, 0.5, 0.6)).toBeLessThan(loud(p, 0.02, 0.12));
  }
});
test("the sounds are clean, at every rate that phones use", () => {
  for (const rate of [22050, 44100, 48000]) for (const n of NOTES) {
    const s = SITAR.parts[n].sound(rate); expect(s.length / rate).toBeGreaterThanOrEqual(0.8); expect(s.length / rate).toBeLessThanOrEqual(1.2);
    expect(s.every((x) => Number.isFinite(x) && Math.abs(x) <= 1)).toBe(true);
    expect(Math.abs(s[0])).toBeLessThan(0.01); expect(Math.abs(s[s.length - 1])).toBeLessThan(0.001);
  }
});
test("it rings brighter and longer than the ektara", () => {
  const high = (s: Float32Array) => { let d = 0, e = 0; for (let i = 1; i < s.length; i++) { d += (s[i] - s[i - 1]) ** 2; e += s[i] ** 2; } return d / e; };
  for (const n of NOTES) { const s = SITAR.parts[n].sound(RATE), e = EKTARA.parts[n].sound(RATE); expect(high(s)).toBeGreaterThan(high(e)); expect(loud(s, 0.6, 0.7) / loud(s, 0, 0.1)).toBeGreaterThan(loud(e, 0.6, 0.7) / loud(e, 0, 0.1)); }
});
test("every string rings on under the others", () => { expect(new Set(Object.values(SITAR.parts).map((p) => p.body)).size).toBe(3); });
