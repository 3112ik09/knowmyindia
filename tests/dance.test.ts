import { describe, expect, test } from "vitest";
import { angleOf, floorFor, inCircle, looks, onward, SLOTS } from "@/lib/dance/circle";
import { CONTENT } from "@/lib/content";
import { GARBA } from "@/lib/dance/dances";
import { clapHits, Groove, HUM, hitsFor, joinHits, lastHits, RATE as MADE, render, renderHum, type Beat, type Hit, type Mood } from "@/lib/dance/music";
import { Beats, Circle, reply } from "@/lib/dance/rhythm";
import { Detector, FRAME_MS, measure, type Want } from "@/lib/voice/detect";

// Made-up sound at 48 kHz, as in voice.test.ts.
const RATE = 48000, FRAME = (RATE * FRAME_MS) / 1000;
let seed = 7;
const noise = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * 2 - 1; };
type Sound = (t: number) => number; // t in seconds since it began
const clap = (size = 0.8, fade = 0.012): Sound => (t) => noise() * size * Math.exp(-t / fade);
/** A spoken "ta!": a short burst, then a vowel. */
const ta = (size = 0.25, long = 0.12): Sound => (t) => (t < 0.012 ? noise() * size : t < long ? size * Math.min(1, t / 0.02) * Math.min(1, (long - t) / 0.04) * [1, 2, 3, 4].reduce((a, h) => a + Math.sin(2 * Math.PI * 170 * h * t) / h, 0) : 0);
/** When beats are heard, in ms. `at` says when each sound begins. */
function hear(at: number[], sound: () => Sound, { ms = 6000, room = 0.002, want = "beat" as Want, guide = false } = {}) {
  const d = new Detector(), out: { heard: string; at: number }[] = [], s = new Float32Array(FRAME), sounds = at.map(() => sound());
  for (let i = 0; i < ms / FRAME_MS; i++) {
    for (let j = 0; j < FRAME; j++) {
      const t = (i * FRAME + j) / RATE;
      s[j] = noise() * room + sounds.reduce((a, f, k) => { const x = t - at[k] / 1000; return x >= 0 && x < 0.5 ? a + f(x) : a; }, 0);
    }
    const heard = d.push(measure(s, RATE), want, guide);
    if (heard) out.push({ heard, at: i * FRAME_MS });
  }
  return out;
}
const every = (gap: number, n: number, from = 1000) => Array.from({ length: n }, (_, i) => from + i * gap);

describe("hearing beats", () => {
  test("hears each clap once, within 30 ms, slow or quick", () => {
    for (const gap of [720, 460, 300, 210]) {
      const at = every(gap, 6), got = hear(at, () => clap());
      expect(got.map((g) => g.heard), String(gap)).toEqual(at.map(() => "beat"));
      got.forEach((g, i) => expect(Math.abs(g.at - at[i])).toBeLessThanOrEqual(30));
    }
  });
  test("an echoing room does not make two beats out of one", () => {
    expect(hear(every(500, 5), () => clap(0.8, 0.05))).toHaveLength(5);
  });
  test("a spoken ta counts, soft or loud", () => {
    for (const size of [0.12, 0.4]) expect(hear(every(450, 4), () => ta(size)), String(size)).toHaveLength(4);
  });
  test("one long aah is one beat", () => {
    expect(hear([1000], () => ta(0.3, 0.45))).toHaveLength(1);
  });
  test("claps are heard in a noisy hall, and steady noise is nothing", () => {
    expect(hear(every(500, 4), () => clap(), { room: 0.04 })).toHaveLength(4);
    for (const room of [0.002, 0.05, 0.2]) expect(hear([], () => clap(), { room }), String(room)).toEqual([]);
  });
  test("the old clap still counts a quick pair once", () => {
    expect(hear([1000, 1300, 2600], () => clap(), { want: "clap" }).map((h) => h.heard)).toEqual(["clap", "clap"]);
    expect(hear(every(400, 5), () => clap(), { want: "nothing" })).toEqual([]);
  });
});

