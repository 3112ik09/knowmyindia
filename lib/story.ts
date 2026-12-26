// The types shared by the server, the voice code and the scenes.
import type { Language } from "./languages";

/** A line the browser may ask us to speak. `mark` is our signature over the speaker, the language and the text. */
export type SignedLine = { who: string; text: string; language: Language; speaker: string; mark: string; /** Set on lines that are always the same: their saved audio. These need no signature. */ file?: string };

/** Longest line, in characters. At a slow 14 characters a second this stays under 10 seconds. */
export const MAX_LINE = 135;
