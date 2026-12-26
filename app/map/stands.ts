import { SPOTS } from "@/lib/india-outline";

/** Where each drawing's feet stand, in map units. The two layouts are switched in map.css, so nothing jumps on load. */
export const STAND: Record<string, { tall: [number, number]; wide: [number, number] }> = {
  "hawa-mahal": { tall: [205, -202], wide: [590, 238] },
  daulatabad: { tall: [530, 432], wide: [445, 535] },
  golconda: { tall: [822, 1490], wide: [560, 1000] },
  "gol-gumbaz": { tall: [198, 1524], wide: [-28, 850] },
  hampi: { tall: [130, 1110], wide: [215, 1035] },
  konark: { tall: [690, 900], wide: [762, 742] },
  "taj-mahal": { tall: [815, 12], wide: [880, 197] },
};
/** The thread from the real spot to the drawing. It leaves the spot and ends under or behind the drawing. */
export const THREADS: Record<string, { tall: string; wide: string }> = {
  "hawa-mahal": { tall: "M278.3 393.6C170 330 150 160 190 -30", wide: "M278.3 393.6C270 200 400 110 525 170" },
  daulatabad: { tall: thread("daulatabad", 330, 540), wide: thread("daulatabad", 370, 560) },
  golconda: { tall: "M358 741.2C400 950 400 1210 620 1320", wide: thread("golconda", 520, 860) },
  "gol-gumbaz": { tall: "M264.2 759.4C420 830 370 1180 300 1290", wide: thread("gol-gumbaz", 40, 800) },
  hampi: { tall: thread("hampi", 200, 960), wide: thread("hampi", 235, 900) },
  konark: { tall: thread("konark", 660, 760), wide: thread("konark", 720, 700) },
  "taj-mahal": { tall: "M350.4 386.1C360 230 560 260 720 60", wide: "M350.4 386.1C420 290 700 440 850 190" },
};
function thread(id: string, x: number, y: number) {
  const [a, b] = SPOTS[id];
  return `M${a} ${b}Q${a + (x - a) * 0.15} ${b + (y - b) * 0.6} ${x} ${y}`;
}
