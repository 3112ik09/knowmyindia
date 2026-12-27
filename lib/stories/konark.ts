// Reading the time at Konark. The words are in content/.
import type { Content } from "../content";
import { NOT_LAST, plain, SOUTH_ASKS } from "./choice";
import { digits, more, moreAt, moreStarts, moreWords } from "../talk";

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
].map((h, i) => list(h + moreAt("hours", i)));
/** The hours and "half past" as one word with the clock. */
const twelve = Array.from({ length: 12 }, (_, i) => i), OCLOCK = twelve.map((i) => list(moreAt("oclock", i).trim())), HALF_HOURS = twelve.map((i) => list(moreAt("halfHours", i).trim()));
/** Tamil, Telugu and Kannada hours, one to twelve. Endings are joined to them, so the forms are made from these. */
const SOUTH = [
  "ஒன்று ஒண்ணு ஒன்னு onnu ఒకటి ఒంటి okati", "இரண்டு ரெண்டு rendu irandu రెండు ಎರಡು", "மூன்று மூணு moonu మూడు moodu ಮೂರು mooru", "நான்கு நாலு naalu nalu నాలుగు nalugu naalugu ನಾಲ್ಕು nalku naalku", "ஐந்து அஞ்சு anju ఐదు అయిదు aidu ಐದು",
  "ஆறு aaru ఆరు ಆರು", "ஏழு ezhu ఏడు edu ಏಳು elu", "எட்டு ettu ఎనిమిది enimidi ಎಂಟು entu", "ஒன்பது ஒம்பது ஒம்போது ஒம்பொது onbathu ombathu తొమ్మిది tommidi thommidi ಒಂಬತ್ತು ಒಂಬತ್ ಒಂಭತ್ತು ಒಂಬತ್ತೂ ombattu", "பத்து pathu పది padi ಹತ್ತು hattu",
  "பதினொன்று பதினொண்ணு பதினொன்னு பதினோரு pathinonnu పదకొండు padakondu ಹನ್ನೊಂದು hannondu", "பன்னிரண்டு பன்னிரெண்டு பன்னெண்டு பனிரெண்டு pannendu పన్నెండు పన్నెండూ ಹನ್ನೆರಡು ಹನ್ನೆರೆಡು hanneradu",
].map((h) => h.normalize("NFC").split(" "));
const both = (words: string[], ta: string[], te: string[], kn: string[]) => new Set(words.flatMap((w) => /ு$/.test(w) ? ta.map((e) => w.slice(0, -1) + e) : /[ిు]$/.test(w) ? te.map((e) => w.slice(0, -1) + e) : /ು$/.test(w) ? kn.map((e) => w.slice(0, -1) + e) : []));
// ஒன்பதுதான், ஒன்பதுக்கு, ஒன்பதா and తొమ్మిదే, తొమ్మిదింటికి, తొమ్మిదయింది, తొమ్మిదైంది, తొమ్మిదా and ಒಂಬತ್ತೇ, ಒಂಬತ್ತಕ್ಕೆ, ಒಂಬತ್ತಾ
const SOUTH_HOURS = SOUTH.map((h) => new Set([...h, ...both(h, ["ுதான்", "ுக்கு", "ுங்க", "ா"], ["ే", "ింటికి", "ింటికే", "ిటికి", "యింది", "య్యింది", "ైంది", "ా"], ["ೇ", "ಕ್ಕೆ", "ಾ", "ಾಯ್ತು", "ಾಯಿತು"])]));
// ஒன்பதரை and తొమ్మిదిన్నర, మూడున్నర and ಒಂಬತ್ತೂವರೆ
const SOUTH_HALF = SOUTH.map((h) => both(h, ["ரை", "ரைக்கு", "ரையா"], ["ిన్నర", "ున్నర", "ిన్నరకి", "ున్నరకి", "ిన్నరకు", "ున్నరకు"], ["ೂವರೆ", "ುವರೆ", "ೂವರೆಗೆ"]));
/** "One", but also "a" and "about", as in ஒரு ஒன்பது மணி. It counts only when there is no other number. */
const SOUTH_A = list("ஒரு oru ఒక oka ಒಂದು ondu" + more("a"));
/** மணி and గంట with any ending: மணிக்கு, மணியாச்சு, గంటలు, గంటలకు, గంటలైంది, ಗಂಟೆಗೆ. */
const SOUTH_CLOCK = new RegExp(`^(${`மணி గంట ఘంట ಗಂಟೆ ಘಂಟೆ ಗಂಟೇ${moreStarts("clock")}`.normalize("NFC").split(" ").join("|")})`);
const NOON = list("noon midday दोपहर dopahar ମଧ୍ୟାହ୍ନ மதியம் மத்தியானம் மதியானம் நண்பகல் madhiyam మధ్యాహ్నం మధ్యాహ్నము మిట్టమధ్యాహ్నం madhyahnam ಮಧ್ಯಾಹ್ನ ಮದ್ಯಾಹ್ನ ನಡುಹಗಲು" + more("noon"));
const HALF = list("half thirty साढ़े sadhe saadhe ସାଢ଼େ அரை முப்பது అర ముప్పై ಅರ್ಧ ಮೂವತ್ತು" + more("half")), ONE_AND_HALF = list("डेढ़ dedh ଦେଢ଼ గంటన్నర ಒಂದೂವರೆ ಒಂದುವರೆ" + more("oneAndHalf"));
/** "Quarter past" and "quarter to". The wheel cannot show those, so the guide answers. */
const QUARTER = list("quarter सवा पौने sava paune सव्वा पावणे સવા પોણા પોણો ਸਵਾ ਪੌਣੇ ସୱା ପଉଣେ");
const CLOCK = list("o'clock oclock clock am pm बजे बजा baje baja bajichi ଟା ବାଜିଛି ବାଜିଲା ବାଜେ mani ganta gantalu gantalaku" + moreWords("clock"));
const ASKS = list("what what's why who who's how which where when क्यों कौन कैसे कैसा किसने किसका किस कहाँ कहां कब kyun kyon kaun kaise kisne kahan କାହିଁକି କିଏ କେମିତି କେଉଁ କେଉଁଠି କେବେ" + more("asks"));
/** Words people put around a time. Any other word means they are talking about something else. */
const AROUND = list("it its it's that that's is i think say guess maybe about around at the time now shows shadow says exactly nearly almost hmm um well yes so ok okay in morning evening afternoon past "
  + "है हैं अब अभी समय वक़्त मुझे लगता शायद करीब क़रीब सुबह शाम के को का यह ये तो हाँ हां क्या hai hain abhi shayad subah shaam ke "
  + "ଏବେ ସମୟ ହେଉଛି ମନେ ହୁଏ ବୋଧେ ପ୍ରାୟ ସକାଳ ସନ୍ଧ୍ୟା ଅପରାହ୍ନ ହଁ କି "
  + "இப்ப இப்போ இப்போது நேரம் டைம் பகல் பகல்ல பகலில் முற்பகல் பிற்பகல் காலை காலைல காலையில் காலையில மாலை மாலைல மாலையில் சாயங்காலம் சாயந்திரம் சாயந்தரம் ஆகுது ஆகிறது ஆச்சு ஆயிடுச்சு ஆயிருச்சு ஆகிடுச்சு நினைக்கிறேன் நெனைக்கிறேன் நினைக்குறேன் நெனக்கிறேன் ன்னு னு என்று எனக்கு தோணுது இருக்கும் இருக்கலாம் கிட்டத்தட்ட சுமார் சரியா சரியாக தான் ஆமா ஆமாம் சரி நிழல் காட்டுது காட்டுகிறது அது இது ஒருவேளை ம் ம்ம் க்கு ippo neram "
  + "ఇప్పుడు సమయం టైం టైమ్ ఉదయం పొద్దున పొద్దున్న పొద్దున్నే సాయంత్రం అయింది అయ్యింది అయిందా ఐంది అవుతోంది అవుతుంది అనుకుంటున్నాను అనుకుంటున్నా అనుకుంటా అని నాకు అనిపిస్తోంది అనిపిస్తుంది ఉంటుంది ఉండొచ్చు కావచ్చు బహుశా దాదాపు సుమారు సుమారుగా సరిగ్గా అవును ఔను సరే నీడ చూపిస్తోంది చూపిస్తుంది అది ఇది అండి కి కే కు ఆ కదా ippudu "
  + "ಈಗ ಇವಾಗ ಸಮಯ ಟೈಮ್ ಟೈಂ ಬೆಳಿಗ್ಗೆ ಬೆಳಗ್ಗೆ ಬೆಳಗಿನ ಮುಂಜಾನೆ ಮಧ್ಯಾಹ್ನದ ಸಂಜೆ ಸಾಯಂಕಾಲ ಇರಬೇಕು ಅನ್ಕೋತೀನಿ ಅಂದ್ಕೋತೀನಿ ಅನ್ಕೊಂಡೆ ಆಗಿದೆ ಆಯ್ತು ಆಯಿತು ಆಗ್ತಿದೆ ಆಗಿರಬಹುದು ಇರಬಹುದು ಅನ್ಸುತ್ತೆ ಅನಿಸುತ್ತೆ ಅನ್ನಿಸುತ್ತೆ ಅನಿಸುತ್ತದೆ ಅಂತ ನನಗೆ ಸುಮಾರು ಹತ್ತಿರ ಬಹುಶಃ ಸರಿಯಾಗಿ ಸರಿ ಹೌದು ನೆರಳು ತೋರಿಸ್ತಿದೆ ತೋರಿಸುತ್ತಿದೆ ತೋರಿಸುತ್ತೆ ಇದು ಅದು ಇದೆ ಅಲ್ವಾ eega samaya" + more("around"));

