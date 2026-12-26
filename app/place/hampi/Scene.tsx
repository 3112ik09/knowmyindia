"use client";
// The Hampi picture. Play.tsx says which moment it is, this file draws it.
// One unit is one screen pixel. The dancers and the hall are drawn in their own units and scaled.
import { memo, useLayoutEffect, useMemo, useRef, useState } from "react";
import Figure, { type Pose } from "../../guide/Figure";
import type { Phase, SceneProps } from "./scene-types";
import "./scene.css";

const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", LAMP = "#ffc83d", PEACH = "#ffd9a0";
const PLUM = "#6b1d3f", WINE = "#8f2a48", ROSE = "#b8506a", GREEN = "#2b8073", LEAF = "#1f5f5c", FLAME = "#f28a2e";
/** The same granite everywhere: light side, middle, shade. */
const STONE = "#e2a078", PALE = "#f3c39c", SHADE = "#b86a52";
const WALL = "#6a2a4c", HIGH = "#4d1b3d", FLOOR = "#3d1433";
/** How thick each column is, as a part of its place. The first is the thinnest. */
const THICK = [0.16, 0.3, 0.46, 0.64, 0.84];
/** Before the first measure. */
const FIRST = { w: 1440, h: 640 };

const round = (n: number) => Math.round(n * 10) / 10;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

type Layout = ReturnType<typeof layoutFor>;
function layoutFor(w: number, h: number, why: boolean) {
  const phone = w <= 700, line = phone ? 2.4 : 4;
  // The title covers the top left, the buttons the top right: down to about 107px on a phone, 196px on a wide screen.
  const free = phone ? 111 : Math.min(206, h * 0.34), foot = round(h - Math.max(phone ? 7 : 26, h * 0.06)), room = foot - free;
  const slot = phone ? Math.max(46, w * 0.147) : Math.min(w * 0.088, room * 0.29), base = phone ? 27 : 50, beam = phone ? 19 : 34;
  // In "why" on a short screen the dancers make room, so the columns stay tall enough to compare.
  const frieze = why && room < 200 ? 0 : Math.max(32, Math.min(room * (phone ? 0.26 : 0.24), slot * 1.7)), tall = Math.min(room - frieze - base - beam, slot * 4.4);
  const left = phone ? w - slot * 5 - 7 : w * 0.57 - slot * 2.5, foots = foot - base, top = foots - tall;
  const columns = THICK.map((t, i) => ({ x: round(left + slot * (i + 0.5)), w: round(slot * t) }));
  // The guide stands left of the columns, and their reach ends before the first one.
  const edge = columns[0].x - columns[0].w / 2, feet = h - (phone ? 5 : 16), zone = phone ? edge - 10 : 110 * 3.2;
  const k = Math.min((feet - (phone ? 80 : free)) / 132, zone / 93, h * 0.0043);
  return { w, h, phone, line, free, foot, slot, base, beam, frieze, tall, left, right: left + slot * 5, foots, top: round(top), columns, k, singer: { x: round(edge - (phone ? 58 : 66) * k), y: feet } };
}

/** One carved dancer, feet at 0 0, 46 tall. Two poses, so she can dance. */
const Dancer = memo(function Dancer({ pose }: { pose: number }) {
  const limb = (d: string, wide: number) => <><path d={d} fill="none" stroke={INK} strokeWidth={wide + 2.6} strokeLinecap="round" /><path d={d} fill="none" stroke={PALE} strokeWidth={wide} strokeLinecap="round" /></>;
  return (
    <g transform={pose ? "scale(-1 1)" : undefined} stroke={INK} strokeWidth="1.7" strokeLinejoin="round">
      {limb(pose ? "M-2-17L-5-9-3-1.5" : "M-2-17L-4-9-3-1.5", 3.4)}{limb(pose ? "M3-17L13-14 9-6" : "M3-17L11-11 3-6", 3.4)}
      {limb(pose ? "M-4-30L-13-34-10-43" : "M-4-30L-13-26-8-20", 2.6)}{limb(pose ? "M4-30L13-27 17-34" : "M4-30L13-35 8-44", 2.6)}
      <path d="M-7-14Q-7-21-3-23H4Q9-20 8-13L4-9 0-13-4-9Z" fill={STONE} /><path d="M-5-32Q0-29 5-32L3-22H-3Z" fill={PALE} />
      <path d="M-3-24H4" stroke={SALT} strokeWidth="1.6" /><path d="M-4-40L-3-46 0-49 3-46 4-40Z" fill={STONE} /><circle cy="-38" r="4.8" fill={PALE} /><path d="M-2-38h.1M2-38h.1" strokeWidth="1.5" strokeLinecap="round" /><path d="M-1.5-36q1.5 1.3 3 0" fill="none" strokeWidth="1" />
    </g>
  );
});

