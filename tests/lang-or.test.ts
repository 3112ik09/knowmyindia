// What a visitor says in Odia.
import { expect, test } from "vitest";
import { MAX_LINE } from "@/lib/story";
import { CONTENT } from "@/lib/content";
import { mockReply, sendsOn } from "@/lib/guide";
import { plainMap } from "@/lib/map-talk";
import { PLACES } from "@/lib/places";
import { saysYes } from "@/lib/stories/choice";
import { asksWay, readTurn } from "@/lib/stories/daulatabad";
import { readNotes } from "@/lib/stories/hampi";
import { readShut, readWindow } from "@/lib/stories/hawa-mahal";
import { readHour, wrongHalf } from "@/lib/stories/konark";

const map = (w: string) => plainMap(w, "od-IN", "golconda"), to = (place: string) => ({ do: "visit", place }), next = { do: "next", place: null };
/** The same words with ଡ଼ ଢ଼ ୟ as one letter and as two. */
const both = (w: string) => [w.normalize("NFC"), w.normalize("NFC").replaceAll("\u0b21\u0b3c", "\u0b5c").replaceAll("\u0b22\u0b3c", "\u0b5d").replaceAll("\u0b2f\u0b3c", "\u0b5f")];

test("map: yes", () => { for (const w of ["ହଁ", "ହଁ, ଯିବା", "ହଉ ଚାଲ", "ଠିକ୍ ଅଛି", "ଠିକ ଅଛି, ଯିବା", "ଓକେ", "ନିଶ୍ଚୟ", "କାହିଁକି ନୁହେଁ", "ଚାଲ ଯିବା"]) expect(map(w), w).toEqual(to("golconda")); });
test("map: no, or another place", () => { for (const w of ["ନା", "ନାହିଁ", "ନା, ଯିବାନି", "ନା, ଆଉ ଗୋଟେ", "ଅନ୍ୟ ଜାଗାକୁ ଯିବା", "ଆଉ କେଉଁଠିକି", "ଆଉ ଗୋଟିଏ ଜାଗା ଦେଖାଅ", "ଅନ୍ୟଆଡ଼େ ଚାଲ"]) for (const x of both(w)) expect(map(x), w).toEqual(next); });
test("map: a name with its ending", () => {
  for (const [w, p] of [["ହାମ୍ପି", "hampi"], ["ହାମ୍ପିକୁ ଯିବା", "hampi"], ["କୋଣାର୍କକୁ ଚାଲ", "konark"], ["ସୂର୍ଯ୍ୟ ମନ୍ଦିର ଯିବା", "konark"], ["ହାୱା ମହଲକୁ ଯିବା", "hawa-mahal"], ["ଜୟପୁର", "hawa-mahal"], ["ଗୋଲ ଗମ୍ବୁଜ", "gol-gumbaz"], ["ଗୋଲକୁଣ୍ଡା ଯିବା", "golconda"], ["ଦୌଲତାବାଦକୁ", "daulatabad"]] as const) for (const x of both(w)) expect(map(x), w).toEqual(to(p));
});
test("map: a question, a no and \"already seen\" are not a choice", () => { for (const w of ["ହାମ୍ପି ଦେଖିସାରିଛି", "ହାମ୍ପି ଆଗରୁ ଦେଖିଛି", "ହାମ୍ପି ଯାଇଥିଲି", "ହାମ୍ପି ଯିବାନି", "ହାମ୍ପି ନୁହେଁ", "ହାମ୍ପି କେଉଁଠି?", "ହାମ୍ପିରେ କ'ଣ ଅଛି?", "ହାମ୍ପି ଦୂର କି?", "କାହିଁକି?"]) expect(map(w), w).toBeNull(); });
test("yes and nothing more", () => { for (const w of ["କାହିଁକି", "ନା", "ହଁ, ହେଲେ କାହିଁକି", "ଠିକ୍ ନୁହେଁ", "ତିନି"]) expect(saysYes(w), w).toBe(false); });