describe("whose clap counts", () => {
  test("a finger that the microphone hears too is one clap", () => {
    const b = new Beats();
    expect(b.take(1000, "touch")).toBe(true); expect(b.take(1060, "mic")).toBe(false);
    expect(b.take(1300, "touch")).toBe(true); expect(b.take(1500, "mic")).toBe(false); expect(b.take(1600, "mic")).toBe(true);
  });
  test("our own loud music is not a clap, but a finger always is", () => {
    const b = new Beats(); b.deafUntil(2000);
    expect(b.take(1900, "mic")).toBe(false); expect(b.take(1900, "touch")).toBe(true); expect(b.take(2200, "mic")).toBe(true);
  });
});

describe("filling the circle", () => {
  /** Seconds from the first clap until everyone is there. */
  const fill = (gap: number) => { const c = new Circle(GARBA); let t = 5000; for (; ; t += gap) { c.clap(t); if (c.full) return (t - 5000) / 1000; } };
  test("takes 10 to 16 seconds at any natural speed, and mashing is no quicker", () => {
    for (const gap of [70, 150, 300, 450, 600, 800, 1000, 1300]) { expect(fill(gap), String(gap)).toBeGreaterThanOrEqual(10); expect(fill(gap), String(gap)).toBeLessThanOrEqual(16); }
    expect(fill(2000)).toBeLessThan(22);
    const slow = new Circle(GARBA); for (let t = 0; !slow.full; t += 3000) slow.clap(t); expect(slow.claps).toBe(6); // six claps are enough
  });
  test("the first clap brings two at once, nobody comes without a clap, and a rest saves up nothing", () => {
    const c = new Circle(GARBA);
    expect(c.joined).toBe(4); expect(c.clap(1000)).toBe(2); expect(c.clap(1200)).toBe(0); expect(c.joined).toBe(6);
    expect([60_000, 60_300, 60_600, 60_900].map((t) => c.clap(t))).toEqual([2, 0, 2, 0]);
  });
  test("the beat changes three times as it fills, each quicker, and it ends with a full circle", () => {
    const c = new Circle(GARBA), steps = new Set<number>(); for (let t = 0; !c.full; t += 2500) { c.clap(t); steps.add(c.step); }
    expect([...steps]).toEqual([0, 1, 2]); expect(c.joined).toBe(SLOTS); expect(c.filled).toBe(1);
    const beats = GARBA.song.steps.map((s) => s.beat); expect(beats).toEqual([...beats].sort((a, b) => b - a)); expect(beats).toHaveLength(4);
  });
});

describe("the music", () => {
  const { song } = GARBA;
  test("never stops while the beat changes, and ends with one beat together", () => {
    const g = new Groove(song); g.start(0);
    const got: Beat[] = []; for (let t = 0; t < 60_000 && g.on; t += 50) { if (t === 5000) g.change(1); if (t === 12_000) g.change(2); if (t === 20_000) g.finish(8); got.push(...g.due(t, t + 170)); }
    got.slice(1).forEach((b, i) => expect(b.at - got[i].at).toBeCloseTo(got[i].gap));
    expect([...new Set(got.map((b) => b.step))]).toEqual([0, 1, 2, 3]); expect(got.filter((b) => b.last)).toHaveLength(1); expect(got.at(-1)!.last).toBe(true); expect(got.at(-1)!.at).toBeLessThan(24_000);
  });
  test("a page nobody looked at does not play everything it missed at once", () => {
    const g = new Groove(song); g.start(0); g.due(0, 170);
    expect(g.due(60_000, 60_170).length).toBeLessThanOrEqual(2);
  });
  test("no sound is broken or too loud", () => {
    const hits = [0, 1, 2, 3].flatMap((step) => Array.from({ length: 16 }, (_, n) => (["full", "soft"] as Mood[]).flatMap((m) => hitsFor(song, step, n, m)))).flat();
    const all = [...hits, ...lastHits(song), ...clapHits(song, "full", 0), ...clapHits(song, "soft", 1), ...joinHits(song, "full"), ...joinHits(song, "soft")];
    for (const h of new Map(all.map((h) => [JSON.stringify({ ...h, after: 0 }), h])).values()) { // each different sound once
      let most = 0; for (const x of render(h)) most = Math.max(most, Math.abs(x)); // NaN would stay 0
      expect(most, h.voice).toBeGreaterThan(0.1); expect(most, h.voice).toBeLessThan(2.5);
    }
  });
});

