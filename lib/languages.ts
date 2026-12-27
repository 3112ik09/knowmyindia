export const LANGUAGES = {
  "en-IN": "simple Indian English", "hi-IN": "simple, everyday Hindi in Devanagari", "te-IN": "simple Telugu in Telugu script", "ta-IN": "simple, everyday Tamil in Tamil script",
  "kn-IN": "simple, everyday Kannada in Kannada script", "od-IN": "simple, everyday Odia in Odia script", "mr-IN": "simple, everyday Marathi in Devanagari",
  "bn-IN": "simple, everyday Bengali in Bengali script", "gu-IN": "simple, everyday Gujarati in Gujarati script", "ml-IN": "simple, everyday Malayalam in Malayalam script", "pa-IN": "simple, everyday Punjabi in Gurmukhi script",
} as const;
export type Language = keyof typeof LANGUAGES;
export const isLanguage = (x: unknown): x is Language => typeof x === "string" && Object.hasOwn(LANGUAGES, x);

/** The language tag for HTML. Sarvam says "od" for Odia, but browsers and screen readers know it as "or". */
export const tagOf = (l: Language) => (l === "od-IN" ? "or" : l.slice(0, 2));
