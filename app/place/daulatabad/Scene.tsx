"use client";
// The Daulatabad picture. Play.tsx says which moment it is, this file draws it.
// One unit is one screen pixel. Tukaram, the bats and the hill are drawn in their own units and scaled.
import { memo, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Phase, SceneProps } from "./scene-types";
import "./scene.css";

const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", LAMP = "#ffc83d", SKIN = "#8a4a2b", PEACH = "#ffd9a0";
const PLUM = "#6b1d3f", WINE = "#8f2a48", ROSE = "#b8415a", CLAY = "#d98560", FLAME = "#f28a2e", HOLE = "#0c040b";
/** The same rock three times: out of the light, at its edge, and close to the lamp. */
const DARK = { rock: "#1b0a19", light: "#250f22", deep: "#150713", line: "#0f050e", floor: "#150713", rim: "#30132c", tread: "#30132c", riser: "#1b0a19" };
const DIM = { rock: "#4a1535", light: "#5c1c3d", deep: "#3d102d", line: "#280a22", floor: "#3a102b", rim: WINE, tread: ROSE, riser: PLUM };
const NEAR = { rock: "#8f2a48", light: "#a93b4d", deep: "#7a2241", line: INK, floor: PLUM, rim: CLAY, tread: CLAY, riser: "#a93b4d" };
type Tone = typeof DARK;
/** Before the first measure. */
const FIRST = { w: 1440, h: 640 };

const round = (n: number) => Math.round(n * 10) / 10;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Always the same number for the same place, so the rock never changes by itself. */
const chance = (a: number, b: number, c: number) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };

type Layout = ReturnType<typeof layoutFor>;
function layoutFor(w: number, h: number) {
  const phone = w <= 700;
  // The title covers the top left, the buttons the top right: down to about 105px on a phone, 196px on a wide screen.
  const base = round(h * 0.87);
  const k = Math.min((h - (phone ? 112 : 150) - 8) / 142, h * 0.0036, w / 270);
  const gap = k * 104, ow = phone ? Math.min((w - 20 - gap) / 2, w * 0.29) : Math.min(w * 0.28, h * 0.42);
  // On a tall phone the openings stay in proportion instead of growing up to the buttons.
  const top = phone ? Math.max(113, base - ow * 2.5) : Math.max(200, h * 0.31);
  const cx = w / 2, feet = h - (phone ? 7 : 16);
  const door = phone ? { x: w * 0.56, half: w * 0.27, top: Math.max(98, base - w * 0.95) } : { x: w * 0.68, half: Math.min(h * 0.36, w * 0.16), top: h * 0.14 };
  return { w, h, phone, top: round(top), base, k: round(k * 100) / 100, ow: round(ow), left: round(cx - gap / 2 - ow / 2), right: round(cx + gap / 2 + ow / 2), cx, feet, door, line: phone ? 2.5 : 4 };
}

/** Broken faces of cut rock, as three paths: all edges, the faces that catch light, the faces that do not. */
function facets(w: number, h: number, size: number, seed: number) {
  const nx = Math.ceil(w / size) + 2, ny = Math.ceil(h / (size * 0.72)) + 2;
  const at = (i: number, j: number) => `${round((i - 0.8 + (j % 2) * 0.45 + (chance(i, j, seed) - 0.5) * 0.75) * size)} ${round((j - 0.7 + (chance(j, i, seed + 5) - 0.5) * 0.75) * size * 0.72)}`;
  let line = "", light = "", deep = "";
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1), p = chance(i, j, seed + 9);
    line += `M${b}L${a}L${d}`;
    if (p < 0.34) light += `M${a}L${b}L${d}Z`; else if (p < 0.5) light += `M${a}L${b}L${c}L${d}Z`; else if (p < 0.78) deep += `M${b}L${c}L${d}Z`;
  }
  return { line, light, deep };
}

type Way = "left" | "right";
type Look = { shape: number; steps: number; seed: number; wall?: boolean };
/** Each fork is cut a little differently. */
const LOOKS: Record<"1" | "2" | "3" | "4", Look> = { 1: { shape: 0, steps: 3, seed: 3 }, 2: { shape: 1, steps: 2, seed: 17 }, 3: { shape: 2, steps: 4, seed: 29 }, 4: { shape: 3, steps: 3, seed: 41 } };

