// The bhangra dancers and the dhol player: their clothes, and how these follow the bones in puppet.tsx.
import { memo } from "react";
import { bones, GREY, HAIR, INK, LAMP, Limb, line, r, RED, run, SALT, SEA, set, type Joints, type Parts, type Point } from "./puppet";

const ROSE = "#d9487a", GREEN = "#2f9484", ORANGE = "#f28a2e", SKY = "#5f9fe0", WINE = "#9c2438", PLUM = "#7a4fa8", WOOD = "#a4552f";
export type Look = {
  skin: string; kurta: string; size: number;
  /** A man: a turban with a fan, a waistcoat and a wrapped cloth (tehmat). */
  turban?: string; vest?: string; cloth?: string; beard?: string;
  /** A woman: wide trousers (salwar), a long scarf (dupatta) and a braid. */
  salwar?: string; scarf?: string;
  /** He carries the dhol. */
  drum?: boolean;
};
/** In the order they come. */
export const LOOKS: Look[] = [
  { skin: "#a5643c", kurta: SALT, turban: RED, vest: "#2b56a8", cloth: RED, beard: HAIR, size: 1.02 },
  { skin: "#b97a4c", kurta: ROSE, salwar: LAMP, scarf: SEA, size: 0.98 },
  { skin: "#8a4f30", kurta: LAMP, turban: GREEN, vest: WINE, cloth: GREEN, beard: HAIR, size: 1.04 },
  { skin: "#c58a5a", kurta: SEA, salwar: ROSE, scarf: ORANGE, size: 0.98 },
  { skin: "#9b5b38", kurta: SALT, turban: ORANGE, vest: PLUM, cloth: ORANGE, size: 1.02 },
  { skin: "#a5643c", kurta: SKY, turban: ROSE, vest: INK, cloth: SALT, beard: HAIR, size: 1.04 },
  { skin: "#8a4f30", kurta: RED, salwar: SALT, scarf: LAMP, size: 0.97 },
  { skin: "#b97a4c", kurta: SALT, turban: LAMP, vest: RED, cloth: SKY, beard: GREY, size: 1 },
  { skin: "#7d4a31", kurta: PLUM, salwar: SEA, scarf: ROSE, size: 1 },
  { skin: "#c58a5a", kurta: SEA, turban: WINE, vest: ORANGE, cloth: WINE, beard: HAIR, size: 1.03 },
  { skin: "#a5643c", kurta: SALT, turban: SKY, vest: GREEN, cloth: ROSE, size: 1.02 },
  { skin: "#9b5b38", kurta: ORANGE, salwar: GREEN, scarf: SALT, size: 0.98 },
  { skin: "#b97a4c", kurta: GREEN, salwar: ORANGE, scarf: ROSE, size: 0.97 },
  { skin: "#8a4f30", kurta: LAMP, turban: RED, vest: "#2b56a8", cloth: SALT, beard: HAIR, size: 1.02 },
];
export const PLAYER: Look = { skin: "#8a4f30", kurta: SALT, turban: PLUM, vest: LAMP, cloth: PLUM, beard: HAIR, drum: true, size: 1 };

