// The instrument plays by itself: once, or round and round.
import type { Hit } from "@/lib/music/tune";

/** A sound is handed over this early, so that a busy page does not shake the beat. */
const EARLY_MS = 70, LEAD_MS = 350;
type On = {
  /** Start this sound in `late` milliseconds. */
  sound: (part: string, late: number) => void;
  /** It sounds now: show it. */
  show: (hit: Hit, i: number) => void;
  /** Once through. Only the first time, when it goes round. */
  through: () => void;
};
/** `every`: how long one round takes. Without it the tune plays once. Returns how to end it. */
export function perform(hits: readonly Hit[], on: On, { every, lead = LEAD_MS, tail = 700 }: { every?: number; lead?: number; tail?: number } = {}) {
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const after = (ms: number, f: () => void) => { const t = setTimeout(() => { timers.delete(t); f(); }, Math.max(0, ms)); timers.add(t); };
  let from = performance.now() + lead;
  const next = (n: number) => {
    const i = n % hits.length, due = () => from + Math.floor(n / hits.length) * (every ?? 0) + hits[i].at - performance.now();
    after(due() - EARLY_MS, () => {
      const late = due();
      if (late < -200) from -= late; // the page was held up. It goes on from here and does not hurry
      on.sound(hits[i].part, Math.max(0, late)); after(late, () => on.show(hits[i], i));
      if (every || i < hits.length - 1) next(n + 1);
      if (n === hits.length - 1) after(Math.max(0, late) + (every ? every - hits[i].at : tail), on.through);
    });
  };
  if (hits.length) next(0);
  return () => timers.forEach(clearTimeout);
}