/** The outline of an opening, roughly cut. */
function mouth(l: Layout, side: Way, shape: number) {
  const x = l[side], r = l.ow / 2, t = l.top, b = l.base, H = b - t, m = side === "left" ? 1 : -1;
  const p = (a: number, y: number) => `${round(x + a * r * m)} ${round(t + y * H)}`;
  const tops = [
    `L${p(-0.97, 0.36)}L${p(-0.72, 0.1)}L${p(-0.2, 0)}L${p(0.36, 0.03)}L${p(0.8, 0.17)}L${p(1, 0.42)}`,
    `L${p(-1, 0.3)}L${p(-0.84, 0.12)}L${p(-0.3, 0.07)}L${p(0.3, 0.02)}L${p(0.9, 0.1)}L${p(1, 0.34)}`,
    `L${p(-0.94, 0.06)}L${p(-0.4, 0)}L${p(0.45, 0.04)}L${p(0.95, 0.02)}`,
    `L${p(-0.92, 0.44)}L${p(-0.6, 0.18)}L${p(-0.06, 0)}L${p(0.5, 0.14)}L${p(0.92, 0.38)}`,
  ];
  return `M${p(-0.96, 0.97)}${tops[shape]}L${p(0.96, 0.97)}Z`;
}

/** A few steps up into an opening. Worn ones sag in the middle. */
function Steps({ l, side, n, worn, c }: { l: Layout; side: Way; n: number; worn: boolean; c: Tone }) {
  const x = l[side], sh = (l.base - l.top) * (n > 3 ? 0.105 : 0.085), tr = sh * 0.42;
  return <>{range(n).map((j) => {
    const i = n - 1 - j, y = l.base - i * sh, a = l.ow * (0.53 - i * 0.045), b = l.ow * (0.51 - i * 0.045), dip = worn ? sh * 0.62 : 0, t = y - sh;
    const front = `M${round(x - a)} ${round(t + tr)}C${round(x - a * 0.5)} ${round(t + tr)} ${round(x - a * 0.5)} ${round(t + tr + dip)} ${round(x)} ${round(t + tr + dip)}S${round(x + a * 0.5)} ${round(t + tr)} ${round(x + a)} ${round(t + tr)}`;
    const flat = `M${round(x - a)} ${round(t + tr)}H${round(x + a)}`;
    return (
      <g key={i} stroke={c.line} strokeWidth={l.line * 0.8} strokeLinejoin="round">
        <path d={`${worn ? front : flat}V${round(y + 1 + (i ? dip : 0))}H${round(x - a)}Z`} fill={c.riser} />
        <path d={`${worn ? front : flat}L${round(x + b)} ${round(t)}${worn ? `C${round(x + b * 0.5)} ${round(t)} ${round(x + b * 0.5)} ${round(t + dip)} ${round(x)} ${round(t + dip)}S${round(x - b * 0.5)} ${round(t)} ${round(x - b)} ${round(t)}` : `H${round(x - b)}`}Z`} fill={c.tread} />
      </g>
    );
  })}</>;
}

