import { z } from "zod";

const Fact = z.object({ id: z.string(), text: z.string().min(10), source: z.url() });
export const Place = z.object({
  id: z.string().regex(/^[a-z-]+$/),
  name: z.string(),
  city: z.string(),
  doThis: z.string(),
  ready: z.boolean(),
  guide: z.object({ name: z.string(), role: z.string(), invented: z.literal(true) }),
  question: z.string(),
  /** What a correct explanation must contain, in plain words. */
  answer: z.string(),
  facts: z.array(Fact).min(3),
});
export type Place = z.infer<typeof Place>;

const telangana = "https://telanganatourism.gov.in/partials/destinations/heritage-spots/hyderabad/golconda-fort.html";
const gumbaz = "https://incredibleindia.gov.in/en/karnataka/vijayapura/gol-gumbaz";
const konark = "https://www.incredibleindia.gov.in/en/odisha/puri/konark-temple";
const arts = "https://artsandculture.google.com/story/QQWBA0GilmjVKA";

export const PLACES: Place[] = z.array(Place).parse([
  {
    id: "golconda", name: "Golconda Fort", city: "Hyderabad, Telangana", doThis: "Clap at the gate", ready: true,
    guide: { name: "Bashir", role: "a guard at the outer gate, around 1590", invented: true },
    question: "Why does a clap carry from under the dome, but not from the open road?",
    answer: "The curved stone of the dome reflects the sound and keeps it together, instead of letting it spread out in every direction.",
    facts: [
      { id: "clap", text: "A clap under the dome of the outer gate can be heard at the Bala Hisar pavilion at the top, about a kilometre away.", source: telangana },
      { id: "warning", text: "The sound was used to warn people in the fort of danger.", source: telangana },
      { id: "fall", text: "The Mughal emperor Aurangzeb took the fort in 1687.", source: telangana },
      { id: "kings", text: "Golconda was the main capital of the Qutb Shahi kings.", source: telangana },
    ],
  },
  {
    id: "gol-gumbaz", name: "Gol Gumbaz", city: "Vijayapura, Karnataka", doThis: "Whisper to the wall", ready: false,
    guide: { name: "Fatima", role: "a caretaker in the whispering gallery", invented: true },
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
    guide: { name: "Madhav", role: "a stone carver", invented: true },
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
