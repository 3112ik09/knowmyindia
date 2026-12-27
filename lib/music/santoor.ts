import { soften } from "./ektara";
import type { Instrument } from "./instruments";
import { readSargam } from "./sargam";
import { SMALL_HZ } from "./synth";

export const SANTOOR_HZ = { sa: SMALL_HZ, ga: SMALL_HZ * 1.25, pa: SMALL_HZ * 1.5 } as const;
/** Seconds when the light hammer touches the strings: once, and two small bounces. The picture bounces with it. */
export const HITS = [0, 0.085, 0.15] as const;
const LOUD = [1, 0.3, 0.13];
/** The strings of one note are never quite the same, so together they shimmer. */
const APART = [0.9993, 0.9998, 1.0002, 1.0008];

/** One stroke of a wooden hammer on four steel strings: a hard, bright start and a long ring. */
function stroke(rate: number, hz: number, seconds: number) {
  const s = new Float32Array(Math.round(rate * seconds));
  APART.forEach((apart) => {
    for (let h = 1; h <= 24; h++) {
      // Thin steel is a little stiff, so its high parts are a little too high.
      const f = hz * apart * h * Math.sqrt(1 + 0.00012 * h * h); if (f > rate * 0.42) break;
      // Struck close to the bridge. Each part fades by itself, the high ones first.
      const step = (2 * Math.PI * f) / rate, fall = Math.exp(-1 / (rate * (0.95 / (1 + h * 0.2)))), loud = (Math.abs(Math.sin(h * 0.42)) + 0.12) / h ** 0.5;
      const turn = 2 * Math.cos(step) * fall, back = fall * fall; let a = 0, b = loud * Math.sin(step);
      for (let i = 0; i < s.length; i++) { s[i] += b; const c = turn * b - back * a; a = b; b = c; }
    }
  });
  let x = 1234567;
  for (let i = 0; i < s.length; i++) {
    const t = i / rate; x = (x * 1103515245 + 12345) & 0x7fffffff;
    if (t < 0.03) s[i] += (x / 0x3fffffff - 1) * 1.6 * Math.exp(-t / 0.004); // the wood
    s[i] *= Math.min(1, t / 0.0008);
  }
  return s;
}
function sound(rate: number, hz: number) {
  const one = stroke(rate, hz, 1.2), s = new Float32Array(one.length);
  HITS.forEach((at, k) => { const from = Math.round(at * rate); for (let i = from; i < s.length; i++) s[i] += one[i - from] * LOUD[k]; });
  let top = 0; for (const x of s) top = Math.max(top, Math.abs(x));
  for (let i = 0; i < s.length; i++) s[i] = Math.tanh((s[i] / top) * 2.4);
  return soften(s, rate, 0.35);
}

const part = (note: keyof typeof SANTOOR_HZ) => ({ note, body: note, sound: (rate: number) => sound(rate, SANTOOR_HZ[note]), lasts: 1.1, volume: 0.42 });
export const SANTOOR: Instrument = {
  id: "santoor",
  parts: { sa: part("sa"), ga: part("ga"), pa: part("pa") },
  notes: { sa: "sa", ga: "ga", pa: "pa" }, pattern: ["sa", "ga", "sa", "pa"], step: 600, read: readSargam,
  keys: { KeyF: "sa", KeyJ: "ga", KeyK: "pa", ArrowLeft: "sa", ArrowRight: "pa" },
};
