import { expect, test } from "vitest";
import { firstTag, placeNames } from "@/app/start/cards";
import { openLanguages } from "@/lib/content";
import { GUIDES } from "@/lib/guides";

const tags = ["hi", "en", "ta", "te", "kn"];
test("the first line is in the browser's language when we have a guide for it, and otherwise in English", () => {
  expect(firstTag("ta-IN,ta;q=0.9,en;q=0.8", tags)).toBe("ta");
  expect(firstTag("en;q=0.5, TE;q=0.9", tags)).toBe("te"); // the order in the header does not matter, the weight does
  expect(firstTag("mr-IN,hi;q=0.8,en;q=0.7", tags)).toBe("hi"); // no Marathi guide, so the next one they read
  expect(firstTag("hi;q=0,en", tags)).toBe("en");
  for (const none of [null, "", "*", "fr-FR,fr;q=0.9"]) expect(firstTag(none, tags)).toBe("en");
});
test("the welcome names its places in every language, and never one that is not finished", () => {
  for (const l of openLanguages()) {
    const names = placeNames(GUIDES[l]!.tag);
    expect(Object.keys(names)).toHaveLength(6); expect(names).not.toHaveProperty("taj-mahal");
    expect(Object.values(names).every((n) => n.trim().length > 0)).toBe(true);
  }
});
