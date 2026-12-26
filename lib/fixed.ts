// The lines that are always the same. Their audio is made once by scripts/voices.mjs and kept in public/audio.
import { createHash } from "node:crypto";
import type { Guide } from "./guides";

type Spoken = { lines: Record<string, string> };
/** The lines that somebody other than the guide says. */
const SECOND = ["golconda-messenger", "gol-gumbaz-heard"];
export type Fixed = { id: string; who: "guide" | "second"; text: string; speaker: string; file: string };

/** The name changes with the words and the voice, so an old recording can never be played for a new line. */
const fileOf = (g: Guide, id: string, text: string, speaker: string) =>
  `/audio/${g.tag}/${id}.${createHash("sha256").update(JSON.stringify([text, speaker])).digest("hex").slice(0, 10)}.mp3`;

export function fixedLines(g: Guide, words: Spoken, hello: string): Fixed[] {
  const line = (id: string, text: string) => {
    const who = SECOND.includes(id) ? "second" as const : "guide" as const, speaker = who === "guide" ? g.speaker : g.second;
    return { id, who, text, speaker, file: fileOf(g, id, text, speaker) };
  };
  return [
    line("hello", hello),
    ...Object.entries(words.lines).map(([id, text]) => line(id, text)),
    // every place that has its own lines
    ...Object.entries(words).flatMap(([place, w]) => Object.entries((w as Partial<Spoken>)?.lines ?? {}).map(([id, text]) => line(`${place}-${id}`, text))),
  ];
}
