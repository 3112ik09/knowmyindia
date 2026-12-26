import { z } from "zod";
import { openLanguages } from "./content";
import { GUIDES } from "./guides";
import { isLanguage, type Language } from "./languages";

/** One bulbul:v4-flash speaker for each language, from Sarvam's speaker list. A wrong name makes the voice fail. */
const Voices = z.partialRecord(z.custom<Language>(isLanguage), z.string().regex(/^[a-z]+_(te|kn|or|mr|hi|en)_[a-z_]+$/));
const Fact = z.object({ id: z.string(), text: z.string().min(10), source: z.url(), /** Happened after the guide's time, so only the last screen shows it. */ later: z.literal(true).optional(), /** Gives away the answer, so the guide learns it only when the visitor is explaining. */ spoils: z.literal(true).optional() });
export const Place = z.object({
  id: z.string().regex(/^[a-z-]+$/),
  name: z.string(),
  city: z.string(),
  doThis: z.string(),
  /** What to look for on Google Maps. Open the link and check it before changing this. */
  mapsQuery: z.string(),
  ready: z.boolean(),
  /** `languages` and `guide` are only on places that still have their old guide. In the new flow (docs/NEW-FLOW.md) the visitor's own guide comes along. */
  languages: z.array(z.custom<Language>(isLanguage)).min(2).max(3).optional(),
  guide: z.object({ name: z.string(), role: z.string(), /** So that they speak of themselves the right way in Hindi and the other languages. */ is: z.enum(["man", "woman"]), invented: z.literal(true), voices: Voices }).optional(),
  /** The pretend story the visitor and the guide are in, so the guide can talk about it. */
  story: z.string().optional(),
  question: z.string(),
  /** For places with a "read" stage: what the visitor is doing then, and how the guide should reply. */
  reading: z.string().optional(),
  /** What a correct explanation must contain, in plain words. */
  answer: z.string(),
  /** Set when a right answer needs two ideas. One alone is only partly right. */
  both: z.tuple([z.string(), z.string()]).optional(),
  /** Set when naming a thing is not enough: what the visitor must have said about it. The server then checks the model's verdict. */
  reason: z.string().optional(),
  /** What this guide must never get wrong, told to the guide at every stage. */
  careful: z.string().optional(),
  facts: z.array(Fact).min(3),
});
export type Place = z.infer<typeof Place>;

const hyderabad = "https://hyderabad.telangana.gov.in/tourist-place/golconda-fort/";
const acoustics = "https://www.sonicwonders.org/golkonda-india/";
const gumbaz = "https://incredibleindia.gov.in/en/karnataka/vijayapura/gol-gumbaz";
const gumbazAsi = "https://www.asidharwadcircle.in/monument/the-gol-gumbaz/";
const gumbazSound = "https://www.sonicwonders.org/gol-gumbaz-mausoleum-bijapur-india/";
const konark = "https://www.incredibleindia.gov.in/en/odisha/puri/konark-temple";
const daulatabad = "https://maharashtratourism.gov.in/?p=8191";
const hawa = "https://www.incredibleindia.gov.in/en/rajasthan/jaipur/hawa-mahal";
const pillars = "https://physicstoday.aip.org/news/musical-pillars-made-of-solid-granite";
const arts = "https://artsandculture.google.com/story/QQWBA0GilmjVKA";

