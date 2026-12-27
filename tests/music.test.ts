import { describe, expect, it } from "vitest";
import { LONGEST, readBols } from "@/lib/music/bols";
import { TABLA } from "@/lib/music/instruments";
import { BIG_HZ, drone, SMALL_HZ } from "@/lib/music/synth";
import { loop, MOST, spoken, tapped, type Hit } from "@/lib/music/tune";
import { readInvite, readTry } from "@/lib/music/words";

const short = (s: string) => readBols(s)?.map((b) => b[0]).join("") ?? null;

describe("reading drum talk", () => {
  const ASKED = [
    "na na ge na", "Na, na, ge, na.", "nana gena", "Nanagena", "no no gay na", "naa naa ghe naa", "na na, ge, na", "Nah nah gay nah.", "na na gay na", "na na ghee na", "na na key na", "nuh nuh geh nuh", "ne ne ge ne",
    "naa naa kay naa", "Nana Gana", "na na ga na", "ta ta ge ta", "da da gi da", "Okay, na na ge na", "um na na ge na", "na, na, gay, naah", "nanna genna",
    "नाना गेना", "ना ना घे ना", "ना ना गे ना।", "ना, ना, गे, ना", "न न गे न", "नानागेना", "ना ना के ना", "नाना गाना", "नो नो गे ना", "नां नां गें नां", "ना ना गए ना", "ता ता गे ता", "ना ना गै ना", "नाना गेन",
    "না না গে না", "নানা গেনা", "না না ঘে না", "না না কে না", "ના ના ગે ના", "નાના ગેના", "ਨਾ ਨਾ ਗੇ ਨਾ", "ਨਾਨਾ ਗੇਨਾ", "ନା ନା ଗେ ନା", "ନାନା ଗେନା",
    "நா நா கே நா", "நா நா கெ நா", "நானா கேனா", "ந ந கே ந", "ணா ணா கே ணா", "நா நா கா நா", "నా నా గే నా", "నానా గెనా", "న న గె న", "నా నా ఘే నా", "ನಾ ನಾ ಗೇ ನಾ", "ನಾನಾ ಗೆನಾ", "ന ന ഗെ ന", "നാ നാ ഗേ നാ", "നാനാ ഗേനാ",
  ];
  it.each(ASKED)("%s", (s) => expect(short(s)).toBe("nngn"));

  // What Saaras really wrote for these beats, spoken by AI voices, on 2026-12-27.
  it.each(["ना ना गे ना।", "ना ना गे ना?", "Na na ge na.", "Nana Gena.", "Naa Na Ge Na.", "நான் நான் கே நான்.", "நா நா கே நா.", "ந, ந, கே, ந.", "না না, গে না।", "না না, গেনা।", "న న గే న.", "న నా గే నా."])("Saaras: %s", (s) => expect(short(s)).toBe("nngn"));
  it.each(["गे ना गे गे।", "கே, நா, கே, கே.", "গে না গে গে।", "గే నా గే గే."])("Saaras: %s", (s) => expect(short(s)).toBe("gngg"));
  it("reads letters that were spelled out", () => { expect(short("G A N A G G G")).toBe("gnggg"); expect(short("N A N A G E N A")).toBe("nngn"); expect(short("N O")).toBeNull(); });

  it("keeps their own order and number", () => {
    expect(short("na")).toBe("n"); expect(short("ge")).toBe("g"); expect(short("गे गे ना")).toBe("ggn"); expect(short("ge na ge na ge na")).toBe("gngngn"); expect(short("ना")).toBe("n");
    expect(readBols("na ge ".repeat(20))).toHaveLength(LONGEST);
  });

  const OTHER = [
    "", "...", "no", "No.", "no no", "No, no, no!", "nah", "nahi", "नहीं", "नहीं नहीं", "नो", "naan", "नान", "दान", "गाना", "gaana", "data", "dada", "gay", "key", "to do", "no go",
    "What does na na ge na mean?", "What is this?", "Why do they say it?", "ये क्या है?", "ना ना गे ना का मतलब क्या है", "मुझे गाना सुनाओ", "गाना सुना दो", "I do not know", "can you say it again", "again", "the big one", "tell me about the drum",
    "ना बाबा ना", "यह ढोल किसने बनाया", "எனக்கு தெரியாது", "இது என்ன", "இல்லை", "నాకు తెలియదు", "ఇది ఏమిటి", "ನನಗೆ ಗೊತ್ತಿಲ್ಲ", "ಇದು ಏನು", "আমি জানি না", "এটা কী", "મને ખબર નથી", "ਮੈਨੂੰ ਨਹੀਂ ਪਤਾ", "ମୁଁ ଜାଣିନି", "എനിക്കറിയില്ല", "नाही", "मला माहित नाही", "nana is at home and he is old", "നാൻ", "நான்",
  ];
  it.each(OTHER)("not drum talk: %s", (s) => expect(short(s)).toBeNull());
});

