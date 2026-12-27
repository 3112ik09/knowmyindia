// The music of a dance, made from numbers. No recordings, and no browser code: the page plays exactly these sounds, and the tests hear them too.

export type Step = {
  /** From one beat to the next, in ms. */
  beat: number;
  /** One letter for each part of a beat: x is a hit, o a soft one, a dot is nothing. */
  dha: string; tin: string; clap: string; bell: string;
  loud: number;
};
/** A sound that a dance makes itself, in place of the shared one. `name` keeps it apart from the others. Numbers from -1 to 1. */
export type Own = { name: string; make: (rate: number, hz: number, seconds: number) => Float32Array<ArrayBuffer> };
export type Song = {
  /** The lowest note of the tune, in Hz. */
  base: number;
  /** Parts of one beat. */
  pulses: number;
  tune: (number | null)[];
  /** One for each step of the dance, and one more for the finale. */
  steps: Step[];
  /** Its own drums, bells or strings. Only the full music has them: the soft music stays the same, because it is tested against the clap detector. */
  own?: Partial<Record<"dha" | "tin" | "clap" | "bell" | "string", Own>>;
};
/** `full`: drums, claps, bells and a tune. `soft`: for when the microphone listens for claps. Nothing in it starts suddenly, so it cannot be taken for one. */
export type Mood = "full" | "soft";
type Full = "dha" | "tin" | "clap" | "bell" | "string"; type Soft = "whoom" | "flute" | "glow";
/** One sound: `after` ms from the beat, `long` ms, at `hz` if it is a note. */
export type Hit = { voice: Full | Soft; after: number; loud: number; hz?: number; long?: number; people?: number; own?: Own };

const at = (pattern: string, i: number) => (pattern ? ({ x: 1, o: 0.4 } as Record<string, number>)[pattern[i % pattern.length]] ?? 0 : 0);
export const claps = (s: Song, step: number, n: number) => at(s.steps[step].clap, n * s.pulses) > 0;

/** Everything that sounds from beat number `n` until the next one. `people`: how many clap along. */
const dressed = (s: Song, hits: Hit[]) => (s.own ? hits.map((h) => { const own = s.own![h.voice as "dha"]; return own ? { ...h, own } : h; }) : hits);
export function hitsFor(s: Song, step: number, n: number, mood: Mood, people = 4): Hit[] {
  const { beat, loud, ...p } = s.steps[step], part = beat / s.pulses, hits: Hit[] = [];
  for (let i = 0; i < s.pulses; i++) {
    const k = n * s.pulses + i, after = i * part, note = s.tune[k % s.tune.length];
    const deep = at(p.dha, k), high = at(p.tin, k), hands = at(p.clap, k), bell = at(p.bell, k);
    if (mood === "full") {
      if (deep) hits.push({ voice: "dha", after, loud: deep * loud * 0.8 });
      if (high) hits.push({ voice: "tin", after, loud: high * loud * 0.42 });
      if (hands) hits.push({ voice: "clap", after, loud: hands * loud * 0.34, people });
      if (bell) hits.push({ voice: "bell", after, loud: bell * loud * 0.1 });
    } else if (deep === 1) hits.push({ voice: "whoom", after, loud: 0.2 * loud });
    if (note !== null) {
      let rings = 1; while (rings < 6 && s.tune[(k + rings) % s.tune.length] === null) rings++;
      const hz = s.base * 2 ** (note / 12), long = Math.round((rings * part) / 10) * 10;
      hits.push(mood === "full" ? { voice: "string", after, loud: 0.3 * loud, hz, long } : { voice: "flute", after, loud: 0.17, hz, long });
      if (mood === "full" && step >= 2) hits.push({ voice: "string", after, loud: 0.11, hz: hz * 2, long });
    }
  }
  return dressed(s, hits);
}
/** The last beat of all, together. */
export const lastHits = (s: Song): Hit[] => dressed(s, [
  { voice: "dha", after: 0, loud: 1.1 }, { voice: "tin", after: 0, loud: 0.5 }, { voice: "clap", after: 0, loud: 0.9, people: 9 },
  ...[0, 4, 7, 12].map((n, i): Hit => ({ voice: "string", after: i * 18, loud: 0.3, hz: s.base * 2 ** (n / 12), long: 900 })), { voice: "bell", after: 60, loud: 0.3 },
]);
/** A clap of the visitor. With the microphone on they hear their own hands, and the music only warms up. */
export const clapHits = (s: Song, mood: Mood, n: number): Hit[] => {
  const hz = s.base * 2 ** ([12, 16, 19, 24][n % 4] / 12);
  return mood === "full" ? [{ voice: "clap", after: 0, loud: 0.8, people: 2, ...(s.own?.clap && { own: s.own.clap }) }, { voice: "string", after: 0, loud: 0.16, hz: hz * 2, long: 260 }] : [{ voice: "glow", after: 0, loud: 0.08, hz, long: 420 }];
};
/** Someone joins. */
export const joinHits = (s: Song, mood: Mood): Hit[] => mood === "full"
  ? [0, 1, 2].map((i) => ({ voice: "bell", after: 60 + i * 80, loud: 0.16 }))
  : [7, 12].map((n, i) => ({ voice: "glow", after: 60 + i * 180, loud: 0.08, hz: s.base * 2 ** (n / 12), long: 420 }));

