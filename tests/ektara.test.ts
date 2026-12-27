import { expect, test } from "vitest";
import { EKTARA, EKTARA_NOTES } from "@/lib/music/ektara";

const RATE = 44100, NOTES = ["sa", "ga", "pa"] as const;
/** How strongly this tone sounds between two moments. */
function tone(s: Float32Array, hz: number, from: number, to: number) {
  let a = 0, b = 0; const i0 = Math.round(from * RATE), i1 = Math.round(to * RATE);
  for (let i = i0; i < i1; i++) { const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * (i - i0)) / (i1 - i0)), x = (2 * Math.PI * hz * i) / RATE; a += w * s[i] * Math.cos(x); b += w * s[i] * Math.sin(x); }
  return Math.hypot(a, b) / (i1 - i0);
}
/** The pitch near `about`, from the first five overtones together. */
function pitch(s: Float32Array, about: number, from: number, to: number) {
  let best = 0, top = 0;
  for (let c = -300; c <= 300; c += 4) { const hz = about * 2 ** (c / 1200), v = [1, 2, 3, 4, 5].reduce((n, h) => n + tone(s, hz * h, from, to), 0); if (v > top) { top = v; best = hz; } }
  return best;
}
const cents = (a: number, b: number) => 1200 * Math.log2(a / b), made = Object.fromEntries(NOTES.map((n) => [n, EKTARA.parts[n].sound(RATE)]));

test("after the glide the notes are sa (a D), ga and pa", () => {
  for (const [n, ratio] of [["sa", 1], ["ga", 5 / 4], ["pa", 3 / 2]] as const) expect(Math.abs(cents(pitch(made[n], 146.83 * ratio, 0.3, 0.65), 146.83 * ratio)), n).toBeLessThan(12);
});
test("the note slides into its place: down when the bamboo is squeezed, up when it opens", () => {
  const start = (n: (typeof NOTES)[number]) => cents(pitch(made[n], EKTARA_NOTES[n].hz, 0, 0.07), EKTARA_NOTES[n].hz);
  expect(start("sa")).toBeGreaterThan(30); expect(start("ga")).toBeGreaterThan(15); expect(start("pa")).toBeLessThan(-15);
});
// "Pressing the two halves of the neck together loosens the string, thus lowering its pitch." https://en.wikipedia.org/wiki/Ektara
test("squeezing more makes the note lower, and the open string is the highest", () => {
  const by = [...NOTES].sort((a, b) => EKTARA_NOTES[a].squeeze - EKTARA_NOTES[b].squeeze), hz = by.map((n) => pitch(made[n], EKTARA_NOTES[n].hz, 0.3, 0.65));
  expect(EKTARA_NOTES[by[0]].squeeze).toBe(0); expect(hz[0]).toBeGreaterThan(hz[1]); expect(hz[1]).toBeGreaterThan(hz[2]);
});
test("the sounds are clean, at every rate that phones use", () => {
  for (const rate of [22050, 44100, 48000]) for (const n of NOTES) {
    const s = EKTARA.parts[n].sound(rate); expect(s.length / rate).toBeGreaterThanOrEqual(0.6); expect(s.length / rate).toBeLessThanOrEqual(0.9);
    expect(s.every((x) => Number.isFinite(x) && Math.abs(x) <= 1)).toBe(true);
    expect(Math.abs(s[0])).toBeLessThan(0.01); expect(Math.abs(s[s.length - 1])).toBeLessThan(0.001);
    expect(EKTARA.parts[n].lasts).toBeLessThanOrEqual(s.length / rate);
  }
});
test("there is one string, so a new note ends the old one", () => { expect(new Set(Object.values(EKTARA.parts).map((p) => p.body)).size).toBe(1); });
