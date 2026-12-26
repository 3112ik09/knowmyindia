// Makes lib/india-outline.ts from the Survey of India's own outline file.
// Run: node scripts/make-outline.mjs <path to Outline_of_India.shp>
// Get the file from https://surveyofindia.gov.in/documents/Outline_of_India.rar and unpack it outside this project.
// Source, terms and checks are in the comment this writes at the top of lib/india-outline.ts. No border is drawn or moved by hand here.
import { readFileSync, writeFileSync } from "node:fs";

const file = process.argv[2];
if (!file) { console.error("Give the path to Outline_of_India.shp"); process.exit(1); }

const UNIT = 3000;      // metres in one map unit
const TOLERANCE = 2600; // metres a simplified line may leave the original
const PAD = 20;

/* Lambert Conformal Conic on WGS84, with the numbers from the file's own .prj */
const rad = Math.PI / 180, A = 6378137, F = 1 / 298.257223563, E = Math.sqrt(2 * F - F * F);
const P1 = 12.472944 * rad, P2 = 35.172806 * rad, P0 = 24 * rad, L0 = 80 * rad;
const m = (p) => Math.cos(p) / Math.sqrt(1 - (E * Math.sin(p)) ** 2);
const t = (p) => Math.tan(Math.PI / 4 - p / 2) / ((1 - E * Math.sin(p)) / (1 + E * Math.sin(p))) ** (E / 2);
const N = Math.log(m(P1) / m(P2)) / Math.log(t(P1) / t(P2)), G = m(P1) / (N * t(P1) ** N);
const rho = (p) => A * G * t(p) ** N;
const project = (lat, lon) => {
  const r = rho(lat * rad), a = N * (lon * rad - L0);
  return [4e6 + r * Math.sin(a), 4e6 + rho(P0) - r * Math.cos(a)];
};

/* Read the rings of a polygon .shp */
const b = readFileSync(file);
if (b.readInt32LE(32) !== 5) throw new Error("Expected a polygon file");
const rings = [];
for (let o = 100; o < b.length;) {
  const at = o + 8, count = b.readInt32LE(at + 36), points = b.readInt32LE(at + 40), first = at + 44 + 4 * count;
  for (let i = 0; i < count; i++) {
    const from = b.readInt32LE(at + 44 + 4 * i), to = i + 1 < count ? b.readInt32LE(at + 48 + 4 * i) : points, ring = [];
    for (let j = from; j < to; j++) ring.push([b.readDoubleLE(first + 16 * j), b.readDoubleLE(first + 16 * j + 8)]);
    rings.push(ring);
  }
  o += 8 + b.readInt32BE(o + 4) * 2;
}
const signed = (r) => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return s / 2; };
const least = (r, i) => r.reduce((a, p) => Math.min(a, p[i]), Infinity), most = (r, i) => r.reduce((a, p) => Math.max(a, p[i]), -Infinity);
const middle = (r) => [(least(r, 0) + most(r, 0)) / 2, (least(r, 1) + most(r, 1)) / 2];
rings.sort((p, q) => Math.abs(signed(q)) - Math.abs(signed(p)));
const main = rings[0];

/* Douglas-Peucker */
function simplify(p, tolerance) {
  const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1;
  const todo = [[0, p.length - 1]];
  while (todo.length) {
    const [s, e] = todo.pop(), [ax, ay] = p[s], dx = p[e][0] - ax, dy = p[e][1] - ay, len = dx * dx + dy * dy;
    let far = 0, k = -1;
    for (let i = s + 1; i < e; i++) {
      const u = len ? Math.max(0, Math.min(1, ((p[i][0] - ax) * dx + (p[i][1] - ay) * dy) / len)) : 0;
      const d = Math.hypot(p[i][0] - ax - u * dx, p[i][1] - ay - u * dy);
      if (d > far) { far = d; k = i; }
    }
    if (far > tolerance) { keep[k] = 1; todo.push([s, k], [k, e]); }
  }
  return p.filter((_, i) => keep[i]);
}

const west = Math.min(...rings.map((r) => least(r, 0))), north = most(main, 1);
const east = Math.max(...rings.map((r) => most(r, 0))), south = Math.min(...rings.map((r) => least(r, 1)));
const toMap = ([x, y]) => [(x - west) / UNIT + PAD, (north - y) / UNIT + PAD];
const one = (n) => String(Math.round(n * 10) / 10);
function path(points) {
  let [px, py] = [0, 0], d = "";
  for (const [i, p] of points.map(toMap).entries()) {
    const x = Math.round(p[0] * 10) / 10, y = Math.round(p[1] * 10) / 10;
    if (i && x === px && y === py) continue;
    d += i ? `${d.endsWith("l") ? "" : " "}${one(x - px)} ${one(y - py)}` : `M${one(x)} ${one(y)}l`;
    [px, py] = [x, y];
  }
  return `${d.replace(/ -/g, "-")}z`;
}

