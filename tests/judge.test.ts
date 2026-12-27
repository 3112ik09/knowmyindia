import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { CONTENT, kitFor } from "@/lib/content";
import { signed } from "@/lib/guide";
import { judge } from "@/lib/judge";
import type { Language } from "@/lib/languages";
import { findPlace } from "@/lib/places";

beforeEach(() => { vi.stubEnv("SARVAM_MOCK", "0"); vi.stubEnv("SARVAM_API_KEY", "test-key"); vi.spyOn(console, "error").mockImplementation(() => {}); });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

type Said = { say: string; understood: string; reason?: boolean; ideas?: boolean[]; asks?: boolean; facts?: string[] };
/** A pretend Sarvam: `replies` are the guide's, in order, and `languages` what each language check finds. A number is an error. */
function sarvam(replies: (Said | number)[], languages: string[] = []) {
  const asked: string[] = [], checked: string[] = [], turn = <T,>(all: T[], n: number) => all[Math.min(n, all.length - 1)];
  vi.stubGlobal("fetch", async (_: string, init: RequestInit) => {
    const [system, user] = JSON.parse(init.body as string).messages.map((m: { content: string }) => m.content);
    const check = system.startsWith("Which language");
    const r = check ? { language: turn(languages, checked.length) ?? "Unclear" } : turn(replies, asked.length);
    if (check) checked.push(JSON.parse(user).said); else asked.push(system);
    return typeof r === "number" ? new Response("no", { status: r }) : Response.json({ choices: [{ message: { content: JSON.stringify(check ? r : { facts: [], ...(r as Said) }) } }] });
  });
  return { asked, checked };
}
const at = (place: string, language: Language, text: string) => judge({ place: findPlace(place)!, language, stage: "after", text });

test("a right answer is kept in the guide's own words, signed, with its source", async () => {
  const s = sarvam([{ say: "Yes, it hits the roof and stays!", understood: "yes", reason: true, facts: ["why", "made-up"] }], ["English"]);
  const r = await at("golconda", "en-IN", "it hits the roof and stays inside");
  expect(r).toMatchObject({ understood: "yes", say: "Yes, it hits the roof and stays!", mock: false, speaks: undefined, facts: ["why"], sources: [{ source: expect.stringMatching(/^https/) }] });
  expect(signed(r.line.text, r.line.language, r.line.speaker, r.line.mark)).toBe(true);
  expect([s.asked.length, s.checked.length]).toEqual([1, 1]);
});
test("half an answer gets the written line that asks for the other half", async () => {
  sarvam([{ say: "Nice breeze!", understood: "yes", asks: false, ideas: [true, false] }], ["English"]);
  const r = await at("hawa-mahal", "en-IN", "so that the breeze can come");
  expect(r).toMatchObject({ understood: "partly", say: CONTENT["en-IN"]!["hawa-mahal"].lines.air }); expect(r.line).toEqual(kitFor("en-IN").lines["hawa-mahal-air"]);
  sarvam([{ say: "Yes, the dome!", understood: "yes", reason: false }], ["English"]);
  expect(await at("golconda", "en-IN", "it was that dome")).toMatchObject({ understood: "partly", say: CONTENT["en-IN"]!.golconda.lines.close });
});
test("a right answer that sends the visitor on gets the written line", async () => {
  sarvam([{ say: "Now look at the hill.", understood: "yes", reason: true }], ["English"]);
  expect(await at("golconda", "en-IN", "it hits the roof and stays inside")).toMatchObject({ understood: "yes", say: CONTENT["en-IN"]!.golconda.lines.yes });
});
test("a reply in the wrong language is asked for again, and then replaced by a written line", async () => {
  const wrong = { say: "Yes, it stays inside!", understood: "yes", reason: true }, right = { say: "हाँ, आवाज़ अंदर रहती है!", understood: "yes", reason: true };
  let s = sarvam([wrong, right], ["Hindi"]);
  expect(await at("golconda", "hi-IN", "आवाज़ अंदर ही रह जाती है")).toMatchObject({ understood: "yes", say: right.say }); expect(s.asked.length).toBe(2);
  s = sarvam([wrong, wrong], ["Hindi"]);
  expect(await at("golconda", "hi-IN", "आवाज़ अंदर ही रह जाती है")).toMatchObject({ understood: "yes", say: CONTENT["hi-IN"]!.golconda.lines.yes }); expect(s.asked.length).toBe(2);
  sarvam([wrong, wrong], ["Hindi"]);
  await expect(judge({ place: findPlace("golconda")!, language: "hi-IN", stage: "before", text: "आवाज़ अंदर ही रह जाती है" })).rejects.toThrow("wrong language");
});
test("when the visitor changes language, the guide is told, and their reply is checked too", async () => {
  const s = sarvam([{ say: "Yes, it stays inside!", understood: "yes", reason: true }], ["Hindi", "English"]);
  expect(await at("golconda", "en-IN", "awaaz andar hi rehti hai")).toMatchObject({ understood: "yes", speaks: "hi-IN" });
  expect(s.asked).toHaveLength(2); expect(s.asked[0]).not.toContain("cannot speak it"); expect(s.asked[1]).toContain("cannot speak it");
  expect(s.checked).toEqual(["awaaz andar hi rehti hai", "Yes, it stays inside!"]);
});
test("at a dance or an instrument nothing is judged, and the guide's own words are kept", async () => {
  for (const place of ["garba", "tabla"]) for (const understood of ["yes", "partly", "no"]) {
    const s = sarvam([{ say: "It is danced in a circle. Do you like it?", understood }], ["English"]);
    expect(await at(place, "en-IN", "it gets faster")).toMatchObject({ understood: "not_an_answer", say: "It is danced in a circle. Do you like it?" });
    expect(s.asked[0]).toContain("Never quiz them");
  }
});
test("a failed call is an error, never a verdict", async () => {
  sarvam([500], ["English"]);
  await expect(at("golconda", "en-IN", "it hits the roof and stays inside")).rejects.toMatchObject({ status: 500 });
});
