import { expect, test } from "vitest";
import { COVERED, HOLES, SHEHNAI, type Note } from "@/lib/music/shehnai";
import { SITAR, SITAR_HZ } from "@/lib/music/sitar";

const RATE = 22050, NOTES = ["sa", "ga", "pa"] as Note[], sound = (n: Note, rate = RATE) => SHEHNAI.parts[SHEHNAI.notes[n]].sound(rate);
/** The pitch of the made sound: the shift at which it looks most like itself. */
function pitch(s: Float32Array, from = 0.4, long = 0.37) { // two whole trembles
  const a = Math.round(from * RATE), n = Math.round(long * RATE), like = (d: number) => { let x = 0, p = 0, q = 0; for (let i = a; i < a + n; i++) { x += s[i] * s[i + d]; p += s[i] ** 2; q += s[i + d] ** 2; } return x / Math.sqrt(p * q); };
  let best = 0, top = -1; const all: number[] = [], first = Math.floor(RATE / 700); for (let d = first; d < RATE / 160; d++) { all[d] = like(d); top = Math.max(top, all[d]); }
  for (let d = first + 1; !best; d++) if (all[d] > top - 0.05 && all[d] >= all[d - 1] && all[d] >= all[d + 1]) best = d;
  const [l, m, r] = [all[best - 1], all[best], all[best + 1]]; return RATE / (best + (l - r) / (2 * (l - 2 * m + r)));
}

test("more covered holes make a lower note, and sa has them all covered", () => {
  expect(COVERED.sa).toBe(HOLES); expect(COVERED.sa).toBeGreaterThan(COVERED.ga); expect(COVERED.ga).toBeGreaterThan(COVERED.pa); expect(COVERED.pa).toBeGreaterThan(1);
});
test("the made sounds have the right pitch, in tune with the drone", () => { for (const n of NOTES) expect(Math.abs(1200 * Math.log2(pitch(sound(n)) / SITAR_HZ[n])), n).toBeLessThan(12); }); // cents
test("it slides up into the note", () => { for (const n of NOTES) expect(pitch(sound(n), 0.02, 0.03), n).toBeLessThan(SITAR_HZ[n] * 0.985); });
test("soft at both ends, never too loud, and as long as one breath", () => {
  for (const rate of [RATE, 48000]) for (const n of NOTES) {
    const s = sound(n, rate), top = s.reduce((a, x) => Math.max(a, Math.abs(x)), 0);
    expect(s.every(Number.isFinite)).toBe(true); expect(top).toBeLessThanOrEqual(1); expect(top).toBeGreaterThan(0.9); expect(Math.abs(s[0])).toBeLessThan(0.002); expect(Math.abs(s.at(-1)!)).toBeLessThan(0.002);
    expect(Math.max(...s.slice(-Math.round(rate * 0.01)).map(Math.abs))).toBeLessThan(0.02); expect(s.length / rate).toBeGreaterThanOrEqual(0.9); expect(s.length / rate).toBeLessThanOrEqual(1.2);
  }
});
test("every key plays a part, as on the sitar, and the pattern is sa sa ga pa", () => { expect(SHEHNAI.keys).toEqual(SITAR.keys); expect(SHEHNAI.pattern).toEqual(["sa", "sa", "ga", "pa"]); });
