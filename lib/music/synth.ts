// The sounds of the instruments, worked out number by number. They were made for this app and are not recordings.
// No browser code here, so their pitch and length can be tested.
type Tone = { at: number; loud: number; fade: number };

/** The small drum's own note, a D. The drone below is tuned to it. */
export const SMALL_HZ = 293.66;
/** The big drum starts and settles here: it bends up a little, as when a player presses with the hand. */
export const BIG_HZ = { from: 84, to: 104 };

/** The same "random" numbers each time, so a sound is always the same. */
function hiss() { let x = 1234567; return () => ((x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x3fffffff - 1); }

/** Fades both ends to silence and sets the loudest moment to 1. */
function finish(s: Float32Array<ArrayBuffer>, rate: number) {
  const out = Math.round(rate * 0.03); let top = 0;
  for (let i = 0; i < out; i++) s[s.length - 1 - i] *= i / out;
  for (const x of s) top = Math.max(top, Math.abs(x));
  if (top) for (let i = 0; i < s.length; i++) s[i] /= top;
  return s;
}
/** A struck skin: some tones that fade at their own speed, and the short knock of the finger. `knock.dull` is how much of its hiss is taken away, 0 to 1. */
function strike(rate: number, seconds: number, hz: (t: number) => number, tones: Tone[], knock: { loud: number; fade: number; dull: number }, push = 1) {
  const s = new Float32Array(Math.round(rate * seconds)), noise = hiss(); let turn = 0, low = 0;
  for (let i = 0; i < s.length; i++) {
    const t = i / rate; let x = 0;
    turn += (2 * Math.PI * hz(t)) / rate;
    for (const { at, loud, fade } of tones) x += loud * Math.sin(turn * at) * Math.exp(-t / fade);
    low += (noise() - low) * (1 - knock.dull);
    x = x * Math.min(1, t / 0.0012) + low * knock.loud * Math.exp(-t / knock.fade);
    s[i] = Math.tanh(x * push);
  }
  return finish(s, rate);
}
const still = (hz: number) => () => hz;

/** "Na": the edge of the small drum. The black spot tunes its overtones to 2, 3, 4 and 5 times the note, so it rings like a string. */
export const tablaSmallEdge = (rate: number) => strike(rate, 0.6, still(SMALL_HZ), [
  { at: 1, loud: 0.22, fade: 0.07 }, { at: 2, loud: 0.85, fade: 0.17 }, { at: 3, loud: 0.6, fade: 0.13 }, { at: 4, loud: 0.26, fade: 0.08 }, { at: 5, loud: 0.17, fade: 0.05 }, { at: 7.1, loud: 0.12, fade: 0.012 },
], { loud: 0.9, fade: 0.004, dull: 0.3 });
/** The middle of the small drum: rounder, duller and shorter. */
export const tablaSmall = (rate: number) => strike(rate, 0.34, still(SMALL_HZ), [
  { at: 1, loud: 1, fade: 0.075 }, { at: 2, loud: 0.2, fade: 0.03 }, { at: 0.62, loud: 0.3, fade: 0.02 },
], { loud: 0.7, fade: 0.006, dull: 0.8 });
/** "Ge": the big drum. The overtones let a phone's small speaker carry it. */
export const tablaBig = (rate: number) => strike(rate, 0.6, (t) => BIG_HZ.to - (BIG_HZ.to - BIG_HZ.from) * Math.exp(-t / 0.11), [
  { at: 1, loud: 1, fade: 0.2 }, { at: 2, loud: 0.42, fade: 0.13 }, { at: 3, loud: 0.24, fade: 0.09 }, { at: 4.2, loud: 0.12, fade: 0.03 },
], { loud: 0.6, fade: 0.007, dull: 0.85 }, 1.3);
/** The edge of the big drum: a flat slap that does not ring. */
export const tablaBigEdge = (rate: number) => strike(rate, 0.18, still(190), [
  { at: 1, loud: 0.4, fade: 0.025 }, { at: 2.3, loud: 0.3, fade: 0.018 },
], { loud: 1.8, fade: 0.018, dull: 0.72 });

/** A soft drone of four plucked strings, going round. It joins up with itself, so it can play for ever. The end of each string runs on into the start. */
export function drone(rate: number) {
  const beat = 1.25, n = Math.round(rate * beat * 4), s = new Float32Array(n), sa = SMALL_HZ / 2;
  [sa * 0.75, sa, sa * 1.0015, sa / 2].forEach((hz, k) => {
    const from = Math.round(k * beat * rate), long = Math.round(rate * 6);
    for (let h = 1; h <= 14 && hz * h < rate * 0.4; h++) {
      // The higher parts come a moment later and shimmer, as on a tanpura.
      const step = (2 * Math.PI * hz * h) / rate, loud = 1 / h ** 0.9, swell = 0.02 + h * 0.035, fade = 2.4 / (1 + h * 0.1);
      const turn = 2 * Math.cos(step); let a = Math.sin(-step), b = 0;
      for (let i = 0; i < long; i++) {
        const t = i / rate;
        s[(from + i) % n] += b * loud * (1 - Math.exp(-t / swell)) * Math.exp(-t / fade) * Math.min(1, (6 - t) * 4);
        const c = turn * b - a; a = b; b = c;
      }
    }
  });
  let top = 0; for (const x of s) top = Math.max(top, Math.abs(x));
  return s.map((x) => x / top);
}
