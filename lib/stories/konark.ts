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
    "od-IN": "ବାଁ ପଟେ ସକାଳ, ତଳେ ମଧ୍ୟାହ୍ନ। ଆମେ ଗୋଟିଏ ମୋଟା ଅରକୁ ତିନି ଘଣ୍ଟା ଗଣୁ। କୁହ, କେତେ ବାଜିଛି?",
    "hi-IN": "बाईं ओर सुबह, नीचे दोपहर। हम एक मोटे अरे को तीन घंटे गिनते हैं। बताओ, कितने बजे हैं?",
    "en-IN": "Sunrise is on the left, noon is at the bottom. We count three hours for each wide spoke. What time is it?",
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
  drop: { "od-IN": "ଏଇଠି ରଖ", "hi-IN": "यहीं रोको", "en-IN": "Stop here" },
  move: { "od-IN": "ସୂର୍ଯ୍ୟକୁ ଆଗକୁ ନିଅ", "hi-IN": "सूरज आगे बढ़ाओ", "en-IN": "Move the sun on" },
  thinking: { "od-IN": "ମାଧବ ଭାବୁଛନ୍ତି...", "hi-IN": "माधव सोच रहा है...", "en-IN": "Madhav is thinking..." },
  type: { "od-IN": "ମାଧବଙ୍କୁ କୁହ...", "hi-IN": "माधव से कहो...", "en-IN": "Tell Madhav..." },
  yes: { "od-IN": "ସୂର୍ଯ୍ୟ ସହ ଛାଇ ଘୁଞ୍ଚେ", "hi-IN": "सूरज के साथ छाया चलती है", "en-IN": "The shadow moves with the sun" },
  turns: { "od-IN": "ଚକ ଧୀରେ ଧୀରେ ଘୂରେ", "hi-IN": "पहिया धीरे-धीरे घूमता है", "en-IN": "The wheel turns slowly" },
  colour: { "od-IN": "ପଥର ରଙ୍ଗ ବଦଳାଏ", "hi-IN": "पत्थर रंग बदलता है", "en-IN": "The stone changes colour" },
  stamp: { "od-IN": "ତୁମେ ସମୟ ପଢ଼ିଲ", "hi-IN": "तुमने समय पढ़ा", "en-IN": "You read the time" },
  invented: {
    "od-IN": "ମାଧବ କାଳ୍ପନିକ। ଏହା ସରଳ କରି ଦେଖାଯାଇଛି, ଋତୁ ସହ ଅସଲି ଛାଇ ବଦଳେ। ସ୍ୱର AI ର। ଆପଣଙ୍କ କଥା Sarvam କୁ ଯାଏ।",
    "hi-IN": "माधव काल्पनिक है। इसे आसान करके दिखाया है, असली छाया मौसम के साथ बदलती है। आवाज़ें AI की हैं। आपकी बात Sarvam को भेजी जाती है।",
    "en-IN": "Madhav is invented. This is simplified: the real shadow changes with the season. The voices are AI. What you say is sent to Sarvam.",
  },
} satisfies Record<string, W>;
export const FACTS: Record<string, Record<"od-IN" | "hi-IN", string>> = {
  built: { "od-IN": "ତ୍ରୟୋଦଶ ଶତାବ୍ଦୀରେ ରାଜା ପ୍ରଥମ ନରସିଂହଦେବ ଏହି ମନ୍ଦିର ତିଆରି କରିଥିଲେ।", "hi-IN": "यह मंदिर तेरहवीं सदी में राजा नरसिंहदेव प्रथम ने बनवाया।" },
  chariot: { "od-IN": "ଏହା ସୂର୍ଯ୍ୟଦେବଙ୍କ ବିଶାଳ ରଥ ପରି ତିଆରି, ଯାହାକୁ ସାତଟି ଘୋଡ଼ା ଟାଣନ୍ତି।", "hi-IN": "इसे सूर्य देव के विशाल रथ जैसा बनाया गया, जिसे सात घोड़े खींचते हैं।" },
  wheels: { "od-IN": "ଏଥିରେ 24ଟି ଖୋଦିତ ପଥର ଚକ ଅଛି, ପ୍ରତି ପଟେ 12ଟି।", "hi-IN": "इसमें पत्थर के 24 नक़्क़ाशीदार पहिए हैं, हर ओर 12।" },
  shadow: { "od-IN": "ଚକ ଉପରର ଛାଇରୁ ଲୋକେ ସମୟ ଜାଣନ୍ତି।", "hi-IN": "लोग पहिए पर पड़ती छाया से समय बताते हैं।" },
  spokes: { "od-IN": "ଗାଇଡ୍ ମାନେ କୁହନ୍ତି, ଗୋଟିଏ ମୋଟା ଅରରୁ ପରଟି ପ୍ରାୟ ତିନି ଘଣ୍ଟା।", "hi-IN": "गाइड बताते हैं कि एक मोटे अरे से अगले तक क़रीब तीन घंटे होते हैं।" },
};

