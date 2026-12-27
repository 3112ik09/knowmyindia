// Bihu: who comes, where they stand, where the flowers grow, and the music. No browser code here.
import { made, skin, type Spot } from "./bhangra";
import type { Dance } from "./dances";

const PI2 = Math.PI * 2;
/** The dhol of Assam is smaller and lighter: a bare palm on the deep side. */
const dha = (rate: number) => { let low = 0; return made(rate, 0.4, (t, noise) => { low += (noise() - low) * 0.25; return skin(t, 220, 104, 0.03, 0.1) + 0.35 * skin(t, 400, 212, 0.02, 0.05) + low * 1.1 * Math.exp(-t / 0.01); }); };
/** And one stick on the other side. */
const tin = (rate: number) => { let old = 0; return made(rate, 0.14, (t, noise) => { const x = noise(), high = x - old; old = x; return 0.6 * skin(t, 470, 430, 0.01, 0.026) + 0.35 * skin(t, 760, 730, 0.01, 0.018) + high * 0.4 * Math.exp(-t / 0.007); }); };
/** The pepa, a horn with a reed. It slides up into each note and trembles a little. Very high notes come an octave lower, so it never shrieks. */
const horn = (rate: number, hz: number, seconds: number) => {
  while (hz > 800) hz /= 2;
  const long = Math.max(0.16, seconds) + 0.06; let turn = 0;
  return made(rate, long, (t) => {
    turn += (PI2 * hz * (1 - 0.05 * Math.exp(-t / 0.025) + 0.006 * Math.sin(PI2 * 5.5 * t) * Math.min(1, t / 0.2))) / rate;
    let s = 0; for (let m = 1; m <= 9 && hz * m < 5200; m++) s += (Math.sin(turn * m) * [0, 0.7, 0.75, 1, 0.6, 0.55, 0.3, 0.25, 0.14, 0.1][m]);
    return s * Math.min(1, t / 0.025) * Math.min(1, (long - t) / 0.07) * (0.8 + 0.2 * Math.exp(-t / 0.15));
  });
};

const _ = null;
export const BIHU: Dance = {
  id: "bihu", start: 2, full: 14, together: 2, joinEvery: 2500, changesAt: [0, 6, 10],
  song: {
    base: 233, pulses: 4,
    // Our own tune, of five notes.
    tune: [
      7, _, 9, 7, 12, _, _, 9, 7, _, 4, 7, 9, _, _, _, /**/ 4, _, 7, 4, 2, _, 4, 2, 0, _, 2, 4, 7, _, _, _,
      12, _, 14, 12, 9, _, 12, 9, 7, _, 9, 7, 4, _, _, _, /**/ 7, 9, 7, 4, 2, _, 0, 2, 4, _, 2, _, 0, _, _, _,
    ],
    steps: [
      { beat: 660, dha: "x...x.o.", tin: "..o...x.", clap: "x...", bell: "", loud: 0.7 },
      { beat: 580, dha: "x..ox.o.", tin: "..x..ox.", clap: "x...", bell: "", loud: 0.8 },
      { beat: 510, dha: "x..ox.o.", tin: ".ox..oxo", clap: "x...", bell: "x...", loud: 0.88 },
      { beat: 440, dha: "x.o.x.oo", tin: ".oxo.oxo", clap: "x.x.", bell: "x.x.", loud: 0.92 },
    ],
    own: { dha: { name: "bi-dha", make: dha }, tin: { name: "bi-tin", make: tin }, string: { name: "bi-horn", make: horn } },
  },
};

export type Flower = { x: number; y: number; k: number; lean: number };
/** Two lines, bent a little like a bow: six in front, eight behind them. In the order they come. */
export function fieldFor(w: number, h: number) {
  // The title is at the top left and the buttons at the top right. On a phone they take the whole width, down to about 106px.
  const phone = w <= 700, free = phone ? 108 : w < 1000 ? 92 : 26, tall = Math.min(h * 0.28, w * 0.3, 190), front = h - (phone ? Math.min(46, h * 0.11) : 54), k = tall / 100;
  const cx = phone ? w * 0.565 : w * 0.57, gap = phone ? w * 0.142 : Math.min(w * 0.085, tall * 0.72), deep = tall * Math.min(1.25, Math.max(0.8, (front - free) / tall - 1.05));
  const rows = [{ x: cx, y: front, k, gap, bow: tall * 0.13 }, { x: phone ? w * 0.51 : cx, y: front - deep, k: k * 0.74, gap: gap * (phone ? 0.89 : 0.98), bow: tall * 0.1 }];
  const order: [number, number][] = [[0, -0.5], [1, 0.5], [0, 0.5], [1, -0.5], [0, -1.5], [0, 1.5], [1, -1.5], [1, 1.5], [0, -2.5], [0, 2.5], [1, -2.5], [1, 2.5], [1, -3.5], [1, 3.5]];
  const spots: Spot[] = order.map(([row, at]) => { const o = rows[row], far = at / (row ? 3.5 : 2.5); return { x: o.x + at * o.gap, y: o.y - far * far * o.bow, k: o.k * (1 - far * far * 0.05) }; });
  // Flowers all over the field, further apart and bigger near us.
  const back = rows[1].y, horizon = Math.round(back - tall * 0.42), top = horizon + tall * 0.24, many = phone ? 40 : 64;
  const flowers: Flower[] = Array.from({ length: many }, (_, i) => { const d = ((i * 0.7548 + 0.31) % 1) ** 0.85, x = (i * 0.5698 + 0.13) % 1; return { x: x * w, y: top + d * (h - 5 - top), k: k * (0.42 + d * 0.5), lean: ((i * 41) % 25) - 12 }; });
  return { w, h, phone, free, tall, front, back, horizon, cx, k, spots, flowers };
}
