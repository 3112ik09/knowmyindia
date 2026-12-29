import en from "@/content/en.json";
import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { findPlace, mapsLink, PLACES, shown } from "@/lib/places";
import { pathOf } from "@/lib/worlds";
import { CONTENT, type StoryId } from "@/lib/content";
import { mockReply } from "@/lib/guide";
import type { Language } from "@/lib/languages";
import * as konark from "@/lib/stories/konark";
import * as daulatabad from "@/lib/stories/daulatabad";
import * as hawa from "@/lib/stories/hawa-mahal";
import * as hampi from "@/lib/stories/hampi";
import { readLean } from "@/lib/stories/taj-mahal";
test("place and fact ids are unique", () => {
  expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length);
  for (const p of PLACES) expect(new Set(p.facts.map((f) => f.id)).size).toBe(p.facts.length);
});
test("a place marked ready has a scene to open", () => {
  for (const p of PLACES.filter((p) => p.ready)) expect(existsSync(`app${pathOf(p)}/page.tsx`)).toBe(true);
});
test("an unknown place is not found", () => expect(findPlace("atlantis")).toBeUndefined());
test("every place has its facts in every language, and where there is a question the last words of a right answer", () => {
  for (const p of PLACES) for (const [l, c] of Object.entries(CONTENT)) if (shown(p, l as keyof typeof CONTENT)) {
    const words = c[p.id as StoryId];
    expect(Object.keys(words.facts).sort()).toEqual(p.facts.map((f) => f.id).sort());
    expect(words.lines).toMatchObject(p.question ? { arrive: expect.any(String), yes: expect.any(String), hint: expect.any(String) } : {});
  }
});
test("the English facts are the ones we have a source for", () => {
  for (const p of PLACES) for (const f of p.facts) expect((en[p.id as StoryId].facts as Record<string, string>)[f.id]).toBe(f.text);
});
test("Konark: the sun stops on wide spokes, and the right time is always offered", () => {
  for (let h = 6; h <= 18; h += 0.1) {
    const at = konark.nearestSpoke(h);
    expect(at % 3).toBe(0);
    expect(konark.choices(at)).toContain(at);
    expect(new Set(konark.choices(at).map((c) => konark.hourText(c, en.konark.ui))).size).toBe(3);
  }
});
test("Konark: a time is understood in the visitor's words", () => {
  for (const [words, hour] of [["It is nine o'clock", 9], ["नौ बजे", 9], ["तीन बजे हैं", 3], ["दोपहर के बारह", 12], ["ନଅଟା", 9], ["ତିନିଟା ବାଜିଛି", 3], ["୯ଟା", 9], ["3 pm", 3], ["9:00", 9], ["साढ़े 7 बजे", 7.5], ["9am", 9], ["3pm", 3], ["9 a.m.", 9], ["9:00am", 9], ["nau baje", 9], ["do baje", 2], ["tinita bajichi", 3], ["Is it nine?", 9], ["I think it's nine", 9], ["दोपहर के तीन बजे", 3], ["half past nine", 9.5], ["डेढ़ बजे", 1.5], ["क्या नौ बजे हैं?", 9], ["noon", 12], ["ବାରଟା", 12]] as const)
    expect(konark.readHour(words), words).toBe(hour);
  for (const words of ["Why is it round?", "nine or three", "मुझे नहीं पता", "who are you", "What is the height of the temple?", "Is this one real?", "Why three hours?", "Do seven horses pull it?", "दोस्त, यह पहिया किसने बनाया?", "मेरे विचार से यह सुंदर है", "ଗୋଟିଏ ପ୍ରଶ୍ନ ଅଛି", "It has 24 wheels", "What happens at nine o'clock?"]) expect(konark.readHour(words), words).toBeNull();
  expect(konark.sameTime(3, 15)).toBe(true);
  expect(konark.sameTime(9, 15)).toBe(false);
  // The wrong half of the day is a wrong answer, but only when it is said.
  for (const [words, hour] of [["6 in the evening", 6], ["6 p.m.", 6], ["शाम छह बजे", 6], ["மாலை ஆறு மணி", 6], ["సాయంత్రం ఆరు గంటలు", 6], ["6 am", 18], ["सुबह 6 बजे", 18], ["காலையில ஆறு மணி", 18], ["ఉదయం ఆరు", 18], ["9 at night", 9], ["रात 12", 12], ["రాత్రి పన్నెండు గంటలు", 12], ["பிற்பகல் ஒன்பது மணி", 9], ["முற்பகல் மூணு மணி", 15]] as const) expect(konark.wrongHalf(words, hour), words).toBe(true);
  for (const [words, hour] of [["6", 6], ["six o'clock", 18], ["6am", 6], ["6 in the evening", 18], ["शाम छह बजे", 18], ["दोपहर के 3 बजे", 15], ["12 noon", 12], ["I am sure it is 6 am", 6]] as const) expect(konark.wrongHalf(words, hour), words).toBe(false);
});
test("every monument links to Street View, or to Google Maps where there is none. A dance or an instrument has no single place", () => {
  for (const p of PLACES) {
    if (p.world !== "monuments") { expect(mapsLink(p)).toBeUndefined(); continue; }
    const u = new URL(mapsLink(p)!);
    expect(u.origin).toBe("https://www.google.com");
    expect(u.pathname).toBe(p.street ? "/maps/@" : "/maps/search/");
    if (p.street) expect([u.searchParams.get("map_action"), u.searchParams.get("viewpoint")]).toEqual(["pano", `${p.street.lat},${p.street.lng}`]);
    else expect(u.searchParams.get("query")).toBe(p.mapsQuery);
  }
});
test("Daulatabad: left and right are understood in many languages", () => {
  const say = {
    left: ["Left.", "go left", "Shall we go left?", "बाएँ", "बाएं चलो", "बाईं तरफ़", "लेफ्ट", "उल्टे हाथ", "डावीकडे", "डावीकडे जाऊया.", "ఎడమ", "ಎಡಕ್ಕೆ", "ବାମ", "বাম দিকে", "ડાબી બાજુ", "ਖੱਬੇ", "இடது", "ഇടത്", "bats on the right, so left", "right, no, left", "there are worn steps on the left, so go left", "Not right. Left.", "no, not right, left", "नहीं, बाएँ", "दाएँ नहीं बाएँ", "नाही, डावीकडे", "you are right, go left"],
    right: ["Right!", "the right one", "दाएँ", "दाएं", "दाहिने चलो", "राइट", "सीधे हाथ", "उजवीकडे", "उजव्या बाजूला", "కుడి", "ಬಲಕ್ಕೆ", "ଡାହାଣ", "ডান দিকে", "જમણી બાજુ", "ਸੱਜੇ", "வலது", "വലത്", "there is light on the right, so right", "I feel air on the right so go right", "go towards the light on the right", "हवा दाईं तरफ़ है, दाएँ चलो", "don't go left, go right"],
  };
  for (const [way, list] of Object.entries(say)) for (const w of list) expect(daulatabad.readTurn(w), w).toBe(way);
  for (const w of ["", "left or right?", "बाएँ या दाएँ?", "डावीकडे की उजवीकडे?", "not left", "What is on the left?", "why right", "the bats are on the right", "that's right", "सीधे चलो", "who are you", "I am scared", "बाएँ नहीं", "You are right, it is dark", "that is right", "I'm right here", "right behind you", "right now", "bats on the right, don't go right"]) expect(daulatabad.readTurn(w), w).toBeNull();
  for (const w of ["Which way should I go?", "which way?", "left or right?", "किधर जाऊँ?", "कहाँ जाऊँ?", "कुठे जाऊ?", "बाएँ या दाएँ?"]) expect(daulatabad.asksWay(w), w).toBe(true);
  for (const w of ["Who built this?", "Where are we?", "I am scared"]) expect(daulatabad.asksWay(w), w).toBe(false);
});
test("Daulatabad: each clue points the way the route goes", () => {
  // A clue names one side. Only the bats are a warning, so that turn goes the other way.
  daulatabad.ROUTE.forEach((way, i) => {
    const line = en.daulatabad.lines[`clue${i + 1}` as "clue1"], side = /left/.test(line) ? "left" : "right";
    expect(/bats/.test(line) ? (side === "left" ? "right" : "left") : side).toBe(way);
  });
});
test("Hawa Mahal: small and big windows are understood", () => {
  for (const w of ["small", "open the small windows", "छोटी खिड़कियाँ खोलो", "chhoti wali", "not the big one, the small ones", "बड़ी नहीं, छोटी", "लहान"]) expect(hawa.readWindow(w), w).toBe("small");
  for (const w of ["the big one", "open the huge window", "बड़ी खिड़की खोलो", "badi", "मोठी खिडकी"]) expect(hawa.readWindow(w), w).toBe("big");
  for (const w of ["", "open the windows", "small or big?", "why so small?", "who are you", "छोटी या बड़ी?", "not the big one"]) expect(hawa.readWindow(w), w).toBeNull();
});
test("Hampi: column numbers are understood, and nothing else is taken for them", () => {
  for (const [w, notes] of [["two, four, one", [1, 3, 0]], ["2 4 1", [1, 3, 0]], ["241", [1, 3, 0]], ["दो चार एक", [1, 3, 0]], ["ಎರಡು ನಾಲ್ಕು ಒಂದು", [1, 3, 0]], ["Three.", [2]]] as const) expect(hampi.readNotes(w), w).toEqual(notes);
  for (const w of ["", "how do they sing", "one of these is thick", "why are there five columns", "9"]) expect(hampi.readNotes(w), w).toBeNull();
  expect(hampi.TUNE.every((n) => n in hampi.COLUMNS)).toBe(true);
});
test("Hawa Mahal: asking how many windows there are does not open them", () => {
  expect(hawa.readWindow("छोटी खिड़कियाँ कितनी हैं?")).toBeNull();
  expect(hawa.readWindow("छोटी खिड़कियाँ खोलो")).toBe("small");
});
test("Konark: a time is understood in Tamil and Telugu, with any ending", () => {
  for (const [words, hour] of [
    ["ஒன்பது மணி", 9], ["ஒம்போது மணி ஆச்சு", 9], ["ஒன்பது மணியாச்சு", 9], ["இப்ப மூணு மணி", 3], ["மணி ஆறு", 6], ["பன்னெண்டு மணி", 12], ["மதியம்", 12], ["மதியம் மூணு மணி", 3], ["ஒரு மணி", 1], ["ஒரு ஒன்பது மணி இருக்கும்", 9],
    ["ஒன்பதரை மணி", 9.5], ["ஒன்றரை", 1.5], ["ஒன்பதுதான்", 9], ["ஒன்பது மணின்னு நினைக்கிறேன்", 9], ["௯ மணி", 9], ["9 மணி", 9], ["9மணிக்கு", 9], ["காலைல ஆறு மணி", 6], ["onbathu mani", 9],
    ["తొమ్మిది గంటలు", 9], ["తొమ్మిది", 9], ["తొమ్మిదయింది", 9], ["తొమ్మిదైంది", 9], ["మూడు గంటలైంది", 3], ["మధ్యాహ్నం మూడు గంటలకు", 3], ["మధ్యాహ్నం", 12], ["ఒంటి గంట", 1], ["ఒంటిగంట", 1], ["పన్నెండు గంటలు అయింది", 12],
    ["తొమ్మిదిన్నర", 9.5], ["మూడున్నర", 3.5], ["ఒకటిన్నర", 1.5], ["ఆరింటికి", 6], ["ఉదయం ఆరు గంటలు", 6], ["౯ గంటలు", 9], ["9 గంటలు అనుకుంటున్నాను", 9], ["tommidi gantalu", 9],
  ] as const) expect(konark.readHour(words), words).toBe(hour);
  for (const words of ["இத யாரு கட்டினாங்க?", "ஏன் மூணு மணி?", "எத்தனை மணி?", "மூணு மணி நேரம்", "ஒரு கேள்வி இருக்கு", "ஒன்பதா மூணா", "எனக்கு தெரியாது", "ఇది ఎవరు కట్టారు?", "ఎన్ని గంటలు?", "ఒక ప్రశ్న ఉంది", "మూడా తొమ్మిదా", "నాకు తెలియదు", "ఏడు గుర్రాలు ఉన్నాయి"]) expect(konark.readHour(words), words).toBeNull();
});
test("Daulatabad: left and right in Tamil and Telugu, with endings, no and questions", () => {
  const say = {
    left: ["இடது பக்கம்", "இடதுபக்கம் போகலாம்", "இடதுபுறம்", "இடப்பக்கம்", "லெஃப்ட்", "இடது பக்கமா போங்க", "வலது இல்ல, இடது", "வலது பக்கம் போக வேண்டாம், இடது", "வௌவால் வலது பக்கம் இருக்கு, இடது பக்கம் போலாம்", "ఎడమవైపు", "ఎడమ వైపుకు వెళ్దాం", "ఎడమకి", "లెఫ్ట్", "కుడి కాదు, ఎడమ", "కుడి వైపు వద్దు, ఎడమ వైపు", "గబ్బిలాలు కుడివైపు ఉన్నాయి, ఎడమకి వెళ్దాం", "edama vaipu"],
    right: ["வலது பக்கம்", "வலதுபுறமா போலாம்", "வலப்பக்கம்", "ரைட்", "காத்து வலது பக்கம் வருது, அதனால வலது", "இடது பக்கம் போகாதீங்க, வலது பக்கம்", "కుడివైపు", "కుడి వైపుకి పోదాం", "కుడికి", "రైట్", "ఎడమ వద్దు, కుడి", "గాలి కుడి నుంచి వస్తోంది, కుడికి వెళ్దాం", "kudi vaipu"],
  };
  for (const [way, list] of Object.entries(say)) for (const w of list) expect(daulatabad.readTurn(w), w).toBe(way);
  for (const w of ["இடதா வலதா?", "இடது பக்கமா அல்லது வலது பக்கமா?", "இடதா இல்ல வலதா?", "இடது பக்கம் வேண்டாம்", "இடது பக்கம் போக வேண்டாம்", "வலது பக்கம் என்ன இருக்கு?", "வௌவால் வலது பக்கம் இருக்கு", "எனக்கு பயமா இருக்கு", "ఎడమా కుడా?", "ఎడమ వైపా కుడి వైపా?", "ఎడమ లేదా కుడి?", "ఎడమ వద్దు", "ఎడమ వైపు వెళ్లొద్దు", "కుడివైపు ఏముంది? ఏంటి అది?", "గబ్బిలాలు కుడి వైపు ఉన్నాయి", "భయంగా ఉంది"]) expect(daulatabad.readTurn(w), w).toBeNull();
  for (const w of ["எந்தப் பக்கம் போகணும்?", "எந்த பக்கம்?", "எங்க போகணும்?", "இடதா வலதா?", "எனக்கு உதவி பண்ணுங்க", "ఏ వైపు వెళ్లాలి?", "ఎటు వెళ్దాం?", "ఎడమా కుడా?", "ఎడమ లేదా కుడి?", "ఎక్కడికి వెళ్లాలి?", "సాయం చెయ్యి"]) expect(daulatabad.asksWay(w), w).toBe(true);
  for (const w of ["இதை யாரு கட்டினாங்க?", "நாம எங்க இருக்கோம்?", "பயமா இருக்கு", "ఇది ఎవరు కట్టారు?", "మనం ఎక్కడ ఉన్నాం?", "ఇది ఎటువంటి కోట?"]) expect(daulatabad.asksWay(w), w).toBe(false);
});
test("Hawa Mahal and Hampi: sizes and numbers in Tamil and Telugu", () => {
  for (const w of ["சின்ன ஜன்னல்", "சின்னது", "சின்னதா இருக்கிறத திறங்க", "சிறிய ஜன்னல்களை திற", "பெரிசு வேண்டாம், சின்னது", "చిన్న కిటికీలు తెరువు", "చిన్నవి", "పెద్దది కాదు, చిన్నవి"]) expect(hawa.readWindow(w), w).toBe("small");
  for (const w of ["பெரிய ஜன்னல்", "பெருசு", "பெரியதை திறங்க", "పెద్ద కిటికీ", "పెద్దది తెరువు"]) expect(hawa.readWindow(w), w).toBe("big");
  for (const w of ["சின்னதா பெருசா?", "சின்னது ஏன்?", "பெரிசு வேண்டாம்", "எத்தனை சின்ன ஜன்னல்?", "చిన్నదా పెద్దదా?", "చిన్నవి ఎన్ని ఉన్నాయి?", "పెద్దది వద్దు"]) expect(hawa.readWindow(w), w).toBeNull();
  for (const w of ["ரெண்டு, நாலு, ஒண்ணு", "இரண்டு நான்கு ஒன்று", "ரெண்டு அப்புறம் நாலு அப்புறம் ஒண்ணு", "௨௪௧", "రెండు, నాలుగు, ఒకటి", "రెండో నాలుగో ఒకటో", "రెండు తర్వాత నాలుగు తర్వాత ఒకటి", "౨ ౪ ౧"]) expect(hampi.readNotes(w), w).toEqual([1, 3, 0]);
  for (const w of ["மூணு", "மூன்று", "మూడు"]) expect(hampi.readNotes(w), w).toEqual([2]);
  for (const w of ["ஒண்ணு தடிமனா இருக்கு", "ஏன் அஞ்சு தூண்?", "ఒకటి లావుగా ఉంది", "ఐదు ఎందుకు?"]) expect(hampi.readNotes(w), w).toBeNull();
});