test("Konark: every hour, with its endings", () => {
  ["ଗୋଟାଏ ବାଜିଛି", "ଦୁଇଟା", "ତିନିଟା ବାଜିଲା", "ଚାରିଟା", "ପାଞ୍ଚଟା", "ଛଅଟା", "ସାତଟା", "ଆଠଟାରେ", "ନଅଟା ବାଜିଛି", "ଦଶଟା", "ଏଗାରଟା", "ବାରଟା"].forEach((w, i) => expect(readHour(w), w).toBe(i + 1));
  for (const [w, h] of [["ନ'ଟା", 9], ["ନଟା", 9], ["ନ’ଟା ବାଜିଛି", 9], ["ଛ'ଟା", 6], ["ଛଟା", 6], ["ନଅ", 9], ["୯ଟା", 9], ["9ଟା ବାଜିଛି", 9], ["ଏବେ ନଅଟା ବାଜିଲାଣି", 9], ["ମୋତେ ଲାଗୁଛି ତିନିଟା", 3], ["ନଅଟା କି?", 9], ["ଗୋଟେ", 1], ["ମଧ୍ୟାହ୍ନ", 12], ["ଦିନ ବାରଟା", 12], ["ସକାଳ ନଅ", 9], ["ସନ୍ଧ୍ୟା ଛଅଟାବେଳେ", 6]] as const) expect(readHour(w), w).toBe(h);
});
test("Konark: half past", () => { for (const [w, h] of [["ସାଢ଼େ ନଅଟା", 9.5], ["ସାଢ଼େ ନଅ", 9.5], ["ସାଢ଼େନଅଟା", 9.5], ["ସାଢେ ତିନିଟା ବାଜିଛି", 3.5], ["ସାଢ଼େ 7ଟା", 7.5], ["ଦେଢ଼ଟା", 1.5], ["ଦେଢ଼ ଟା", 1.5], ["ଅଢ଼େଇଟା", 2.5]] as const) for (const x of both(w)) expect(readHour(x), w).toBe(h); });
test("Konark: not a time", () => { for (const w of ["କେତେଟା ବାଜିଛି?", "ତିନି ଘଣ୍ଟା କାହିଁକି?", "ତିନି ଘଣ୍ଟା ଲାଗିଲା", "ଗୋଟେ ପ୍ରଶ୍ନ ଅଛି", "ସାତଟି ଘୋଡ଼ା ଅଛି", "ନଅଟା ନୁହେଁ", "ପଉଣେ ନଅଟା", "ସୱା ତିନିଟା", "ନଅ ନା ତିନି", "ମୁଁ ଜାଣିନି"]) expect(readHour(w), w).toBeNull(); });
test("Konark: the wrong half of the day", () => {
  for (const [w, h] of [["ସନ୍ଧ୍ୟା ଛଅଟା", 6], ["ସକାଳ ଛଅଟା", 18], ["ରାତି ବାରଟା", 12], ["ଭୋର ତିନିଟା", 15], ["ଉପରବେଳା ନଅଟା", 9]] as const) expect(wrongHalf(w, h), w).toBe(true);
  for (const [w, h] of [["ସକାଳ ଛଅଟା", 6], ["ସନ୍ଧ୍ୟାରେ ଛଅଟା", 18], ["ଛଅଟା", 18], ["ଉପରବେଳା ତିନିଟା", 15], ["ଦିନ ବାରଟା", 12]] as const) expect(wrongHalf(w, h), w).toBe(false);
});

