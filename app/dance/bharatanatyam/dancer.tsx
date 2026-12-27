// The dancer: drawn once, then moved like a puppet, many times a second, without React.
// Between her feet is 0 0. She is about 195 tall with bent knees, and her open hand is a little shorter than her face, as in life.
import { memo, type ReactNode } from "react";

const INK = "#34102f", SALT = "#fff3dc", RED = "#e5432d", LAMP = "#ffc83d", GOLD = "#f0b03f", GREEN = "#1f8a7a", SILK = "#d63a5e", SILK_DARK = "#a3264d", HAIR = "#2a0d27", SKIN = "#a5643c", HENNA = "#c22a2a";
export const SIGNS = ["flower", "deer", "peacock"] as const;
const SIDES = [-1, 1] as const, KEY = { [-1]: "L", 1: "R" } as const;
const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const r = (n: number) => Math.round(n * 10) / 10;

/** The hands are drawn big and then made life size. */
const HAND = 0.72;

/** A finger is one line: ink, skin, and a tip dyed red. */
function Finger({ d, tip, wide = 5.6 }: { d: string; tip: string; wide?: number }) {
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={INK} strokeWidth={wide + 4} /><path d={d} stroke={SKIN} strokeWidth={wide} /><path d={tip} stroke={HENNA} strokeWidth={wide} /></g>;
}
const Palm = ({ d, dot }: { d: string; dot?: [number, number] }) => <><path d={d} fill={SKIN} {...line} strokeWidth="2.4" />{dot && <circle cx={dot[0]} cy={dot[1]} r="3.6" fill={HENNA} />}</>;
/** Each sign for the hand on the right of the picture. The wrist is at 0 0 and the fingers go up. */
const HANDS: Record<(typeof SIGNS)[number], ReactNode> = {
  // Alapadma: every finger apart and bent back, like the petals of an open lotus. The little finger leads, and is bent the most.
  flower: <>
    <Finger d="M2-18Q3-32 7-41" tip="M5.800-38L7-41" /><Finger d="M-4-18Q-7-30-13-37" tip="M-11-34.600L-13-37" /><Finger d="M8-17Q12-27 20-33" tip="M17.500-31L20-33" />
    <Finger d="M-9-14Q-14-23-23-25" tip="M-20-24.300L-23-25" wide={5} /><Finger d="M8-6Q17-6 24-14" tip="M22-11.700L24-14" wide={6} />
    <Palm d="M-6 2Q-12-8-11-18Q0-25 11-18Q12-8 6 2Z" dot={[0, -10]} />
  </>,
  // Mrigashirsha: thumb and little finger up, three fingers bent forward. It looks like a deer's head.
  deer: <>
    <Finger d="M-7-16Q-10-26-13-36" tip="M-12-32.800L-13-36" wide={5} />
    <Palm d="M-6 2Q-13-9-11-19Q-2-25 9-20Q13-10 6 2Z" />
    <Finger d="M5-7L18-3" tip="M15-4L18-3" /><Finger d="M5-12.500L21-8.500" tip="M18-9.200L21-8.500" /><Finger d="M4-18L20-15" tip="M17-15.600L20-15" />
    <Finger d="M1-18Q5-26 6-35" tip="M5.700-31.800L6-35" wide={6} />
  </>,
  // Mayura: the tips of the ring finger and the thumb touch. The other fingers stand straight and close together, like a crest.
  peacock: <>
    <Finger d="M-8-15L-10-33" tip="M-9.700-30L-10-33" wide={5} /><Finger d="M-1.500-18L-2-41" tip="M-1.900-37.800L-2-41" /><Finger d="M5.500-18L6-38" tip="M5.900-34.800L6-38" />
    <Palm d="M-6 2Q-12-8-11-18Q0-24 10-18Q12-8 6 2Z" />
    <Finger d="M8-5Q17-4 21-13" tip="M19.700-10.300L21-13" wide={6} /><Finger d="M-3-15Q5-28 14-25Q19-22 21-15" tip="M19.900-18.600L21-15" />
  </>,
};

const Limb = ({ p, colour, wide }: { p: string; colour: string; wide: number }) => <><path data-p={p} fill="none" stroke={INK} strokeWidth={wide + 5.6} strokeLinejoin="round" strokeLinecap="round" /><path data-p={p} fill="none" stroke={colour} strokeWidth={wide} strokeLinejoin="round" strokeLinecap="round" /></>;
const dots = (n: number, at: (i: number) => [number, number], size: number, fill: string, wide = 1.4) => Array.from({ length: n }, (_, i) => { const [x, y] = at(i); return <circle key={i} cx={r(x)} cy={r(y)} r={size} fill={fill} stroke={INK} strokeWidth={wide} />; });

