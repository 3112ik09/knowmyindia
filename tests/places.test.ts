import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { findPlace, PLACES } from "@/lib/places";
test("place and fact ids are unique", () => {
  expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length);
  for (const p of PLACES) expect(new Set(p.facts.map((f) => f.id)).size).toBe(p.facts.length);
});
test("a place marked ready has a scene to open", () => {
  for (const p of PLACES.filter((p) => p.ready)) expect(existsSync(`public/prototype/${p.id}.html`)).toBe(true);
});
test("an unknown place is not found", () => expect(findPlace("atlantis")).toBeUndefined());
