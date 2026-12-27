"use client";
// The cheraw picture: a flat yard in the green hills of Mizoram, with mist and a bamboo house. Every clap of the visitor shuts the bamboo poles, and all feet are up.
// One unit is one screen pixel. Everything that moves is moved by hand 60 times a second, in the clock of app/dance/bhangra/crowd.ts.
import { memo, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CHERAW, feetUp, fieldFor, GAP, shut, SNAP_MS } from "@/lib/dance/cheraw";
import Figure, { type Pose } from "../../guide/Figure";
import type { StageProps } from "../game/types";
import { FIRST, flying, useCrowd, type Now, type Scene } from "../bhangra/crowd";
import { clamp, glide, INK, LAMP, partsOf, r, range, RED, REST, SALT, type Joints } from "../bhangra/puppet";
import { Dancer, hold, HOLDERS, LOOKS, pose, Sitter } from "./dancer";
import "./stage.css";

const SKY = "#d3ecdf", LIGHT = "#eaf6e2", MIST = "#f1f8ee", HILLS = ["#8fc3b0", "#5fa587", "#3f8a63"], TREE = "#2f7550", YARD = "#dcae74", YARD_DARK = "#c18f56", GRASS = "#6fa84a", BAMBOO = "#d8cf62", CANE = "#d9a84e", THATCH = "#a8753c", WALL = "#e6c27a";
type Field = ReturnType<typeof fieldFor>;

/** A bamboo house on stilts, about 100 wide, with its posts at 0. */
const House = () => (
  <g stroke={INK} strokeWidth="2.600" strokeLinejoin="round" strokeLinecap="round">
    <path d="M-40 0V-24M-20 0V-24M0 0V-24M20 0V-24M40 0V-24" strokeWidth="6.500" /><path d="M-40 0V-24M-20 0V-24M0 0V-24M20 0V-24M40 0V-24" stroke={CANE} strokeWidth="2.600" /><path d="M-40-3L-20-22M20-3L40-22" strokeWidth="2" />
    <path d="M-38-28H40V-60H-38Z" fill={WALL} /><path d={range(9).map((i) => `M${-34 + i * 8.5}-32l5-5-5-5 5-5-5-5 5-5`).join("")} fill="none" stroke={THATCH} strokeWidth="1.700" />
    <path d="M-10-28V-52H6V-28Z" fill={INK} /><path d="M18-38V-50H31V-38Z" fill={INK} />
    <path d="M-52-24H50V-30H-52Z" fill={CANE} /><path d="M-14-27L-26 0M-4-27L-16 0M-16.500-20h10M-19.500-13h10M-22.500-6h10" strokeWidth="2.200" />
    <path d="M-54-52L-34-88H36L56-52Q1-60-54-52Z" fill={THATCH} /><path d="M-36-78L-42-62M-20-80L-24-62M-3-80V-63M14-80L18-62M31-78L37-62" fill="none" strokeWidth="1.700" /><path d="M-38-88H40" strokeWidth="7" /><path d="M-38-88H40" stroke={CANE} strokeWidth="2.800" />
  </g>
);

