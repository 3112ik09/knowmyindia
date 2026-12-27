// The drum, the claps and the hum under them, made here in the browser. No recordings, and no sound is fine: every beat is also light.

type Out = { context: AudioContext; out: GainNode; noise: AudioBuffer };

export class Drum {
  private made: Out | null = null;
  private muted = false;
  private hum: { gain: GainNode; stop: () => void } | null = null;
  private playing = new Set<GainNode>();

  /** Phones only let sound start in a tap. Call this in every tap. */
  wake() {
    try {
      if (!this.made) {
        const context = new AudioContext(), out = context.createGain(), soft = context.createDynamicsCompressor();
        const noise = context.createBuffer(1, context.sampleRate, context.sampleRate), d = noise.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        out.gain.value = this.muted ? 0 : 0.9;
        out.connect(soft).connect(context.destination);
        this.made = { context, out, noise };
      }
      if (this.made.context.state !== "running") void this.made.context.resume().catch(() => {});
    } catch { /* Silence. */ }
  }
  setMuted(m: boolean) { this.muted = m; if (this.made) this.made.out.gain.setTargetAtTime(m ? 0 : 0.9, this.made.context.currentTime, 0.02); }
  /** How much later than asked a sound is heard, in ms. Bluetooth is slow. */
  get delay() { const c = this.made?.context as (AudioContext & { outputLatency?: number }) | undefined; return Math.min(400, 1000 * (c?.outputLatency || c?.baseLatency || 0)); }
  /** Sound can really come out now. If not, nothing is planned, or all of it would come at once later. */
  get sounds() { return !this.muted && this.made?.context.state === "running"; }

  /** One hit after `after` ms. "dha" is the deep side of the drum, "tin" the high side. */
  hit(side: "dha" | "tin", after = 0, loud = 1) {
    if (!this.sounds) return;
    const { context: c } = this.made!, t = c.currentTime + after / 1000, bus = this.bus(t, loud);
    if (side === "dha") {
      this.tone(bus, t, 168, 66, 0.42, 1, 0.09); this.tone(bus, t, 92, 58, 0.5, 0.6, 0.12);
      this.puff(bus, t, 480, 0.8, 0.05, 0.7); this.puff(bus, t, 2100, 1.2, 0.018, 0.35);
    } else {
      this.tone(bus, t, 392, 340, 0.16, 0.5, 0.03); this.tone(bus, t, 621, 560, 0.09, 0.22, 0.03);
      this.puff(bus, t, 2600, 1.4, 0.03, 0.55);
    }
  }
  /** Claps of a few people, never quite together. */
  clap(people: number, after = 0, loud = 1) {
    if (!this.sounds) return;
    const t = this.made!.context.currentTime + after / 1000, n = Math.min(7, Math.max(1, people)), bus = this.bus(t, loud);
    for (let i = 0; i < n; i++) this.puff(bus, t + (i ? Math.random() * 0.028 : 0), 1050 + ((i * 397) % 900), 1.3, 0.035 + Math.random() * 0.02, i ? 0.5 : 1);
  }
  /** Small bells, when someone joins. */
  bells(after = 0) {
    if (!this.sounds) return;
    const t = this.made!.context.currentTime + after / 1000, bus = this.bus(t, 0.5);
    [2093, 2637, 3136].forEach((f, i) => this.tone(bus, t + i * 0.05, f, f, 0.32, 0.16, 0));
  }
  /** A warm hum of two notes that swells slowly. It has no sharp start, so our own microphone does not take it for a beat. */
  swell(level: number) {
    if (!this.made) return;
    const { context: c, out } = this.made;
    if (!this.hum) {
      if (!level) return;
      const gain = c.createGain(), soft = c.createBiquadFilter();
      gain.gain.value = 0; soft.type = "lowpass"; soft.frequency.value = 900;
      const tones = [130.8, 196, 261.6, 262.4, 392.5].map((f, i) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = i < 2 ? "sawtooth" : "triangle"; o.frequency.value = f; g.gain.value = [0.3, 0.2, 0.3, 0.3, 0.16][i];
        o.connect(g).connect(soft); o.start(); return o;
      });
      soft.connect(gain).connect(out);
      this.hum = { gain, stop: () => tones.forEach((o) => o.stop(c.currentTime + 1.6)) };
    }
    this.hum.gain.gain.setTargetAtTime(level * 0.16, c.currentTime, 0.45);
    if (!level) { this.hum.stop(); this.hum = null; }
  }
  /** Stops what is still to come. */
  quiet() { this.playing.forEach((g) => { try { g.disconnect(); } catch { /* gone */ } }); this.playing.clear(); }
  close() { this.quiet(); void this.made?.context.close().catch(() => {}); this.made = null; this.hum = null; }

  private bus(t: number, loud: number) {
    const { context: c, out } = this.made!, g = c.createGain();
    g.gain.value = loud; g.connect(out); this.playing.add(g);
    setTimeout(() => { this.playing.delete(g); g.disconnect(); }, Math.max(0, t - c.currentTime) * 1000 + 1200);
    return g;
  }
  private tone(to: AudioNode, t: number, from: number, down: number, lasts: number, loud: number, fall: number) {
    const c = this.made!.context, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(from, t); if (fall) o.frequency.exponentialRampToValueAtTime(down, t + fall);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + lasts);
    o.connect(g).connect(to); o.start(t); o.stop(t + lasts + 0.02);
  }
  private puff(to: AudioNode, t: number, tone: number, sharp: number, fade: number, loud: number) {
    const { context: c, noise } = this.made!, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noise; f.type = "bandpass"; f.frequency.value = tone; f.Q.value = sharp;
    g.gain.setValueAtTime(loud * 1.6, t); g.gain.exponentialRampToValueAtTime(0.0001, t + fade * 5);
    s.connect(f).connect(g).connect(to); s.start(t, Math.random() * 0.6, fade * 5 + 0.02);
  }
}