/** The passage in one tone. It is drawn three times, and the lighter ones are cut to circles round the lamp. */
const Rock = memo(function Rock({ l, look, c }: { l: Layout; look: Look; c: Tone }) {
  const { w, h, base: b } = l, f = useMemo(() => facets(w, h, l.phone ? (look.wall ? 58 : 44) : look.wall ? 128 : 96, look.seed), [w, h, l.phone, look]);
  const side = l.phone ? 0.05 : 0.1;
  return (
    <>
      <path d={`M-9-9H${w + 9}V${h + 9}H-9Z`} fill={c.rock} /><path d={f.light} fill={c.light} /><path d={f.deep} fill={c.deep} />
      <path d={f.line} fill="none" stroke={c.line} strokeWidth={l.line * 0.75} strokeLinejoin="round" />
      {/* roof and sides come nearer to us, so they are darker */}
      <path d={`M-9-9H${w + 9}V${b}L${round(w * (1 - side * 0.3))} ${round(h * 0.6)}L${round(w * (1 - side))} ${round(h * 0.3)}L${round(w * 0.8)} ${round(h * 0.13)}L${round(w * 0.55)} ${round(h * 0.07)}L${round(w * 0.24)} ${round(h * 0.12)}L${round(w * side)} ${round(h * 0.31)}L${round(w * side * 0.4)} ${round(h * 0.62)}L-9 ${b}Z`} fill={c.deep} stroke={c.line} strokeWidth={l.line} />
      <path d={`M-9 ${b}L${round(w * 0.3)} ${b - 2}L${round(w * 0.62)} ${b + 2}L${w + 9} ${b - 1}V${h + 9}H-9Z`} fill={c.floor} stroke={c.line} strokeWidth={l.line} />
      <path d={`M${round(w * 0.36)} ${b}L${round(w * 0.27)} ${h}M${round(w * 0.66)} ${b}L${round(w * 0.78)} ${h}M${round(w * 0.12)} ${b}L${round(-w * 0.04)} ${h}M${round(w * 0.9)} ${b}L${round(w * 1.06)} ${h}`} stroke={c.line} strokeWidth={l.line * 0.8} />
      {!look.wall && (["left", "right"] as const).map((s) => (
        <g key={s}>
          <path d={mouth(l, s, look.shape)} fill={HOLE} stroke={c.line} strokeWidth={l.line * 4} strokeLinejoin="round" /><path d={mouth(l, s, look.shape)} fill={HOLE} stroke={c.rim} strokeWidth={l.line * 2} strokeLinejoin="round" />
          <Steps l={l} side={s} n={look.steps} worn={look.shape === 2 && s === "left"} c={c} />
        </g>
      ))}
    </>
  );
});

/** A bat with round eyes. Flying it is about 100 wide, hanging about 40 tall from 0 0. */
function Bat({ x, y, k, hangs, late = 0, className }: { x: number; y: number; k: number; hangs?: boolean; late?: number; className?: string }) {
  const eyes = (y0: number) => [-5, 5].map((e) => <g key={e} stroke="none"><circle cx={e} cy={y0} r="4.4" fill={SALT} /><circle cx={e} cy={y0 + 0.6} r="2" fill={INK} /></g>);
  return (
    <g transform={`translate(${round(x)} ${round(y)}) scale(${round(k * 100) / 100})`}>
      <g className={className} style={{ animationDelay: `${late}s` }} stroke={hangs ? ROSE : INK} strokeWidth={hangs ? 2.4 : 3.5} strokeLinejoin="round">
        {hangs ? <>
          <path d="M-4-2V6M4-2V6" /><path d="M0 4Q-17 8-15 26-10 38 0 44 10 38 15 26 17 8 0 4Z" fill={PLUM} /><path d="M0 8V28M-8 40L-10 50-3 46H3L10 50 8 40" fill={PLUM} />
          <circle cy="38" r="9.5" fill={PLUM} /><g className="dl-blink" style={{ animationDelay: `${late}s` }}>{eyes(38)}</g>
        </> : <>
          <g className="dl-flap"><path d="M-6 0Q-20-26-52-18-44-8-46 8-36 0-30 10-22 2-8 14ZM6 0Q20-26 52-18 44-8 46 8 36 0 30 10 22 2 8 14Z" fill={PLUM} /></g>
          <path d="M-10-8L-11-22-3-15H3L11-22 10-8Q15 12 0 20-15 12-10-8Z" fill={WINE} />{eyes(-4)}<path d="M-3 5q3 3 6 0" fill="none" strokeWidth="2" />
        </>}
      </g>
    </g>
  );
}

const Arm = ({ d, x, y }: { d: string; x: number; y: number }) => (
  <g strokeLinecap="round"><path d={d} fill="none" stroke={INK} strokeWidth="14" /><path d={d} fill="none" stroke={SALT} strokeWidth="9" /><circle cx={x} cy={y} r="6.2" fill={SKIN} strokeWidth="2.2" /></g>
);
/** Where the flame is in Tukaram's own units. */
const FLAME_AT = { x: 41, y: -80 };

