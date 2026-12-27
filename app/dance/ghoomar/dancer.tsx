// The ghoomar dancers: a skirt of many panels (ghaghra), a kurti and a veil over the hair (odhni). They really turn: every part knows where it is around the body.
import { memo } from "react";
import { bend, clamp, HAIR, INK, LAMP, Limb, line, r, range, RED, run, SALT, SEA, set, type Parts, type Point } from "../bhangra/puppet";

const ROSE = "#d9487a", GREEN = "#2f9484", ORANGE = "#f28a2e", BLUE = "#3f6fc4", PLUM = "#8a4fa8", WINE = "#9c2438", LEAF = "#7fae3c";
/** `a` and `b`: the panels of the skirt. `edge`: its border. */
export type Look = { skin: string; size: number; a: string; b: string; edge: string; top: string; veil: string };
/** In the order they come. */
export const LOOKS: Look[] = [
  { skin: "#a5643c", a: RED, b: LAMP, edge: SEA, top: GREEN, veil: LAMP, size: 1.02 },
  { skin: "#c58a5a", a: BLUE, b: SEA, edge: LAMP, top: ROSE, veil: ROSE, size: 1 },
  { skin: "#8a4f30", a: GREEN, b: LAMP, edge: RED, top: RED, veil: RED, size: 0.99 },
  { skin: "#b97a4c", a: ROSE, b: ORANGE, edge: SALT, top: BLUE, veil: SEA, size: 1.03 },
  { skin: "#d09a6c", a: PLUM, b: ROSE, edge: LAMP, top: LAMP, veil: ORANGE, size: 1 },
  { skin: "#7d4a31", a: ORANGE, b: SALT, edge: WINE, top: WINE, veil: LAMP, size: 1.02 },
  { skin: "#a5643c", a: SEA, b: SALT, edge: ROSE, top: PLUM, veil: ROSE, size: 0.98 },
  { skin: "#9b5b38", a: WINE, b: ROSE, edge: LAMP, top: GREEN, veil: LEAF, size: 1.01 },
  { skin: "#c58a5a", a: LAMP, b: LEAF, edge: RED, top: RED, veil: RED, size: 1 },
  { skin: "#8a4f30", a: BLUE, b: ROSE, edge: LAMP, top: ORANGE, veil: LAMP, size: 1.03 },
  { skin: "#b97a4c", a: RED, b: SALT, edge: GREEN, top: BLUE, veil: ORANGE, size: 0.99 },
  { skin: "#a5643c", a: LEAF, b: SEA, edge: ROSE, top: ROSE, veil: PLUM, size: 1.01 },
];