/** The long carved panel over the columns, with three dancers. */
function Frieze({ l, dance, beat }: { l: Layout; dance: boolean; beat: number }) {
  const { left, right, frieze, line, beam } = l, y = l.top - beam - frieze, w = (right - left) / 3, k = (frieze * 0.86) / 50;
  return (
    <g stroke={INK} strokeWidth={line} strokeLinejoin="round">
      <path d={`M${round(left - 4)} ${round(y)}H${round(right + 4)}V${round(y + frieze)}H${round(left - 4)}Z`} fill={SHADE} />
      {range(3).map((i) => {
        const x = left + w * (i + 0.5), b = y + frieze - line, r = Math.min(w * 0.36, frieze * 0.62), t = y + frieze * 0.1;
        return (
          <g key={i}>
            <path d={`M${round(x - r)} ${round(b)}V${round(t + r * 0.7)}Q${round(x - r)} ${round(t)} ${round(x)} ${round(t)}T${round(x + r)} ${round(t + r * 0.7)}V${round(b)}Z`} fill={dance ? RED : WINE} strokeWidth={line * 0.8} />
            <g transform={`translate(${round(x)} ${round(b)}) scale(${round(k * 100) / 100})`}><g className={dance ? "hp-dance" : undefined} style={{ animationDelay: `${-i * 0.23}s` }}><Dancer pose={(i + (dance ? beat : 0)) % 2} /></g></g>
          </g>
        );
      })}
      {range(4).map((i) => { const x = left + w * i, q = Math.min(w * 0.08, frieze * 0.12), y0 = y + frieze * 0.5; return i > 0 && i < 3 ? <path key={i} d={`M${round(x)} ${round(y0 - q * 2)}L${round(x + q)} ${round(y0)} ${round(x)} ${round(y0 + q * 2)} ${round(x - q)} ${round(y0)}Z`} fill={STONE} strokeWidth={line * 0.7} /> : null; })}
    </g>
  );
}

/** One stone column. The shaft is a plain solid piece, with a ring at each end. */
function Column({ x, w, l, lit }: { x: number; w: number; l: Layout; lit: boolean }) {
  const { top, tall, line } = l, r = w / 2, c = tall * 0.055, o = l.phone ? 2.5 : 6, b = top + tall;
  const ring = (y: number) => <rect x={round(x - r - o)} y={round(y)} width={round(w + o * 2)} height={round(c)} rx={round(c * 0.4)} fill={lit ? SALT : PALE} />;
  return (
    <g stroke={INK} strokeWidth={line} strokeLinejoin="round">
      <path d={`M${round(x - r)} ${top}H${round(x + r)}V${round(b)}H${round(x - r)}Z`} fill={lit ? SALT : STONE} />
      <path d={`M${round(x + r * 0.35)} ${top}H${round(x + r)}V${round(b)}H${round(x + r * 0.35)}Z`} fill={lit ? SEA : SHADE} stroke="none" />
      <path d={`M${round(x - r)} ${top}H${round(x + r)}V${round(b)}H${round(x - r)}Z`} fill="none" />
      {ring(top)}{ring(top + c * 1.7)}{ring(b - c)}{ring(b - c * 2.7)}
    </g>
  );
}