/** Tukaram. Feet at 0 0, about 138 tall. `turned` is his back, with his face to the side: then his right is our right too. */
const Tukaram = memo(function Tukaram({ talking, turned, look = 1, feels, wind }: { talking: boolean; turned?: boolean; look?: 1 | -1; feels?: boolean; wind?: boolean }) {
  const lampSide = turned ? -1 : 1;
  return (
    <g className={`dl-person${talking ? " dl-talking" : ""}`} stroke={INK} strokeWidth="2.6" strokeLinejoin="round">
      <path d="M-11-10V-3M11-10V-3" stroke={INK} strokeWidth="11" /><path d="M-11-10V-3M11-10V-3" stroke={SKIN} strokeWidth="6" />
      <path d={turned ? "M-19-1h14v-5h-10zM19-1h-14v-5h10z" : "M-21-1h16v-6h-9zM21-1h-16v-6h9z"} fill={WINE} />
      <path d="M-18-42H18L21-10Q12-5 3-9L0-24-3-9Q-12-5-21-10Z" fill={SALT} /><path d="M-10-34Q-9-20-14-10M10-34Q9-20 14-10M0-38V-24" fill="none" strokeWidth="1.8" />
      <g className="dl-body">
        <path d="M-21-30Q-23-76 0-78 23-76 21-30 0-24-21-30Z" fill={SALT} />
        {turned ? <path d="M-19-66Q0-54 19-66L21-48Q0-36-21-48Z" fill={CLAY} />
          : <><path d="M0-74V-50M-7-30V-38" fill="none" strokeWidth="1.8" /><circle cx="4" cy="-62" r="1.6" fill={INK} stroke="none" /><circle cx="4" cy="-54" r="1.6" fill={INK} stroke="none" /><path d="M-19-70L-6-77-5-34-18-32Z" fill={CLAY} /><path d="M-18-40L-5-42" stroke={RED} strokeWidth="4" /></>}
        <g transform={`scale(${-lampSide} 1)`}>{feels ? <><Arm d="M16-66Q28-58 42-68" x={45} y={-70} /><path d="M46-75l1-8M50-73l5-6M51-69l7-2" stroke={INK} strokeWidth="6" strokeLinecap="round" /><path d="M46-75l1-8M50-73l5-6M51-69l7-2" stroke={SKIN} strokeWidth="2.6" strokeLinecap="round" /></> : <Arm d="M17-66Q28-52 20-42" x={19} y={-41} />}</g>
        <g className="dl-head">
          {turned ? (
            <g transform={`scale(${look} 1)`}>
              <path d="M-16-104Q-20-74-2-73 10-71 17-78L19-86 24-90 19-97V-106Z" fill={SKIN} /><circle cx="11" cy="-96" r="2.5" fill={INK} stroke="none" /><path d="M7-102q4-3 8-1" stroke={SALT} strokeWidth="2.8" fill="none" /><path d="M-6-95q-6 1-4 8 4 2 5-3" fill={SKIN} strokeWidth="2" />
              <ellipse className="dl-mouth" cx="14" cy="-79.5" rx="4" ry="3.4" fill={INK} stroke="none" /><path d="M22-88Q12-91 4-80 0-76-3-79 0-72 8-76 16-79 22-83Z" fill={SALT} strokeWidth="2" />
              <path d="M-14-108Q-34-100-26-68L-17-72Q-20-92-8-104Z" fill={RED} />
              <path d="M-22-100Q-32-126-8-135 18-142 25-118 27-108 21-101 0-110-22-100Z" fill={RED} /><path d="M-24-112Q0-122 24-108M-19-126Q6-130 25-115M-23-104Q-6-116 10-139" fill="none" stroke={PEACH} strokeWidth="2.4" />
            </g>
          ) : <>
            <path d="M18-112Q36-104 27-72L18-75Q22-92 12-104Z" fill={RED} />
            <circle cy="-92" r="19" fill={SKIN} /><path d="M-19-94q-6 0-4 7 2 5 6 3M19-94q6 0 4 7-2 5-6 3" fill={SKIN} strokeWidth="2.2" />
            <circle cx="-7" cy="-94" r="2.7" fill={INK} stroke="none" /><circle cx="7" cy="-94" r="2.7" fill={INK} stroke="none" />
            <path d="M-12-100q4-3 9-1M3-101q5-2 9 1" fill="none" stroke={SALT} strokeWidth="3" /><path d="M-13-89q3 2 5 0M8-89q3 2 5 0" fill="none" strokeWidth="1.4" />
            <ellipse className="dl-mouth" cy="-78.5" rx="5" ry="3.8" fill={INK} stroke="none" />
            <path d="M0-86Q-9-90-14-82-18-77-23-81-20-73-12-75-5-77 0-82 5-77 12-75 20-73 23-81 18-77 14-82 9-90 0-86Z" fill={SALT} strokeWidth="2" /><path d="M-2-93q-3 6 2 6" fill="none" strokeWidth="1.8" />
            <path d="M-24-100Q-34-126-10-136 16-143 26-122 31-110 24-100 0-111-24-100Z" fill={RED} /><path d="M-27-112Q0-124 26-106M-22-126Q6-132 27-114M-25-104Q-8-116 14-138" fill="none" stroke={PEACH} strokeWidth="2.4" />
          </>}
        </g>
        <g transform={`scale(${lampSide} 1)`}>
          <Arm d="M17-66Q27-50 38-60" x={39} y={-61} />
          <path d="M27-70H55Q53-59 41-59 29-59 27-70Z" fill={CLAY} /><path d="M27-70H55" strokeWidth="3.4" />
          <g transform={wind ? "rotate(34 41 -70)" : undefined}><g className="dl-flame"><path d="M41-94Q51-80 47-73 41-67 35-73 31-80 41-94Z" fill={FLAME} strokeWidth="2.2" /><path d="M41-84Q45-77 41-72 37-77 41-84Z" fill={PEACH} stroke="none" /></g></g>
        </g>
      </g>
    </g>
  );
});