const Arm = ({ p, l }: { p: string; l: Look }) => <><Limb p={p} colour={l.skin} wide={4} /><path data-p={`${p}c`} fill="none" stroke={INK} strokeWidth="6.6" /><path data-p={`${p}c`} fill="none" stroke={SALT} strokeWidth="5" strokeDasharray="1.5 .9" /><Limb p={`${p}s`} colour={l.top} wide={5.6} /><path data-p={`${p}f`} fill="none" stroke={INK} strokeWidth="4.6" strokeLinecap="round" /><circle data-p={`${p}h`} r="3.2" fill={l.skin} stroke={INK} strokeWidth="1.7" /><path data-p={`${p}f`} fill="none" stroke={l.skin} strokeWidth="2" strokeLinecap="round" /></>;
export const Dancer = memo(function Dancer({ look: l }: { look: Look }) {
  const veil = (at: string) => <><path data-p={`veil${at}`} fill={l.veil} {...line} strokeWidth="2" /><path data-p={`veilEdge${at}`} fill="none" stroke={l.edge === l.veil ? SALT : l.edge} strokeWidth="2.6" strokeLinecap="round" /></>;
  return (
    <>
      <ellipse data-p="shadow" rx="20" ry="5" fill={INK} opacity=".4" />
      <Limb p="legs" colour={l.skin} wide={4} /><path data-p="anklets" fill="none" stroke={LAMP} strokeWidth="2.2" />
      <g data-p="all">
        {/* the far half of the skirt, which shows when it is wide */}
        <path data-p="round" fill={INK} stroke={INK} strokeWidth="4.4" strokeLinejoin="round" />
        <path data-p="farA" fill={l.a} stroke={INK} strokeWidth="1" /><path data-p="farB" fill={l.b} stroke={INK} strokeWidth="1" /><path data-p="farEdge" fill="none" stroke={l.edge} strokeWidth="3.6" strokeLinejoin="round" />
        {veil("Behind")}
        <Arm p="armAx" l={l} /><Arm p="armBx" l={l} />
        <path data-p="nearA" fill={l.a} stroke={INK} strokeWidth="1.1" strokeLinejoin="round" /><path data-p="nearB" fill={l.b} stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
        <path data-p="nearEdge" fill="none" stroke={INK} strokeWidth="6.4" strokeLinejoin="round" /><path data-p="nearEdge" fill="none" stroke={l.edge} strokeWidth="4.2" strokeLinejoin="round" /><path data-p="nearEdge" fill="none" stroke={INK} strokeWidth="1.5" strokeDasharray=".1 3.6" strokeLinecap="round" />
        <path data-p="mirrors" fill="none" stroke={INK} strokeWidth="4.8" strokeLinecap="round" /><path data-p="mirrors" fill="none" stroke={SALT} strokeWidth="2.8" strokeLinecap="round" />
        <path data-p="body" fill={l.top} {...line} /><path data-p="trim" fill="none" stroke={LAMP} strokeWidth="2.2" strokeLinecap="round" /><path data-p="beads" fill="none" stroke={LAMP} strokeWidth="2.4" strokeLinecap="round" strokeDasharray=".1 3" />
        <path data-p="sash" fill={l.veil} {...line} strokeWidth="1.9" />
        <g data-p="head">
          <path d="M0-68V-76" stroke={INK} strokeWidth="9" /><path d="M0-66V-76" stroke={l.skin} strokeWidth="4.8" />
          {veil("Over")}
          <path d="M-12.5-79Q-15.5-98.5 0-98.5T12.5-79Q8-71.5 0-71.5T-12.5-79Z" fill={l.veil} {...line} />
          <g data-p="face">
            <path d="M-10.8-79Q-12.8-95 0-95.5T10.8-79Q6-72 0-72T-10.8-79Z" fill={l.edge === l.veil ? SALT : l.edge} /><path d="M-9.7-82Q-10.5-93.5 0-93.5T9.7-82Z" fill={HAIR} />
            <path d="M-9.3-82Q-9.3-88 0-91.5 9.3-88 9.3-82 8.5-73.2 0-73T-9.3-82Z" fill={l.skin} />
            <path d="M0-94V-90" stroke={LAMP} strokeWidth="1.6" /><circle cy="-89" r="2.1" fill={LAMP} stroke={INK} strokeWidth=".9" />
            <circle cx="-3.8" cy="-83.5" r="1.6" fill={INK} /><circle cx="3.8" cy="-83.5" r="1.6" fill={INK} /><path d="M-5.7-86.6q2-1.3 3.7-.2M2-86.8q1.7-1.1 3.7.2" fill="none" stroke={INK} strokeWidth="1.2" strokeLinecap="round" />
            <path d="M-3.4-78q3.4 3.9 6.8 0z" fill={SALT} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" /><path d="M-9.2-78v2.5M9.2-78v2.5" stroke={INK} strokeWidth="4.2" strokeLinecap="round" /><path d="M-9.2-78v2.5M9.2-78v2.5" stroke={LAMP} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        </g>
        <Arm p="armA" l={l} /><Arm p="armB" l={l} />
        <path data-p="glint" fill={SALT} stroke={INK} strokeWidth=".9" strokeLinejoin="round" />
      </g>
    </>
  );
});

/** Where a hand is: to her side, in front of her, and how high. */
export type Hand = { u: number; v: number; up: number };
export type Pose = { phi: number; cloth: number; open: number; /** How far from above we look: 0.3 a little, 0.5 much. */ tilt: number; bob: number; sway: number; steps: [number, number]; hands: [Hand, Hand]; shine: number };
const PANELS = 12, TURN = (Math.PI * 2) / PANELS;