/** Close to the columns: the wall, the dancers, five stones and the guide. */
function Inside({ l, who, phase, talking, lit, beat, right, onColumn }: Omit<SceneProps, "label" | "talking"> & { l: Layout; talking: boolean }) {
  const { w, h, phone, line, slot, left, top, tall, beam, base, foots, foot, columns } = l, tune = phase === "tune", why = phase === "why", play = phase === "play";
  const pose: Pose = phase === "listen" ? "show" : tune || phase === "cheer" ? "clap" : "rest";
  const wall = round(top - beam - l.frieze - (phone ? 7 : 14)), x0 = left - 4, x1 = l.right + 4, dot = beam * 0.27, floor = round(foot - base * 0.42), sound = lit === null ? null : columns[lit];
  // Rings start at the stone's own side and stay between the beam and the foot.
  const rings = sound ? [0.24, 0.46, 0.7].map((n) => Math.min(sound.w / 2 + slot * n, tall * 0.48)) : [];
  return (
    <g aria-hidden="true">
      <path d={`M-9-9H${w + 9}V${h + 9}H-9Z`} fill={HIGH} /><path d={`M-9 ${wall}H${w + 9}V${h}H-9Z`} fill={WALL} stroke={INK} strokeWidth={line} />
      {/* joints of the big wall stones */}
      <path d={range(Math.ceil((floor - wall) / (phone ? 44 : 84))).map((r) => { const s = phone ? 44 : 84, y = wall + r * s; return `M0 ${y}H${w}${range(Math.ceil(w / (s * 2)) + 1).map((c) => `M${(c + (r % 2) / 2) * s * 2} ${y}V${Math.min(floor, y + s)}`).join("")}`; }).join("")} fill="none" stroke={HIGH} strokeWidth={line * 0.8} />
      <path d={`M-9 ${floor}H${w + 9}V${h + 9}H-9Z`} fill={FLOOR} stroke={INK} strokeWidth={line} />
      {/* a dark back, so the stones stand out */}
      <path d={`M${round(x0)} ${round(top)}H${round(x1)}V${round(foots)}H${round(x0)}Z`} fill={why ? INK : PLUM} stroke={INK} strokeWidth={line} />
      {l.frieze > 0 && <Frieze l={l} dance={tune} beat={beat} />}
      {sound && <g key={`r${beat}`} fill="none">{rings.map((r, i) => <g key={i} className="hp-ring" style={{ animationDelay: `${i * 0.07}s`, transformOrigin: `${sound.x}px ${round(top + tall / 2)}px` }}><circle cx={sound.x} cy={round(top + tall / 2)} r={round(r)} stroke={INK} strokeWidth={line * 2.6} /><circle cx={sound.x} cy={round(top + tall / 2)} r={round(r)} stroke={SEA} strokeWidth={line * 1.3} /></g>)}</g>}
      {columns.map((c, i) => lit === i
        ? <g key={`${i}-${beat}`} className="hp-lit" style={{ ["--far" as string]: `${round(slot * (0.09 - i * 0.012))}px`, animationDuration: `${0.13 - i * 0.015}s` }}><Column x={c.x} w={c.w} l={l} lit /></g>
        : <Column key={i} x={c.x} w={c.w} l={l} lit={false} />)}
      {/* the beam over them, with the three notes, and the stone foot with the numbers */}
      <g stroke={INK} strokeWidth={line} strokeLinejoin="round">
        <path d={`M${round(x0 - 3)} ${round(top - beam)}H${round(x1 + 3)}V${round(top)}H${round(x0 - 3)}Z`} fill={STONE} />
        {(play || tune) && range(3).map((i) => <circle key={`${i}${i < right}`} className={i < right ? "hp-got" : undefined} cx={round((x0 + x1) / 2 + (i - 1) * beam * 1.25)} cy={round(top - beam / 2)} r={round(dot)} fill={i < right ? LAMP : INK} strokeWidth={line * 0.8} />)}
        <path d={`M${round(x0 - 3)} ${round(foots)}H${round(x1 + 3)}V${foot}H${round(x0 - 3)}Z`} fill={STONE} />
      </g>
      {columns.map((c, i) => (
        <g key={i}>
          {lit === i && <circle cx={c.x} cy={round(foots + base / 2)} r={round(base * 0.42)} fill={INK} />}
          <text x={c.x} y={round(foots + base / 2)} dy=".36em" textAnchor="middle" fontSize={phone ? 19 : 34} fontWeight="700" fill={lit === i ? SEA : INK}>{i + 1}</text>
          {play && <rect className="hp-tap" x={round(left + slot * i)} y={round(top - beam)} width={round(slot)} height={round(foot - top + beam)} fill={SALT} fillOpacity="0" onClick={() => onColumn(i)} />}
        </g>
      ))}
      <g pointerEvents="none">
        <ellipse cx={l.singer.x} cy={l.singer.y} rx={round(27 * l.k)} ry={round(4 * l.k)} fill={INK} />
        <g transform={`translate(${l.singer.x} ${l.singer.y}) scale(${round(l.k * 100) / 100})`}><Figure who={who} pose={pose} talking={talking} /></g>
      </g>
    </g>
  );
}

