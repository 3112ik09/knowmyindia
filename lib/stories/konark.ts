// Everything said at Konark that is written in advance. Madhav is invented.
import type { Words } from "./common";
export type KonarkLanguage = "od-IN" | "hi-IN" | "en-IN";
type W = Words<KonarkLanguage>;

export const LINES = {
  ready: {
    "od-IN": "ଏଇ ଚକ ସମୟ କହିପାରେ! ସୂର୍ଯ୍ୟକୁ ଘୁଞ୍ଚାଅ, ଆଉ ଛାଇକୁ ଦେଖ।",
    "hi-IN": "यह पहिया समय बता सकता है! सूरज को खिसकाओ, और छाया को देखो।",
    "en-IN": "This wheel can tell the time! Drag the sun, and watch the shadow.",
  },
  read: {
    "od-IN": "ଛାଇ ବାଁ ପଟେ ଥିଲେ ସକାଳ, ସିଧା ତଳେ ଥିଲେ ମଧ୍ୟାହ୍ନ। ଗୋଟିଏ ମୋଟା ଅର ତିନି ଘଣ୍ଟା। କୁହ, କେତେ ବାଜିଛି?",
    "hi-IN": "छाया बाईं ओर हो तो सुबह, ठीक नीचे हो तो दोपहर। एक मोटा अरा तीन घंटे का है। कितने बजे हैं?",
    "en-IN": "Shadow on the left means morning, straight down is noon. Each wide spoke is three hours. What time is it?",
  },
  off: {
    "od-IN": "ଟିକେ ଅଲଗା। ତଳେ ମଧ୍ୟାହ୍ନ ବାରଟା। ସେଠାରୁ ମୋଟା ଅର ଗଣ।",
    "hi-IN": "थोड़ा फ़र्क़ है। नीचे दोपहर के बारह हैं। वहाँ से मोटे अरे गिनो।",
    "en-IN": "Not quite. The bottom is twelve noon. Count the wide spokes from there.",
  },
  why: {
    "od-IN": "ଠିକ୍! ପଥରରୁ ସମୟ ପଢ଼ିଲ! ଏବେ କୁହ, ଯେଉଁ ଚକ ଘୂରେ ନାହିଁ, ସେ ସମୟ କେମିତି କହେ?",
    "hi-IN": "सही! तुमने पत्थर से समय पढ़ लिया! अब बताओ, जो पहिया घूमता नहीं, वह समय कैसे बताता है?",
    "en-IN": "Right! You read the time from stone! Now tell me: this wheel never turns, so how does it do it?",
  },
  yes: {
    "od-IN": "ହଁ! ସୂର୍ଯ୍ୟ ଆକାଶରେ ଚାଲିଲେ ଛାଇ ବି ଘୁଞ୍ଚେ। ଛାଇ କେଉଁଠି ପଡ଼େ, ସେଇଥିରୁ ସମୟ ଜଣାପଡ଼େ। ସାବାସ୍!",
    "hi-IN": "हाँ! सूरज आसमान में चलता है, तो छाया भी चलती है। छाया जहाँ पड़े, वही समय है। शाबाश!",
    "en-IN": "Yes! The sun moves across the sky, so the shadow moves too. Where it falls tells the time. Well done!",
  },
  turns: {
    "od-IN": "ଏ ତ ପଥର, ଟିକେ ବି ଘୂରେ ନାହିଁ! ତୁମେ କାହାକୁ ଘୁଞ୍ଚାଇଲ, ଆଉ ତା ସହ କ'ଣ ଘୁଞ୍ଚିଲା?",
    "hi-IN": "यह तो पत्थर है, ज़रा भी नहीं घूमता! तुमने किसे खिसकाया, और उसके साथ क्या चला?",
    "en-IN": "It is stone, it does not turn at all! What did you move, and what moved with it?",
  },
  colour: {
    "od-IN": "ପଥରର ରଙ୍ଗ ନୁହେଁ। ଚକ ଉପରେ ଏକ କଳା ଗାର ଥିଲା। ସେ କାହିଁକି ଘୁଞ୍ଚିଲା?",
    "hi-IN": "रंग नहीं। पहिए पर एक काली लकीर थी। वह क्यों खिसकी?",
    "en-IN": "Not the colour. There was a dark line on the wheel. Why did it move?",
  },
} satisfies Record<string, W>;
export type KonarkLine = keyof typeof LINES;

