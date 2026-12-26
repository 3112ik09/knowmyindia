// Tells whispering from talking. A voice repeats itself 70 to 400 times a second, and a whisper is only breath.
// Loudness cannot tell them apart, because people whisper close to the phone. No browser code here.
import type { Frame } from "./detect";

/** Is there a voice in this sound? Needs about 40 ms, so that a low voice repeats at least twice. */
export function voiced(s: Float32Array, rate: number): boolean {
  // Keep only the low sound, where a voice is strongest, as about 4,000 numbers a second.
  const step = Math.round(rate / 4000), low = new Float32Array(Math.floor(s.length / step));
  let all = 0, lowPower = 0;
  for (const x of s) all += x * x;
  for (let i = 0; i < low.length; i++) {
    let sum = 0;
    for (let j = 0; j < step; j++) sum += s[i * step + j];
    low[i] = sum / step;
  }
  const middle = low.reduce((a, b) => a + b, 0) / low.length;
  for (let i = 0; i < low.length; i++) { low[i] -= middle; lowPower += low[i] ** 2; }
  if (!lowPower || (lowPower * step) / all < 0.25) return false; // a hum under a whisper is not a voice

  // How well does the sound match itself a moment later? 1 is a perfect repeat.
  for (let lag = 10; lag <= 57; lag++) {
    let same = 0, a = 0, b = 0;
    for (let i = lag; i < low.length; i++) { same += low[i] * low[i - lag]; a += low[i] ** 2; b += low[i - lag] ** 2; }
    if (same > 0.65 * Math.sqrt(a * b)) return true;
  }
  return false;
}

const W = {
  level: 0.004, overRoom: 2.5,
  top: 0.25,        // louder than this on average is not soft
  pitch: 750,       // breath is a hiss. Bumps and traffic are lower.
  lasts: 350,       // this much breath in all
  within: 1200,     // counts now, even if it goes on
  part: 0.1,        // of its loudest moment. Below this it is only fading out.
  gap: 200,         // this much quiet ends it
  full: 0.6,        // the part of the time that has sound. Taps have much less.
  voice: 0.25,      // more voice than this is not a whisper
  swing: 2,         // syllables fall and rise again by this much. A fan does not.
};

/** Hears one whisper. It gets one Frame at a time, like the Detector. */
export class Whisper {
  private run: { ms: number; loud: number; voice: number; quiet: number; level: number; pitch: number; peak: number; high: number; low: number; waves: boolean } | null = null;
  private smooth = 0;

  constructor(private frameMs: number) {}
  reset() { this.run = null; }

  /** True once, when a whisper has ended or has lasted long enough. */
  push(f: Frame, room: number): boolean {
    this.smooth += (f.level - this.smooth) * 0.12; // about 40 ms
    const loud = this.smooth > Math.max(W.level, room * W.overRoom, (this.run?.peak ?? 0) * W.part);
    if (!this.run && !loud) return false;
    const r = (this.run ??= { ms: 0, loud: 0, voice: 0, quiet: 0, level: 0, pitch: 0, peak: 0, high: 0, low: 0, waves: false });
    r.ms += this.frameMs; r.peak = Math.max(r.peak, this.smooth);
    if (loud) {
      r.loud += this.frameMs; r.quiet = 0; r.level += f.level * this.frameMs; r.pitch += f.pitch * f.level * this.frameMs;
      if (f.voiced) r.voice += this.frameMs;
    } else r.quiet += this.frameMs;
    // Follow the sound down from its loudest, then up again.
    if (this.smooth > r.high && !r.low) r.high = this.smooth;
    else if (this.smooth * W.swing < r.high) r.low = Math.min(r.low || 1, this.smooth);
    if (r.low && this.smooth > r.low * W.swing) r.waves = true;

    const ended = r.quiet >= W.gap;
    const breath = r.loud >= W.lasts && r.voice < r.loud * W.voice && r.loud >= (r.ms - r.quiet) * W.full
      && r.level / r.loud < W.top && r.pitch / r.level > W.pitch;
    const yes = breath && (ended ? r.waves || r.ms - r.quiet <= W.within : r.waves && r.ms >= W.within);
    if (yes || ended) this.run = null;
    return yes;
  }
}