export const Dancer = memo(function Dancer({ look: l }: { look: Look }) {
  const woman = !!l.salwar, legs = l.salwar ?? l.skin;
  const arm = (p: string) => <><Limb p={p} colour={l.skin} wide={4.2} /><Limb p={`${p}s`} colour={l.kurta} wide={6} /><path data-p={`${p}f`} fill="none" stroke={INK} strokeWidth="4.4" strokeLinecap="round" /><circle data-p={`${p}h`} r="3.500" fill={l.skin} stroke={INK} strokeWidth="1.8" /><path data-p={`${p}f`} fill="none" stroke={l.skin} strokeWidth="1.900" strokeLinecap="round" /></>;
  return (
    <>
      <ellipse data-p="shadow" rx="18" ry="4.400" fill={INK} opacity=".4" />
      <g data-p="all">
        {woman && <path data-p="tail" fill={l.scarf} {...line} strokeWidth="2" />}
        <Limb p="legA" colour={legs} wide={woman ? 8.5 : 5} /><Limb p="legB" colour={legs} wide={woman ? 8.5 : 5} />
        <path data-p="feet" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" /><path data-p="feet" fill="none" stroke={l.scarf ?? l.vest} strokeWidth="2.600" strokeLinecap="round" />
        {!woman && <><path data-p="cloth" fill={l.cloth} {...line} /><path data-p="edge" fill="none" stroke={LAMP} strokeWidth="2.200" strokeLinecap="round" /><path data-p="folds" fill="none" stroke={INK} strokeWidth="1.400" strokeLinecap="round" opacity=".7" /></>}
        <path data-p="kurta" fill={l.kurta} {...line} /><path data-p="hem" fill="none" stroke={l.scarf ?? l.vest} strokeWidth="2.400" strokeLinecap="round" />
        {!woman && <><path data-p="vestA" fill={l.vest} {...line} strokeWidth="1.900" /><path data-p="vestB" fill={l.vest} {...line} strokeWidth="1.900" /><path data-p="trim" fill="none" stroke={LAMP} strokeWidth="1.700" strokeLinecap="round" strokeDasharray=".1 3.400" /></>}
        {woman && <><path data-p="scarf" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" /><path data-p="scarf" fill="none" stroke={l.scarf} strokeWidth="5" strokeLinecap="round" /></>}
        {l.drum && <g data-p="drum">
          <path data-p="strap" fill="none" stroke={INK} strokeWidth="6" /><path data-p="strap" fill="none" stroke={RED} strokeWidth="2.800" />
          <path d="M-17-10Q0-16 17-10V10Q0 16-17 10Z" fill={WOOD} {...line} />
          <path d="M-15-9L-10 11-5-12 0 12.500 5-12 10 11 15-9" fill="none" stroke={SALT} strokeWidth="1.700" strokeLinejoin="round" />
          <path d="M-17-11.500V11.500M17-11.500V11.500" stroke={INK} strokeWidth="6.400" strokeLinecap="round" /><path d="M-17-11V11M17-11V11" stroke={LAMP} strokeWidth="2.600" strokeLinecap="round" />
        </g>}
        {arm("armA")}{arm("armB")}
        {l.drum && <><path data-p="stickA" fill="none" stroke={INK} strokeWidth="6.600" strokeLinecap="round" strokeLinejoin="round" /><path data-p="stickA" fill="none" stroke={LAMP} strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round" />{/* a heavy bent beater for the deep side, a thin stick for the sharp side */}<path data-p="stickB" fill="none" stroke={INK} strokeWidth="4.200" strokeLinecap="round" /><path data-p="stickB" fill="none" stroke={SALT} strokeWidth="1.400" strokeLinecap="round" /></>}
        <g data-p="head">
          <path d="M0-69V-76" stroke={INK} strokeWidth="9.500" /><path d="M0-67V-76" stroke={l.skin} strokeWidth="5.200" />
          {woman && <><path data-p="braid" fill="none" stroke={INK} strokeWidth="7.600" strokeLinecap="round" /><path data-p="braid" fill="none" stroke={l.scarf} strokeWidth="3.400" strokeLinecap="round" strokeDasharray="3 5" /></>}
          <circle cy="-84.500" r="12.200" fill={l.beard ?? HAIR} {...line} />
          <ellipse cy="-82.500" rx="9.800" ry="9.800" fill={l.skin} />
          {l.beard && <path d="M-9.900-83Q-9.500-70.500 0-69.500T9.900-83Q7-77.500 3-78.500 0-80-3-78.500-7-77.500-9.900-83z" fill={l.beard} />}
          <circle cx="-3.900" cy="-84.500" r="1.600" fill={INK} /><circle cx="3.900" cy="-84.500" r="1.600" fill={INK} />
          <path d="M-5.800-87.800q2-1.300 3.700-.2M2.100-88q1.700-1.100 3.700.2" fill="none" stroke={INK} strokeWidth="1.200" strokeLinecap="round" />
          <path d="M-3.700-77.600q3.700 4.400 7.400 0z" fill={SALT} stroke={INK} strokeWidth="1.300" strokeLinejoin="round" />
          {woman && <><path d="M-10.500-84Q-10-94 0-95 10-94 10.500-84 6-91 0-92-6-91-10.500-84z" fill={HAIR} /><path d="M0-96V-91" stroke={LAMP} strokeWidth="1.600" /><circle cy="-90" r="1.900" fill={LAMP} stroke={INK} strokeWidth=".9" /><path d="M-10.500-79v3.500M10.500-79v3.500" stroke={INK} strokeWidth="4.800" strokeLinecap="round" /><path d="M-10.500-79v3.500M10.500-79v3.500" stroke={LAMP} strokeWidth="2.400" strokeLinecap="round" /></>}
          {l.turban && <>
            {/* the starched end stands up like a fan */}
            <path d="M1-99L-3-113 1-116 5-114 9-116 12-112.500 16-112 9-97z" fill={l.turban} {...line} strokeWidth="2" /><path d="M3-101L1-112M6-101L6.500-111.500M8-100L12-110" fill="none" stroke={INK} strokeWidth="1.100" /><path d="M-2-111.500L1-114 5-112 9-114 11.500-110.800 14.500-110.500" fill="none" stroke={LAMP} strokeWidth="1.500" />
            <path d="M-13-83Q-17.500-100 0-103.500 17.500-100 13-83 9-91.500 0-94-9-91.500-13-83z" fill={l.turban} {...line} />
            <path d="M-13-89Q-7-98 5-101M-13.500-94Q-9-100 0-102M13-89Q9-96 1-98.500M-11-86Q-6-94.500 2-97.500" fill="none" stroke={INK} strokeWidth="1.200" strokeLinecap="round" />
          </>}
        </g>
      </g>
    </>
  );
});

/** Moves one dancer. `hop`: how high above the ground. `stick`: for the dhol, how far each stick is from the skin, from 0 to 1. */
export function pose(p: Parts, l: Look, j: Joints, hop: number, stick: [number, number] = [1, 1]) {
  const b = bones(j, l.drum ? -0.6 : 0.4), { hipY, top } = b, woman = !!l.salwar, [, kA, fA] = b.la, [, kB, fB] = b.lb, x = j.hip, c = j.chest;
  set(p, "all", "transform", `translate(0 ${r(-hop)})`); set(p, "shadow", "transform", `scale(${Math.round((1 - Math.min(0.4, hop * 0.012)) * 100) / 100})`);
  set(p, "legA", "d", run(...b.la)); set(p, "legB", "d", run(...b.lb));
  set(p, "feet", "d", `M${r(fA[0] - 3)} ${r(fA[1] + 1)}h4.500M${r(fB[0] - 1.5)} ${r(fB[1] + 1)}h4.500`);
  // The wrapped cloth goes over both legs and hangs between them.
  if (!woman) {
    const lowA: Point = [fA[0] - 5.5, fA[1] - 5], lowB: Point = [fB[0] + 5.5, fB[1] - 5], mid = Math.min(-7, (fA[1] + fB[1]) / 2 - 4);
    set(p, "cloth", "d", `M${r(x - 9)} ${r(hipY - 6)}L${r(kA[0] - 5)} ${r(kA[1])} ${r(lowA[0])} ${r(lowA[1])}Q${r((fA[0] + fB[0]) / 2)} ${r(mid + 5)} ${r(lowB[0])} ${r(lowB[1])}L${r(kB[0] + 5)} ${r(kB[1])} ${r(x + 9)} ${r(hipY - 6)}z`);
    set(p, "edge", "d", `M${r(lowA[0] + 1.6)} ${r(lowA[1] - 1.6)}Q${r((fA[0] + fB[0]) / 2)} ${r(mid + 3)} ${r(lowB[0] - 1.6)} ${r(lowB[1] - 1.6)}`);
    set(p, "folds", "d", `M${r(x)} ${r(hipY + 8)}L${r((fA[0] + fB[0]) / 2)} ${r(mid - 2)}M${r(x + 3)} ${r(hipY + 8)}L${r((x + fB[0]) / 2 + 2)} ${r(mid - 5)}`);
  }
  // The kurta: tight at the shoulders, wide at the hem, and the hem lifts with the knees.
  const long = woman ? 17 : 11, hA: Point = [Math.min(x - 12, kA[0] - 4) - j.fly * 2, Math.min(hipY + long, kA[1] + 5)], hB: Point = [Math.max(x + 12, kB[0] + 4) - j.fly * 2, Math.min(hipY + long, kB[1] + 5)], waist = (top + hipY) / 2 - 1, wx = (c + x) / 2;
  set(p, "kurta", "d", `M${r(c - 10.5)} ${r(top)}Q${r(c)} ${r(top - 5)} ${r(c + 10.5)} ${r(top)}L${r(wx + 8.5)} ${r(waist)} ${r(hB[0])} ${r(hB[1])}Q${r(x)} ${r(hipY + long + 5)} ${r(hA[0])} ${r(hA[1])}L${r(wx - 8.5)} ${r(waist)}z`);
  set(p, "hem", "d", `M${r(hA[0] + 2)} ${r(hA[1] - 1.8)}Q${r(x)} ${r(hipY + long + 2.6)} ${r(hB[0] - 2)} ${r(hB[1] - 1.8)}`);
  if (!woman) {
    const low = waist + 7;
    set(p, "vestA", "d", `M${r(c - 10.5)} ${r(top)}L${r(c - 4)} ${r(top - 2.5)} ${r(wx - 2)} ${r(waist - 1)} ${r(wx - 4)} ${r(low)} ${r(wx - 10)} ${r(low - 1)}L${r(wx - 9)} ${r(waist)}z`);
    set(p, "vestB", "d", `M${r(c + 10.5)} ${r(top)}L${r(c + 4)} ${r(top - 2.5)} ${r(wx + 2)} ${r(waist - 1)} ${r(wx + 4)} ${r(low)} ${r(wx + 10)} ${r(low - 1)}L${r(wx + 9)} ${r(waist)}z`);
    set(p, "trim", "d", `M${r(c - 5.5)} ${r(top)}L${r(wx - 3.8)} ${r(waist)} ${r(wx - 5)} ${r(low - 2)}M${r(c + 5.5)} ${r(top)}L${r(wx + 3.8)} ${r(waist)} ${r(wx + 5)} ${r(low - 2)}`);
  } else {
    set(p, "scarf", "d", `M${r(c - 8)} ${r(top)}Q${r(c)} ${r(top + 13)} ${r(c + 8)} ${r(top)}`);
    const f = j.fly * 9, up = Math.min(14, hop * 0.7);
    set(p, "tail", "d", `M${r(c - 9)} ${r(top)}Q${r(c - 17 + f)} ${r(top + 14 - up)} ${r(c - 19 + f * 1.8)} ${r(top + 36 - up * 1.6)}l8 1Q${r(c - 9 + f)} ${r(top + 18 - up)} ${r(c - 4)} ${r(top + 4)}zM${r(c + 9)} ${r(top)}Q${r(c + 17 + f)} ${r(top + 14 - up)} ${r(c + 19 + f * 1.8)} ${r(top + 36 - up * 1.6)}l-8 1Q${r(c + 9 + f)} ${r(top + 18 - up)} ${r(c + 4)} ${r(top + 4)}z`);
    set(p, "braid", "d", `M10-80Q${r(14 - j.fly * 2)}-70 ${r(11 - j.fly * 7)} ${r(-51 - Math.min(9, hop * 0.5))}`);
  }
  set(p, "head", "transform", `translate(${r(c * 1.15)} ${r(j.dip - j.shrug * 0.25)}) rotate(${r(j.nod)} 0 -72)`);

  ([["armA", b.a], ["armB", b.b]] as const).forEach(([name, [s, e, h]], i) => {
    const wx2 = e[0] + (h[0] - e[0]) * 0.5, wy = e[1] + (h[1] - e[1]) * 0.5, d = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1, fx = (h[0] - e[0]) / d, fy = (h[1] - e[1]) / d;
    set(p, name, "d", run(e, h)); set(p, `${name}s`, "d", run(s, e, [wx2, wy])); set(p, `${name}h`, "transform", `translate(${r(h[0])} ${r(h[1])})`);
    if (!l.drum) set(p, `${name}f`, "d", run([h[0] + fx * 2, h[1] + fy * 2], [h[0] + fx * 7.5, h[1] + fy * 7.5])); // one finger up
    else {
      // A stick goes from the hand to the skin of its side.
      const side = i ? 1 : -1, tip: Point = [x + side * (20 + stick[i] * 7), hipY - 4 + (i ? -1 : 3) - stick[i] * 12];
      set(p, i ? "stickB" : "stickA", "d", i ? run(h, tip) : `M${r(h[0])} ${r(h[1])}L${r((h[0] + tip[0]) / 2 - 3)} ${r((h[1] + tip[1]) / 2)} ${r(tip[0])} ${r(tip[1])}`);
    }
  });
  if (l.drum) { set(p, "drum", "transform", `translate(${r(x)} ${r(hipY - 3)}) rotate(-7)`); set(p, "strap", "d", `M-17-10L${r(c - x + 7)} ${r(top - hipY + 1)}`); }
}