test("Daulatabad: left", () => { for (const w of ["ବାମ", "ବାଁ", "ବାମ ପଟେ", "ବାମପଟକୁ ଯିବା", "ବାଁପଟେ", "ବାମ ଆଡ଼କୁ ଚାଲ", "ବାମଆଡ଼କୁ", "ଲେଫ୍ଟ", "ଲେଫ୍ଟକୁ", "ଡାହାଣ ନୁହେଁ, ବାମ", "ନା, ବାମ", "ଡାହାଣକୁ ଯିବାନି, ବାମକୁ ଯିବା", "ଡାହାଣକୁ ନଯାଅ, ବାମ", "ବାଦୁଡ଼ି ଡାହାଣରେ ଅଛନ୍ତି, ତେଣୁ ବାମ"]) for (const x of both(w)) expect(readTurn(x), w).toBe("left"); });
test("Daulatabad: right", () => { for (const w of ["ଡାହାଣ", "ଡାହାଣକୁ", "ଡାହାଣ ପଟେ", "ଡାହାଣପଟକୁ ଯିବା", "ଡାହାଣ ଆଡ଼କୁ", "ରାଇଟ୍", "ରାଇଟ୍ ସାଇଡ୍", "ବାମ ନୁହେଁ, ଡାହାଣ", "ବାମକୁ ଯିବାନି, ଡାହାଣ", "ପବନ ଡାହାଣ ପଟୁ ଆସୁଛି, ତେଣୁ ଡାହାଣକୁ ଯିବା"]) for (const x of both(w)) expect(readTurn(x), w).toBe("right"); });
test("Daulatabad: not a choice", () => { for (const w of ["ବାମ ନା ଡାହାଣ?", "ବାମ କି ଡାହାଣ?", "ବାମ ପଟ ନା ଡାହାଣ ପଟ?", "ବାମ ନୁହେଁ", "ବାମକୁ ଯିବାନି", "ବାମ ପଟକୁ ଯିବାକୁ ଚାହେଁନି", "ଡାହାଣ ପଟେ କ'ଣ ଅଛି?", "ଡାହାଣ ପଟେ କି ଅଛି?", "ଡାହାଣ କାହିଁକି?", "ବାଦୁଡ଼ି ଡାହାଣ ପଟେ ଅଛନ୍ତି", "ପବନ ଡାହାଣରୁ ଚାଲୁଛି", "ଠିକ୍", "ଠିକ୍ କହିଲ", "ଡାହାଣୀ ଅଛି", "ବାଁଶୀ ବାଜୁଛି", "ମୋତେ ଡର ଲାଗୁଛି"]) for (const x of both(w)) expect(readTurn(x), w).toBeNull(); });
test("Daulatabad: which way?", () => {
  for (const w of ["କେଉଁ ଆଡ଼େ ଯିବି?", "କେଉଁ ପଟେ?", "କୋଉ ପଟକୁ ଯିବା?", "କୁଆଡ଼େ ଯିବି?", "ବାମ ନା ଡାହାଣ?", "ବାମ କି ଡାହାଣ?", "ସାହାଯ୍ୟ କର", "ସୂଚନା ଦିଅ", "ଆଉ ଥରେ କୁହ"]) for (const x of both(w)) expect(asksWay(x), w).toBe(true);
  for (const w of ["ଏହା କିଏ ତିଆରି କଲା?", "ଆମେ କେଉଁଠି ଅଛୁ?", "ମୋତେ ଡର ଲାଗୁଛି", "ଏଠି କୁଆଡ଼େ ଭୂତ ଅଛି", "ବାମ"]) expect(asksWay(w), w).toBe(false);
});

