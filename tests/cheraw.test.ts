import { describe, expect, test } from "vitest";
import { CHERAW, EARLY, feetUp, fieldFor, GAP, HOLD, OPEN, shut, SNAP, SNAP_MS } from "@/lib/dance/cheraw";
import { claps, RATE } from "@/lib/dance/music";
import { checkDance } from "./dance-kit";

describe("cheraw", () => {
  checkDance(CHERAW, fieldFor);
  test("no foot is ever down when the poles come near it", () => {
    for (const early of [EARLY, SNAP_MS]) for (let ms = -400; ms < 600; ms++) { const s = shut(ms, early), gap = GAP * (1 - s); expect(s).toBeGreaterThanOrEqual(0); expect(s).toBeLessThanOrEqual(1); if (gap < 6) expect(feetUp(s), `${ms}`).toBeGreaterThan(0.95); if (s === 0) expect(feetUp(s)).toBe(0); }
    expect(shut(0)).toBe(1); expect(shut(0, SNAP_MS)).toBe(1);
  });
  test("a clap shuts the poles at once, and they open again before the next beat", () => {
    expect(SNAP_MS).toBeLessThan(50); for (const s of CHERAW.song.steps) expect(EARLY + HOLD + OPEN).toBeLessThan(s.beat);
    for (let step = 0; step < 4; step++) expect([0, 1, 2, 3].some((n) => claps(CHERAW.song, step, n))).toBe(true);
  });
  test("three pairs of poles come one after the other, smaller further away, and every dancer is between the two ends of one", () => {
    for (const [w, h] of [[390, 466], [360, 343], [768, 600], [1440, 664]]) {
      const { pairs, spots, order, cx, reach, phone } = fieldFor(w, h); expect(pairs).toHaveLength(3); pairs.slice(1).forEach((p, i) => { expect(p.y).toBeLessThan(pairs[i].y); expect(p.k).toBeLessThan(pairs[i].k); expect(p.after).toBeGreaterThan(pairs[i].after); });
      spots.forEach((s, i) => { const p = pairs[order[i][0]]; expect(s.y).toBe(p.y); expect(Math.abs(s.x - cx)).toBeLessThan((reach - 14) * p.k); expect(i).toBeGreaterThanOrEqual(p.after); });
      expect(cx - (reach + 45) * pairs[0].k).toBeGreaterThan(phone ? 35 : 0); expect(cx + (reach + 38) * pairs[0].k).toBeLessThanOrEqual(w);
    }
  });
  test("the snap is a short dry knock", () => { const s = SNAP.make(RATE, 262, 0.3), sum = (a: number, b: number) => s.slice(a * RATE, b * RATE).reduce((x, y) => x + y * y, 0); expect(s.every(Number.isFinite)).toBe(true); expect(sum(0, 0.05)).toBeGreaterThan(20 * sum(0.1, 0.22)); expect(Math.abs(s.at(-1)!)).toBeLessThan(0.01); });
});
