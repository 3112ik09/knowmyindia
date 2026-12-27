// The Bihu dancers of Assam: their clothes, and how these follow the bones. The women wear a mekhela sador, the men a dhoti and a gamosa round the head.
import { memo } from "react";
import { bones, GREY, HAIR, INK, LAMP, Limb, line, r, RED, run, SALT, set, type Joints, type Parts, type Point } from "../bhangra/puppet";

const MUGA = "#e9b54a", CREAM = "#fff0cf", PINK = "#f07aa8", WINE = "#9c2438", WOOD = "#a4552f", HORN = "#55424f";
export type Look = {
  skin: string; size: number; hair?: string;
  /** A woman: the colour of her mekhela sador, and of her blouse. */
  silk?: string; blouse?: string;
  /** A man: his kurta, and what he plays. */
  kurta?: string; plays?: "dhol" | "pepa";
};
/** In the order they come. The women in front, the players in the middle behind them. */
export const LOOKS: Look[] = [
  { skin: "#c58a5a", silk: MUGA, blouse: RED, size: 1 },
  { skin: "#a5643c", kurta: SALT, plays: "dhol", size: 1.08 },
  { skin: "#a5643c", silk: CREAM, blouse: RED, size: 1.02 },
  { skin: "#c58a5a", kurta: MUGA, plays: "pepa", size: 1.08 },
  { skin: "#d09a6c", silk: CREAM, blouse: WINE, size: 0.98 },
  { skin: "#8a4f30", silk: MUGA, blouse: RED, size: 1 },
  { skin: "#b97a4c", kurta: SALT, size: 1.09 },
  { skin: "#9b5b38", kurta: MUGA, size: 1.06 },
  { skin: "#b97a4c", silk: MUGA, blouse: WINE, size: 1.01 },
  { skin: "#c58a5a", silk: CREAM, blouse: RED, size: 0.98 },
  { skin: "#d09a6c", kurta: SALT, plays: "pepa", hair: GREY, size: 1.05 },
  { skin: "#8a4f30", kurta: MUGA, plays: "dhol", size: 1.08 },
  { skin: "#a5643c", silk: MUGA, blouse: RED, size: 1.02 },
  { skin: "#b97a4c", silk: CREAM, blouse: WINE, size: 1 },
];

/** A foxtail orchid (kopou phool), worn in the hair. */
const Kopou = () => <g transform="translate(9.500 -93) rotate(38)"><path d="M0-9Q5-7 4.500 0 4 7 0 10-4 7-4.500 0-5-7 0-9Z" fill={PINK} stroke={INK} strokeWidth="1.800" /><path d="M-2-4h.1M2-2h.1M-1.500 1h.1M1.800 3.500h.1M0 6.500h.1" stroke={SALT} strokeWidth="1.900" strokeLinecap="round" /></g>;

