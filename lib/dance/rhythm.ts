// The rhythm of the dance game: which sounds are beats, how lively they are, and what the stage should do about it.
// No browser code here, so it can be tested. All times are in ms.

export type From = "drum" | "touch" | "mic" | "party";

/** Decides which taps and sounds are beats. A finger on the glass also makes a sound, so the microphone hears the same beat again. */
export class Beats {
  private last = -Infinity;
  private from: From = "touch";
  private deaf = -Infinity;
  /** Our own sound can be heard until then, so the microphone does not count. */
  deafUntil(at: number) { this.deaf = Math.max(this.deaf, at); }
  take(at: number, from: "touch" | "mic") {
    if (from === "mic" && at < this.deaf) return false;
    if (at - this.last < (from !== this.from ? 250 : from === "mic" ? 150 : 90)) return false;
    this.last = at; this.from = from;
    return true;
  }
}

/** After this long without a beat, a dancer stumbles and everyone waits. Nobody fails: the next beat goes on from there. */
export const lateAfter = (every: number) => Math.max(1500, every * 2.6);
/** The first beat may take longer. */
export const FIRST_LATE = 3600;
/** The drum shows it once more after this, if nothing came at all. */
export const SHOW_AGAIN = 9000;
/** A way to go on without a beat appears. */
export const OFFER_SKIP = 6000;
/** While leading, a beat keeps the dance going this long. */
export const KEEPS_GOING = 1500;

/** When the drum plays, counted from now, and when it is the visitor's turn: after our sound has died away, but before the next beat would fall. */
export function example(beats: number, every: number, wait = 450) {
  const at = Array.from({ length: beats }, (_, i) => wait + i * every);
  return { at, turn: at[beats - 1] + Math.max(280, every * 0.6) };
}

/** The usual time between the last beats. The middle one, so one long wait does not count. */
export function gapOf(times: number[], otherwise = 650) {
  const gaps = times.slice(-5).map((t, i, a) => t - a[i - 1]).slice(1).sort((a, b) => a - b);
  return gaps.length ? Math.min(1000, Math.max(200, gaps[Math.floor((gaps.length - 1) / 2)])) : otherwise;
}

/** How lively the last beats are: 0 is still, 1 is a whirl. */
export function energy(times: number[], now: number) {
  const recent = times.filter((t) => now - t < 2400).length / 2.4;
  return Math.min(1, Math.max(0, (recent - 0.4) / 2.1));
}

/** The time in which the visitor kept a beat, out of everything since they began to lead. */
export function ledFor(times: number[], now: number) {
  return times.reduce((sum, t, i) => sum + Math.min(KEEPS_GOING, (times[i + 1] ?? now) - t), 0);
}

export type Cue = { at: number } & ({ is: "beat"; from: From } | { is: "join" | "whirl" | "stumble" | "clear" });
/** What happened, for the stage. It draws by itself at 60 pictures a second and reads the new cues each time, so a beat shows at once. */
export class Cues {
  readonly all: Cue[] = [];
  /** The dancers look at the visitor and wait. */
  waiting = false;
  /** 0 to 1, for the light and the whirl. */
  lively = 0;
  beat(at: number, from: From) { this.waiting = false; this.all.push({ at, is: "beat", from }); }
  send(is: "join" | "whirl" | "stumble" | "clear", at: number) { this.all.push({ at, is }); }
}
