// The bansuri: which holes are covered for each note, and its breathy sound, worked out number by number. No recordings.
import type { Instrument, Part } from "./instruments";
import { readSargam } from "./sargam";
import { SMALL_HZ } from "./synth";

export const HOLES = 6;
/** How many holes are covered, counted from the mouth. All six give the lowest note. A real flute in D plays D, F sharp and A in the same way. */
export const COVERED = { sa: 6, ga: 4, pa: 2 } as const;
/** An octave above the drone's D, so that a phone's small speaker carries it. */
export const PITCH = { sa: SMALL_HZ * 2, ga: (SMALL_HZ * 2 * 5) / 4, pa: (SMALL_HZ * 2 * 3) / 2 } as const;
export type Note = keyof typeof COVERED;

const LONG = 0.9, PI2 = Math.PI * 2;
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 0.5 - Math.cos(x * Math.PI) / 2);
/** Breath first, then the note swells and begins to tremble a little. */
export function flute(rate: number, hz: number) {
  const s = new Float32Array(Math.round(rate * LONG)); let turn = 0, seed = 9, top = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  // The breath is noise around the note itself.
  const w = (PI2 * hz * 1.5) / rate, a = Math.sin(w) / 1.8, c = 2 * Math.cos(w);
  for (let i = 0; i < s.length; i++) {
    const t = i / rate, shake = ease((t - 0.22) / 0.25) * Math.sin(PI2 * 5.2 * t);
    turn += (PI2 * hz * (1 + 0.004 * shake - 0.02 * Math.exp(-t / 0.025))) / rate;
    seed = (seed * 16807) % 2147483647; const x = (seed / 2147483647) * 2 - 1, y = (a * (x - x2) + c * y1 - (1 - a) * y2) / (1 + a); x2 = x1; x1 = x; y2 = y1; y1 = y;
    const note = Math.sin(turn) + 0.3 * Math.sin(2 * turn) + 0.13 * Math.sin(3 * turn) + 0.04 * Math.sin(4 * turn);
    const breath = y * (0.16 + 0.5 * Math.exp(-t / 0.05));
    s[i] = (note * ease(t / 0.075) * (1 + 0.1 * shake) + breath * ease(t / 0.02)) * ease((LONG - t) / 0.3) * (1 - 0.25 * (t / LONG));
    top = Math.max(top, Math.abs(s[i]));
  }
  return s.map((x) => x / top);
}

/** The whole flute is one body: it has one breath, so a new note ends the old one. */
const part = (note: Note): Part => ({ note, body: "flute", sound: (rate) => flute(rate, PITCH[note]), lasts: 0.8, volume: 0.34 });
export const BANSURI: Instrument = {
  id: "bansuri", parts: { sa: part("sa"), ga: part("ga"), pa: part("pa") }, notes: { sa: "sa", ga: "ga", pa: "pa" }, pattern: ["sa", "ga", "pa", "pa"], step: 560, read: readSargam,
  // From left to right, as the holes are on the screen.
  keys: { KeyF: "sa", KeyJ: "ga", KeyK: "pa", ArrowLeft: "sa", ArrowDown: "ga", ArrowRight: "pa" },
};