// The real music, sample by sample, through the real detector: what a phone hears of itself.
describe("the app hears its own music", () => {
  const { song } = GARBA, SIZE = (MADE * FRAME_MS) / 1000;
  const kept = new Map<string, Float32Array>(), sound = (h: Hit) => { const k = JSON.stringify({ ...h, after: 0, loud: 0 }); if (!kept.has(k)) kept.set(k, render(h)); return kept.get(k)!; };
  /** `secs` seconds of one step, as the page plays it. `claps`: when the visitor claps, so that the answer to a clap and a new dancer sound too. */
  function tape(step: number, mood: Mood, secs = 20, claps: number[] = []) {
    const out = new Float32Array(secs * MADE), hum = renderHum(song.base), g = new Groove(song); g.start(0, step);
    for (let i = 0; i < out.length; i++) out[i] = hum[i % hum.length] * HUM[mood];
    const put = (hits: Hit[], from: number) => hits.forEach((h) => { const s = sound(h), at = Math.round(((from + h.after) / 1000) * MADE); for (let i = 0; i < s.length && at + i < out.length; i++) out[at + i] += s[i] * h.loud; });
    for (let t = 0; t < secs * 1000; t += 50) for (const b of g.due(t, t + 170)) put(hitsFor(song, b.step, b.n, mood), b.at);
    claps.forEach((t, i) => { put(clapHits(song, mood, i), t + 40); if (i % 4 === 0) put(joinHits(song, mood), t + 40); });
    return out;
  }
  /** A small phone speaker plays little below 400 Hz. */
  const phone = (s: Float32Array) => { const out = new Float32Array(s.length), a = 1 / (1 + (2 * Math.PI * 400) / MADE); for (let i = 1; i < s.length; i++) out[i] = a * (out[i - 1] + s[i] - s[i - 1]); return out; };
  /** An echoing room smears everything. */
  const room = (s: Float32Array) => s.map((x, i) => x + 0.5 * (s[i - 911] ?? 0) + 0.3 * (s[i - 2203] ?? 0));
  /** `level`: how loud the music is at the microphone, on average. A voice close by is about 0.05, and 0.1 is a very loud speaker without echo cancelling. */
  function listen(music: Float32Array, level: number, { claps = [] as number[], size = 0.8, want = "beat" as Want } = {}) {
    const scale = level / Math.sqrt(music.reduce((a: number, x: number) => a + x * x, 0) / music.length), d = new Detector(), got: number[] = [], s = new Float32Array(SIZE), hands = claps.map(() => clap(size));
    for (let i = 0; i < Math.floor(music.length / SIZE); i++) {
      for (let j = 0; j < SIZE; j++) { const k = i * SIZE + j, t = k / MADE; s[j] = music[k] * scale + noise() * 0.002 + hands.reduce((a, f, n) => { const x = t - claps[n] / 1000; return x >= 0 && x < 0.3 ? a + f(x) : a; }, 0); }
      if (d.push(measure(s, MADE), want)) got.push(i * FRAME_MS);
    }
    return got;
  }
  const LEVELS = [0.005, 0.015, 0.05, 0.1];

  test("nobody claps: the soft music brings in nobody, at any loudness, in any step", () => {
    for (let step = 0; step < 4; step++) for (const [name, through] of Object.entries({ plain: (s: Float32Array) => s, phone, room })) for (const level of LEVELS)
      expect(listen(through(tape(step, "soft")), level), `step ${step}, ${name}, ${level}`).toEqual([]);
  }, 30_000);
  test("this test can fail: the full music would be taken for claps", () => { expect(listen(tape(1, "full"), 0.05).length).toBeGreaterThan(3); });
  test("claps over the music are heard one by one, and the answer to a clap is not another clap", () => {
    for (let step = 0; step < 3; step++) for (const [level, size] of [[0.005, 0.4], [0.015, 0.5], [0.05, 0.9]]) {
      const claps = every(613, 28, 1500), got = listen(phone(tape(step, "soft", 20, claps)), level, { claps, size });
      expect(got.length, `step ${step}, ${level}`).toBe(claps.length);
      got.forEach((t, i) => expect(Math.abs(t - claps[i])).toBeLessThanOrEqual(30));
    }
  });
});

