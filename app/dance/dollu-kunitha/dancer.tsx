// The drummers of dollu kunitha: a very big drum tied to the waist with a cloth, a stick in one hand, the other hand bare. The leader plays small cymbals.
import { memo } from "react";
import { bones, clamp, GREY, HAIR, INK, LAMP, Limb, line, r, RED, run, SALT, SEA, set, type Joints, type Parts, type Point } from "../bhangra/puppet";

const GREEN = "#2f9484", ORANGE = "#f28a2e", ROSE = "#d9487a", WINE = "#9c2438", BLUE = "#3f6fc4", PLUM = "#7a4fa8", WOOD = "#8f4a2c", ROPE = "#ffd9a0";
/** `tie`: the cloth that holds the drum. A man has a turban, a shoulder cloth (`wrap`) and a dhoti; a woman has a sari and a blouse (`top`). */
export type Look = { skin: string; size: number; tie: string; top?: string; turban?: string; wrap?: string; sari?: string; hair?: string; leads?: boolean };
/** In the order they come. The leader is the first. */
export const LOOKS: Look[] = [
  { skin: "#9b5b38", turban: ORANGE, wrap: RED, top: SALT, tie: RED, hair: GREY, leads: true, size: 0.98 },
  { skin: "#8a4f30", turban: RED, wrap: LAMP, tie: RED, size: 1.02 },
  { skin: "#b97a4c", sari: LAMP, top: RED, tie: GREEN, size: 0.98 },
  { skin: "#a5643c", sari: ROSE, top: GREEN, tie: LAMP, size: 0.98 },
  { skin: "#7d4a31", turban: LAMP, wrap: RED, tie: LAMP, size: 1.03 },
  { skin: "#c58a5a", turban: RED, wrap: GREEN, tie: RED, size: 1.02 },
  { skin: "#8a4f30", sari: ORANGE, top: PLUM, tie: SEA, size: 0.99 },
  { skin: "#b97a4c", turban: ORANGE, wrap: BLUE, tie: ORANGE, size: 1.02 },
  { skin: "#9b5b38", turban: RED, wrap: LAMP, tie: RED, size: 1 },
  { skin: "#a5643c", turban: LAMP, wrap: WINE, tie: LAMP, size: 1.03 },
  { skin: "#c58a5a", sari: GREEN, top: LAMP, tie: RED, size: 0.98 },
  { skin: "#7d4a31", sari: RED, top: LAMP, tie: LAMP, size: 1 },
  { skin: "#a5643c", turban: RED, wrap: SEA, tie: RED, size: 1.02 },
];

