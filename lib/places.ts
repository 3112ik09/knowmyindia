import { z } from "zod";
import { CONTENT, isOpen, working } from "./content";
import { GUIDES } from "./guides";
import type { Language } from "./languages";
import { WORLDS } from "./worlds";

const Fact = z.object({ id: z.string(), text: z.string().min(10), source: z.url(), /** Gives away the answer, so the guide learns it only when the visitor is explaining. */ spoils: z.literal(true).optional() });
export const Place = z.object({
  id: z.string().regex(/^[a-z-]+$/),
  /** A dance or an instrument is made of the same parts as a monument, so all three share the visit. */
  world: z.enum(WORLDS).default("monuments"),
  name: z.string(),
  city: z.string(),
  doThis: z.string(),
  /** What to look for on Google Maps. Open the link and check it before changing this. */
  mapsQuery: z.string().optional(),
  /** Where to stand and look in Street View. Open the link and look before changing this. None was found near Daulatabad. */
  street: z.object({ lat: z.number(), lng: z.number(), heading: z.number().min(0).max(360), pitch: z.number().min(-90).max(90) }).optional(),
  ready: z.boolean(),
  /** The pretend story the visitor and the guide are in, so the guide can talk about it. */
  story: z.string().optional(),
  /** Asked at the end of a monument. A dance or an instrument has no question: there the guide only chats, and nothing is judged. */
  question: z.string().optional(),
  /** For places with a "read" stage: what the visitor is doing then, and how the guide should reply. */
  reading: z.string().optional(),
  /** What a correct explanation must contain, in plain words. */
  answer: z.string().optional(),
  /** Set when a right answer needs two ideas. One alone is only partly right. */
  both: z.tuple([z.string(), z.string()]).optional(),
  /** Set when naming a thing is not enough: what the visitor must have said about it. The server then checks the model's verdict. */
  reason: z.string().optional(),
  /** A right answer always gets the written line, because it says something every visitor must hear. */
  written: z.literal(true).optional(),
  /** What this guide must never get wrong, told to the guide at every stage. */
  careful: z.string().optional(),
  facts: z.array(Fact).min(3),
}).refine((p) => !!p.question === !!p.answer && !!p.question === (p.world === "monuments"), "Only a monument has a question, and it needs its answer");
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
const unesco = "https://whc.unesco.org/en/list/252";
const arts = "https://artsandculture.google.com/story/QQWBA0GilmjVKA";

const garba = "https://ich.unesco.org/en/RL/garba-of-gujarat-01962";
const tablaBols = "https://digitabla.com/tabla-tradition/language/";