/** Samples in a second. Enough for a clap, and half the work for a phone. */
export const RATE = 24000;
const PI2 = Math.PI * 2;
/** Always the same noise, so a test hears what a visitor hears. */
const maker = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * 2 - 1; };
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 0.5 - Math.cos(x * Math.PI) / 2);
export const keyOf = (h: Hit) => [h.own?.name ?? h.voice, h.hz?.toFixed(1), h.long, h.people].join();

/** The sound of one hit, as numbers from -1 to 1, before its loudness. */
export function render(h: Hit): Float32Array<ArrayBuffer> {
  if (h.own) return h.own.make(RATE, h.hz ?? 262, (h.long ?? 300) / 1000);
  const hz = h.hz ?? 262, long = (h.long ?? 300) / 1000, noise = maker(7);
  const secs = { dha: 0.5, tin: 0.2, clap: 0.2, bell: 0.5, string: long + 0.35, whoom: 0.62, flute: long + 0.16, glow: long + 0.2 }[h.voice], out = new Float32Array(Math.ceil(secs * RATE));
  /** Adds a tone whose pitch slides from one note to another in about `slide` seconds. */
  const tone = (from: number, to: number, slide: number, shape: (t: number) => number) => {
    let turn = 0;
    for (let i = 0; i < out.length; i++) { const t = i / RATE; turn += (PI2 * (to + (from - to) * Math.exp(-t / slide))) / RATE; out[i] += Math.sin(turn) * shape(t); }
  };
  /** Adds a burst of noise around one pitch. */
  const puff = (start: number, pitch: number, wide: number, fade: number, loud: number) => {
    const w = (PI2 * pitch) / RATE, a = Math.sin(w) / (2 * wide), k = 1 / (1 + a), c = 2 * Math.cos(w) * k, d = (1 - a) * k; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = Math.floor(start * RATE); i < out.length; i++) { const x = noise(), y = a * k * (x - x2) + c * y1 - d * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; out[i] += y * loud * Math.exp(-(i / RATE - start) / fade); }
  };
  const hit = (fade: number, loud = 1) => (t: number) => loud * Math.min(1, t / 0.003) * Math.exp(-t / fade);
  if (h.voice === "dha") { tone(168, 74, 0.03, hit(0.11, 0.7)); tone(236, 118, 0.03, hit(0.06, 0.3)); puff(0, 480, 0.9, 0.02, 1); puff(0, 2100, 1.2, 0.006, 0.5); }
  if (h.voice === "tin") { tone(415, 392, 0.02, hit(0.04, 0.6)); tone(655, 618, 0.02, hit(0.025, 0.3)); puff(0, 2600, 1.4, 0.012, 1); }
  if (h.voice === "clap") for (let i = 0; i < (h.people ?? 1); i++) puff(i ? 0.014 + noise() * 0.014 : 0, 1050 + ((i * 397) % 900), 1.3, 0.016 + i * 0.001, (i ? 1.1 : 2.2) / Math.sqrt(h.people ?? 1));
  if (h.voice === "bell") [2637, 3951, 5274].forEach((f, i) => tone(f, f, 1, hit(0.12 / (i + 1), 0.5 / (i + 1))));
  // A plucked string: the higher parts of the note die first.
  if (h.voice === "string") [1, 2, 3, 4, 5].forEach((m) => tone(hz * m * 1.004, hz * m, 0.05, (t) => (0.62 / m ** 1.3) * Math.min(1, t / 0.006) * Math.exp((-t * (1 + m * 0.8)) / 0.55) * ease((secs - t) / 0.12)));
  // From here on, everything swells for longer than the clap detector looks back.
  if (h.voice === "whoom") [1, 2, 3].forEach((m) => tone(126 * m, 108 * m, 0.12, (t) => (0.7 / m) * ease(t / 0.09) * (t < 0.09 ? 1 : Math.exp(-(t - 0.09) / 0.15)) * ease((secs - t) / 0.1)));
  if (h.voice === "flute" || h.voice === "glow") [1, 2, 3].forEach((m) => tone(hz * m, hz * m, 1, (t) => [0, 0.7, 0.24, 0.1][m] * (1 + 0.05 * Math.sin(PI2 * 5 * t)) * ease(t / (h.voice === "glow" ? 0.13 : 0.1)) * ease((secs - t) / 0.16)));
  return out;
}
/** The hum under everything: two seconds that join without a seam. It keeps the soft music from ever falling silent, so nothing stands out from it. */
export function renderHum(base: number): Float32Array<ArrayBuffer> {
  const out = new Float32Array(RATE * 2), parts = [[0.5, 0.16], [0.75, 0.13], [1, 0.16], [1.5, 0.11], [2, 0.06], [2.5, 0.025], [3, 0.03]];
  for (const [m, loud] of parts) { const hz = Math.round(base * m * 2) / 2, slow = m > 1 ? 1 : 0.5; for (let i = 0; i < out.length; i++) { const t = i / RATE; out[i] += Math.sin(PI2 * hz * t + m) * loud * (1 + 0.15 * Math.sin(PI2 * slow * t + m * 2)); } }
  return out;
}
export const HUM = { full: 0.28, soft: 0.45 };

