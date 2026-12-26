// Each place's facts in the guide's own languages, so that names are said and written the right way.
import { CONTENT } from "../content";
import type { Language } from "../languages";
import { FACTS as daulatabad } from "./daulatabad";
import { FACTS as gumbaz } from "./gol-gumbaz";
import { FACTS as hampi } from "./hampi";
import { FACTS as hawa } from "./hawa-mahal";
import { FACTS as konark } from "./konark";

const ALL: Record<string, Record<string, Partial<Record<Language, string>>>> = { "gol-gumbaz": gumbaz, konark, daulatabad, "hawa-mahal": hawa, hampi };
/** Undefined when there is only the English text, which is in lib/places.ts. */
export const localFact = (place: string, fact: string, language: Language): string | undefined =>
  place === "golconda" ? (CONTENT[language]?.golconda.facts as Record<string, string> | undefined)?.[fact] : ALL[place]?.[fact]?.[language];
