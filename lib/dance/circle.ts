// The circle on the ground, seen from the front and a little from above. No browser code here.
// Angles are as seen from above, with the visitor standing at the bottom: 0 is right, a quarter turn is the far side.
// So an angle that grows turns the circle counter-clockwise, as in garba.

export const SLOTS = 16, FULL = Math.PI * 2, STEP = FULL / SLOTS;
/** Which place in the circle each dancer takes, in the order they come, so the circle stays even while it grows. */
const PLACE = [0, 8, 4, 12, 2, 10, 6, 14, 1, 9, 5, 13, 3, 11, 7, 15];
/** Nobody stands right in front of the lamp at first. */
export const START = -Math.PI / 2 + STEP * 1.6;
export const angleOf = (dancer: number, turned: number) => START + PLACE[dancer % SLOTS] * STEP + turned;
/** One beat moves the circle on by one place. It only ever grows. */
export const onward = (turned: number, places = 1) => turned + STEP * Math.abs(places);

/** How much nearer the front is than the back. */
const DEEP = 0.28;
export type Floor = { cx: number; sky: number; drop: number; wide: number; k: number };
/** `front` and `back`: how high on the screen the feet are there. `half`: half the width of the circle. `tall`: a dancer at the front. */
export function floorFor(o: { cx: number; front: number; back: number; half: number; tall: number }): Floor {
  const drop = (o.front - o.back) / (1 / (1 - DEEP) - 1 / (1 + DEEP));
  return { cx: o.cx, drop, sky: o.front - drop / (1 - DEEP), wide: o.half * Math.sqrt(1 - DEEP * DEEP), k: (o.tall / 100) * (1 - DEEP) };
}
/** A point on the ground, counted in circles from the lamp: `right` and `away` from the visitor. */
export function onFloor(f: Floor, right: number, away: number) {
  const far = 1 + DEEP * away;
  return { x: f.cx + (f.wide * right) / far, y: f.sky + f.drop / far, k: f.k / far };
}
export const inCircle = (f: Floor, angle: number, out = 1) => onFloor(f, Math.cos(angle) * out, Math.sin(angle) * out);
/** Which way a dancer looks: 0 is at the visitor, a quarter turn is to the right. Along the circle, and a little towards us so faces can be seen. */
export const looks = (angle: number) => Math.atan2(-Math.sin(angle), 0.5 - Math.cos(angle));