export const Dancer = memo(function Dancer({ look: l }: { look: Look }) {
  const woman = !!l.silk, hair = l.hair ?? HAIR;
  const arm = (p: string) => <><Limb p={p} colour={l.skin} wide={4} /><Limb p={`${p}s`} colour={l.blouse ?? l.kurta!} wide={5.6} />{woman && <path data-p={`${p}c`} fill="none" stroke={LAMP} strokeWidth="2.200" />}<path data-p={`${p}f`} fill="none" stroke={INK} strokeWidth="4.800" strokeLinecap="round" /><circle data-p={`${p}h`} r="3.300" fill={l.skin} stroke={INK} strokeWidth="1.700" /><path data-p={`${p}f`} fill="none" stroke={l.skin} strokeWidth="2.100" strokeLinecap="round" /></>;
  return (
    <>
      <ellipse data-p="shadow" rx="16" ry="4" fill={INK} opacity=".3" />
      <g data-p="all">
        {woman && <><path data-p="tail" fill={l.silk} {...line} strokeWidth="2" /><path data-p="tailEnd" fill="none" stroke={RED} strokeWidth="3.200" strokeLinecap="round" /></>}
        <Limb p="legA" colour={l.skin} wide={4.4} /><Limb p="legB" colour={l.skin} wide={4.4} />
        <path data-p="feet" fill="none" stroke={INK} strokeWidth="6.400" strokeLinecap="round" /><path data-p="feet" fill="none" stroke={l.skin} strokeWidth="2.400" strokeLinecap="round" />
        <path data-p="cloth" fill={l.silk ?? SALT} {...line} />
        {woman ? <><path data-p="buds" fill="none" stroke={RED} strokeWidth="2.800" strokeLinecap="round" strokeDasharray=".1 6.500" /><path data-p="hem" fill="none" stroke={RED} strokeWidth="5" /><path data-p="hem" fill="none" stroke={LAMP} strokeWidth="1.700" strokeLinecap="round" strokeDasharray=".1 4" /></>
          : <path data-p="folds" fill="none" stroke={INK} strokeWidth="1.300" strokeLinecap="round" opacity=".7" />}
        <path data-p="body" fill={l.blouse ?? l.kurta} {...line} />
        {woman ? <><path data-p="wrap" fill={l.silk} {...line} strokeWidth="2" /><path data-p="wrapEdge" fill="none" stroke={RED} strokeWidth="2.800" strokeLinecap="round" /></>
          : <><path data-p="buttons" fill="none" stroke={RED} strokeWidth="1.800" strokeLinecap="round" /><path data-p="sash" fill="none" stroke={INK} strokeWidth="8.400" strokeLinecap="round" /><path data-p="sash" fill="none" stroke={SALT} strokeWidth="4.600" strokeLinecap="round" /><path data-p="sash" fill="none" stroke={RED} strokeWidth="4.600" strokeDasharray="2 3" /></>}
        {l.plays === "dhol" && <g data-p="drum">
          {/* it hangs from the neck */}
          <path data-p="strap" fill="none" stroke={INK} strokeWidth="4.800" /><path data-p="strap" fill="none" stroke={RED} strokeWidth="2" />
          <path d="M-17-7Q-4-11.500 17-8.500V8.500Q-4 11.500-17 7Z" fill={WOOD} {...line} /><path d="M-15-6L-10 8-5-9.500 0 9.500 5-9 10 8.500 15-7.500" fill="none" stroke={SALT} strokeWidth="1.400" strokeLinejoin="round" />
          <path d="M-17-7.500V7.500M17-9V9" stroke={INK} strokeWidth="5.600" strokeLinecap="round" /><path d="M-17-7V7M17-8.500V8.500" stroke={SALT} strokeWidth="2.200" strokeLinecap="round" />
        </g>}
        {l.plays !== "pepa" && <>{arm("armA")}{arm("armB")}</>}
        {l.plays === "dhol" && <><path data-p="stick" fill="none" stroke={INK} strokeWidth="4.400" strokeLinecap="round" /><path data-p="stick" fill="none" stroke={LAMP} strokeWidth="1.600" strokeLinecap="round" /></>}
        <g data-p="head">
          <path d="M0-68V-76" stroke={INK} strokeWidth="9.200" /><path d="M0-66V-76" stroke={l.skin} strokeWidth="5" />
          {woman && <circle cx="7" cy="-93" r="6.800" fill={hair} {...line} />}
          <circle cy="-84.500" r="12" fill={hair} {...line} />
          <ellipse cy="-82.500" rx="9.700" ry="9.700" fill={l.skin} />
          <circle cx="-3.900" cy="-84" r="1.600" fill={INK} /><circle cx="3.900" cy="-84" r="1.600" fill={INK} />
          <path d="M-5.800-87.300q2-1.300 3.700-.2M2.100-87.500q1.700-1.100 3.700.2" fill="none" stroke={INK} strokeWidth="1.200" strokeLinecap="round" />
          {l.plays === "pepa" ? <circle cy="-77.500" r="1.500" fill={INK} /> : <path d="M-3.600-78q3.600 4.200 7.200 0z" fill={SALT} stroke={INK} strokeWidth="1.300" strokeLinejoin="round" />}
          {woman && <><path d="M-10.300-83Q-10-94 0-94.500 10-94 10.300-83 7-91 0-91.500-7-91-10.300-83z" fill={hair} /><circle cy="-88.300" r="2" fill={RED} /><path d="M-10.300-79v2.500M10.300-79v2.500" stroke={INK} strokeWidth="4.600" strokeLinecap="round" /><path d="M-10.300-79v2.500M10.300-79v2.500" stroke={LAMP} strokeWidth="2.300" strokeLinecap="round" /><Kopou /></>}
          {!woman && <>
            {/* the gamosa: white cloth, woven in red, tied at one side */}
            <path d="M11-90L21-95 20-88.500 23-83 12-86z" fill={SALT} {...line} strokeWidth="1.900" /><path d="M18.500-93.500L18-89M20.500-87L19-84.500" stroke={RED} strokeWidth="1.800" />
            <path d="M-12.300-86Q0-93.500 12.300-86L12.800-92.500Q0-100-12.800-92.500z" fill={SALT} {...line} strokeWidth="2.100" /><path d="M-10.500-91Q0-96.800 10.500-91" fill="none" stroke={RED} strokeWidth="2.200" strokeDasharray="2.600 2" />
          </>}
          {l.plays === "pepa" && <>
            {/* a pipe of cane, and the horn that opens at its end */}
            <path d="M0-77L11-71" stroke={INK} strokeWidth="5" strokeLinecap="round" /><path d="M1-76.500L11-71" stroke={LAMP} strokeWidth="1.900" strokeLinecap="round" />
            <path d="M9-74Q22-68 25-88L35.500-91Q36-62 18-62.500 11-64 7-69.500z" fill={HORN} {...line} strokeWidth="2.200" /><path d="M13-70.500l-3 5" stroke={LAMP} strokeWidth="2.200" /><path d="M24.500-88.300L36-91.500" stroke={INK} strokeWidth="5" strokeLinecap="round" /><path d="M25-88.400L35.500-91.300" stroke={SALT} strokeWidth="2" strokeLinecap="round" />
          </>}
        </g>
        {l.plays === "pepa" && <>{arm("armA")}{arm("armB")}</>}
      </g>
    </>
  );
});

