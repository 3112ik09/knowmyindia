// Small sounds made in the browser. No files, and no sound is fine: the picture shows everything.
import { speakers } from "@/lib/voice/volume";

let context: AudioContext | undefined;
type Hit = { at: number; volume: number; length?: number; tone?: number; fade?: number };
function noise(muted: boolean, hits: Hit[]) {
  if (muted) return;
  try {
    const c = (context ??= new AudioContext());
    void c.resume();
    for (const { at, volume, length = 0.09, tone = 1500, fade = 0.13 } of hits) {
      const size = Math.floor(c.sampleRate * length), buffer = c.createBuffer(1, size, c.sampleRate), data = buffer.getChannelData(0);
      for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (size * fade)) * Math.min(1, i / (size * 0.02 + 1));
      const source = c.createBufferSource(), filter = c.createBiquadFilter(), gain = c.createGain();
      filter.type = "bandpass"; filter.frequency.value = tone; gain.gain.value = volume; source.buffer = buffer;
      source.connect(filter).connect(gain).connect(speakers(c));
      source.start(c.currentTime + at);
    }
  } catch { /* Silence. */ }
}
/** Under the dome the clap rings on, like an echo. */
export const clapSound = (muted: boolean, echo: boolean) =>
  noise(muted, (echo ? [[0, 1], [0.09, 0.45], [0.19, 0.28], [0.31, 0.16], [2.9, 0.12]] : [[0, 1]]).map(([at, volume]) => ({ at, volume })));
/** A soft "pss pss pss" that arrives again at the far side. */
export const whisperSound = (muted: boolean) =>
  noise(muted, [0, 0.22, 0.42, 2.9, 3.1, 3.3].map((at, i) => ({ at, volume: i < 3 ? 0.35 : 0.25, length: 0.17, tone: 4200, fade: 0.6 })));
/** One loud "ho!" that keeps coming back. */
export const shoutSound = (muted: boolean) =>
  noise(muted, [0, 0.3, 0.55, 0.85, 1.1, 1.4, 1.65].map((at, i) => ({ at, volume: 1 / (1 + i * 0.6), length: 0.25, tone: 420, fade: 0.4 })));
/** Clay rattling on a shaking table. */
export const rattleSound = (muted: boolean) =>
  noise(muted, Array.from({ length: 16 }, (_, i) => ({ at: 0.25 + i * 0.09, volume: i % 2 ? 0.3 : 0.5, length: 0.07, tone: i % 3 ? 900 : 260, fade: 0.25 })));
/** Clay towers landing, half a second after they start to fall. */
export const crashSound = (muted: boolean) =>
  noise(muted, [[0.45, 1, 220], [0.5, 0.8, 1300], [0.6, 0.5, 700], [0.74, 0.35, 1700], [0.9, 0.2, 1100]].map(([at, volume, tone]) => ({ at, volume, tone, length: 0.22, fade: 0.25 })));
/** Notes like a tapped stone: a clear tone with a short high ring that dies away. `at` is in seconds. */
export function noteSound(muted: boolean, notes: { pitch: number; at: number }[]) {
  if (muted) return;
  try {
    const c = (context ??= new AudioContext());
    void c.resume();
    for (const { pitch, at } of notes) for (const [times, volume, length] of [[1, 0.4, 1.1], [2.76, 0.12, 0.35], [5.4, 0.05, 0.15]]) {
      const tone = c.createOscillator(), gain = c.createGain(), from = c.currentTime + at;
      tone.frequency.value = pitch * times;
      gain.gain.setValueAtTime(0.0001, from); gain.gain.exponentialRampToValueAtTime(volume, from + 0.008); gain.gain.exponentialRampToValueAtTime(0.0001, from + length);
      tone.connect(gain).connect(speakers(c));
      tone.start(from); tone.stop(from + length);
    }
  } catch { /* Silence. */ }
}
