"use client";
// Plays an instrument's sounds with as little delay as the browser allows: they are worked out beforehand, and one touch starts one sound.
import type { Instrument } from "@/lib/music/instruments";
import { drone } from "@/lib/music/synth";
import { speakers } from "@/lib/voice/volume";

/** A sound that could only start this late would feel like a mistake, so it is left out. */
const TOO_LATE_MS = 250;
const DRONE_RATE = 22050, DRONE_LOUD = 0.055;
let context: AudioContext | undefined, humming: AudioBuffer | undefined;
const made = new Map<string, AudioBuffer>();
const last = new Map<string, GainNode>();

const open = () => (context ??= new AudioContext({ latencyHint: "interactive" }));
/** Phones let sound start only in a tap. */
export function wake() { try { const c = open(); if (c.state !== "running") void c.resume().catch(() => {}); } catch { /* Silence. The picture shows everything. */ } }

/** Works out every sound before the first touch. */
export function prepare(i: Instrument) {
  try {
    const c = open();
    for (const [id, p] of Object.entries(i.parts)) {
      const key = `${i.id}-${id}`; if (made.has(key)) continue;
      const s = p.sound(c.sampleRate), b = c.createBuffer(1, s.length, c.sampleRate);
      b.getChannelData(0).set(s); made.set(key, b);
    }
  } catch { /* Silence. */ }
}

/** What sounds now or is about to. */
const live = new Set<{ source: AudioBufferSourceNode; gain: GainNode }>();

/** `loud`: 1, or less while the guide talks. `late`: starts in this many milliseconds, for a tune that plays by itself and must keep its beat. */
export function play(i: Instrument, id: string, { loud = 1, late = 0 } = {}) {
  try {
    const c = open(), part = i.parts[id];
    prepare(i);
    const start = () => {
      const source = c.createBufferSource(), gain = c.createGain(), body = `${i.id}-${part.body}`, at = c.currentTime + Math.max(0, late) / 1000, one = { source, gain };
      // The same skin again: the old ring stops, so quick taps stay clear.
      last.get(body)?.gain.setTargetAtTime(0, at, 0.012);
      source.buffer = made.get(`${i.id}-${id}`)!;
      // No two taps of a real hand are quite the same.
      source.playbackRate.value = 1 + (Math.random() - 0.5) * 0.008; gain.gain.value = part.volume * loud * (0.9 + Math.random() * 0.1);
      source.connect(gain).connect(speakers(c)); source.start(at);
      last.set(body, gain); live.add(one); source.onended = () => { gain.disconnect(); live.delete(one); if (last.get(body) === gain) last.delete(body); };
    };
    if (c.state === "running") return start();
    const asked = performance.now();
    void c.resume().then(() => { if (performance.now() - asked < TOO_LATE_MS) start(); }).catch(() => {});
  } catch { /* Silence. */ }
}
/** Ends every sound at once. */
export function silence() {
  for (const { source, gain } of live) try { const now = context!.currentTime; gain.gain.cancelScheduledValues(now); gain.gain.setTargetAtTime(0, now, 0.015); source.stop(now + 0.08); } catch { /* It has ended by itself. */ }
}

/** The soft drone under the visitor's own tune. Returns how to end it. */
export function hum(): () => void {
  try {
    const c = open(); wake();
    if (!humming) { const s = drone(DRONE_RATE); humming = c.createBuffer(1, s.length, DRONE_RATE); humming.getChannelData(0).set(s); }
    const source = c.createBufferSource(), gain = c.createGain();
    source.buffer = humming; source.loop = true;
    gain.gain.setValueAtTime(0, c.currentTime); gain.gain.linearRampToValueAtTime(DRONE_LOUD, c.currentTime + 1.5);
    source.connect(gain).connect(speakers(c)); source.start();
    return () => { gain.gain.cancelScheduledValues(c.currentTime); gain.gain.setTargetAtTime(0, c.currentTime, 0.12); source.stop(c.currentTime + 0.8); source.onended = () => gain.disconnect(); };
  } catch { return () => {}; }
}
