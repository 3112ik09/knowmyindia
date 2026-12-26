import { z } from "zod";
import { isLanguage, type Language } from "./languages";

/** One bulbul:v4-flash speaker for each language, from Sarvam's speaker list. A wrong name makes the voice fail. */
const Voices = z.partialRecord(z.custom<Language>(isLanguage), z.string().regex(/^[a-z]+_(te|kn|or|hi|en)_[a-z_]+$/));
const Fact = z.object({ id: z.string(), text: z.string().min(10), source: z.url(), /** Happened after the guide's time, so only the last screen shows it. */ later: z.literal(true).optional() });
export const Place = z.object({
  id: z.string().regex(/^[a-z-]+$/),
  name: z.string(),
  city: z.string(),
  doThis: z.string(),
  ready: z.boolean(),
  /** The guide's own language comes first. */
  languages: z.array(z.custom<Language>(isLanguage)).length(3),
  guide: z.object({ name: z.string(), role: z.string(), invented: z.literal(true), voices: Voices }),
  question: z.string(),
  /** What a correct explanation must contain, in plain words. */
  answer: z.string(),
  facts: z.array(Fact).min(3),
});
export type Place = z.infer<typeof Place>;

const hyderabad = "https://hyderabad.telangana.gov.in/tourist-place/golconda-fort/";
const acoustics = "https://www.sonicwonders.org/golkonda-india/";
const gumbaz = "https://incredibleindia.gov.in/en/karnataka/vijayapura/gol-gumbaz";
const konark = "https://www.incredibleindia.gov.in/en/odisha/puri/konark-temple";
const arts = "https://artsandculture.google.com/story/QQWBA0GilmjVKA";

export const PLACES: Place[] = z.array(Place).parse([
  {
    id: "golconda", name: "Golconda Fort", city: "Hyderabad, Telangana", doThis: "Clap at the gate", ready: true,
    languages: ["te-IN", "hi-IN", "en-IN"],
    guide: {
      name: "Bashir", role: "a guard at the outer gate, around 1590", invented: true,
      voices: { "te-IN": "chiranjeevi_te_stories", "hi-IN": "ashok_hi_character", "en-IN": "girish_en_documentary" },
    },
    question: "Why did the clap carry from under the dome, but not from the open road?",
    answer: "The stone building around them reflects (bounces) the sound, so it can be heard far away. On the open road it only spreads out and fades. Saying that the sound bounces, echoes, or is kept in by the stone, the dome, the walls or the roof is right. Naming the dome or the stone without saying what it does to the sound is only partly right.",
    facts: [
      { id: "clap", text: "A clap near the dome at the outer gate can be heard at the hilltop pavilion, almost a kilometre away.", source: hyderabad },
      { id: "warning", text: "The clap is said to have warned people in the fort of danger.", source: hyderabad },
      { id: "why", text: "The sound is reflected by a nearby building, so it can be heard far away.", source: acoustics },
      { id: "kings", text: "Golconda was the main capital of the Qutb Shahi kings.", source: hyderabad },
      { id: "fall", text: "The Mughal emperor Aurangzeb took the fort in 1687.", source: hyderabad, later: true },
    ],
  },
  {
    id: "gol-gumbaz", name: "Gol Gumbaz", city: "Vijayapura, Karnataka", doThis: "Whisper to the wall", ready: false,
    languages: ["kn-IN", "hi-IN", "en-IN"],
    guide: {
      name: "Fatima", role: "a caretaker in the whispering gallery", invented: true,
      voices: { "kn-IN": "hamsa_kn_narration", "hi-IN": "roopa_hi_narration", "en-IN": "chandrika_en_stories" },
    },
    question: "Why can someone far across the gallery hear your whisper?",
    answer: "The sound travels along the smooth curved wall instead of spreading out into the middle.",
    facts: [
      { id: "tomb", text: "Gol Gumbaz is a monument to Mohammed Adil Shah.", source: gumbaz },
      { id: "gallery", text: "It has a famous Whispering Gallery where sounds repeat many times.", source: gumbaz },
      { id: "dome", text: "The dome is about 44 metres across on the outside.", source: "https://en.wikipedia.org/wiki/Gol_Gumbaz" },
    ],
  },
  {
    id: "konark", name: "Konark Sun Temple", city: "Konark, Odisha", doThis: "Move the sun", ready: false,
    languages: ["od-IN", "hi-IN", "en-IN"],
    guide: {
      name: "Madhav", role: "a stone carver", invented: true,
      voices: { "od-IN": "prasanta_or_documentary", "hi-IN": "mahesh_hi_documentary", "en-IN": "sarang_en_narration" },
    },
    question: "How can a stone wheel tell you the time?",
    answer: "The sun moves across the sky, so the shadow on the wheel moves too, and its position shows the time.",
    facts: [
      { id: "built", text: "The temple was built in the 13th century by King Narasimhadeva I.", source: arts },
      { id: "wheels", text: "It has 24 carved stone wheels, 12 on each side.", source: arts },
      { id: "shadow", text: "Shadows falling across the spokes can be used to tell the time.", source: konark },
    ],
  },
]);
export const findPlace = (id: string) => PLACES.find((p) => p.id === id);
export const voiceOf = (p: Place, language: Language) => p.guide.voices[language];