export const UI = {
  title: { "od-IN": "ସମୟ କହୁଥିବା ଚକ", "hi-IN": "समय बताने वाला पहिया", "en-IN": "The wheel that tells time" },
  where: { "od-IN": "ସୂର୍ଯ୍ୟ ମନ୍ଦିର, କୋଣାର୍କ", "hi-IN": "सूर्य मंदिर, कोणार्क", "en-IN": "Sun Temple, Konark" },
  guide: { "od-IN": "ମାଧବ, ପଥର କାରିଗର", "hi-IN": "माधव, पत्थर का कारीगर", "en-IN": "Madhav, stone carver" },
  begin: { "od-IN": "ସୂର୍ଯ୍ୟକୁ ଘୁଞ୍ଚାଅ", "hi-IN": "सूरज को खिसकाओ", "en-IN": "Move the sun" },
  sun: { "od-IN": "ସୂର୍ଯ୍ୟ", "hi-IN": "सूरज", "en-IN": "The sun" },
  dawn: { "od-IN": "ସକାଳ 6", "hi-IN": "सुबह 6", "en-IN": "6 am" },
  dusk: { "od-IN": "ସନ୍ଧ୍ୟା 6", "hi-IN": "शाम 6", "en-IN": "6 pm" },
  drop: { "od-IN": "ଏଇଠି ରଖ", "hi-IN": "यहीं रोको", "en-IN": "Stop here" },
  move: { "od-IN": "ସୂର୍ଯ୍ୟକୁ ଆଗକୁ ନିଅ", "hi-IN": "सूरज आगे बढ़ाओ", "en-IN": "Move the sun on" },
  thinking: { "od-IN": "ମାଧବ ଭାବୁଛନ୍ତି...", "hi-IN": "माधव सोच रहा है...", "en-IN": "Madhav is thinking..." },
  type: { "od-IN": "ମାଧବଙ୍କୁ କୁହ...", "hi-IN": "माधव से कहो...", "en-IN": "Tell Madhav..." },
  yes: { "od-IN": "ସୂର୍ଯ୍ୟ ସହ ଛାଇ ଘୁଞ୍ଚେ", "hi-IN": "सूरज के साथ छाया चलती है", "en-IN": "The shadow moves with the sun" },
  turns: { "od-IN": "ଚକ ଧୀରେ ଧୀରେ ଘୂରେ", "hi-IN": "पहिया धीरे-धीरे घूमता है", "en-IN": "The wheel turns slowly" },
  colour: { "od-IN": "ପଥର ରଙ୍ଗ ବଦଳାଏ", "hi-IN": "पत्थर रंग बदलता है", "en-IN": "The stone changes colour" },
  stamp: { "od-IN": "ତୁମେ ସମୟ ପଢ଼ିଲ", "hi-IN": "तुमने समय पढ़ा", "en-IN": "You read the time" },
  invented: {
    "od-IN": "ମାଧବ କାଳ୍ପନିକ। ଘଣ୍ଟାର ସ୍ଥାନ ସରଳ କରି ଦେଖାଯାଇଛି, ଋତୁ ସହ ଅସଲି ଛାଇ ବଦଳେ। ସ୍ୱର AI ର। ଆପଣଙ୍କ କଥା Sarvam କୁ ଯାଏ।",
    "hi-IN": "माधव काल्पनिक है। घंटों की जगह आसान करके दिखाई है, असली छाया मौसम के साथ बदलती है। आवाज़ें AI की हैं। आपकी बात Sarvam को भेजी जाती है।",
    "en-IN": "Madhav is invented. Where the hours sit is simplified: the real shadow changes with the season. The voices are AI. What you say is sent to Sarvam.",
  },
} satisfies Record<string, W>;
export const FACTS: Record<string, Record<"od-IN" | "hi-IN", string>> = {
  built: { "od-IN": "ତ୍ରୟୋଦଶ ଶତାବ୍ଦୀରେ ରାଜା ପ୍ରଥମ ନରସିଂହଦେବ ଏହି ମନ୍ଦିର ତିଆରି କରିଥିଲେ।", "hi-IN": "यह मंदिर तेरहवीं सदी में राजा नरसिंहदेव प्रथम ने बनवाया।" },
  chariot: { "od-IN": "ଏହା ସୂର୍ଯ୍ୟଦେବଙ୍କ ବିଶାଳ ରଥ ପରି ତିଆରି, ଯାହାକୁ ସାତଟି ଘୋଡ଼ା ଟାଣନ୍ତି।", "hi-IN": "इसे सूर्य देव के विशाल रथ जैसा बनाया गया, जिसे सात घोड़े खींचते हैं।" },
  wheels: { "od-IN": "ଏଥିରେ 24ଟି ଖୋଦିତ ପଥର ଚକ ଅଛି, ପ୍ରତି ପଟେ 12ଟି।", "hi-IN": "इसमें पत्थर के 24 नक़्क़ाशीदार पहिए हैं, हर ओर 12।" },
  shadow: { "od-IN": "ଚକ ଉପରର ଛାଇରୁ ଲୋକେ ସମୟ ଜାଣନ୍ତି।", "hi-IN": "लोग पहिए पर पड़ती छाया से समय बताते हैं।" },
  spokes: { "od-IN": "ଚକରେ ଆଠଟି ମୋଟା ଅର ଅଛି, ଆଉ ପୁରୁଣା ଭାରତୀୟ ଦିନରେ ତିନି ଘଣ୍ଟିଆ ଆଠଟି ପ୍ରହର ଥିଲା।", "hi-IN": "पहिए में आठ मोटे अरे हैं, और पुराने भारतीय दिन में तीन-तीन घंटे के आठ पहर होते थे।" },
};

