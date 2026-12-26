// Signs a place's written lines on the server, so the browser may ask for them to be spoken.
import { signLine } from "./guide";
import type { Language } from "./languages";
import type { SignedLine } from "./story";

/** `voice` gives the person and their speaker for each line. */
export function signLines<L extends Language, Id extends string>(
  languages: L[], lines: Record<Id, Record<L, string>>, voice: (id: Id, l: L) => { who: string; speaker: string },
) {
  const all = {} as Record<L, Record<Id, SignedLine>>;
  for (const l of languages) {
    all[l] = {} as Record<Id, SignedLine>;
    for (const id of Object.keys(lines) as Id[]) { const { who, speaker } = voice(id, l); all[l][id] = signLine(who, lines[id][l], l, speaker); }
  }
  return all;
}