/** What gives the way away at each turn, drawn so it works without sound. */
function Clue({ l, phase }: { l: Layout; phase: Phase }) {
  const { right: x, top: t, base: b, ow, line } = l, H = b - t;
  if (phase === "turn1") return (
    <g fill="none" stroke={SEA} strokeWidth={line * 1.15} strokeLinecap="round">
      {[0.28, 0.42, 0.56].map((v, i) => {
        const y = round(t + H * v), a = round(x + ow * (0.36 - i * 0.07)), s = round(ow * 0.31), q = round(ow * 0.08), c = round(ow * 0.13);
        return <path key={v} className="dl-air" style={{ animationDelay: `${-i * 0.7}s` }} pathLength="100" d={`M${a} ${y}q${-s / 2} ${-q * 2} ${-s} 0t${-s} 0${i === 1 ? `t${-s * 0.6} 0` : `q${-c * 1.6} ${q * 1.4} ${-c * 1.9} ${-c * 0.5}q0 ${-c} ${c} ${-c * 0.7}`}`} />;
      })}
    </g>
  );
  if (phase === "turn2") return <>{[[-0.29, 0.13, 1], [0.03, 0.08, 1.25], [0.31, 0.12, 0.9]].map(([a, y, k], i) => <Bat key={a} hangs x={x + a * ow} y={t + y * H} k={k * Math.min(H / 125, ow / 88)} late={i * 0.7} className="dl-hang" />)}</>;
  if (phase === "turn4") {
    const y = t + H * 0.45, r = ow * 0.075;
    return <g className="dl-far"><path d={`M${round(x - r * 2.3)} ${round(y + r * 2.9)}L${round(x - r * 1.9)} ${round(y - r * 1.6)}L${round(x + r * 0.3)} ${round(y - r * 2.7)}L${round(x + r * 2.2)} ${round(y - r)}L${round(x + r * 2.3)} ${round(y + r * 2.9)}Z`} fill={PLUM} /><path d={`M${round(x - r)} ${round(y + r * 1.7)}L${round(x - r * 0.8)} ${round(y - r * 0.8)}L${round(x + r * 0.2)} ${round(y - r * 1.5)}L${round(x + r)} ${round(y - r * 0.5)}L${round(x + r)} ${round(y + r * 1.7)}Z`} fill={SALT} /></g>;
  }
  return null;
}