describe("would you like to join in?", () => {
  test("yes and no in all languages, by the guide's own reader and the words on the buttons", () => {
    const ui = (l: keyof typeof CONTENT) => CONTENT[l]!.garba.ui;
    const say = (l: keyof typeof CONTENT, t: string) => reply(t, ui(l).join, ui(l).justWatch);
    for (const l of Object.keys(CONTENT) as (keyof typeof CONTENT)[]) { expect(say(l, ui(l).join), l).toBe("join"); expect(say(l, ui(l).justWatch), l).toBe("watch"); expect(say(l, "yes"), l).toBe("join"); expect(say(l, "no"), l).toBe("watch"); }
    const en = (t: string) => say("en-IN", t);
    for (const t of ["Yes!", "yeah sure", "I want to join", "why not", "yes I would love to"]) expect(en(t), t).toBe("join");
    for (const t of ["No.", "no thanks", "I don't want to join", "just watch"]) expect(en(t), t).toBe("watch");
    for (const t of ["What is Navaratri?", "why do they dance", "who can join", "is this in Gujarat?", "tell me about the lamp"]) expect(en(t), t).toBeNull();
    expect(say("hi-IN", "हाँ चलो")).toBe("join"); expect(say("hi-IN", "नहीं")).toBe("watch"); expect(say("ta-IN", "சரி")).toBe("join"); expect(say("ta-IN", "வேண்டாம்")).toBe("watch");
  });
});

describe("the garba circle", () => {
  const floor = floorFor({ cx: 200, front: 400, back: 220, half: 150, tall: 110 });
  test("turns counter-clockwise as seen from above: the front goes right, the back goes left", () => {
    const front = -Math.PI / 2, back = Math.PI / 2;
    expect(inCircle(floor, front).y).toBeCloseTo(400); expect(inCircle(floor, back).y).toBeCloseTo(220);
    const turned = onward(0);
    expect(inCircle(floor, front + turned).x).toBeGreaterThan(inCircle(floor, front).x);
    expect(inCircle(floor, back + turned).x).toBeLessThan(inCircle(floor, back).x);
    // On the left they come towards us, on the right they go away.
    expect(inCircle(floor, Math.PI + turned).y).toBeGreaterThan(inCircle(floor, Math.PI).y);
    expect(inCircle(floor, turned).y).toBeLessThan(inCircle(floor, 0).y);
    expect(onward(5, -2)).toBeGreaterThan(5); // it can never go back
  });
  test("they look where they go, and the near ones are bigger", () => {
    expect(Math.sin(looks(-Math.PI / 2))).toBeGreaterThan(0.5); expect(Math.sin(looks(Math.PI / 2))).toBeLessThan(-0.5);
    expect(inCircle(floor, -Math.PI / 2).k).toBeGreaterThan(inCircle(floor, Math.PI / 2).k * 1.5);
  });
  test("stays even while it grows, and nobody shares a place", () => {
    const at = Array.from({ length: SLOTS }, (_, i) => Math.round(((angleOf(i, 0) + 9 * Math.PI) / (Math.PI * 2) % 1) * SLOTS * 10));
    expect(new Set(at).size).toBe(SLOTS);
    const first = Array.from({ length: 4 }, (_, i) => angleOf(i, 0)).sort((a, b) => a - b);
    first.slice(1).forEach((a, i) => expect(a - first[i]).toBeCloseTo(Math.PI / 2));
  });
});
