import { describe, expect, test } from "vitest";
import { fieldFor, GHOOMAR, spinOnce, standing, whirl } from "@/lib/dance/ghoomar";
import { checkDance } from "./dance-kit";

describe("ghoomar", () => {
  checkDance(GHOOMAR, fieldFor);
  test("while the circle turns and people go in and out, nobody walks into another, and all stay on the picture", () => {
    for (const [w, h] of [[390, 466], [360, 343], [1440, 664]]) {
      const { place, free } = fieldFor(w, h);
      for (let turned = 0; turned < 6.3; turned += 0.09) for (const weave of [-1, -0.5, 0, 0.5, 1]) {
        const at = Array.from({ length: GHOOMAR.full }, (_, i) => place(i, turned, weave));
        at.forEach((a, i) => { expect(a.x - 15 * a.k).toBeGreaterThan(0); expect(a.x + 15 * a.k).toBeLessThan(w); expect(a.y - 100 * a.k).toBeGreaterThan(free); for (const b of at.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y), `${w}x${h}`).toBeGreaterThan(15 * Math.min(a.k, b.k)); });
      }
    }
  });
  test("a skirt opens after the body turns, and settles again", () => {
    const d = standing(); spinOnce(d); let widest = 0, when = 0, behind = 0;
    for (let ms = 0; ms < 4000; ms += 16) { whirl(d, 0.016, 1); if (d.open > widest) { widest = d.open; when = ms; } behind = Math.max(behind, d.phi - d.cloth); }
    expect(widest).toBeGreaterThan(0.8); expect(widest).toBeLessThan(1.35); expect(when).toBeGreaterThan(150); expect(when).toBeLessThan(900); expect(behind).toBeGreaterThan(0.3);
    expect(d.phi).toBeCloseTo(Math.PI * 2, 1); expect(d.cloth).toBeCloseTo(d.phi, 1); expect(d.open).toBeLessThan(0.08);
    for (let i = 0; i < 40; i++) spinOnce(d); expect(d.goal - d.phi).toBeLessThan(Math.PI * 5);
  });
});
