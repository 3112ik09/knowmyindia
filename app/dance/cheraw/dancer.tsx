// The people of cheraw: women who dance in puanchei, kawrchei and vakiria, and men who sit on the ground and move the poles. How their clothes follow the bones.
import { memo } from "react";
import { bend, bones, HAIR, INK, LAMP, Limb, line, r, RED, run, SALT, set, type Joints, type Parts, type Point } from "../bhangra/puppet";

const GREEN = "#2f9461", BLACK = "#3a2440";
export type Look = { skin: string; size: number; /** The skirt, and its woven bands: [how far down, how wide, colour]. */ puan: string; bands: [number, number, string][] };
const RED_PUAN: Pick<Look, "puan" | "bands"> = { puan: RED, bands: [[0.2, 2.4, SALT], [0.45, 8, BLACK], [0.45, 2.4, SALT], [0.72, 2.6, SALT], [0.93, 4, GREEN]] };
const WHITE_PUAN: Pick<Look, "puan" | "bands"> = { puan: SALT, bands: [[0.2, 3, RED], [0.45, 8, RED], [0.45, 2.4, BLACK], [0.72, 3, BLACK], [0.93, 4.4, RED]] };
const BLACK_PUAN: Pick<Look, "puan" | "bands"> = { puan: BLACK, bands: [[0.2, 2.4, SALT], [0.45, 8, RED], [0.45, 2.4, SALT], [0.72, 3, GREEN], [0.93, 4, SALT]] };
/** In the order they come. */
export const LOOKS: Look[] = [
  { skin: "#c58a5a", size: 1, ...RED_PUAN }, { skin: "#b97a4c", size: 1, ...WHITE_PUAN }, { skin: "#d09a6c", size: 0.99, ...BLACK_PUAN },
  { skin: "#b97a4c", size: 1.01, ...WHITE_PUAN }, { skin: "#c58a5a", size: 0.99, ...RED_PUAN }, { skin: "#a5643c", size: 1, ...RED_PUAN }, { skin: "#d09a6c", size: 1, ...WHITE_PUAN },
  { skin: "#c58a5a", size: 1, ...RED_PUAN }, { skin: "#a5643c", size: 1.01, ...WHITE_PUAN }, { skin: "#d09a6c", size: 1, ...BLACK_PUAN }, { skin: "#b97a4c", size: 0.99, ...BLACK_PUAN }, { skin: "#c58a5a", size: 1, ...WHITE_PUAN },
];

/** The vakiria: a band of woven bamboo with feathers that stand up, and strings of beads at the sides. */
const Vakiria = () => <>
  {[-46, -23, 0, 23, 46].map((a, i) => <g key={a} transform={`rotate(${a} 0 -86)`}><path d="M-2.600-97Q-4.200-107 0-112.500 4.200-107 2.600-97Z" fill={i % 2 ? GREEN : RED} stroke={INK} strokeWidth="1.700" strokeLinejoin="round" /><path d="M0-109.500V-106" stroke={SALT} strokeWidth="2" strokeLinecap="round" /></g>)}
  <path d="M-12.600-87.500Q0-95 12.600-87.500L13-94Q0-101.500-13-94Z" fill={LAMP} {...line} strokeWidth="2" /><path d="M-10.500-92Q0-98 10.500-92" fill="none" stroke={RED} strokeWidth="2.600" strokeDasharray="2.600 2.200" />
  {[-1, 1].map((s) => <g key={s}><path d={`M${s * 12.600}-87v10`} stroke={INK} strokeWidth="4.400" strokeLinecap="round" /><path d={`M${s * 12.600}-87v10`} stroke={SALT} strokeWidth="2.200" strokeLinecap="round" strokeDasharray=".1 3.200" /></g>)}
</>;

