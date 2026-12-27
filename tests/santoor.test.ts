import { expect, test } from "vitest";
import { HITS, SANTOOR, SANTOOR_HZ } from "@/lib/music/santoor";

const RATE = 44100, NOTES = ["sa", "ga", "pa"] as const;
/** How loud one frequency is, for each that is asked. The piece is cut out once, and each sample costs one multiplication (Goertzel), so this is quick. */
function hearing(s: Float32Array, from: number, to: number) {
  const i0 = Math.round(from * RATE), n = Math.round(to * RATE) - i0, cut = Float64Array.from({ length: n }, (_, i) => s[i0 + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n)));
  return (hz: number) => { const c = 2 * Math.cos((2 * Math.PI * hz) / RATE); let a = 0, b = 0; for (let i = 0; i < n; i++) { const x = cut[i] + c * a - b; b = a; a = x; } return Math.sqrt(a * a + b * b - c * a * b) / n; };
}
function pitch(s: Float32Array, about: number) {
  const tone = hearing(s, 0.3, 0.9); let best = 0, top = 0;
  for (let c = -300; c <= 300; c += 4) { const hz = about * 2 ** (c / 1200), v = [1, 2, 3].reduce((n, h) => n + tone(hz * h), 0); if (v > top) { top = v; best = hz; } }
  return best;
}
const loud = (s: Float32Array, from: number, to: number) => { let n = 0; const i0 = Math.round(from * RATE), i1 = Math.round(to * RATE); for (let i = i0; i < i1; i++) n += s[i] ** 2; return Math.sqrt(n / (i1 - i0)); };
/** How much of it is fast movement: the knock of the hammer. */
const sharp = (s: Float32Array, from: number, to: number) => { let n = 0; const i0 = Math.round(from * RATE), i1 = Math.round(to * RATE); for (let i = i0; i < i1; i++) n = Math.max(n, Math.abs(s[i] - 2 * s[i - 1] + s[i - 2])); return n; };

test("the notes are sa (a D), ga and pa, like the sitar's", () => {
  for (const n of NOTES) expect(Math.abs(1200 * Math.log2(pitch(SANTOOR.parts[n].sound(RATE), SANTOOR_HZ[n]) / SANTOOR_HZ[n])), n).toBeLessThan(10);
  expect(SANTOOR_HZ.ga / SANTOOR_HZ.sa).toBeCloseTo(1.25); expect(SANTOOR_HZ.pa / SANTOOR_HZ.sa).toBeCloseTo(1.5);
});
test("the hammer bounces twice, softer each time", () => {
  for (const n of NOTES) {
    const s = SANTOOR.parts[n].sound(RATE), hits = HITS.map((t) => sharp(s, t + 0.001, t + 0.006)), before = HITS.slice(1).map((t) => sharp(s, t - 0.012, t - 0.004));
    expect(hits[0]).toBeGreaterThan(hits[1]); expect(hits[1]).toBeGreaterThan(hits[2]); before.forEach((b, i) => expect(hits[i + 1], `${n} ${i}`).toBeGreaterThan(b));
  }
});
test("it starts bright, like metal, and still rings after half a second", () => {
  /** The middle of all that sounds, low and high, in Hz. */
  const middle = (s: Float32Array, from: number, to: number) => { let d = 0, e = 0; for (let i = Math.round(from * RATE) + 1; i < to * RATE; i++) { d += (s[i] - s[i - 1]) ** 2; e += s[i] ** 2; } return (Math.sqrt(d / e) * RATE) / (2 * Math.PI); };
  for (const n of NOTES) { const s = SANTOOR.parts[n].sound(RATE); expect(middle(s, 0, 0.05)).toBeGreaterThan(5 * SANTOOR_HZ[n]); expect(middle(s, 0.6, 0.9)).toBeLessThan(middle(s, 0, 0.05)); expect(loud(s, 0.5, 0.6)).toBeGreaterThan(0.06); }
});
test("the sounds are clean, at every rate that phones use", () => {
  for (const rate of [22050, 44100, 48000]) for (const n of NOTES) {
    const s = SANTOOR.parts[n].sound(rate); expect(s.length / rate).toBeCloseTo(1.2, 2); expect(s.every((x) => Number.isFinite(x) && Math.abs(x) <= 1)).toBe(true);
    expect(Math.abs(s[0])).toBeLessThan(0.01); expect(Math.abs(s[s.length - 1])).toBeLessThan(0.001);
  }
});
test("the strings of one note ring on under the others, and the pattern can be played", () => {
  expect(new Set(Object.values(SANTOOR.parts).map((p) => p.body)).size).toBe(3); expect(SANTOOR.pattern).toEqual(["sa", "ga", "sa", "pa"]);
  expect(SANTOOR.read("sa ga sa pa")).toEqual(["sa", "ga", "sa", "pa"]); for (const p of Object.values(SANTOOR.keys)) expect(SANTOOR.parts[p]).toBeDefined();
});
