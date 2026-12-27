// Ghoomar: who comes, the wide circle they walk in, how a skirt opens, and the music. No browser code here.
import { made, skin, type Spot } from "./bhangra";
import type { Dance } from "./dances";

const PI2 = Math.PI * 2;
/** A dhol played softly with the hand: round and warm. */
const dha = (rate: number) => { let low = 0; return made(rate, 0.5, (t, noise) => { low += (noise() - low) * 0.16; return skin(t, 178, 92, 0.035, 0.14) + 0.4 * skin(t, 300, 184, 0.025, 0.07) + low * 0.9 * Math.exp(-t / 0.012); }); };
/** Its small side, and the bells at the ankles. */
const tin = (rate: number) => { let old = 0; return made(rate, 0.2, (t, noise) => { const x = noise(), high = x - old; old = x; return 0.6 * skin(t, 455, 410, 0.012, 0.035) + 0.12 * skin(t, 2900, 2900, 0.01, 0.05) + 0.09 * skin(t, 4150, 4150, 0.01, 0.04) + high * 0.25 * Math.exp(-t / 0.008); }); };
/** A bowed string that sings almost like a voice: it leans into a note from below and trembles late. */
const bow = (rate: number, hz: number, seconds: number) => {
  while (hz > 900) hz /= 2;
  const long = Math.max(0.2, seconds) + 0.12; let turn = 0;
  return made(rate, long, (t) => {
    turn += (PI2 * hz * (1 - 0.035 * Math.exp(-t / 0.045) + 0.007 * Math.sin(PI2 * 5.2 * t) * Math.min(1, t / 0.3))) / rate;
    let s = 0; for (let m = 1; m <= 8 && hz * m < 5000; m++) { const f = hz * m; s += (Math.sin(turn * m) / m) * (0.55 + 1.1 * Math.exp(-(((f - 850) / 380) ** 2)) + 0.5 * Math.exp(-(((f - 1700) / 500) ** 2))); } // two warm places, as in a mouth that sings "aa"
    return s * Math.min(1, t / 0.05) * Math.min(1, (long - t) / 0.12);
  });
};

const _ = null;
export const GHOOMAR: Dance = {
  id: "ghoomar", start: 2, full: 12, together: 2, joinEvery: 2850, changesAt: [0, 6, 10],
  song: {
    // Three parts in a beat, so it rolls round and round.
    base: 247, pulses: 3,
    // Our own tune.
    tune: [
      0, _, 4, 5, _, 7, 9, _, 7, 5, _, _, /**/ 4, _, 5, 7, _, 4, 2, _, 0, 2, _, _,
      7, _, 9, 12, _, 11, 9, _, 7, 9, _, _, /**/ 7, _, 5, 4, _, 5, 2, _, 4, 0, _, _,
    ],
    steps: [
      { beat: 700, dha: "x....ox..o..", tin: "..o.o...o.o.", clap: "", bell: "", loud: 0.7 },
      { beat: 610, dha: "x..o.ox..o.o", tin: "..x.o...x.oo", clap: "x.....", bell: "", loud: 0.8 },
      { beat: 530, dha: "x.oo.ox.oo.o", tin: "..xo.o.oxo.x", clap: "x.....", bell: "x.....", loud: 0.88 },
      { beat: 460, dha: "x.oo.ox.oxoo", tin: ".oxo.x.oxoxo", clap: "x..x..", bell: "x..x..", loud: 0.92 },
    ],
    own: { dha: { name: "gh-dha", make: dha }, tin: { name: "gh-tin", make: tin }, string: { name: "gh-bow", make: bow } },
  },
};

/** One dancer who turns. `phi`: the way she looks, 0 is at us. `cloth`: the same for the hem, which comes after her. `open`: 0 the skirt hangs, 1 it is wide. */
export type Turn = { phi: number; speed: number; goal: number; cloth: number; clothSpeed: number; open: number; opening: number };
export const standing = (): Turn => ({ phi: 0, speed: 0, goal: 0, cloth: 0, clothSpeed: 0, open: 0, opening: 0 });
/** Asks for one whole turn. Fast tapping does not wind her up for ever. */
export const spinOnce = (d: Turn) => { if (d.goal - d.phi < Math.PI * 2.4) d.goal = Math.round((d.goal + PI2) / PI2) * PI2; };
/** The body turns, the hem is pulled after it and swings past it, and the speed throws the cloth outwards. It falls slower than it rises. `most`: how wide it can be. */
export function whirl(d: Turn, dt: number, most: number) {
  for (let left = dt; left > 1e-6; left -= 0.01) {
    const s = Math.min(0.01, left);
    d.speed += ((d.goal - d.phi) * 24 - d.speed * 8.4) * s; d.phi += d.speed * s;
    d.clothSpeed += ((d.phi - d.cloth) * 62 - (d.clothSpeed - d.speed) * 6) * s; d.cloth += d.clothSpeed * s;
    const to = Math.min(1, Math.abs(d.clothSpeed) / 6.5) * most, up = to > d.open;
    d.opening += ((to - d.open) * (up ? 85 : 26) - d.opening * (up ? 11 : 5.6)) * s; d.open = Math.max(0, d.open + d.opening * s);
  }
}

/** Which of the twelve places, in the order they come: always one across from the other, so the circle stays even while it grows. */
const ORDER = [0, 6, 3, 9, 1, 7, 4, 10, 2, 8, 5, 11];
/** How near the middle they go, counted in circles. */
const INNER = 0.56;
/** A wide circle, seen a little from above. While it turns, every second dancer goes in and the others come out, and then they change. */
export function fieldFor(w: number, h: number) {
  // The title is at the top left and the buttons at the top right. On a phone they take the whole width, down to about 106px.
  const phone = w <= 700, free = phone ? 108 : w < 1000 ? 92 : 26, tall = Math.min(h * 0.28, w * 0.3, 190), k = tall / 100, far = k * 0.7, front = h - (phone ? Math.min(46, h * 0.11) : 52);
  const rx = phone ? w * 0.34 : Math.min(w * 0.27, tall * 2.2), cx = phone ? w * 0.535 : w * 0.575, back = Math.max(free + 114 * far, front - tall * (phone ? 1.75 : 1.5)), ry = (front - back) / 2, cy = front - ry;
  /** Where dancer `i` is when the circle has turned so far. `weave`: 1 the even ones are outside, -1 the odd ones. */
  const place = (i: number, turned: number, weave: number): Spot => {
    const slot = ORDER[i], a = turned + Math.PI * 0.44 + (slot / 12) * PI2, out = (1 + INNER) / 2 + ((slot % 2 ? -1 : 1) * weave * (1 - INNER)) / 2;
    return { x: cx + Math.cos(a) * rx * out, y: cy + Math.sin(a) * ry * out, k: far + ((k - far) * (Math.sin(a) * out + 1)) / 2 };
  };
  return { w, h, phone, free, tall, front, back, horizon: Math.round(back - tall * 0.2), cx, cy, rx, ry, k, place, spots: ORDER.map((_, i) => place(i, 0, 1)) };
}
