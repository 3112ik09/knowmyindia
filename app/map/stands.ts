import { SPOTS } from "@/lib/india-outline";

/** Where each drawing's feet stand, in map units. The two layouts are switched in map.css, so nothing jumps on load. */
export const STAND: Record<string, { tall: [number, number]; wide: [number, number] }> = {
  "hawa-mahal": { tall: [192, -190], wide: [590, 238] },
  daulatabad: { tall: [530, 444], wide: [445, 535] },
  golconda: { tall: [822, 1490], wide: [560, 1000] },
  "gol-gumbaz": { tall: [198, 1514], wide: [-28, 850] },
  hampi: { tall: [95, 1056], wide: [215, 1035] },
  konark: { tall: [712, 905], wide: [762, 742] },
  "taj-mahal": { tall: [830, 66], wide: [880, 197] },
  garba: { tall: [-20, 985], wide: [-88, 755] },
  bhangra: { tall: [-20, -105], wide: [570, 260] },
  bihu: { tall: [1030, 50], wide: [885, 236] },
  bharatanatyam: { tall: [1060, 1440], wide: [610, 1000] },
  ghoomar: { tall: [420, 470], wide: [410, 605] },
  cheraw: { tall: [1040, 890], wide: [895, 760] },
  "dollu-kunitha": { tall: [-60, 1462], wide: [150, 1000] },
  santoor: { tall: [-20, -105], wide: [555, 247] },
  shehnai: { tall: [1060, 1440], wide: [885, 236] },
  "jal-tarang": { tall: [500, 470], wide: [430, 580] },
  // the ones without a thread are played in many places, so they float in the sea and the sky
  tabla: { tall: [-60, 1462], wide: [40, 800] },
  sitar: { tall: [-40, 960], wide: [54, 440] },
  bansuri: { tall: [1030, 50], wide: [520, 1000] },
  ektara: { tall: [1040, 890], wide: [850, 800] },
};
/** Where the sound of the drums starts. */
export const HUM: { tall: [number, number]; wide: [number, number] } = { tall: [60, 1340], wide: [40, 690] };
/** A dance belongs to a whole state, so its spot is only somewhere inside it. Worked out from latitude and longitude like the others, in scripts/make-outline.mjs. */
export const DOTS: Record<string, [number, number]> = {
  ...SPOTS,
  garba: [131.7, 543.8], // Gujarat, 22.6 N, 71.6 E
  bhangra: [275.4, 248.9], // Punjab, 30.9 N, 75.6 E
  bihu: [834.4, 395.4], // Assam, 26.4 N, 92.9 E
  bharatanatyam: [362.6, 975.5], // Tamil Nadu, 11.0 N, 78.6 E
  ghoomar: [185.9, 401.7], // Rajasthan, 26.6 N, 73.0 E
  cheraw: [841.3, 507.5], // Mizoram, 23.3 N, 92.8 E
  "dollu-kunitha": [256.5, 855.3], // Karnataka, 14.2 N, 75.6 E
  santoor: [257.5, 134.6], // Kashmir, 34.0 N, 74.9 E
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
  garba: { tall: "M131.7 543.8C0 620-10 760 40 850", wide: "M131.7 543.8Q30 540-20 620" },
  bhangra: { tall: "M275.4 248.9C170 200 100 130 70 60", wide: "M275.4 248.9C290 120 400 100 525 170" },
  bihu: { tall: "M834.4 395.4Q920 330 930 220", wide: "M834.4 395.4Q890 360 875 290" },
  bharatanatyam: { tall: "M362.6 975.5C420 1180 600 1230 790 1290", wide: "M362.6 975.5Q430 1010 560 930" },
  ektara: { tall: "M667.7 516.4Q720 640 850 740", wide: "M667.7 516.4Q700 610 810 650" },
  ghoomar: { tall: "M185.9 401.7Q270 360 400 420", wide: "M185.9 401.7Q300 420 370 470" },
  cheraw: { tall: "M841.3 507.5Q920 600 925 690", wide: "M841.3 507.5Q850 560 880 630" },
  "dollu-kunitha": { tall: "M256.5 855.3C330 1080 280 1230 170 1340", wide: "M256.5 855.3Q240 900 190 930" },
  santoor: { tall: "M257.5 134.6C190 130 110 110 70 50", wide: "M257.5 134.6C330 60 430 90 525 160" },
};
function thread(id: string, x: number, y: number) {
  const [a, b] = SPOTS[id];
  return `M${a} ${b}Q${a + (x - a) * 0.15} ${b + (y - b) * 0.6} ${x} ${y}`;
}
