// Bengali: what a visitor may say on the map and at each place.
import { expect, test } from "vitest";
import bn from "@/content/bn.json";
import { mockReply } from "@/lib/guide";
import { plainMap } from "@/lib/map-talk";
import { findPlace } from "@/lib/places";
import { saysYes } from "@/lib/stories/choice";
import { asksWay, readTurn } from "@/lib/stories/daulatabad";
import { readNotes } from "@/lib/stories/hampi";
import { readShut, readWindow } from "@/lib/stories/hawa-mahal";
import { readHour, wrongHalf } from "@/lib/stories/konark";

const map = (w: string) => plainMap(w, "bn-IN", "golconda"), to = (place: string) => ({ do: "visit", place }), next = { do: "next", place: null };
/** ড়, ঢ় and য় can be written as one code point or as two. */
const one = (w: string) => w.normalize("NFC").replace(/\u09a1\u09bc/g, "\u09dc").replace(/\u09a2\u09bc/g, "\u09dd").replace(/\u09af\u09bc/g, "\u09df");
const both = (w: string) => [w.normalize("NFC"), one(w)];

test("Bengali on the map: yes, no and another place", () => {
  for (const w of ["হ্যাঁ", "হ্যাঁ, চলো!", "ঠিক আছে", "চলো যাই", "ওকে", "কেন নয়", "কেন যাব না?", "নিশ্চয়ই", "চলো না"].flatMap(both)) expect(map(w), w).toEqual(to("golconda"));
  for (const w of ["না", "না, অন্য কোথাও", "অন্য জায়গায় চলো", "যাব না", "পরেরটা", "যেতে চাই না", "অন্য জায়গায় যেতে চাই"].flatMap(both)) expect(map(w), w).toEqual(next);
  for (const w of ["কেন?", "জানি না", "ঠিক না", "হ্যাঁ, কিন্তু কেন?"]) expect(saysYes(w), w).toBe(false);
});
test("Bengali on the map: names with their endings", () => {
  for (const [w, place] of [["হাম্পি", "hampi"], ["হাম্পিতে চলো", "hampi"], ["কোণার্কে যাব", "konark"], ["সূর্য মন্দিরে চলো", "konark"], ["জয়পুরে যাই", "hawa-mahal"], ["হাওয়া মহলে চলো", "hawa-mahal"], ["গোল গুম্বজে যাব", "gol-gumbaz"], ["দৌলতাবাদের কেল্লা", "daulatabad"], ["গোলকুন্ডায় যাব", "golconda"]] as const) for (const x of both(w)) expect(map(x), x).toEqual(to(place));
  for (const w of ["হাম্পি যাব না", "হাম্পি আগেই দেখেছি", "হাম্পি গিয়েছি", "হাম্পি কোথায়?", "হাম্পিতে কী আছে?", "জানি না"]) for (const x of both(w)) expect(map(x), x).toBeNull();
});
test("Bengali at Konark: the time", () => {
  for (const [w, h] of [["নটা", 9], ["নয়টা বাজে", 9], ["ন'টা", 9], ["এখন তিনটে বাজে", 3], ["দুপুর বারোটা", 12], ["দুপুর", 12], ["সকাল ছ'টা", 6], ["৯টা", 9], ["9টা বাজে", 9], ["একটা", 1], ["একটা বাজে", 1], ["মনে হয় তিনটে", 3], ["সাড়ে নটা", 9.5], ["দেড়টা", 1.5], ["আড়াইটে বাজে", 2.5], [bn.konark.ui.evening6, 6], [bn.konark.ui.half.replace("{n}", "9"), 9.5]] as const) for (const x of both(w)) expect(readHour(x), x).toBe(h);
  for (const w of ["কটা বাজে?", "একটা প্রশ্ন আছে", "সাতটা ঘোড়া টানে", "নটা বাজে না", "নটা না তিনটে?", "তিন ঘণ্টা", "পৌনে দশটা বাজে", "এটা কে বানিয়েছে?", "জানি না"]) for (const x of both(w)) expect(readHour(x), x).toBeNull();
  for (const [w, h] of [["সন্ধে ছটা", 6], ["সকাল ছটা", 18], ["রাত বারোটা", 12], ["রাত নটা", 9]] as const) expect(wrongHalf(w, h), w).toBe(true);
  for (const [w, h] of [["সকাল ছটা", 6], ["বিকেল তিনটে", 15], ["দুপুর বারোটা", 12], ["ছটা", 18]] as const) expect(wrongHalf(w, h), w).toBe(false);
});
test("Bengali at Daulatabad: left and right, with no and questions", () => {
  for (const w of ["বাঁ দিকে", "বাঁদিকে চলো", "বাঁয়ে", "বাম দিকে যাও", "লেফট", "ডান দিকে না, বাঁ দিকে", "ডান নয়, বাঁ", "বাদুড় ডান দিকে, তাই বাঁ দিকে চলো", "না, বাঁ দিকে"]) for (const x of both(w)) expect(readTurn(x), x).toBe("left");
  for (const w of ["ডান দিকে", "ডানদিকে যাব", "ডাইনে", "রাইট", "বাঁ দিকে যাব না, ডান দিকে", "আলো ডান দিকে, ডান দিকে চলো"]) for (const x of both(w)) expect(readTurn(x), x).toBe("right");
  for (const w of ["ঠিক", "ঠিক আছে", "বাঁ নাকি ডান?", "বাঁ দিকে যাব না", "ডান দিকে যাবনা", "ডান দিকে কী আছে?", "কোন দিকে যাব?", "বাদুড়গুলো ডান দিকে", "ডান দিকে আলো দেখা যাচ্ছে", "বাদুড়ের ডানা", "ভয় করছে"]) for (const x of both(w)) expect(readTurn(x), x).toBeNull();
  for (const w of ["কোন দিকে যাব?", "কোনদিকে?", "বাঁ নাকি ডান?", "বাঁ দিকে, না ডান দিকে?", "কোথায় যাব?", "আবার বলো", "সাহায্য করো"]) for (const x of both(w)) expect(asksWay(x), x).toBe(true);
  for (const w of ["এটা কে বানিয়েছে?", "আমরা কোথায়?", "বাঁ দিকে চলো"]) for (const x of both(w)) expect(asksWay(x), x).toBe(false);
});
test("Bengali at Hawa Mahal and Hampi: windows and notes", () => {
  for (const w of ["ছোট জানলা খোলো", "ছোটগুলো", "বড় না, ছোট"]) for (const x of both(w)) expect(readWindow(x), x).toBe("small");
  for (const w of ["বড় জানলাটা খোলো", "বড়টা"]) for (const x of both(w)) expect(readWindow(x), x).toBe("big");
  for (const w of ["ছোট জানলা কটা আছে?", "ছোট নাকি বড়?", "বড়টা না", "ছোট কেন?"]) for (const x of both(w)) expect(readWindow(x), x).toBeNull();
  for (const w of ["বন্ধ করো!", "বড় জানলাটা বন্ধ করো"]) expect(readShut(w), w).toBe(true);
  for (const w of ["বন্ধ কোরো না", "কেন বন্ধ করব?", "আমার বন্ধু"]) expect(readShut(w), w).toBe(false);
  for (const w of ["দুই, চার, এক", "দুটো, তারপর চারটে, তারপর একটা", "২ ৪ ১", "দ্বিতীয়, চতুর্থ, প্রথম"]) for (const x of both(w)) expect(readNotes(x), x).toEqual([1, 3, 0]);
  for (const w of ["একটা থাম মোটা", "পাঁচটা থাম কেন?"]) expect(readNotes(w), w).toBeNull();
});
test("Bengali in practice mode: right and wrong answers at all six places", () => {
  const right = (id: string, w: string) => mockReply(findPlace(id)!, "bn-IN", w, "after").understood === "yes";
  for (const [id, yes, no] of [
    ["golconda", ["গম্বুজে ধাক্কা খেয়ে ফিরে আসে", bn.golconda.ui.dome.replace("ফিরেছে", "ফিরে এসেছে")], ["জোরে তালি দিয়েছি", "হাওয়ায় ভেসে গেছে"]],
    ["gol-gumbaz", ["দেয়াল বেয়ে গেছে", "গোল বলে", bn["gol-gumbaz"].ui.yes], ["গোল গুম্বজ", "দেয়ালে পাইপ আছে", "বন্ধু শুনল", bn["gol-gumbaz"].ui.middle]],
    ["konark", ["সূর্যের সঙ্গে ছায়া সরে", bn.konark.ui.yes], ["সূর্য মন্দির", "চাকাটা ঘোরে", bn.konark.ui.colour]],
    ["daulatabad", ["শত্রু পথ হারিয়ে ফেলবে", bn.daulatabad.ui.yes], ["ভেতরটা ঠান্ডা থাকে", "ছোট রাস্তা"]],
    ["hawa-mahal", ["হাওয়া আসে, আর কেউ দেখতে পায় না", bn["hawa-mahal"].ui.yes], ["হাওয়া মহল দেখতে পাই", "হাওয়া আসে", "কেউ দেখতে পায় না", "হাওয়া আসে আর দেখতে সুন্দর"]],
    ["hampi", ["কোনোটা মোটা, কোনোটা সরু", bn.hampi.ui.yes], ["ভেতরে ঘণ্টা আছে", "মোটামুটি জানি"]],
  ] as const) {
    for (const w of yes) for (const x of both(w)) expect(right(id, x), x).toBe(true);
    for (const w of no) for (const x of both(w)) expect(right(id, x), x).toBe(false);
  }
});