/** One big pillar of the hall: a carved foot, slender columns, and a heavy carved head. Foot at 0 0, 1 unit = 1 unit. */
function Pillar({ x, w, h, lit }: { x: number; w: number; h: number; lit: boolean }) {
  const s = w * 0.13;
  return (
    <g transform={`translate(${x} 0)`} strokeWidth="2">
      <path d={`M${-w / 2} 0V${-h * 0.24}H${w / 2}V0Z`} fill={STONE} /><path d={`M${-w / 2} ${-h * 0.12}H${w / 2}`} fill="none" />
      {[-0.4, -0.14, 0.12, 0.38].map((f) => <path key={f} d={`M${w * f - s / 2} ${-h * 0.24}V${-h * 0.66}h${s}V${-h * 0.24}Z`} fill={lit ? PALE : STONE} strokeWidth="1.5" />)}
      <path d={`M${-w * 0.56} ${-h * 0.66}V${-h * 0.73}H${-w / 2}V${-h * 0.86}L${-w * 0.68} ${-h}H${w * 0.68}L${w / 2} ${-h * 0.86}V${-h * 0.73}H${w * 0.56}V${-h * 0.66}Z`} fill={SHADE} /><path d={`M${-w / 2} ${-h * 0.73}H${w / 2}M${-w * 0.2} ${-h * 0.76}q${w * 0.2} ${-h * 0.1} ${w * 0.4} 0`} fill="none" />
    </g>
  );
}
/** The open hall, after photographs. Ground at 0, 460 wide, about 232 tall. */
const Hall = memo(function Hall({ lit }: { lit: boolean }) {
  const teeth = (x: number, y: number, w: number, n: number) => <path d={`M${x} ${y}${range(n).map(() => `q${w / n / 2} ${(w / n) * 0.8} ${w / n} 0`).join("")}Z`} fill={SHADE} strokeWidth="1.5" />;
  const turret = (x: number, y: number, k: number) => <g key={x} transform={`translate(${x} ${y}) scale(${k})`}><path d="M-13 0V-9H-9V-17H-6Q-7-27 0-31 7-27 6-17H9V-9H13V0Z" fill={ROSE} strokeWidth="2.4" /><path d="M-9-9H9M-6-17H6M0-31V-37" fill="none" strokeWidth="2.4" /></g>;
  return (
    <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round">
      {[-190, -145, -100, 100, 145, 190].map((x) => turret(x, -176, 0.8))}
      {/* the wings */}
      <path d="M-212-58H212V-158H-212Z" fill={lit ? LAMP : INK} />
      {[-178, -133, 133, 178].map((x) => <path key={x} d={`M${x - 5}-58V-158H${x + 5}V-58Z`} fill={lit ? SHADE : PLUM} strokeWidth="1.5" />)}
      <g transform="translate(0 -58)">{[-198, -155, -111, 111, 155, 198].map((x) => <Pillar key={x} x={x} w={25} h={98} lit={lit} />)}</g>
      <path d="M-206-178H206L212-168Q222-160 236-152V-146H-236V-152Q-222-160-212-168Z" fill={STONE} />{teeth(-232, -146, 464, 42)}
      <path d="M-226 0V-14H-220V-26H-226V-38H-220V-48H-226V-58H226V-48H220V-38H226V-26H220V-14H226V0Z" fill={STONE} /><path d="M-220-14H220M-220-26H220M-220-38H220M-220-48H220" fill="none" strokeWidth="2" />
      {range(26).map((i) => <path key={i} d={`M${-216 + i * 17}-28v-7h7v7Z`} fill={SHADE} strokeWidth="1.5" />)}
      {/* the middle comes out towards us */}
      {[-52, 0, 52].map((x) => turret(x, -190, x ? 0.95 : 1.3))}
      <path d="M-78-54H78V-170H-78Z" fill={lit ? LAMP : INK} />
      {[-22, 22].map((x) => <path key={x} d={`M${x - 5}-54V-170H${x + 5}V-54Z`} fill={lit ? SHADE : PLUM} strokeWidth="1.5" />)}
      <g transform="translate(0 -54)">{[-60, 60].map((x) => <Pillar key={x} x={x} w={34} h={114} lit={lit} />)}</g>
      <path d="M-76-194H76L84-182Q94-172 108-164V-157H-108V-164Q-94-172-84-182Z" fill={PALE} />{teeth(-104, -157, 208, 18)}
      <path d="M-92 2V-13H-86V-27H-92V-41H-86V-56H86V-41H92V-27H86V-13H92V2Z" fill={PALE} /><path d="M-86-13H86M-86-27H86M-86-41H86" fill="none" strokeWidth="2" />
      {/* the steps */}
      {range(5).map((i) => <path key={i} d={`M${-26 - i * 2} ${-44 + i * 11}H${26 + i * 2}V${-55 + i * 11}H${-26 - i * 2}Z`} fill={i % 2 ? STONE : PALE} strokeWidth="2" />)}
      {[-1, 1].map((s) => <path key={s} d={`M${s * 26}-58H${s * 36}Q${s * 40}-30 ${s * 50} 4H${s * 34}Z`} fill={SHADE} strokeWidth="2.5" />)}
      {lit && [-200, -160, -120, 120, 160, 200].map((x) => <g key={x} strokeWidth="1.8"><path d={`M${x - 6}-63H${x + 6}L${x + 3}-58H${x - 3}Z`} fill={WINE} /><path className="hp-flame" d={`M${x}-74q5 6 0 11-5-5 0-11Z`} fill={LAMP} /></g>)}
    </g>
  );
});

