// How loud everything is: the guide, the music and the small sounds. It lasts through a refresh, in this tab, like "Sound off".
const KEPT = "kmi-volume";
const read = () => { try { const v = Number(sessionStorage.getItem(KEPT)); return v > 0 && v <= 1 ? v : 1; } catch { return 1; } };
let level = typeof window === "undefined" ? 1 : read();
const watching = new Set<() => void>();
const nodes = new Map<BaseAudioContext, GainNode>();
/** Ears hear half the power as nearly as loud, so the middle of the slider is a quarter. */
const power = () => level * level;

export const volume = () => level;
/** The same as a sound file's own volume, from 0 to 1. */
export const loudness = power;
export const watchVolume = (changed: () => void) => { watching.add(changed); return () => { watching.delete(changed); }; };
export function setVolume(v: number) {
  level = Math.min(1, Math.max(0.05, v));
  try { sessionStorage.setItem(KEPT, String(level)); } catch { /* it still works on this page */ }
  for (const [c, out] of nodes) if (c.state === "closed") nodes.delete(c); else out.gain.setTargetAtTime(power(), c.currentTime, 0.02);
  watching.forEach((f) => f());
}
/** Connect to this and not to `context.destination`, so that the slider reaches the sound. */
export function speakers(c: BaseAudioContext): AudioNode {
  let out = nodes.get(c);
  if (!out) { out = c.createGain(); out.gain.value = power(); out.connect(c.destination); nodes.set(c, out); }
  return out;
}
/** The same for a sound file. */
export function follows<T extends { volume: number }>(el: T): T { const set = () => { el.volume = power(); }; set(); watchVolume(set); return el; }