/** Inside: the passage, the light of one lamp, and Tukaram. */
function Cave({ l, phase, talking, onWay }: { l: Layout; phase: Phase; talking: boolean; onWay: SceneProps["onWay"] }) {
  const id = useId(), turn = phase.startsWith("turn"), wall = phase.startsWith("wall"), n = (/\d/.exec(phase)?.[0] ?? "1") as keyof typeof LOOKS;
  const look = useMemo<Look>(() => (wall ? { shape: 0, steps: 0, seed: 50 + Number(n), wall: true } : LOOKS[n]), [wall, n]);
  const lx = round(l.cx + (turn ? -1 : 1) * FLAME_AT.x * l.k), ly = round(l.feet + FLAME_AT.y * l.k), far = Math.max((l.right - l.cx + l.ow / 2) * 1.16, l.base - l.top) * (wall ? 0.72 : 1), u = l.k * 0.62;
  return (
    <g key={`${wall}${n}`} className={phase === "waiting" ? undefined : "dl-walk"} style={{ transformOrigin: `${l.cx}px ${round(l.base * 0.8)}px` }} aria-hidden="true">
      <clipPath id={`${id}a`}><circle className="dl-ring" cx={lx} cy={ly} style={{ r: `${round(far)}px` }} r={round(far)} /></clipPath>
      <clipPath id={`${id}b`}><circle className="dl-ring" cx={lx} cy={ly} style={{ r: `${round(far * 0.62)}px` }} r={round(far * 0.62)} /></clipPath>
      {/* the opacity makes the browser cut each layer once, as a whole. Otherwise its edge shows as a thin line inside the openings */}
      <Rock l={l} look={look} c={DARK} />
      <g clipPath={`url(#${id}a)`} opacity=".999"><Rock l={l} look={look} c={DIM} /></g>
      <g clipPath={`url(#${id}b)`} opacity=".999"><Rock l={l} look={look} c={NEAR} /></g>
      {turn && <Clue l={l} phase={phase} />}
      {turn && (["left", "right"] as const).map((s) => (
        <g key={s} className="dl-way" onClick={() => onWay(s)}>
          <rect x={round(l[s] - l.ow * 0.54)} y={l.top - 4} width={round(l.ow * 1.08)} height={round(l.h - l.top)} fill="#fff" fillOpacity="0" />
          <path d={mouth(l, s, look.shape)} fill="none" stroke={PEACH} strokeWidth={l.line * 2} strokeLinejoin="round" />
        </g>
      ))}
      <g pointerEvents="none">
        {wall && <>
          <Bat x={l.w * 0.17} y={l.h * 0.6} k={u} className="dl-out" /><Bat x={l.w * 0.8} y={l.h * 0.5} k={u * 1.25} late={0.12} className="dl-out dl-from-right" /><Bat x={l.w * 0.29} y={l.h * 0.42} k={u * 0.7} late={0.25} className="dl-out" />
          <Bat x={l.w * 0.4} y={l.h * 0.5} k={u} late={0.1} className="dl-past" /><Bat x={l.w * 0.62} y={l.h * 0.45} k={u} late={0.35} className="dl-past dl-from-right" />
        </>}
        <ellipse cx={l.cx} cy={l.feet} rx={round(29 * l.k)} ry={round(5 * l.k)} fill={INK} />
        <g transform={`translate(${l.cx} ${l.feet}) scale(${l.k})`}><Tukaram talking={talking} turned={turn} look={phase === "turn3" ? -1 : 1} feels={phase === "turn1"} wind={phase === "turn1"} /></g>
      </g>
    </g>
  );
}

