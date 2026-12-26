// Plays the guide's lines, one at a time. It never hangs: with no sound, a line lasts as long as it takes to read.
import type { SignedLine } from "../story";

const SILENCE = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQIAAAAAAA==";
const FETCH_MS = 6000;
const LONGEST_MS = 15_000; // lines are under 10 seconds, so after this the sound is stuck
export const readingTime = (text: string) => Math.min(6000, Math.max(1500, text.length * 65));
const wait = (ms: number) => new Promise<null>((r) => setTimeout(() => r(null), ms));

export class Player {
  muted = false;
  /** Sound is really coming out of the speakers now. */
  sounding = false;
  private el: HTMLAudioElement | null = null;
  private unlocked = false;
  private sounds = new Map<string, Promise<Blob | null>>();
  private now: { end: (how: "done" | "stopped") => void; read: () => void } | null = null;

  constructor(private onChange: (speaking: boolean) => void = () => {}) {}

  private audio() { return (this.el ??= new Audio()); }

  /** Phones only allow sound that starts in a tap. After one play in a tap, the same element may play later. */
  unlock() {
    if (this.unlocked || this.sounding) return;
    this.unlocked = true;
    const el = this.audio();
    el.src = SILENCE;
    el.play().catch((e) => { if (e?.name === "NotAllowedError") this.unlocked = false; });
  }

  private sound(line: SignedLine) {
    const had = this.sounds.get(line.mark);
    if (had) return had;
    const { text, language, speaker, mark } = line;
    const got = fetch("/api/say", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, language, speaker, mark }), signal: AbortSignal.timeout(LONGEST_MS),
    }).then(async (r) => {
      if (!r.ok) throw new Error(`say ${r.status}`);
      return r.status === 204 ? null : await r.blob();
    }).catch(() => { this.sounds.delete(mark); return null; }); // failed: try again next time
    this.sounds.set(mark, got);
    if (this.sounds.size > 40) this.sounds.delete(this.sounds.keys().next().value!);
    return got;
  }

  prefetch(line: SignedLine) { if (!this.muted) void this.sound(line); }

  say(line: SignedLine): Promise<"done" | "stopped"> {
    this.stop();
    return new Promise((resolve) => {
      const started = Date.now();
      let timer: ReturnType<typeof setTimeout> | undefined, url = "";
      const silence = () => {
        clearTimeout(timer); this.sounding = false;
        const el = this.el;
        if (el && url) { el.onended = el.onerror = null; el.pause(); URL.revokeObjectURL(url); url = ""; }
      };
      const me = {
        end: (how: "done" | "stopped") => {
          if (this.now !== me) return;
          this.now = null; silence(); this.onChange(false); resolve(how);
        },
        // No sound: give the visitor time to read what is on the screen.
        read: () => {
          if (this.now !== me) return;
          silence();
          timer = setTimeout(() => me.end("done"), Math.max(500, readingTime(line.text) - (Date.now() - started)));
        },
      };
      this.now = me;
      this.onChange(true);
      if (this.muted) return me.read();
      void Promise.race([this.sound(line), wait(FETCH_MS)]).then((blob) => {
        if (this.now !== me) return;
        if (!blob || this.muted) return me.read();
        const el = this.audio();
        el.src = url = URL.createObjectURL(blob);
        el.onended = () => me.end("done");
        el.onerror = me.read;
        timer = setTimeout(() => me.end("done"), LONGEST_MS);
        this.sounding = true;
        el.play().then(() => { if (this.now === me) performance.mark("voice:first-sound"); }, me.read);
      }).catch(me.read);
    });
  }

  stop() { this.now?.end("stopped"); }

  setMuted(m: boolean) {
    this.muted = m;
    if (m) this.now?.read();
  }
}
