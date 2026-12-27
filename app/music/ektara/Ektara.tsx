"use client";
// The ektara, drawn after photographs: a wooden bowl with a skin below, one bamboo split into two strips, and one string between them.
// One unit is one screen pixel. The ektara is drawn in its own units, with the middle of the bowl's mouth at 0 0.
import { memo, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import { EKTARA_NOTES } from "@/lib/music/ektara";
import Figure, { type Pose } from "../../guide/Figure";
import type { Phase, PictureProps } from "../game/types";
import "./ektara.css";

const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", LAMP = "#ffc83d", PEACH = "#ffd9a0";
const TEAL = "#1c7f79", RAY = "#187069", DEEP = "#0f5553", MAT = "#7a2146", PLUM = "#5c1a3c", BLOCK = "#e2a078";
const BAMBOO = "#eebf62", JOINT = "#b87a2c", WOOD = "#b8562f", GRAIN = "#8f3a24";

type Note = keyof typeof EKTARA_NOTES;
const NOTES: Note[] = ["pa", "ga", "sa"];
/** Each note's own place on the string, from the top: [from, to, where it is plucked]. The lowest note is lowest. */
const ZONE: Record<Note, [number, number, number]> = { pa: [-296, -188, -226], ga: [-188, -92, -140], sa: [-92, 98, -52] };
const COLOUR: Record<Note, string> = { sa: SEA, ga: SALT, pa: LAMP };
/** The string runs from the bamboo down into the bowl. */
const TOP = -262, END = 9;
const PLATE = { sign: -104, name: -116 };
const FIRST = { w: 1440, h: 620 };
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const r1 = (n: number) => Math.round(n * 10) / 10;

type Layout = ReturnType<typeof layoutFor>;
function layoutFor(w: number, h: number, phase: Phase) {
  const phone = w <= 700, wide = w > 1000, copying = ["speak", "show", "turn", "answer", "spoke", "yours"].includes(phase);
  const top = phone ? (phase === "waiting" ? 156 : 84) : wide ? 26 : 150;
  const foot = (phone ? 8 : 26) + (copying ? (phone ? 56 : wide ? 84 : 78) : 0), k = Math.min((w * (phone ? 0.43 : 0.4)) / 150, (h - top - foot) / 404, 1.6);
  const x = w * (phone ? 0.44 : wide ? 0.56 : 0.5), y = h - foot - 105 * k, u = phone ? 1 : wide ? 1.7 : 1.4;
  // The guide stands beside it, on the mat.
  const under = phone ? (phase === "waiting" ? 160 : 112) : 160, feet = y + 101 * k, gk = Math.min(phone ? 1.35 : wide ? 2.6 : 2, (feet - under) / 124);
  const guide = { x: wide ? Math.max(130, x - 330 * k) : w * (phone ? 0.81 : 0.8), y: wide ? h - 34 : feet, k: gk };
  return { w, h, phone, wide, copying, line: phone ? 2.4 : 3.6, x, y, k, u, mat: y + 62 * k, guide };
}

/** One side of the bamboo. `b`: how far it is squeezed, 0 to 1. */
const side = (b: number, s: number) => [[50, 34], [60 - 44 * b, -78], [36 - 26 * b, -186], [7, TOP + 14 + 6 * b]].map(([x, y]) => [x * s, y]);
const along = (p: number[][], t: number) => [0, 1].map((i) => (1 - t) ** 3 * p[0][i] + 3 * (1 - t) ** 2 * t * p[1][i] + 3 * (1 - t) * t * t * p[2][i] + t ** 3 * p[3][i]);
const bent = (b: number) => [1, -1].map((s) => { const p = side(b, s); return `M${p[0].map(r1)}C${p.slice(1).map((q) => q.map(r1).join(" ")).join(" ")}`; }).join("");
const joints = (b: number) => [1, -1].flatMap((s) => [0.3, 0.52, 0.76].map((t) => { const p = side(b, s), [x, y] = along(p, t), [x2, y2] = along(p, t + 0.02), a = Math.atan2(y2 - y, x2 - x); return `M${r1(x - 5 * Math.sin(a))} ${r1(y + 5 * Math.cos(a))}L${r1(x + 5 * Math.sin(a))} ${r1(y - 5 * Math.cos(a))}`; })).join("");
/** Where the outside of the bamboo is, this high up. */
const outside = (b: number, y: number) => { const p = side(b, 1); let t = 0; while (t < 1 && along(p, t)[1] > y) t += 0.04; return along(p, t)[0] + 7; };
/** The string, pulled `a` to the side where it was plucked. */
const string = (a: number, at: number, b: number, waves = 0) => {
  const top = TOP + 6 * b, peak = (at - top) / (END - top), n = 18;
  return range(n + 1).map((i) => { const u = i / n, f = Math.sin((Math.PI / 2) * (u < peak ? u / peak : (1 - u) / (1 - peak))); return `${i ? "L" : "M"}${r1(a * f + waves * f * Math.sin(u * 15))} ${r1(top + (END - top) * u)}`; }).join("");
};
const REST = { bamboo: bent(0), joints: joints(0), string: string(0, -140, 0) };

const Bowl = memo(function Bowl() {
  const lace = range(12).map((i) => { const u = -1 + (2 * i) / 11, x = 55 * u, y = 66 + 13 * Math.sqrt(1 - u * u); return `M${r1(x * 1.03)} ${r1(y - 19)}L${r1(x + (i % 2 ? 3 : -3))} ${r1(y + 5)}`; }).join("");
  return (
    <g stroke={INK} strokeWidth="3.6" strokeLinejoin="round">
      <path d="M-46 0C-52 20-62 44-57 68Q-54 90 0 92Q54 90 57 68C62 44 52 20 46 0A46 13 0 0 1-46 0Z" fill={WOOD} />
      <path d="M39 12Q50 38 47 62L56 62Q60 40 46 6Z" fill={GRAIN} stroke="none" />
      {/* a painted band */}
      <path d="M-50 17A50 14 0 0 0 50 17L53 29A53 14 0 0 1-53 29Z" fill={RED} strokeWidth="2.6" />
      {range(7).map((i) => { const u = -0.78 + i * 0.26; return <circle key={i} cx={r1(51 * u)} cy={r1(23 + 14 * Math.sqrt(1 - u * u))} r="3" fill={PEACH} stroke="none" />; })}
      {/* the skin, laced on from below */}
      <path d="M-58 61A58 14 0 0 0 58 61L56 74Q52 91 0 93Q-52 91-56 74Z" fill={SALT} />
      <path d={lace} fill="none" stroke={GRAIN} strokeWidth="2.6" strokeLinecap="round" />
    </g>
  );
});
const Neck = memo(function Neck() {
  return (
    <g stroke={INK} strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round">
      {/* the peg goes through the bamboo and holds the string */}
      <path d="M-24-276H34" strokeWidth="11" /><path d="M-24-276H34" stroke={GRAIN} strokeWidth="5" />
      <path d="M32-286q14-3 14 10t-14 10q-5-10 0-20z" fill={RED} />
      <path d="M-13-292Q0-297 13-292L14-250Q0-242-14-250Z" fill={BAMBOO} /><ellipse cy="-292" rx="13" ry="4" fill={JOINT} strokeWidth="2.6" />
      <path d="M-14-254Q0-246 14-254" fill="none" stroke={RED} strokeWidth="6" /><path d="M-14-259Q0-251 14-259M-14-249Q0-241 14-249" fill="none" strokeWidth="2" />
      <path d="M-13-252q-12 8-9 24M-13-252q-5 10-1 20" fill="none" stroke={INK} strokeWidth="6" /><path d="M-13-252q-12 8-9 24M-13-252q-5 10-1 20" fill="none" stroke={RED} strokeWidth="2.6" />
      <path d="M-5-276h10" stroke={SALT} strokeWidth="3" /><circle cy="-263" r="2.4" fill={INK} strokeWidth="0" />
    </g>
  );
});
const Cushion = memo(function Cushion() {
  const stripes = range(13).map((i) => { const a = ((8 + i * 13.7) * Math.PI) / 180; return `M${r1(69 * Math.cos(a))} ${r1(84 + 13 * Math.sin(a))}L${r1(71 * Math.cos(a + 0.05))} ${r1(86 + 18 * Math.sin(a))}`; }).join("");
  return <g stroke={INK} strokeWidth="3.4"><ellipse cy="84" rx="73" ry="20" fill={RED} /><path d={stripes} stroke={PEACH} strokeWidth="5" /><ellipse cy="80" rx="62" ry="13" fill={PLUM} /></g>;
});

/** A village in Bengal: a mud house with a curved thatched roof, palms and a pond. It turns to lamp light when the visitor has done it. */
const Back = memo(function Back({ l, lit }: { l: Layout; lit: boolean }) {
  const { w, h, x, y, mat, k, u, line, wide, phone } = l, far = Math.hypot(w, h), n = 32, shore = mat - (phone ? 66 : 88) * u, sunY = y - 150 * k, R = (phone ? 128 : 168) * k;
  const c = lit ? { sky: "#a8472f", ray: "#8f3527", sun: LAMP, ring: RED, land: "#6e2a2c", wall: "#d9763f", roof: "#7a2f28", pond: "#e8934a", wave: PEACH } : { sky: TEAL, ray: RAY, sun: DEEP, ring: TEAL, land: "#0f5553", wall: "#3b9a8e", roof: "#134a4c", pond: "#2f9c92", wave: SEA };
  const ray = (i: number) => { const a = (i / n) * Math.PI * 2, b = ((i + 0.5) / n) * Math.PI * 2; return `M0 0L${r1(far * Math.cos(a))} ${r1(far * Math.sin(a))} ${r1(far * Math.cos(b))} ${r1(far * Math.sin(b))}Z`; };
  const palm = (px: number, s: number, lean: number) => (
    <g key={px} transform={`translate(${r1(px)} ${r1(shore + 8 * u)}) scale(${s})`} stroke={INK} strokeWidth={line / s} strokeLinejoin="round">
      <path d={`M-6 0Q${lean * 0.2 - 4} -70 ${lean - 3} -128L${lean + 4} -128Q${lean * 0.3 + 6} -70 7 0Z`} fill={c.roof} />
      <g transform={`translate(${lean} -130)`} fill={c.land}>{[-168, -140, -40, -12, 22, 158, -95].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0Q26-20 58 3Q46 1 43 8Q36 1 31 9Q25 2 18 9Q12 3 0 0Z" />)}</g>
    </g>
  );
  const hx = wide ? w * 0.83 : phone ? w * 0.13 : w * 0.17, lotus = (px: number, py: number, s: number) => <g key={px} transform={`translate(${r1(px)} ${r1(py)}) scale(${s})`} stroke={INK} strokeWidth="2.2" strokeLinejoin="round"><path d="M-30 5A15 5 0 1 1-13 9L-20 5Z" fill={c.land} /><path d="M0 6Q-15 3-13-8Q-6-6 0 6Q-9-8 0-17Q9-8 0 6Q6-6 13-8Q15 3 0 6Z" fill={lit ? SALT : "#e98aa0"} /></g>;
  return (
    <>
      <path d={`M-9-9H${w + 9}V${h + 9}H-9Z`} fill={c.sky} />
      <g transform={`translate(${r1(x)} ${r1(sunY)})`}><g className={lit ? "ek-turn" : undefined}><path d={range(n).map(ray).join("")} fill={c.ray} /></g><circle r={r1(R)} fill={c.sun} stroke={INK} strokeWidth={line} /><circle r={r1(R * 0.89)} fill="none" stroke={c.ring} strokeWidth={line * 1.4} /></g>
      {wide ? [palm(w * 0.7, 1.9, 24), palm(w * 0.95, 1.6, -22), palm(w * 0.06, 1.7, 20)] : [palm(w * 0.93, u, -16), palm(w * 0.7, 0.8 * u, 12)]}
      <path d={`M-9 ${r1(shore)}Q${r1(w * 0.25)} ${r1(shore - 12 * u)} ${r1(w * 0.5)} ${r1(shore)}T${w + 9} ${r1(shore - 3 * u)}V${h}H-9Z`} fill={c.land} stroke={INK} strokeWidth={line} />
      <g transform={`translate(${r1(hx)} ${r1(shore + 14 * u)}) scale(${u * (wide ? 1.15 : 1)})`} stroke={INK} strokeWidth={line / u} strokeLinejoin="round">
        <path d="M-40-46H40V0H-40Z" fill={c.wall} /><path d="M-10 0V-29Q0-36 10-29V0Z" fill={INK} /><path d="M20-30h11v11H20z" fill={INK} /><path d="M-40-6H-10M10-6H40" stroke={c.wave} strokeWidth="2" strokeDasharray="4 4" />
        <path d="M-56-38Q-46-82 0-86Q46-82 56-38Q28-56 0-56T-56-38Z" fill={c.roof} /><path d="M-34-52L-26-72M-15-57L-11-79M15-57L11-79M34-52L26-72" fill="none" strokeWidth="1.6" stroke={c.wave} opacity=".6" />
      </g>
      <path d={`M-9 ${r1(shore + 26 * u)}Q${r1(w * 0.3)} ${r1(shore + 15 * u)} ${r1(w * 0.6)} ${r1(shore + 22 * u)}T${w + 9} ${r1(shore + 18 * u)}V${h}H-9Z`} fill={c.pond} stroke={INK} strokeWidth={line} />
      <path d={[[0.03, 38], [0.2, 50], [0.62, 36], [0.86, 44], [0.7, 56]].map(([a, b]) => `M${r1(w * a)} ${r1(shore + b * u)}q${8 * u}-${4 * u} ${16 * u} 0t${16 * u} 0`).join("")} fill="none" stroke={c.wave} strokeWidth={line * 0.8} strokeLinecap="round" />
      {wide ? [lotus(w * 0.3, shore + 52 * u, 1.7), lotus(w * 0.76, shore + 46 * u, 1.9), lotus(w * 0.9, shore + 62 * u, 1.5)] : [lotus(w * 0.12, shore + 46 * u, u), lotus(w * 0.66, shore + 48 * u, 0.9 * u)]}
      {/* the mat, with a woven edge */}
      <path d={`M-9 ${r1(mat)}H${w + 9}V${h + 9}H-9Z`} fill={MAT} stroke={INK} strokeWidth={line} />
      <path d={`M-9 ${r1(mat + 8 * u)}H${w + 9}`} stroke={PEACH} strokeWidth={7 * u} /><path d={`M-9 ${r1(mat + 4.5 * u)}H${w + 9}M-9 ${r1(mat + 11.5 * u)}H${w + 9}`} stroke={INK} strokeWidth={line * 0.7} />
      <path d={`M0 ${r1(mat + 11 * u)}${range(Math.ceil(w / (14 * u)) + 1).map(() => `l${7 * u} ${-6 * u} ${7 * u} ${6 * u}`).join("")}`} fill="none" stroke={RED} strokeWidth={line * 0.8} />
    </>
  );
});

/** A small sign beside each place: how close the two strips are for this note, and later its name. */
function Plate({ note, name }: { note: Note; name?: string }) {
  const [, , y] = ZONE[note], q = 9 - EKTARA_NOTES[note].squeeze * 7, half = name ? 42 : 21;
  return (
    <g transform={`translate(${name ? PLATE.name : PLATE.sign} ${y})`}><g data-plate={note} className="ek-plate">
      <path d={`M${half} 0H${half + 16}`} stroke={INK} strokeWidth="3" strokeDasharray="2 6" strokeLinecap="round" />
      <rect x={-half} y="-21" width={half * 2} height="42" rx="10" fill={COLOUR[note]} stroke={INK} strokeWidth="3.4" />
      <g transform={`translate(${name ? -24 : 0} 0)`} fill="none" stroke={INK} strokeLinecap="round"><path d={`M-10 14Q${-q - 1.5} 0-3-14M10 14Q${q + 1.5} 0 3-14`} strokeWidth="3.6" /><path d="M0-12V14" strokeWidth="1.6" /></g>
      {name && <text x="13" dy=".35em" textAnchor="middle" fontSize="25" fontWeight="800" fill={INK}>{name}</text>}
    </g></g>
  );
}

const POOL = 6;
const POSE: Partial<Record<Phase, Pose>> = { origin: "lamp", player: "show", show: "show", spoke: "clap", done: "wave" };
export default function Ektara({ ref, who, phase, lit, talking, label, names, named, onTouch }: PictureProps) {
  const root = useRef<HTMLDivElement>(null), next = useRef(0), move = useRef({ b: 0, speed: 0, to: 0, at: -140, since: 0, last: 0, note: "pa" as Note, frame: 0 }), rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [size, setSize] = useState(FIRST), l = useMemo(() => layoutFor(size.w, size.h, phase), [size, phase]);
  useLayoutEffect(() => {
    const el = root.current!;
    const measure = () => { const w = el.clientWidth, h = el.clientHeight; if (w > 0 && h > 0) setSize((s) => (s.w === w && s.h === h ? s : { w, h })); };
    measure(); el.dataset.ready = "yes";
    const watch = new ResizeObserver(measure); watch.observe(el);
    return () => watch.disconnect();
  }, []);
  useEffect(() => { const m = move.current; return () => { cancelAnimationFrame(m.frame); m.frame = 0; clearTimeout(rest.current); }; }, []);

  /** Bends the bamboo and swings the string, straight on the page. */
  function draw(calm: boolean, now: number) {
    const el = root.current, m = move.current; if (!el) return;
    const set = (what: string, d: string) => el.querySelectorAll(`[data-ek=${what}]`).forEach((p) => p.setAttribute("d", d));
    const t = (now - m.since) / 1000, swing = calm ? 0 : 10 * Math.exp(-t / 0.24), slack = calm ? 0 : m.b * 3 * Math.exp(-t / 0.4);
    set("bamboo", bent(m.b)); set("joints", joints(m.b)); set("string", string(swing * Math.cos(t * 95), m.at, m.b, slack * Math.sin(t * 60)));
    const wide = swing * 0.9, blur = el.querySelector("[data-ek=blur]")!;
    blur.setAttribute("d", wide < 0.6 ? "" : `${string(wide, m.at, m.b)}${string(-wide, m.at, m.b).slice(1).split("L").reverse().map((p) => `L${p}`).join("")}Z`);
    el.querySelector<SVGGElement>("[data-ek=neck]")!.setAttribute("transform", `translate(0 ${r1(6 * m.b)})`);
    const out = outside(m.b, m.at) + 4;
    el.querySelectorAll<SVGGElement>("[data-pinch]").forEach((g, i) => { const s = i ? -1 : 1; g.setAttribute("transform", `translate(${r1(s * out)} ${m.at}) scale(${s} 1)`); g.setAttribute("opacity", `${r1(Math.min(1, Math.max(0, m.b * 2.4)))}`); });
  }
  function run(now: number) {
    const m = move.current; let left = Math.min(0.05, Math.max(0.001, (now - m.last) / 1000)); m.last = now;
    for (; left > 0; left -= 0.008) { const d = Math.min(0.008, left); m.speed += ((m.to - m.b) * 620 - m.speed * 27) * d; m.b += m.speed * d; }
    const still = now - m.since > 1500 && Math.abs(m.b - m.to) < 0.004 && Math.abs(m.speed) < 0.02; if (still) { m.b = m.to; m.speed = 0; }
    draw(false, now); m.frame = still ? 0 : requestAnimationFrame(run);
  }
  useImperativeHandle(ref, () => ({
    strike(part, at) {
      const el = root.current, note = part as Note, m = move.current; if (!el) return;
      const [from, to, own] = ZONE[note], y = at ? Math.min(Math.max((at.y - l.y) / l.k, from + 8, -246), to - 8, -18) : own, now = performance.now(), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      Object.assign(m, { note, at: r1(y), to: EKTARA_NOTES[note].squeeze, since: now }); if (!m.frame) m.last = now;
      el.dataset.note = note; clearTimeout(rest.current);
      // The hand lets go, and the bamboo springs open.
      rest.current = setTimeout(() => { delete el.dataset.note; m.to = 0; if (calm) { m.b = 0; draw(true, performance.now()); } }, 720);
      if (calm) { m.b = m.to; draw(true, now); } else if (!m.frame) m.frame = requestAnimationFrame(run);
      const rings = el.querySelectorAll<SVGElement>("[data-ring]"), i = (next.current = (next.current + 2) % POOL);
      [0, 1].forEach((j) => { const r = rings[i + j], spot = `translate(0px, ${m.at}px)`; r.setAttribute("stroke", COLOUR[note]);
        r.animate(calm ? [{ opacity: 0.9, transform: `${spot} scale(${1.2 + j * 0.4})` }, { opacity: 0, transform: `${spot} scale(${1.2 + j * 0.4})` }] : [{ opacity: 1, transform: `${spot} scale(.3)` }, { opacity: 0.8, offset: 0.5 }, { opacity: 0, transform: `${spot} scale(${2.6 - j * 0.5})` }], { duration: calm ? 450 : 720, delay: j * 90, easing: calm ? "linear" : "cubic-bezier(.15,.65,.4,1)", fill: "none" }); });
      if (!calm) el.querySelector(`[data-plate=${note}]`)?.animate([{ transform: "none" }, { transform: "scale(1.2)", offset: 0.2 }, { transform: "none" }], { duration: 320, easing: "ease-out" });
    },
  }));

  const { guide } = l, wide = 164;
  return (
    <div ref={root} className="ek-scene" data-strip={l.copying}>
      <svg viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label}>
        <Back l={l} lit={lit} />
        <g transform={`translate(${r1(l.x)} ${r1(l.y)}) scale(${r1(l.k * 100) / 100})`} fill="none" strokeWidth={l.phone ? 5 : 8}>{range(POOL).map((i) => <circle key={i} data-ring r="50" vectorEffect="non-scaling-stroke" opacity="0" />)}</g>
        <g transform={`translate(${r1(guide.x)} ${r1(guide.y)}) scale(${r1(guide.k * 100) / 100})`}><ellipse rx="27" ry="4" fill={INK} /><g className="ek-guide"><Figure who={who} pose={lit && phase === "yours" ? "clap" : POSE[phase]} talking={talking} /></g></g>
        <g transform={`translate(${r1(l.x)} ${r1(l.y)}) scale(${r1(l.k * 100) / 100})`}><g className={phase === "spoke" ? "ek-joy" : undefined}>
          <Cushion />
          <ellipse rx="46" ry="13" fill={PLUM} stroke={INK} strokeWidth="3.6" />
          <g className="ek-string"><path data-ek="blur" fill={SALT} opacity=".45" /><path data-ek="string" d={REST.string} fill="none" stroke={INK} strokeWidth="6.4" strokeLinejoin="round" /><path data-ek="string" className="ek-wire" d={REST.string} fill="none" strokeWidth="2.8" strokeLinejoin="round" /></g>
          <Bowl />
          <g fill="none" strokeLinecap="round"><path data-ek="bamboo" d={REST.bamboo} stroke={INK} strokeWidth="17" /><path data-ek="bamboo" d={REST.bamboo} stroke={BAMBOO} strokeWidth="10.4" /><path data-ek="joints" d={REST.joints} stroke={JOINT} strokeWidth="3.4" /></g>
          {/* cord that ties the bamboo to the bowl */}
          {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 50} 26)`} stroke={INK} strokeLinecap="round"><path d="M-10-5L10-3M-10 3L10 5" strokeWidth="7.6" /><path d="M-10-5L10-3M-10 3L10 5" stroke={BLOCK} strokeWidth="3.6" /></g>)}
          <g data-ek="neck"><Neck /></g>
          {[0, 1].map((i) => <g key={i} data-pinch opacity="0"><path d="M2 0L18-12V-5H32V5H18V12Z" fill={RED} stroke={INK} strokeWidth="3" strokeLinejoin="round" /></g>)}
          {NOTES.map((n) => <Plate key={n} note={n} name={named ? names[n] : undefined} />)}
        </g></g>
      </svg>
      {NOTES.map((n) => { const [from, to, own] = ZONE[n]; return (
        <button key={n} type="button" className="ek-touch" data-part={n} aria-label={names[n]} style={{ left: r1(l.x - wide * l.k), top: r1(l.y + from * l.k), width: r1((wide + 84) * l.k), height: r1((to - from) * l.k) }}
          onPointerDown={(e) => { if (e.button !== 0) return; const box = root.current!.getBoundingClientRect(); onTouch(n, { x: e.clientX - box.left, y: e.clientY - box.top }); }}
          onClick={(e) => { if (e.detail === 0) onTouch(n, { x: l.x, y: l.y + own * l.k }); }} onContextMenu={(e) => e.preventDefault()} />); })}
    </div>
  );
}