export type Beat = { at: number; n: number; step: number; gap: number; clap: boolean; last?: boolean };
/** Keeps the time of the music, also when there is no sound. All times are in ms. */
export class Groove {
  on = false;
  private n = 0; private next = 0; private step = 0; private wanted = 0; private left = Infinity;
  constructor(private song: Song) {}
  start(at: number, step = 0) { this.on = true; this.n = 0; this.next = at; this.step = this.wanted = step; this.left = Infinity; }
  stop() { this.on = false; }
  /** A new step begins on an even beat, so the music never trips. */
  change(step: number) { this.wanted = step; }
  /** A last quick run of so many beats, and then one together. Then silence. */
  finish(beats: number) { this.wanted = this.song.steps.length - 1; this.left = beats; }
  /** The beats that fall before `until`. Beats that were missed, as in a page nobody looks at, are left out. */
  due(now: number, until: number): Beat[] {
    const got: Beat[] = [];
    while (this.on && this.next < until) {
      if (this.n % 2 === 0 || this.left !== Infinity) this.step = this.wanted;
      const gap = this.song.steps[this.step].beat, last = this.left <= 0;
      if (this.next > now - gap || last) got.push({ at: Math.max(now, this.next), n: this.n, step: this.step, gap, clap: last || claps(this.song, this.step, this.n), ...(last && { last }) });
      this.n++; this.next += gap; this.left--;
      if (last) this.on = false;
    }
    return got;
  }
}