// ---- Reading the time ----
/** The sun stops on a wide spoke, every three hours. We found no good source for reading the thin ones. */
export const nearestSpoke = (hour: number) => Math.min(18, Math.max(6, Math.round(hour / 3) * 3));

export function hourText(hour: number, l: KonarkLanguage) {
  const h = Math.floor(hour), half = hour - h >= 0.5, n = ((h + 11) % 12) + 1;
  if (hour === 6 || hour === 18) return { "en-IN": hour === 6 ? "6 in the morning" : "6 in the evening", "hi-IN": hour === 6 ? "सुबह 6 बजे" : "शाम 6 बजे", "od-IN": hour === 6 ? "ସକାଳ 6ଟା" : "ସନ୍ଧ୍ୟା 6ଟା" }[l];
  if (l === "en-IN") return half ? `Half past ${n}` : `${n} o'clock`;
  if (l === "hi-IN") return half ? (n === 1 ? "डेढ़ बजे" : `साढ़े ${n} बजे`) : `${n} बजे`;
  return half ? (n === 1 ? "ଦେଢ଼ଟା" : `ସାଢ଼େ ${n}ଟା`) : `${n}ଟା`;
}

/** Three times to choose from: the right one and its neighbours, in the order of the day. */
export function choices(hour: number) {
  const first = Math.min(12, Math.max(6, hour - 3));
  return [first, first + 3, first + 6];
}

