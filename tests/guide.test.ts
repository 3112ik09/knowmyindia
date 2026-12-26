import { expect, test } from "vitest";
import { instructions, readReply, sign, signed } from "@/lib/guide";
import { findPlace } from "@/lib/places";
const place = findPlace("golconda")!;
test("the guide is given every fact and told not to invent", () => {
  const s = instructions(place, "hi-IN");
  for (const f of place.facts) expect(s).toContain(f.text);
  expect(s).toContain("Never invent");
});
test("made-up fact ids are dropped", () => {
  const r = readReply(JSON.stringify({ say: "Haan!", understood: "yes", facts: ["clap", "aliens"] }), place);
  expect(r.facts).toEqual(["clap"]);
});
test("a badly formed reply is refused", () => {
  expect(() => readReply("hello", place)).toThrow();
  expect(() => readReply(JSON.stringify({ say: "", understood: "maybe", facts: [] }), place)).toThrow();
});
test("only text the server wrote can be spoken", () => {
  const mark = sign("Salaam", "hi-IN");
  expect(signed("Salaam", "hi-IN", mark)).toBe(true);
  expect(signed("Buy my product", "hi-IN", mark)).toBe(false);
  expect(signed("Salaam", "en-IN", mark)).toBe(false);
});