export const Dancer = memo(function Dancer({ look: l }: { look: Look }) {
  const arm = (p: string) => <><Limb p={p} colour={l.skin} wide={4} /><Limb p={`${p}s`} colour={SALT} wide={5.8} /><path data-p={`${p}c`} fill="none" stroke={RED} strokeWidth="2.600" /><path data-p={`${p}f`} fill="none" stroke={INK} strokeWidth="4.800" strokeLinecap="round" /><circle data-p={`${p}h`} r="3.200" fill={l.skin} stroke={INK} strokeWidth="1.700" /><path data-p={`${p}f`} fill="none" stroke={l.skin} strokeWidth="2.100" strokeLinecap="round" /></>;
  return (
    <>
      <ellipse data-p="shadow" rx="15" ry="3.600" fill={INK} opacity=".3" />
      <g data-p="all">
        <Limb p="legA" colour={l.skin} wide={4.2} /><Limb p="legB" colour={l.skin} wide={4.2} />
        <path data-p="feet" fill="none" stroke={INK} strokeWidth="6.200" strokeLinecap="round" /><path data-p="feet" fill="none" stroke={l.skin} strokeWidth="2.400" strokeLinecap="round" />
        <path data-p="skirt" fill={l.puan} {...line} />{l.bands.map(([, wide, c], i) => <path key={i} data-p={`band${i}`} fill="none" stroke={c} strokeWidth={wide} strokeDasharray={i === 2 ? "3.400 2.400" : undefined} />)}
        <path data-p="fold" fill="none" stroke={INK} strokeWidth="1.500" strokeLinecap="round" /><path data-p="skirt" fill="none" {...line} />
        <path data-p="body" fill={SALT} {...line} /><path data-p="weave" fill="none" stroke={RED} strokeWidth="3.400" /><path data-p="weave2" fill="none" stroke={GREEN} strokeWidth="1.800" /><path data-p="belt" fill="none" stroke={BLACK} strokeWidth="3.600" strokeLinecap="round" />
        {arm("armA")}{arm("armB")}
        <g data-p="head">
          <path d="M0-68V-76" stroke={INK} strokeWidth="9" /><path d="M0-66V-76" stroke={l.skin} strokeWidth="4.800" />
          {/* amber beads */}
          <path d="M-6.500-69.500Q0-59 6.500-69.500" fill="none" stroke={INK} strokeWidth="4.800" strokeLinecap="round" /><path d="M-6.500-69.500Q0-59 6.500-69.500" fill="none" stroke={LAMP} strokeWidth="2.600" strokeLinecap="round" strokeDasharray=".1 3.300" />
          <path d="M-11.500-84Q-14-73-9.500-70L9.500-70Q14-73 11.500-84Z" fill={HAIR} {...line} strokeWidth="2" /><circle cy="-84.500" r="11.800" fill={HAIR} {...line} /><path d="M0-68V-74" stroke={l.skin} strokeWidth="4.800" />
          <ellipse cy="-82" rx="9.600" ry="9.600" fill={l.skin} /><path d="M-9.800-83Q-8-90.500 0-91 8-90.500 9.800-83 6-87.500 0-88-6-87.500-9.800-83z" fill={HAIR} />
          <circle cx="-3.900" cy="-82.500" r="1.500" fill={INK} /><circle cx="3.900" cy="-82.500" r="1.500" fill={INK} /><path d="M-3.500-77q3.500 4 7 0z" fill={SALT} stroke={INK} strokeWidth="1.200" strokeLinejoin="round" />
          <Vakiria />
        </g>
      </g>
    </>
  );
});

