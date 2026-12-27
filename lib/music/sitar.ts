import { soften } from "./ektara";
import type { Instrument } from "./instruments";
import { readSargam } from "./sargam";
import { SMALL_HZ } from "./synth";

export const SITAR_HZ = { sa: SMALL_HZ, ga: SMALL_HZ * 1.25, pa: SMALL_HZ * 1.5 } as const;
/** Seconds after the pluck when the thin strings are heard and seen. */
export const HUM_AFTER = 0.2;

/** A plucked string on a wide, almost flat bridge. The string keeps brushing it, so its high parts come one after the other and buzz. */
export function pluck(rate: number, hz: number, seconds = 1.2) {
  const s = new Float32Array(Math.round(rate * seconds)), most = Math.min(24, Math.floor((rate * 0.42) / hz)); let turn = 0;
  for (let i = 0; i < s.length; i++) {
    // A small pull of the string, up into the note.
    const t = i / rate, bright = 3 + 17 * Math.exp(-t / 0.2); let x = 0;
    turn += (2 * Math.PI * hz * (1 - 0.035 * Math.exp(-t / 0.05))) / rate;
    for (let h = 1; h <= most; h++) {
      const near = (h - bright) / 2.6, loud = (0.8 / h) * Math.exp(-t / (0.5 / (1 + h * 0.05))) + 0.45 * Math.exp(-near * near) * Math.exp(-t / 0.3);
      x += loud * Math.sin(turn * h + h * h * 0.4);
    }
    s[i] = Math.tanh(x * 0.8) * Math.min(1, t / 0.0012);
  }
  return s;
}
/** The thin strings below, which nobody touches. They take the note over from the plucked one, so they come later and swell. */
export function hum(rate: number, hz: number, seconds = 1.2) {
  const s = new Float32Array(Math.round(rate * seconds));
  for (const [at, loud] of [[1, 0.7], [1.002, 0.35], [2, 0.6], [2.003, 0.3], [3, 0.25], [4.01, 0.2]]) for (let i = 0; i < s.length; i++) {
    const t = i / rate - HUM_AFTER * 0.6; if (t <= 0) continue;
    s[i] += loud * Math.sin(2 * Math.PI * hz * at * t) * (1 - Math.exp(-t / 0.3)) ** 2 * Math.exp(-t / 0.9);
  }
  return s;
}
function sound(rate: number, hz: number) {
  const s = pluck(rate, hz), h = hum(rate, hz);
  for (let i = 0; i < s.length; i++) s[i] += h[i] * 0.3;
  return soften(s, rate, 0.25);
}

const part = (note: keyof typeof SITAR_HZ) => ({ note, body: note, sound: (rate: number) => sound(rate, SITAR_HZ[note]), lasts: 1.1, volume: 0.46 });
export const SITAR: Instrument = {
  id: "sitar",
  parts: { sa: part("sa"), ga: part("ga"), pa: part("pa") },
  notes: { sa: "sa", ga: "ga", pa: "pa" }, pattern: ["pa", "ga", "sa", "sa"], step: 620, read: readSargam,
  keys: { KeyF: "sa", KeyJ: "ga", KeyK: "pa", ArrowLeft: "sa", ArrowRight: "pa" },
};
