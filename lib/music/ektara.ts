import type { Instrument } from "./instruments";
import { readSargam } from "./sargam";
import { SMALL_HZ } from "./synth";

/** The open string is pa. Squeezing the bamboo loosens the string, so the note drops: a little for ga, most for sa.
 *  `squeeze`: 0 is open, 1 is as far as it goes. `from`: where the glide starts, beside the note. */
export const EKTARA_NOTES = {
  sa: { hz: SMALL_HZ / 2, squeeze: 1, from: 1.13 },
  ga: { hz: (SMALL_HZ / 2) * 1.25, squeeze: 0.5, from: 1.08 },
  pa: { hz: (SMALL_HZ / 2) * 1.5, squeeze: 0, from: 0.92 },
} as const;

/** Fades the end to silence and sets the loudest moment to 1. */
export function soften(s: Float32Array<ArrayBuffer>, rate: number, seconds: number) {
  const out = Math.round(rate * seconds); let top = 0;
  for (let i = 0; i < out; i++) s[s.length - 1 - i] *= i / out;
  for (const x of s) top = Math.max(top, Math.abs(x));
  if (top) for (let i = 0; i < s.length; i++) s[i] /= top;
  return s;
}
/** One plucked string with a skin under it: it buzzes, twangs open ("wow") and slides into the note. */
function twang(rate: number, { hz, from }: { hz: number; from: number }) {
  const s = new Float32Array(Math.round(rate * 0.8)), most = Math.min(26, Math.floor((rate * 0.42) / (hz * 1.15))); let turn = 0;
  for (let i = 0; i < s.length; i++) {
    const t = i / rate, open = 420 + 2100 * Math.exp(-t / 0.11); let x = 0; // the skin's own sound falls as the string calms down
    turn += (2 * Math.PI * hz * (1 + (from - 1) * Math.exp(-t / 0.055))) / rate;
    for (let h = 1; h <= most; h++) {
      const far = (h * hz - open) / 520, loud = (Math.abs(Math.sin(h * 0.62)) / h ** 0.75) * (0.55 + 1.7 * Math.exp(-far * far));
      x += loud * Math.sin(turn * h) * Math.exp(-t / (0.27 / (1 + h * 0.09)));
    }
    const knock = 0.8 * Math.sin(2 * Math.PI * 118 * t) * Math.exp(-t / 0.03);
    s[i] = Math.tanh((x + knock) * 0.9) * Math.min(1, t / 0.0015);
  }
  return soften(s, rate, 0.12);
}

const part = (note: keyof typeof EKTARA_NOTES) => ({ note, body: "string", sound: (rate: number) => twang(rate, EKTARA_NOTES[note]), lasts: 0.75, volume: 0.5 });
export const EKTARA: Instrument = {
  id: "ektara",
  parts: { sa: part("sa"), ga: part("ga"), pa: part("pa") },
  notes: { sa: "sa", ga: "ga", pa: "pa" }, pattern: ["sa", "pa", "ga", "sa"], step: 560, read: readSargam,
  keys: { KeyF: "sa", KeyJ: "ga", KeyK: "pa", ArrowLeft: "sa", ArrowRight: "pa" },
};
