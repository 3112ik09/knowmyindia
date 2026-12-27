// A dancer who faces us, moved like a puppet many times a second, without React. Bhangra and Bihu share the bones. The clothes and the moves are their own.
// Feet at 0 0, about 100 tall. Heights count up from the ground.
export const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", LAMP = "#ffc83d", PEACH = "#ffd9a0", HAIR = "#2a0d27", GREY = "#cdbfd2";
export const line = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
/** A limb is one path in ink and the same in colour, so the ink never crosses a joint. */
export const Limb = ({ p, colour, wide }: { p: string; colour: string; wide: number }) => <><path data-p={p} fill="none" stroke={INK} strokeWidth={wide + 4.4} strokeLinejoin="round" strokeLinecap="round" /><path data-p={p} fill="none" stroke={colour} strokeWidth={wide} strokeLinejoin="round" strokeLinecap="round" /></>;

/** Everything that moves. A is the hand and foot on the left of the picture, B on the right. */
export type Joints = {
  /** Hips and shoulders to the side, bent knees, raised shoulders, the head to one side. */
  hip: number; dip: number; chest: number; shrug: number; nod: number;
  ax: number; ay: number; bx: number; by: number;
  fax: number; fay: number; fbx: number; fby: number;
  /** Which way loose cloth flies. */
  fly: number;
};
export const REST: Joints = { hip: 0, dip: 0, chest: 0, shrug: 0, nod: 0, ax: -15, ay: 36, bx: 15, by: 36, fax: -6, fay: 0, fbx: 6, fby: 0, fly: 0 };
/** Moves every joint a part of the way, so no limb ever jumps to a new place. */
export function glide(from: Joints, to: Joints, part: number) { for (const k in from) from[k as keyof Joints] += (to[k as keyof Joints] - from[k as keyof Joints]) * part; }

export type Parts = Record<string, SVGElement[]>;
export function partsOf(el: SVGElement): Parts {
  const parts: Parts = {};
  el.querySelectorAll<SVGElement>("[data-p]").forEach((p) => (parts[p.dataset.p!] ??= []).push(p));
  return parts;
}
export const set = (p: Parts, name: string, key: string, value: string) => p[name]?.forEach((e) => e.setAttribute(key, value));
export const r = (n: number) => Math.round(n * 10) / 10;
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export type Point = [number, number];
/** A path through points. */
export const run = (...points: Point[]) => "M" + points.map(([x, y]) => `${r(x)} ${r(y)}`).join("L");

/** Two equal bones from one point towards another. The middle joint bends towards `out`. */
export function bend([ax, ay]: Point, [bx, by]: Point, bone: number, out: Point): [Point, Point, Point] {
  let dx = bx - ax, dy = by - ay; const far = Math.hypot(dx, dy) || 1, d = Math.min(far, bone * 1.97);
  dx *= d / far; dy *= d / far;
  const off = Math.sqrt(Math.max(0, bone * bone - (d * d) / 4)); let nx = -dy / d, ny = dx / d;
  if (nx * out[0] + ny * out[1] < 0) { nx = -nx; ny = -ny; }
  return [[ax, ay], [ax + dx / 2 + nx * off, ay + dy / 2 + ny * off], [ax + dx, ay + dy]];
}
/** Where all bones are, in the picture (up is minus). */
export function bones(j: Joints, armsOut = 0.4) {
  const hipY = -37 + j.dip, top = -65 + j.dip - j.shrug;
  const arm = (side: -1 | 1, x: number, y: number) => bend([j.chest + side * 9.5, top], [x, -y], 17.5, [side, y > 66 ? 0.1 : armsOut]);
  const leg = (side: -1 | 1, x: number, y: number) => bend([j.hip + side * 5, hipY], [x, -3 - y], 18, [side, -0.35]);
  return { hipY, top, a: arm(-1, j.ax, j.ay), b: arm(1, j.bx, j.by), la: leg(-1, j.fax, j.fay), lb: leg(1, j.fbx, j.fby) };
}