/** The way out: dark rock all round, a doorway, and daylight falling in. The top left stays dark for the title. */
function Doorway({ l, near, talking }: { l: Layout; near: boolean; talking: boolean }) {
  const id = useId(), { w, h, base: b, phone, line } = l, { x, top } = l.door, half = l.door.half * (near ? 1.12 : 1), H = b - top;
  const look = useMemo<Look>(() => ({ shape: 0, steps: 0, seed: 71, wall: true }), []);
  const edge = (g: number) => `M${round(x - half - g)} ${b}L${round(x - half * 0.96 - g)} ${round(top + H * 0.3)}L${round(x - half * 0.62 - g * 0.6)} ${round(top + H * 0.06 - g * 0.7)}L${round(x - half * 0.1)} ${round(top - g)}L${round(x + half * 0.5 + g * 0.5)} ${round(top + H * 0.05 - g * 0.8)}L${round(x + half * 0.95 + g)} ${round(top + H * 0.26)}L${round(x + half + g)} ${b}Z`;
  // Close up only his head and chest are in the picture, and his turban stays under the buttons.
  const k = near ? Math.min((h - (phone ? 112 : h * 0.13)) / (phone ? 92 : 98), w / 116) : l.k * (phone ? 0.86 : 1), px = near ? (phone ? w / 2 : x - half * 0.1) : phone ? x - half * 0.5 : x - half * 0.95, py = near ? round(h + (phone ? 46 : 42) * k) : l.feet;
  return (
    <g className="dl-out-there" style={{ transformOrigin: `${round(x)}px ${b}px` }} aria-hidden="true">
      <Rock l={l} look={look} c={DIM} />
      <clipPath id={id}><circle cx={round(x)} cy={round(top + H * 0.55)} r={round(half * (phone ? 1.75 : 1.9))} /></clipPath>
      <g clipPath={`url(#${id})`}><Rock l={l} look={look} c={NEAR} /></g>
      <g className="dl-open" style={{ transformOrigin: `${round(x)}px ${b}px` }}>
        <path d={`M${round(x - half)} ${b}H${round(x + half)}L${round(x + half * 2.1)} ${h + 9}H${round(x - half * 2.3)}Z`} fill={LAMP} /><path d={`M${round(x - half * 0.7)} ${b}H${round(x + half * 0.7)}L${round(x + half * 1.35)} ${h + 9}H${round(x - half * 1.5)}Z`} fill={SALT} />
        <path d={edge(phone ? 13 : 34)} fill={LAMP} stroke={INK} strokeWidth={line} strokeLinejoin="round" />
        <path d={edge(0)} fill={SALT} />
        <path d={`M${round(x - half)} ${b}L${round(x - half * 0.985)} ${round(b - H * 0.2)}Q${round(x - half * 0.5)} ${round(b - H * 0.32)} ${round(x)} ${round(b - H * 0.17)}T${round(x + half * 0.985)} ${round(b - H * 0.22)}L${round(x + half)} ${b}Z`} fill={PEACH} />
        <path d={edge(0)} fill="none" stroke={INK} strokeWidth={line} strokeLinejoin="round" />
      </g>
      <g transform={`translate(${round(px)} ${py}) scale(${round(k * 100) / 100})`}><Tukaram talking={talking} /></g>
    </g>
  );
}

/** A steep hill with fort walls, after photographs of the real one. Ground at 0, 560 wide, 300 tall. */
const Hill = memo(function Hill() {
  const wall = (x: number, y: number, w: number, h: number, fill: string, n: number) => <path d={`M${x} ${y}V${y - h}${range(n).map(() => `v-7h${round(w / (n * 2 - 1))}v7h${round(w / (n * 2 - 1))}`).join("").replace(/h[\d.]+$/, "")}V${y}Z`} fill={fill} />;
  return (
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
      <path d="M-280 4L-262-40-232-52-222-128-168-150-150-196-104-210-84-238 60-240 118-226 142-186 186-150 200-92 238-74 252-40 284 4Z" fill={CLAY} />
      {/* the side away from the sun, and the ledges */}
      <path d="M-280 4L-262-40-232-52-222-128-168-150-150-196-104-210-84-238-40-239-66-190-112-164-104-112-150-88-140-40-168 4Z" fill={ROSE} />
      <path d="M-66-190L8-198 60-184 142-186M-104-112L-20-128 60-112 120-122 200-92M-140-40L-40-58 60-40 150-56 252-40" fill="none" />
      <path d="M-20-128L-30-92M60-112L66-76M120-122L126-88M-60-190L-52-160M30-190L36-158M-40-58L-46-24M90-46L96-12M160-52L170-16M-178-96L-184-62" fill="none" strokeWidth="3" />
      {/* the top: a square bastion and a long wall */}
      {wall(20, -234, 100, 20, WINE, 7)}{wall(-44, -236, 74, 42, WINE, 5)}<path d="M-2-236V-278H30V-236Z" fill={ROSE} />
      <path d="M-104-208V-246H-78V-208ZM-97-208V-228Q-91-238-85-228V-208Z" fill={PLUM} />
      {/* the round pavilion on its bastion */}
      <path d="M-226-122V-164H-138V-122Z" fill={WINE} /><path d="M-230-164V-192H-134V-164Z" fill={SALT} /><path d="M-236-190H-128V-200H-236Z" fill={LAMP} />
      {range(5).map((i) => <path key={i} d={`M${-223 + i * 17.5}-166V-178q6-9 12 0V-166Z`} fill={INK} stroke="none" />)}
      {/* the wall round the foot */}
      {wall(-292, 6, 584, 28, WINE, 27)}<path d="M-26 6V-46H26V6Z" fill={ROSE} /><path d="M-13 6V-20Q0-38 13-20V6Z" fill={INK} />
    </g>
  );
});

