// Marathi: what a visitor may say. Hindi has the same letters, so its words are tried here too.
import { expect, test, vi } from "vitest";
vi.mock("@/lib/content", async () => {
  const words = async (tag: string) => (await import(`../content/${tag}.json`)).default;
  return { CONTENT: { "en-IN": await words("en"), "hi-IN": await words("hi"), "mr-IN": await words("mr") }, isOpen: () => true, working: () => true, openLanguages: () => ["hi-IN", "en-IN", "mr-IN"] };
});
import mr from "@/content/mr.json";
import { mockReply, sendsOn } from "@/lib/guide";
import { plainMap } from "@/lib/map-talk";
import { PLACES } from "@/lib/places";
import { saysYes } from "@/lib/stories/choice";
import { asksWay, readTurn } from "@/lib/stories/daulatabad";
import { readNotes } from "@/lib/stories/hampi";
import { readShut, readWindow } from "@/lib/stories/hawa-mahal";
import { readHour, wrongHalf } from "@/lib/stories/konark";

const map = (w: string) => plainMap(w, "mr-IN", "golconda"), to = (place: string) => ({ do: "visit", place }), next = { do: "next", place: null };
test("Marathi on the map: yes, no and another place", () => {
  for (const w of ["हो", "हो, जाऊया!", "चल", "चल ना", "जाऊया ना", "ठीक आहे", "नक्की", "चालेल", "का नाही", "का नको, जाऊया"]) expect(map(w), w).toEqual(to("golconda"));
  for (const w of ["नाही", "नको", "नको, दुसरीकडे", "दुसरीकडे जाऊया", "दुसऱ्या ठिकाणी जाऊया", "पुढचं"]) expect(map(w), w).toEqual(next);
  for (const w of ["का", "हो, पण का?", "ठीक नाही", "मला कळलं नाही", "ना"]) expect(saysYes(w), w).toBe(false);
});
test("Marathi names, with their endings", () => {
  for (const [w, place] of [["हंपीला जाऊया", "hampi"], ["हम्पी", "hampi"], ["गोवळकोंड्याला", "golconda"], ["गोल घुमट", "gol-gumbaz"], ["गोल घुमटाला जाऊया", "gol-gumbaz"], ["कोणार्कला चल", "konark"], ["सूर्यमंदिरात", "konark"], ["दौलताबादच्या किल्ल्यावर", "daulatabad"], ["जयपूरला", "hawa-mahal"], ["हवा महल बघायचा आहे", "hawa-mahal"]] as const) expect(map(w), w).toEqual(to(place));
  for (const w of ["हंपी नको", "हंपी आधीच बघितली", "हंपी बघून झाली", "हंपी कुठे आहे?", "हंपीत काय आहे?", "हंपी किती लांब आहे?"]) expect(map(w), w).toBeNull();
  for (const p of PLACES.filter((p) => p.ready)) for (const n of mr.places[p.id as keyof typeof mr.places].called) expect(map(n), n).toEqual(to(p.id));
});
test("Marathi times", () => {
  for (const [w, h] of [["नऊ वाजले", 9], ["नऊ वाजलेत", 9], ["सकाळचे नऊ वाजले आहेत", 9], ["मला वाटतं तीन वाजले", 3], ["दुपारचे तीन", 3], ["दुपारचे बारा", 12], ["दुपार", 12], ["साडेनऊ", 9.5], ["साडे नऊ वाजले", 9.5], ["दीड वाजला", 1.5], ["अडीच", 2.5], ["एक वाजला", 1], ["९ वाजले", 9], ["9 वाजता", 9], ["संध्याकाळी सहा वाजता", 6], ["नऊ वाजले का?", 9]] as const) expect(readHour(w), w).toBe(h);
  for (const w of ["किती वाजले?", "हे कोणी बांधलं?", "सात घोडे आहेत", "एक प्रश्न आहे", "नऊ वाजले नाहीत", "तीन की नऊ", "तीन तास", "मला माहीत नाही"]) expect(readHour(w), w).toBeNull();
  for (const [w, h] of [["संध्याकाळी सहा", 6], ["सकाळी सहा", 18], ["रात्री बारा", 12], ["रात्रीचे नऊ", 9]] as const) expect(wrongHalf(w, h), w).toBe(true);
  for (const [w, h] of [["सकाळी सहा", 6], ["दुपारी बारा", 12], ["दुपारी तीन", 15], ["संध्याकाळी सहा", 18]] as const) expect(wrongHalf(w, h), w).toBe(false);
});
test("Marathi left and right", () => {
  for (const w of ["डावीकडे", "डावीकडे जाऊया", "डाव्या बाजूला वळ", "डावं", "लेफ्टला", "उजवीकडे नको, डावीकडे", "वटवाघळं उजवीकडे आहेत, म्हणून डावीकडे", "डावीकडे पायऱ्या आहेत, जाऊया"]) expect(readTurn(w), w).toBe("left");
  for (const w of ["उजवीकडे", "उजव्या बाजूला", "राईट", "उजवीकडे चल", "डावीकडे जाऊ नको, उजवीकडे", "उजेड उजवीकडे आहे, उजवीकडे जाऊया"]) expect(readTurn(w), w).toBe("right");
  for (const w of ["डावीकडे की उजवीकडे?", "डावीकडे किंवा उजवीकडे", "डावीकडे नको", "डावीकडे जायचं नाही", "उजवीकडे काय आहे?", "वटवाघळं उजवीकडे आहेत", "उजवीकडून हवा येतेय", "मला भीती वाटते"]) expect(readTurn(w), w).toBeNull();
  for (const w of ["कुठे जाऊ?", "कुठं वळू?", "कोणत्या बाजूला?", "कुठला रस्ता?", "डावीकडे की उजवीकडे?", "परत सांग", "हिंट दे", "मला मदत कर"]) expect(asksWay(w), w).toBe(true);
  for (const w of ["आपण कुठे आहोत?", "हे कोणी बांधलं?", "मला भीती वाटते"]) expect(asksWay(w), w).toBe(false);
});
test("Marathi windows and notes", () => {
  for (const w of ["लहान", "छोट्या खिडक्या उघड", "मोठी नको, लहान", "छोटं"]) expect(readWindow(w), w).toBe("small");
  for (const w of ["मोठी खिडकी उघड", "मोठी", "मोठं"]) expect(readWindow(w), w).toBe("big");
  for (const w of ["लहान की मोठी?", "छोट्या खिडक्या किती आहेत?", "मोठी नको", "छोट्या खिडक्या कशाला?"]) expect(readWindow(w), w).toBeNull();
  for (const w of ["बंद कर", "मोठी खिडकी बंद कर", "खिडकी लाव"]) expect(readShut(w), w).toBe(true);
  for (const w of ["बंद करू नकोस", "का बंद करू?", "मोठी खिडकी"]) expect(readShut(w), w).toBe(false);
  for (const w of ["दोन, चार, एक", "दोन मग चार आणि एक", "दुसरा चौथा पहिला", "२४१"]) expect(readNotes(w), w).toEqual([1, 3, 0]);
  expect(readNotes("पाचवा खांब वाजव")).toEqual([4]);
  for (const w of ["एक खांब जाड आहे", "पाच खांब का?"]) expect(readNotes(w), w).toBeNull();
});
test("Marathi answers in practice mode", () => {
  const say = (id: string, w: string) => mockReply(PLACES.find((p) => p.id === id)!, "mr-IN", w, "after").understood;
  for (const [id, w] of [["golconda", "घुमटामुळे आवाज परत आला"], ["golconda", "आवाज दगडावर आदळतो"], ["gol-gumbaz", "भिंतीच्या कडेने गेला"], ["gol-gumbaz", "भिंत गोल आहे"], ["konark", "सूर्य सरकतो म्हणून सावली सरकते"], ["daulatabad", "शत्रू गोंधळून जातो"], ["daulatabad", "त्यांना वाट सापडणार नाही"], ["hawa-mahal", "हवा येते आणि कुणाला दिसत नाही"], ["hawa-mahal", "गार वारा येतो, पण कोणी बघू शकत नाही"], ["hampi", "प्रत्येक खांब वेगळा थरथरतो"], ["hampi", "काही जाड आहेत, काही बारीक"]]) expect(say(id, w), w).toBe("yes");
  for (const [id, w] of [["golconda", "वाऱ्यामुळे"], ["golconda", "जोरात टाळी वाजवली"], ["gol-gumbaz", "भिंतीत पाईप आहे"], ["gol-gumbaz", "मला माहीत नाही"], ["konark", "चाक हळूहळू फिरतं"], ["konark", "हे सूर्य मंदिर आहे"], ["daulatabad", "हा जवळचा रस्ता आहे"], ["daulatabad", "आत गार राहतं"], ["hawa-mahal", "हवा येते"], ["hawa-mahal", "कुणाला दिसत नाही"], ["hawa-mahal", "हवा महल सुंदर दिसतो"], ["hawa-mahal", "हवा महलात कोणी बघत नाही"], ["hampi", "आत घंटा आहे"], ["hampi", "ते पोकळ आहेत"]]) expect(say(id, w), w).toBe("no");
});
test("Marathi words leave Hindi as it was", () => {
  const hi = (w: string) => plainMap(w, "hi-IN", "golconda");
  for (const w of ["ना", "नहीं", "कहीं और चलो"]) expect(hi(w), w).not.toEqual(to("golconda"));
  for (const w of ["चलो", "ठीक है, चलते हैं"]) expect(hi(w), w).toEqual(to("golconda"));
  expect(readTurn("चमगादड़ दाईं तरफ़ जा रहे हैं")).toBeNull(); expect(readTurn("बाएँ")).toBe("left"); expect(readTurn("दाईं तरफ़ चलो")).toBe("right");
  expect(readHour("नौ बजे का समय है")).toBe(9); expect(readHour("दोपहर के तीन बजे")).toBe(3); expect(readWindow("छोटी वाली खिड़की खोलो")).toBe("small");
  for (const w of ["हवा अंदर आती है और हम छिप कर देख सकते हैं।", "वह दीवार के साथ चल रही है।"]) expect(sendsOn(w), w).toBe(false);
  expect(mockReply(PLACES.find((p) => p.id === "daulatabad")!, "hi-IN", "वह बाहर पहुँच चुका था", "after").understood).toBe("no");
});
