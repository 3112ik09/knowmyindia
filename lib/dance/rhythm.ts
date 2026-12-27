// The visitor's claps: which taps and sounds count, and whom they bring into the circle. No browser code here. All times are in ms.
import type { Dance } from "./dances";
import type { Beat } from "./music";
import { asks, NOT_NEXT, refuses, saysYes, wordsIn } from "../stories/choice";

/** Decides which taps and sounds are claps. A finger on the glass also makes a sound, so the microphone hears the same clap again. */
export class Beats {
  private last = -Infinity;
  private from: "touch" | "mic" = "touch";
  private deaf = -Infinity;
  /** Our own louder sound can still be heard until then, so the microphone does not count. */
  deafUntil(at: number) { this.deaf = Math.max(this.deaf, at); }
  take(at: number, from: "touch" | "mic") {
    if (from === "mic" && at < this.deaf) return false;
    if (at - this.last < (from !== this.from ? 250 : from === "mic" ? 150 : 60)) return false;
    this.last = at; this.from = from;
    return true;
  }
}

/** Without a clap for this long, nobody hurries: the dancers sway and the music is soft. */
export const RESTS = 2600;
/** A quiet way to go on appears. */
export const OFFER_SKIP = 6000;
/** And after this long the guide calls them again, once. */
export const CALL_AGAIN = 10_000;

/** Everyone in the circle. */
export class Circle {
  joined: number;
  claps = 0;
  last = -Infinity;
  private open = -Infinity;
  constructor(private dance: Dance) { this.joined = dance.start; }
  get full() { return this.joined >= this.dance.full; }
  /** Which step of the music goes with so many people. */
  get step() { return this.dance.changesAt.filter((n) => this.joined >= n).length - 1; }
  /** From 0 to 1. */
  get filled() { return (this.joined - this.dance.start) / (this.dance.full - this.dance.start); }
  /** How many this clap brings in. A slow clapper who just missed the time does not lose it, but a long rest saves up nothing. */
  clap(at: number) {
    this.claps++; this.last = at;
    if (this.full || at < this.open) return 0;
    this.open = Math.max(this.open, at - this.dance.joinEvery * 0.8) + this.dance.joinEvery;
    const come = Math.min(this.dance.together, this.dance.full - this.joined); this.joined += come;
    return come;
  }
  /** Someone comes without a clap. */
  come() { if (!this.full) this.joined++; }
}

/** What the visitor says to "Would you like to join in?". Null: something else, which goes to the guide. `join` and `watch` are the words on the buttons. */
export function reply(text: string, join: string, watch: string): "join" | "watch" | null {
  const said = wordsIn(text), words = said.split(" ").filter(Boolean), has = (label: string) => ` ${said} `.includes(` ${wordsIn(label)} `);
  if (saysYes(text)) return "join";
  if (!words.length || words.length > 6 || words.some(asks) || text.includes("?")) return null;
  if (has(watch) || words.some((w) => refuses(w) || NOT_NEXT.has(w))) return "watch";
  // "Join" is enough: the longest word of the button.
  const main = wordsIn(join).split(" ").sort((a, b) => b.length - a.length)[0];
  return words.includes(main) || saysYes(words[0]) ? "join" : null;
}

export type Cue = { at: number; is: "clap" | "join" | "whirl" | "hold" | "clear"; x?: number; y?: number };
/** What happened, for the stage. It draws by itself at 60 pictures a second and reads the new cues each time, so a clap shows at once. */
export class Cues {
  readonly all: Cue[] = [];
  /** The beats of the music. They are known a little before they sound. */
  readonly beats: Beat[] = [];
  /** 0 to 1, for the light, the turning and the jumps. */
  lively = 0;
  /** The circle is full: arms go up. */
  cheer = false;
  send(is: Cue["is"], at: number, where?: { x: number; y: number }) { this.all.push({ at, is, ...where }); }
}
