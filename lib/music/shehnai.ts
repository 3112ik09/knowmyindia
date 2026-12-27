// The shehnai: which holes are covered for each note, and the sound of its double reed, worked out number by number. No recordings.
import { soften } from "./ektara";
import type { Instrument, Part } from "./instruments";
import { readSargam } from "./sargam";
import { SITAR_HZ } from "./sitar";

export const HOLES = 7;
/** How many holes are covered, counted from the reed. All of them give the lowest note, and every two that open lift it. */
export const COVERED = { sa: 7, ga: 5, pa: 3 } as const;
export type Note = keyof typeof COVERED;
const LONG = 1.05, PI2 = Math.PI * 2;
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 0.5 - Math.cos(x * Math.PI) / 2);
/** Two thin reeds beat against each other, so the tone has many parts, strongest around 1200 Hz. It slides up into the note, and then trembles. The highest parts are left out: they hurt on a small speaker. */
export function reed(rate: number, hz: number) {
  const s = new Float32Array(Math.round(rate * LONG)), parts: { h: number; loud: number }[] = []; let turn = 0;
  for (let h = 1; h * hz < Math.min(4800, rate * 0.42); h++) { const f = h * hz, near = (f - 1200) / 650; parts.push({ h, loud: (0.5 / h ** 0.7 + 0.42 * Math.exp(-near * near)) / (1 + (f / 2600) ** 3) }); }
  for (let i = 0; i < s.length; i++) {
    const t = i / rate, shake = ease((t - 0.28) / 0.25) * Math.sin(PI2 * 5.4 * t), open = 0.35 + 0.65 * ease(t / 0.11); let x = 0;
    turn += (PI2 * hz * (1 - 0.075 * Math.exp(-t / 0.045) + 0.0065 * shake)) / rate;
    // The high parts come a moment after the low ones.
    for (const { h, loud } of parts) x += loud * (h < 3 ? 1 : open) * Math.sin(turn * h + h * 0.9);
    s[i] = x * ease(t / 0.035) * (1 + 0.08 * shake) * (1 - 0.2 * (t / LONG)) * ease((LONG - t) / 0.24);
  }
  return soften(s, rate, 0.05);
}

/** One breath in one pipe, so a new note ends the old one. */
const part = (note: Note): Part => ({ note, body: "pipe", sound: (rate) => reed(rate, SITAR_HZ[note]), lasts: 0.95, volume: 0.27 });
export const SHEHNAI: Instrument = {
  id: "shehnai", parts: { sa: part("sa"), ga: part("ga"), pa: part("pa") }, notes: { sa: "sa", ga: "ga", pa: "pa" }, pattern: ["sa", "sa", "ga", "pa"], step: 620, read: readSargam,
  // From left to right, as the holes are on the screen.
  keys: { KeyF: "sa", KeyJ: "ga", KeyK: "pa", ArrowLeft: "sa", ArrowRight: "pa" },
};
