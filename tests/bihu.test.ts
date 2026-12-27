import { describe, expect, test } from "vitest";
import { BIHU, fieldFor } from "@/lib/dance/bihu";
import { checkDance } from "./dance-kit";

describe("bihu", () => {
  checkDance(BIHU, fieldFor);
  test("flowers grow all over the field, each in its own place, and under the sky", () => {
    for (const [w, h] of [[390, 466], [360, 343], [1440, 664]]) {
      const { flowers, horizon } = fieldFor(w, h); expect(new Set(flowers.map((f) => `${Math.round(f.x)} ${Math.round(f.y)}`)).size).toBe(flowers.length);
      for (const f of flowers) { expect(f.x).toBeGreaterThanOrEqual(0); expect(f.x).toBeLessThanOrEqual(w); expect(f.y).toBeGreaterThan(horizon); expect(f.y).toBeLessThanOrEqual(h); }
      for (const side of [0, 1, 2]) expect(flowers.filter((f) => Math.floor((f.x / w) * 3) === side).length).toBeGreaterThan(flowers.length / 5);
    }
  });
});
