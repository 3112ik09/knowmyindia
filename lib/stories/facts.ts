// Each place's facts in the guide's own languages, so that names are said and written the right way.
import { CONTENT, type StoryId } from "../content";
import type { Language } from "../languages";
import { FACTS as daulatabad } from "./daulatabad";
import { FACTS as hampi } from "./hampi";
import { FACTS as hawa } from "./hawa-mahal";

const ALL: Record<string, Record<string, Partial<Record<Language, string>>>> = { daulatabad, "hawa-mahal": hawa, hampi };
/** Undefined when there is only the English text, which is in lib/places.ts. */
export const localFact = (place: string, fact: string, language: Language): string | undefined =>
  (CONTENT[language]?.[place as StoryId]?.facts as Record<string, string> | undefined)?.[fact] ?? ALL[place]?.[fact]?.[language];