describe("a try", () => {
  const t = (s: string) => readTry(s, TABLA)?.map((n) => n[0]).join("") ?? null;
  it("may be any run of sounds", () => {
    expect(t("na na ge na")).toBe("nngn"); expect(t("ge ge ge")).toBe("ggg"); expect(t("gay na")).toBe("gn"); expect(t("no no")).toBe("nn"); expect(t("na")).toBe("n"); expect(t("no")).toBeNull(); expect(t("dum dum tak")).toBe("nng"); expect(t("la la la la")).toBe("nnnn"); expect(t("धा धिन धिन धा")).toBe("nggn"); expect(t("boo bap boo")).toBe("ngn");
  });
  it.each(["What is this?", "how old is it", "no thanks", "yes yes yes", "हाँ हाँ हाँ", "नहीं नहीं नहीं", "who made the tabla", "tell me about the drum", "hello", "யார் யார் யார்", "la la la?"])("is not: %s", (s) => expect(t(s)).toBeNull());
  it("only names parts and notes that exist", () => {
    for (const n of TABLA.pattern) expect(TABLA.parts[TABLA.notes[n]].note).toBe(n);
    for (const p of Object.values(TABLA.keys)) expect(TABLA.parts[p]).toBeDefined();
  });
});

describe("the invitation: \"Want to make your own tune?\"", () => {
  const r = (s: string) => { const x = readInvite(s, TABLA); return Array.isArray(x) ? x.map((n) => n[0]).join("") : x; };
  it.each(["yes", "Yes!", "Okay, let's do it", "sure, why not", "हाँ", "हाँ, बनाते हैं", "हो", "ஆமா", "சரி", "అవును", "ಹೌದು", "হ্যাঁ", "હા", "അതെ", "ਹਾਂ", "ହଁ"])("yes: %s", (s) => expect(r(s)).toBe("yes"));
  it.each(["no", "No.", "no no no", "No, thank you.", "not now", "nah", "na", "na na", "नहीं", "ना", "ना, ना", "नो", "नहीं, धन्यवाद", "नको", "नाही", "না", "না না", "ના", "ਨਾ", "ਨਹੀਂ", "ନା", "வேண்டாம்", "இல்ல", "వద్దు", "ಬೇಡ", "വേണ്ട"])("no: %s", (s) => expect(r(s)).toBe("no"));
  it("na with the other drum, or three times, is playing", () => {
    expect(r("na na ge na")).toBe("nngn"); expect(r("ना ना गे ना")).toBe("nngn"); expect(r("na ge")).toBe("ng"); expect(r("ge")).toBe("g"); expect(r("na na na")).toBe("nnn"); expect(r("না না না গে")).toBe("nnng"); expect(r("no no gay na")).toBe("nngn");
  });
  it("na is no word for no in the south, so there it is playing", () => { for (const s of ["நா நா", "నా నా", "ನಾ ನಾ", "നാ നാ"]) expect(r(s), s).toBe("nn"); });
  it.each(["What is a bol?", "yes but who made it", "who was Zakir Hussain?", "पता नहीं यह क्या है", "I do not know", ""])("for the guide: %s", (s) => expect(r(s)).toBeNull());
});

