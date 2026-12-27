// Gemini, only for testing: a pretend visitor and a second opinion. The app uses only Sarvam, and a test checks that nothing in app/ or lib/ names this.
// Docs: https://aistudio.google.com/docs/structured-output  https://aistudio.google.com/api-reference/interactions-api  https://aistudio.google.com/docs/api-errors
/** The cheapest stable model open to everyone on 2026-12-27: https://aistudio.google.com/docs/pricing */
export const MODEL = "gemini-3.1-flash-lite";
const URL_ = "https://generativelanguage.googleapis.com/v1beta/interactions";
export type Send = (url: string, init: RequestInit) => Promise<Response>;

/** `stop`: nothing more can work, such as a bad key or the limit, so the whole command ends. */
export class GeminiError extends Error { stop: boolean; constructor(message: string, stop = false) { super(message); this.stop = stop; } }

export function gemini({ key, max, send, waitMs = 20_000, tries = 2 }: { key: string; max: number; send: Send; waitMs?: number; tries?: number }) {
  const count = { used: 0, tokensIn: 0, tokensOut: 0, tokensThinking: 0 };
  async function ask(system: string, input: string, schema: object, maxTokens: number): Promise<unknown> {
    for (let again = 0; ; again++) {
      if (count.used >= max) throw new GeminiError(`the limit of ${max} Gemini calls was reached`, true);
      count.used++;
      let status = 0, body;
      try {
        const res = await send(URL_, {
          method: "POST", signal: AbortSignal.timeout(30_000), headers: { "x-goog-api-key": key, "Content-Type": "application/json", "Api-Revision": "2026-05-20" },
          // "minimal" is the least thinking there is for this model.
          body: JSON.stringify({ model: MODEL, system_instruction: system, input, store: false, generation_config: { thinking_level: "minimal", max_output_tokens: maxTokens }, response_format: { type: "text", mime_type: "application/json", schema } }),
        });
        status = res.status; body = await res.json();
      } catch { /* no answer in time, or not JSON */ }
      count.tokensIn += body?.usage?.total_input_tokens ?? 0; count.tokensOut += body?.usage?.total_output_tokens ?? 0; count.tokensThinking += body?.usage?.total_thought_tokens ?? 0;
      if (status === 200) {
        const steps: { type: string; content?: { text?: string }[] }[] = body?.steps ?? [];
        try { return JSON.parse(steps.filter((s) => s.type === "model_output").flatMap((s) => s.content ?? []).map((c) => c.text ?? "").join("")); } catch { throw new GeminiError("Gemini's reply was not valid"); }
      }
      // Only Google's short name for the error is shown, never its message or our request.
      const code = String(body?.error?.code ?? "no answer"), why = `Gemini failed (${status || "no answer"}, ${code})`;
      if ((status >= 400 && status < 500 && status !== 429 && status !== 408) || code === "quota_exceeded") throw new GeminiError(why, true);
      if (again >= tries) throw new GeminiError(why, status === 429);
      await new Promise((r) => setTimeout(r, waitMs * 2 ** again));
    }
  }
  return { ask, count, tokens: () => `Gemini: ${count.used} calls (limit ${max}), ${count.tokensIn} tokens in, ${count.tokensOut} out, ${count.tokensThinking} for thinking` };
}

export const TROUBLES = ["none", "429", "500", "bad-key", "not-valid", "limit", "crash"] as const;
/** A pretend Gemini. `answer` makes the reply from what was asked. */
export function fakeGemini(answer: (input: string) => object, trouble: string = "none"): Send {
  let calls = 0;
  return async (_url, init) => {
    const n = ++calls, fail = (status: number, code: string) => Response.json({ error: { code, message: "pretend" } }, { status });
    if (trouble === "429" && n % 4 === 2) return fail(429, "rate_limit_exceeded");
    if (trouble === "500" && n % 4 === 2) return fail(500, "api_error");
    if (trouble === "bad-key") return fail(401, "authentication");
    if (trouble === "crash" && n === 4) process.kill(process.pid, "SIGKILL");
    const text = trouble === "not-valid" && n === 2 ? "{\"say\": " : JSON.stringify(answer(JSON.parse(String(init.body)).input));
    return Response.json({ status: "completed", steps: [{ type: "model_output", content: [{ type: "text", text }] }], usage: { total_input_tokens: 0, total_output_tokens: 0, total_thought_tokens: 0 } });
  };
}