export const PLACES: Place[] = z.array(Place).parse([
  {
    id: "golconda", name: "Golconda Fort", city: "Hyderabad, Telangana", doThis: "Clap at the gate", ready: true, mapsQuery: "Golconda Fort, Hyderabad, Telangana",
    story: "You are a guide of today. For fun, you and the visitor are playing a game: you both pretend to be guards at the outer gate long ago, a messenger says that riders are coming, and you must warn the men at the top of the hill. If they ask who you are, you are their guide. The messenger, the riders and the lamp are only made up for the game. If they ask about any of them, say that it is only our game.",
    question: "Why did the clap carry from under the dome, but not from the open road?",
    answer: "The stone building around them reflects (bounces) the sound, so it can be heard far away. On the open road it only spreads out and fades. Saying that the sound bounces, echoes, or is kept in by the stone, the dome, the walls or the roof is right. Naming the dome or the stone without saying what it does to the sound is only partly right.",
    reason: "what the dome, the stone or the walls DO to the sound, for example that it bounces, hits them and returns, echoes, or is kept in",
    facts: [
      { id: "clap", text: "A clap near the dome at the outer gate can be heard at the hilltop pavilion, almost a kilometre away.", source: hyderabad },
      { id: "warning", text: "The clap is said to have warned people in the fort of danger.", source: hyderabad },
      { id: "why", text: "A building close to the gate bounces the sound back, which helps it carry far.", source: acoustics, spoils: true },
      { id: "kings", text: "Golconda was the main capital of the Qutb Shahi kings.", source: hyderabad },
      { id: "fall", text: "The Mughal emperor Aurangzeb took the fort in 1687.", source: hyderabad },
    ],
  },
  {
    id: "gol-gumbaz", name: "Gol Gumbaz", city: "Vijayapura, Karnataka", doThis: "Whisper to the wall", ready: true, mapsQuery: "Gol Gumbaz, Vijayapura, Karnataka",
    story: "You are a guide of today. For fun, you both imagine that a friend of yours stands on the far side of the round gallery, and the visitor whispers to him. The friend is only made up for this game. If they ask about him, say so.",
    question: "How did a whisper reach someone so far across the gallery?",
    answer: "The sound travels along the smooth round wall instead of spreading out into the middle. Saying that it runs, slides or bounces along the curved wall, or that the round wall guides or carries it, is right. Only saying that the dome is big, or that it echoes, is only partly right.",
    reason: "that the sound follows the wall, for example runs, slides or bounces along it, or that it works because the wall, the gallery or the dome is round or curved. \"Because it is round\" is enough",
    facts: [
      { id: "tomb", text: "Gol Gumbaz is the tomb of Mohammed Adil Shah, who ruled Bijapur in the 1600s.", source: gumbazAsi },
      { id: "whisper", text: "A whisper on one side of the gallery can be heard on the other side, almost 40 metres away.", source: gumbazSound },
      { id: "wall", text: "The sound hugs the curved inside of the dome.", source: gumbazSound },
      { id: "gallery", text: "Sounds in the Whispering Gallery repeat many times.", source: gumbaz },
      { id: "towers", text: "An eight-sided tower, seven storeys high, stands at each corner.", source: gumbazAsi },
    ],
  },
  {
    id: "konark", name: "Konark Sun Temple", city: "Konark, Odisha", doThis: "Move the sun", ready: true, mapsQuery: "Konark Sun Temple, Konark, Odisha",
    story: "You are a guide of today, standing with the visitor beside one of the stone wheels. In this game they can move the sun with a finger. If they ask about that, say it works only in our game.",
    reading: "The visitor has moved the sun and stopped it. You asked them what time the shadow on the wheel shows. Shadow on the left is morning, straight down is noon, and each wide spoke is three hours. You cannot see the shadow, so do not tell them the time or say if a time is right. End your reply by asking them again what time it shows.",
    question: "This wheel never turns, so how can it show the time?",
    answer: "The sun moves across the sky, so the shadow on the wheel moves too, and where the shadow falls shows the time. Saying only that there is a shadow, without saying that it moves or that the sun moves, is only partly right.",
    reason: "that the sun moves, or that the shadow or dark line moves or changes place. \"Because of the shadow\" alone is false",
    facts: [
      { id: "built", text: "The temple was built in the 13th century by King Narasimhadeva I.", source: arts },
      { id: "chariot", text: "It was made to look like the Sun God's giant chariot, pulled by seven horses.", source: "https://asi.nic.in/pages/WorldHeritageKonarak" },
      { id: "wheels", text: "It has 24 carved stone wheels, 12 on each side.", source: arts },
      { id: "shadow", text: "People use the shadow on a wheel to tell the time.", source: konark },
      { id: "spokes", text: "The wheel has eight wide spokes, and the old Indian day had eight parts of three hours each.", source: "https://www.tribuneindia.com/news/archive/travel/the-chariot-of-the-sun-216821" },
    ],
  },
  {
    id: "daulatabad", name: "Daulatabad Fort", city: "Near Chhatrapati Sambhajinagar, Maharashtra", doThis: "Find your way in the dark", ready: true, mapsQuery: "Daulatabad Fort",
    story: "You are a guide of today. For fun, you both imagine that you are walking through the dark passage of the fort long ago, with only your lamp. The lamp, the bats and the way through are only made up for this game.",
    reading: "The visitor is walking through the dark passage with you and must say left or right at each turn. You have just given them a clue. You want them to work it out from the clue, so never tell them which way to go, and never say if a way is right. If they ask what the passage is for, say you will ask them that at the other end. Do not ask them anything: you will say the clue again yourself, right after this reply.",
    question: "Why would a fort want a dark passage full of turns?",
    answer: "Enemies cannot see and do not know the turns, so they get confused, slow down and can be trapped. The guards know the way. Any ONE of these is enough for \"yes\", with nothing more needed: enemies get lost, confused, slowed down, stuck or trapped. Saying only that it is dark, or only that it protects the fort, is \"partly\". Any other purpose, such as keeping cool or being a short cut, is \"no\". Unless they are right, do not say what the dark or the turns do to anyone, and do not say that the passage confuses, traps, hides or stops. Ask them who might come in here without a guide.",
    reason: "what the passage does to enemies or strangers, for example that they get confused, lost, slowed down, stuck or trapped, or do not know the way. \"It is dark\" or \"it protects the fort\" alone is false",
    facts: [
      { id: "passage", text: "The dark passage, called Andheri, was made to confuse and trap attackers.", source: daulatabad, spoils: true },
      { id: "turns", text: "The passage is dark and full of turns.", source: daulatabad },
      { id: "names", text: "The fort was once known as Deogiri.", source: daulatabad },
    ],
  },
  {
    id: "hawa-mahal", name: "Hawa Mahal", city: "Jaipur, Rajasthan", doThis: "Open the windows", ready: true, mapsQuery: "Hawa Mahal, Jaipur, Rajasthan",
    languages: ["hi-IN", "en-IN"],
    guide: {
      name: "Gulab", role: "a helper in the palace of winds", is: "woman", invented: true,
      voices: { "hi-IN": "simran_hi_narration", "en-IN": "simran_en_narration" },
    },
    question: "Why use hundreds of small windows and not a few big ones?",
    answer: "Air can pass through all the small openings and keep the palace cool, while the stone screens still hide the people inside.",
    both: ["air, wind or coolness comes in", "people outside cannot see the people inside"],
    facts: [
      { id: "built", text: "Maharaja Sawai Pratap Singh built Hawa Mahal in 1799. Lal Chand Ustad designed it.", source: hawa },
      { id: "windows", text: "Its hundreds of windows help to keep the palace airy and cool in summer.", source: hawa, spoils: true },
      { id: "unseen", text: "Royal women could watch the market street from the windows without being seen.", source: hawa, spoils: true },
    ],
  },
  {
    id: "hampi", name: "Vitthala Temple", city: "Hampi, Karnataka", doThis: "Play the stone", ready: true, mapsQuery: "Vijaya Vittala Temple, Hampi, Karnataka",
    languages: ["kn-IN", "hi-IN", "en-IN"],
    guide: {
      name: "Channamma", role: "a musician at the temple", is: "woman", invented: true,
      voices: { "kn-IN": "suchitra_kn_narration", "hi-IN": "shilpa_hi_narration", "en-IN": "ishita_en_stories" },
    },
    question: "The columns are solid stone. How do they make different notes?",
    answer: "When a column is tapped it shakes (vibrates), and each column shakes at its own speed, so each has its own note. Saying that they shake differently, or that they differ in thickness or size, is right. They are not hollow and there is no bell inside.",
    careful: "The visitor taps columns only in this game. If they ask about touching the real ones, say: please only look, do not tap. You do not know why the pillars were made. If they ask whether they are instruments, say only that you do not know: neither yes nor no. When you ask your question, never tell the visitor to tap, knock or touch: ask them to look. Never say that the columns shake or vibrate, or that they differ in thickness, unless the visitor said it first.",
    facts: [
      { id: "notes", text: "Some of the temple's pillars have separate columns that sound musical notes when struck with a finger.", source: pillars },
      { id: "solid", text: "Scientists tested the columns and found that they are solid granite.", source: pillars, later: true },
      { id: "age", text: "The temple is about 500 years old.", source: pillars, later: true },
    ],
  },
]);
/** A plain Google Maps link. It needs no key. */
export const mapsLink = (p: Place) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.mapsQuery)}`;
export const findPlace = (id: string) => PLACES.find((p) => p.id === id);
export const languagesOf = (p: Place): Language[] => p.languages ?? openLanguages();
/** Undefined if this place's guide does not speak the language. */
export const voiceOf = (p: Place, language: Language) => guideOf(p, language)?.speaker;
/** Who talks with the visitor here, in this language. Undefined if nobody does. */
export function guideOf(p: Place, language: Language) {
  if (!languagesOf(p).includes(language)) return undefined;
  if (p.guide) return { name: p.guide.name, role: p.guide.role, is: p.guide.is, speaker: p.guide.voices[language]! };
  const g = GUIDES[language]!;
  return { name: g.latin, role: "a friendly guide of today who travels around India with the visitor", is: g.is, speaker: g.speaker };
}