export const Dancer = memo(function Dancer() {
  return (
    <>
      <ellipse data-p="shadow" cy="4" rx="48" ry="8" fill={INK} opacity=".5" />
      {/* the long plait, with white flowers */}
      <path data-p="plait" fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" /><path data-p="plait" fill="none" stroke={HAIR} strokeWidth="8" strokeLinecap="round" />
      <path data-p="plait" fill="none" stroke={SALT} strokeWidth="5.4" strokeLinecap="round" strokeDasharray=".1 9.500" /><g data-p="tassel"><path d="M-4-2L-6 12H6L4-2Z" fill={RED} {...line} strokeWidth="2" /><path d="M-4-1H4" stroke={LAMP} strokeWidth="4" strokeLinecap="round" /></g>
      {SIDES.map((s) => <g key={s}>
        <Limb p={`leg${KEY[s]}`} colour={SILK} wide={18} />
        <path data-p={`cuff${KEY[s]}`} fill="none" stroke={LAMP} strokeWidth="18" /><path data-p={`cuffIn${KEY[s]}`} fill="none" stroke={GREEN} strokeWidth="18" />
        <g data-p={`foot${KEY[s]}`}><g transform={`scale(${s} 1)`}>
          <path d="M-6-9V4Q-6 9 1 9H25Q31 8 28 4Q18 2 8-9Z" fill={SKIN} {...line} /><path d="M19 7.600H25.500Q29 6.800 27 5Q23 3.800 20 2.800Z" fill={HENNA} />
          {/* rows of small brass bells */}
          <path d="M-9-19H9V-5H-9Z" fill={RED} {...line} strokeWidth="2.4" />
          {dots(5, (i) => [-9 + i * 4.5, -15.5], 2.7, GOLD)}{dots(5, (i) => [-9 + i * 4.5, -9], 2.7, GOLD)}{dots(4, (i) => [-6.8 + i * 4.5, -3.5], 2.7, GOLD)}
          <g data-p={`flash${KEY[s]}`} opacity="0"><path d="M14-20L26-29M16-12L31-14M-14-20L-26-29M-16-12L-31-14M0-24V-38" stroke={LAMP} strokeWidth="3.600" strokeLinecap="round" />{dots(5, (i) => [-9 + i * 4.5, -15.5], 2.9, SALT)}{dots(5, (i) => [-9 + i * 4.5, -9], 2.9, SALT)}{dots(4, (i) => [-6.8 + i * 4.5, -3.5], 2.9, SALT)}</g>
        </g></g>
      </g>)}
      {/* the pleated fan opens when the knees bend */}
      <path data-p="fan" fill={SILK} {...line} /><path data-p="pleats" fill={SILK_DARK} /><path data-p="hem" fill="none" stroke={LAMP} strokeWidth="6" /><path data-p="hemIn" fill="none" stroke={GREEN} strokeWidth="3" /><path data-p="fan" fill="none" {...line} />
      <g data-p="body">
        <path d="M-15-93Q0-97 15-93Q22-84 27-68Q14-55 0-54Q-14-55-27-68Q-22-84-15-93Z" fill={SILK} {...line} /><path d="M-24.500-69Q-13-58.500 0-57.500Q13-58.500 24.500-69" fill="none" stroke={LAMP} strokeWidth="5" /><path d="M-9-91L-14-65M0-92V-61M9-91L14-65" stroke={SILK_DARK} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M-5-150V-134H5V-150Z" fill={SKIN} {...line} strokeWidth="2.6" />
        <path d="M-9-139Q-21-137-20-127L-14-108L-15-92Q0-88 15-92L14-108L20-127Q21-137 9-139Q0-129-9-139Z" fill={GREEN} {...line} />
        {/* the cloth over the chest, pleated from the shoulder to the waist */}
        <path d="M-17.500-137L-7-139L15-104L14-92Q4-89-5-90Z" fill={SILK} {...line} strokeWidth="2.4" /><path d="M-13-137.500L4-92M-9.500-138L11-95" stroke={LAMP} strokeWidth="2" />
        <path d="M-15.500-96Q0-91 15.500-96L16-89Q0-84-16-89Z" fill={GOLD} {...line} strokeWidth="2.4" />{dots(5, (i) => [-11 + i * 5.5, -90.5 + (i % 4 ? 1.2 : 0)], 1.5, RED, 0.8)}
        {/* temple jewellery: a choker and a long chain */}
        <path d="M-6.500-141Q0-137 6.500-141" fill="none" stroke={INK} strokeWidth="6.500" /><path d="M-6-141Q0-137 6-141" fill="none" stroke={GOLD} strokeWidth="3.600" />
        <path d="M-10-137Q-7-112 0-111T10-137" fill="none" stroke={INK} strokeWidth="5" /><path d="M-10-137Q-7-112 0-111T10-137" fill="none" stroke={GOLD} strokeWidth="2.600" /><circle cy="-109" r="4.600" fill={GOLD} stroke={INK} strokeWidth="2" /><circle cy="-109" r="1.800" fill={RED} />
        <g data-p="head">
          {/* flowers around the back of the head */}
          {dots(11, (i) => { const a = Math.PI * (1.04 + (i / 10) * 0.92); return [Math.cos(a) * 21.5, -166 + Math.sin(a) * 22]; }, 4.2, SALT, 1.8)}
          <ellipse cy="-164" rx="20.500" ry="20" fill={HAIR} {...line} />
          <path d="M-16-167Q-15-181 0-183Q15-181 16-167Q17-151 0-145Q-17-151-16-167Z" fill={SKIN} />
          <path d="M-17-163Q-17-180 0-183Q17-180 17-163Q13-174 0-179Q-13-174-17-163Z" fill={HAIR} />
          <path d="M0-184V-176" stroke={GOLD} strokeWidth="3" /><path d="M-16.500-168Q-12-176 0-179Q12-176 16.500-168" fill="none" stroke={GOLD} strokeWidth="2.600" /><path d="M0-179L3.200-174.500L0-170.500L-3.200-174.500Z" fill={RED} stroke={GOLD} strokeWidth="1.600" />
          <circle cy="-167.500" r="1.700" fill={RED} />
          <path d="M-12.500-167.500Q-8-171-3.500-168M12.500-167.500Q8-171 3.500-168" fill="none" stroke={INK} strokeWidth="1.900" strokeLinecap="round" />
          <path d="M-13.500-163Q-8-168-3.500-162.500Q-8-159.500-13.500-163ZM13.500-163Q8-168 3.500-162.500Q8-159.500 13.500-163Z" fill={SALT} stroke={INK} strokeWidth="1.900" strokeLinejoin="round" />
          <g data-p="eyes" fill={INK}><circle cx="-8" cy="-163.200" r="2.300" /><circle cx="8" cy="-163.200" r="2.300" /></g>
          <path d="M0-161Q-2-157 .8-156.500" fill="none" stroke={INK} strokeWidth="1.400" strokeLinecap="round" /><circle cx="3" cy="-157.300" r="1.300" fill={LAMP} />
          <path d="M-5.500-152.800Q0-151.500 5.500-152.800Q3-147.800 0-147.800T-5.500-152.800Z" fill={SALT} stroke={HENNA} strokeWidth="1.900" strokeLinejoin="round" />
          {SIDES.map((s) => <g key={s} transform={`translate(${s * 18.5} -157)`}><circle r="3.200" fill={GOLD} stroke={INK} strokeWidth="1.600" /><path d="M-4.500 8Q0-1 4.500 8Z" fill={GOLD} stroke={INK} strokeWidth="1.600" strokeLinejoin="round" /></g>)}
        </g>
        {SIDES.map((s) => { const k = KEY[s]; return <g key={s}>
          <Limb p={`arm${k}`} colour={SKIN} wide={8.4} /><Limb p={`sleeve${k}`} colour={GREEN} wide={10.5} /><path data-p={`trim${k}`} fill="none" stroke={LAMP} strokeWidth="10.500" />
          <g data-p={`hand${k}`}><g transform={`scale(${s} 1)`}>
            <g transform={`scale(${HAND})`}>{SIGNS.map((name) => <g key={name} data-p={`${name}${k}`}>{HANDS[name]}</g>)}</g>
            <path d="M-6.500 1H6.500M-6 5.500H6" stroke={INK} strokeWidth="6.600" strokeLinecap="round" /><path d="M-6.500 1H6.500" stroke={GOLD} strokeWidth="3.400" strokeLinecap="round" /><path d="M-6 5.500H6" stroke={RED} strokeWidth="3" strokeLinecap="round" />
          </g></g>
        </g>; })}
      </g>
    </>
  );
});

