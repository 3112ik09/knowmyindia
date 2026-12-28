import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { openLanguages, CONTENT } from "@/lib/content";

const plays = readdirSync("app/place", { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== "visit").map((d) => [d.name, readFileSync(`app/place/${d.name}/Play.tsx`, "utf8")] as const);

test("every ready answer waits behind the hint button", () => {
  expect(plays.length).toBeGreaterThanOrEqual(7);
  for (const [name, code] of plays) {
    const outside = code.replace(/<Answers [\s\S]*?<\/Answers>/g, "");
    expect(code, name).toContain("<Answers ");
    expect(outside, name).not.toMatch(/visit\.pick\(|choices\(hour\)/);
  }
});
test("the hint button is short, and has words in every language", () => {
  for (const l of openLanguages()) { const { hint } = CONTENT[l]!.common; expect(hint.length, l).toBeGreaterThan(3); expect(hint.length, l).toBeLessThan(24); }
});
