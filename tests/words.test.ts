// Yes, no, another and names, in Tamil and Telugu. The names here are our own, so this does not wait for content/.
import { afterEach, expect, test, vi } from "vitest";
vi.mock("@/lib/content", () => {
  const names = (golconda: string, hampi: string, konark: string) => ({ places: { golconda: { name: golconda, called: [golconda] }, hampi: { name: hampi, called: [hampi] }, konark: { name: konark, called: [konark] } } });
  return { CONTENT: { "en-IN": names("golconda", "hampi", "konark"), "ta-IN": names("கோல்கொண்டா", "ஹம்பி", "கோனார்க்"), "te-IN": names("గోల్కొండ", "హంపి", "కోణార్క్"), "kn-IN": names("ಗೋಲ್ಕೊಂಡ", "ಹಂಪಿ", "ಕೋನಾರ್ಕ್") }, isOpen: () => true, working: () => true, openLanguages: () => ["hi-IN", "en-IN", "ta-IN", "te-IN"] };
});
import { plainMap } from "@/lib/map-talk";
import { otherLanguage } from "@/lib/spoken";
import { plain, saysYes, wordsIn } from "@/lib/stories/choice";
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

test("cleaning the words leaves Tamil and Telugu as they were", () => {
  for (const w of ["போகலாம்", "வௌவால்", "கொண்டு", "ஔவை", "తొమ్మిది", "గంటలకు", "కైక", "హంపి", "వెళ్దాం"]) { expect(plain(w), w).toBe(w.normalize("NFC")); expect(plain(w.normalize("NFD")), w).toBe(w.normalize("NFC")); expect(wordsIn(`${w}, ${w}!`)).toBe(`${w} ${w}`.normalize("NFC")); }
  expect(plain("జైపూర్\u200cకి")).toBe("జైపూర్కి");
});
test("a plain yes, and nothing more", () => {
  for (const w of ["ஆமா", "ஆமாம்!", "சரி, போகலாம்", "ஓகே போலாம்", "ஏன் கூடாது", "ஏன் இல்லை, போலாம்", "aama, polam", "అవును", "సరే వెళ్దాం", "ఆ, వెళ్దాం పద", "తప్పకుండా", "ఎందుకు కాదు", "ఎందుకు వెళ్ళకూడదు", "avunu"]) expect(saysYes(w), w).toBe(true);
  for (const w of ["இல்ல", "போக வேண்டாம்", "ஏன்", "சரி இல்ல", "ஆமா, ஆனா ஏன்?", "వద్దు", "లేదు", "ఎందుకు", "సరే కానీ ఎందుకు", "అవును కాదు"]) expect(saysYes(w), w).toBe(false);
});
test("on the map: yes, no, another, and a name with its ending", () => {
  const ta = (s: string) => plainMap(s, "ta-IN", "golconda"), te = (s: string) => plainMap(s, "te-IN", "golconda"), next = { do: "next", place: null }, to = (place: string) => ({ do: "visit", place });
  for (const w of ["சரி", "போலாம்"]) expect(ta(w), w).toEqual(to("golconda"));
  for (const w of ["సరే", "వెళ్దాం"]) expect(te(w), w).toEqual(to("golconda"));
  for (const w of ["இல்ல", "வேண்டாம்", "வேணாம், வேற இடம் போலாம்", "வேற இடத்துக்கு போகலாம்", "அடுத்தது"]) expect(ta(w), w).toEqual(next);
  for (const w of ["వద్దు", "లేదు, ఇంకోటి", "వేరే చోటికి వెళ్దాం", "తర్వాతది"]) expect(te(w), w).toEqual(next);
  for (const w of ["ஹம்பி", "ஹம்பிக்கு போகலாம்"]) expect(ta(w), w).toEqual(to("hampi"));
  for (const w of ["கோனார்க்", "கோனார்க்குக்கு போலாம்"]) expect(ta(w), w).toEqual(to("konark"));
  for (const w of ["హంపికి వెళ్దాం", "హంపి"]) expect(te(w), w).toEqual(to("hampi"));
  for (const w of ["కోణార్క్\u200cకి వెళ్దాం", "కోణార్కుకి"]) expect(te(w), w).toEqual(to("konark"));
  for (const w of ["ஹம்பி வேண்டாம்", "ஹம்பிக்கு போகவேண்டாம்", "ஹம்பி ஏற்கனவே பார்த்தாச்சு", "ஹம்பி பாத்துட்டேன்", "ஹம்பி எங்க இருக்கு?", "ஹம்பியா கோனார்க்கா"]) expect(ta(w), w).toBeNull();
  for (const w of ["హంపి వద్దు", "హంపికి వెళ్లొద్దు", "హంపి ఇప్పటికే చూశాను", "హంపి చూసేశాను", "హంపి ఎక్కడ ఉంది?", "అర్థం కాలేదు", "వినపడలేదు"]) expect(te(w), w).toBeNull();
});
test("another language is noticed among all four guides", async () => {
  vi.stubEnv("SARVAM_MOCK", "0"); vi.stubEnv("SARVAM_API_KEY", "test-key");
  let answer = "Telugu";
  const f = vi.fn(async (_url: string, _init: RequestInit) => Response.json({ choices: [{ message: { content: JSON.stringify({ language: answer }) } }] })); vi.stubGlobal("fetch", f);
  expect(await otherLanguage("நாகு தெலியது, மள்ளி செப்பு", "ta-IN")).toBe("te-IN");
  const sent = JSON.parse(f.mock.calls[0][1].body as string);
  expect(sent.messages[0].content).toContain("Hindi or English or Tamil or Telugu");
  expect(sent.response_format.json_schema.schema.properties.language.enum).toEqual(["Hindi", "English", "Tamil", "Telugu", "Unclear"]);
  expect(await otherLanguage("నాకు తెలియదు మళ్ళీ చెప్పు", "te-IN")).toBeUndefined();
  answer = "Unclear"; expect(await otherLanguage("ஹம்பி ஹம்பி ஹம்பி", "ta-IN")).toBeUndefined();
});
test("Kannada on the map: yes, no, another, and a name with its ending", () => {
  const kn = (w: string) => plainMap(w, "kn-IN", "golconda");
  for (const w of ["ಹೌದು", "ಸರಿ, ಹೋಗೋಣ", "ಓಕೆ", "ಯಾಕೆ ಬೇಡ", "ಖಂಡಿತ"]) expect(kn(w), w).toEqual({ do: "visit", place: "golconda" });
  for (const w of ["ಬೇಡ", "ಇಲ್ಲ, ಬೇರೆ ಕಡೆ", "ಬೇರೆ ಜಾಗಕ್ಕೆ ಹೋಗೋಣ", "ಮುಂದಿನದು"]) expect(kn(w), w).toEqual({ do: "next", place: null });
  for (const w of ["ಹಂಪಿಗೆ ಹೋಗೋಣ", "ಹಂಪಿ"]) expect(kn(w), w).toEqual({ do: "visit", place: "hampi" });
  for (const w of ["ಕೋನಾರ್ಕ್\u200cಗೆ ಹೋಗೋಣ", "ಕೋನಾರ್ಕಿಗೆ"]) expect(kn(w), w).toEqual({ do: "visit", place: "konark" });
  for (const w of ["ಹಂಪಿ ಬೇಡ", "ಹಂಪಿ ಈಗಾಗಲೇ ನೋಡಿದ್ದೇನೆ", "ಹಂಪಿ ಎಲ್ಲಿದೆ?", "ಹಂಪಿಯಲ್ಲಿ ಏನಿದೆ", "ಹಂಪಿ ಅಂದರೇನು", "ಹಂಪಿ ದೂರ ಇದೆಯಾ", "ಹಂಪಿ ಚೆನ್ನಾಗಿದೆಯಾ", "ಗೊತ್ತಿಲ್ಲ", "ಯಾಕೆ?"]) expect(kn(w), w).toBeNull();
});