/** Moves one dancer. `stick`: for the dhol, how far the stick is from the skin, from 0 to 1. `palms`: the backs of the hands rest above the hips and the palms look outwards. */
export function pose(p: Parts, l: Look, j: Joints, hop: number, stick = 1, palms = 0) {
  const b = bones(j, l.plays === "dhol" ? -0.5 : 0.7), { hipY, top } = b, [, kA, fA] = b.la, [, kB, fB] = b.lb, x = j.hip, c = j.chest, waist = hipY - 9, wx = x * 0.7 + c * 0.3;
  set(p, "all", "transform", `translate(0 ${r(-hop)})`); set(p, "shadow", "transform", `scale(${Math.round((1 - Math.min(0.4, hop * 0.012)) * 100) / 100})`);
  // The long skirt hides all but the ankles.
  set(p, "legA", "d", l.silk ? run([fA[0], -14], fA) : run(...b.la)); set(p, "legB", "d", l.silk ? run([fB[0], -14], fB) : run(...b.lb));
  set(p, "feet", "d", `M${r(fA[0] - 3)} ${r(fA[1] + 1)}h4M${r(fB[0] - 1)} ${r(fB[1] + 1)}h4`);
  const fly = j.fly * 3;
  if (l.silk) {
    // The mekhela: a straight skirt to the ankles, that swings from the hips.
    const lA: Point = [Math.min(-11 + x * 0.4, fA[0] - 4) - fly, -7 - j.fay * 0.35], lB: Point = [Math.max(11 + x * 0.4, fB[0] + 4) - fly, -7 - j.fby * 0.35], mid = (lA[0] + lB[0]) / 2;
    set(p, "cloth", "d", `M${r(x - 8)} ${r(waist)}Q${r(x - 13.5)} ${r(hipY + 6)} ${r(lA[0])} ${r(lA[1])}Q${r(mid)} -2 ${r(lB[0])} ${r(lB[1])}Q${r(x + 13.5)} ${r(hipY + 6)} ${r(x + 8)} ${r(waist)}z`);
    set(p, "hem", "d", `M${r(lA[0] + 0.8)} ${r(lA[1] - 3)}Q${r(mid)} -5.500 ${r(lB[0] - 0.8)} ${r(lB[1] - 3)}`);
    set(p, "buds", "d", `M${r(x - 5)} ${r(hipY + 6)}L${r(mid - 6)} -14M${r(x + 7)} ${r(hipY + 6)}L${r(mid + 6)} -14`);
    set(p, "body", "d", `M${r(c - 9.5)} ${r(top)}Q${r(c)} ${r(top - 4)} ${r(c + 9.5)} ${r(top)}L${r(wx + 8)} ${r(waist + 2)}H${r(wx - 8)}z`);
    // The sador goes from the waist over one shoulder, and its end hangs in front like a leaf.
    set(p, "wrap", "d", `M${r(c - 9.8)} ${r(top)}L${r(c - 1.5)} ${r(top - 2)} ${r(wx + 8.5)} ${r(waist - 3)} ${r(wx + 9)} ${r(waist + 4)} ${r(x + 3 - fly * 0.6)} ${r(hipY + 15)} ${r(x - 5 - fly * 0.6)} ${r(hipY + 12)} ${r(wx - 8.5)} ${r(waist + 3)}z`);
    set(p, "wrapEdge", "d", `M${r(c - 1.8)} ${r(top)}L${r(wx + 7)} ${r(waist - 2.5)}M${r(wx + 7.5)} ${r(waist + 4.5)}L${r(x + 2.4 - fly * 0.6)} ${r(hipY + 12.8)} ${r(x - 4.4 - fly * 0.6)} ${r(hipY + 10.4)}`);
    const tx = c - 14 - j.fly * 6, ty = top + 31 - hop;
    set(p, "tail", "d", `M${r(c - 10)} ${r(top)}Q${r(c - 13)} ${r(top + 14)} ${r(tx - 4)} ${r(ty)}l10 2Q${r(c - 7)} ${r(top + 16)} ${r(c - 3)} ${r(top + 2)}z`); set(p, "tailEnd", "d", `M${r(tx - 2.6)} ${r(ty - 2)}l7 1.400`);
  } else {
    // The dhoti: soft cloth round each leg, to the calf.
    const a: Point = [kA[0] - 4 - fly, Math.max(-20, kA[1] + 6)], d: Point = [kB[0] + 4 - fly, Math.max(-20, kB[1] + 6)], lowA = Math.min(-11, fA[1] - 8), lowB = Math.min(-11, fB[1] - 8);
    set(p, "cloth", "d", `M${r(x - 9)} ${r(waist + 4)}L${r(a[0] - 1)} ${r(a[1])} ${r(fA[0] - 5)} ${r(lowA)}Q${r(fA[0])} ${r(lowA + 3)} ${r(fA[0] + 4)} ${r(lowA)}L${r(x)} ${r(hipY + 15)} ${r(fB[0] - 4)} ${r(lowB)}Q${r(fB[0])} ${r(lowB + 3)} ${r(fB[0] + 5)} ${r(lowB)}L${r(d[0] + 1)} ${r(d[1])} ${r(x + 9)} ${r(waist + 4)}z`);
    set(p, "folds", "d", `M${r(x - 2)} ${r(hipY + 8)}L${r(fA[0])} ${r(lowA - 3)}M${r(x + 2)} ${r(hipY + 8)}L${r(fB[0])} ${r(lowB - 3)}`);
    set(p, "body", "d", `M${r(c - 10.5)} ${r(top)}Q${r(c)} ${r(top - 5)} ${r(c + 10.5)} ${r(top)}L${r(wx + 9)} ${r(waist)} ${r(x + 12 - fly)} ${r(hipY + 8)}Q${r(x)} ${r(hipY + 12)} ${r(x - 12 - fly)} ${r(hipY + 8)}L${r(wx - 9)} ${r(waist)}z`);
    set(p, "buttons", "d", `M${r(c)} ${r(top)}L${r(wx)} ${r(top + 12)}`); set(p, "sash", "d", `M${r(x - 7.5)} ${r(hipY - 6)}Q${r(x)} ${r(hipY - 3.5)} ${r(x + 7.5)} ${r(hipY - 6)}M${r(x - 5)} ${r(hipY - 4)}L${r(x - 7 - fly)} ${r(hipY + 7)}`);
  }
  set(p, "head", "transform", `translate(${r(c * 1.25)} ${r(j.dip - j.shrug)}) rotate(${r(j.nod)} 0 -72)`);
  ([["armA", b.a, -1], ["armB", b.b, 1]] as const).forEach(([name, [s, e, h], side]) => {
    const d = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1, sleeve = l.silk ? 0 : 0.55, end: Point = [e[0] + (h[0] - e[0]) * sleeve, e[1] + (h[1] - e[1]) * sleeve];
    const fx = ((h[0] - e[0]) / d) * (1 - palms) + side * 0.75 * palms, fy = ((h[1] - e[1]) / d) * (1 - palms) + 0.65 * palms;
    set(p, name, "d", run(e, h)); set(p, `${name}s`, "d", l.silk ? run(s, [s[0] + (e[0] - s[0]) * 0.8, s[1] + (e[1] - s[1]) * 0.8]) : run(s, e, end)); if (l.silk) set(p, name, "d", run([s[0] + (e[0] - s[0]) * 0.7, s[1] + (e[1] - s[1]) * 0.7], e, h));
    set(p, `${name}h`, "transform", `translate(${r(h[0])} ${r(h[1])})`);
    set(p, `${name}f`, "d", l.plays ? "" : run([h[0] + fx * 2, h[1] + fy * 2], [h[0] + fx * 6, h[1] + fy * 6]));
    if (l.silk) { const q: Point = [h[0] - ((h[0] - e[0]) / d) * 6, h[1] - ((h[1] - e[1]) / d) * 6], nx = -(h[1] - e[1]) / d, ny = (h[0] - e[0]) / d; set(p, `${name}c`, "d", run([q[0] - nx * 2.4, q[1] - ny * 2.4], [q[0] + nx * 2.4, q[1] + ny * 2.4])); }
  });
  if (l.plays === "dhol") {
    set(p, "drum", "transform", `translate(${r(x)} ${r(hipY - 5)}) rotate(5)`); set(p, "strap", "d", `M-15-7L${r(c - x - 5)} ${r(top - hipY + 4)}M15-9L${r(c - x + 5)} ${r(top - hipY + 4)}`);
    const h = b.b[2]; set(p, "stick", "d", run(h, [x + 20 + stick * 7, hipY - 5 - stick * 11]));
  }
}