/** Everything that stands still. */
const Place = memo(function Place({ l }: { l: Field }) {
  const { w, h, phone, horizon: y, cx } = l, u = phone ? 1 : 1.7, ink = phone ? 2.4 : 3.2, high = Math.min(l.tall * 1.75, y - (phone ? 84 : 30));
  const ridge = (top: number, wide: number, from: number) => { const step = w / wide; return `M-9 ${y + 9}V${r(y - high * top * 0.8)}${range(wide + 1).map((i) => `Q${r((i + 0.5) * step - 9)} ${r(y - high * top * ((i * 7 + from) % 3 === 0 ? 1.22 : (i + from) % 2 ? 1 : 0.62))} ${r((i + 1) * step)} ${r(y - high * top * ((i + from) % 2 ? 0.66 : 0.84))}`).join("")}V${y + 9}Z`; };
  const mist = (at: number, x: number, wide: number) => { const t = 7 * u, yy = y - high * at; return `M${r(x)} ${r(yy + t)}Q${r(x)} ${r(yy)} ${r(x + t)} ${r(yy)}H${r(x + wide * 0.3)}Q${r(x + wide * 0.36)} ${r(yy - t * 1.1)} ${r(x + wide * 0.5)} ${r(yy - t * 0.9)}T${r(x + wide * 0.7)} ${r(yy)}H${r(x + wide - t)}Q${r(x + wide)} ${r(yy)} ${r(x + wide)} ${r(yy + t)}T${r(x + wide - t)} ${r(yy + t * 2)}H${r(x + t)}Q${r(x)} ${r(yy + t * 2)} ${r(x)} ${r(yy + t)}Z`; };
  const base = (s: number) => { const x = s * (l.reach - 9), a = l.near, b = l.away; return `M${r(cx + (x - 4) * a.k)} ${r(a.y)}L${r(cx + (x - 4) * b.k)} ${r(b.y)}H${r(cx + (x + 4) * b.k)}L${r(cx + (x + 4) * a.k)} ${r(a.y)}Q${r(cx + x * a.k)} ${r(a.y + 4 * a.k)} ${r(cx + (x - 4) * a.k)} ${r(a.y)}Z`; };
  return (
    <g>
      <path d={`M-9-9H${w + 9}V${h + 9}H-9Z`} fill={SKY} />
      <circle data-sun="" cx={r(phone ? w * 0.4 : w * 0.52)} cy={r(y - high * 0.86)} r={r(52 * u)} fill={LIGHT} /><circle cx={r(phone ? w * 0.4 : w * 0.52)} cy={r(y - high * 0.86)} r={r(19 * u)} fill={LAMP} stroke={INK} strokeWidth={ink} />
      <g stroke={INK} strokeWidth={ink} strokeLinejoin="round"><path d={ridge(0.72, 3, 1)} fill={HILLS[0]} /></g>
      <path className="ch-mist" d={mist(0.48, -w * 0.1, w * 0.62) + mist(0.56, w * 0.64, w * 0.5)} fill={MIST} />
      <g stroke={INK} strokeWidth={ink} strokeLinejoin="round"><path d={ridge(0.44, 4, 0)} fill={HILLS[1]} /></g>
      <path className="ch-mist" d={mist(0.27, w * 0.24, w * 0.5) + mist(0.22, -w * 0.3, w * 0.42)} fill={MIST} />
      <g stroke={INK} strokeWidth={ink} strokeLinejoin="round"><path d={ridge(0.22, 5, 2)} fill={HILLS[2]} />
        {range(phone ? 8 : 15).map((i) => { const n = phone ? 8 : 15, x = ((i + 0.4) / n) * w, s = (11 + ((i * 5) % 7)) * u; return <path key={i} d={`M${r(x - s)} ${y + 5}Q${r(x - s * 1.3)} ${r(y - s * 0.9)} ${r(x - s * 0.3)} ${r(y - s)}Q${r(x + s * 0.2)} ${r(y - s * 1.8)} ${r(x + s * 0.6)} ${r(y - s * 0.9)}Q${r(x + s * 1.4)} ${r(y - s * 0.6)} ${r(x + s)} ${y + 5}Z`} fill={i % 3 ? TREE : HILLS[2]} strokeWidth={ink * 0.8} />; })}</g>
      <g transform={`translate(${r(phone ? w * 0.82 : w * 0.87)} ${r(y + 5 * u)}) scale(${r((phone ? 1 : 1.75) * Math.min(1, (y - l.free) / (phone ? 92 : 160)) * 100) / 100})`}><House /></g>
      {/* the yard, flat and swept */}
      <path d={`M-9 ${y}H${w + 9}V${h + 9}H-9Z`} fill={GRASS} stroke={INK} strokeWidth={ink} />
      <path d={`M-9 ${r(y + l.tall * 0.16)}Q${r(w * 0.3)} ${r(y + l.tall * 0.02)} ${r(w * 0.6)} ${r(y + l.tall * 0.06)}T${w + 9} ${r(y + l.tall * 0.13)}V${h + 9}H-9Z`} fill={YARD} stroke={INK} strokeWidth={ink * 0.8} />
      <path d={range(phone ? 26 : 54).map((i) => { const d = (i * 0.377) % 1, x = ((i * 0.618) % 1) * w, gy = l.back + d * (h - l.back), s = (0.6 + d * 0.5) * l.k; return `M${r(x)} ${r(gy)}h${r((5 + (i % 4) * 3) * s)}`; }).join("")} stroke={YARD_DARK} strokeWidth={ink} strokeLinecap="round" />
      {/* two thick bases, which run away from us and lie under all the poles */}
      <path d={base(-1) + base(1)} fill={CANE} stroke={INK} strokeWidth={ink} strokeLinejoin="round" />
    </g>
  );
});