/** How she stands. All of it are numbers, so one pose can go over into the next.
 *  Hands: where the wrist is, and how far the hand leans outwards. Feet: where the ankle is, and how far the toes are up. */
export type Stance = { lx: number; ly: number; lr: number; rx: number; ry: number; rr: number; fl: number; fr: number; tl: number; tr: number; body: number; low: number; lean: number; tilt: number; look: number };
type Hand = [out: number, up: number, turn: number];
/** Two poses for each sign. `lead` is the hand her eyes follow. `leg`: 1 stretches the leg on that side, -1 the other one, 0 is the basic pose with both knees bent. */
const KEYS: { lead: Hand; other: Hand; leg: 0 | 1 | -1 }[][] = [
  [{ lead: [60, 176, 14], other: [85, 128, 52], leg: 0 }, { lead: [85, 134, 38], other: [85, 134, 38], leg: 1 }],
  [{ lead: [72, 164, 8], other: [47, 148, 0], leg: 1 }, { lead: [50, 164, 4], other: [50, 164, 4], leg: 0 }],
  [{ lead: [58, 176, 8], other: [85, 122, 60], leg: -1 }, { lead: [84, 142, 32], other: [36, 116, -14], leg: 0 }],
];
export function stance(sign: number, side: 1 | -1, second: boolean): Stance {
  const { lead, other, leg } = KEYS[sign][second ? 1 : 0], [l, h] = side < 0 ? [lead, other] : [other, lead], out = leg * side;
  return { lx: -l[0], ly: -l[1], lr: -l[2], rx: h[0], ry: -h[1], rr: h[2], fl: out < 0 ? -56 : -9, fr: out > 0 ? 56 : 9, tl: out < 0 ? 1 : 0, tr: out > 0 ? 1 : 0, body: -out * 7, low: leg ? 3 : 0, lean: -out * 3, tilt: side * (second ? 3 : 7), look: side * (second && !leg ? 0.3 : 1) };
}
/** The last pose of all, held: one flower high and one far out, one leg stretched. */
export const LAST: Stance = { ...stance(0, 1, false), fl: -56, tl: 1, body: 7, low: 3, lean: 3 };
export const mix = (a: Stance, b: Stance, t: number) => Object.fromEntries((Object.keys(a) as (keyof Stance)[]).map((k) => [k, a[k] + (b[k] - a[k]) * t])) as Stance;

