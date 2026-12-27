// Bharatanatyam: here the claps light lamps. Our own tune, a two-sided drum and ankle bells, all made from numbers.
import type { Dance } from "./dances";
import type { Own } from "./music";

/** The lowest note of the tune. The high side of the drum is tuned to it. */
const BASE = 277.18, PI2 = Math.PI * 2;
const hiss = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * 2 - 1; };
/** One struck sound: `at` gives its value at each moment. Both ends are silent, and its loudest moment is `peak`. */
function made(rate: number, secs: number, peak: number, at: (t: number, noise: () => number) => number): Float32Array<ArrayBuffer> {
  const out = new Float32Array(Math.ceil(secs * rate)), noise = hiss(11); let top = 0;
  for (let i = 0; i < out.length; i++) { const t = i / rate; out[i] = at(t, noise) * Math.min(1, t / 0.0015) * Math.min(1, (secs - t) / 0.03); top = Math.max(top, Math.abs(out[i])); }
  return out.map((x) => (x / top) * peak);
}
const tone = (t: number, hz: number, fade: number) => Math.sin(PI2 * hz * t) * Math.exp(-t / fade);

/** The left side of the drum: deep, and its pitch falls as the hand leaves it. */
const LOW: Own = { name: "bn-low", make: (rate) => made(rate, 0.5, 0.95, (t, n) => {
  const turn = PI2 * (92 * t + 1.9 * (1 - Math.exp(-t / 0.035)));
  return Math.sin(turn) * Math.exp(-t / 0.13) + 0.42 * Math.sin(2 * turn) * Math.exp(-t / 0.08) + 0.2 * Math.sin(3 * turn) * Math.exp(-t / 0.05) + 0.3 * n() * Math.exp(-t / 0.006);
}) };
/** The right side: a black spot in the middle makes it ring like a note. */
const HIGH: Own = { name: "bn-high", make: (rate) => made(rate, 0.34, 0.9, (t, n) =>
  0.35 * tone(t, BASE, 0.05) + tone(t, BASE * 2, 0.1) + 0.6 * tone(t, BASE * 3, 0.07) + 0.3 * tone(t, BASE * 4, 0.045) + 0.7 * n() * Math.exp(-t / 0.004)) };
/** Many small bells around the ankles. They never ring at quite the same moment. */
const JINGLE = Array.from({ length: 14 }, (_, i) => ({ hz: 2900 + ((i * 1171) % 4300), from: ((i * 7) % 14) * 0.0055, loud: 1 - i * 0.045, fade: 0.05 + ((i * 5) % 7) * 0.012 }));
const BELLS: Own = { name: "bn-bells", make: (rate) => made(rate, 0.42, 1, (t) => JINGLE.reduce((a, b) => (t > b.from ? a + b.loud * tone(t - b.from, b.hz, b.fade) * Math.min(1, (t - b.from) / 0.001) : a), 0)) };

const _ = null;
export const BHARATANATYAM: Dance = {
  // Twelve lamps, two at a time: five claps in about ten seconds. Each step of the music has its own hand sign.
  id: "bharatanatyam", start: 2, full: 12, together: 2, joinEvery: 2850, changesAt: [0, 8, 10],
  song: {
    base: BASE, pulses: 4,
    // One entry is a quarter of a beat. Eight beats, then the answer to them.
    tune: [
      0, _, _, 2, 4, _, 7, _, 11, _, 7, _, 4, _, _, _, /**/ 7, _, _, 11, 12, _, 11, _, 7, _, 4, _, 2, _, _, _,
      12, _, _, 14, 16, _, 14, _, 12, _, 11, _, 7, _, _, _, /**/ 4, _, 7, _, 11, _, 7, _, 4, _, 2, _, 0, _, _, _,
    ],
    steps: [
      { beat: 680, dha: "x.......x..o....", tin: "....x.o.....x.oo", clap: "x...............x.......x.......", bell: "x...x...", loud: 0.74 },
      { beat: 590, dha: "x..o....x.o.....", tin: "..x.x.oo....x.xo", clap: "x...............x.......x.......", bell: "x...x.o.", loud: 0.86 },
      { beat: 500, dha: "x..o..o.x..o..o.", tin: "..x.xo.x..x.xoxo", clap: "x.......x.......", bell: "x.o.x.oo", loud: 1 },
      { beat: 430, dha: "x..x..o.x..x..o.", tin: ".ox.ox.x.ox.oxxx", clap: "x.......", bell: "x.x.x.xo", loud: 1 },
    ],
    own: { dha: LOW, tin: HIGH, bell: BELLS },
  },
};