/** Moves one dancer. `hop`: how high above the ground. */
export function pose(p: Parts, l: Look, j: Joints, hop: number) {
  const b = bones(j, 0.7), { hipY, top } = b, fA = b.la[2], fB = b.lb[2], x = j.hip, c = j.chest, waist = hipY - 9, wx = x * 0.7 + c * 0.3;
  set(p, "all", "transform", `translate(0 ${r(-hop)})`); set(p, "shadow", "transform", `scale(${Math.round((1 - Math.min(0.45, hop * 0.015)) * 100) / 100})`);
  // The skirt is wrapped tight down to the ankles, and its hem goes up with a knee.
  const hA: Point = [Math.min(x * 0.5 - 9.5, fA[0] - 3.5) - j.fly * 2, -9 - j.fay * 0.9], hB: Point = [Math.max(x * 0.5 + 9.5, fB[0] + 3.5) - j.fly * 2, -9 - j.fby * 0.9], mid = (hA[0] + hB[0]) / 2, low = Math.max(hA[1], hB[1]) + 3;
  set(p, "legA", "d", run([fA[0], hA[1] - 8], fA)); set(p, "legB", "d", run([fB[0], hB[1] - 8], fB)); set(p, "feet", "d", `M${r(fA[0] - 3)} ${r(fA[1] + 1)}h4M${r(fB[0] - 1)} ${r(fB[1] + 1)}h4`);
  const sideA = (t: number): Point => { const u = 1 - t; return [u * u * (x - 7.6) + 2 * u * t * (x - 13.5) + t * t * hA[0], u * u * waist + 2 * u * t * (hipY + 7) + t * t * hA[1]]; }, sideB = (t: number): Point => { const u = 1 - t; return [u * u * (x + 7.6) + 2 * u * t * (x + 13.5) + t * t * hB[0], u * u * waist + 2 * u * t * (hipY + 7) + t * t * hB[1]]; };
  set(p, "skirt", "d", `M${r(x - 7.6)} ${r(waist)}Q${r(x - 13.5)} ${r(hipY + 7)} ${r(hA[0])} ${r(hA[1])}Q${r(mid)} ${r(low)} ${r(hB[0])} ${r(hB[1])}Q${r(x + 13.5)} ${r(hipY + 7)} ${r(x + 7.6)} ${r(waist)}z`);
  l.bands.forEach(([t], i) => { const a = sideA(t), d = sideB(t); set(p, `band${i}`, "d", `M${r(a[0])} ${r(a[1])}Q${r((a[0] + d[0]) / 2)} ${r((a[1] + d[1]) / 2 + 2.5)} ${r(d[0])} ${r(d[1])}`); });
  set(p, "fold", "d", `M${r(x + 3.5)} ${r(waist + 3)}Q${r(x + 6)} ${r(hipY + 10)} ${r(mid + 3)} ${r(low - 5)}`);
  set(p, "body", "d", `M${r(c - 9.5)} ${r(top)}Q${r(c)} ${r(top - 4)} ${r(c + 9.5)} ${r(top)}L${r(wx + 8.4)} ${r(waist + 2)}H${r(wx - 8.4)}z`);
  const chest = top + 12; set(p, "weave", "d", `M${r(c - 7.6)} ${r(chest)}H${r(c + 7.6)}`); set(p, "weave2", "d", `M${r(c - 7.4)} ${r(chest + 3.6)}H${r(c + 7.4)}`); set(p, "belt", "d", `M${r(wx - 7)} ${r(waist + 1)}Q${r(wx)} ${r(waist + 3)} ${r(wx + 7)} ${r(waist + 1)}`);
  set(p, "head", "transform", `translate(${r(c * 1.2)} ${r(j.dip - j.shrug)}) rotate(${r(j.nod)} 0 -72)`);
  for (const [name, [s, e, h]] of [["armA", b.a], ["armB", b.b]] as const) {
    const d = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1, fx = (h[0] - e[0]) / d, fy = (h[1] - e[1]) / d, end: Point = [e[0] + fx * 5, e[1] + fy * 5];
    set(p, name, "d", run(e, h)); set(p, `${name}s`, "d", run(s, e, end)); set(p, `${name}c`, "d", run([end[0] + fy * 2.8, end[1] - fx * 2.8], [end[0] - fy * 2.8, end[1] + fx * 2.8]));
    set(p, `${name}h`, "transform", `translate(${r(h[0])} ${r(h[1])})`); set(p, `${name}f`, "d", run([h[0] + fx * 2, h[1] + fy * 2], [h[0] + fx * 5, h[1] + fy * 5]));
  }
}

