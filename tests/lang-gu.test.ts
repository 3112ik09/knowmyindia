// What a visitor says in Gujarati: on the map, at each place, and in practice mode.
import { expect, test } from "vitest";
import { plainMap } from "@/lib/map-talk";
import { mockReply } from "@/lib/guide";
import { findPlace } from "@/lib/places";
import { asksWay, readTurn } from "@/lib/stories/daulatabad";
import { readNotes } from "@/lib/stories/hampi";
import { readShut, readWindow } from "@/lib/stories/hawa-mahal";
import { readHour, wrongHalf } from "@/lib/stories/konark";

test("Gujarati on the map: yes, no, another, and names with endings", () => {
  const gu = (w: string) => plainMap(w, "gu-IN", "golconda"), to = (place: string) => ({ do: "visit", place });
  for (const w of ["હા", "હા, ચાલ", "ઓકે, જઈએ", "ચોક્કસ", "કેમ નહીં?", "કેમ નહીં, જઈએ", "હા, જવું છે"]) expect(gu(w), w).toEqual(to("golconda"));
  for (const w of ["ના", "ના ના", "નહીં", "ના, બીજે ક્યાંક", "બીજી જગ્યાએ જઈએ", "નથી જવું", "નેક્સ્ટ"]) expect(gu(w), w).toEqual({ do: "next", place: null });
  for (const [w, place] of [["હમ્પી", "hampi"], ["હંપીમાં જઈએ", "hampi"], ["કોણાર્કના મંદિરે", "konark"], ["સૂર્યમંદિર જઈએ", "konark"], ["જયપુરમાં", "hawa-mahal"], ["હવામહેલ જોવો છે", "hawa-mahal"], ["ગોળ ગુંબજ", "gol-gumbaz"], ["દૌલતાબાદ ચાલ", "daulatabad"]]) expect(gu(w), w).toEqual(to(place));
  for (const w of ["હમ્પી નહીં", "હમ્પી ના જઈએ", "હમ્પી જોઈ લીધું", "હમ્પી પહેલેથી જોયું છે", "હમ્પી ક્યાં છે?", "હમ્પીમાં શું છે?", "હમ્પી કેટલું દૂર છે", "કેમ?", "ખબર નથી"]) expect(gu(w), w).toBeNull();
});
test("Gujarati at Konark: the time", () => {
  for (const [w, h] of [["નવ વાગ્યા", 9], ["નવ", 9], ["સવારના નવ વાગ્યે", 9], ["મને લાગે છે કે નવ વાગ્યા છે", 9], ["લગભગ નવેક વાગ્યા હશે", 9], ["છ વાગ્યા છે", 6], ["છ", 6], ["બપોરના ત્રણ", 3], ["બપોર", 12], ["બાર વાગ્યા", 12], ["એક વાગ્યો", 1], ["સાડા નવ", 9.5], ["સાડા ત્રણ વાગ્યા", 3.5], ["દોઢ વાગ્યો", 1.5], ["અઢી", 2.5], ["અઢી વાગ્યા છે", 2.5], ["૯ વાગ્યા", 9], ["9 વાગ્યા", 9]] as const) expect(readHour(w), w).toBe(h);
  for (const w of ["કેટલા વાગ્યા?", "સમય શું છે", "ત્રણ કલાક", "નવ નથી વાગ્યા", "નવ કે ત્રણ", "એક સવાલ છે", "સાત ઘોડા છે", "ખબર નથી", "છે"]) expect(readHour(w), w).toBeNull();
  for (const [w, h, wrong] of [["સાંજના છ વાગ્યા", 6, true], ["સવારે છ", 18, true], ["રાતના બાર", 12, true], ["સવારે છ", 6, false], ["બપોરના બાર", 12, false], ["છ વાગ્યા", 18, false]] as const) expect(wrongHalf(w, h), w).toBe(wrong);
});
test("Gujarati at Daulatabad: left and right, with no and questions", () => {
  for (const w of ["ડાબે", "ડાબી બાજુ", "ડાબી તરફ ચાલ", "ડાબા હાથે", "લેફ્ટ", "જમણે નહીં, ડાબે", "ના, ડાબે", "જમણી બાજુ ના જા, ડાબી બાજુ જા", "ચામાચીડિયાં જમણી બાજુ છે, એટલે ડાબે જઈએ"]) expect(readTurn(w), w).toBe("left");
  for (const w of ["જમણે", "જમણી બાજુ જઈએ", "રાઇટ", "હવા જમણી બાજુથી આવે છે, એટલે જમણે", "ડાબે નહીં, જમણે"]) expect(readTurn(w), w).toBe("right");
  for (const w of ["ડાબે કે જમણે?", "ડાબી બાજુ નહીં", "ડાબી બાજુ જવું નથી", "ડાબી બાજુ શું છે?", "ચામાચીડિયાં જમણી બાજુ છે", "ચામાચીડિયાં તો જમણી બાજુ છે", "મને બીક લાગે છે"]) expect(readTurn(w), w).toBeNull();
  for (const w of ["કઈ બાજુ?", "ક્યાં જઈએ?", "ડાબે કે જમણે?", "ડાબી બાજુ કે જમણી બાજુ?", "મદદ કર", "સંકેત આપ", "ફરી કહે"]) expect(asksWay(w), w).toBe(true);
  for (const w of ["આ કોણે બંધાવ્યું?", "આપણે ક્યાં છીએ?", "અંધારું છે"]) expect(asksWay(w), w).toBe(false);
});
test("Gujarati at Hawa Mahal and Hampi: windows and notes", () => {
  for (const w of ["નાની બારીઓ ખોલ", "નાની", "મોટી નહીં, નાની"]) expect(readWindow(w), w).toBe("small");
  for (const w of ["મોટી બારી", "મોટીવાળી ખોલ"]) expect(readWindow(w), w).toBe("big");
  for (const w of ["નાની કે મોટી?", "નાની બારીઓ કેટલી છે?", "નાની કેમ?", "મોટી ના ખોલ"]) expect(readWindow(w), w).toBeNull();
  for (const w of ["બંધ કર", "મોટી બારી બંધ કરી દે", "બારી વાસી દે", "બંધ કર, કોઈ જુએ છે"]) expect(readShut(w), w).toBe(true);
  for (const w of ["બંધ ના કર", "બંધ કેમ કરું?", "રાજાએ બંધાવ્યું"]) expect(readShut(w), w).toBe(false);
  for (const w of ["બે ચાર એક", "બે, પછી ચાર, પછી એક", "પહેલા બે, પછી ચાર ને એક", "બીજો, ચોથો, પહેલો", "૨ ૪ ૧"]) expect(readNotes(w), w).toEqual([1, 3, 0]);
  for (const w of ["એક જાડો છે", "પાંચ કેમ છે?"]) expect(readNotes(w), w).toBeNull();
});
test("Gujarati in practice mode: right and wrong at every place", () => {
  const ok = (id: string, w: string) => mockReply(findPlace(id)!, "gu-IN", w, "after").understood;
  for (const [id, w] of [["golconda", "ગુંબજને અથડાઈને અવાજ પાછો આવે"], ["gol-gumbaz", "ગોળ દીવાલની સાથે સાથે"], ["konark", "સૂરજ ખસે એટલે પડછાયો ખસે"], ["daulatabad", "દુશ્મન ભૂલા પડી જાય"], ["hawa-mahal", "હવા આવે અને કોઈ જોઈ ન શકે"], ["hawa-mahal", "ઠંડક રહે ને આપણે દેખાઈએ નહીં"], ["hampi", "કોઈ જાડો છે, કોઈ પાતળો"]]) expect(ok(id, w), w).toBe("yes");
  for (const [id, w] of [["golconda", "આપણે જોરથી તાળી પાડી"], ["gol-gumbaz", "આ ગોળ ગુંબજ છે"], ["gol-gumbaz", "દીવાલમાં પાઇપ છે"], ["konark", "આ સૂર્ય મંદિર છે"], ["konark", "પૈડું ફરે છે"], ["daulatabad", "રસ્તો નાનો છે"], ["hawa-mahal", "હવા મહેલમાં કોઈ જોઈ ન શકે"], ["hawa-mahal", "ઠંડી હવા જોઈએ"], ["hawa-mahal", "હવા આવે ને સુંદર દેખાય"], ["hampi", "કદાચ અંદર ઘંટડી છે"]]) expect(ok(id, w), w).toBe("no");
});