test("Hawa Mahal hears that the big window should be shut", async () => {
  const { readShut } = await import("@/lib/stories/hawa-mahal");
  for (const w of ["shut the big window", "close it", "बड़ी खिड़की बंद करो", "பெரிய ஜன்னலை மூடுங்க", "పెద్ద కిటికీ మూసేయి"]) expect(readShut(w), w).toBe(true);
  for (const w of ["why is it hot", "open the small ones", "don't shut it", "ஏன் மூடணும்", "பெரிய ஜன்னல்"]) expect(readShut(w), w).toBe(false);
  expect(konark.readHour("முற்பகல் ஒன்பது மணி")).toBe(9); expect(konark.readHour("பகல் பன்னிரண்டு")).toBe(12);
});
test("Kannada at the places: the time, left and right, windows and notes", async () => {
  const { readShut, readWindow } = await import("@/lib/stories/hawa-mahal"), { asksWay, readTurn } = await import("@/lib/stories/daulatabad");
  for (const [w, h] of [["ಒಂಬತ್ತು ಗಂಟೆ", 9], ["ಬೆಳಿಗ್ಗೆ ಒಂಬತ್ತು ಗಂಟೆ ಅನ್ಸುತ್ತೆ", 9], ["ಈಗ ಮೂರು ಗಂಟೆ", 3], ["ಮಧ್ಯಾಹ್ನ ಹನ್ನೆರಡು", 12], ["ಮಧ್ಯಾಹ್ನ", 12], ["ಒಂಬತ್ತೂವರೆ", 9.5], ["ಒಂದೂವರೆ", 1.5], ["ಒಂದು ಗಂಟೆ", 1], ["೯ ಗಂಟೆ", 9], ["ಸಂಜೆ ಆರು ಗಂಟೆಯಾಗಿದೆ", 6]] as const) expect(konark.readHour(w), w).toBe(h);
  for (const w of ["ಈ ಚಕ್ರ ಯಾರು ಮಾಡಿದ್ದು", "ಸಮಯ ಎಷ್ಟು", "ಗೊತ್ತಿಲ್ಲ"]) expect(konark.readHour(w), w).toBeNull();
  expect(konark.wrongHalf("ಸಂಜೆ ಆರು ಗಂಟೆ", 6)).toBe(true); expect(konark.wrongHalf("ಬೆಳಿಗ್ಗೆ ಆರು", 6)).toBe(false); expect(konark.wrongHalf("ರಾತ್ರಿ ಹನ್ನೆರಡು", 12)).toBe(true);
  for (const w of ["ಎಡ", "ಎಡಕ್ಕೆ ಹೋಗೋಣ", "ಎಡಗಡೆಗೆ", "ಬಲ ಬೇಡ, ಎಡ", "ಬಾವಲಿ ಬಲಗಡೆ ಇದೆ, ಎಡಕ್ಕೆ ಹೋಗೋಣ"]) expect(readTurn(w), w).toBe("left");
  for (const w of ["ಬಲ", "ಬಲಕ್ಕೆ ತಿರುಗು", "ಬಲಗಡೆ"]) expect(readTurn(w), w).toBe("right");
  for (const w of ["ಬಾವಲಿ ಬಲಗಡೆ ಇದೆ", "ಎಡಕ್ಕಾ ಬಲಕ್ಕಾ", "ಯಾವ ಕಡೆ"]) expect(readTurn(w), w).toBeNull();
  for (const w of ["ಯಾವ ಕಡೆ ಹೋಗಬೇಕು?", "ಎಡಕ್ಕಾ ಬಲಕ್ಕಾ?"]) expect(asksWay(w), w).toBe(true);
  expect(readWindow("ಚಿಕ್ಕ ಕಿಟಕಿಗಳನ್ನು ತೆರೆ")).toBe("small"); expect(readWindow("ದೊಡ್ಡದು")).toBe("big"); expect(readShut("ಕಿಟಕಿ ಮುಚ್ಚು")).toBe(true); expect(readShut("ಮುಚ್ಚಬೇಡ")).toBe(false);
  expect(hampi.readNotes("ಎರಡು, ನಾಲ್ಕು, ಮತ್ತೆ ಒಂದು")).toEqual([1, 3, 0]);
});
test("questions and refusals are not taken for choices", async () => {
  const { readShut, readWindow } = await import("@/lib/stories/hawa-mahal"), { asksWay, readTurn } = await import("@/lib/stories/daulatabad");
  for (const w of ["ಎಡ ಅಥವಾ ಬಲ?", "ಎಡಕ್ಕೋ ಬಲಕ್ಕೋ ಗೊತ್ತಿಲ್ಲ", "ಎಡಗಡೆ ಹೋದರೆ ಏನಾಗುತ್ತೆ?", "ಬಲಗಡೆ ಏನಿದೆ"]) expect(readTurn(w), w).toBeNull();
  for (const w of ["ಸುಳಿವು ಕೊಡು", "ಮತ್ತೆ ಹೇಳು", "ಎಡ ಅಥವಾ ಬಲ?"]) expect(asksWay(w), w).toBe(true);
  expect(readTurn("ಎಡದ ಕಡೆ")).toBe("left"); expect(readTurn("ಬಲಗೈ ಕಡೆ")).toBe("right");
  for (const w of ["ಚಿಕ್ಕ ಅಥವಾ ದೊಡ್ಡ", "ದೊಡ್ಡ ಕಿಟಕಿ ಯಾಕಿದೆ"]) expect(readWindow(w), w).toBeNull();
  for (const w of ["ಚಿಕ್ಕ ಕಿಟಕಿ ಎಲ್ಲ ತೆರೆ", "ಸಣ್ಣ ಕಿಟಕಿಗಳನ್ನೆಲ್ಲ ತೆರೆ"]) expect(readWindow(w), w).toBe("small");
  for (const w of ["ಮುಚ್ಚು, ಯಾರೂ ನೋಡಬಾರದು", "ಕ್ಲೋಸ್ ಮಾಡು", "ಬಂದ್ ಮಾಡು"]) expect(readShut(w), w).toBe(true);
  for (const w of ["ಮುಚ್ಚಲ್ಲ", "ಮುಚ್ಚಬೇಡ"]) expect(readShut(w), w).toBe(false);
  for (const w of ["not 9 o'clock", "it is not nine o'clock", "नौ बजे नहीं", "ಒಂಬತ್ತು ಗಂಟೆ ಅಲ್ಲ", "ஒன்பது மணி இல்லை", "తొమ్మిది గంటలు కాదు"]) expect(konark.readHour(w), w).toBeNull();
  for (const w of ["I am not sure, maybe 9 o'clock", "9 o'clock, isn't it", "ಮುಂಜಾನೆ ಒಂಬತ್ತು", "ಒಂಬತ್ತು ಇರಬೇಕು", "ಒಂಬತ್ ಗಂಟೆ"]) expect(konark.readHour(w), w).toBe(9);
  expect(konark.readHour("ಮಧ್ಯಾಹ್ನದ ಮೂರು")).toBe(3); expect(hampi.readNotes("ಎರಡು ನಾಕು ಒಂದು")).toEqual([1, 3, 0]); expect(hampi.readNotes("ಐದನೇ ಕಂಬ ತಟ್ಟು")).toEqual([4]);
});
test("Taj Mahal: how the towers should stand, in five languages", () => {
  const say = {
    in: ["in", "In.", "lean in", "Lean in!", "make them lean in", "inward", "inside", "lean them towards the inside", "not out, in", "let's try in", "I think they should lean in please", "अंदर", "अंदर झुकाओ", "मीनारें अंदर की तरफ़ झुकाओ", "अन्दर", "andar jhukao", "बाहर नहीं, अंदर", "உள்ளே", "உள்பக்கம் சாய்க்கலாம்", "లోపలికి వంచు", "లోపల", "ಒಳಗೆ", "ಒಳಗಡೆ ಬಾಗಿಸು"],
    straight: ["straight", "keep them straight", "stand them up straight", "upright", "not in, straight", "सीधा", "सीधा रखो", "सीधी मीनारें", "seedha rakho", "அது நேரா இருக்கட்டும்", "நேராக", "నిటారుగా", "నేరుగా ఉంచు", "ನೇರವಾಗಿ", "ನೆಟ್ಟಗೆ ಇರಲಿ"],
    out: ["out", "lean out", "lean outward", "outwards", "outside", "tilt them out", "not in, out", "don't lean in, lean out", "the towers should lean to the outside", "बाहर", "बाहर झुकाओ", "बाहर की ओर", "bahar", "अंदर नहीं, बाहर", "வெளியே", "வெளிப்பக்கம்", "உள்ளே வேண்டாம், வெளியே", "బయటకి", "బయటికి వంచు", "లోపలికి వద్దు, బయటికి", "ಹೊರಗೆ", "ಹೊರಗಡೆ", "ಒಳಗೆ ಬೇಡ, ಹೊರಗೆ"],
  };
  for (const [way, list] of Object.entries(say)) for (const w of list) expect(readLean(w), w).toBe(way);
  for (const w of ["", "in the morning", "I live in Agra", "we were in Delhi", "come in", "find out", "I ran out of time", "the towers fell in the river", "lean in the morning", "straight away", "go straight home", "in or out?", "lean in or lean out", "what is inside?", "why should they lean out?", "not in", "not straight", "don't lean out", "can we go inside", "who built it",
    "अंदर या बाहर?", "अंदर क्या है?", "अंदर चलें", "चलो बाहर चलते हैं", "मैं बाहर हूँ", "सीधे चलो", "अंदर नहीं", "बाहर मत झुकाओ", "क्या सीधा रखना है", "உள்ளேயா வெளியேயா?", "உள்ளே என்ன இருக்கு?", "உள்ளே போகலாம்", "வெளியே வேண்டாம்", "வெளிச்சம்", "நேரம் என்ன", "లోపలా బయటా?", "లోపల ఏముంది ఏంటి?", "లోపలికి వెళ్దాం", "బయటికి వద్దు", "ಒಳಗೆ ಅಥವಾ ಹೊರಗೆ?", "ಒಳಗೆ ಏನಿದೆ?", "ಒಳಗೆ ಹೋಗೋಣ", "ಹೊರಗೆ ಬೇಡ", "ಒಳ್ಳೆಯದು"]) expect(readLean(w), w).toBeNull();
});
test("Taj Mahal: how the towers should stand, in the six newest languages", () => {
  const say = {
    in: ["आत झुकव", "आतल्या बाजूला", "ভেতরে", "ভিতরে হেলাও", "અંદર નમાવ", "અંદરની બાજુ", "അകത്തേക്ക്", "ഉള്ളിലേക്ക്", "ਅੰਦਰ ਝੁਕਾ", "ਅੰਦਰ ਵੱਲ", "ଭିତରକୁ", "ଭିତର ପଟକୁ"],
    straight: ["सरळ ठेव", "সোজা", "সোজা রাখো", "સીધા રાખ", "നേരെ", "ਸਿੱਧੇ ਰੱਖ", "ସିଧା", "ସିଧା ରଖ"],
    out: ["बाहेर झुकव", "बाहेरच्या बाजूला", "आत नको, बाहेर", "বাইরে", "বাইরের দিকে হেলাও", "બહાર નમાવ", "બહારની બાજુ", "പുറത്തേക്ക്", "പുറത്തേക്ക് ചരിക്കാം", "ਬਾਹਰ ਝੁਕਾ", "ਅੰਦਰ ਨਹੀਂ, ਬਾਹਰ", "ବାହାରକୁ", "ଭିତରକୁ ନୁହେଁ, ବାହାରକୁ"],
  };
  for (const [way, list] of Object.entries(say)) for (const w of list) expect(readLean(w), w).toBe(way);
  for (const w of ["आत जाऊया", "आत काय आहे?", "बाहेर नको", "ভেতরে যাই", "ভেতরে কী আছে?", "અંદર જઈએ", "અંદર શું છે?", "അകത്തേക്ക് പോകാം", "ਅੰਦਰ ਚੱਲੀਏ", "ਅੰਦਰ ਕੀ ਹੈ?", "ଭିତରକୁ ଯିବା", "ବାହାରକୁ ନୁହେଁ"]) expect(readLean(w), w).toBeNull();
});
test("Taj Mahal: in every language the three buttons say what they do, and only the right answer to tap is right", () => {
  for (const l of Object.keys(CONTENT) as Language[]) {
    const { ui, lines, heard } = CONTENT[l]!["taj-mahal"], p = findPlace("taj-mahal")!;
    for (const way of ["in", "straight", "out"] as const) expect(readLean(ui[way]), ui[way]).toBe(way);
    expect(mockReply(p, l, ui.yes, "after").understood, ui.yes).toBe("yes");
    for (const w of [ui.strong, ui.pretty, lines.safe]) expect(mockReply(p, l, w, "after").understood, w).toBe("no");
    const has = (s: string) => heard.reason.some((w: string) => s.includes(w));
    expect(has(lines.yes), lines.yes).toBe(true);
    for (const s of [lines.why, lines.hint, lines.close, lines.choose]) expect(has(s), s).toBe(false); // no line gives it away
  }
});
