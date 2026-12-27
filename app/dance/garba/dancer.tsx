// One garba dancer: drawn once, then moved like a puppet, many times a second, without React.
// Feet at 0 0, about 100 tall. The body has a front, so it can really turn: `yaw` 0 looks at us, a quarter turn looks right.
import { memo } from "react";

const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", LAMP = "#ffc83d", ROSE = "#d9487a", GREEN = "#2f9484", ORANGE = "#f28a2e", SKY = "#8dbdf0", WINE = "#9c2438", LEAF = "#8fae3f";
const HAIR = "#2a0d27", GREY = "#cdbfd2";

export type Look = {
  skin: string; hair: string; top: string;
  /** A wide skirt, or a short flared top over white trousers. */
  skirt?: string; band: string; scarf?: string;
  /** Hair at the back of the head. `over`: the scarf lies over the hair. */
  back?: "bun" | "braid"; over?: boolean; turban?: string; beard?: string;
  /** 1 is a grown-up. */
  size: number;
};
/** In the order they come. Young and old, women and men, and every one a little different. */
export const LOOKS: Look[] = [
  { skin: "#a5643c", hair: HAIR, top: LAMP, skirt: RED, band: LAMP, scarf: SEA, back: "braid", size: 1 },
  { skin: "#8a4f30", hair: HAIR, top: SALT, band: RED, turban: RED, size: 1.05 },
  { skin: "#b97a4c", hair: HAIR, top: ROSE, skirt: GREEN, band: SALT, scarf: LAMP, back: "bun", size: 0.98 },
  { skin: "#9b5b38", hair: GREY, top: WINE, skirt: SALT, band: WINE, scarf: ORANGE, back: "bun", over: true, size: 0.94 },
  { skin: "#c58a5a", hair: HAIR, top: SEA, skirt: ORANGE, band: WINE, scarf: ROSE, back: "braid", size: 0.76 },
  { skin: "#a5643c", hair: HAIR, top: LAMP, band: GREEN, beard: HAIR, size: 1.04 },
  { skin: "#7d4a31", hair: HAIR, top: SALT, skirt: ROSE, band: LAMP, scarf: SKY, back: "braid", size: 1.02 },
  { skin: "#b97a4c", hair: GREY, top: SALT, band: ORANGE, turban: LAMP, beard: GREY, size: 0.98 },
  { skin: "#a5643c", hair: HAIR, top: RED, skirt: SKY, band: SALT, scarf: LAMP, back: "bun", size: 1 },
  { skin: "#8a4f30", hair: HAIR, top: ORANGE, skirt: LEAF, band: LAMP, scarf: RED, back: "braid", size: 0.97 },
  { skin: "#c58a5a", hair: HAIR, top: SEA, band: RED, size: 0.78 },
  { skin: "#9b5b38", hair: HAIR, top: GREEN, skirt: LAMP, band: RED, scarf: ROSE, back: "bun", size: 1.03 },
  { skin: "#7d4a31", hair: HAIR, top: ROSE, band: LAMP, turban: SEA, size: 1.06 },
  { skin: "#b97a4c", hair: HAIR, top: SALT, skirt: WINE, band: SEA, scarf: ORANGE, back: "bun", over: true, size: 0.99 },
  { skin: "#8a4f30", hair: HAIR, top: LAMP, skirt: "#7a5fc0", band: SALT, scarf: SEA, back: "braid", size: 1 },
  { skin: "#a5643c", hair: HAIR, top: SALT, band: SKY, beard: HAIR, size: 1.03 },
];

const line = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
/** A limb is one path in ink and the same in colour, so the ink never crosses a joint. */
const Limb = ({ p, colour, wide }: { p: string; colour: string; wide: number }) => <><path data-p={p} fill="none" stroke={INK} strokeWidth={wide + 4.4} strokeLinejoin="round" strokeLinecap="round" /><path data-p={p} fill="none" stroke={colour} strokeWidth={wide} strokeLinejoin="round" strokeLinecap="round" /></>;

