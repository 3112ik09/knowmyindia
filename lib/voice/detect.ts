// Decides when the visitor claps, whispers, starts talking and stops talking.
// No browser code here, so it can be tested with made-up sound.
import { Whisper } from "./whisper";

export type Want = "clap" | "beat" | "whisper" | "talk" | "nothing";
/** One slice of sound. `level` is its loudness from 0 to 1, `pitch` its rough average frequency in Hz.
 *  `voiced` (see whisper.ts) is only needed while waiting for a whisper. */
export type Frame = { level: number; pitch: number; voiced?: boolean };
export type Heard = "clap" | "beat" | "whisper" | "shout" | "speech" | "silence" | null;
export const FRAME_MS = 5;

export function measure(s: Float32Array, rate: number): Frame {
  let sum = 0, steps = 0;
  for (let i = 0; i < s.length; i++) {
    sum += s[i] * s[i];
    if (i) steps += (s[i] - s[i - 1]) ** 2;
  }
  // For a pure tone, the size of the steps between samples gives its frequency.
  const pitch = sum ? (rate / Math.PI) * Math.asin(Math.min(1, Math.sqrt(steps / sum) / 2)) : 0;
  return { level: Math.sqrt(sum / Math.max(1, s.length)), pitch };
}

const n = (ms: number) => Math.round(ms / FRAME_MS);
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);

const CLAP = {
  level: 0.1, levelOverGuide: 0.2, // how loud it must be, and while the guide is talking
  overRoom: 8,      // times louder than the room
  rise: 4,          // times louder than just before
  pitch: 700,       // a clap is a sharp hiss of high sound. A shouted vowel or a thump is lower.
  fallTo: 0.35,     // it must drop to this part of its peak...
  within: 110,      // ...this soon
  body: 40,         // time spent above half its peak. Even a short shouted word holds its loudness for 60 ms or more.
  stay: 40,         // ...and stay down this long
  rest: 700,        // a double clap counts once
};
/** One beat of a rhythm: a clap, a tap on the table or a spoken "ta!". It counts at once, on its first loud moment. */
const BEAT = {
  level: 0.045, levelOverGuide: 0.2,
  overRoom: 6, rise: 3, // times louder than the room, and than just before
  rest: 170,            // quick beats count one by one, but a beat and its echo are one
};
const TALK = {
  level: 0.004, overRoom: 3.5, // a soft voice, or one far from the phone, is only about 0.005
  levelOverGuide: 0.03, overRoomOverGuide: 5,
  fade: 0.04, // after a loud sound, anything softer than this part of it is only its tail
  lasts: 250, inside: 400, // this much loud sound inside this much time
  end: 0.003, endOverRoom: 2.5,
  silence: 1100,
  shout: 0.15, // a voice that gets this loud, while waiting for a whisper, is a shout
  voice: 100, // while waiting for a whisper, this much of the loud sound must be a voice
};
const ROOM = { slice: 100, slices: 30, warmup: 300, start: 0.006, steady: 1.5 };

export class Detector {
  hearing = false;
  private past: number[] = [];       // the last levels, newest last
  private loud: boolean[] = [];
  private voice: boolean[] = [];     // the same moments as `loud`
  private whisper = new Whisper(FRAME_MS);
  private slice: number[] = [];
  private slices: number[] = [];
  private clap: { peak: number; pitch: number; age: number; low: number; levels: number[] } | null = null;
  private rest = 0;
  private loudest = 0; // since nothing was heard
  private quiet = 0;
  private smooth = 0;

  /** How loud the room is when nobody talks: the quiet moments of the last 3 seconds, without the very quietest,
   *  because echo cancelling can cut the sound out for a moment. */
  get room() { return [...this.slices].sort((a, b) => a - b)[Math.floor(this.slices.length * 0.1)] ?? 0; }

  /** The same, but someone who talks as soon as the mic opens is not taken for a loud room.
   *  In the first 3 seconds, sound that goes up and down is a voice. A fan stays the same. */
  private get roomForTalk() {
    const s = this.slices, starting = s.length < ROOM.slices && Math.max(...s) > Math.min(...s) * ROOM.steady;
    return starting ? Math.min(this.room, ROOM.start) : this.room;
  }

