import { SPOTS } from "@/lib/india-outline";

/** Where each drawing's feet stand, in map units. The two layouts are switched in map.css, so nothing jumps on load. */
export const STAND: Record<string, { tall: [number, number]; wide: [number, number] }> = {
  "hawa-mahal": { tall: [192, -190], wide: [590, 238] },
  daulatabad: { tall: [530, 444], wide: [445, 535] },
  golconda: { tall: [822, 1490], wide: [560, 1000] },
  "gol-gumbaz": { tall: [198, 1514], wide: [-28, 850] },
  hampi: { tall: [95, 1056], wide: [215, 1035] },
  konark: { tall: [712, 905], wide: [762, 742] },
  "taj-mahal": { tall: [830, 12], wide: [880, 197] },
  garba: { tall: [275, 1480], wide: [40, 800] },
  bhangra: { tall: [168, -110], wide: [590, 262] },
  bihu: { tall: [815, 140], wide: [895, 760] },
  bharatanatyam: { tall: [790, 1196], wide: [610, 1000] },
  // the ones without a thread are played in many places, so they float in the sea and the sky
  tabla: { tall: [310, 1410], wide: [40, 800] },
  sitar: { tall: [185, -105], wide: [610, 262] },
  bansuri: { tall: [800, 140], wide: [575, 1000] },
  ektara: { tall: [800, 960], wide: [850, 800] },
};
/** Where the sound of the drums starts. */
export const HUM: { tall: [number, number]; wide: [number, number] } = { tall: [310, 1250], wide: [40, 690] };
/** A dance belongs to a whole state, so its spot is only somewhere inside it. Worked out from latitude and longitude like the others, in scripts/make-outline.mjs. */
export const DOTS: Record<string, [number, number]> = {
  ...SPOTS,
  garba: [131.7, 543.8], // Gujarat, 22.6 N, 71.6 E
  bhangra: [275.4, 248.9], // Punjab, 30.9 N, 75.6 E
  bihu: [834.4, 395.4], // Assam, 26.4 N, 92.9 E
  bharatanatyam: [362.6, 975.5], // Tamil Nadu, 11.0 N, 78.6 E
  ektara: [667.7, 516.4], // West Bengal, 23.4 N, 87.6 E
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
  garba: { tall: "M131.7 543.8C20 600 0 900 190 1130", wide: "M131.7 543.8Q60 500 50 590" },
  bhangra: { tall: "M275.4 248.9Q260 150 200 70", wide: "M275.4 248.9C290 120 400 100 525 170" },
  bihu: { tall: "M834.4 395.4Q860 340 820 250", wide: "M834.4 395.4Q830 500 880 600" },
  bharatanatyam: { tall: "M362.6 975.5C400 1160 540 1100 680 1130", wide: "M362.6 975.5Q430 1010 560 930" },
  ektara: { tall: "M667.7 516.4Q650 620 760 740", wide: "M667.7 516.4Q700 610 810 650" },
};
function thread(id: string, x: number, y: number) {
  const [a, b] = SPOTS[id];
  return `M${a} ${b}Q${a + (x - a) * 0.15} ${b + (y - b) * 0.6} ${x} ${y}`;
}
