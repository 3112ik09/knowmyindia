"use client";
// The Taj Mahal picture. Play.tsx says which moment it is, this file draws it.
// The real Taj is always white, far away, straight and whole. Only the clay model on the guide's table leans, falls and breaks.
import { memo, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Lean } from "@/lib/stories/taj-mahal";
import Figure from "../../guide/Figure";
import type { Phase, SceneProps } from "./scene-types";
import "./scene.css";

const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", LAMP = "#ffc83d", PEACH = "#ffd9a0", PLUM = "#6b1d3f", WINE = "#8f2a48", RED = "#e5432d", GREEN = "#2b8073", LEAF = "#1f5f5c";
/** Before the first measure. */
const FIRST = { w: 1440, h: 640 };
const round = (n: number) => Math.round(n * 10) / 10;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

type Paint = { wall: string; shade: string; dome: string; hole: string; trim: string };
const MARBLE: Paint = { wall: SALT, shade: "#e3d3c4", dome: SALT, hole: PLUM, trim: "#d98560" };
const CLAY: Paint = { wall: "#c9643c", shade: "#9c4229", dome: "#d8774a", hole: INK, trim: PEACH };

type Layout = ReturnType<typeof layoutFor>;
function layoutFor(w: number, h: number) {
  // The title covers the top left and the buttons the top right.
  const phone = w <= 700, free = phone ? 111 : Math.min(150, h * 0.24), table = phone ? h - Math.max(34, h * 0.11) : h * 0.8;
  // Outside, with only the real Taj.
  const ground = h * (phone ? 0.7 : 0.74), k = phone ? Math.min((w * 0.46 - 5) / 131, (ground - free - 6) / 184) : Math.min((ground - h * 0.05) / 184, (w * 0.62) / 262);
  const out = { x: w * (phone ? 0.54 : 0.62), y: ground, k };
  // At the table. A tower that has fallen reaches 206 units from the middle of the model.
  const mk = phone ? Math.min((w - 14) / 2 / 206 * 0.94, (table - free - 14) / 176) : Math.min((table - h * 0.13) / 176, (w * 0.31) / 206);
  const model = { x: phone ? w - 206 * mk - 6 : w * 0.655, y: table, k: mk };
  const gk = phone ? Math.min((table - free - 4) / 92, w * 0.0033) : Math.min((table - h * 0.24) / 92, h * 0.0044, w * 0.0024), guide = { x: phone ? 40 * gk : w * 0.13, y: table + 32 * gk, k: gk };
  const fy = table - (phone ? Math.min(112, h * 0.29) : h * 0.24), far = { x: phone ? w * 0.31 : w * 0.355, y: fy, k: phone ? Math.min((fy - free - 2) / 184, 0.66) : Math.min((fy - h * 0.2) / 184, w * 0.00085) };
  return { w, h, phone, out, table, model, guide, far, line: phone ? 2.4 : 4 };
}

const niche = (x: number, y: number, w: number, h: number) => `M${x - w / 2} ${y}v${round(-h * 0.62)}q${round(w * 0.04)} ${round(-h * 0.2)} ${w / 2} ${round(-h * 0.38)}q${round(w * 0.46)} ${round(h * 0.18)} ${w / 2} ${round(h * 0.38)}v${round(h * 0.62)}z`;
const onion = (y: number, r: number, h: number) => `M${-r * 0.72} ${y}C${-r * 1.35} ${round(y - h * 0.3)} ${-r * 0.95} ${round(y - h * 0.68)} 0 ${y - h}C${r * 0.95} ${round(y - h * 0.68)} ${r * 1.35} ${round(y - h * 0.3)} ${r * 0.72} ${y}z`;

