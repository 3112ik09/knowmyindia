import { expect, test } from "vitest";
import { BANSURI, COVERED, HOLES, PITCH, type Note } from "@/lib/music/bansuri";
import { SMALL_HZ } from "@/lib/music/synth";

const RATE = 22050, NOTES = ["sa", "ga", "pa"] as Note[], sound = (n: Note, rate = RATE) => BANSURI.parts[BANSURI.notes[n]].sound(rate);
/** The pitch of the made sound: the shift at which it looks most like itself. */
function pitch(s: Float32Array, from = 0.3, long = 0.2) {
  const a = Math.round(from * RATE), n = Math.round(long * RATE), like = (d: number) => { let x = 0, p = 0, q = 0; for (let i = a; i < a + n; i++) { x += s[i] * s[i + d]; p += s[i] ** 2; q += s[i + d] ** 2; } return x / Math.sqrt(p * q); };
  let best = 0, top = -1; const from2 = Math.floor(RATE / 1300), all: number[] = []; for (let d = from2; d < RATE / 200; d++) { all[d] = like(d); if (all[d] > top) top = all[d]; }
  // The first shift that is nearly as good: twice as long would be an octave too low.
  for (let d = from2 + 1; !best; d++) if (all[d] > top - 0.05 && all[d] >= all[d - 1] && all[d] >= all[d + 1]) best = d;
  const [l, m, r] = [all[best - 1], all[best], all[best + 1]]; return RATE / (best + (l - r) / (2 * (l - 2 * m + r)));
}

test("more covered holes make a lower note, and sa has them all covered", () => {
  const order = [...NOTES].sort((a, b) => COVERED[b] - COVERED[a]), heard = order.map((n) => pitch(sound(n)));
  expect(COVERED[order[0]]).toBe(HOLES); expect(order[0]).toBe("sa"); expect(new Set(Object.values(COVERED)).size).toBe(3);
  heard.slice(1).forEach((hz, i) => expect(hz).toBeGreaterThan(heard[i]));
});
test("the made sounds have the right pitch, in tune with the drone", () => {
  for (const [n, ratio] of [["sa", 1], ["ga", 5 / 4], ["pa", 3 / 2]] as const) { expect(PITCH[n]).toBeCloseTo(SMALL_HZ * 2 * ratio); expect(Math.abs(1200 * Math.log2(pitch(sound(n)) / PITCH[n])), n).toBeLessThan(12); } // cents
});
test("soft at both ends, never too loud, and as long as one breath", () => {
  for (const rate of [RATE, 48000]) for (const n of NOTES) {
    const s = sound(n, rate), top = s.reduce((a, x) => Math.max(a, Math.abs(x)), 0), jump = (from: number, to: number) => { let most = 0; for (let i = Math.max(1, from); i < to; i++) most = Math.max(most, Math.abs(s[i] - s[i - 1])); return most; };
    expect(s.every(Number.isFinite)).toBe(true); expect(top).toBeLessThanOrEqual(1); expect(top).toBeGreaterThan(0.9);
    expect(Math.abs(s[0])).toBeLessThan(0.002); expect(Math.abs(s.at(-1)!)).toBeLessThan(0.002);
    const ms = Math.round(rate / 1000); expect(jump(0, 3 * ms)).toBeLessThan(0.03); expect(jump(s.length - 5 * ms, s.length)).toBeLessThan(0.01);
    expect(s.length / rate).toBeGreaterThanOrEqual(0.5); expect(s.length / rate).toBeLessThanOrEqual(0.9);
  }
});
test("every key plays a part, and the pattern is sa ga pa pa", () => { for (const p of Object.values(BANSURI.keys)) expect(BANSURI.parts[p]).toBeDefined(); expect(BANSURI.pattern).toEqual(["sa", "ga", "pa", "pa"]); });
