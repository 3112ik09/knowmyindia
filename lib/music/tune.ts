// The visitor's own tune: what was played, and when. No browser code here, so its timing can be tested.
/** One sound: a part of the instrument, and the milliseconds since the first sound. */
export type Hit = { part: string; at: number };

/** A tune is no longer than this. */
export const MOST = 32;
/** Thinking about the next sound is not part of the tune: a pause inside it is no longer than this. */
const PAUSE_MS = 1600;
/** Two fingers that land this close together play as one. */
const TOGETHER_MS = 60;
const SHORTEST_LOOP_MS = 800;

/** Adds a sound that was played by hand. `since`: milliseconds since the last one, or undefined when something else came in between. */
export function tapped(tune: readonly Hit[], part: string, since: number | undefined, step: number): Hit[] {
  if (tune.length >= MOST) return [...tune];
  const last = tune.at(-1);
  return [...tune, { part, at: last ? last.at + Math.max(0, Math.min(PAUSE_MS, since ?? step)) : 0 }];
}
/** Adds sounds that were spoken. Words have no timing, so they get an even beat. */
export const spoken = (tune: readonly Hit[], parts: readonly string[], step: number) => parts.reduce<Hit[]>((all, p) => tapped(all, p, undefined, step), [...tune]);

/** The small beat that all the gaps are made of, or null when the visitor plays freely. */
function pulse(gaps: number[]): number | null {
  const steps = (p: number) => gaps.map((g) => Math.max(1, Math.round(g / p)));
  for (let p = 800; p >= 120; p -= 5) {
    const off = steps(p).map((n, i) => Math.abs(gaps[i] / p - n));
    if (Math.max(...off) <= 0.3 && off.reduce((a, b) => a + b, 0) / off.length <= 0.11) return gaps.reduce((a, b) => a + b, 0) / steps(p).reduce((a, b) => a + b, 0);
  }
  return null;
}

/** The tune as it goes round. It starts with the first sound, and after the last one it waits only as long as its own beat asks for.
 *  When the visitor kept a beat, each sound moves halfway to it and the round is an even number of beats, so that it comes back in time. Otherwise nothing is moved. */
export function loop(tune: readonly Hit[], step: number): { hits: Hit[]; length: number } {
  if (!tune.length) return { hits: [], length: 0 };
  const start = tune[0].at, all = tune.slice(1).map((h, i) => h.at - tune[i].at), gaps = all.filter((g) => g >= TOGETHER_MS);
  if (!gaps.length) return { hits: tune.map((h) => ({ ...h, at: h.at - start })), length: tune.at(-1)!.at - start + step * 2 };
  const beat = pulse(gaps);
  if (!beat) {
    const last = tune.at(-1)!.at - start, usual = [...gaps].sort((a, b) => a - b)[Math.floor(gaps.length / 2)];
    return { hits: tune.map((h) => ({ ...h, at: h.at - start })), length: Math.max(SHORTEST_LOOP_MS, last + usual) };
  }
  let at = 0, beats = 0;
  const hits = tune.map((h, i) => {
    if (i) { const gap = all[i - 1], n = gap < TOGETHER_MS ? 0 : Math.max(1, Math.round(gap / beat)); at += n ? (gap + n * beat) / 2 : gap; beats += n; }
    return { ...h, at };
  });
  let rest = beats % 2 ? 1 : 2;
  while (at + rest * beat < SHORTEST_LOOP_MS) rest += 2;
  return { hits, length: at + rest * beat };
}