  /** `guide` = the guide's voice is coming out of the speakers now. */
  push(f: Frame, want: Want, guide = false): Heard {
    // Microphones often send pure zeros at first. That is not a quiet room.
    if (f.level > 1e-5) this.slice.push(f.level);
    if (this.slice.length >= n(ROOM.slice)) {
      this.slices.push(mean(this.slice)); this.slice = [];
      if (this.slices.length > ROOM.slices) this.slices.shift();
    }
    this.smooth += (f.level - this.smooth) * 0.2;
    this.past.push(f.level);
    if (this.past.length > n(60)) this.past.shift();
    if (this.slices.length < n(ROOM.warmup) / n(ROOM.slice)) return null;

    if (this.hearing) {
      this.quiet = this.smooth > Math.max(TALK.end, this.roomForTalk * TALK.endOverRoom) ? 0 : this.quiet + 1;
      if (this.quiet < n(TALK.silence)) return null;
      this.finish();
      return "silence";
    }
    if (this.rest > 0) { this.rest--; return null; }
    if (want === "nothing") { this.reset(); return null; }

    if (want === "beat") {
      this.reset(); // while a rhythm is given, nothing is speech
      const min = Math.max(guide ? BEAT.levelOverGuide : BEAT.level, this.room * BEAT.overRoom, mean(this.past.slice(0, -2)) * BEAT.rise);
      if (f.level < min) return null;
      this.rest = n(BEAT.rest);
      return "beat";
    }
    if (this.isClap(f, guide)) {
      this.reset();
      this.rest = n(CLAP.rest); // also keeps the echo of the clap from counting as speech
      return want === "clap" ? "clap" : null;
    }

    const min = guide ? Math.max(TALK.levelOverGuide, this.room * TALK.overRoomOverGuide) : Math.max(TALK.level, this.roomForTalk * TALK.overRoom, this.loudest * TALK.fade);
    this.loud.push(this.smooth > min); this.voice.push(this.smooth > min && !!f.voiced);
    if (this.loud.length > n(TALK.inside)) { this.loud.shift(); this.voice.shift(); }
    this.loudest = this.loud.includes(true) ? Math.max(this.loudest, this.smooth) : 0;
    const count = (a: boolean[]) => a.filter(Boolean).length;
    const talking = count(this.loud) >= n(TALK.lasts);
    if (want === "whisper") {
      if (guide) this.whisper.reset(); // the guide's own voice, or its echo
      else if (this.whisper.push(f, this.room)) { this.reset(); return "whisper"; }
      if (!talking || count(this.voice) < n(TALK.voice)) return null;
      if (!guide && this.loudest >= TALK.shout) { this.reset(); return "shout"; }
    } else {
      this.whisper.reset();
      if (!talking) return null;
    }
    this.reset();
    this.hearing = true;
    return "speech";
  }

  /** The visitor pressed Done. */
  finish() { this.hearing = false; this.reset(); }
  private reset() { this.loud = []; this.voice = []; this.loudest = 0; this.whisper.reset(); this.clap = null; this.quiet = 0; }

  private isClap(f: Frame, guide: boolean) {
    const c = this.clap;
    if (!c) {
      const justBefore = mean(this.past.slice(0, -2));
      const min = Math.max(guide ? CLAP.levelOverGuide : CLAP.level, this.room * CLAP.overRoom, justBefore * CLAP.rise);
      if (f.level >= min) this.clap = { peak: f.level, pitch: f.pitch, age: 0, low: 0, levels: [f.level] };
      return false;
    }
    c.age++; c.levels.push(f.level);
    if (f.level > c.peak) {
      if (c.age > n(20)) { this.clap = null; return false; } // still growing: a voice, not a clap
      c.peak = f.level; c.pitch = f.pitch;
    }
    c.low = f.level < c.peak * CLAP.fallTo ? c.low + 1 : 0;
    if (c.low >= n(CLAP.stay)) {
      this.clap = null;
      return c.pitch >= CLAP.pitch && c.levels.filter((l) => l > c.peak / 2).length <= n(CLAP.body);
    }
    if (c.age > n(CLAP.within + CLAP.stay)) this.clap = null;
    return false;
  }
}
