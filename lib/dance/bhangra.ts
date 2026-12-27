// Bhangra: who comes, where they stand, and the music. No browser code here.
import type { Dance } from "./dances";

const PI2 = Math.PI * 2;
/** Makes a sound from numbers, never louder than 0.95. `noise` is always the same, so a test hears what a visitor hears. */
export function made(rate: number, seconds: number, shape: (t: number, noise: () => number) => number): Float32Array<ArrayBuffer> {
  const out = new Float32Array(Math.ceil(seconds * rate)); let seed = 7, most = 0;
  const noise = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * 2 - 1; };
  for (let i = 0; i < out.length; i++) { const t = i / rate, end = Math.min(1, (seconds - t) / 0.02); out[i] = shape(t, noise) * end; most = Math.max(most, Math.abs(out[i])); }
  if (most) for (let i = 0; i < out.length; i++) out[i] *= 0.95 / most;
  return out;
}
/** A drum skin: a tone that falls from one pitch to another, and dies away. */
export const skin = (t: number, from: number, to: number, slide: number, fade: number) => Math.sin(PI2 * (to * t + (from - to) * slide * (1 - Math.exp(-t / slide)))) * Math.min(1, t / 0.002) * Math.exp(-t / fade);

/** The deep side of the dhol, hit with the thick bent stick. */
const dha = (rate: number) => { let low = 0; return made(rate, 0.6, (t, noise) => { low += (noise() - low) * 0.18; return skin(t, 190, 68, 0.035, 0.17) + 0.45 * skin(t, 290, 132, 0.03, 0.08) + low * 1.6 * Math.exp(-t / 0.012); }); };
/** The sharp side, hit with the thin stick. */
const tin = (rate: number) => { let old = 0; return made(rate, 0.18, (t, noise) => { const x = noise(), high = x - old; old = x; return 0.6 * skin(t, 560, 505, 0.01, 0.03) + 0.4 * skin(t, 905, 860, 0.01, 0.022) + high * 0.55 * Math.exp(-t / 0.009); }); };
/** One bright plucked string, as on a small folk lute. */
const pluck = (rate: number, hz: number, seconds: number) => made(rate, Math.min(0.9, seconds + 0.2), (t) => { let s = 0; for (let m = 1; m <= 8 && hz * m < 9000; m++) s += (Math.sin(PI2 * hz * m * t) * (m % 2 ? 1 : 0.7) * Math.exp(-t * (4 + m * 1.6))) / m ** 0.8; return s * Math.min(1, t / 0.003); });

const _ = null;
export const BHANGRA: Dance = {
  id: "bhangra", start: 2, full: 14, together: 2, joinEvery: 2500, changesAt: [0, 6, 10],
  song: {
    // A beat has two halves that swing: long, short, long, short. That is parts 0, 2, 3 and 5.
    base: 220, pulses: 6,
    // Our own tune.
    tune: [
      12, _, 12, 9, _, 7, 9, _, _, _, _, _, /**/ 12, _, 12, 9, _, 7, 5, _, 7, 4, _, _,
      4, _, 5, 7, _, 7, 9, _, 7, 5, _, 4, /**/ 2, _, 4, 5, _, 4, 0, _, _, _, _, _,
    ],
    steps: [
      { beat: 680, dha: "x.......o.x.", tin: "..xx.o......", clap: "x.....", bell: "", loud: 0.8 },
      { beat: 600, dha: "x....o..x.x.", tin: "..xx.x.x....", clap: "x.....", bell: "", loud: 0.9 },
      { beat: 530, dha: "x....o..x.x.", tin: "o.xx.xo.o..x", clap: "x..x..", bell: "x.....", loud: 1 },
      { beat: 460, dha: "x..x.ox.o.x.", tin: "o.xo.xo.xo.x", clap: "x..x..", bell: "x..x..", loud: 1 },
    ],
    own: { dha: { name: "bh-dha", make: dha }, tin: { name: "bh-tin", make: tin }, string: { name: "bh-pluck", make: pluck } },
  },
};

export type Spot = { x: number; y: number; k: number };
/** Three loose rows that look at us: three in front, four behind them, seven at the back. In the order they come. `k`: their size, 1 is 100 tall. */
export function fieldFor(w: number, h: number) {
  // The title is at the top left and the buttons at the top right. On a phone they take the whole width, down to about 106px.
  const phone = w <= 700, free = phone ? 108 : w < 1000 ? 92 : 26, tall = Math.min(h * 0.27, w * 0.31, 190), front = h - (phone ? Math.min(52, h * 0.12) : 58), k = tall / 100;
  const cx = phone ? w / 2 : w * 0.56, gap = phone ? w * 0.222 : Math.min(w * 0.115, tall * 0.98);
  // Where the picture is high, the rows stand further apart, so everyone can be seen.
  const deep = tall * Math.min(1.4, Math.max(0.94, (front - free) / tall - 0.95));
  const rows = [{ y: front, k, gap }, { y: front - deep * 0.54, k: k * 0.82, gap: gap * (phone ? 0.95 : 1.15) }, { y: front - deep, k: k * 0.67, gap: gap * (phone ? 0.59 : 0.8) }];
  const order: [number, number][] = [[0, -1], [0, 1], [0, 0], [1, -0.5], [1, 0.5], [1, -1.5], [1, 1.5], [2, 0], [2, -1], [2, 1], [2, -2], [2, 2], [2, -3], [2, 3]];
  // Loose rows: nobody stands exactly in line.
  const spots: Spot[] = order.map(([row, at], i) => ({ x: cx + at * rows[row].gap + (row ? ((i * 37) % 9) - 4 : 0) * k * 0.6, y: rows[row].y + (((i * 53) % 7) - 3) * k * 0.9, k: rows[row].k }));
  return { w, h, phone, free, tall, front, cx, k, back: rows[2].y, horizon: Math.round(rows[2].y - tall * 0.34), spots, drummer: { x: phone ? w - 42 * k : cx + gap * 2.35, y: phone ? front + 30 : front + 6, k: k * (phone ? 0.86 : 1.02) } };
}
