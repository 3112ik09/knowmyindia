import { describe, expect, test } from "vitest";
import { DOLLU_KUNITHA, fieldFor } from "@/lib/dance/dollu-kunitha";
import { RATE } from "@/lib/dance/music";
import { checkDance } from "./dance-kit";

describe("dollu kunitha", () => {
  checkDance(DOLLU_KUNITHA, fieldFor);
  test("a drum held above the head stays under the title, and the half circle is even", () => {
    for (const [w, h] of [[390, 466], [360, 343], [1440, 664]]) {
      const { spots, free, cx } = fieldFor(w, h); for (const s of spots) expect(s.y - 128 * s.k).toBeGreaterThan(free);
      for (let i = 1; i < spots.length; i += 2) { expect(spots[i].x + spots[i + 1].x).toBeCloseTo(cx * 2, 3); expect(spots[i].y).toBeCloseTo(spots[i + 1].y, 3); }
    }
  });
  test("the big drum is deep, and a small phone speaker can still play a good part of it", () => {
    const s = DOLLU_KUNITHA.song.own!.dha!.make(RATE, 0, 0), power = (hz: number) => { let a = 0, b = 0; for (let i = 0; i < s.length; i++) { const t = (Math.PI * 2 * hz * i) / RATE; a += s[i] * Math.cos(t); b += s[i] * Math.sin(t); } return Math.hypot(a, b); };
    const low = Math.max(...[62, 66, 70, 74].map(power)), body = Math.max(...[142, 150, 158].map(power)); expect(low).toBeGreaterThan(power(400)); expect(body).toBeGreaterThan(low * 0.3);
  });
});
