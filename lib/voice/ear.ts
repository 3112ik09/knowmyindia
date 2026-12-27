// The microphone: one stream, watched by the Detector. Speech is cut out and handed over as a WAV file.
import { Detector, FRAME_MS, measure, type Want } from "./detect";
import { toWav } from "./wav";
import { voiced } from "./whisper";

export type Mic = "off" | "asking" | "on" | "refused";
const MAX_MS = 25_000;
const BEFORE_MS = 1300, BEFORE_OVER_GUIDE_MS = 700; // kept from before the detection, so the first word is not lost. A soft voice is noticed late.
const AFTER_GUIDE_MS = 250; // the guide's echo in the room

// Runs in the browser's audio thread and passes the raw sound on, 20 ms at a time.
const WORKLET = `registerProcessor("ear", class extends AudioWorkletProcessor {
  constructor(o) { super(); this.b = new Float32Array(o.processorOptions.size); this.n = 0; }
  process([input]) {
    const s = input[0];
    if (s) for (let i = 0; i < s.length; i++) {
      this.b[this.n++] = s[i];
      if (this.n === this.b.length) { this.port.postMessage(this.b); this.n = 0; }
    }
    return true;
  }
});`;

export type EarEvents = {
  want: () => Want;
  /** The guide's voice is coming out of the speakers. */
  guide: () => boolean;
  /** A recording is still being turned into text. If the visitor goes on talking, both parts are handed over as one. */
  busy: () => boolean;
  onMic: (m: Mic) => void;
  onClap: () => void;
  onBeat?: () => void;
  onWhisper: () => void;
  onShout: () => void;
  onSpeechStart: () => void;
  onSpeech: (wav: Blob) => void;
  onNothing: () => void;
};

export class Ear {
  private stream: MediaStream | null = null;
  private context: AudioContext | null = null;
  private opening: Promise<boolean> | null = null;
  private turn = 0;
  private detector = new Detector();
  private rate = 48000;
  private kept: Float32Array[] = []; // the last 25 seconds, in pieces of 20 ms
  private from = 0;                  // how many pieces the current speech has
  private sent: Float32Array[] = [];  // the speech handed over last
  private first: Float32Array[] = []; // the part before a pause, when the visitor went on talking
  private full = false;               // the speech handed over last was as long as it may be
  private lastGuide = 0;
  private wanted: Want = "nothing";

  constructor(private on: EarEvents) {}

  open(): Promise<boolean> {
    if (this.stream) return Promise.resolve(true);
    if (this.opening) return this.opening;
    const turn = ++this.turn;
    return (this.opening = this.start(turn).finally(() => { if (turn === this.turn) this.opening = null; }));
  }

  private async start(turn: number) {
    this.on.onMic("asking");
    let stream: MediaStream | null = null, context: AudioContext | null = null;
    const drop = () => { stream?.getTracks().forEach((t) => t.stop()); void context?.close().catch(() => {}); };
    try {
      // Echo cancelling keeps the guide's own voice out. Noise suppression is off because it treats a clap as noise and
      // removes it. Automatic volume is off because it would change how loud everything looks to the Detector.
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
      if (turn !== this.turn) { drop(); return false; }
      context = new AudioContext();
      const code = URL.createObjectURL(new Blob([WORKLET], { type: "text/javascript" }));
      try { await context.audioWorklet.addModule(code); } finally { URL.revokeObjectURL(code); }
      if (context.state !== "running") void context.resume().catch(() => {});
      if (turn !== this.turn) { drop(); return false; }
      this.rate = context.sampleRate;
      const node = new AudioWorkletNode(context, "ear", { processorOptions: { size: this.frame * 4 }, outputChannelCount: [1] });
      node.port.onmessage = (e: MessageEvent<Float32Array>) => { if (turn === this.turn) this.hear(e.data); };
      context.createMediaStreamSource(stream).connect(node);
      node.connect(context.destination); // it plays nothing, but Safari only runs nodes that lead to the speakers
      stream.getTracks().forEach((t) => { t.onended = () => { if (turn === this.turn) this.close(); }; });
      this.stream = stream; this.context = context;
      this.detector = new Detector(); this.kept = []; this.from = 0;
      this.on.onMic("on");
      return true;
    } catch {
      drop();
      if (turn === this.turn) this.on.onMic("refused");
      return false;
    }
  }

  private get frame() { return Math.round((this.rate * FRAME_MS) / 1000); }

  /** 20 ms of sound. */
  private hear(sound: Float32Array) {
    const want = this.on.want();
    if (this.on.guide()) { this.lastGuide = Date.now(); if (!this.detector.hearing) this.from = 0; }
    if (want !== this.wanted) { this.wanted = want; if (!this.detector.hearing) this.from = 0; }
    const before = this.kept.at(-1);
    this.kept.push(sound);
    if (this.kept.length > MAX_MS / 20) this.kept.shift();
    this.from = Math.min(this.from + 1, MAX_MS / 20);

    const guide = Date.now() - this.lastGuide < AFTER_GUIDE_MS;
    // One answer for these 20 ms, from the last 40 ms.
    let voice = false;
    if (want === "whisper" && before) {
      const both = new Float32Array(before.length + sound.length);
      both.set(before); both.set(sound, before.length);
      voice = voiced(both, this.rate);
    }
    for (let i = 0; i + this.frame <= sound.length; i += this.frame) {
      const heard = this.detector.push({ ...measure(sound.subarray(i, i + this.frame), this.rate), voiced: voice }, this.on.busy() && (want !== "talk" || this.full) ? "nothing" : this.on.want(), guide);
      if (heard === "clap") this.on.onClap();
      if (heard === "beat") this.on.onBeat?.();
      if (heard === "whisper") this.on.onWhisper();
      if (heard === "shout") this.on.onShout();
      if (heard === "speech") { this.first = this.on.busy() ? this.sent : []; this.from = Math.min((guide ? BEFORE_OVER_GUIDE_MS : BEFORE_MS) / 20, this.kept.length); this.on.onSpeechStart(); }
      if (heard === "silence") this.hand();
    }
    if (this.detector.hearing && this.first.length + this.from >= MAX_MS / 20) this.hand();
  }

  private hand() {
    performance.mark("voice:speech-end");
    this.detector.finish();
    this.full = this.first.length + this.from >= MAX_MS / 20; // joining more to it would be too long for Sarvam, and would send it again and again
    const speech = this.sent = [...this.first, ...this.kept.slice(-this.from)];
    this.from = 0; this.first = [];
    this.on.onSpeech(toWav(speech, this.rate));
  }

  /** The visitor pressed Done. If they spoke too softly to be noticed, send what came in since it was their turn. */
  finish() {
    if (!this.stream || this.on.busy()) return;
    const soft = this.on.want() === "talk" && this.from >= 25;
    if (this.detector.hearing || soft) this.hand();
    else this.on.onNothing();
  }

  /** Drops what is being said now, and keeps listening. */
  forget() { this.first = []; if (this.detector.hearing) { this.detector.finish(); this.from = 0; } }

  /** Lets go of the microphone, but leaves "refused" as it is. */
  release(tell = true) { if (this.stream || this.opening) this.close(tell); }

  close(tell = true) {
    this.turn++; this.opening = null;
    const cut = this.detector.hearing;
    this.detector.finish();
    this.stream?.getTracks().forEach((t) => t.stop());
    void this.context?.close().catch(() => {});
    this.stream = this.context = null; this.kept = []; this.sent = []; this.first = [];
    this.on.onMic("off");
    if (cut && tell) this.on.onNothing();
  }
}