/** Outside, looking back at the fort from under the last of the rock. */
function Outside({ l, talking }: { l: Layout; talking: boolean }) {
  const { w, h, phone, line } = l, g = h - (phone ? h * 0.1 : h * 0.13), roof = phone ? 116 : h * 0.16, k = Math.min((g - roof) / 290, w * (phone ? 0.86 : 0.54) / 580), x = w * (phone ? 0.55 : 0.64), t = phone ? 80 : 212, s = phone ? w * 0.5 : Math.min(w * 0.5, 640);
  const tk = l.k * (phone ? 0.62 : 0.8);
  return (
    <g className="dl-out-there" style={{ transformOrigin: `${round(x)}px ${round(g)}px` }} aria-hidden="true">
      <path d={`M-9-9H${w + 9}V${h + 9}H-9Z`} fill={PEACH} /><circle cx={round(x + 150 * k)} cy={round(g - 235 * k)} r={round(130 * k)} fill={LAMP} />
      <path d={`M-9 ${round(g - 30 * k)}Q${round(w * 0.2)} ${round(g - 80 * k)} ${round(w * 0.42)} ${round(g - 34 * k)}T${w + 9} ${round(g - 56 * k)}V${h}H-9Z`} fill="#f3a98a" />
      <g transform={`translate(${round(x)} ${round(g)}) scale(${round(k * 100) / 100})`}><Hill /></g>
      <path d={`M-9 ${round(g)}H${w + 9}V${h + 9}H-9Z`} fill={RED} stroke={INK} strokeWidth={line} /><path d={`M${round(x - 14 * k)} ${round(g)}H${round(x + 14 * k)}L${round(x + 70 * k)} ${h + 9}H${round(x - 90 * k)}Z`} fill={LAMP} stroke={INK} strokeWidth={line} />
      <path d={`M-9-9H${round(s * 1.16)}L${round(s * 1.04)} ${round(t * 0.55)}L${round(s * 0.9)} ${round(t * 0.98)}L${round(s * 0.52)} ${round(t * 1.05)}L${round(s * 0.24)} ${round(t * 1.22)}L${round(s * 0.13)} ${round(h * 0.62)}L${round(s * 0.07)} ${round(h * 0.86)}L${round(s * 0.1)} ${h + 9}H-9Z`} fill={INK} />
      <path d={`M${round(s * 0.2)} ${round(t * 1.12)}L${round(s * 0.08)} ${round(h * 0.6)}L${round(s * 0.03)} ${h}M${round(s * 0.5)} ${round(t * 0.98)}L${round(s * 0.2)} ${round(t * 1.12)}L-9 ${round(t * 1.2)}`} fill="none" stroke={PLUM} strokeWidth={line} />
      <g transform={`translate(${round(phone ? w * 0.15 : w * 0.22)} ${l.feet}) scale(${round(tk * 100) / 100})`}><Tukaram talking={talking} /></g>
    </g>
  );
}

export default function Scene({ phase, talking, label, onWay }: SceneProps) {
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
  return (
    <svg ref={svg} className="dl-scene" viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label}>
      {phase === "light" || phase === "why" ? <Doorway key={phase} l={l} near={phase === "why"} talking={talk} /> : phase === "done" ? <Outside l={l} talking={talk} /> : <Cave l={l} phase={phase} talking={talk} onWay={onWay} />}
    </svg>
  );
}
