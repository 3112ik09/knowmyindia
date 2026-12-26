export const LANGUAGES = {
  "en-IN": "simple Indian English", "hi-IN": "simple, everyday Hindi in Devanagari", "te-IN": "simple Telugu in Telugu script", "ta-IN": "simple, everyday Tamil in Tamil script",
  "kn-IN": "simple, everyday Kannada in Kannada script", "od-IN": "simple Odia in Odia script", "mr-IN": "simple Marathi in Devanagari",
} as const;
export type Language = keyof typeof LANGUAGES;
export const isLanguage = (x: unknown): x is Language => typeof x === "string" && Object.hasOwn(LANGUAGES, x);

/** The language tag for HTML. Sarvam says "od" for Odia, but browsers and screen readers know it as "or". */
export const tagOf = (l: Language) => (l === "od-IN" ? "or" : l.slice(0, 2));
