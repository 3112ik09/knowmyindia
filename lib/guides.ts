// One guide for each language. They are invented, and the app says so. A new language is new data here and a file in content/.
import type { Language } from "./languages";

export type Guide = {
  /** Used in the address (?lang=hi), in HTML and for the audio folder. */
  tag: string;
  /** The language's own name, in its own script. */
  own: string;
  /** The guide's name in that script, and in English for the model. */
  name: string; latin: string;
  /** So that they speak of themselves the right way in Hindi and other languages. */
  is: "man" | "woman";
  /** bulbul:v4-flash speakers made for this language, from Sarvam's list. `second` is for another person in a story. */
  speaker: string; second: string;
  theme: string;
  /** How to speak to the visitor, for the model. The written lines do the same. */
  manner?: string;
};

export const GUIDES: Partial<Record<Language, Guide>> = {
  "hi-IN": { tag: "hi", own: "हिन्दी", name: "मीरा", latin: "Meera", is: "woman", speaker: "aarti_hi_customer", second: "kabir_hi_conversational", theme: "meera", manner: "Always say तुम to the visitor, never आप, so करो and देखो, not कीजिए or देखिए." },
  "en-IN": { tag: "en", own: "English", name: "Asha", latin: "Asha", is: "woman", speaker: "aparna_en_edtech", second: "sunny_en_social", theme: "asha" },
};