describe("the visitor's own tune", () => {
  const play = (...gaps: number[]) => gaps.reduce<Hit[]>((t, g) => tapped(t, "big", g, 480), tapped([], "big", 9999, 480)), at = (t: readonly Hit[]) => t.map((h) => Math.round(h.at));
  it("keeps their own timing, and starts with the first sound", () => expect(at(play(300, 150, 700))).toEqual([0, 300, 450, 1150]));
  it("does not keep a long pause", () => expect(at(play(300, 60_000))).toEqual([0, 300, 1900]));
  it("is not longer than the maximum", () => { let t: Hit[] = []; for (let i = 0; i < 50; i++) t = tapped(t, "big", 200, 480); expect(t).toHaveLength(MOST); expect(spoken(t, ["big"], 480)).toHaveLength(MOST); expect(MOST).toBeGreaterThanOrEqual(16); });
  it("gives spoken sounds an even beat, also after tapped ones", () => { expect(at(spoken([], ["small", "small", "big"], 480))).toEqual([0, 480, 960]); expect(at(spoken(play(200), ["big", "big"], 480))).toEqual([0, 200, 680, 1160]); });

  const round = (t: Hit[]) => { const { hits, length } = loop(t, 480); return { at: at(hits), length: Math.round(length) }; };
  it("has nothing to play when it is empty", () => expect(loop([], 480)).toEqual({ hits: [], length: 0 }));
  it("one sound comes back after two beats", () => expect(round(play())).toEqual({ at: [0], length: 960 }));
  it("four even sounds come round on the beat", () => expect(round(play(480, 480, 480))).toEqual({ at: [0, 480, 960, 1440], length: 1920 }));
  it("an odd number of beats gets one beat of rest", () => expect(round(play(400, 400))).toEqual({ at: [0, 400, 800], length: 1600 }));
  it("long and short stay long and short", () => expect(round(play(500, 250, 250, 500))).toEqual({ at: [0, 500, 750, 1000, 1500], length: 2000 }));
  it("an uneven hand is moved halfway to the beat", () => {
    const { hits, length } = loop(play(470, 510, 490, 450), 480);
    const gaps = hits.slice(1).map((h, i) => h.at - hits[i].at); for (const [i, g] of [470, 510, 490, 450].entries()) expect(gaps[i]).toBeCloseTo((g + 480) / 2);
    expect(length).toBeCloseTo(6 * 480);
  });
  it("free playing is not moved", () => { const t = play(200, 710, 330, 1130, 260); expect(at(loop(t, 480).hits)).toEqual(at(t)); expect(loop(t, 480).length).toBe(t.at(-1)!.at + 330); });
  it("two fingers at once stay together", () => expect(round(play(480, 10, 470, 10)).at.map((x) => Math.round(x / 100))).toEqual([0, 5, 5, 10, 10]));
  it("a round is never so short that it rattles, and never waits long", () => { for (const t of [play(130), play(130, 130), play(1600, 1600), play(800, 1600, 300)]) { const l = loop(t, 480), rest = l.length - l.hits.at(-1)!.at; expect(l.length).toBeGreaterThanOrEqual(800); expect(rest).toBeGreaterThan(100); expect(rest).toBeLessThanOrEqual(3200); } });
});

const RATE = 22050;
/** How strong one pitch is, between two moments. */
function power(s: Float32Array, hz: number, from = 0, to = s.length / RATE) {
  let re = 0, im = 0; const a = Math.round(from * RATE), b = Math.min(s.length, Math.round(to * RATE));
  for (let i = a; i < b; i++) { const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * (i - a)) / (b - a)); re += s[i] * w * Math.cos((2 * Math.PI * hz * i) / RATE); im += s[i] * w * Math.sin((2 * Math.PI * hz * i) / RATE); }
  return Math.hypot(re, im) / (b - a);
}
const strongest = (s: Float32Array, lo: number, hi: number, from: number, to: number) => { let best = lo; for (let f = lo; f <= hi; f += hi > 1000 ? 5 : 2) if (power(s, f, from, to) > power(s, best, from, to)) best = f; return best; };
/** Seconds until it stays 30 dB below its loudest. */
function length(s: Float32Array) { const slice = Math.round(RATE * 0.01), rms: number[] = []; for (let i = 0; i + slice <= s.length; i += slice) rms.push(Math.sqrt(s.subarray(i, i + slice).reduce((x, y) => x + y * y, 0) / slice)); const top = Math.max(...rms); return (rms.findLastIndex((x) => x > top * 0.0316) + 1) / 100; }
describe("the tabla's sounds", () => {
  const { big, bigEdge, small, smallEdge } = TABLA.parts, sound = { big: big.sound(RATE), bigEdge: bigEdge.sound(RATE), small: small.sound(RATE), smallEdge: smallEdge.sound(RATE) };
  it("never go too loud, and end in silence", () => { for (const s of [...Object.values(sound), drone(8000)]) expect(Math.max(...s.map(Math.abs))).toBeCloseTo(1); for (const s of Object.values(sound)) expect(Math.abs(s.at(-1)!)).toBeLessThan(0.001); });
  it("na rings on the overtones of the small drum", () => {
    expect(strongest(sound.smallEdge, 200, 1600, 0.03, 0.3)).toBeCloseTo(SMALL_HZ * 2, -1);
    expect(length(sound.smallEdge)).toBeGreaterThan(0.35); expect(length(sound.smallEdge)).toBeLessThan(0.62);
  });
  it("the middle of the small drum is lower and shorter than its edge", () => { expect(strongest(sound.small, 200, 1600, 0.02, 0.2)).toBeCloseTo(SMALL_HZ, -1); expect(length(sound.small)).toBeLessThan(length(sound.smallEdge) * 0.75); });
  it("ge is deep and bends up", () => {
    const early = strongest(sound.big, 60, 200, 0, 0.12), late = strongest(sound.big, 60, 200, 0.25, 0.5);
    expect(early).toBeGreaterThan(80); expect(late).toBeGreaterThan(early); expect(late).toBeLessThan(BIG_HZ.to + 4); expect(length(sound.big)).toBeGreaterThan(0.4);
  });
  it("the edge of the big drum is a short slap", () => expect(length(sound.bigEdge)).toBeLessThan(0.15));
  it("the drone has no gap where it starts again", () => { const d = drone(8000); expect(Math.abs(d[0] - d.at(-1)!)).toBeLessThan(0.15); });
});
