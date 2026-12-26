import { SPOTS } from "@/lib/india-outline";

/** Where each drawing's feet stand, in map units. The two layouts are switched in map.css, so nothing jumps on load. */
export const STAND: Record<string, { tall: [number, number]; wide: [number, number] }> = {
  daulatabad: { tall: [340, 445], wide: [372, 535] },
  golconda: { tall: [738, 1448], wide: [560, 1000] },
  "gol-gumbaz": { tall: [246, 1448], wide: [-28, 850] },
  konark: { tall: [648, 968], wide: [762, 742] },
};
/** The thread from the real spot to the drawing. It leaves the spot and ends under or behind the drawing. */
export const THREADS: Record<string, { tall: string; wide: string }> = {
  daulatabad: { tall: thread("daulatabad", 290, 540), wide: thread("daulatabad", 330, 560) },
  golconda: { tall: "M358 741.2C340 980 400 1180 620 1290", wide: thread("golconda", 520, 860) },
  "gol-gumbaz": { tall: thread("gol-gumbaz", 246, 1250), wide: thread("gol-gumbaz", 40, 800) },
  konark: { tall: thread("konark", 660, 760), wide: thread("konark", 720, 700) },
};
function thread(id: string, x: number, y: number) {
  const [a, b] = SPOTS[id];
  return `M${a} ${b}Q${a + (x - a) * 0.15} ${b + (y - b) * 0.6} ${x} ${y}`;
}