/** Outside at evening. Round boulder hills stand behind, as at Hampi. The sky stays dark behind the title. */
function Outside({ l, lit }: { l: Layout; lit: boolean }) {
  const { w, h, phone, line } = l, g = round(h - Math.max(phone ? 20 : 54, h * 0.09)), k = Math.min((g - (phone ? 109 : h * 0.24)) / 232, (w * (phone ? 0.96 : 0.62)) / 474), x = w * (phone ? 0.5 : 0.63), u = phone ? 1 : 2.1;
  const rock = (cx: number, r: number, up = 0) => <ellipse key={`${cx}${r}`} cx={round(cx * w)} cy={round(g - up * u)} rx={round(r * u)} ry={round(r * u * 0.72)} />;
  return (
    <g aria-hidden="true">
      <path d={`M-9-9H${w + 9}V${h}H-9Z`} fill={lit ? "#2b1033" : "#5b1f49"} />
      {!lit && <><path d={`M-9 ${round(g - 190 * k)}H${w + 9}V${g}H-9Z`} fill={WINE} /><path d={`M-9 ${round(g - 120 * k)}H${w + 9}V${g}H-9Z`} fill={RED} /><circle cx={round(x - (phone ? 160 : 290) * k)} cy={round(g - 128 * k)} r={round(40 * k)} fill={FLAME} /></>}
      {lit && [[0.08, 0.42], [0.62, 0.1], [0.44, 0.36], [0.93, 0.36], [0.27, 0.5], [0.8, 0.24]].map(([a, b]) => <path key={a} d={`M${round(a * w)} ${round(b * g)}l${u * 1.5} ${u * 4} ${u * 4} ${u * 1.5}-${u * 4} ${u * 1.5}-${u * 1.5} ${u * 4}-${u * 1.5}-${u * 4}-${u * 4}-${u * 1.5} ${u * 4}-${u * 1.5}Z`} fill={PEACH} />)}
      <g fill={lit ? "#431a45" : PLUM} stroke={INK} strokeWidth={line}>{rock(0.02, 62)}{rock(0.16, 46, 8)}{rock(0.06, 30, 58)}{rock(0.3, 52)}{rock(0.72, 54)}{rock(0.98, 66)}{rock(0.86, 44, 14)}{rock(0.95, 28, 66)}</g>
      <path d={`M-9 ${g}H${w + 9}V${h + 9}H-9Z`} fill={lit ? WINE : ROSE} stroke={INK} strokeWidth={line} />
      {lit && <path d={`M${round(x - 40 * k)} ${g}H${round(x + 40 * k)}L${round(x + 90 * k)} ${h + 9}H${round(x - 90 * k)}Z`} fill={LAMP} />}
      <path d={range(9).map((i) => `M${round(w * (0.5 + (i - 4) * 0.13))} ${g}L${round(w * (0.5 + (i - 4) * 0.18))} ${h + 9}`).join("")} stroke={INK} strokeWidth={line * 0.6} />
      <g transform={`translate(${round(x)} ${g}) scale(${round(k * 1000) / 1000})`}><Hall lit={lit} /></g>
    </g>
  );
}

const OUT: Phase[] = ["waiting", "arrive", "done"];
export default function Scene({ label, talking, ...rest }: SceneProps) {
  const svg = useRef<SVGSVGElement>(null), [size, setSize] = useState(FIRST), why = rest.phase === "why", l = useMemo(() => layoutFor(size.w, size.h, why), [size, why]);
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
  return (
    <svg ref={svg} className="hp-scene" viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label}>
      {OUT.includes(rest.phase) ? <><Outside l={l} lit={rest.phase === "done"} /><g aria-hidden="true" transform={`translate(${round(l.w * (l.phone ? 0.17 : 0.2))} ${round(l.h - (l.phone ? 6 : 14))}) scale(${round(Math.min(l.h * 0.4, l.w * 0.42) / 1.2) / 100})`}><Figure who={rest.who} talking={talking === "guide"} /></g></> : <Inside l={l} talking={talking === "guide"} {...rest} />}
    </svg>
  );
}