/** The skirt: every seam runs from the waist to the hem, and the hem comes later than the waist, so the seams curl while she turns. */
function skirt(p: Parts, q: Pose) {
  const { open, tilt } = q, wide = 21 + open * 31, low = -10.5 - open * 21, belly = 0.78 - open * 0.42, sink = 0.2 + open * 0.42, waist = -45;
  /** A point on the cloth. `t`: 0 at the waist, 1 at the hem. */
  const at = (t: number, seam: number, out = 1): Point => {
    const s = 1 - t, a = q.phi * s + q.cloth * t + seam * TURN, rad = (7.4 * s * s + 2 * s * t * (7.4 + (wide - 7.4) * belly) + t * t * wide) * out;
    const wave = Math.sin(a * 3 + q.cloth * 1.5) * open * 2.2 * t * t, y = waist * s * s + 2 * s * t * (waist + (low - waist) * sink) + t * t * low + wave;
    return [Math.cos(a) * rad + q.sway * t * t, y + Math.sin(a) * rad * tilt];
  };
  const to = (c: Point, e: Point) => `Q${r(c[0])} ${r(c[1])} ${r(e[0])} ${r(e[1])}`, d = { farA: "", farB: "", farEdge: "", nearA: "", nearB: "", nearEdge: "", mirrors: "", round: "", glint: "" };
  /** The control point that takes a curve through the middle of the cloth. */
  const through = (a: Point, m: Point, b: Point): Point => [2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2];
  for (const i of range(PANELS)) {
    const w0 = at(0, i), w1 = at(0, i + 1), h0 = at(1, i), h1 = at(1, i + 1), mid = at(1, i + 0.5, 1.11), c0 = through(w0, at(0.5, i), h0), c1 = through(w1, at(0.5, i + 1), h1), a = q.cloth + (i + 0.5) * TURN;
    const panel = `M${r(w0[0])} ${r(w0[1])}${to(c0, h0)}${to(mid, h1)}${to(c1, w1)}Z`, near = Math.sin(a) > -0.05, e0 = at(0.94, i), e1 = at(0.94, i + 1);
    d[`${near ? "near" : "far"}${i % 2 ? "B" : "A"}` as "farA"] += panel; d.round += panel;
    d[near ? "nearEdge" : "farEdge"] += `M${r(e0[0])} ${r(e0[1])}${to(at(0.94, i + 0.5, 1.09), e1)}`;
    if (!near) continue;
    const [x, y] = at(0.7, i + 0.5); d.mirrors += `M${r(x)} ${r(y)}h.1`;
    // A mirror flashes when it passes the light.
    const flash = Math.cos(a - 0.9) > 0 ? clamp(1 - Math.abs(Math.sin(a - 0.9)) * 3) * q.shine * 6.5 : 0;
    if (flash > 2.6) { const s = flash, b = flash * 0.22; d.glint += "M" + [[0, -s], [b, -b], [s, 0], [b, b], [0, s], [-b, b], [-s, 0], [-b, -b]].map(([u, v]) => `${r(x + u)} ${r(y + v)}`).join("L") + "Z"; }
  }
  for (const k in d) set(p, k, "d", d[k as "farA"]);
}