export const PLACES: Place[] = z.array(Place).parse([
  {
    id: "golconda", name: "Golconda Fort", city: "Hyderabad, Telangana", doThis: "Clap at the gate", ready: true, mapsQuery: "Golconda Fort, Hyderabad, Telangana", street: { lat: 17.38344, lng: 78.40169, heading: 270, pitch: 5 },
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
    id: "gol-gumbaz", name: "Gol Gumbaz", city: "Vijayapura, Karnataka", doThis: "Whisper to the wall", ready: true, mapsQuery: "Gol Gumbaz, Vijayapura, Karnataka", street: { lat: 16.82877, lng: 75.73668, heading: 340, pitch: 15 },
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
    id: "konark", name: "Konark Sun Temple", city: "Konark, Odisha", doThis: "Move the sun", ready: true, mapsQuery: "Konark Sun Temple, Konark, Odisha", street: { lat: 19.8876, lng: 86.09453, heading: 278, pitch: 15 },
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
    id: "hawa-mahal", name: "Hawa Mahal", city: "Jaipur, Rajasthan", doThis: "Open the windows", ready: true, mapsQuery: "Hawa Mahal, Jaipur, Rajasthan", street: { lat: 26.92389, lng: 75.827, heading: 270, pitch: 20 },
    story: "You are a guide of today. For fun, you both imagine that you are in a hot room of the palace long ago, where a queen wants to watch the market. The queen is only made up for this game.",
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
    id: "hampi", name: "Vitthala Temple", city: "Hampi, Karnataka", doThis: "Play the stone", ready: true, mapsQuery: "Vijaya Vittala Temple, Hampi, Karnataka", street: { lat: 15.34312, lng: 76.47564, heading: 135, pitch: 0 },
    story: "You are a guide of today. In this game the visitor plays a tune of three notes on five stone columns. The tune is only made up for the game.",
    question: "The columns are solid stone. How do they make different notes?",
    answer: "When a column is tapped it shakes (vibrates), and each column shakes at its own speed, so each has its own note. Saying that they shake differently, or that they differ in thickness or size, is right. They are not hollow and there is no bell inside.",
    reason: "that the columns shake or vibrate, or that they differ in thickness or size",
    careful: "The visitor taps columns only in this game. If they ask about touching the real ones, say: please only look, do not tap. You do not know why the pillars were made. If they ask whether they are instruments, say only that you do not know: neither yes nor no. When you ask your question, never tell the visitor to tap, knock or touch: ask them to look. Never say that the columns shake or vibrate, or that they differ in thickness, unless the visitor said it first.",
    facts: [
      { id: "notes", text: "Some of the temple's pillars have separate columns that sound musical notes when struck with a finger.", source: pillars },
      { id: "solid", text: "Scientists tested the columns and found that they are solid granite.", source: pillars },
      { id: "age", text: "The temple is more than 500 years old.", source: pillars },
    ],
  },
  {
    id: "taj-mahal", name: "Taj Mahal", city: "Agra, Uttar Pradesh", doThis: "Shake the towers", ready: false, mapsQuery: "Taj Mahal, Agra, Uttar Pradesh", street: { lat: 27.1735, lng: 78.0421, heading: 0, pitch: 12 },
    story: "You are a guide of today. In this game you and the visitor test a small clay model of the Taj Mahal by shaking the table. The model and the shaking are only made up for the game. The real Taj Mahal is not damaged.",
    reading: "The visitor must choose how the four towers of the clay model should stand: lean in, straight, or lean out. Then you shake the table yourself, so never tell them to shake, push or touch anything. Never say which way is safest, and never say if a way is right. End your reply by asking them how the towers should stand.",
    question: "Why was it safer when the towers leaned outward?",
    answer: "If a tower that leans outward falls, it falls away from the tomb, so the tomb is not hit. Saying that it falls outward, away, or on the other side is right. Saying only that the tomb is safe, or that it is stronger, without saying which way the tower falls, is only partly right. Saying only that the towers leaned outward repeats your question, so it is \"partly\": they must say where the towers fell. Any other cause, such as the looks, the wind, soft clay, magic or what somebody liked, is \"no\". The four clay towers are now lying on the table, and the clay tomb is whole, so never say that towers are standing here.",
    reason: "that the tower falls away, outward or to the other side, or that the tower does not fall on the tomb. \"The tomb is safe\", \"the tomb was not hit\", \"it is safer\", \"it is stronger\" or \"because they leaned outward\" alone is false",
    written: true,
    careful: "People say that the real towers lean outward on purpose. If they ask whether the builders planned it, say that many people say so, and so does the official Taj Mahal website, but we have not found proof from that time. Do not say what the plan was. Never say it as a proven fact, and never say how much the real towers lean. Do not tell the visitor which way a leaning tower falls, or which way of standing is safest, unless they said it first. Do not tell stories about workers' hands being cut off or about a black Taj Mahal as facts: say that they are legends. Only the clay model ever breaks.",
    facts: [
      { id: "built", text: "The Mughal emperor Shah Jahan built it in memory of his wife, Mumtaz Mahal.", source: unesco },
      { id: "years", text: "Work began in 1632, and the main tomb was finished in 1648.", source: unesco },
      { id: "towers", text: "Four towers stand apart from the tomb, one at each corner of its platform.", source: unesco },
      { id: "lean", text: "In 2012 the Archaeological Survey of India said the four towers were stable, and their tilt had hardly changed.", source: "https://www.indiatvnews.com/news/india/asi-tells-sc-no-significant-tilt-in-taj-mahal-039-s-minar-13900.html" },
    ],
  },
  {
    id: "garba", world: "dances", name: "Garba", city: "Gujarat", doThis: "Clap in the circle", ready: false,
    story: "You are a guide of today, standing with the visitor beside a garba circle at night. In this game their claps bring in new dancers. The dancers and the clapping are only made up for the game.",
    careful: "Garba is also worship during the festival of Navaratri, so speak of it and of the lamp with respect. Many people dance it, so never say everyone does. The lamp stands in a clay pot; it is not a goddess.",
    facts: [
      { id: "circle", text: "People dance in a counter-clockwise circle, singing and clapping together.", source: garba },
      { id: "faster", text: "It starts slowly and builds up to a fast whirl.", source: garba },
      { id: "heritage", text: "UNESCO added Garba of Gujarat to its heritage list in 2023.", source: garba },
    ],
  },
  {
    id: "tabla", world: "music", name: "Tabla", city: "Played across India", doThis: "Say the drum sounds", ready: false,
    story: "You are a guide of today, sitting with the visitor at a pair of drums. In this game the drums play what the visitor says. The sounds are made for this app and are not recordings.",
    careful: "The tabla is a set of two drums: the big one makes the deep sounds and the small one the high sounds, so together they can do more. There are many stories about who made the first one, and nobody knows for sure: never name an inventor, a year or a city. Zakir Hussain died in 2024, so speak of him in the past, with respect. He won his awards together with other musicians.",
    facts: [
      { id: "bols", text: "People learn the tabla with sounds that they speak. These spoken sounds are called bols.", source: tablaBols },
      { id: "spot", text: "The black spot on the skin is made of paste. It helps shape the sound.", source: "https://ragajunglism.org/ragas/instruments/tabla/" },
      { id: "player", text: "Zakir Hussain was a famous tabla player. He won three Grammy awards in 2024.", source: "https://grammy.com/artists/zakir-hussain/3379" },
    ],
  },
  {
    id: "bhangra", world: "dances", name: "Bhangra", city: "Punjab", doThis: "Dance in the field", ready: false,
    story: "You are a guide of today, standing with the visitor beside a wheat field. In this game their claps bring in new dancers. The dancers and the music are only made up for the game.",
    careful: "Punjab lies in both India and Pakistan, and bhangra belongs to people on both sides. Many people dance it, so never say everyone does.",
    facts: [
      { id: "harvest", text: "Farmers in Punjab danced it to celebrate the spring harvest.", source: "https://ebsco.com/research-starters/music/bhangra" },
      { id: "dhol", text: "The dhol has two sides, and the player hits both.", source: "https://ebsco.com/research-starters/music/bhangra" },
      { id: "today", text: "Today people dance it all year, at weddings and in competitions.", source: "https://ebsco.com/research-starters/music/bhangra" },
    ],
  },
  {
    id: "bihu", world: "dances", name: "Bihu", city: "Assam", doThis: "Open the flowers", ready: false,
    story: "You are a guide of today, standing with the visitor in a green field in spring. In this game their claps open flowers and bring in dancers. The dancers and the music are only made up for the game.",
    careful: "Bihu is also the name of the festivals. Speak of it with respect: it is loved by many communities in Assam, so never say everyone dances it.",
    facts: [
      { id: "newyear", text: "Rongali Bihu, in April, begins the Assamese New Year.", source: "https://www.incredibleindia.gov.in/en/festivals-and-events/assam/bihu" },
      { id: "pepa", text: "The pepa is a horn that people blow. It is made from buffalo horn.", source: "https://assam.gov.in/node/391" },
      { id: "music", text: "People dance it to drums, the pepa and other instruments.", source: "https://www.incredibleindia.gov.in/en/festivals-and-events/assam/bihu" },
    ],
  },
  {
    id: "bharatanatyam", world: "dances", name: "Bharatanatyam", city: "Tamil Nadu", doThis: "Clap for the dancer", ready: false,
    story: "You are a guide of today, sitting with the visitor in front of a stage. In this game their claps light lamps while a dancer dances. The dancer and the music are only made up for the game.",
    careful: "Never say how old this dance is, because sources differ. If they ask about its past, say that it has a long and difficult history, and that this game only shows the dance. Say nothing about what the dancer's body looks like.",
    facts: [
      { id: "hands", text: "Dancers tell stories with hand signs called mudras.", source: "https://darbar.org/south-indian-classical-dance-styles-bharatanatyam-and-more/" },
      { id: "bells", text: "Dancers wear bells on their ankles. You can hear them when the feet move.", source: "https://en.wikipedia.org/wiki/Bharatanatyam" },
      { id: "name", text: "An older name for this dance is Sadir.", source: "https://www.dtnext.in/news/chennai/those-were-the-days-from-sathir-to-bharatanatyam" },
    ],
  },
  {
    id: "ektara", world: "music", name: "Ektara", city: "West Bengal", doThis: "Pluck the one string", ready: false,
    story: "You are a guide of today, sitting with the visitor beside an ektara. In this game the string plays what the visitor says or plucks. The sounds are made for this app and are not recordings.",
    careful: "Bauls are real people with a faith and a way of life of their own, in India and Bangladesh. Speak of them with respect, and never as a costume or a joke.",
    facts: [
      { id: "string", text: "The ektara has only one string.", source: "https://artsandculture.google.com/story/ZwUxq8vyFBEtLw" },
      { id: "bauls", text: "Singers called Bauls play it in West Bengal and in Bangladesh.", source: "https://ich.unesco.org/en/RL/baul-songs-00107" },
      { id: "squeeze", text: "Squeeze its bamboo neck, and the note goes lower.", source: "https://en.wikipedia.org/wiki/Ektara" },
    ],
  },
  {
    id: "bansuri", world: "music", name: "Bansuri", city: "Played across India", doThis: "Cover the holes", ready: false,
    story: "You are a guide of today, sitting with the visitor beside a bansuri. In this game the flute plays what the visitor says or taps. The sounds are made for this app and are not recordings.",
    careful: "Krishna is often shown with a flute. If they ask, say so with respect. Never say who made the first flute. A bansuri has six or seven holes. Hariprasad Chaurasia is a real person: say only the fact above about him.",
    facts: [
      { id: "bamboo", text: "A bansuri is made from one piece of bamboo.", source: "https://darbar.org/the-bansuri-the-humble-bamboo-reed-of-cowherds/" },
      { id: "holes", text: "Cover all the holes, and you get its lowest note.", source: "https://notesandsargam.com/frequently-asked-questions-on-bansuri/" },
      { id: "player", text: "Hariprasad Chaurasia is a famous bansuri player.", source: "https://en.wikipedia.org/wiki/Hariprasad_Chaurasia" },
    ],
  },
  {
    id: "sitar", world: "music", name: "Sitar", city: "Played across India", doThis: "Pluck the strings", ready: false,
    story: "You are a guide of today, sitting with the visitor beside a sitar. In this game the strings play what the visitor says or plucks. The sounds are made for this app and are not recordings.",
    careful: "There are different stories about who made the first sitar: never name an inventor or a year. Ravi Shankar died in 2012, so speak of him in the past, with respect.",
    facts: [
      { id: "hum", text: "Thin strings lie underneath. They hum along when the top strings are played.", source: "https://en.wikipedia.org/wiki/Sitar" },
      { id: "strings", text: "Not every sitar has the same number of strings.", source: "https://en.wikipedia.org/wiki/Sitar" },
      { id: "player", text: "Ravi Shankar helped people around the world get to know the sitar.", source: "https://www.grammy.com/news/sitarist-ravi-shankar-dies/" },
    ],
  },
  {
    id: "ghoomar", world: "dances", name: "Ghoomar", city: "Rajasthan", doThis: "Spin the skirts", ready: false,
    story: "You are a guide of today, standing with the visitor and watching Ghoomar. In this game their claps bring in dancers. The dancers and the music are only made up for the game.",
    careful: "Many accounts say this dance began with the Bhil community, but the sources are weak: if asked, say that many people tell it so. Never say who invented it or how old it is. Do not explain the veil, and never call it a rule. Say nothing about what the dancers' bodies look like.",
    facts: [
      { id: "name", text: "The name comes from ghoomna, a word for spinning around.", source: "https://en.wikipedia.org/wiki/Ghoomar" },
      { id: "circle", text: "Dancers spin as they move in and out of a wide circle.", source: "https://en.wikipedia.org/wiki/Ghoomar" },
      { id: "skirt", text: "The long skirt is called a ghaghra. It opens out when the dancer spins.", source: "https://rooftopapp.com/art-wiki/ghoomar" },
    ],
  },
  {
    id: "cheraw", world: "dances", name: "Cheraw", city: "Mizoram", doThis: "Clap the bamboo", ready: false,
    story: "You are a guide of today, standing with the visitor and watching Cheraw. In this game their claps bring in dancers. The dancers and the music are only made up for the game.",
    careful: "Long ago it was part of rites for the dead, and sources differ on for whom. If asked, say that gently, and that today it is danced at festivals. Never say how old it is, nor that it is the only bamboo dance. If they ask whether the dancers get hurt, say kindly that they step in only while the poles are open.",
    facts: [
      { id: "poles", text: "People sit face to face and clap long bamboo poles together.", source: "https://ignca.gov.in/divisionss/janapada-sampada/northeastern-regional-centre/miscellaneous-arts-and-crafts-in-mizoram/" },
      { id: "beat", text: "The sharp clap of the bamboo makes the beat.", source: "https://ignca.gov.in/divisionss/janapada-sampada/northeastern-regional-centre/miscellaneous-arts-and-crafts-in-mizoram/" },
      { id: "many", text: "In 2010, more than 10,000 people danced it together in Aizawl.", source: "https://en.wikipedia.org/wiki/Cheraw_(dance)" },
    ],
  },
  {
    id: "dollu-kunitha", world: "dances", name: "Dollu Kunitha", city: "Karnataka", doThis: "Wake the big drums", ready: false,
    story: "You are a guide of today, standing with the visitor and watching Dollu Kunitha. In this game their claps bring in dancers. The dancers and the music are only made up for the game.",
    careful: "This dance grew from the worship of Beeralingeshwara by the Kuruba community. Speak of both with respect, and say community, never tribe. Never say that every drum has the same weight, or how old the dance is. Say nothing of caste.",
    facts: [
      { id: "drum", text: "Dancers tie a big drum to the waist, then play and dance together.", source: "https://www.amarchitrakatha.com/history_details/dollu-kunitha-the-folk-dance-of-the-kuruba-community/" },
      { id: "heavy", text: "One drum can weigh as much as 10 kilograms.", source: "https://ruralindiaonline.org/en/articles/dancing-to-the-dollu-in-hesaraghatta" },
      { id: "women", text: "For a long time men danced it. Today women have their own groups too.", source: "https://www.sahapedia.org/sri-choodamani-ramachandra-pioneer-mahila-dollu-kunitha" },
    ],
  },
  {
    id: "santoor", world: "music", name: "Santoor", city: "Kashmir", doThis: "Tap the strings", ready: false,
    story: "You are a guide of today, sitting with the visitor beside a santoor. In this game it plays what the visitor says or taps. The sounds are made for this app and are not recordings.",
    careful: "Not every santoor has the same number of strings: always say about. Shivkumar Sharma died in 2022, so speak of him in the past, with respect. He was born in Jammu, and he was not the only great player. Never name an inventor or an age. In Kashmir it is also played in Sufi music: speak of that with respect.",
    facts: [
      { id: "hammers", text: "You tap the strings with two light wooden hammers.", source: "https://en.wikipedia.org/wiki/Santoor" },
      { id: "strings", text: "Many santoors have about 100 strings.", source: "https://en.wikipedia.org/wiki/Santoor" },
      { id: "player", text: "Shivkumar Sharma helped bring this folk instrument of Kashmir into classical music.", source: "https://en.wikipedia.org/wiki/Shivkumar_Sharma" },
    ],
  },
  {
    id: "jal-tarang", world: "music", name: "Jal Tarang", city: "Played across India", doThis: "Tap the water bowls", ready: false,
    story: "You are a guide of today, sitting with the visitor beside a jal tarang. In this game it plays what the visitor says or taps. The sounds are made for this app and are not recordings.",
    careful: "The number of bowls is not always the same, so give no number. More water makes a lower note when a bowl is tapped. Never say how old it is, and name no player: if asked, say you are not sure.",
    facts: [
      { id: "water", text: "Tap a bowl with more water, and the note is lower.", source: "https://organology.net/?p=2295" },
      { id: "name", text: "The name means waves in water.", source: "https://organology.net/?p=2295" },
      { id: "tune", text: "The player tunes the bowls again before each performance.", source: "https://ragajunglism.org/ragas/instruments/jal-tarang/" },
    ],
  },
  {
    id: "shehnai", world: "music", name: "Shehnai", city: "Played across India", doThis: "Play the wedding tune", ready: false,
    story: "You are a guide of today, sitting with the visitor beside a shehnai. In this game it plays what the visitor says or taps. The sounds are made for this app and are not recordings.",
    careful: "Bismillah Khan died in 2006, so speak of him in the past, with respect. Sources differ on the day he played at the Red Fort: say only 1947. Never say he was the first or the only one. Name no inventor, and do not say how many holes or reeds it has.",
    facts: [
      { id: "wedding", text: "People play it at weddings, at temple festivals and in concerts.", source: "https://wmic.net/india-shehnai/" },
      { id: "reed", text: "You blow through a small reed. The bottom opens wide like a bell.", source: "https://wmic.net/india-shehnai/" },
      { id: "player", text: "Bismillah Khan played it at the Red Fort when India became independent in 1947.", source: "https://playbill.com/article/bismillah-khan-pioneer-of-indian-classical-music-dies-at-90" },
    ],
  },
]);
/** A plain Google link: Street View where there is one, or else the map. It needs no key. A dance or an instrument has no single place, so it has none. */
export const mapsLink = ({ street: s, mapsQuery }: Place) =>
  s ? `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${s.lat}%2C${s.lng}&heading=${s.heading}&pitch=${s.pitch}`
    : mapsQuery && `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;
export const findPlace = (id: string) => PLACES.find((p) => p.id === id);
/** May this guide take the visitor there? They need the words for it, and a place that is not `ready` is only for us. */
export const shown = (p: Place, language: Language) => (p.ready || working()) && Object.hasOwn(CONTENT[language]?.places ?? {}, p.id);
/** The place named in a link (/?place=konark). Only our own ids get through, so a link cannot send anyone elsewhere. */
export const placeInLink = (id: unknown) => PLACES.find((p) => (p.ready || working()) && p.id === id)?.id;
/** Who talks with the visitor, in this language. Undefined if nobody does. */
export function guideOf(language: Language) {
  const g = isOpen(language) ? GUIDES[language]! : undefined;
  return g && { name: g.latin, role: "a friendly guide of today who travels around India with the visitor", is: g.is, speaker: g.speaker };
}