// ---- Reading the time ----
/** The sun stops on a wide spoke, every three hours. We found no good source for reading the thin ones. */
export const nearestSpoke = (hour: number) => Math.min(18, Math.max(6, Math.round(hour / 3) * 3));

export function hourText(hour: number, l: KonarkLanguage) {
  const h = Math.floor(hour), half = hour - h >= 0.5, n = ((h + 11) % 12) + 1;
  if (l === "en-IN") return half ? `Half past ${n}` : `${n} o'clock`;
  if (l === "hi-IN") return half ? (n === 1 ? "डेढ़ बजे" : `साढ़े ${n} बजे`) : `${n} बजे`;
  return half ? (n === 1 ? "ଦେଢ଼ଟା" : `ସାଢ଼େ ${n}ଟା`) : `${n}ଟା`;
}

/** Three times to choose from: the right one and its neighbours, in the order of the day. */
export function choices(hour: number) {
  const first = Math.min(12, Math.max(6, hour - 3));
  return [first, first + 3, first + 6];
}

const NUMBERS: [number, RegExp][] = [
  [12, /\b12\b|twelve|noon|midday|बारह|दोपहर|ବାର|ମଧ୍ୟାହ୍ନ/i], [11, /\b11\b|eleven|ग्यारह|ଏଗାର/i], [10, /\b10\b|\bten\b|दस|ଦଶ/i],
  [9, /\b9\b|nine|नौ|ନଅ/i], [8, /\b8\b|eight|आठ|ଆଠ/i], [7, /\b7\b|seven|सात|ସାତ/i], [6, /\b6\b|\bsix\b|छह|छः|छे|ଛଅ/i],
  [5, /\b5\b|five|पाँच|पांच|ପାଞ୍ଚ/i], [4, /\b4\b|four|चार|ଚାରି/i], [3, /\b3\b|three|तीन|ତିନି/i], [2, /\b2\b|\btwo\b|दो(?!प)|ଦୁଇ/i], [1, /\b1\b|\bone\b|एक|ଗୋଟା|ଗୋଟିଏ/i],
];
/** Finds a time in the visitor's words. Hours are on a 12-hour clock, as people say them. */
export function readHour(words: string): number | null {
  const text = words.normalize("NFC").replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966)).replace(/[୦-୯]/g, (d) => String(d.charCodeAt(0) - 0xb66));
  if (/डेढ़|डेढ़|ଦେଢ଼|ଦେଢ଼/.test(text)) return 1.5;
  const clock = text.match(/\b(\d{1,2})[:.](\d{2})\b/);
  if (clock) return (Number(clock[1]) % 12 || 12) + (Number(clock[2]) === 30 ? 0.5 : Number(clock[2]) / 60);
  const found = NUMBERS.filter(([, r]) => r.test(text));
  if (found.length !== 1) return null;
  return found[0][0] + (/half|thirty|साढ़े|साढ़े|ସାଢ଼େ|ସାଢ଼େ/i.test(text) ? 0.5 : 0);
}
export const sameTime = (said: number, hour: number) => said % 12 === hour % 12;
