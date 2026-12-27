import { expect, test } from "vitest";
import { readSargam } from "@/lib/music/sargam";
import { BANSURI } from "@/lib/music/bansuri";
import { EKTARA } from "@/lib/music/ektara";
import { SITAR } from "@/lib/music/sitar";
import { readInvite } from "@/lib/music/words";

test("the names of notes are read in every script, joined or apart", () => {
  for (const w of ["sa pa ga sa", "Saa, paa, gaa, saa.", "sapagasa", "सा पा गा सा", "স পা গা সা", "સા પા ગા સા", "ਸਾ ਪਾ ਗਾ ਸਾ", "ସା ପା ଗା ସା", "சா பா கா சா", "ஸ ப க ஸ", "సా పా గా సా", "ಸಾ ಪಾ ಗಾ ಸಾ", "സാ പാ ഗാ സാ"]) expect(readSargam(w), w).toEqual(["sa", "pa", "ga", "sa"]);
});
test("the other notes count as the nearest one we have", () => { expect(readSargam("sa re ga ma pa dha ni sa")).toEqual(["sa", "ga", "ga", "ga", "pa", "pa", "pa", "sa"]); });
test("what Saaras really wrote for \"pa, ga, sa, sa\"", () => { for (const w of ["P A Ga Sa Sa.", "पे ग सा सा।", "ప గ స స.", "ਪ, ਗ, ਸ, ਸ।", "ப க ச ச."]) expect(readSargam(w), w).toEqual(["pa", "ga", "sa", "sa"]); });
test("words are not notes", () => {
  for (const w of ["yes", "no", "what is this?", "papa", "गाना गाओ", "पापा", "मुझे नहीं पता", "stop", "I like it", "नहीं", "हाँ"]) expect(readSargam(w), w).toBeNull();
  for (const w of ["what is this?", "stop", "who plays it", "यह क्या है", "இது என்ன"]) expect(readSargam(w, true), w).toBeNull();
  expect(readSargam("sa", true)).toEqual(["sa"]);
});
test("each instrument reads its own tune, names all its notes, and has a key for each", () => {
  for (const i of [EKTARA, BANSURI, SITAR]) {
    expect(readSargam(i.pattern.join(" "))).toEqual(i.pattern);
    for (const [note, part] of Object.entries(i.notes)) { expect(i.parts[part].note).toBe(note); expect(Object.values(i.keys)).toContain(part); }
    for (const p of Object.values(i.keys)) expect(i.parts[p]).toBeDefined();
    expect(readInvite("yes", i)).toBe("yes"); expect(readInvite("no", i)).toBe("no"); expect(readInvite("sa ga pa", i)).toEqual(["sa", "ga", "pa"]);
  }
});
