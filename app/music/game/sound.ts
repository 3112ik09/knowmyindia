"use client";
// Plays an instrument's sounds with as little delay as the browser allows: they are worked out beforehand, and one touch starts one sound.
import type { Instrument } from "@/lib/music/instruments";
import { drone } from "@/lib/music/synth";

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

export function play(i: Instrument, id: string, muted: boolean) {
  if (muted) return;
  try {
    const c = open(), part = i.parts[id];
    prepare(i);
    const start = () => {
      const source = c.createBufferSource(), gain = c.createGain(), body = `${i.id}-${part.body}`, now = c.currentTime;
      // The same skin again: the old ring stops, so quick taps stay clear.
      last.get(body)?.gain.setTargetAtTime(0, now, 0.012);
      source.buffer = made.get(`${i.id}-${id}`)!;
      // No two taps of a real hand are quite the same.
      source.playbackRate.value = 1 + (Math.random() - 0.5) * 0.008; gain.gain.value = part.volume * (0.9 + Math.random() * 0.1);
      source.connect(gain).connect(c.destination); source.start();
      last.set(body, gain); source.onended = () => { gain.disconnect(); if (last.get(body) === gain) last.delete(body); };
    };
    if (c.state === "running") return start();
    const asked = performance.now();
    void c.resume().then(() => { if (performance.now() - asked < TOO_LATE_MS) start(); }).catch(() => {});
  } catch { /* Silence. */ }
}

/** The soft drone under free play. Returns how to end it. */
export function hum(): () => void {
  try {
    const c = open(); wake();
    if (!humming) { const s = drone(DRONE_RATE); humming = c.createBuffer(1, s.length, DRONE_RATE); humming.getChannelData(0).set(s); }
    const source = c.createBufferSource(), gain = c.createGain();
    source.buffer = humming; source.loop = true;
    gain.gain.setValueAtTime(0, c.currentTime); gain.gain.linearRampToValueAtTime(DRONE_LOUD, c.currentTime + 1.5);
    source.connect(gain).connect(c.destination); source.start();
    return () => { gain.gain.cancelScheduledValues(c.currentTime); gain.gain.setTargetAtTime(0, c.currentTime, 0.12); source.stop(c.currentTime + 0.8); source.onended = () => gain.disconnect(); };
  } catch { return () => {}; }
}
