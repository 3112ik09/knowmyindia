// The steps behind one reply, for app/place/visit/How.tsx. A step that did not run is not listed.
type Words = "heard" | "wrote" | "answer" | "yes" | "partly" | "no" | "other" | "reply" | "now" | "before" | "voice" | "spoken";
export type Step = { label: Words; quote?: string; value?: Words; /** The Sarvam product that did it. */ by?: string; /** Our own check of the words changed the verdict. */ checked?: boolean };
type Behind = { words: string; by: "voice" | "typing"; judged: boolean; understood: "yes" | "partly" | "no" | "not_an_answer"; judge?: "prism" | "105b"; checked: boolean; line: { text: string; file?: string }; voiced: boolean; mock: boolean };

export function stepsOf(k: Behind): Step[] {
  const sarvam = (name: string) => (k.mock ? undefined : name), ready = !!k.line.file;
  return [
    { label: k.by === "voice" ? "heard" : "wrote", quote: k.words, by: k.by === "voice" ? sarvam("Saaras v4") : undefined },
    ...(k.judged ? [{ label: "answer" as const, value: k.understood === "not_an_answer" ? "other" as const : k.understood, by: sarvam(k.judge === "prism" ? "Sarvam Prism" : "Sarvam 105B"), checked: k.checked }] : []),
    // A line from content/ was written and recorded long before. Anything else, 105B wrote for this visitor.
    // In practice mode the panel says so itself.
    ...(k.mock ? [] : [{ label: "reply" as const, quote: k.line.text, value: ready ? "before" as const : "now" as const, by: ready ? undefined : "Sarvam 105B" }]),
    ...(!ready && !k.mock && k.voiced ? [{ label: "voice" as const, value: "spoken" as const, by: "Bulbul v4 Flash" }] : []),
  ];
}
