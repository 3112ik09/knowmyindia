// Plays the guide's lines, one at a time. It never hangs: with no sound, a line lasts as long as it takes to read.
import type { SignedLine } from "../story";
import { follows, loudness } from "./volume";
import { toWav } from "./wav";

const FETCH_MS = 6000;
const LONGEST_MS = 15_000; // lines are under 10 seconds, so after this the sound is stuck
export const readingTime = (text: string) => Math.min(6000, Math.max(1500, text.length * 65));
const STUCK_MS = 3000; // a line that is still arriving may pause this long
const FADE_MS = 90; // a line that is cut off fades out, because a voice that stops dead in a word sounds broken
const FADE_STEP_MS = 30; // the most that one step may take off, so a busy page cannot skip the whole fade
const wait = (ms: number) => new Promise<null>((r) => setTimeout(() => r(null), ms));

/** One line's sound. `parts` fills up while it arrives, and `blob` is there once it is complete. */
type Sound = { parts: Uint8Array<ArrayBuffer>[]; blob: Blob | null; failed: boolean; /** Enough to start playing, or nothing will come. */ ready: Promise<void>; onMore: () => void };
/** Can this browser play an MP3 while it is still arriving? Safari cannot, so there we wait for all of it. */
const canStream = () => typeof MediaSource !== "undefined" && MediaSource.isTypeSupported("audio/mpeg");

export class Player {
  muted = false;
  /** Sound is really coming out of the speakers now. */
  sounding = false;
  /** Called with a line's mark when its sound really starts. */
  onSound: (mark: string) => void = () => {};
  private silence = ""; // 10 ms of nothing, made here
  private sounds = new Map<string, Sound>();
  private now: { end: (how: "done" | "stopped") => void; read: () => void } | null = null;

  /** Phones unlock one element. Pages share it through `out`, so sound also works on a page that opens after the tap. */
  constructor(private onChange: (speaking: boolean) => void = () => {}, private out: { el: HTMLAudioElement | null; unlocked: boolean; fading?: Promise<void> } = { el: null, unlocked: false }) {}

  private audio() { return (this.out.el ??= follows(new Audio())); }

  /** Phones only allow sound that starts in a tap. After one play in a tap, the same element may play later. */
  unlock() {
    if (this.out.unlocked || this.sounding || this.out.fading) return;
    this.out.unlocked = true;
    const el = this.audio();
    el.src = this.silence ||= URL.createObjectURL(toWav([new Float32Array(160)], 16000));
    el.play().catch((e) => { if (e?.name === "NotAllowedError") this.out.unlocked = false; });
  }

  /** Lets the sound die away, then stops it. The next line waits for this, because all lines share one element. */
  private fade(el: HTMLAudioElement, url: string) {
    let last = Date.now(), gone = 0;
    this.out.fading = new Promise((done) => {
      const step = setInterval(() => {
        const now = Date.now(), hidden = typeof document !== "undefined" && document.hidden; // a hidden page gets one step a second
        gone += hidden ? FADE_MS : Math.min(FADE_STEP_MS, now - last); last = now;
        const left = 1 - gone / FADE_MS;
        if (left > 0) { el.volume = loudness() * left; return; }
        clearInterval(step); el.pause(); el.volume = loudness(); URL.revokeObjectURL(url);
        this.out.fading = undefined; done();
      }, 10);
    });
  }

  private sound(line: SignedLine): Sound {
    const had = this.sounds.get(line.mark);
    if (had) return had;
    const { text, language, speaker, mark } = line;
    const got: Sound = { parts: [], blob: null, failed: false, ready: Promise.resolve(), onMore: () => {} };
    got.ready = new Promise((ready) => {
      void (line.file ? fetch(line.file, { signal: AbortSignal.timeout(LONGEST_MS) }) : fetch("/api/say", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language, speaker, mark }), signal: AbortSignal.timeout(LONGEST_MS),
      })).then(async (r) => {
        if (!r.ok) throw new Error(`say ${r.status}`);
        if (r.status === 204) return;
        if (line.file || !r.body || !canStream()) { got.blob = await r.blob(); return; }
        const reader = r.body.getReader();
        for (let next = await reader.read(); !next.done; next = await reader.read()) { got.parts.push(next.value); ready(); got.onMore(); }
        if (got.parts.length) got.blob = new Blob(got.parts, { type: "audio/mpeg" });
      }).catch(() => { got.failed = true; if (this.sounds.get(mark) === got) this.sounds.delete(mark); }) // try again next time
        .then(() => { ready(); got.onMore(); });
    });
    this.sounds.set(mark, got);
    if (this.sounds.size > 40) this.sounds.delete(this.sounds.keys().next().value!);
    return got;
  }

  prefetch(line: SignedLine) { if (!this.muted) this.sound(line); }

  say(line: SignedLine): Promise<"done" | "stopped"> {
    this.stop();
    return new Promise((resolve) => {
      const started = Date.now();
      let timer: ReturnType<typeof setTimeout> | undefined, stuck: ReturnType<typeof setTimeout> | undefined, url = "";
      const silence = (soft = false) => {
        clearTimeout(timer); clearTimeout(stuck);
        const heard = this.sounding; this.sounding = false;
        const el = this.out.el;
        if (el && url) { el.onended = el.onerror = el.ontimeupdate = null; if (soft && heard) this.fade(el, url); else { el.pause(); URL.revokeObjectURL(url); } url = ""; }
      };
      const me = {
        end: (how: "done" | "stopped") => {
          if (this.now !== me) return;
          this.now = null; silence(how === "stopped"); this.onChange(false); resolve(how);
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
      const sound = this.sound(line);
      void Promise.race([sound.ready, wait(FETCH_MS)]).then(() => this.out.fading).then(() => {
        if (this.now !== me) return;
        if (this.muted || (!sound.blob && (sound.failed || !sound.parts.length))) return me.read();
        const el = this.audio();
        if (sound.blob) el.src = url = URL.createObjectURL(sound.blob);
        else {
          el.src = url = URL.createObjectURL(feed(sound, () => this.now === me, me.read));
          const moving = () => { clearTimeout(stuck); stuck = setTimeout(me.read, STUCK_MS); };
          el.ontimeupdate = moving; moving();
        }
        el.onended = () => me.end("done");
        el.onerror = me.read;
        timer = setTimeout(() => me.end("done"), LONGEST_MS);
        this.sounding = true;
        el.play().then(() => { if (this.now === me) { performance.mark("voice:first-sound"); this.onSound(line.mark); } }, me.read);
      }).catch(me.read);
    });
  }

  stop() { this.now?.end("stopped"); }

  setMuted(m: boolean) {
    this.muted = m;
    if (m) this.now?.read();
  }
}

/** Hands the parts of a sound to the browser as they arrive. `broken` is called if the rest never comes. */
function feed(sound: Sound, current: () => boolean, broken: () => void) {
  const source = new MediaSource();
  source.onsourceopen = () => {
    if (!current()) return;
    let next = 0;
    try {
      const buffer = source.addSourceBuffer("audio/mpeg");
      const more = () => {
        if (!current() || buffer.updating || source.readyState !== "open") return;
        try {
          if (next < sound.parts.length) buffer.appendBuffer(sound.parts[next++]);
          else if (sound.failed) broken();
          else if (sound.blob) source.endOfStream();
        } catch { broken(); }
      };
      buffer.onupdateend = sound.onMore = more;
      more();
    } catch { broken(); }
  };
  return source;
}
