// Malayalam: what a visitor says on the map and at the places, and the practice answers.
import { expect, test } from "vitest";
import ml from "@/content/ml.json";
import { mockReply } from "@/lib/guide";
import { plainMap } from "@/lib/map-talk";
import { findPlace } from "@/lib/places";
import { asksWay, readTurn } from "@/lib/stories/daulatabad";
import { readNotes } from "@/lib/stories/hampi";
import { readShut, readWindow } from "@/lib/stories/hawa-mahal";
import { hourText, readHour, wrongHalf } from "@/lib/stories/konark";

const map = (w: string) => plainMap(w, "ml-IN", "golconda"), to = (place: string) => ({ do: "visit", place });
test("Malayalam on the map: yes, no, another, and a name with its ending", () => {
  for (const w of ["അതെ", "ശരി, പോകാം!", "ഓക്കെ പോവാം", "പിന്നെന്താ, പോകാം", "എന്തുകൊണ്ട് പോയിക്കൂടാ?", "വൈ നോട്ട്", "നമുക്ക് പോകാം", ml.map.yes]) expect(map(w), w).toEqual(to("golconda"));
  for (const w of ["വേണ്ട", "ഇല്ല, വേറെ സ്ഥലം", "വേറെ എവിടെയെങ്കിലും പോകാം", "വേണ്ട, അടുത്തത്", "പോകണ്ട", ml.map.no]) expect(map(w), w).toEqual({ do: "next", place: null });
  for (const w of ["ഗോൽക്കൊണ്ട", "ഗോൾക്കണ്ട", "ഗോൽക്കൊണ്ടയ്ക്ക് പോകാം"]) expect(map(w), w).toEqual(to("golconda"));
  for (const w of ["ഹംപി", "ഹംപിയിലേക്ക് പോകാം", "ഹമ്പിക്ക് പോവാം", "വിഠല ക്ഷേത്രം"]) expect(map(w), w).toEqual(to("hampi"));
  for (const w of ["ഹവാ മഹലിലേക്ക് പോകാം", "ഹവാ മഹല്\u200d", "ജയ്\u200cപൂരിലേക്ക്"]) expect(map(w), w).toEqual(to("hawa-mahal"));
  for (const w of ["കൊണാര്\u200dക്കിലേക്ക്", "സൂര്യക്ഷേത്രം കാണാം"]) expect(map(w), w).toEqual(to("konark"));
  expect(map("ഗോൾ ഗുംബസിലേക്ക്")).toEqual(to("gol-gumbaz")); expect(map("ദൗലത്താബാദിലേക്ക് പോകാം")).toEqual(to("daulatabad"));
  for (const w of ["ഹംപി വേണ്ട", "ഹംപിയിലേക്ക് പോകണ്ട", "ഹംപി ഞാൻ കണ്ടിട്ടുണ്ട്", "ഹംപി നേരത്തെ കണ്ടതാ", "ഹംപി എവിടെയാ?", "ഹംപി ദൂരെയാണോ?", "എന്തിനാ?", "മനസ്സിലായില്ല", "ശരി അല്ല"]) expect(map(w), w).toBeNull();
});
test("Malayalam at Konark: the time", () => {
  for (const [w, h] of [["ഒമ്പത് മണി", 9], ["ഒമ്പതുമണിക്ക്", 9], ["ഒന്\u200dപത് മണിയായി", 9], ["ഇപ്പോ മൂന്ന് മണി ആയിരിക്കും", 3], ["ഒരു മണി", 1], ["ഒരു ഒമ്പത് മണി", 9], ["ഒമ്പതര", 9.5], ["മൂന്നരമണി", 3.5], ["ഒന്നര", 1.5], ["ഒമ്പത് മുപ്പത്", 9.5], ["ഉച്ച", 12], ["ഉച്ചയ്ക്ക് പന്ത്രണ്ട് മണി", 12], ["ഉച്ച കഴിഞ്ഞ് മൂന്ന്", 3], ["വൈകിട്ട് ആറ് മണി", 6], ["൯ മണി", 9], ["9 മണിയാണെന്ന് തോന്നുന്നു", 9]] as const) expect(readHour(w), w).toBe(h);
  for (const w of ["സമയം എത്രയായി?", "മൂന്ന് മണിക്കൂർ", "ഒമ്പത് മണിയല്ല", "ഒമ്പത് മണി അല്ല", "ഒരു ചോദ്യമുണ്ട്", "ഏഴ് കുതിരകൾ ഉണ്ട്", "ഒമ്പതോ മൂന്നോ", "എനിക്ക് അറിയില്ല"]) expect(readHour(w), w).toBeNull();
  for (let h = 6; h <= 18; h += 1.5) expect(readHour(hourText(h, ml.konark.ui))! % 12, String(h)).toBe(h % 12);
  for (const [w, h] of [["വൈകിട്ട് ആറ് മണി", 6], ["രാവിലെ ആറ് മണി", 18], ["രാത്രി പന്ത്രണ്ട് മണി", 12], ["ഉച്ചയ്ക്ക് ഒമ്പത്", 9]] as const) expect(wrongHalf(w, h), w).toBe(true);
  for (const [w, h] of [["രാവിലെ ആറ് മണി", 6], ["ഉച്ചയ്ക്ക് മൂന്ന് മണി", 15], ["ഉച്ചയ്ക്ക് പന്ത്രണ്ട്", 12], ["ആറ് മണി", 18]] as const) expect(wrongHalf(w, h), w).toBe(false);
});
test("Malayalam at Daulatabad: left and right, no and questions", () => {
  for (const w of ["ഇടത്", "ഇടത്തോട്ട് പോകാം", "ഇടതുവശത്തേക്ക്", "ലെഫ്റ്റ്", "വലതല്ല, ഇടത്", "വലത്തോട്ട് വേണ്ട, ഇടത്തോട്ട്", "വലത്തോട്ട് പോകണ്ട, ഇടത്തോട്ട് പോകാം", "വവ്വാൽ വലത്താണ്, അപ്പോ ഇടത്തോട്ട്", ml.daulatabad.ui.left]) expect(readTurn(w), w).toBe("left");
  for (const w of ["വലത്", "വലത്തോട്ട് തിരിയാം", "വലതുഭാഗത്തേക്ക് പോവാം", "റൈറ്റ്", "ഇടത് അല്ല, വലത്", "കാറ്റ് വലത്തുനിന്നാ, അതുകൊണ്ട് വലത്തോട്ട്", ml.daulatabad.ui.right]) expect(readTurn(w), w).toBe("right");
  for (const w of ["ഇടത്തോട്ടോ വലത്തോട്ടോ?", "ഇടതോ അതോ വലതോ", "ഇടത് അല്ലെങ്കിൽ വലത്", "ഇടതല്ല", "വലത്തോട്ട് പോകണ്ട", "വലത്തോട്ട് പോകരുത്", "ഇടത്തോട്ട് പോകല്ലേ", "വലത്ത് എന്താ?", "വവ്വാൽ വലതുവശത്താണ്", "വലിയ ഇരുട്ടാ", "എനിക്ക് പേടിയാ"]) expect(readTurn(w), w).toBeNull();
  for (const w of ["ഏത് വഴി പോകണം?", "ഏതു ഭാഗത്തേക്കാ?", "എങ്ങോട്ടാ പോകേണ്ടത്?", "ഇടത്തോട്ടോ വലത്തോട്ടോ?", "ഒരു സൂചന താ", "എന്നെ സഹായിക്ക്", "ഒന്നുകൂടി പറയ്"]) expect(asksWay(w), w).toBe(true);
  for (const w of ["ഇത് ആരാ പണിതത്?", "നമ്മൾ എവിടെയാ?", "പേടിയാകുന്നു"]) expect(asksWay(w), w).toBe(false);
});
test("Malayalam at Hawa Mahal and Hampi: windows and notes", () => {
  for (const w of ["ചെറിയ ജനലുകൾ തുറക്ക്", "ചെറുത്", "കൊച്ചു ജനൽ", "വലുത് വേണ്ട, ചെറുത്", "വലുതല്ല, ചെറുത്", "ചെറിയ ജനൽ എല്ലാം തുറക്കാം"]) expect(readWindow(w), w).toBe("small");
  for (const w of ["വലിയ ജനൽ", "വലുത് തുറക്കാം", "വല്യ ജനൽ"]) expect(readWindow(w), w).toBe("big");
  for (const w of ["ചെറുതോ വലുതോ?", "എത്ര ചെറിയ ജനലുണ്ട്?", "വലുത് വേണ്ട", "വലിയ ജനൽ തുറക്കണ്ട", "ചെറുതായി പേടിയുണ്ട്", "ചെറുത് എന്തിനാ"]) expect(readWindow(w), w).toBeNull();
  for (const w of ["അടയ്ക്ക്!", "വലിയ ജനൽ അടയ്ക്കാം", "അടച്ചോ", "ക്ലോസ് ചെയ്യ്", "അടയ്ക്ക്, ആരും കാണരുത്"]) expect(readShut(w), w).toBe(true);
  for (const w of ["അടയ്ക്കണ്ട", "അടയ്ക്കല്ലേ", "അടയ്ക്കരുത്", "അടയ്ക്കണോ?", "എന്തിനാ അടയ്ക്കുന്നത്", "ചെറുത് തുറക്ക്"]) expect(readShut(w), w).toBe(false);
  for (const w of ["രണ്ട്, നാല്, ഒന്ന്", "ആദ്യം രണ്ട്, പിന്നെ നാല്, പിന്നെ ഒന്ന്", "രണ്ടാമത്തെ നാലാമത്തെ ഒന്നാമത്തെ", "൨൪൧"]) expect(readNotes(w), w).toEqual([1, 3, 0]);
  expect(readNotes("മൂന്നാമത്തെ തൂണ്")).toEqual([2]);
  for (const w of ["ഒന്ന് കേൾക്കട്ടെ", "അഞ്ച് തൂണ് എന്തിനാ", "ഒന്നിന് വണ്ണം കൂടുതലാ"]) expect(readNotes(w), w).toBeNull();
});
test("Malayalam practice answers: right and wrong at every place", () => {
  const says = {
    golconda: [["ശബ്ദം തിരിച്ചു വരുന്നതുകൊണ്ട്", ml.golconda.ui.dome], [ml.golconda.ui.louder, ml.golconda.ui.wind, "ഗോൽക്കൊണ്ട മാജിക്കാ"]],
    "gol-gumbaz": [["ഭിത്തിയിലൂടെ ഓടി", ml["gol-gumbaz"].ui.yes], [ml["gol-gumbaz"].ui.middle, ml["gol-gumbaz"].ui.pipe, "ഗോൽ ഗുംബസ് മാജിക്കാ"]],
    konark: [["സൂര്യൻ നീങ്ങുന്നതുകൊണ്ട്", ml.konark.ui.yes], [ml.konark.ui.turns, ml.konark.ui.colour, "സൂര്യക്ഷേത്രം മാജിക്കാ", "സൂര്യന്റെ ക്ഷേത്രം കൊള്ളാം"]],
    daulatabad: [["ശത്രുക്കൾക്ക് വഴി തെറ്റാൻ", ml.daulatabad.ui.yes], [ml.daulatabad.ui.short, ml.daulatabad.ui.cool]],
    "hawa-mahal": [["കാറ്റ് വരും, ആരും കാണുകയുമില്ല", ml["hawa-mahal"].ui.yes], ["കാറ്റ് വരാൻ", "ആരും കാണാതിരിക്കാൻ", "ഹവാ മഹൽ കാണാൻ ഭംഗിയാ", ml["hawa-mahal"].ui.pretty, ml["hawa-mahal"].ui.dust]],
    hampi: [["ഓരോന്നിന്റെയും വണ്ണം വേറെയാ", ml.hampi.ui.yes], [ml.hampi.ui.hollow, ml.hampi.ui.bell]],
  };
  for (const [id, [right, wrong]] of Object.entries(says)) for (const [list, understood] of [[right, "yes"], [wrong, "no"]] as const) for (const w of list) expect(mockReply(findPlace(id)!, "ml-IN", w, "after").understood, w).toBe(understood);
});