export function pose(p: Parts, q: Pose) {
  const cos = Math.cos(q.phi), sin = Math.sin(q.phi), [fa, fb] = q.steps, top = -66, girth = Math.sqrt(cos * cos + 0.4 * sin * sin), w = 9.3 * girth, away = cos < 0, toe = away ? 1 : -3.5;
  set(p, "shadow", "transform", `scale(${r((1 + q.open * 1.3) * 10) / 10} ${r((1 + q.open * 0.9) * 10) / 10})`); set(p, "all", "transform", `translate(0 ${r(-q.bob)})`);
  set(p, "legs", "d", `M-5-16L-5.5 ${r(-2.5 - fa)}h${toe}M5-16L5.5 ${r(-2.5 - fb)}h${-toe}`); set(p, "anklets", "d", `M-7.7 ${r(-7 - fa)}h4.6M3.1 ${r(-7 - fb)}h4.6`);
  skirt(p, q);
  // The kurti ends in a short flare over the skirt.
  const hem = 10.5 * girth + q.open * 2;
  set(p, "body", "d", `M${r(-w)} ${top}Q0-70 ${r(w)} ${top}L${r(w * 0.8)}-50 ${r(hem)}-40Q0-35 ${r(-hem)}-40L${r(-w * 0.8)}-50Z`); set(p, "trim", "d", `M${r(-hem + 1.5)}-41.5Q0-37 ${r(hem - 1.5)}-41.5`);
  set(p, "beads", "d", away ? "" : `M${r(sin * 6 - 6 * girth)}-65Q${r(sin * 8)}-54 ${r(sin * 6 + 6 * girth)}-65`);
  // The veil goes from the hair down her back. When we see her back, it is in front of everything.
  const flare = q.open * 9, lag = Math.max(-9, Math.min(9, (q.phi - q.cloth) * 14)), back = -sin * 7, low = -40 - q.open * 9, half = 14 + flare;
  const cloth = `M-11-88Q${r(back - half - 1)}-66 ${r(back - half - lag)} ${r(low)}Q${r(back - lag)} ${r(low + 6)} ${r(back + half - lag)} ${r(low)}Q${r(back + half + 1)}-66 11-88Z`, edge = `M${r(back - half - lag + 1.8)} ${r(low - 2)}Q${r(back - lag)} ${r(low + 3.5)} ${r(back + half - lag - 1.8)} ${r(low - 2)}`;
  set(p, "veilBehind", "d", away ? "" : cloth); set(p, "veilEdgeBehind", "d", away ? "" : edge); set(p, "veilOver", "d", away ? cloth : ""); set(p, "veilEdgeOver", "d", away ? edge : "");
  // One end is tucked in at the waist.
  set(p, "sash", "d", away ? "" : `M${r(-w - 0.5)} ${top}L${r(-w + 5.5 * girth)} ${top - 2} ${r(w * 0.8 + 1)}-50 ${r(w * 0.8 + 1)}-43Z`);
  set(p, "face", "transform", `translate(${r(sin * 7)} 0) scale(${Math.round(Math.max(0.2, cos) * 100) / 100} 1)`); set(p, "face", "visibility", cos > 0.12 ? "inherit" : "hidden");
  (["armA", "armB"] as const).forEach((name, i) => {
    const side = i ? 1 : -1, { u, v, up } = q.hands[i], s: Point = [side * 9 * cos, top + 1], deep = v * cos - u * sin, h: Point = [u * cos + v * sin, -up + deep * 0.12];
    const [a, e, b] = bend(s, h, 17.5, [side * cos * 1.2, up > 74 ? -0.1 : 0.7]), d = Math.hypot(b[0] - e[0], b[1] - e[1]) || 1, fx = (b[0] - e[0]) / d, fy = (b[1] - e[1]) / d;
    for (const [n, on] of [[name, deep > -6], [`${name}x`, deep <= -6]] as const) {
      set(p, n, "d", on ? run([a[0] + (e[0] - a[0]) * 0.7, a[1] + (e[1] - a[1]) * 0.7], e, b) : ""); set(p, `${n}s`, "d", on ? run(a, [a[0] + (e[0] - a[0]) * 0.85, a[1] + (e[1] - a[1]) * 0.85]) : "");
      set(p, `${n}c`, "d", on ? run([e[0] + fx * 8, e[1] + fy * 8], [e[0] + fx * 14, e[1] + fy * 14]) : ""); set(p, `${n}h`, "visibility", on ? "inherit" : "hidden"); set(p, `${n}h`, "transform", `translate(${r(b[0])} ${r(b[1])})`);
      // The fingers bend away a little at the wrist.
      set(p, `${n}f`, "d", on ? run([b[0] + fx * 1.5, b[1] + fy * 1.5], [b[0] + fx * 4.5 + side * cos * 3, b[1] + fy * 4.5 - 1]) : "");
    }
  });
}
