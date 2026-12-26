export const LANGUAGES = {
  "en-IN": "simple English", "hi-IN": "simple, everyday Hindi in Devanagari", "te-IN": "simple Telugu in Telugu script",
  "kn-IN": "simple Kannada in Kannada script", "od-IN": "simple Odia in Odia script",
} as const;
export type Language = keyof typeof LANGUAGES;
export const isLanguage = (x: unknown): x is Language => typeof x === "string" && Object.hasOwn(LANGUAGES, x);
