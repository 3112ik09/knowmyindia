import { expect, test } from "vitest";
import { BOWLS, JAL_TARANG } from "@/lib/music/jal-tarang";
import { SMALL_HZ } from "@/lib/music/synth";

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
  for (let c = -300; c <= 300; c += 2) { const hz = about * 2 ** (c / 1200), v = tone(s, hz, from, to); if (v > top) { top = v; best = hz; } }
  return best;
}
const cents = (a: number, b: number) => 1200 * Math.log2(a / b);

test("the notes are sa, ga and pa, one octave over the sitar", () => {
  for (const [n, ratio] of [["sa", 2], ["ga", 2.5], ["pa", 3]] as const) expect(Math.abs(cents(pitch(JAL_TARANG.parts[n].sound(RATE), SMALL_HZ * ratio, 0.05, 0.7), SMALL_HZ * ratio)), n).toBeLessThan(12);
});
test("more water, lower note", () => {
  const by = [...NOTES].sort((a, b) => BOWLS[b].water - BOWLS[a].water); expect(by).toEqual(["sa", "ga", "pa"]);
  expect(BOWLS.sa.hz).toBeLessThan(BOWLS.ga.hz); expect(BOWLS.ga.hz).toBeLessThan(BOWLS.pa.hz);
});
test("it rings like china: its higher parts do not fit the note", () => {
  for (const n of NOTES) { const s = JAL_TARANG.parts[n].sound(RATE), hz = BOWLS[n].hz; expect(tone(s, hz * 2.71, 0, 0.15)).toBeGreaterThan(8 * tone(s, hz * 2, 0, 0.15)); }
});
test("the note sways like water while it fades, but only a little", () => {
  for (const n of NOTES) {
    const s = JAL_TARANG.parts[n].sound(RATE), hz = BOWLS[n].hz, heard = [0, 1, 2, 3, 4, 5].map((i) => cents(pitch(s, hz, 0.2 + i * 0.04, 0.27 + i * 0.04), hz)), sway = Math.max(...heard) - Math.min(...heard);
    expect(sway, n).toBeGreaterThan(4); expect(sway, n).toBeLessThan(40);
  }
});
test("the sounds are clean, at every rate that phones use", () => {
  for (const rate of [22050, 44100, 48000]) for (const n of NOTES) {
    const s = JAL_TARANG.parts[n].sound(rate); expect(s.length / rate).toBeCloseTo(1, 2); expect(s.every((x) => Number.isFinite(x) && Math.abs(x) <= 1)).toBe(true);
    expect(Math.abs(s[0])).toBeLessThan(0.01); expect(Math.abs(s[s.length - 1])).toBeLessThan(0.001);
  }
});
test("every bowl rings on, and the pattern can be played", () => {
  expect(new Set(Object.values(JAL_TARANG.parts).map((p) => p.body)).size).toBe(3); expect(JAL_TARANG.pattern).toEqual(["pa", "sa", "ga", "sa"]);
  expect(JAL_TARANG.read("pa sa ga sa")).toEqual(["pa", "sa", "ga", "sa"]); for (const p of Object.values(JAL_TARANG.keys)) expect(JAL_TARANG.parts[p]).toBeDefined();
});