const list = (words: string) => new Set(words.normalize("NFC").split(" "));
const HOURS = [
  "one एक ek ଏକ ଗୋଟା ଗୋଟାଏ ଗୋଟିଏ", "two दो do dui ଦୁଇ", "three तीन teen tini ତିନି", "four चार char chaar chari ଚାରି", "five पाँच पांच panch paanch pancha ପାଞ୍ଚ",
  "six छह छः छे छ: che chhe chah chha ଛଅ", "seven सात saat sata ସାତ", "eight आठ aath atha ଆଠ", "nine नौ nau naa ନଅ", "ten दस das dasa ଦଶ", "eleven ग्यारह gyarah egara ଏଗାର", "twelve बारह barah bara ବାର",
].map(list);
const NOON = list("noon midday दोपहर dopahar ମଧ୍ୟାହ୍ନ");
const HALF = list("half thirty साढ़े sadhe saadhe ସାଢ଼େ"), ONE_AND_HALF = list("डेढ़ dedh ଦେଢ଼");
const CLOCK = list("o'clock oclock clock am pm बजे बजा baje baja bajichi ଟା ବାଜିଛି ବାଜିଲା ବାଜେ");
const ASKS = list("what what's why who who's how which where when क्यों कौन कैसे कैसा किसने किसका किस कहाँ कहां कब kyun kyon kaun kaise kisne kahan କାହିଁକି କିଏ କେମିତି କେଉଁ କେଉଁଠି କେବେ");
/** Words people put around a time. Any other word means they are talking about something else. */
const AROUND = list("it its it's that that's is i think say guess maybe about around at the time now shows shadow says exactly nearly almost hmm um well yes so ok okay in morning evening afternoon past "
  + "है हैं अब अभी समय वक़्त मुझे लगता शायद करीब क़रीब सुबह शाम के को का यह ये तो हाँ हां क्या hai hain abhi shayad subah shaam ke "
  + "ଏବେ ସମୟ ହେଉଛି ମନେ ହୁଏ ବୋଧେ ପ୍ରାୟ ସକାଳ ସନ୍ଧ୍ୟା ଅପରାହ୍ନ ହଁ କି");

/** Finds a time in the visitor's words, or null when they are saying something else. Hours are on a 12-hour clock, as people say them. */
export function readHour(words: string): number | null {
  const text = words.normalize("NFC").toLowerCase().replace(/[\u200c\u200d]/g, "").replace(/’/g, "'")
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966)).replace(/[୦-୯]/g, (d) => String(d.charCodeAt(0) - 0xb66))
    .replace(/(\d)(?=\p{L})/gu, "$1 ").replace(/\b([ap])\.m\b\.?/g, "$1m");
  let clock = false, half = 0;
  const found = new Set<number>(), others: string[] = [];
  const rest = text.replace(/\b(\d{1,2})[:.](\d{2})\b/g, (_, h, m) => { clock = true; found.add((Number(h) % 12 || 12) + Number(m) / 60); return " "; });
  let noon = false;
  for (const w of rest.match(/[\p{L}\p{M}\d']+/gu) ?? []) {
    const bare = w.replace(/(ଟା(ରେ)?|ta)$/, ""), at = HOURS.findIndex((h) => h.has(w) || h.has(bare));
    if (ASKS.has(w)) return null;
    if (/^\d+$/.test(w)) { if (+w < 1 || +w > 12) return null; found.add(+w); }
    else if (at >= 0) { found.add(at + 1); if (!HOURS[at].has(w)) clock = true; }
    else if (NOON.has(w)) noon = true;
    else if (ONE_AND_HALF.has(w)) { found.add(1.5); clock = true; }
    else if (HALF.has(w)) half = 0.5;
    else if (CLOCK.has(w)) clock = true;
    else if (!AROUND.has(w)) others.push(w);
  }
  if (noon && !found.size) found.add(12);
  if (found.size !== 1 || (!clock && others.length)) return null;
  return [...found][0] + half;
}
export const sameTime = (said: number, hour: number) => said % 12 === hour % 12;
