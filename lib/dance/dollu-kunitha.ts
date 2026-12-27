// Dollu kunitha: who comes, the half circle they stand in, and the music. No browser code here.
import { made, skin, type Spot } from "./bhangra";
import type { Dance } from "./dances";

const PI2 = Math.PI * 2;
/** The dollu, a very big barrel. A phone cannot play the lowest tone, so there is a clear part above it, and the soft slap of the palm. */
const dha = (rate: number) => { let low = 0; return made(rate, 0.75, (t, noise) => { low += (noise() - low) * 0.12; return 0.9 * skin(t, 128, 66, 0.045, 0.24) + 0.7 * skin(t, 214, 142, 0.035, 0.13) + 0.38 * skin(t, 340, 258, 0.025, 0.06) + low * 1.3 * Math.exp(-t / 0.014); }); };
/** The leader's small cymbals, damped by the hands, and a light tick of the stick. */
const tin = (rate: number) => made(rate, 0.34, (t) => [[2090, 0.1, 0.5], [2830, 0.075, 0.34], [3710, 0.05, 0.2], [4980, 0.03, 0.12]].reduce((s, [hz, fade, loud]) => s + Math.sin(PI2 * hz * t) * loud * Math.exp(-t / fade), 0) * Math.min(1, t / 0.004) * (1 + 0.25 * Math.sin(PI2 * 9 * t)) + 0.35 * skin(t, 520, 430, 0.012, 0.03));
/** A bamboo flute, low and round, with a little breath. */
const flute = (rate: number, hz: number, seconds: number) => {
  while (hz > 1000) hz /= 2;
  const long = Math.max(0.18, seconds) + 0.08; let turn = 0, air = 0;
  return made(rate, long, (t, noise) => {
    turn += (PI2 * hz * (1 - 0.02 * Math.exp(-t / 0.03) + 0.005 * Math.sin(PI2 * 4.8 * t) * Math.min(1, t / 0.25))) / rate; air += (noise() - air) * 0.3;
    return (Math.sin(turn) + 0.32 * Math.sin(turn * 2) + 0.1 * Math.sin(turn * 3) + air * (0.05 + 0.3 * Math.exp(-t / 0.03))) * Math.min(1, t / 0.035) * Math.min(1, (long - t) / 0.08);
  });
};

const _ = null;
export const DOLLU_KUNITHA: Dance = {
  id: "dollu-kunitha", start: 3, full: 13, together: 2, joinEvery: 2850, changesAt: [0, 7, 11],
  song: {
    base: 220, pulses: 4,
    // Our own tune. It leaves much room for the drums.
    tune: [
      12, _, _, _, 10, _, 12, _, 7, _, _, _, _, _, _, _, /**/ 5, _, 7, _, 10, _, 7, 5, 3, _, _, _, _, _, _, _,
      12, _, _, 10, 12, _, 15, _, 12, _, _, _, 10, _, 7, _, /**/ 5, _, 3, 5, 7, _, 5, 3, 0, _, _, _, _, _, _, _,
    ],
    steps: [
      { beat: 690, dha: "x...o.x.x...o...", tin: "x...x...", clap: "", bell: "", loud: 0.66 },
      { beat: 610, dha: "x..ox.o.x..ox...", tin: "x...x.o.", clap: "x...", bell: "", loud: 0.71 },
      { beat: 540, dha: "x.ox.ox.x.oxx.o.", tin: "x.o.x.o.", clap: "x...", bell: "", loud: 0.74 },
      { beat: 480, dha: "x.xox.oox.xoxoxo", tin: "x.o.x.oo", clap: "x.x.", bell: "", loud: 0.77 },
    ],
    own: { dha: { name: "dk-dha", make: dha }, tin: { name: "dk-tin", make: tin }, string: { name: "dk-flute", make: flute } },
  },
};

/** The leader stands in the middle. Then the places in the half circle, 0 at the left end and 11 at the right end, in the order they come: always one on each side. */
const ORDER = [-1, 0, 11, 3, 8, 5, 6, 1, 10, 2, 9, 4, 7];
/** A half circle that is open to us. The nearest drummers are big, the far ones small. */
export function fieldFor(w: number, h: number) {
  // The title is at the top left and the buttons at the top right. On a phone they take the whole width, down to about 106px.
  const phone = w <= 700, free = phone ? 108 : w < 1000 ? 92 : 26, tall = Math.min(h * 0.27, w * (phone ? 0.265 : 0.285), 182), k = tall / 100, far = k * 0.66, front = h - (phone ? Math.min(58, h * 0.13) : 66);
  // Above their heads there must be room for the raised drums.
  const cx = phone ? w * 0.545 : w * 0.575, rx = phone ? w * 0.355 : Math.min(w * 0.285, tall * 2.35), back = Math.max(free + 134 * far, front - tall * 1.55), deep = front - back;
  const at = (right: number, near: number): Spot => ({ x: cx + right * rx, y: back + near * deep, k: far + (k - far) * near });
  // Even steps from side to side, so nobody hides behind another, and the ends come towards us.
  const spots = ORDER.map((n) => { if (n < 0) return at(0, 0.8); const t = (n / 11) * 2 - 1, right = 0.75 * t + 0.25 * Math.sin((t * Math.PI) / 2); return at(right, Math.abs(right) ** 2.1 * 0.96); });
  return { w, h, phone, free, tall, front, back, horizon: Math.round(back - tall * 0.16), cx, rx, k, spots };
}