test("Hawa Mahal: small and big windows", () => {
  for (const w of ["ଛୋଟ", "ଛୋଟ ଝରକା ଖୋଲ", "ଛୋଟଗୁଡ଼ିକ ଖୋଲ", "ବଡ଼ ନୁହେଁ, ଛୋଟ", "ସାନ ଝରକା"]) for (const x of both(w)) expect(readWindow(x), w).toBe("small");
  for (const w of ["ବଡ଼", "ବଡ଼ ଝରକା ଖୋଲ", "ବଡ ଝରକା", "ବଡ଼ଟା ଖୋଲ"]) for (const x of both(w)) expect(readWindow(x), w).toBe("big");
  for (const w of ["ଝରକା ଖୋଲ", "ଛୋଟ ନା ବଡ଼?", "ଛୋଟ କାହିଁକି?", "ବଡ଼ ଝରକା କେତୋଟି ଅଛି?", "ବଡ଼ ଝରକା ଖୋଲିବାନି", "ବଡ଼ ଝରକା ଖୋଲନି"]) for (const x of both(w)) expect(readWindow(x), w).toBeNull();
});
test("Hawa Mahal: shut it", () => {
  for (const w of ["ବନ୍ଦ କର", "ବଡ଼ ଝରକା ବନ୍ଦ କର", "ବନ୍ଦ କରିଦିଅ, କେହି ଦେଖିବେନି", "କ୍ଲୋଜ୍ କର"]) expect(readShut(w), w).toBe(true);
  for (const w of ["ବନ୍ଦ କରନି", "ବନ୍ଦ କରିବା ନାହିଁ", "ବନ୍ଦ କାହିଁକି?", "ଖୋଲ"]) expect(readShut(w), w).toBe(false);
});
test("Hampi: numbers, and nothing else", () => {
  for (const [w, n] of [["ଦୁଇ ଚାରି ଏକ", [1, 3, 0]], ["୨ ୪ ୧", [1, 3, 0]], ["ପ୍ରଥମେ ଦୁଇ, ତା'ପରେ ଚାରି, ଶେଷରେ ଏକ", [1, 3, 0]], ["ଦୁଇ ନମ୍ବର ଖମ୍ବ", [1]], ["ତିନି", [2]], ["ତୃତୀୟଟା", [2]], ["ପାଞ୍ଚ", [4]]] as const) for (const x of both(w)) expect(readNotes(x), w).toEqual(n);
  for (const w of ["ଆଉ ଗୋଟେ", "ପାଞ୍ଚଟା ଖମ୍ବ କାହିଁକି?", "ତିନି ଥର ବଜାଅ", "କେମିତି ଗାଏ?"]) expect(readNotes(w), w).toBeNull();
});

