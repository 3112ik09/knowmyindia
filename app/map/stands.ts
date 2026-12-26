import { SPOTS } from "@/lib/india-outline";

/** Where each drawing's feet stand, in map units. The two layouts are switched in map.css, so nothing jumps on load. */
export const STAND: Record<string, { tall: [number, number]; wide: [number, number] }> = {
  golconda: { tall: [352, 545], wide: [372, 560] },
  "gol-gumbaz": { tall: [246, 1448], wide: [-28, 850] },
  konark: { tall: [762, 1448], wide: [762, 742] },
};
/** The thread from the real spot to the drawing. It leaves the spot and ends under or behind the drawing. */
export const THREADS: Record<string, { tall: string; wide: string }> = {
  golconda: { tall: thread("golconda", 352, 600), wide: thread("golconda", 372, 610) },
  "gol-gumbaz": { tall: thread("gol-gumbaz", 246, 1250), wide: thread("gol-gumbaz", 40, 800) },
  konark: { tall: thread("konark", 762, 1250), wide: thread("konark", 720, 700) },
};
function thread(id: string, x: number, y: number) {
  const [a, b] = SPOTS[id];
  return `M${a} ${b}Q${a + (x - a) * 0.15} ${b + (y - b) * 0.6} ${x} ${y}`;
}
