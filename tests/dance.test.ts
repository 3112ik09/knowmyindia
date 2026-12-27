import { describe, expect, test } from "vitest";
import { angleOf, floorFor, inCircle, looks, onward, SLOTS } from "@/lib/dance/circle";
import { GARBA } from "@/lib/dance/dances";
import { Beats, Cues, energy, example, gapOf, KEEPS_GOING, lateAfter, ledFor } from "@/lib/dance/rhythm";
import { Detector, FRAME_MS, measure, type Want } from "@/lib/voice/detect";

// Made-up sound at 48 kHz, as in voice.test.ts.
const RATE = 48000, FRAME = (RATE * FRAME_MS) / 1000;
let seed = 7;
const noise = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * 2 - 1; };
type Sound = (t: number) => number; // t in seconds since it began
const clap = (size = 0.8, fade = 0.012): Sound => (t) => noise() * size * Math.exp(-t / fade);
/** A spoken "ta!": a short burst, then a vowel. */
const ta = (size = 0.25, long = 0.12): Sound => (t) => (t < 0.012 ? noise() * size : t < long ? size * Math.min(1, t / 0.02) * Math.min(1, (long - t) / 0.04) * [1, 2, 3, 4].reduce((a, h) => a + Math.sin(2 * Math.PI * 170 * h * t) / h, 0) : 0);
/** When beats are heard, in ms. `at` says when each sound begins. */
function hear(at: number[], sound: () => Sound, { ms = 6000, room = 0.002, want = "beat" as Want, guide = false } = {}) {
  const d = new Detector(), out: { heard: string; at: number }[] = [], s = new Float32Array(FRAME), sounds = at.map(() => sound());
  for (let i = 0; i < ms / FRAME_MS; i++) {
    for (let j = 0; j < FRAME; j++) {
      const t = (i * FRAME + j) / RATE;
      s[j] = noise() * room + sounds.reduce((a, f, k) => { const x = t - at[k] / 1000; return x >= 0 && x < 0.5 ? a + f(x) : a; }, 0);
    }
    const heard = d.push(measure(s, RATE), want, guide);
    if (heard) out.push({ heard, at: i * FRAME_MS });
  }
  return out;
}
const every = (gap: number, n: number, from = 1000) => Array.from({ length: n }, (_, i) => from + i * gap);

describe("hearing beats", () => {
  test("hears each clap once, within 30 ms, slow or quick", () => {
    for (const gap of [720, 460, 300, 210]) {
      const at = every(gap, 6), got = hear(at, () => clap());
      expect(got.map((g) => g.heard), String(gap)).toEqual(at.map(() => "beat"));
      got.forEach((g, i) => expect(Math.abs(g.at - at[i])).toBeLessThanOrEqual(30));
    }
  });
  test("an echoing room does not make two beats out of one", () => {
    expect(hear(every(500, 5), () => clap(0.8, 0.05))).toHaveLength(5);
  });
  test("a spoken ta counts, soft or loud", () => {
    for (const size of [0.12, 0.4]) expect(hear(every(450, 4), () => ta(size)), String(size)).toHaveLength(4);
  });
  test("one long aah is one beat", () => {
    expect(hear([1000], () => ta(0.3, 0.45))).toHaveLength(1);
  });
  test("claps are heard in a noisy hall, and steady noise is nothing", () => {
    expect(hear(every(500, 4), () => clap(), { room: 0.04 })).toHaveLength(4);
    for (const room of [0.002, 0.05, 0.2]) expect(hear([], () => clap(), { room }), String(room)).toEqual([]);
  });
  test("the old clap still counts a quick pair once", () => {
    expect(hear([1000, 1300, 2600], () => clap(), { want: "clap" }).map((h) => h.heard)).toEqual(["clap", "clap"]);
    expect(hear(every(400, 5), () => clap(), { want: "nothing" })).toEqual([]);
  });
});