export type Holder = { skin: string; shirt: string; wrap: string; hat?: boolean; band?: string };
/** Two for each pair of poles: at the left and at the right. */
export const HOLDERS: [Holder, Holder][] = [
  [{ skin: "#b97a4c", shirt: SALT, wrap: BLACK, hat: true }, { skin: "#a5643c", shirt: SALT, wrap: GREEN, band: RED }],
  [{ skin: "#c58a5a", shirt: SALT, wrap: RED, band: BLACK }, { skin: "#b97a4c", shirt: SALT, wrap: BLACK, hat: true }],
  [{ skin: "#a5643c", shirt: SALT, wrap: GREEN, hat: true }, { skin: "#c58a5a", shirt: SALT, wrap: RED, band: RED }],
];
/** Someone who sits on the ground and looks to the right. The ends of the poles are at 0 0, one in each hand. About 60 tall. */
export const Sitter = memo(function Sitter({ look: l }: { look: Holder }) {
  const arm = (p: string) => <><Limb p={p} colour={l.skin} wide={4.2} /><Limb p={`${p}s`} colour={l.shirt} wide={6} /></>, hand = (p: string) => <circle data-p={`${p}h`} r="3.500" fill={l.skin} stroke={INK} strokeWidth="1.800" />;
  return (
    <>
      <ellipse cx="-24" cy="8" rx="23" ry="4.500" fill={INK} opacity=".3" />
      {arm("far")}{hand("far")}
      {/* crossed legs under a wrapped cloth */}
      <path d="M-42 4Q-45-12-32-15L-18-13Q-7-7-4 3-6 9-14 9H-36Q-41 9-42 4Z" fill={l.wrap} {...line} /><path d="M-40-4Q-26 3-7-3M-39 2.500Q-24 8-6 4" fill="none" stroke={SALT} strokeWidth="2.200" /><path d="M-13 8.500h8" stroke={INK} strokeWidth="6.400" strokeLinecap="round" /><path d="M-13 8.500h8" stroke={l.skin} strokeWidth="2.600" strokeLinecap="round" />
      <g data-p="lean">
        <path d="M-38-10Q-37-30-23-37L-13-36Q-9-30-14-10-25-4-38-10Z" fill={l.shirt} {...line} />
        {/* a woven shawl over one shoulder */}
        <path d="M-37-20Q-34-33-22-37.500L-15-36.500Q-22-22-22-8-31-5-38-10Z" fill={RED} {...line} strokeWidth="2" /><path d="M-34.500-15Q-31-29-19.500-36M-28-8.500Q-28-23-18-36" fill="none" stroke={SALT} strokeWidth="1.700" /><path d="M-31.500-10Q-30-26-18.500-36.500" fill="none" stroke={BLACK} strokeWidth="2" />
        <path d="M-15-34L-12-41" stroke={INK} strokeWidth="9" /><path d="M-15-33L-12-42" stroke={l.skin} strokeWidth="4.800" />
        <circle cx="-11" cy="-48.500" r="11" fill={HAIR} {...line} /><ellipse cx="-8.500" cy="-47" rx="8.400" ry="8.900" fill={l.skin} /><circle cx="-6.800" cy="-47.500" r="1.400" fill={INK} /><circle cx="-1.900" cy="-47.500" r="1.300" fill={INK} /><path d="M-7-42q3 2.800 5.400 0z" fill={SALT} stroke={INK} strokeWidth="1.100" strokeLinejoin="round" /><circle cx="-16.500" cy="-46.500" r="2.300" fill={l.skin} stroke={INK} strokeWidth="1.300" />
        {l.hat ? <><path d="M-28-51Q-11-59 5-51L-9-65Q-12-67-15-65Z" fill="#d9a84e" {...line} strokeWidth="2.200" /><path d="M-19-59.500Q-11-62.500-4-59.500M-23.500-55Q-11-60 .5-55" fill="none" stroke={INK} strokeWidth="1.300" /></> : <><path d="M-21.500-50Q-11-58 0-51.500L-.6-56.500Q-12-63.500-22-55.500Z" fill={l.band} {...line} strokeWidth="2" /><path d="M-21-53L-28-49.500-26-56Z" fill={l.band} {...line} strokeWidth="1.800" /></>}
      </g>
      {arm("near")}{hand("near")}
    </>
  );
});
/** Both hands stay on the ends of the poles. `half`: from the middle to a pole. `up`: the poles are so high above the bases. */
export function hold(p: Parts, half: number, up: number) {
  const lean = half * 0.18; set(p, "lean", "transform", `rotate(${r(lean)} -26 -8)`);
  for (const [name, y, x0] of [["far", -half - up, -12], ["near", half - up, -17]] as const) { const [s, e, h] = bend([x0 + lean * 0.4, -30.5 + lean * 0.4], [-1, y], 20.5, [-1, -0.2]); set(p, name, "d", run(e, h)); set(p, `${name}s`, "d", run(s, e)); set(p, `${name}h`, "transform", `translate(${r(h[0])} ${r(h[1])})`); }
}