export const Dancer = memo(function Dancer({ look: l }: { look: Look }) {
  const woman = !!l.sari, hair = l.hair ?? HAIR, cloth = l.sari ?? SALT, edge = woman ? (l.sari === RED || l.sari === ROSE ? LAMP : RED) : l.turban!;
  const arm = (p: string) => <><Limb p={p} colour={l.skin} wide={4.6} />{l.top && <Limb p={`${p}s`} colour={l.top} wide={6} />}<circle data-p={`${p}h`} r="3.5" fill={l.skin} stroke={INK} strokeWidth="1.8" /><path data-p={`${p}f`} fill="none" stroke={INK} strokeWidth="4.8" strokeLinecap="round" /><path data-p={`${p}f`} fill="none" stroke={l.skin} strokeWidth="2.2" strokeLinecap="round" /></>;
  return (
    <>
      <ellipse data-p="ring" rx="20" ry="6" fill="none" stroke={SALT} strokeWidth="2.6" opacity="0" />
      <ellipse data-p="shadow" rx="22" ry="5" fill={INK} opacity=".32" />
      <g data-p="all">
        <Limb p="legA" colour={l.skin} wide={5} /><Limb p="legB" colour={l.skin} wide={5} />
        <path data-p="feet" fill="none" stroke={INK} strokeWidth="6.8" strokeLinecap="round" /><path data-p="feet" fill="none" stroke={l.skin} strokeWidth="2.8" strokeLinecap="round" />
        <path data-p="bells" fill="none" stroke={INK} strokeWidth="5.4" strokeLinecap="round" /><path data-p="bells" fill="none" stroke={LAMP} strokeWidth="3" strokeLinecap="round" strokeDasharray=".1 2.7" />
        <path data-p="cloth" fill={cloth} {...line} /><path data-p="folds" fill="none" stroke={INK} strokeWidth="1.3" strokeLinecap="round" opacity=".7" /><path data-p="hem" fill="none" stroke={edge} strokeWidth="3" strokeLinecap="round" />
        <path data-p="body" fill={l.top ?? l.skin} {...line} />
        {!l.top && <path data-p="chest" fill="none" stroke={INK} strokeWidth="1.2" strokeLinecap="round" opacity=".6" />}
        <path data-p="wrap" fill={l.sari ?? l.wrap} {...line} strokeWidth="2" /><path data-p="wrapEdge" fill="none" stroke={woman ? edge : SALT} strokeWidth="2" strokeLinecap="round" />
        <path data-p="belt" fill="none" stroke={INK} strokeWidth="9.4" strokeLinecap="round" /><path data-p="belt" fill="none" stroke={l.tie} strokeWidth="5.2" strokeLinecap="round" />
        <g data-p="head">
          <path d="M0-68V-76" stroke={INK} strokeWidth="9.8" /><path d="M0-66V-76" stroke={l.skin} strokeWidth="5.4" />
          {woman && <><circle cx="8" cy="-93" r="7" fill={hair} {...line} /><path d="M3.5-99.5Q12-101 14.5-92" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" /><path d="M3.5-99.5Q12-101 14.5-92" fill="none" stroke={SALT} strokeWidth="3.4" strokeLinecap="round" strokeDasharray=".1 3.9" /></>}
          <circle cy="-84.5" r="12" fill={hair} {...line} /><ellipse cy="-82.5" rx="9.8" ry="9.8" fill={l.skin} />
          <circle cx="-3.9" cy="-84" r="1.6" fill={INK} /><circle cx="3.9" cy="-84" r="1.6" fill={INK} /><path d="M-5.8-87.3q2-1.3 3.7-.2M2.1-87.5q1.7-1.1 3.7.2" fill="none" stroke={INK} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M-4-77.8q4 4.6 8 0z" fill={SALT} stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
          {woman ? <><path d="M-10.3-83Q-10-94 0-94.5 10-94 10.3-83 7-91 0-91.5-7-91-10.3-83z" fill={hair} /><circle cy="-88.3" r="1.7" fill={RED} /><path d="M-10.3-79v2.5M10.3-79v2.5" stroke={INK} strokeWidth="4.6" strokeLinecap="round" /><path d="M-10.3-79v2.5M10.3-79v2.5" stroke={LAMP} strokeWidth="2.3" strokeLinecap="round" /></>
            : <>
              <path d="M-5.5-79.6Q-2.5-82 0-80 2.5-82 5.5-79.6 2.5-78.3 0-79.3-2.5-78.3-5.5-79.6z" fill={hair} stroke={hair} strokeWidth="1.2" strokeLinejoin="round" />
              {/* a wound turban, with its end at one side */}
              <path d="M10-90Q20-90 20-80 21-74 17-70L13-74Q14-82 9-85z" fill={l.turban} {...line} strokeWidth="2" />
              <path d="M-13-85Q-18-99 -4-102 12-105 14.5-93 15-88 13-85 8-91.5 0-92-8-91.5-13-85z" fill={l.turban} {...line} /><path d="M-13.5-89Q-4-99 10-100.5M-9-90.5Q0-97.5 13.5-95M-14-94Q-9-100 0-102" fill="none" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
            </>}
        </g>
        {!l.leads && <g data-p="drum">
          <path d="M-22-11.5Q0-18.5 22-11.5V11.5Q0 18.5-22 11.5Z" fill={WOOD} {...line} />
          <path d="M-20-11L-15.5 13.5-10.5-14.5-5 15.5 0-15.5 5 15.5 10.5-14.5 15.5 13.5 20-11" fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" /><path d="M-20-11L-15.5 13.5-10.5-14.5-5 15.5 0-15.5 5 15.5 10.5-14.5 15.5 13.5 20-11" fill="none" stroke={ROPE} strokeWidth="1.5" strokeLinejoin="round" />
          {/* the cloth goes round the drum and round the waist */}
          <path d="M-9-15.3Q-6 0-9 15.3M9-15.3Q12 0 9 15.3" fill="none" stroke={INK} strokeWidth="7.6" /><path d="M-9-15.3Q-6 0-9 15.3M9-15.3Q12 0 9 15.3" fill="none" stroke={l.tie} strokeWidth="4.2" />
          <path d="M-22-12V12" stroke={INK} strokeWidth="6.4" strokeLinecap="round" /><path d="M-22-12V12" stroke={ROPE} strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="22" rx="6" ry="12.5" fill={ROPE} {...line} /><ellipse data-p="skinA" cx="22.5" rx="4" ry="9.6" fill={SALT} stroke={INK} strokeWidth="1.3" /><ellipse data-p="spot" cx="22.5" rx="1.7" ry="4" fill={WOOD} />
          {/* the hit, as lines in the air */}
          <path data-p="boomA" d="M34-9Q38 0 34 9M40-13Q46 0 40 13" fill="none" stroke={SALT} strokeWidth="2.8" strokeLinecap="round" opacity="0" /><path data-p="boomB" d="M-31-9Q-35 0-31 9M-37-13Q-43 0-37 13" fill="none" stroke={SALT} strokeWidth="2.8" strokeLinecap="round" opacity="0" />
        </g>}
        {!l.leads && <><path data-p="stick" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" /><path data-p="stick" fill="none" stroke={LAMP} strokeWidth="2.2" strokeLinecap="round" /></>}
        {arm("armA")}{arm("armB")}
        {l.leads && ["A", "B"].map((n) => <g key={n} data-p={`cup${n}`}><path d={n === "A" ? "M-4 0Q-10 5-16 3" : "M4 0Q10 5 16 3"} fill="none" stroke={RED} strokeWidth="2" /><ellipse rx="3.2" ry="7.5" fill={LAMP} stroke={INK} strokeWidth="2" /><ellipse cx={n === "A" ? -2.5 : 2.5} rx="2.2" ry="3" fill={ORANGE} stroke={INK} strokeWidth="1.3" /></g>)}
      </g>
    </>
  );
});

/** What the drum does. `x`, `y`, `turn`: from its place at the waist. `up`: 0 at the waist, 1 above the head. `palm`, `stick`: how far each is from the skin, from 0 to 1. `hit`: 1 right at a hit of the visitor, then 0. */
export type Drum = { x: number; y: number; turn: number; up: number; palm: number; stick: number; hit: number; shake: number };
export function pose(p: Parts, l: Look, j: Joints, hop: number, d: Drum) {
  const grip = l.leads ? 0 : clamp((d.up - 0.12) / 0.3), a = (d.turn * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
  const cx = j.hip * (1 - d.up) + j.chest * d.up + d.x, cy = -36 + j.dip - d.up * 74 + d.y, on = (x: number, y: number): Point => [cx + x * ca - y * sa, cy + x * sa + y * ca];
  if (!l.leads) {
    // One hand is over each skin. To lift the drum, both hands go under it.
    const mix = (u: Point, v: Point): Point => [u[0] + (v[0] - u[0]) * grip, u[1] + (v[1] - u[1]) * grip];
    const left = mix(on(-27.5 - d.palm * 7, -3 - d.palm * 9), on(-15, 14)), right = mix(on(30 + d.stick * 4, -14 - d.stick * 8), on(15, 14)); j = { ...j, ax: left[0], ay: -left[1], bx: right[0], by: -right[1] };
  }
  const b = bones(j, 0.5), { hipY, top } = b, [, kA, fA] = b.la, [, kB, fB] = b.lb, x = j.hip, c = j.chest, waist = hipY - 9, wx = x * 0.7 + c * 0.3, fly = j.fly * 3;
  set(p, "all", "transform", `translate(0 ${r(-hop)})`); set(p, "shadow", "transform", `scale(${Math.round((1 - Math.min(0.4, hop * 0.014)) * 100) / 100})`);
  set(p, "legA", "d", run(...b.la)); set(p, "legB", "d", run(...b.lb));
  set(p, "feet", "d", `M${r(fA[0] - 3.5)} ${r(fA[1] + 1)}h5M${r(fB[0] - 1.5)} ${r(fB[1] + 1)}h5`); set(p, "bells", "d", `M${r(fA[0] - 3)} ${r(fA[1] - 5)}h6M${r(fB[0] - 3)} ${r(fB[1] - 5)}h6`);
  // The cloth is tucked between the legs, so the knees are free. A sari is longer than a dhoti.
  const long = l.sari ? 9 : 15, half = l.sari ? 7 : 6, lowA = fA[1] - long, lowB = fB[1] - long;
  set(p, "cloth", "d", `M${r(x - 9)} ${r(waist + 3)}Q${r(x - 14)} ${r(hipY + 6)} ${r(kA[0] - half - fly)} ${r(kA[1])}L${r(fA[0] - half)} ${r(lowA)}Q${r(fA[0])} ${r(lowA + 3)} ${r(fA[0] + half - 1)} ${r(lowA)}L${r(x)} ${r(hipY + 15)} ${r(fB[0] - half + 1)} ${r(lowB)}Q${r(fB[0])} ${r(lowB + 3)} ${r(fB[0] + half)} ${r(lowB)}L${r(kB[0] + half - fly)} ${r(kB[1])}Q${r(x + 14)} ${r(hipY + 6)} ${r(x + 9)} ${r(waist + 3)}z`);
  set(p, "folds", "d", `M${r(x - 3)} ${r(hipY + 6)}L${r(fA[0])} ${r(lowA - 4)}M${r(x + 3)} ${r(hipY + 6)}L${r(fB[0])} ${r(lowB - 4)}M${r(x)} ${r(hipY + 4)}v8`);
  set(p, "hem", "d", `M${r(fA[0] - half + 1.6)} ${r(lowA - 1.2)}Q${r(fA[0])} ${r(lowA + 1.4)} ${r(fA[0] + half - 2.6)} ${r(lowA - 1.2)}M${r(fB[0] - half + 2.6)} ${r(lowB - 1.2)}Q${r(fB[0])} ${r(lowB + 1.4)} ${r(fB[0] + half - 1.6)} ${r(lowB - 1.2)}`);
  set(p, "body", "d", `M${r(c - 10.5)} ${r(top)}Q${r(c)} ${r(top - 4.5)} ${r(c + 10.5)} ${r(top)}L${r(wx + 8.5)} ${r(waist + 4)}H${r(wx - 8.5)}z`); set(p, "chest", "d", `M${r(c - 5)} ${r(top + 8)}q3 2 5 0 2 2 5 0`);
  // A sari goes over one shoulder and is tucked in at the waist. The shoulder cloth of a man lies on both.
  if (l.sari) { set(p, "wrap", "d", `M${r(c - 10.8)} ${r(top)}L${r(c - 2)} ${r(top - 2.5)} ${r(wx + 9)} ${r(waist - 4)} ${r(wx + 9)} ${r(waist + 5)} ${r(wx - 9)} ${r(waist + 5)}z`); set(p, "wrapEdge", "d", `M${r(c - 2.4)} ${r(top - 1)}L${r(wx + 8)} ${r(waist - 3)}`); }
  else { const w = fly * 1.5; set(p, "wrap", "d", `M${r(c - 11)} ${r(top + 1)}Q${r(c)} ${r(top + 7)} ${r(c + 11)} ${r(top + 1)}L${r(c + 11 - w)} ${r(top + 19)} ${r(c + 5 - w)} ${r(top + 19)} ${r(c + 5)} ${r(top + 9)}Q${r(c)} ${r(top + 11)} ${r(c - 5)} ${r(top + 9)}L${r(c - 5 - w)} ${r(top + 19)} ${r(c - 11 - w)} ${r(top + 19)}z`); set(p, "wrapEdge", "d", `M${r(c - 9.5 - w)} ${r(top + 16)}h3M${r(c + 6.5 - w)} ${r(top + 16)}h3`); }
  set(p, "belt", "d", `M${r(x - 7.5)} ${r(hipY - 6)}Q${r(x)} ${r(hipY - 3.5)} ${r(x + 7.5)} ${r(hipY - 6)}M${r(x - 5)} ${r(hipY - 4)}L${r(x - 8 - fly)} ${r(hipY + 12)}`);
  set(p, "head", "transform", `translate(${r(c * 1.2)} ${r(j.dip - j.shrug * 0.3)}) rotate(${r(j.nod)} 0 -72)`);
  ([["armA", b.a], ["armB", b.b]] as const).forEach(([name, [s, e, h]], i) => {
    const far = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1, fx = (h[0] - e[0]) / far, fy = (h[1] - e[1]) / far;
    set(p, name, "d", l.top ? run([s[0] + (e[0] - s[0]) * 0.7, s[1] + (e[1] - s[1]) * 0.7], e, h) : run(s, e, h)); set(p, `${name}s`, "d", run(s, [s[0] + (e[0] - s[0]) * 0.85, s[1] + (e[1] - s[1]) * 0.85])); set(p, `${name}h`, "transform", `translate(${r(h[0])} ${r(h[1])})`);
    // The bare hand is flat. The other one is closed round the stick.
    set(p, `${name}f`, "d", l.leads || i ? "" : grip > 0.5 ? run(h, [h[0], h[1] - 4]) : run([h[0] + fx * 2, h[1] + fy * 2], [h[0] + fx * 4 + ca * 3, h[1] + fy * 4 + 3]));
    if (l.leads) set(p, `cup${i ? "B" : "A"}`, "transform", `translate(${r(h[0] + (i ? -4.5 : 4.5))} ${r(h[1] - 2)}) rotate(${i ? 8 : -8})`);
  });
  if (l.leads) return;
  set(p, "drum", "transform", `translate(${r(cx)} ${r(cy)}) rotate(${r(d.turn)})`);
  const h = b.b[2], tip = on(25 + d.stick * 13, 2 - d.stick * 9), lift: Point = [h[0] + 13, h[1] - 9]; set(p, "stick", "d", run([h[0] - (tip[0] - h[0]) * 0.25, h[1] - (tip[1] - h[1]) * 0.25], [tip[0] + (lift[0] - tip[0]) * grip, tip[1] + (lift[1] - tip[1]) * grip]));
  // The skin shakes when it is hit.
  const wob = d.shake * d.hit; set(p, "skinA", "transform", `translate(${r(wob * 1.8)} 0)`); set(p, "spot", "transform", `translate(${r(wob * 2.6)} 0)`);
  set(p, "boomA", "opacity", String(Math.round(d.hit * 90) / 100)); set(p, "boomB", "opacity", String(Math.round(d.hit * 90) / 100)); const out = `translate(${r((1 - d.hit) * 7)} 0)`; set(p, "boomA", "transform", out); set(p, "boomB", "transform", `translate(${r((d.hit - 1) * 7)} 0)`);
}