/** Finds a time in the visitor's words, or null when they are saying something else. Hours are on a 12-hour clock, as people say them. */
export function readHour(words: string): number | null {
  const text = digits(words.normalize("NFC").toLowerCase()).replace(/[\u200c\u200d]/g, "").replace(/’/g, "'")
    .replace(/(?<=[\p{L}\p{M}])(மணி|గంట|ಗಂಟೆ)/gu, " $1") // ఒంటిగంట, ஒன்பதுமணி
    .replace(/(સવાર|બપોર|સાંજ|રાત) ના(?=\s)/g, "$1ના") // "of the afternoon". Alone, ના is "no"
    .replace(/(\d)(?=\p{L})/gu, "$1 ").replace(/\b([ap])\.m\b\.?/g, "$1m");
  if (/மணி ?நேர/.test(text)) return null; // "three hours long" is not a time
  let clock = false, half = 0, one = false;
  const found = new Set<number>(), others: string[] = [];
  const rest = text.replace(/\b(\d{1,2})[:.](\d{2})\b/g, (_, h, m) => { clock = true; found.add((Number(h) % 12 || 12) + Number(m) / 60); return " "; });
  let noon = false;
  if (/\b(not|isn't|ain't) (?!sure|certain)[^,.?!]*?\d|\b(not|isn't) (it )?(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|noon)\b/.test(text)) return null; // "not nine"
  for (const w of rest.match(/[\p{L}\p{M}\d']+/gu) ?? []) {
    const bare = w.replace(/(ଟା(ରେ)?|ta)$/, ""), at = HOURS.findIndex((h) => h.has(w) || h.has(bare));
    const south = SOUTH_HOURS.findIndex((h) => h.has(w)), tied = OCLOCK.findIndex((h) => h.has(w)), southHalf = twelve.findIndex((i) => SOUTH_HALF[i].has(w) || HALF_HOURS[i].has(w));
    if (ASKS.has(w) || SOUTH_ASKS.has(w) || QUARTER.has(plain(w))) return null;
    if (NOT_LAST.has(plain(w)) && (found.size || noon || one)) return null; // "नौ बजे नहीं", ಒಂಬತ್ತು ಅಲ್ಲ
    if (/^\d+$/.test(w)) { if (+w < 1 || +w > 12) return null; found.add(+w); }
    else if (at >= 0) { found.add(at + 1); if (!HOURS[at].has(w)) clock = true; }
    else if (tied >= 0) { found.add(tied + 1); clock = true; }
    else if (south >= 0) found.add(south + 1);
    else if (southHalf >= 0) { found.add(southHalf + 1.5); clock = true; }
    else if (SOUTH_A.has(w)) one = true;
    else if (NOON.has(w)) noon = true;
    else if (ONE_AND_HALF.has(w)) { found.add(1.5); clock = true; }
    else if (HALF.has(w)) half = 0.5;
    else if (CLOCK.has(w) || SOUTH_CLOCK.test(w)) clock = true;
    else if (!AROUND.has(w)) others.push(w);
  }
  if (one && !found.size) found.add(1);
  if (noon && !found.size) found.add(12);
  if (found.size !== 1 || (!clock && others.length)) return null;
  return [...found][0] + half;
}
export const sameTime = (said: number, hour: number) => said % 12 === hour % 12;

// The start of each word, because Tamil, Telugu and Kannada add endings to it.
const EARLY = `am morning सुबह सवेरे subah savere காலை முற்பகல் kaalai ఉదయ పొద్దున udayam ସକାଳ ಬೆಳಿಗ್ಗೆ ಬೆಳಗ್ಗೆ ಬೆಳಗಿನ ಮುಂಜಾನೆ beligge${more("early")}`.normalize("NFC").split(" ");
const LATE = `pm evening afternoon night शाम दोपहर रात shaam sham dopahar raat மாலை பிற்பகல் சாயந்த சாயங்கால மதிய இரவு ராத்திரி maalai సాయంత్ర మధ్యాహ్న రాత్రి saayantram sayantram ସନ୍ଧ୍ୟା ଅପରାହ୍ନ ରାତି ಸಂಜೆ ಸಾಯಂಕಾಲ ಮಧ್ಯಾಹ್ನ ರಾತ್ರಿ sanje${more("late")}`.normalize("NFC").split(" ");
const NIGHT = `night midnight रात आधीरात raat இரவு ராத்திரி நள்ளிரவு రాత్రి అర్ధరాత్రి ରାତି ರಾತ್ರಿ ಮಧ್ಯರಾತ್ರಿ${more("night")}`.normalize("NFC").split(" ");
/** "6 in the evening" is wrong when the wheel shows 6 in the morning. Without such a word, 6 is fine for both. */
export function wrongHalf(words: string, hour: number) {
  const all = words.normalize("NFC").toLowerCase().replace(/\b([ap])\.\s?m\b\.?/g, "$1m").replace(/(\d)(?=\p{L})/gu, "$1 ").match(/[\p{L}\p{M}]+/gu) ?? [];
  const has = (list: string[]) => all.some((w) => list.some((x) => (/^[a-z]+$/.test(x) ? w === x : w.startsWith(x))));
  const early = has(EARLY), late = has(LATE);
  if (hour === 12) return has(NIGHT);
  return early !== late && (hour < 12 ? late : early);
}