const answers: Record<string, { right: string[]; wrong: string[] }> = {
  golconda: { right: ["ଗମ୍ବୁଜ ଯୋଗୁଁ", "ଶବ୍ଦ ପଥରରେ ବାଜି ଫେରିଆସେ", "ପ୍ରତିଧ୍ୱନି ହେଲା"], wrong: ["ପବନ ନେଇଗଲା", "ଆମେ ଜୋରରେ ତାଳି ମାରିଲୁ", "ମୁଁ ଜାଣିନି"] },
  "gol-gumbaz": { right: ["ଗୋଲ କାନ୍ଥ କଡ଼େ କଡ଼େ ଗଲା", "କାନ୍ଥ ବଙ୍କା ବୋଲି"], wrong: ["ଗୋଲ ଗୁମ୍ବଜ", "ପାଇପ୍ ଭିତର ଦେଇ", "ପବନ ନେଇଗଲା"] },
  konark: { right: ["ସୂର୍ଯ୍ୟ ଘୁଞ୍ଚେ ବୋଲି", "ଛାଇ ବଦଳେ", "ସୁର୍ଯ୍ୟ ବୁଲେ"], wrong: ["ସୂର୍ଯ୍ୟ ମନ୍ଦିର", "ଚକ ବୁଲେ", "ପଥରର ରଙ୍ଗ ବଦଳେ", "ଖରାପ ହେଇଯାଇଛି"] },
  daulatabad: { right: ["ଶତ୍ରୁକୁ ଅଡୁଆରେ ପକାଇବାକୁ", "ଲୋକେ ବାଟ ଭୁଲିଯିବେ", "ବାଟବଣା ହେବେ"], wrong: ["ଭିତରେ ଥଣ୍ଡା ରହେ", "ଏଇଟା ଛୋଟ ବାଟ", "ଭ୍ରମଣ ପାଇଁ"] },
  "hawa-mahal": { right: ["ପବନ ଆସିବ, କିନ୍ତୁ କେହି ଆମକୁ ଦେଖିପାରିବେନି", "ଥଣ୍ଡା ହାୱା ଆଉ ପରଦା"], wrong: ["ପବନ ପାଇଁ", "ଯେମିତି କେହି ନ ଦେଖିବେ", "ହାୱା ମହଲ ଦେଖିବାକୁ ସୁନ୍ଦର", "ଧୂଳି କମ୍ ଆସେ"] },
  hampi: { right: ["ପ୍ରତ୍ୟେକ ଖମ୍ବ ଅଲଗା ଥରୁଛି", "କିଏ ମୋଟା କିଏ ପତଳା", "କମ୍ପନ ଅଲଗା"], wrong: ["ଭିତରେ ଘଣ୍ଟି ଅଛି", "ଆଉ ଥରେ କୁହ", "ଭିତରଟା ଫମ୍ପା"] },
  "taj-mahal": { right: ["ସମାଧିଠାରୁ ଦୂରରେ ପଡ଼ିଲା", "ବାହାରକୁ ପଡ଼ିଲା"], wrong: ["ସମାଧି ବଞ୍ଚିଗଲା", "ବେଶି ମଜବୁତ", "ତାଜମହଲ ସୁନ୍ଦର"] },
};
// Dances and instruments ask no question.
for (const p of PLACES.filter((p) => p.ready && p.world === "monuments")) test(`practice at ${p.id}: right and wrong`, () => {
  for (const w of answers[p.id].right) for (const x of both(w)) expect(mockReply(p, "od-IN", x, "after").understood, w).toBe("yes");
  for (const w of answers[p.id].wrong) for (const x of both(w)) expect(mockReply(p, "od-IN", x, "after").understood, w).toBe("no");
  const says = (["after", "read", "before"] as const).flatMap((s) => ["ପଥର", ...answers[p.id].right].map((w) => mockReply(p, "od-IN", w, s).say));
  for (const s of says) { expect(s.length, s).toBeLessThanOrEqual(MAX_LINE); expect(s, s).toMatch(/^[\u0b00-\u0b7f\s!?.,:'।]+$/); }
});

const words = CONTENT["od-IN"]!;
test("every spoken line is short enough to say in ten seconds", () => { for (const w of Object.values(words)) for (const s of Object.values((w as { lines?: Record<string, string> }).lines ?? {})) expect(s.length, s).toBeLessThanOrEqual(105); for (const s of Object.values(words.lines)) expect(s.length, s).toBeLessThanOrEqual(105); });
test("our own Odia buttons and lines are read the right way", () => {
  expect(map(words.map.yes)).toEqual(to("golconda")); expect(map(words.map.no)).toEqual(next);
  expect(readTurn(words.daulatabad.ui.left)).toBe("left"); expect(readTurn(words.daulatabad.ui.right)).toBe("right");
  expect(asksWay(words.daulatabad.ui.repeat)).toBe(true);
  expect(readWindow(words["hawa-mahal"].ui.small)).toBe("small"); expect(readWindow(words["hawa-mahal"].ui.big)).toBe("big"); expect(readShut(words["hawa-mahal"].ui.shut)).toBe(true);
  for (const p of PLACES.filter((p) => p.ready)) expect(map(words.places[p.id as "hampi"].name), p.id).toEqual(to(p.id));
});
test("the clues name the same side as in English", () => { for (const [k, side] of [["clue1", "ଡାହାଣ"], ["clue2", "ଡାହାଣ"], ["clue3", "ବାମ"], ["clue4", "ଡାହାଣ"]] as const) { expect(words.daulatabad.lines[k]).toContain(side); expect(words.daulatabad.lines[k]).not.toContain(side === "ବାମ" ? "ଡାହାଣ" : "ବାମ"); } });
test("after a right answer, a new task is dropped", () => { expect(sendsOn("ଏବେ କାନ୍ଥକୁ ଦେଖ।")).toBe(true); expect(sendsOn("ଶବ୍ଦ ପଥରରେ ବାଜି ଫେରିଆସେ।")).toBe(false); });
