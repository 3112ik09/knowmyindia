// Reading the time at Konark. The words are in content/.
import type { Content } from "../content";

/** The sun stops on a wide spoke, every three hours. We found no good source for reading the thin ones. */
export const nearestSpoke = (hour: number) => Math.min(18, Math.max(6, Math.round(hour / 3) * 3));

type Clock = Pick<Content["konark"]["ui"], "morning6" | "evening6" | "oclock" | "half" | "half1">;
export function hourText(hour: number, ui: Clock) {
  if (hour === 6 || hour === 18) return hour === 6 ? ui.morning6 : ui.evening6;
  const h = Math.floor(hour), n = ((h + 11) % 12) + 1;
  return (hour - h < 0.5 ? ui.oclock : n === 1 ? ui.half1 : ui.half).replace("{n}", String(n));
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