/** One long pole of bamboo with its joints, in the units of its pair. */
const Pole = memo(function Pole({ reach, odd }: { reach: number; odd: number }) {
  const from = -reach - 5, to = reach + 5, many = Math.round((to - from) / 25);
  return <><path d={`M${r(from)} 0H${r(to)}`} stroke={INK} strokeWidth="8.600" strokeLinecap="round" /><path d={`M${r(from)} 0H${r(to)}`} stroke={BAMBOO} strokeWidth="4.600" strokeLinecap="round" /><path d={`M${r(from + 2)}-1.200H${r(to - 2)}`} stroke="#eee79a" strokeWidth="1.300" /><path d={range(many).slice(1).map((i) => `M${r(from + (i + odd) * 25)}-3.400v6.800`).join("")} stroke={INK} strokeWidth="1.900" /></>;
});
/** Little lines that fly where wood meets wood. */
const TICKS = "M-9-7L-14-14M0-9V-18M9-7L14-14";

/** Hands on the hips, or in the hands of the dancers beside them. `up`: from 0 to 1, the poles are shut. */
function move(s: Now, i: number, up: number, half: number, left: boolean, right: boolean): Joints {
  const j = { ...REST }, a = s.amp, side = (s.n + (s.claps % 2)) % 2 ? 1 : -1, way = s.still ? 0 : Math.sin(Math.PI * (s.t - 0.5)) * side;
  j.fax = -5.5; j.fbx = 5.5; j.hip = way * 2.6 * a; j.chest = -way * 1.6 * a; j.nod = way * 6 * a; j.fly = way * a; j.dip = s.still ? 0 : (1 - up) * 2.2 * a;
  // In the air one knee comes up more than the other. With little movement both feet are only pulled up.
  if (s.still) { j.fay = j.fby = up * 11; j.dip = up * 2; } else { const k = up * (3 + 3.5 * Math.max(a, 0.5)); if (side > 0) j.fby = k; else j.fay = k; }
  const joined = s.cheer > 0.4 || (a > 0.05 && Math.floor(s.n / 8) % 2 === 1), high = s.held >= 0 ? 90 : s.cheer > 0.4 ? 58 + up * 8 : 47 + up * 5;
  Object.assign(j, { ax: -11 + j.hip, ay: 46, bx: 11 + j.hip, by: 46 });
  if (joined || s.held >= 0) { if (left) Object.assign(j, { ax: -half, ay: high }); else if (s.held >= 0) Object.assign(j, { ax: -20, ay: 91 }); if (right) Object.assign(j, { bx: half, by: high }); else if (s.held >= 0) Object.assign(j, { bx: 20, by: 91 }); }
  return j;
}

