import { soften } from "./ektara";
import type { Instrument } from "./instruments";
import { readSargam } from "./sargam";
import { SMALL_HZ } from "./synth";

/** Small china bowls ring high, one octave over the sitar. `water`: how full the bowl is, 0 to 1. More water, lower note. The picture draws this level. */
export const BOWLS = {
  sa: { hz: SMALL_HZ * 2, water: 0.9 },
  ga: { hz: SMALL_HZ * 2.5, water: 0.55 },
  pa: { hz: SMALL_HZ * 3, water: 0.25 },
} as const;

/** What rings in a china bowl: its note, and higher parts that do not fit it. That is why it sounds like china and not like a string. [height, loudness, fading] */
const RING = [[1, 1, 0.36], [1.0035, 0.35, 0.42], [2.71, 0.34, 0.13], [5.15, 0.2, 0.06], [8.3, 0.1, 0.025]] as const;
function ping(rate: number, hz: number, seconds = 1) {
  const s = new Float32Array(Math.round(rate * seconds)); let turn = 0;
  for (let i = 0; i < s.length; i++) {
    // The water swings in the bowl, so the note sways a little while it fades.
    const t = i / rate, sway = 1 - Math.exp(-t / 0.15); let x = 0;
    turn += (2 * Math.PI * hz * (1 + 0.006 * sway * Math.sin(2 * Math.PI * 6.5 * t))) / rate;
    for (const [at, loud, fade] of RING) if (hz * at < rate * 0.45) x += loud * Math.sin(turn * at) * Math.exp(-t / fade);
    s[i] = x * (1 - 0.14 * sway * (1 - Math.cos(2 * Math.PI * 6.5 * t))) * Math.min(1, t / 0.0015);
  }
  return soften(s, rate, 0.25);
}

const part = (note: keyof typeof BOWLS) => ({ note, body: note, sound: (rate: number) => ping(rate, BOWLS[note].hz), lasts: 0.9, volume: 0.42 });
export const JAL_TARANG: Instrument = {
  id: "jal-tarang",
  parts: { sa: part("sa"), ga: part("ga"), pa: part("pa") },
  notes: { sa: "sa", ga: "ga", pa: "pa" }, pattern: ["pa", "sa", "ga", "sa"], step: 600, read: readSargam,
  keys: { KeyF: "sa", KeyJ: "ga", KeyK: "pa", ArrowLeft: "sa", ArrowRight: "pa" },
};
