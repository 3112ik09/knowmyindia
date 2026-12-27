// Cheraw, the bamboo dance: who comes, where the poles lie, when they shut, and the music. No browser code here.
import { made, skin, type Spot } from "./bhangra";
import type { Dance } from "./dances";
import type { Own } from "./music";

const PI2 = Math.PI * 2;
/** A big drum, and a deep gong that rings on under it. */
const drum = (rate: number) => { let low = 0; return made(rate, 1, (t, noise) => { low += (noise() - low) * 0.15; const gong = [[1, 0.5, 0.4], [2, 0.42, 0.34], [2.76, 0.2, 0.22], [3.9, 0.1, 0.13]].reduce((s, [m, loud, fade]) => s + loud * Math.sin(PI2 * 104 * m * t) * Math.exp(-t / fade), 0) * Math.min(1, t / 0.012); return 0.8 * skin(t, 165, 82, 0.03, 0.13) + low * 0.9 * Math.exp(-t / 0.01) + gong * 0.55; }); };
/** Hollow wood on wood: a few short tones that do not fit together, and a dry click. */
const wood = (t: number, hz: number, fade: number, click: number) => (t < 0 ? 0 : (Math.sin(PI2 * hz * t) + 0.6 * Math.sin(PI2 * hz * 1.83 * t) * Math.exp(-t / fade) + 0.35 * Math.sin(PI2 * hz * 2.9 * t) * Math.exp(-t / (fade * 0.5))) * Math.min(1, t / 0.0008) * Math.exp(-t / fade) + click * Math.exp(-t / 0.003));
/** One pole taps the base it lies on. */
const tap = (rate: number) => { let old = 0; return made(rate, 0.14, (t, noise) => { const x = noise(), high = x - old; old = x; return wood(t, 1040, 0.014, high * 0.3); }); };
/** Two long poles snap together: a clack, and a second one just after, because the poles bounce. */
export const SNAP: Own = { name: "ch-snap", make: (rate) => { let old = 0; return made(rate, 0.22, (t, noise) => { const x = noise(), high = x - old; old = x; return wood(t, 690, 0.024, high * 0.5) + 0.4 * wood(t - 0.021, 760, 0.018, high * 0.3); }); } };
/** The tune: small gongs, struck softly. Very high notes come an octave lower. */
const gong = (rate: number, hz: number, seconds: number) => { while (hz > 900) hz /= 2; return made(rate, Math.min(1.1, seconds + 0.35), (t) => [[1, 1, 0.42], [2, 0.36, 0.26], [3.01, 0.14, 0.14], [4.2, 0.07, 0.06]].reduce((s, [m, loud, fade]) => s + loud * Math.sin(PI2 * hz * m * t) * Math.exp(-t / fade), 0) * Math.min(1, t / 0.006)); };

const _ = null;
export const CHERAW: Dance = {
  id: "cheraw", start: 2, full: 12, together: 2, joinEvery: 3000, changesAt: [0, 6, 10],
  song: {
    base: 247, pulses: 4,
    // Our own tune, of five notes.
    tune: [
      0, _, 4, _, 7, _, 4, _, 9, _, 7, 4, 7, _, _, _, /**/ 4, _, 7, _, 9, _, 12, _, 9, 7, 4, _, 2, _, _, _,
      12, _, 9, _, 7, _, 9, _, 4, _, 7, 9, 4, _, _, _, /**/ 2, _, 4, _, 7, _, 4, 2, 0, _, 2, _, 0, _, _, _,
    ],
    // The poles shut where `clap` has an x. Before that they tap the bases below them.
    steps: [
      { beat: 680, dha: "x.......", tin: "....x.x.", clap: "x.......", bell: "", loud: 0.76 },
      { beat: 610, dha: "x...o...", tin: "..x...x.", clap: "x...", bell: "", loud: 0.84 },
      { beat: 540, dha: "x.....o.", tin: "..xo..xx", clap: "x...", bell: "", loud: 0.9 },
      { beat: 480, dha: "x...x.o.", tin: "..xx..xx", clap: "x...", bell: "", loud: 0.95 },
    ],
    own: { dha: { name: "ch-drum", make: drum }, clap: SNAP, tin: { name: "ch-tap", make: tap }, string: { name: "ch-gong", make: gong } },
  },
};

/** Before a beat the poles close in EARLY ms, so wood meets wood on it. A clap of the visitor cannot be known before: then they close in SNAP_MS. */
export const EARLY = 120, SNAP_MS = 36, HOLD = 105, OPEN = 150;
/** How far shut the poles are, from 0 to 1. `ms`: since the moment they meet, so minus is before it. */
export function shut(ms: number, early = EARLY) {
  if (ms < -early || ms > HOLD + OPEN) return 0;
  if (ms < 0) return (1 + ms / early) ** 2;
  return ms < HOLD ? 1 : 0.5 + Math.cos(((ms - HOLD) / OPEN) * Math.PI) / 2;
}
/** Half the way between two open poles, in hundredths of a dancer. */
export const GAP = 10.5;
/** How far up the feet are, from 0 to 1. It follows from the poles and from nothing else, so no foot is ever down between poles that are shut. */
export const feetUp = (s: number) => 1 - (1 - Math.min(1, s * 2.4)) ** 2;

/** One pair of poles, with a person at each end. It comes when more than `after` dancers are there. */
export type Pair = { y: number; k: number; after: number };
/** Three pairs of poles, one behind the other, across two bases. Three dancers in front, four in the middle, five at the back. In the order they come. */
export function fieldFor(w: number, h: number) {
  // The title is at the top left and the buttons at the top right. On a phone they take the whole width, down to about 106px.
  const phone = w <= 700, free = phone ? 108 : w < 1000 ? 92 : 26, tall = Math.min(h * 0.28, w * 0.27, 186), front = h - (phone ? Math.min(44, h * 0.11) : 54), k = tall / 100;
  // On a phone the guide stands at the left, so everything is a little to the right.
  const left = 54, cx = phone ? (left + w - 5) / 2 : w * 0.57, reach = phone ? (w - 5 - left) / 2 / k - 38 : Math.min(146, (w - cx - 8) / k - 38), gap = Math.min(60, (reach - 18) / 2);
  const deep = tall * Math.min(1.35, Math.max(0.72, (front - free) / tall - 0.86)), far = 0.68, drop = deep / (1 - far);
  /** The ground gets smaller the further it is away: `z` 1 is the front pair. */
  const row = (z: number) => ({ y: front - drop * (1 - 1 / z), k: k / z }), last = 1 / far, mid = (1 + last) / 2;
  const pairs: Pair[] = [{ ...row(1), after: 0 }, { ...row(mid), after: 3 }, { ...row(last), after: 7 }];
  const order: [number, number][] = [[0, -1], [0, 1], [0, 0], [1, -0.5], [1, 0.5], [1, -1.5], [1, 1.5], [2, 0], [2, -1], [2, 1], [2, -2], [2, 2]];
  const spots: Spot[] = order.map(([p, at]) => ({ x: cx + at * gap * pairs[p].k, y: pairs[p].y, k: pairs[p].k }));
  return { w, h, phone, free, tall, front, cx, k, reach, gap, order, spots, pairs, near: row(0.88), away: row(last + 0.14), back: pairs[2].y, horizon: Math.round(pairs[2].y - tall * 0.2) };
}