export const Dancer = memo(function Dancer({ look: l }: { look: Look }) {
  const back = (p: string) => l.back && <g data-p={p}>{l.back === "bun"
    ? <circle data-p="bun" r="5.6" fill={l.over ? l.scarf : l.hair} {...line} />
    : <><path data-p="braid" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" /><path data-p="braid" fill="none" stroke={l.hair} strokeWidth="4.6" strokeLinecap="round" /><circle data-p="braidEnd" r="2.6" fill={l.band} /></>}</g>;
  const arms = (p: string) => <g data-p={p}>{(["armA", "armB"] as const).map((a) => <g key={a}><Limb p={a} colour={l.skin} wide={4.4} /><Limb p={`${a}s`} colour={l.top} wide={5.6} /><circle data-p={`${a}h`} r="3.3" fill={l.skin} stroke={INK} strokeWidth="1.8" /></g>)}</g>;
  return (
    <>
      <ellipse data-p="shadow" rx="17" ry="4.6" fill={INK} opacity=".55" />
      <g data-p="all">
        {l.scarf && <path data-p="tail" fill={l.scarf} {...line} strokeWidth="2" />}
        {arms("armsBehind")}
        {back("backBehind")}
        <Limb p="legA" colour={l.skirt ? l.skin : SALT} wide={l.skirt ? 4.4 : 7} /><Limb p="legB" colour={l.skirt ? l.skin : SALT} wide={l.skirt ? 4.4 : 7} />
        <path data-p="feet" fill="none" stroke={INK} strokeWidth="5.4" strokeLinecap="round" />
        {l.skirt ? <><path data-p="skirt" fill={l.skirt} {...line} /><path data-p="folds" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" opacity=".7" /><path data-p="band" fill="none" stroke={l.band} strokeWidth="4" strokeLinecap="round" /><path data-p="dots" fill="none" stroke={l.band} strokeWidth="3" strokeLinecap="round" strokeDasharray=".1 7" /></> : null}
        <path data-p="torso" fill={l.top} {...line} />
        {!l.skirt && <><path data-p="skirt" fill={l.top} {...line} /><path data-p="folds" fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" opacity=".7" /><path data-p="band" fill="none" stroke={l.band} strokeWidth="3" strokeLinecap="round" /></>}
        <path data-p="sash" fill="none" stroke={l.scarf ?? l.band} strokeWidth={l.scarf ? 5 : 2.6} strokeLinecap="round" />
        {arms("armsOver")}
        <g data-p="head">
          <path d="M0-70V-76" stroke={INK} strokeWidth="9" /><path d="M0-68V-76" stroke={l.skin} strokeWidth="5" />
          <circle cy="-85" r="12.8" fill={l.over ? l.scarf : l.hair} {...line} />
          <g data-p="face">
            <ellipse cy="-82.600" rx="10" ry="9.800" fill={l.skin} />
            {l.beard && <path d="M-9.600-81Q-8-71 0-71T9.600-81Q5-77 0-77.500T-9.600-81z" fill={l.beard} />}
            <g data-p="glad"><circle cx="-4" cy="-83.500" r="1.700" fill={INK} /><circle cx="4" cy="-83.500" r="1.700" fill={INK} /><path d="M-4-78.800q4 4.400 8 0" fill={SALT} stroke={INK} strokeWidth="1.500" strokeLinejoin="round" /></g>
            <g data-p="oops"><circle cx="-4" cy="-84" r="2.500" fill={SALT} stroke={INK} strokeWidth="1.300" /><circle cx="4" cy="-84" r="2.500" fill={SALT} stroke={INK} strokeWidth="1.300" /><path d="M-4-84h.1M4-84h.1" stroke={INK} strokeWidth="2.200" strokeLinecap="round" /><ellipse cy="-77.600" rx="2" ry="2.500" fill={INK} /></g>
          </g>
          {l.turban && <><path d="M-13.500-88Q-15-100 0-100.500T13.500-88Q0-93-13.500-88z" fill={l.turban} {...line} /><path d="M-11-93Q0-99 12-91M-6-98Q3-99 9-96" fill="none" stroke={INK} strokeWidth="1.300" /></>}
        </g>
        {back("backOver")}
      </g>
    </>
  );
});

/** How the dancer stands now. Amounts are from 0 to 1 and can be mixed. */
export type Stance = {
  yaw: number;
  clap: number; open: number; up: number; oops: number;
  /** How far the skirt flies out, and which way it swings. */
  flare: number; swing: number;
  /** Lifted feet: which one is A, how high. */
  foot: 0 | 1; lift: number; hop: number; lean: number;
  /** Which hand is high, and to which side the clap goes. */
  side: 1 | -1;
  wobble: number;
};
export const STILL: Stance = { yaw: 0, clap: 0, open: 0, up: 0, oops: 0, flare: 0, swing: 0, foot: 0, lift: 0, hop: 0, lean: 0, side: 1, wobble: 0 };

type Parts = Record<string, SVGElement[]>;
export function partsOf(el: SVGGElement): Parts {
  const parts: Parts = {};
  el.querySelectorAll<SVGElement>("[data-p]").forEach((p) => (parts[p.dataset.p!] ??= []).push(p));
  return parts;
}
const r = (n: number) => Math.round(n * 10) / 10;

export function pose(p: Parts, l: Look, s: Stance) {
  const set = (name: string, key: string, value: string) => p[name]?.forEach((e) => e.setAttribute(key, value));
  const show = (name: string, on: boolean) => p[name]?.forEach((e) => e.setAttribute("visibility", on ? "inherit" : "hidden"));
  const sin = Math.sin(s.yaw), cos = Math.cos(s.yaw), away = cos < -0.12, slim = 0.8 + 0.2 * Math.abs(cos);
  /** From the body's own sides (left hand is minus) to the picture. */
  const at = (across: number, up: number, ahead: number): [number, number] => [across * cos + ahead * sin, -up];

  set("all", "transform", `translate(0 ${r(-s.hop)}) rotate(${r(s.lean)})`);
  set("shadow", "transform", `scale(${r((1 + s.flare * 0.5 - s.hop * 0.02) * 10) / 10} 1)`);

  // Legs and feet.
  const lifted = (f: 0 | 1) => (s.foot === f ? s.lift : 0);
  let feet = "";
  ([["legA", 0, -1], ["legB", 1, 1]] as const).forEach(([name, f, side]) => {
    const [hx, hy] = at(side * 4.5, 34, 0), [fx, fy] = at(side * (5.5 + s.open * 2.5), 2 + lifted(f) * 9, lifted(f) * 7), kx = (hx + fx) / 2 + sin * lifted(f) * 6;
    set(name, "d", `M${r(hx)} ${r(hy)}Q${r(kx)} ${r((hy + fy) / 2 - 2)} ${r(fx)} ${r(fy)}`);
    feet += `M${r(fx - 1.5 + sin)} ${r(fy)}h${r(3 + sin * 2)}`;
  });
  set("feet", "d", feet);

  // The skirt, or the short flared top. Folds go round with the body.
  const long = !!l.skirt, top = long ? -46 : -50, hem = long ? -9 - s.flare * 11 : -33 - s.flare * 4, wide = long ? 17 + s.flare * 21 : 14 + s.flare * 8, x = s.swing * (long ? 7 : 3), round = long ? 6 + s.flare * 3 : 3.5;
  const w0 = 7.5 * slim;
  set("skirt", "d", `M${r(-w0)} ${top}Q${r(-w0 - wide * 0.35 + x * 0.3)} ${r((top + hem) / 2 - s.flare * 8)} ${r(-wide + x)} ${r(hem)}Q${r(x)} ${r(hem + round * 2)} ${r(wide + x)} ${r(hem)}Q${r(w0 + wide * 0.35 + x * 0.3)} ${r((top + hem) / 2 - s.flare * 8)} ${r(w0)} ${top}z`);
  const lower = (f: number, up: number) => { const a = wide * f; return `M${r(-a + x)} ${r(hem - up)}Q${r(x)} ${r(hem + round * 2 - up)} ${r(a + x)} ${r(hem - up)}`; };
  set("band", "d", lower(0.86, long ? 1.2 : 0.8)); if (long) set("dots", "d", lower(0.74, 9));
  let folds = "";
  for (let i = 0; i < 7; i++) {
    const a = s.yaw * 1 + (i / 7) * Math.PI * 2;
    if (Math.cos(a) < 0.12) continue;
    const fx = Math.sin(a), y = hem + round * Math.cos(a) - (long ? 6 : 3);
    folds += `M${r(fx * w0 * 0.8)} ${top + 6}Q${r(fx * wide * 0.5 + x * 0.3)} ${r((top + y) / 2 - s.flare * 4)} ${r(fx * wide * 0.86 + x)} ${r(y)}`;
  }
  set("folds", "d", folds);
  set("torso", "d", `M${r(-9.5 * slim)}-68Q0-72 ${r(9.5 * slim)}-68L${r(w0)}${top}H${r(-w0)}z`);
  const across = (cos >= 0 ? 1 : -1) * 7 * slim;
  set("sash", "d", l.scarf ? `M${r(-across)}-67Q${r(-across * 0.2)}-55 ${r(across)}${top + 1}` : `M0-68V${top + 2}`);
  const tx = -sin * 8 - 5 * cos, fly = s.flare;
  set("tail", "d", `M${r(tx - 3)}-66Q${r(tx - 12 - fly * 10 - x)} ${r(-52 - fly * 4)} ${r(tx - 13 - fly * 22 - x)} ${r(-24 - fly * 26)}L${r(tx - 5 - fly * 20 - x)} ${r(-20 - fly * 20)}Q${r(tx - 2 - fly * 6)}-46 ${r(tx + 4)}-60z`);

  // Head. The face slides round it, and from behind there is only hair.
  set("head", "transform", `translate(${r(sin * 1.5)} ${r(s.clap * 1.5)}) rotate(${r(-s.lean * 0.5 + s.side * s.open * 3)} 0 -74)`);
  show("face", !away); show("backBehind", !away); show("backOver", away); show("armsBehind", away); show("armsOver", !away);
  set("face", "transform", `translate(${r(sin * 4.6)} 0) scale(${r((0.55 + 0.45 * Math.max(0, cos)) * 100) / 100} 1)`);
  show("glad", !away && s.oops < 0.4); show("oops", !away && s.oops >= 0.4);
  if (l.back === "bun") set("bun", "transform", `translate(${r(-sin * 13)} ${away ? -86 : -92 - Math.max(0, cos) * 5})`);
  if (l.back === "braid") {
    const bx = -sin * 11, ex = bx - sin * (5 + fly * 14) - s.swing * 5 + (away ? 0 : cos * 9), ey = -48 - fly * 14;
    set("braid", "d", `M${r(bx)}-82Q${r(bx - sin * 5 + (away ? 0 : cos * 12))}-66 ${r(ex)} ${r(ey)}`); set("braidEnd", "transform", `translate(${r(ex)} ${r(ey)})`);
  }

  // Arms: a mix of where the hands are when still, clapping, swinging open, raised and out of balance.
  const rest = Math.max(0, 1 - s.clap - s.open - s.up - s.oops), all = rest + s.clap + s.open + s.up + s.oops;
  ([["armA", -1], ["armB", 1]] as const).forEach(([name, side]) => {
    const high = side === s.side, flap = Math.sin(s.wobble + side) * 9;
    const mix = (a: number, b: number, c: number, d: number, e: number) => (a * rest + b * s.clap + c * s.open + d * s.up + e * s.oops) / all;
    const u = mix(43, 66, high ? 80 : 52, high ? 101 : 88, 72 + flap * side), c = mix(side * 13, side * 1.6 + s.side * 5, side * 25, side * (high ? 17 : 24), side * 25), a = mix(3, 18, 7, 6, 3);
    const [sx, sy] = at(side * 9, 65, 0); let [hx, hy] = at(c, u, a);
    // Two parts of 14 each, with the elbow bent down and out.
    let dx = hx - sx, dy = hy - sy; const far = Math.hypot(dx, dy) || 1, reach = 27.5;
    if (far > reach) { dx *= reach / far; dy *= reach / far; hx = sx + dx; hy = sy + dy; }
    const d = Math.min(far, reach), bend = Math.sqrt(Math.max(0, 196 - (d * d) / 4)), out = Math.abs(cos) > 0.3 ? side * Math.sign(cos) : -Math.sign(sin);
    let nx = -dy / d, ny = dx / d; if (nx * out + ny * 0.8 < 0) { nx = -nx; ny = -ny; }
    const ex = sx + dx / 2 + nx * bend, ey = sy + dy / 2 + ny * bend;
    set(name, "d", `M${r(sx)} ${r(sy)}L${r(ex)} ${r(ey)} ${r(hx)} ${r(hy)}`);
    set(`${name}s`, "d", `M${r(sx)} ${r(sy)}L${r(sx + (ex - sx) * 0.55)} ${r(sy + (ey - sy) * 0.55)}`);
    set(`${name}h`, "transform", `translate(${r(hx)} ${r(hy)})`);
  });
}