/* Holes in the file (none expected) would run the other way round. */
const holes = rings.filter((r) => Math.sign(signed(r)) !== Math.sign(signed(main)));
const box = (r, [latA, lonA], [latB, lonB]) => { const [x, y] = middle(r), [x0, y0] = project(latA, lonA), [x1, y1] = project(latB, lonB); return x > x0 && x < x1 && y > y0 && y < y1; };
const inAndaman = (r) => box(r, [6, 91.5], [14.5, 95]), inLakshadweep = (r) => box(r, [7.8, 71], [13, 74.3]);
const land = [], specks = { andaman: [], lakshadweep: [] };
for (const r of rings) {
  const area = Math.abs(signed(r)) / 1e6, far = inAndaman(r) || inLakshadweep(r);
  if (r === main || area > (far ? 60 : 150)) land.push(path(simplify(r, far ? 1300 : TOLERANCE)));
  else if (far && area > (inAndaman(r) ? 5 : 0.1)) specks[inAndaman(r) ? "andaman" : "lakshadweep"].push(toMap(middle(r)).map((n) => Math.round(n * 10) / 10));
}
// Islands too small to see become dots. Dots that would touch are drawn once.
const apart = (list, gap) => list.reduce((out, p) => (out.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < gap) ? out : [...out, p]), []);
const dots = [...apart(specks.andaman, 7), ...apart(specks.lakshadweep, 7)];

const W = Math.ceil((east - west) / UNIT + 2 * PAD), H = Math.ceil((north - south) / UNIT + 2 * PAD);
const spot = (lat, lon) => toMap(project(lat, lon)).map((n) => Math.round(n * 10) / 10);
const d = land.join("");
writeFileSync(new URL("../lib/india-outline.ts", import.meta.url), `// Made by scripts/make-outline.mjs from the Survey of India's outline file. Do not edit by hand.
//
// Source:   Survey of India, Government of India. "Outline_of_India" vector file, dated 17 Nov 2026 inside the archive.
//           https://surveyofindia.gov.in/documents/Outline_of_India.rar (linked from /pages/outline-maps-of-india), downloaded 26 Dec 2026.
// Terms:    https://surveyofindia.gov.in/documents/ibd-vectorformat.pdf allows "Individual, Internal, Educational, Research, website
//           purposes. No commercial usage", and Survey of India keeps the copyright. The site's general copyright page asks for
//           written permission to reproduce its material. Ask them before any commercial use. It is not an open licence.
// Checked:  against the Survey of India's Political Map of India, 13th edition, 2026 (POLMAP_ENGLISH-2026.pdf on the same site).
// Changed:  simplified by at most ${TOLERANCE / 1000} km (${1.3} km for far islands). Coastal islets under 150 sq km are left out.
/** One unit is ${UNIT / 1000} km. North is up at 80 degrees east. */
export const MAP = { w: ${W}, h: ${H} };
export const INDIA = ${JSON.stringify(d)};
/** Islands too small to see at this size. They are in the right place, but drawn larger than they are. */
export const ISLETS: [number, number][] = ${JSON.stringify(dots)};
/** Real latitude and longitude, put through the same projection as the outline. */
export const SPOTS: Record<string, [number, number]> = {
  "hawa-mahal": ${JSON.stringify(spot(26.924, 75.827))}, // 26.924 N, 75.827 E
  daulatabad: ${JSON.stringify(spot(19.944, 75.221))}, // 19.944 N, 75.221 E
  golconda: ${JSON.stringify(spot(17.383, 78.401))}, // 17.383 N, 78.401 E
  "gol-gumbaz": ${JSON.stringify(spot(16.83, 75.736))}, // 16.830 N, 75.736 E
  hampi: ${JSON.stringify(spot(15.342, 76.475))}, // 15.342 N, 76.475 E
  konark: ${JSON.stringify(spot(19.888, 86.095))}, // 19.888 N, 86.095 E
  "taj-mahal": ${JSON.stringify(spot(27.175, 78.042))}, // 27.175 N, 78.042 E
};
`);
console.log({ size: `${W} x ${H}`, bytes: d.length, shapes: land.length, dots: dots.length, holes: holes.length, checks: { delhi: spot(28.61, 77.21), kanyakumari: spot(8.08, 77.55), indiraPoint: spot(6.76, 93.83) } });