type Parts = Record<string, SVGElement[]>;
export function partsOf(el: SVGElement): Parts {
  const parts: Parts = {};
  el.querySelectorAll<SVGElement>("[data-p]").forEach((p) => (parts[p.dataset.p!] ??= []).push(p));
  return parts;
}
/** The joint between two bones of the same length. Of the two ways to bend it takes the one that `wants` more. */
function joint(ax: number, ay: number, bx: number, by: number, bone: number, wants: (x: number, y: number) => number) {
  let dx = bx - ax, dy = by - ay; const far = Math.hypot(dx, dy) || 1, d = Math.min(far, bone * 1.98); dx *= d / far; dy *= d / far;
  const bend = Math.sqrt(bone * bone - (d * d) / 4); let nx = -dy / d, ny = dx / d; if (wants(nx, ny) < 0) { nx = -nx; ny = -ny; }
  return { jx: ax + dx / 2 + nx * bend, jy: ay + dy / 2 + ny * bend, ex: ax + dx, ey: ay + dy };
}
export type Now = { /** Lifted feet, 0 to 1. */ liftL: number; liftR: number; /** Knees give way after a stamp. */ dip: number; flash: number; sway: number; sign: number };

export function pose(p: Parts, s: Stance, n: Now) {
  const set = (name: string, key: string, value: string) => p[name]?.forEach((e) => { if (e.getAttribute(key) !== value) e.setAttribute(key, value); });
  const low = s.low + n.dip, hipY = -78 + low, knees: Record<string, [number, number]> = {};
  SIDES.forEach((side) => {
    const k = KEY[side], up = side < 0 ? n.liftL : n.liftR, toe = side < 0 ? s.tl : s.tr, ax = (side < 0 ? s.fl : s.fr) + side * up * 2, ay = -9 - up * 17, hx = s.body + side * 9;
    const { jx, jy, ex, ey } = joint(hx, hipY, ax, ay - 6, 48, (x) => x * side), len = Math.hypot(ex - jx, ey - jy) || 1, cx = (jx - ex) / len, cy = (jy - ey) / len;
    const on = (a: number) => `${r(ex + cx * a)} ${r(ey + cy * a)}`;
    set(`leg${k}`, "d", `M${r(hx)} ${r(hipY)}L${r(jx)} ${r(jy)} ${on(10)}`); set(`cuff${k}`, "d", `M${on(9)}L${on(17)}`); set(`cuffIn${k}`, "d", `M${on(11.5)}L${on(14.5)}`);
    set(`foot${k}`, "transform", `translate(${r(ax)} ${r(ay)}) rotate(${r(-side * (toe * 24 + up * 10))})`);
    set(`flash${k}`, "opacity", String(Math.round(n.flash * 100) / 100));
    knees[k] = [jx + (ex - jx) * 0.34 - side * 5, jy + (ey - jy) * 0.34];
  });
  // The fan hangs between the shins. Every other pleat is dark.
  const [[ax, ay], [bx, by]] = [knees.L, knees.R], cx = (ax + bx) / 2, cy = (ay + by) / 2 + 24, top = hipY - 6;
  const hem = (t: number, up = 0): [number, number] => { const u = 1 - t, x = u * u * ax + 2 * u * t * cx + t * t * bx, y = u * u * ay + 2 * u * t * cy + t * t * by; return [x + (s.body - x) * up, y + (top - y) * up]; }, at = (q: [number, number]) => `${r(q[0])} ${r(q[1])}`;
  set("fan", "d", `M${r(s.body - 8)} ${r(top)}L${at([ax, ay])}Q${r(cx)} ${r(cy)} ${at([bx, by])}L${r(s.body + 8)} ${r(top)}Z`);
  let pleats = ""; for (let i = 0; i < 6; i++) pleats += `M${r(s.body - 6 + i * 2.2)} ${r(top)}L${at(hem((i * 2 + 1) / 12.5))} ${at(hem((i * 2 + 2) / 12.5))}Z`;
  set("pleats", "d", pleats);
  const band = (up: number) => `M${at(hem(0.03, up))}Q${r(cx + (s.body - cx) * up)} ${r(cy + (top - cy) * up)} ${at(hem(0.97, up))}`; set("hem", "d", band(0.09)); set("hemIn", "d", band(0.2));

  set("body", "transform", `translate(${r(s.body)} ${r(low)}) rotate(${r(s.lean)} 0 -84)`); set("shadow", "transform", `translate(${r((s.fl + s.fr) / 2)} 0) scale(${r((1 + Math.abs(s.fl + s.fr) / 110) * 100) / 100} 1)`);
  set("head", "transform", `rotate(${r(s.tilt - s.lean)} 0 -145)`); set("eyes", "transform", `translate(${r(s.look * 2.4)} ${r(-Math.abs(s.look) * 0.6)})`);
  const px = s.body - s.lean * 0.6 - Math.sign(s.look || 1) * 19 + n.sway * 9, py = -74 + low;
  set("plait", "d", `M${r(s.body - Math.sign(s.look || 1) * 8)} ${r(-152 + low)}Q${r(px - Math.sign(s.look || 1) * 16)} ${r(-118 + low)} ${r(px)} ${r(py)}`); set("tassel", "transform", `translate(${r(px)} ${r(py + 4)}) rotate(${r(-n.sway * 14)})`);
  SIDES.forEach((side) => {
    const k = KEY[side], x = side < 0 ? s.lx : s.rx, y = side < 0 ? s.ly : s.ry, turn = side < 0 ? s.lr : s.rr, sx = side * 17, sy = -131;
    // Her elbows never hang: they point outwards, or a little up.
    const { jx, jy, ex, ey } = joint(sx, sy, x, y, 36, (nx, ny) => nx * side - ny * 0.3);
    set(`arm${k}`, "d", `M${sx} ${sy}L${r(jx)} ${r(jy)} ${r(ex)} ${r(ey)}`);
    const on = (a: number) => `${r(sx + (jx - sx) * a)} ${r(sy + (jy - sy) * a)}`; set(`sleeve${k}`, "d", `M${sx} ${sy}L${on(0.5)}`); set(`trim${k}`, "d", `M${on(0.48)}L${on(0.62)}`);
    set(`hand${k}`, "transform", `translate(${r(ex)} ${r(ey)}) rotate(${r(turn)})`);
    SIGNS.forEach((name, i) => set(`${name}${k}`, "visibility", i === n.sign ? "inherit" : "hidden"));
  });
}