/** The poles need the beats that are still to come, so that they can start to close in time. */
const sceneFor = (cues: StageProps["cues"]) => function build(root: SVGSVGElement, layout: () => Field): Scene {
  const all = (what: string) => [...root.querySelectorAll<SVGGElement>(`[data-${what}]`)], byRow = (what: string) => range(3).map((i) => all(what).filter((e) => e.getAttribute(`data-${what}`) === `${i}`));
  const nodes = LOOKS.map((_, i) => root.querySelector<SVGGElement>(`[data-dancer="${i}"]`)!), parts = nodes.map(partsOf), joints = nodes.map(() => ({ ...REST })), poles = byRow("pole"), sitters = byRow("sitter"), hands = sitters.map((two) => two.map(partsOf)), ticks = byRow("ticks"), sun = root.querySelector("[data-sun]")!;
  const leaves = flying([...root.querySelectorAll<SVGElement>("[data-leaf]")], 7, 1200), here = [1, 0, 0]; let met = 1e9;
  return {
    cue(c, s) { if (c.is === "clear") here.fill(0, 1); if (c.is !== "clap" || s.still) return; const { w, h, cx, reach, k } = layout(); leaves.toss(c.at, c.x ?? cx + reach * k * (((s.claps * 0.618) % 1) * 1.6 - 0.8), c.y ?? h * 0.86, w, h); },
    frame(s) {
      const l = layout(), { w, h } = l, filled = (s.count - CHERAW.start) / (CHERAW.full - CHERAW.start);
      // How far shut: from the beat that is near, and from the last clap of the visitor.
      const own = s.still ? (s.mine < 380 ? 1 : 0) : shut(s.mine - SNAP_MS, SNAP_MS); let beat = 0, since = Infinity;
      for (let i = cues.beats.length - 1; i >= 0 && i >= cues.beats.length - 4; i--) { const b = cues.beats[i], ms = s.now - b.at; if (!b.clap) continue; beat = Math.max(beat, s.still ? (b.n % 4 === 0 && ms >= 0 && ms < 420 ? 1 : 0) : shut(ms)); if (ms >= 0) since = Math.min(since, ms); }
      const closed = Math.max(own, beat), up = feetUp(closed); met = Math.min(since, s.mine >= SNAP_MS ? s.mine - SNAP_MS : Infinity);
      // Shut poles spring up from the bases, higher for a clap. The feet are always above them.
      const spring = s.still ? 0 : closed * Math.sin(Math.PI * clamp(met / 210)) * (s.mine < 300 ? 5 : 2), half = GAP * (1 - closed) + 3.7 * closed;
      const hop = s.still ? 0 : up * (11 + filled * 3) + Math.sin(Math.PI * clamp(s.mine / 330)) * (5 + filled * 3) + (s.held < 0 ? 0 : Math.sin(Math.PI * clamp(s.held / 600)) * 20);
      l.pairs.forEach((pair, n) => {
        const on = s.count > pair.after; here[n] = s.still ? +on : here[n] + ((on ? 1 : 0) - here[n]) * s.toward(on ? 6 : 20); if (on && here[n] > 0.995) here[n] = 1;
        // A new pair is carried in from the left. Someone sits down at the other end.
        const show = here[n] > 0.02 && on ? "visible" : "hidden", x = -(1 - here[n]) * (l.cx + (l.reach + 50) * pair.k), scale = Math.round(pair.k * 1000) / 1000;
        poles[n].forEach((el, i) => { el.setAttribute("visibility", show); el.setAttribute("transform", `translate(${r(l.cx + x)} ${r(pair.y + ((i ? half : -half) - spring) * pair.k)}) scale(${scale})`); });
        sitters[n].forEach((el, i) => { el.setAttribute("visibility", show); el.setAttribute("transform", i ? `translate(${r(l.cx + l.reach * pair.k + (1 - here[n]) * (w - l.cx))} ${r(pair.y)}) scale(${-scale} ${scale})` : `translate(${r(l.cx - l.reach * pair.k + x)} ${r(pair.y)}) scale(${scale})`); hold(hands[n][i], half, spring); });
        const glow = on && here[n] === 1 && closed > 0 ? clamp(1.2 - met / 230) : 0, mine = s.mine < 330;
        ticks[n].forEach((el) => { el.setAttribute("opacity", String(Math.round(glow * (mine ? 1 : 0.55) * 100) / 100)); el.setAttribute("transform", `translate(${r(Number(el.dataset.x) * pair.k + l.cx)} ${r(pair.y)}) scale(${Math.round(pair.k * (s.still ? 1.1 : (mine ? 0.8 : 0.6) + clamp(met / 230) * (mine ? 0.9 : 0.5)) * 100) / 100})`); });
      });
      nodes.forEach((node, i) => {
        const there = i < s.count; node.setAttribute("visibility", there ? "visible" : "hidden");
        if (!there) return;
        const at = l.spots[i], p = s.came(i), left = at.x < l.cx - 1 || (Math.abs(at.x - l.cx) < 2 && i % 2 === 0), from = left ? -40 : w + 40, near = 1 - (1 - p) ** 2, [row, place] = l.order[i];
        const beside = (d: number) => { const o = l.order.findIndex((q) => q[0] === row && q[1] === place + d); return o >= 0 && o < s.count && s.came(o) === 1 && p === 1; };
        const j = move(s, i, up, l.gap / 2 - 3, beside(-1), beside(1)); let high = hop;
        // Whoever comes in jumps over the poles, whatever they do.
        if (p < 1) { const step = Math.sin(s.now / 60); Object.assign(j, { fay: Math.max(0, step) * 9, fby: Math.max(0, -step) * 9, fly: left ? -1 : 1 }); high = Math.max(hop, 13 + Math.abs(step) * 6); }
        glide(joints[i], j, s.still ? 1 : s.toward(20));
        // A knee must be up as soon as the poles are shut, so the feet do not glide.
        if (p === 1) { joints[i].fay = j.fay; joints[i].fby = j.fby; }
        node.setAttribute("transform", `translate(${r(from + (at.x - from) * near)} ${r(at.y)}) scale(${Math.round(at.k * LOOKS[i].size * 1000) / 1000})`);
        pose(parts[i], LOOKS[i], joints[i], high);
      });
      sun.setAttribute("opacity", String(Math.round((0.4 + s.light * 0.6) * 100) / 100)); leaves.frame(s.now, h, w > 700 ? 1.9 : 1.3);
    },
  };
};

