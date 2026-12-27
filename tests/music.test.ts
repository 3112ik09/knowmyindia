import { describe, expect, it } from "vitest";
import { LONGEST, readBols } from "@/lib/music/bols";
import { matches, TABLA } from "@/lib/music/instruments";
import { BIG_HZ, drone, SMALL_HZ } from "@/lib/music/synth";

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

describe("the pattern", () => {
  const m = (s: string, spoken: boolean, missed = 0) => matches([...s].map((c) => (c === "n" ? "na" : "ge")), TABLA.pattern, spoken, missed);
  it("must be exact with fingers", () => { expect(m("nngn", false)).toBe(true); expect(m("nngg", false)).toBe(false); expect(m("nnn", false)).toBe(false); });
  it("may have one slip in speech, if both drums were named", () => {
    for (const s of ["nngn", "ngn", "nnggn", "nnnngn", "nngnnngn", "nng"]) expect(m(s, true), s).toBe(true);
    for (const s of ["nnnn", "n", "g", "gggg", "gngngg"]) expect(m(s, true), s).toBe(false);
  });
  it("is right the third time, whatever it was", () => { expect(m("g", true, 2)).toBe(true); expect(m("gggg", false, 2)).toBe(true); expect(m("gggg", false, 1)).toBe(false); });
  it("only names parts and notes that exist", () => {
    for (const n of TABLA.pattern) expect(TABLA.parts[TABLA.notes[n]].note).toBe(n);
    for (const p of Object.values(TABLA.keys)) expect(TABLA.parts[p]).toBeDefined();
  });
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
