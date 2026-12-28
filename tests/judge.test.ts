import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { CONTENT, kitFor } from "@/lib/content";
import { signed } from "@/lib/guide";
import { judge } from "@/lib/judge";
import type { Language } from "@/lib/languages";
import { findPlace } from "@/lib/places";

beforeEach(() => { vi.stubEnv("SARVAM_MOCK", "0"); vi.stubEnv("SARVAM_API_KEY", "test-key"); vi.spyOn(console, "error").mockImplementation(() => {}); });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

type Said = { say: string; understood: string; reason?: boolean; ideas?: boolean[]; asks?: boolean; facts?: string[] };
type Odds = Record<string, number>;
/** A pretend Sarvam: `replies` are the guide's, in order, and `languages` what each language check finds. A number is an error.
 *  `prism` is what Prism answers. Without it Prism fails, so every test that gives none also shows the way back. */
function sarvam(replies: (Said | number)[], languages: string[] = [], prism?: Odds) {
  const ruled: { state: { said: string; said_earlier: string[] } }[] = [];
  const asked: string[] = [], checked: string[] = [], turn = <T,>(all: T[], n: number) => all[Math.min(n, all.length - 1)];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    if (url.endsWith("/v2/systemone")) {
      ruled.push(JSON.parse(init.body as string));
      if (!prism) return new Response("no", { status: 503 });
      const { gave, ...p } = prism;
      return Response.json({ answers: "one" in p ? Object.fromEntries(Object.entries(p).map(([k, noul]) => [k, { type: "noul", noul }]))
        : { gave: { type: "noul", noul: gave }, verdict: { type: "choice", choice: Object.entries(p).sort((a, b) => b[1] - a[1])[0][0], probabilities: p } } });
    }
    const [system, user] = JSON.parse(init.body as string).messages.map((m: { content: string }) => m.content);
    const check = system.startsWith("Which language");
    const r = check ? { language: turn(languages, checked.length) ?? "Unclear" } : turn(replies, asked.length);
    if (check) checked.push(JSON.parse(user).said); else asked.push(system);
    return typeof r === "number" ? new Response("no", { status: r }) : Response.json({ choices: [{ message: { content: JSON.stringify(check ? r : { facts: [], ...(r as Said) }) } }] });
  });
  return { asked, checked, ruled };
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

const odds = (o: Odds): Odds => ({ gave: 0.03, yes: 0.02, partly: 0.02, no: 0.02, not_an_answer: 0.02, ...o });
test("when Prism is sure, its verdict wins and 105B is only told to write the reply", async () => {
  const s = sarvam([{ say: "Good thought! What was above us?", understood: "no", reason: false }], ["English"], odds({ gave: 0.96, yes: 0.9 }));
  expect(await at("golconda", "en-IN", "the arch throws the noise back")).toMatchObject({ understood: "yes", judge: "prism", sure: 0.96 });
  expect([s.ruled.length, s.asked.length]).toEqual([1, 1]); expect(s.asked[0]).toContain('"understood" is "yes"'); expect(s.ruled[0].state.said).toBe("the arch throws the noise back");
  sarvam([{ say: "Yes, exactly!", understood: "yes", reason: true }], ["English"], odds({ no: 0.94 }));
  expect(await at("golconda", "en-IN", "they had loudspeakers")).toMatchObject({ understood: "no", judge: "prism", say: CONTENT["en-IN"]!.golconda.lines.hint });
});
test("when Prism is unsure, slow, broken or answers nonsense, it is today's way", async () => {
  const right = { say: "Yes, it hits the roof and stays!", understood: "yes", reason: true };
  for (const p of [odds({ gave: 0.6, yes: 0.6 }), odds({ gave: 0.96, no: 0.9 }), odds({ partly: 0.5, no: 0.4 }), odds({ gave: 7 }), undefined]) {
    const s = sarvam([right], ["English"], p);
    expect(await at("golconda", "en-IN", "it hits the roof and stays inside")).toMatchObject({ understood: "yes", say: right.say, judge: "105b" });
    expect(s.asked[0]).not.toContain("already been judged");
  }
});
test("Prism judges each half of a two-part answer, also from earlier words", async () => {
  const say = { say: "A nice breeze!", understood: "no", asks: false, ideas: [false, false] };
  const go = async (one: number, two: number, asks: number) => { sarvam([say], ["English"], { one, two, asks }); return at("hawa-mahal", "en-IN", "so that the breeze can come"); };
  expect(await go(0.97, 0.02, 0.1)).toMatchObject({ understood: "partly", judge: "prism", say: CONTENT["en-IN"]!["hawa-mahal"].lines.air });
  expect(await go(0.97, 0.95, 0.6)).toMatchObject({ understood: "yes", judge: "prism" });
  expect(await go(0.02, 0.03, 0.9)).toMatchObject({ understood: "not_an_answer", judge: "prism" });
  expect(await go(0.02, 0.03, 0.1)).toMatchObject({ understood: "no", judge: "prism" });
  const s = sarvam([say], ["English"], { one: 0.97, two: 0.95, asks: 0.1 });
  await judge({ place: findPlace("hawa-mahal")!, language: "en-IN", stage: "after", text: "and nobody sees them", earlier: ["for the air"] });
  expect(s.ruled[0].state.said_earlier).toEqual(["for the air"]);
});
test("Prism is asked only about an explanation", async () => {
  const s = sarvam([{ say: "Clap and see!", understood: "not_an_answer" }], ["English"], odds({ gave: 0.96, yes: 0.9 }));
  await judge({ place: findPlace("golconda")!, language: "en-IN", stage: "before", text: "what do I do here" }); await at("garba", "en-IN", "it gets faster and faster");
  expect(s.ruled).toHaveLength(0);
});
test("it says when our own check of the words changed the verdict", async () => {
  sarvam([{ say: "Yes, the dome!", understood: "yes", reason: false }], ["English"]);
  expect(await at("golconda", "en-IN", "that big round thing overhead")).toMatchObject({ understood: "partly", judge: "105b", checked: true });
  sarvam([{ say: "Yes, it hits the roof and stays!", understood: "yes", reason: true }], ["English"]);
  expect(await at("golconda", "en-IN", "it hits the roof and stays inside")).toMatchObject({ understood: "yes", checked: false });
});
