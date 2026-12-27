import { describe, expect, test } from "vitest";
import { BHANGRA, fieldFor } from "@/lib/dance/bhangra";
import { checkDance } from "./dance-kit";

describe("bhangra", () => {
  checkDance(BHANGRA, fieldFor);
  test("the dhol player has a place of their own, at the side", () => {
    for (const [w, h] of [[390, 466], [360, 343], [1440, 664]]) { const l = fieldFor(w, h); expect(l.drummer.x).toBeLessThan(w - 20 * l.drummer.k); for (const s of l.spots) expect(Math.hypot(s.x - l.drummer.x, s.y - l.drummer.y)).toBeGreaterThan(20); }
  });
  test("the rows further back are higher in the picture and smaller", () => {
    const { spots } = fieldFor(390, 466); expect(spots[0].y).toBeGreaterThan(spots[4].y); expect(spots[4].y).toBeGreaterThan(spots[13].y); expect(spots[0].k).toBeGreaterThan(spots[13].k);
  });
});