describe("the rhythm", () => {
  test("a finger that the microphone hears too is one beat", () => {
    const b = new Beats();
    expect(b.take(1000, "touch")).toBe(true); expect(b.take(1060, "mic")).toBe(false);
    expect(b.take(1300, "touch")).toBe(true); expect(b.take(1500, "mic")).toBe(false); expect(b.take(1600, "mic")).toBe(true);
  });
  test("our own drum is not a beat, but a finger always is", () => {
    const b = new Beats(); b.deafUntil(2000);
    expect(b.take(1900, "mic")).toBe(false); expect(b.take(1900, "touch")).toBe(true); expect(b.take(2200, "mic")).toBe(true);
  });
  test("a double tap by accident counts once", () => {
    const b = new Beats(); expect([1000, 1040, 1200].map((t) => b.take(t, "touch"))).toEqual([true, false, true]);
  });
  test("the drum is silent before the visitor's turn, which comes before the next beat", () => {
    for (const gap of GARBA.rounds) {
      const { at, turn } = example(GARBA.beats, gap);
      expect(at).toHaveLength(4); expect(turn - at[3]).toBeGreaterThanOrEqual(260); expect(turn - at[3]).toBeLessThan(gap);
    }
    expect([...GARBA.rounds].sort((a, b) => b - a)).toEqual(GARBA.rounds); // every round is quicker
    expect(GARBA.start + GARBA.beats * GARBA.rounds.length).toBe(SLOTS); // a full circle at the end
  });
  test("waits long enough for a slow beat", () => { for (const gap of GARBA.rounds) expect(lateAfter(gap)).toBeGreaterThan(gap * 2); });
  test("finds the usual gap, and is not fooled by one long wait", () => {
    expect(gapOf([])).toBe(650); expect(gapOf([0, 500, 1000, 1500])).toBe(500); expect(gapOf([0, 400, 3000, 3400, 3800])).toBe(400);
  });
  test("quicker beats are livelier, and it calms down after the last one", () => {
    const slow = every(900, 6, 0), quick = every(300, 12, 0);
    expect(energy(quick, 3300)).toBeGreaterThan(energy(slow, 4500) + 0.3); expect(energy(quick, 9000)).toBe(0); expect(energy([], 0)).toBe(0);
  });
  test("only the time with a beat counts as leading", () => {
    expect(ledFor([], 9000)).toBe(0); expect(ledFor([0], 60_000)).toBe(KEEPS_GOING); expect(ledFor(every(500, 21, 0), 10_000)).toBe(10_000);
  });
  test("a beat ends the waiting", () => {
    const c = new Cues(); c.waiting = true; c.beat(5, "touch");
    expect(c.waiting).toBe(false); expect(c.all).toEqual([{ at: 5, is: "beat", from: "touch" }]);
  });
});

describe("the garba circle", () => {
  const floor = floorFor({ cx: 200, front: 400, back: 220, half: 150, tall: 110 });
  test("turns counter-clockwise as seen from above: the front goes right, the back goes left", () => {
    const front = -Math.PI / 2, back = Math.PI / 2;
    expect(inCircle(floor, front).y).toBeCloseTo(400); expect(inCircle(floor, back).y).toBeCloseTo(220);
    const turned = onward(0);
    expect(inCircle(floor, front + turned).x).toBeGreaterThan(inCircle(floor, front).x);
    expect(inCircle(floor, back + turned).x).toBeLessThan(inCircle(floor, back).x);
    // On the left they come towards us, on the right they go away.
    expect(inCircle(floor, Math.PI + turned).y).toBeGreaterThan(inCircle(floor, Math.PI).y);
    expect(inCircle(floor, turned).y).toBeLessThan(inCircle(floor, 0).y);
    expect(onward(5, -2)).toBeGreaterThan(5); // it can never go back
  });
  test("they look where they go, and the near ones are bigger", () => {
    expect(Math.sin(looks(-Math.PI / 2))).toBeGreaterThan(0.5); expect(Math.sin(looks(Math.PI / 2))).toBeLessThan(-0.5);
    expect(inCircle(floor, -Math.PI / 2).k).toBeGreaterThan(inCircle(floor, Math.PI / 2).k * 1.5);
  });
  test("stays even while it grows, and nobody shares a place", () => {
    const at = Array.from({ length: SLOTS }, (_, i) => Math.round(((angleOf(i, 0) + 9 * Math.PI) / (Math.PI * 2) % 1) * SLOTS * 10));
    expect(new Set(at).size).toBe(SLOTS);
    const first = Array.from({ length: 4 }, (_, i) => angleOf(i, 0)).sort((a, b) => a - b);
    first.slice(1).forEach((a, i) => expect(a - first[i]).toBeCloseTo(Math.PI / 2));
  });
});