/** One tower, 110 tall, its foot at 0 0. It is made in two pieces, because the clay one can snap. */
function Tower({ p }: { p: Paint }) {
  const ring = (y: number, r: number) => <path d={`M${-r} ${y}h${r * 2}l-2 4h${4 - r * 2}z`} fill={p.wall} />;
  return (
    <>
      <path d="M-6.500 0L-5-70H5L6.500 0z" fill={p.wall} /><path d="M1.500-1L1-69H4.400L5.800-1z" fill={p.shade} stroke="none" />{ring(-38, 8.5)}
      <g className="tj-joint">
        <path d="M-5-68L-4.200-94H4.200L5-68z" fill={p.wall} /><path d="M1-69L.8-93H3.600L4.300-69z" fill={p.shade} stroke="none" />{ring(-71, 8)}
        <path d="M-4.500-94V-102H4.500V-94z" fill={p.hole} /><path d={onion(-102, 6, 11)} fill={p.dome} />{ring(-96, 7.5)}
      </g>
    </>
  );
}
/** The tomb without its platform: 136 wide and 166 tall, its foot at 0 0. `hit`: the left side is broken. */
function Tomb({ p, glow, hit }: { p: Paint; glow?: boolean; hit?: boolean }) {
  const kiosk = (x: number) => <g key={x}><path d={`M${x - 10}-64V-78H${x + 10}V-64z`} fill={p.wall} /><path d={`M${x - 6}-64v-10h4v10M${x + 2}-64v-10h4v10`} fill={p.hole} stroke="none" /><path d={onion(-78, 12, 21)} fill={p.dome} /><path d={`M${x}-99v-5`} /></g>;
  return (
    <>
      <path d="M-22-60V-90H22V-60z" fill={p.wall} /><path d="M-22-86H22" stroke={p.trim} />
      {hit ? (
        <>
          <path d="M-20-90L-27-108-22-120-6-132 8-126 14-90z" fill={p.hole} />
          <path d="M-16-90L-21-103-12-108-16-117-5-122-8-131 2-137 0-152C34-137 44-106 20-90z" fill={p.dome} />
          <path d="M-5-122L7-114 3-104 14-98M2-137L12-131" fill="none" />
        </>
      ) : <path d="M-20-90C-46-106-34-136 0-152C34-136 46-106 20-90z" fill={p.dome} />}
      <path d="M10-143C32-130 40-106 20-91H8Q26-112 10-143z" fill={p.shade} stroke="none" /><path d="M0-152V-166" />
      {hit ? <path d="M-55-64l3-9 6 4 5-8 7 7 4 6z" fill={p.dome} /> : <g transform="translate(-44 0)">{kiosk(0)}</g>}<g transform="translate(44 0)">{kiosk(0)}</g>
      <path d="M-68 0V-64H68V0z" fill={p.wall} /><path d="M-68 0V-64H-54V0zM54 0V-64H68V0z" fill={p.shade} />
      <path d={[-61, 61].flatMap((x) => [niche(x, -4, 7, 22), niche(x, -34, 7, 22)]).concat([-39, 39].flatMap((x) => [niche(x, -4, 17, 24), niche(x, -34, 17, 24)])).join("")} fill={p.shade} />
      <path d={[-39, 39].flatMap((x) => [niche(x, -4, 9, 16), niche(x, -34, 9, 16)]).join("")} fill={p.hole} stroke="none" />
      <path d="M-26 0V-79H26V0z" fill={p.wall} /><path d="M-20-2V-72H20V-2" fill="none" stroke={p.trim} />
      <path d={niche(0, 0, 32, 64)} fill={p.shade} /><path d={niche(0, 0, 15, 34)} fill={glow ? LAMP : p.hole} />
      {hit && <path d="M-68-64l11 9-4 9 10 7M-57-55l9-3" fill="none" />}
    </>
  );
}

/** The real one. It never leans, moves or breaks. */
const Real = memo(function Real({ line }: { line: number }) {
  return (
    <g stroke={INK} strokeWidth={line} strokeLinejoin="round" strokeLinecap="round">
      {[-101, 101].map((x) => <g key={x} transform={`translate(${x} -16) scale(.88)`}><Tower p={MARBLE} /></g>)}
      <g transform="translate(0 -14)"><Tomb p={MARBLE} /></g>
      <path d="M-130 0V-14H130V0z" fill={SALT} /><path d={range(16).map((i) => niche(-120 + i * 16, 0, 8, 10)).join("")} fill={MARBLE.shade} stroke="none" />
      {[-119, 119].map((x) => <g key={x} transform={`translate(${x} -12)`}><path d="M-9 12V0H9V12z" fill={SALT} /><Tower p={MARBLE} /></g>)}
    </g>
  );
});

