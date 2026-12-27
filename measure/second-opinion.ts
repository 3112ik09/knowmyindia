// Gemini labels the 60 explanations without seeing our labels, and we print where it disagrees. It changes nothing: Ishan decides. No Sarvam calls.
// Real, 6 Gemini calls:  node measure/second-opinion.ts --yes-spend-credit
// Pretend:               node measure/second-opinion.ts --dry    (add --fake=429, 500, bad-key, not-valid or crash)
import { createHash } from "node:crypto";
import "./load.mjs";
import type { Verdict } from "./measure";

const { begin, items } = await import("./begin");
const { fakeGemini, GeminiError } = await import("./gemini");
const { VERDICTS } = await import("./measure");
const { findPlace } = await import("@/lib/places");
const { z } = await import("zod");

const MAX = 6; // one call for each place, and a repeat uses one of them
const Reply = z.object({ labels: z.array(z.object({ n: z.number().int(), label: z.enum(VERDICTS), why: z.string() })) });
const schema = { type: "object", required: ["labels"], properties: { labels: { type: "array", items: { type: "object", required: ["n", "label", "why"], properties: { n: { type: "integer" }, label: { type: "string", enum: [...VERDICTS] }, why: { type: "string" } } } } } };
const SYSTEM = `You mark spoken answers from visitors at a monument. Judge the idea, not the words: Hindi, English, a mix and misheard words are fine.
yes: the main idea of a right answer. partly: on the right track, but the reason is missing. no: a wrong or vague cause, even with the right keywords. not_an_answer: a question or off topic.
Label every numbered answer. "why" is at most 8 English words.`;
const { dry, ai, save } = await begin("second opinion", MAX, false, (trouble) => fakeGemini((input) => ({ labels: [...input.matchAll(/^(\d+)\. /gm)].map((m) => ({ n: Number(m[1]), label: VERDICTS[Number(m[1]) % 4], why: "pretend" })) }), trouble));

const found: { id: string; ours: Verdict; gemini: Verdict; why: string }[] = [], problems: string[] = [];
for (const id of new Set(items.map((i) => i.place))) {
  const p = findPlace(id)!;
  // Our file goes from right to wrong, so the order is mixed before Gemini sees it.
  const mixed = items.filter((i) => i.place === id).sort((a, b) => (createHash("sha256").update(a.text).digest("hex") < createHash("sha256").update(b.text).digest("hex") ? -1 : 1));
  const rules = `Question: ${p.question}\nA right answer: ${p.answer}${p.both ? `\nIt needs both ideas: (1) ${p.both[0]}, (2) ${p.both[1]}. Only one is "partly". None is "no".` : ""}${p.reason ? `\n"yes" needs: ${p.reason}` : ""}`;
  try {
    const { labels } = Reply.parse(await ai.ask(SYSTEM, `${rules}\n\nAnswers:\n${mixed.map((i, n) => `${n + 1}. ${i.text}`).join("\n")}`, schema, 900));
    mixed.forEach((i, n) => { const l = labels.find((x) => x.n === n + 1); if (l) found.push({ id: i.id, ours: i.label, gemini: l.label, why: l.why }); else problems.push(`${i.id}: Gemini gave no label`); });
  } catch (e) {
    problems.push(`${id}: ${e instanceof GeminiError ? e.message : "Gemini's reply was not valid"}`);
    if (e instanceof GeminiError && e.stop) { save({ found, problems, calls: ai.count }); break; }
  }
  save({ found, problems, calls: ai.count });
}
const of = (id: string) => items.find((i) => i.id === id)!, differs = found.filter((f) => f.ours !== f.gemini).sort((a, b) => Number(of(b.id).unsure) - Number(of(a.id).unsure));
console.log(`Gemini labelled ${found.length} of ${items.length}, and disagrees with us on ${differs.length}. It is only an opinion.`);
for (const f of differs) console.log(`${of(f.id).unsure ? "UNSURE " : "       "}${f.id}: we say ${f.ours}, Gemini says ${f.gemini} (${f.why})\n         ${of(f.id).meaning ?? of(f.id).text}`);
const agreed = found.filter((f) => f.ours === f.gemini && of(f.id).unsure).map((f) => f.id);
if (agreed.length) console.log(`We were unsure, and Gemini agrees with us: ${agreed.join(", ")}`);
for (const p of problems) console.log(`NOT DONE ${p}`);
console.log(ai.tokens() + (dry ? "\n*** FAKE ***" : ""));
if (problems.length) process.exitCode = 1;
