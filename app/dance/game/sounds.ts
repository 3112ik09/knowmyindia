// Plays the music of a dance. The sounds themselves are made in lib/dance/music.ts. No sound is fine: every beat is also light and movement.
import { HUM, keyOf, RATE, render, renderHum, type Hit, type Mood, type Song } from "@/lib/dance/music";
import { speakers } from "@/lib/voice/volume";

export class Band {
  private made: { context: AudioContext; out: GainNode; music: GainNode; hum: GainNode } | null = null;
  private muted = false;
  private kept = new Map<string, AudioBuffer>();
  private playing = new Set<{ source: AudioBufferSourceNode; gain: GainNode }>();
  private level = 0;
  /** Null is silence: the microphone listens for words. */
  private mood: Mood | null = null;

  constructor(private song: Song) {}

  /** Phones only let sound start in a tap. Call this in every tap. */
  wake() {
    try {
      if (!this.made) {
        const context = new AudioContext(), out = context.createGain(), music = context.createGain(), hum = context.createGain(), limit = context.createDynamicsCompressor();
        out.gain.value = this.muted ? 0 : 0.8; music.gain.value = 0; hum.gain.value = 0;
        limit.threshold.value = -10; limit.ratio.value = 6; limit.attack.value = 0.004;
        const loop = context.createBufferSource(); loop.buffer = this.buffer(context, renderHum(this.song.base)); loop.loop = true; loop.connect(hum).connect(music); loop.start();
        music.connect(out); out.connect(limit).connect(speakers(context));
        this.made = { context, out, music, hum }; this.set(this.mood, this.level, true);
      }
      if (this.made.context.state !== "running") void this.made.context.resume().catch(() => {});
    } catch { /* Silence. */ }
  }
  setMuted(m: boolean) { this.muted = m; if (this.made) this.made.out.gain.setTargetAtTime(m ? 0 : 0.8, this.made.context.currentTime, 0.02); }
  /** How much later than asked a sound is heard, in ms. Bluetooth is slow. */
  get delay() { const c = this.made?.context as (AudioContext & { outputLatency?: number }) | undefined; return Math.min(400, 1000 * (c?.outputLatency || c?.baseLatency || 0)); }
  /** Sound can really come out now. If not, nothing is planned, or all of it would come at once later. */
  private get sounds() { return !this.muted && !document.hidden && this.made?.context.state === "running"; }

  /** Which music, and how loud from 0 to 1. The soft one also comes and goes slowly, so the clap detector never sees a jump. */
  set(mood: Mood | null, level: number, again = false) {
    if (!again && mood === this.mood && level === this.level) return;
    const changed = mood !== this.mood; this.mood = mood; this.level = level;
    if (changed) this.hush();
    if (!this.made) return;
    const { context: c, music, hum } = this.made, t = c.currentTime;
    music.gain.setTargetAtTime(mood ? level : 0, t, !mood ? 0.03 : mood === "soft" ? 0.5 : 0.18);
    hum.gain.setTargetAtTime(mood ? HUM[mood] : 0, t, 0.3);
  }
  /** `own`: the visitor's clap and other things that must be heard at once, however soft the music is. */
  play(hits: Hit[], after = 0, own = false) {
    if (!this.sounds || !this.mood) return;
    const { context: c, out, music } = this.made!;
    for (const h of hits) {
      const key = keyOf(h); let buffer = this.kept.get(key);
      if (!buffer) this.kept.set(key, (buffer = this.buffer(c, render(h))));
      const source = c.createBufferSource(), gain = c.createGain(), one = { source, gain };
      source.buffer = buffer; gain.gain.value = h.loud; source.connect(gain).connect(own && this.mood === "full" ? out : music);
      source.onended = () => { gain.disconnect(); this.playing.delete(one); };
      this.playing.add(one); source.start(c.currentTime + Math.max(0, after + h.after) / 1000);
    }
  }
  /** Stops what is playing and what is still to come, without a click. */
  hush() {
    const c = this.made?.context; if (!c) return;
    this.playing.forEach(({ source, gain }) => { try { gain.gain.setTargetAtTime(0, c.currentTime, 0.02); source.stop(c.currentTime + 0.12); } catch { /* gone */ } });
  }
  /** The page is put away: everything is still, the hum too. */
  sleep() { this.hush(); void this.made?.context.suspend().catch(() => {}); }
  /** They are back. Some phones wait for the next tap. */
  back() { if (this.made) this.wake(); }
  close() { this.playing.clear(); void this.made?.context.close().catch(() => {}); this.made = null; }

  private buffer(c: AudioContext, s: Float32Array<ArrayBuffer>) { const b = c.createBuffer(1, s.length, RATE); b.copyToChannel(s, 0); return b; }
}