/** Morning sky, garden and the long pool with the reflection in it. `at` is where the real Taj stands. */
function Garden({ l, at, sun }: { l: Layout; at: { x: number; y: number; k: number }; sun?: boolean }) {
  const id = useId(), { w, h, line } = l, { x, y, k } = at, r = (n: number) => round(n), top = y + 5 * k, far = 15 * k, near = Math.min(w * 0.3, 90 * k), pool = `M${r(x - far)} ${r(top)}H${r(x + far)}L${r(x + near)} ${h + 9}H${r(x - near)}z`;
  const deep = h - top, at2 = (f: number, side: number, off: number) => ({ x: x + side * (far + (near - far) * f + off * k * (0.45 + f * 1.3)), y: top + deep * f, s: k * (0.3 + f * 1.05) });
  return (
    <>
      <path d={`M-9-9H${w + 9}V${h + 9}H-9z`} fill="#bfeee3" />
      <path d={`M-9 ${r(y - 62 * k)}H${w + 9}V${h}H-9z`} fill={sun ? PEACH : "#def6ea"} />
      {sun && <circle cx={r(x + (l.phone ? 84 : 175) * k)} cy={r(y - (l.phone ? 142 : 118) * k)} r={r(22 * k)} fill={LAMP} stroke={INK} strokeWidth={line} />}
      <path d={`M-9 ${r(y)}V${r(y - 12 * k)}Q${r(w * 0.12)} ${r(y - 30 * k)} ${r(w * 0.25)} ${r(y - 13 * k)}T${r(w * 0.5)} ${r(y - 12 * k)}T${r(w * 0.75)} ${r(y - 14 * k)}T${w + 9} ${r(y - 12 * k)}V${r(y)}z`} fill={LEAF} />
      <g transform={`translate(${r(x)} ${r(y)}) scale(${round(k * 100) / 100})`}><Real line={line / k} /></g>
      <path d={`M-9 ${r(y)}H${w + 9}V${h + 9}H-9z`} fill={GREEN} stroke={INK} strokeWidth={line} />
      <path d={`M${r(x - far * 1.7)} ${r(y)}H${r(x + far * 1.7)}L${r(x + near * 1.28)} ${h + 9}H${r(x - near * 1.28)}z`} fill={PEACH} stroke={INK} strokeWidth={line * 0.7} />
      <clipPath id={id}><path d={pool} /></clipPath><path d={pool} fill={SEA} stroke={INK} strokeWidth={line} />
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${r(x)} ${r(top)}) scale(${round(k * 100) / 100} ${round(-Math.min(k * 0.9, (deep * 0.9) / 166) * 100) / 100})`} fill="#e9fbf2" stroke="none"><path d="M-68 0V-64H-26V-79H-22V-90H-20C-46-106-34-136 0-152C34-136 46-106 20-90H22V-79H26V-64H68V0z" /><path d={niche(0, 0, 32, 64)} fill="#5fc9ba" /></g>
        <path d={range(5).map((i) => { const f = 0.16 + i * 0.19; return `M${r(x - near * f * 0.8)} ${r(top + deep * f)}h${r(near * f * 0.7)}M${r(x + near * f * 0.15)} ${r(top + deep * (f + 0.05))}h${r(near * f * 0.6)}`; }).join("")} stroke="#3a99a0" strokeWidth={line * 0.6} strokeLinecap="round" />
      </g>
      {range(4).flatMap((i) => [-1, 1].map((side) => { const t = at2(0.06 + i * 0.2, side, 30); return <path key={`${i}${side}`} transform={`translate(${r(t.x)} ${r(t.y)}) scale(${round(t.s * 100) / 100})`} d="M-2 0V-6Q-13-10-8-30-4-46 0-54 4-46 8-30 13-10 2-6V0z" fill={LEAF} stroke={INK} strokeWidth={line / t.s} strokeLinejoin="round" />; }))}
    </>
  );
}

/** How far each tower turns, and how far its top piece bends where it snaps. Towards the tomb is more than 0. */
type Fall = { turn: number; bend: number };
const LEAN: Record<Lean, number> = { in: 13, straight: 0, out: -13 };
const HITS: Fall = { turn: 20.5, bend: 64 }, AWAY: Fall = { turn: -96.5, bend: -4 }, BACK_AWAY: Fall = { turn: -92, bend: 0 };
/** Front left, front right, back left, back right. */
function falls(phase: Phase, lean: Lean): Fall[] {
  const stand = { turn: phase === "greet" || phase === "choose" ? 0 : LEAN[lean], bend: 0 };
  if (phase === "fellIn") return [HITS, stand, stand, stand];
  if (phase === "fellAny") return [AWAY, HITS, stand, stand];
  if (phase === "safe" || phase === "why") return [AWAY, AWAY, BACK_AWAY, BACK_AWAY];
  return [stand, stand, stand, stand];
}
/** The clay model. Its front edge stands at 0 0. */
function Model({ phase, lean, line }: { phase: Phase; lean: Lean; line: number }) {
  const f = falls(phase, lean), hit = phase === "fellIn" ? 1 : phase === "fellAny" ? -1 : 0, won = phase === "safe" || phase === "why", fell = hit || won;
  const tower = (i: number, x: number, y: number, s: number) => (
    <g key={i} transform={`translate(${x} ${y}) scale(${x < 0 ? s : -s} ${s})`}><g className="tj-tower" style={{ "--turn": `${f[i].turn}deg`, "--bend": `${f[i].bend}deg`, "--late": `${i * 0.05}s` } as CSSProperties}><Tower p={CLAY} /></g></g>
  );
  const puff = (x: number, y: number) => <g key={x} className="tj-puff" style={{ transformOrigin: `${x}px ${y}px` }}><circle cx={x - 9} cy={y} r="6" /><circle cx={x + 8} cy={y + 1} r="7" /><circle cx={x} cy={y - 7} r="7.500" /></g>;
  return (
    <g stroke={INK} strokeWidth={line} strokeLinejoin="round" strokeLinecap="round">
      {tower(2, -82, -24, 0.92)}{tower(3, 82, -24, 0.92)}
      <path d="M-104-26H104L116-13H-116z" fill={CLAY.dome} />
      <g transform="translate(0 -20)">
        <g className={hit ? "tj-before" : undefined}><Tomb p={CLAY} glow={won} /></g>
        {hit !== 0 && <g className="tj-after" transform={`scale(${hit} 1)`}><Tomb p={CLAY} hit /></g>}
      </g>
      <path d="M-116 0V-13H116V0z" fill={CLAY.wall} /><path d={range(13).map((i) => niche(-102 + i * 17, 0, 8, 9)).join("")} fill={CLAY.shade} stroke="none" />
      {hit !== 0 && <g className="tj-after" transform={`scale(${hit} 1)`} fill={CLAY.dome}><path d="M-52-15l5-8 7 3-2 7zM-20-14l4-6 6 4-3 4zM-74 4l4-7 8 3-3 7zM-30 6l6-6 6 5-5 4z" /></g>}
      {tower(0, -98, -15, 1)}{tower(1, 98, -15, 1)}
      <g fill={PEACH}>{fell && (hit ? [hit * -46] : []).map((x) => puff(x, -86))}{(won ? [-176, 176] : phase === "fellAny" ? [-176] : []).map((x) => puff(x, -8))}</g>
    </g>
  );
}

function Table({ l }: { l: Layout }) {
  const { w, h, table: y, model: { k }, line } = l, back = round(y - 38 * k), edge = round(y + 13 * k), s = l.phone ? 26 : 48;
  return (
    <g stroke={INK} strokeWidth={line} strokeLinejoin="round">
      <path d={`M-30 ${back}H${w + 30}V${edge}H-30z`} fill={PEACH} />
      <path d={`M-30 ${edge}H${w + 30}V${h + 40}H-30z`} fill={WINE} />
      <path d={`M-30 ${edge}${range(Math.ceil((w + 60) / s)).map(() => `l${s / 2} ${round(s * 0.42)} ${s / 2} ${round(-s * 0.42)}`).join("")}z`} fill={RED} strokeWidth={line * 0.7} />
    </g>
  );
}

export default function Scene({ guide, phase, talking, label, lean }: SceneProps) {
  const svg = useRef<SVGSVGElement>(null), [size, setSize] = useState(FIRST);
  const l = useMemo(() => layoutFor(size.w, size.h), [size]), talk = talking === "guide";
  useLayoutEffect(() => {
    const el = svg.current!;
    const measure = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (w > 0 && h > 0) setSize((s) => (s.w === w && s.h === h ? s : { w, h }));
    };
    measure();
    el.dataset.ready = "yes";
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const outside = phase === "waiting" || phase === "arrive" || phase === "done", fell = phase === "fellIn" || phase === "fellAny";
  const at = (p: { x: number; y: number; k: number }) => `translate(${round(p.x)} ${round(p.y)}) scale(${round(p.k * 1000) / 1000})`;
  return (
    <svg ref={svg} className="tj-scene" viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label}>
      {outside ? (
        <g key="outside" aria-hidden="true"><Garden l={l} at={l.out} sun={phase === "done"} />
          <g transform={`translate(${round(l.w * (l.phone ? 0.15 : 0.17))} ${round(l.h - (l.phone ? 6 : 14))}) scale(${round(Math.min(l.h * 0.4, l.w * 0.42) / 1.2) / 100})`}><Figure who={guide} talking={talk} pose={phase === "arrive" ? "show" : "rest"} /></g>
        </g>
      ) : (
        <g key="table" aria-hidden="true"><Garden l={l} at={l.far} />
          <g transform={at(l.guide)}><Figure who={guide} talking={talk} pose={fell ? "gasp" : phase === "safe" ? "clap" : phase === "greet" ? "show" : "rest"} /></g>
          <g className={phase === "shake" ? "tj-shake" : undefined}><Table l={l} /><g transform={at(l.model)}><g className={phase === "shake" ? "tj-wobble" : undefined}><Model phase={phase} lean={lean} line={l.line / l.model.k} /></g></g></g>
        </g>
      )}
    </svg>
  );
}