export default function Stage({ who, phase, talking, label, cues, start, onTap }: StageProps) {
  const svg = useRef<SVGSVGElement>(null), [size, setSize] = useState(FIRST), l = useMemo(() => fieldFor(size.w, size.h), [size]), [build] = useState(() => sceneFor(cues));
  useLayoutEffect(() => {
    const el = svg.current!;
    const measure = () => { const w = el.clientWidth, h = el.clientHeight; if (w > 0 && h > 0) setSize((s) => (s.w === w && s.h === h ? s : { w, h })); };
    measure(); el.dataset.ready = "yes";
    const watch = new ResizeObserver(measure); watch.observe(el);
    return () => watch.disconnect();
  }, []);
  useCrowd(svg, cues, start, l, build);
  const party = phase === "finale" || phase === "full", open = phase !== "waiting" && phase !== "done";
  const guide: Pose = phase === "dance" || party ? "clap" : phase === "invite" ? "wave" : "rest", k = r((l.tall / 120) * (l.phone ? 0.88 : 1.02) * 10) / 10;
  const tap = (e: React.PointerEvent) => { if (e.button || !open) return; const b = svg.current!.getBoundingClientRect(); onTap({ x: e.clientX - b.left, y: e.clientY - b.top }); };
  return (
    <svg ref={svg} className="ch-stage" viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label} data-game={open} onPointerDown={tap}>
      <g aria-hidden="true">
        <Place l={l} />
        {/* each pair with its people, from the back to the front */}
        {[2, 1, 0].map((n) => (
          <g key={n}>
            {[0, 1].map((i) => <g key={i} data-pole={n} visibility="hidden" fill="none"><Pole reach={l.reach} odd={((n * 2 + i) * 0.37) % 1 - 0.5} /></g>)}
            {[0, 1].map((i) => <g key={i} data-sitter={n} visibility="hidden"><Sitter look={HOLDERS[n][i as 0 | 1]} /></g>)}
            {[-1, 1].map((side) => <g key={side} data-ticks={n} data-x={r(side * (l.reach - 13))} opacity="0" fill="none" strokeLinecap="round"><path d={TICKS} stroke={INK} strokeWidth="6" /><path d={TICKS} stroke={SALT} strokeWidth="2.800" /></g>)}
            {l.order.map(([row], i) => row === n && <g key={i} data-dancer={i} visibility="hidden"><Dancer look={LOOKS[i]} /></g>)}
          </g>
        ))}
        {range(35).map((i) => <path key={i} data-leaf="" opacity="0" d="M0-8Q4-1 0 8-4-1 0-8ZM0-5V5" fill={[HILLS[1], LAMP, "#a9c95a"][i % 3]} stroke={INK} strokeWidth="1.200" />)}
        {party && range(28).map((i) => <path key={i} className="ch-fall" d="M0-8Q4-1 0 8-4-1 0-8Z" fill={["#a9c95a", LAMP, RED, SALT][i % 4]} stroke={INK} strokeWidth="1.200" style={{ ["--x" as string]: `${r(((i * 61) % 100) / 100 * l.w)}px`, ["--y" as string]: `${r(l.h * (0.75 + (i % 5) * 0.06))}px`, animationDelay: `${(i % 9) * 0.15}s` }} />)}
        <g transform={`translate(${r(l.phone ? 26 : Math.max(50, l.cx - (l.reach + 78) * l.k))} ${l.h - (l.phone ? 5 : 16)})`}><ellipse rx={r(25 * k)} ry={r(4.5 * k)} fill={INK} opacity=".4" /><g transform={`scale(${k})`}><Figure who={who} pose={guide} talking={talking} /></g></g>
      </g>
    </svg>
  );
}
