"use client";
// The Hawa Mahal picture. Play.tsx says which moment it is, this file draws it.
// One unit is one screen pixel. Gulab, the people and the palace front are drawn in their own units and scaled.
import { memo, useId, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import type { Phase, SceneProps } from "./scene-types";
import "./scene.css";

const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", LAMP = "#ffc83d", PEACH = "#ffd9a0";
const PLUM = "#6b1d3f", WINE = "#8f2a48", PINK = "#e8836e", ROSE = "#c9566a", GREEN = "#2b8073", LEAF = "#1f5f5c", SKIN = "#9c5a36";
/** The room from hot to cool: wall, upper wall, floor. Always dark enough for the title. */
const ROOM = [["#cf3f2b", "#a92e2b", "#7a2230"], ["#b03c42", "#8e2c3c", "#692238"], ["#86405c", "#6c304e", "#50233f"], ["#4a5674", "#3b4562", "#33304f"], ["#1f6c78", "#1a5866", "#1b4157"]];
/** Before the first measure. */
const FIRST = { w: 1440, h: 640 };

const round = (n: number) => Math.round(n * 10) / 10;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

type Box = { x: number; y: number; w: number; h: number }; // x is the middle, y the top
type Layout = ReturnType<typeof layoutFor>;
function layoutFor(w: number, h: number) {
  const phone = w <= 700;
  // The title covers the top left, the buttons the top right: down to about 107px on a phone, 196px on a wide screen.
  const free = phone ? 111 : Math.min(204, h * 0.34), floor = phone ? Math.min(h - 7, Math.max(h * 0.9, free + 136)) : h * 0.88;
  const mid = phone ? w * 0.645 : 0, col = phone ? Math.max(44, mid / 5.35) : Math.min(((floor - 28 - free) / 3) * 0.84, w * 0.076);
  const row = Math.max(44, Math.min((floor - (phone ? 3 : 28) - free) / 3, col * (phone ? 1.5 : 1.22))), big = phone ? mid - col * 4 : col * 1.75, half = col * 2 + big / 2;
  const cx = phone ? (w - half * 2) * 0.53 + half : w * 0.52, left = cx - half, right = cx + half, top = floor - row * 3 - (phone ? Math.min(12, (floor - 3 - free - row * 3) / 2 + 2) : 14);
  // Twelve small ones, three rows of four, with the big one in the middle.
  const cells: Box[] = range(12).map((i) => { const c = i % 4; return { x: round((c < 2 ? left : right - col * 4) + (c + 0.5) * col), y: round(top + Math.floor(i / 4) * row), w: col, h: row }; });
  const panes = cells.map((c) => { const pw = c.w * 0.68, ph = Math.min(c.h * 0.84, pw * 1.5); return { x: c.x, y: round(c.y + (c.h - ph) / 2), w: round(pw), h: round(ph) }; });
  const bw = big * 0.8, bh = Math.min(row * 3 - 6, bw * (phone ? 2.7 : 2.2)), bigger: Box = { x: cx, y: round(top + (row * 3 - bh) / 2), w: round(bw), h: round(bh) };
  // "seen": we stand right at the big window, so it fills the place of the whole wall.
  const leaf = half * 0.21, wide: Box = { x: cx, y: round(phone ? Math.max(free + 6, floor - half * 2) : free + 6), w: round((half - leaf) * 2), h: 0 };
  wide.h = round(floor - 5 - wide.y);
  const under = phone ? 80 : free, feet = h - (phone ? 5 : 16);
  const k = Math.min((feet - under) / 132, phone ? left / 78 : left / 90, h * 0.0042);
  const nearK = Math.min((h - under - 6) / 88, w / (phone ? 146 : 108)), near = { x: phone ? Math.max(34 * nearK, w * 0.25) : w * 0.2, y: h + 38 * nearK, k: nearK };
  const zone = phone ? w - right - 8 : Math.min(w - right - 40, col * 2.4), rod = phone ? Math.max(free + 5, top - 4) : top - 6;
  const cloth = { x: right + (phone ? 6 : col * 0.35), y: rod, w: zone * 0.52, h: Math.min(floor - 8 - rod, zone * 4), swing: zone * 0.28 };
  return { w, h, phone, free, floor, cx, col, row, half, leaf, top, left, right, cells, panes, big: bigger, wide, feet, k, gulab: { x: left - (phone ? 42 : 48) * k, y: feet, k }, near, zone, cloth, line: phone ? 2.4 : 4 };
}

/** The palace's own arch: straight sides and a pointed, curling top. */
function arch({ x, y, w, h }: Box, g = 0) {
  const r = w / 2 + g, a = w * 0.52, b = y + h + g, p = (dx: number, dy: number) => `${round(x + dx)} ${round(y + dy)}`;
  return `M${p(-r, h + g)}L${p(-r, a)}Q${p(-r, a * 0.36 - g)} ${p(-r * 0.5, a * 0.34 - g)}Q${p(-r * 0.16, a * 0.26 - g)} ${p(0, -g)}Q${p(r * 0.16, a * 0.26 - g)} ${p(r * 0.5, a * 0.34 - g)}Q${p(r, a * 0.36 - g)} ${p(r, a)}L${round(x + r)} ${round(b)}Z`;
}
/** Two closed shutters with panels and a ring to pull. */
function Shutters({ b, line }: { b: Box; line: number }) {
  const tall = b.h > b.w * 1.8, a = b.w * 0.52, rows = tall ? 3 : 1, ph = (b.h - a - b.w * 0.08) / rows, q = b.w * 0.3;
  return (
    <g stroke={INK} strokeWidth={line} strokeLinejoin="round">
      <path d={arch(b)} fill={GREEN} />
      {range(rows).map((i) => [-1, 1].map((s) => <rect key={`${i}${s}`} x={round(b.x + s * b.w * 0.25 - q / 2)} y={round(b.y + a + i * ph)} width={round(q)} height={round(ph * 0.8)} fill={LEAF} strokeWidth={line * 0.6} />))}
      <path d={`M${b.x} ${b.y}V${round(b.y + b.h)}`} />
      {[-1, 1].map((s) => <circle key={s} cx={round(b.x + s * b.w * 0.085)} cy={round(b.y + b.h * 0.56)} r={round(Math.max(1.8, b.w * 0.045))} fill={SALT} strokeWidth={line * 0.6} />)}
    </g>
  );
}

const WEAR = [RED, PLUM, GREEN, WINE, PINK, LEAF];
/** Someone walking past, from the side. Feet at 0 0, about 44 tall. They never look at us. */
const Walker = memo(function Walker({ n }: { n: number }) {
  const wear = WEAR[n % 6], hat = WEAR[(n + 3) % 6], kind = n % 4;
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      <path d={kind === 1 ? "M-6-26H6L10 0H-10Z" : "M-6-26H6L7-7 6 0H1L0-7-2 0H-7Z"} fill={wear} />
      <path d="M-1-22L7-15 11-18" fill="none" strokeWidth="5" strokeLinecap="round" /><path d="M-1-22L7-15 11-18" fill="none" stroke={SKIN} strokeWidth="2" strokeLinecap="round" />
      <path d="M-6-32a6 6 0 0 1 12-2l3 3-3 1a6 6 0 0 1-12-2Z" fill={SKIN} /><circle cx="3.4" cy="-33" r="1.2" fill={INK} stroke="none" />
      {kind === 1 ? <><path d="M5-38Q-2-44-8-35L-9-17-3-24Z" fill={hat} /><path d="M-7-41Q-8-52 0-52T7-41Z" fill={PEACH} /></> : kind === 3 ? <><path d="M-6-35Q0-42 6-36Z" fill={INK} /><path d="M-12-39H12L9-46H-9Z" fill={PEACH} /><circle cx="-4" cy="-47" r="3.5" fill={RED} /><circle cx="4" cy="-47" r="3.5" fill={GREEN} /></> : <path d="M-8-35Q-9-45 1-45 10-44 7-36 0-39-8-35Z" fill={hat} />}
    </g>
  );
});
/** People walking along a line. After six they repeat, so moving by six starts again without a jump. */
function Street({ x, y, w, k, gap, back, slow }: { x: number; y: number; w: number; k: number; gap: number; back?: boolean; slow: number }) {
  return (
    <g transform={`translate(${round(back ? x + w : x)} ${round(y)}) scale(${back ? -1 : 1} 1)`}>
      <g className="hm-street" style={{ ["--far" as string]: `${round(gap * 6)}px`, animationDuration: `${slow}s` }}>
        {range(Math.ceil(w / gap) + 7).map((i) => <g key={i} transform={`translate(${round((i - 5.6) * gap)} 0) scale(${round(k * 100) / 100})`}><Walker n={(i * 5) % 6 + (i % 2) * 6} /></g>)}
      </g>
    </g>
  );
}

/** Someone in the market staring up at us. The head is 20 wide, round 0 0. */
function Starer({ n, x, y, k, points }: { n: number; x: number; y: number; k: number; points?: 1 | -1 }) {
  const wear = WEAR[(n * 5 + 1) % 6], hat = WEAR[(n * 5 + 3) % 6], woman = n % 3 === 1;
  return (
    <g transform={`translate(${round(x)} ${round(y)}) scale(${round(k * 100) / 100})`}><g className="hm-stare" style={{ animationDelay: `${(n % 5) * 0.13}s` }} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-13 40Q-15 9 0 8T13 40Z" fill={wear} />
      {woman && <path d="M-13 16Q-16-13 0-14T13 16Q0 8-13 16Z" fill={hat} />}
      <circle r="10" fill={n % 2 ? "#b97046" : SKIN} />
      {woman ? <path d="M-10-2Q-8-10 0-10T10-2Q4-8 0-8T-10-2Z" fill={INK} /> : <path d="M-12-4Q-14-17 1-17 15-16 12-4 0-10-12-4Z" fill={hat} />}
      {[-4.3, 4.3].map((e) => <g key={e}><circle cx={e} cy="-1.5" r="3.9" fill={SALT} strokeWidth="1.3" /><circle cx={e} cy="-2.4" r="1.8" fill={INK} stroke="none" /></g>)}
      <ellipse cy="6" rx="2.2" ry="2.6" fill={INK} stroke="none" />{n % 4 === 0 && <path d="M-6 4Q-3 1 0 3 3 1 6 4" fill="none" strokeWidth="2.4" />}
      {points && <g transform={`scale(${points} 1)`}><path d="M9 20Q19 10 17-13" fill="none" strokeWidth="8" /><path d="M9 20Q19 10 17-13" fill="none" stroke={wear} strokeWidth="4.6" /><path d="M17-17V-26" strokeWidth="5" /><circle cx="17" cy="-15" r="3.6" fill={SKIN} strokeWidth="1.5" /><path d="M17-17V-26" stroke={SKIN} strokeWidth="2.4" /></g>}
    </g></g>
  );
}

type Mood = "hot" | "shock" | "cool" | "talk";
const Arm = ({ d, x, y, bx, by }: { d: string; x: number; y: number; bx: number; by: number }) => (
  <g strokeLinecap="round" fill="none"><path d={d} stroke={INK} strokeWidth="12" /><path d={d} stroke={SKIN} strokeWidth="7.4" />
    <path d={`M${bx - 4} ${by}h8M${bx - 4} ${by + 4}h8`} stroke={INK} strokeWidth="4.6" /><path d={`M${bx - 4} ${by}h8M${bx - 4} ${by + 4}h8`} stroke={SALT} strokeWidth="2.4" /><circle cx={x} cy={y} r="5.6" fill={SKIN} stroke={INK} strokeWidth="2.2" /></g>
);
/** Gulab. Feet at 0 0, about 128 tall. A wide skirt, a dotted scarf over her hair, white bangles. */
const Gulab = memo(function Gulab({ talking, mood }: { talking: boolean; mood: Mood }) {
  return (
    <g className={talking ? "hm-talking" : undefined} stroke={INK} strokeWidth="2.6" strokeLinejoin="round">
      <path d="M-12-3h9M3-3h9" strokeWidth="8" strokeLinecap="round" /><path d="M-12-3h9M3-3h9" stroke={SKIN} strokeWidth="3.6" strokeLinecap="round" />
      {/* the scarf behind her back */}
      <path d="M-20-104Q-31-70-28-34L-12-40H12L25-38Q29-72 20-104Z" fill={PEACH} />
      <path d="M-12-62H12Q26-38 32-9 0 2-32-9-26-38-12-62Z" fill={PLUM} /><path d="M-30-17Q0-7 30-17L32-9Q0 2-32-9Z" fill={RED} /><path d="M-29-22Q0-12 29-22" fill="none" stroke={PEACH} strokeWidth="2.6" />
      <path d="M-6-60Q-13-38-15-17M6-60Q13-38 15-17M0-60V-14" fill="none" strokeWidth="1.8" />
      <path d="M-15-80Q0-72 15-80L14-60H-14Z" fill={GREEN} /><path d="M-14-62H14" stroke={PEACH} strokeWidth="3" />
      {mood === "shock" ? null : <Arm d={mood === "talk" ? "M-15-74Q-27-60-24-48" : "M-15-74Q-27-58-13-52"} x={mood === "talk" ? -24 : -11} y={mood === "talk" ? -45 : -51} bx={mood === "talk" ? -25 : -20} by={-59} />}
      <g className="hm-head">
        <path d="M-22-78Q-30-126 0-126T22-78Q12-70 0-72-12-70-22-78Z" fill={PEACH} />
        <path d="M-17-92Q-18-117 0-117T17-92Q16-74 0-74T-17-92Z" fill={SKIN} strokeWidth="2.2" />
        <path d="M-17-94Q-17-117 0-117T17-94Q13-107 0-111-13-107-17-94Z" fill={INK} strokeWidth="1.5" />
        <path d="M0-117V-109" stroke={SALT} strokeWidth="1.8" /><circle cy="-106.5" r="3" fill={SALT} strokeWidth="1.6" />
        {[[-21, -108], [-25, -92], [-12, -121], [12, -121], [21, -108], [25, -92]].map(([x, y]) => <circle key={x} cx={x * 0.93} cy={y} r="1.7" fill={RED} stroke="none" />)}
        {mood === "shock" ? [-7, 7].map((e) => <g key={e}><circle cx={e} cy="-94" r="5" fill={SALT} strokeWidth="1.8" /><circle cx={e + 1.4} cy="-94" r="2.2" fill={INK} stroke="none" /></g>)
          : mood === "cool" && !talking ? <path d="M-11-93q4-5 8 0M3-93q4-5 8 0" fill="none" strokeWidth="2.4" strokeLinecap="round" />
          : [-7, 7].map((e) => <g key={e} className="hm-blink"><circle cx={e} cy="-94" r="2.8" fill={INK} stroke="none" /></g>)}
        <path d={mood === "shock" ? "M-12-102q5-4 8-1M12-102q-5-4-8-1" : mood === "hot" ? "M-11-101l7 -2M11-101l-7 -2" : "M-11-100q4-3 8-1M11-100q-4-3-8-1"} fill="none" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M-1-92q-3 4 1 5" fill="none" strokeWidth="1.7" strokeLinecap="round" /><circle cx="3.4" cy="-88" r="1.5" fill={SALT} strokeWidth="1" />
        <circle cx="-17" cy="-83" r="2.6" fill={SALT} strokeWidth="1.5" /><circle cx="17" cy="-83" r="2.6" fill={SALT} strokeWidth="1.5" />
        {talking ? <path className="hm-mouth" d="M-6-83H6Q5-76 0-76T-6-83Z" fill={INK} strokeWidth="1.5" /> : mood === "shock" ? <ellipse cy="-80" rx="3.4" ry="4" fill={INK} stroke="none" />
          : <path d={mood === "hot" ? "M-5-79q5-4 10 0" : "M-7-83q7 8 14 0"} fill="none" strokeWidth="2.2" strokeLinecap="round" />}
        {mood === "hot" && <path className="hm-sweat" d="M-15-108q-5 7 0 8 5-1 0-8Z" fill={SALT} strokeWidth="1.5" />}
      </g>
      {/* the end of the scarf across her front */}
      <path d="M-20-80Q-4-66 20-78L18-71Q6-62-2-61L-16-36-24-40-13-64Q-20-70-20-80Z" fill={PEACH} /><path d="M-9-66h.1M-13-54h.1M-17-44h.1M4-68h.1" stroke={RED} strokeWidth="3.4" strokeLinecap="round" />
      {mood === "hot" ? (
        <g className="hm-fan"><path d="M20-54V-96" strokeWidth="6" strokeLinecap="round" /><path d="M20-54V-96" stroke={PEACH} strokeWidth="2" /><path d="M22-98H42Q44-84 40-72H22Z" fill={RED} /><path d="M28-98V-72M35-98V-72" stroke={SALT} strokeWidth="2" /><Arm d="M15-74Q30-60 21-59" x={20} y={-60} bx={24} by={-70} /></g>
      ) : mood === "shock" ? <><Arm d="M-15-74Q-34-68-20-82" x={-18} y={-83} bx={-26} by={-75} /><Arm d="M15-74Q34-68 20-82" x={18} y={-83} bx={26} by={-75} /></>
        : mood === "talk" ? <g className="hm-wave"><Arm d="M15-74Q32-60 32-80" x={32} y={-83} bx={32} by={-75} /></g> : <Arm d="M15-74Q27-58 13-52" x={11} y={-51} bx={20} by={-59} />}
    </g>
  );
});

/** The thin cloth on its rod. `lift` is 0 when it hangs limp and 1 when it dances. */
function Cloth({ l, lift }: { l: Layout; lift: number }) {
  const { x, y, w, h, swing } = l.cloth, a = w * 0.42 * lift, sag = h * 0.02 + w * 0.16 * lift;
  const down = (dx: number, end = h) => `${round(dx + a)} ${round(h * 0.28)} ${round(dx - a)} ${round(h * 0.62)} ${round(dx)} ${round(end)}`, up = (dx: number) => `${round(dx - a)} ${round(h * 0.62)} ${round(dx + a)} ${round(h * 0.28)} ${round(dx)} 0`;
  const wave = (from: number) => `Q${round(w * 0.25)} ${round(from + sag)} ${round(w * 0.5)} ${round(from)}T${round(w)} ${round(from)}`;
  const lean = (Math.atan((swing * lift) / h) * 180) / Math.PI;
  return (
    <g transform={`translate(${round(x)} ${round(y)})`} stroke={INK} strokeWidth={l.line} strokeLinejoin="round">
      <g className="hm-lift" style={{ transform: `skewX(${round(lean)}deg) scaleY(${round((1 - lift * 0.12) * 100) / 100})` }}><g className={lift > 0.6 ? "hm-dance" : lift > 0 ? "hm-stir" : undefined}>
        <path d={`M0 0C${down(0)}${wave(h)}C${up(w)}Z`} fill={SALT} />
        <path d={`M0 ${round(h * 0.86)}${wave(h * 0.86)}L${round(w)} ${round(h)}${`Q${round(w * 0.75)} ${round(h - sag)} ${round(w * 0.5)} ${round(h)}T0 ${round(h)}`}Z`} fill={ROSE} />
        <path d={`M${round(w * 0.33)} 0C${down(w * 0.33, h * 0.8)}M${round(w * 0.67)} 0C${down(w * 0.67, h * 0.8)}`} fill="none" stroke={ROSE} strokeWidth={l.line * 0.8} />
      </g></g>
      <path d={`M${round(-w * 0.12)} 0H${round(w * 1.25)}`} strokeWidth={l.line * 3} strokeLinecap="round" /><path d={`M${round(-w * 0.12)} 0H${round(w * 1.25)}`} stroke={PEACH} strokeWidth={l.line * 1.3} strokeLinecap="round" />
    </g>
  );
}

/** One curling line of moving air from x y. `s` is about its length. */
function Air({ x, y, s, way = 1, line, late }: { x: number; y: number; s: number; way?: 1 | -1; line: number; late: number }) {
  const n = (v: number) => round(v * s), d = `M0 0q${n(0.2)} ${n(-0.2)} ${n(0.42)} ${n(-0.02)}t${n(0.4)} ${n(-0.04)}q${n(0.16)} ${n(-0.17)} ${n(0.05)} ${n(-0.24)}q${n(-0.12)} ${n(-0.02)} ${n(-0.1)} ${n(0.1)}`;
  return (
    <g transform={`translate(${round(x)} ${round(y)}) scale(${way} 1)`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[INK, SEA].map((c, i) => <path key={c} className="hm-air" style={{ animationDelay: `${-late}s` }} pathLength="100" d={d} stroke={c} strokeWidth={round(line * (i ? 1.35 : 3))} />)}
    </g>
  );
}

/** The wall and floor. The colour goes from hot to cool in flat steps. */
function Room({ l, step }: { l: Layout; step: number }) {
  const { w, h, floor, line } = l, [wall, high, ground] = ROOM[step], y = round(Math.max(l.free - 1, l.top - (l.phone ? 24 : 16))), roomy = l.top - y > 9, s = l.phone ? 13 : 26;
  return (
    <g className="hm-room">
      <path d={`M-9-9H${w + 9}V${h}H-9Z`} fill={roomy ? high : wall} />
      {roomy && <><path d={`M-9 ${y}H${w + 9}V${h}H-9Z`} fill={wall} stroke={INK} strokeWidth={line} /><path d={`M0 ${y + line}${range(Math.ceil(w / s)).map(() => `q${s / 2} ${s * 0.7} ${s} 0`).join("")}`} fill="none" stroke={PEACH} strokeWidth={line * 0.6} /></>}
      <path d={`M-9 ${round(floor)}H${w + 9}V${h + 9}H-9Z`} fill={ground} stroke={INK} strokeWidth={line} />
      <path d={range(9).map((i) => `M${round(w * (0.5 + (i - 4) * 0.13))} ${round(floor)}L${round(w * (0.5 + (i - 4) * 0.19))} ${h + 9}`).join("")} stroke={INK} strokeWidth={line * 0.6} />
    </g>
  );
}

/** The wall of windows: twelve small ones and the big one, shut. */
function Windows({ l, phase, open, onBig }: { l: Layout; phase: Phase; open: boolean[]; onBig: () => void }) {
  const id = useId(), { panes, cells, line, left, half, row } = l, works = phase === "greet" || phase === "room", calm = phase === "cool" || phase === "why";
  const p = panes[0], s = p.w / 2.6, x0 = left, x1 = left + half * 2, y0 = l.top, y1 = l.top + row * 3, drop = y1 - y0;
  const lattice = range(Math.ceil((half * 2 + drop) / s)).map((i) => `M${round(x0 - drop + i * s)} ${round(y0)}l${round(drop)} ${round(drop)}M${round(x0 + i * s)} ${round(y0)}l${round(-drop)} ${round(drop)}`).join("");
  return (
    <>
      <clipPath id={id}>{panes.map((b, i) => (calm || open[i]) && <path key={i} d={arch(b)} />)}</clipPath>
      {/* painted white lines, as on the real walls */}
      <g fill="none" stroke={PEACH} strokeWidth={line * 0.6}>{panes.map((b, i) => <path key={i} d={arch(b, line * 1.9)} />)}<path d={arch(l.big, line * 2.2)} strokeWidth={line} /></g>
      <g clipPath={`url(#${id})`}>
        <path d={`M${x0} ${y0}H${x1}V${y1}H${x0}Z`} fill={SALT} />
        {[0, 1, 2].map((r) => { const b = panes[r * 4], y = b.y + b.h; return <g key={r}><path d={`M${x0} ${y - b.h * 0.2}H${x1}V${y}H${x0}Z`} fill={PEACH} />{calm && <Street x={x0} y={y - b.h * 0.05} w={half * 2} k={(b.h * [0.52, 0.6, 0.68][r]) / 46} gap={b.w * [0.8, 0.95, 1.1][r]} back={r === 1} slow={[30, 24, 19][r]} />}</g>; })}
        <path d={lattice} stroke={WINE} strokeWidth={round(line * 0.62)} />
      </g>
      {panes.map((b, i) => (calm || open[i]) ? (
        <g key={i} stroke={INK} strokeWidth={line} strokeLinejoin="round"><path d={arch(b)} fill="none" />
          {[-1, 1].map((d) => { const x = b.x + (d * b.w) / 2, f = d * b.w * 0.17, t = b.y + b.w * 0.44; return <path key={d} d={`M${round(x)} ${round(t)}L${round(x + f)} ${round(t - b.w * 0.09)}V${round(b.y + b.h + b.w * 0.06)}L${round(x)} ${round(b.y + b.h)}Z`} fill={GREEN} strokeWidth={line * 0.8} />; })}
        </g>
      ) : <g key={i}><Shutters b={b} line={line} /></g>)}
      <g className={works ? "hm-big" : undefined} onClick={works ? onBig : undefined}><Shutters b={l.big} line={line * 1.2} /><rect x={round(left + l.col * 2)} y={round(l.top)} width={round(half * 2 - l.col * 4)} height={round(row * 3)} fill="#fff" fillOpacity="0" /></g>
      <g pointerEvents="none">{panes.map((b, i) => (calm || open[i]) && <Air key={i} x={b.x} y={b.y + b.h * 0.72} s={l.col * 0.95} way={i % 4 ? 1 : -1} line={line} late={(i * 7) % 5 * 0.5} />)}</g>
      {/* these stay when a window opens: a finger that started on one must be able to go on */}
      {works && cells.map((c, i) => <rect key={i} className={open[i] ? "hm-small" : "hm-small hm-tap"} x={round(c.x - l.col / 2)} y={c.y} width={round(l.col)} height={round(row)} fill="#fff" fillOpacity="0" />)}
    </>
  );
}

/** The big window wide open, and the whole market looking up. */
function Stares({ l }: { l: Layout }) {
  const id = useId(), b = l.wide, { line, leaf } = l, x0 = b.x - b.w / 2, y1 = b.y + b.h, k = Math.min(b.w / 125, b.h / 88), r = 10 * k, by = y1 - r * 5.1;
  return (
    <g className="hm-near" style={{ transformOrigin: `${round(b.x)}px ${round(y1)}px` }}>
      <path d={arch(b, line * 2.6)} fill="none" stroke={PEACH} strokeWidth={line} />
      <clipPath id={id}><path d={arch(b)} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={`M${round(x0)} ${b.y}h${b.w}v${b.h}h${-b.w}Z`} fill={SALT} />
        {/* houses and stalls across the street */}
        <g stroke={INK} strokeWidth={line * 0.8} strokeLinejoin="round">
          <path d={`M${round(x0 - 9)} ${round(by)}V${round(b.y + b.h * 0.24)}h${round(b.w * 0.36)}v${round(b.h * 0.07)}h${round(b.w * 0.3)}v${round(-b.h * 0.1)}h${round(b.w * 0.42)}V${round(by)}Z`} fill={PINK} />
          {range(5).map((i) => <path key={i} d={arch({ x: x0 + b.w * (0.12 + i * 0.19), y: b.y + b.h * 0.33, w: b.w * 0.06, h: b.h * 0.12 })} fill={WINE} />)}
          <path d={`M${round(x0 - 9)} ${round(by - r * 1.5)}h${b.w + 18}V${y1}H${round(x0 - 9)}Z`} fill={PEACH} />
          {[0.2, 0.78].map((f, j) => range(4).map((i) => <path key={`${j}${i}`} d={`M${round(x0 + b.w * f + (i - 2) * r * 1.3)} ${round(by - r * 2.7)}h${round(r * 1.3)}v${round(r * 1.2)}q${round(-r * 0.65)} ${round(r * 0.7)} ${round(-r * 1.3)} 0Z`} fill={i % 2 ? SALT : j ? GREEN : RED} />))}
        </g>
        {[-2, -1, 0, 1, 2].map((i) => <Starer key={i} n={i + 2} x={b.x + i * r * 2.5} y={by + r * (i % 2 ? 0.5 : 0.1)} k={k * 0.86} points={i === -1 ? -1 : i === 0 || i === 1 ? 1 : undefined} />)}
        {[-1.5, -0.5, 0.5, 1.5].map((i, j) => <Starer key={i} n={j + 6} x={b.x + i * r * 3} y={y1 - r * (j % 2 ? 1.6 : 2)} k={k * 1.08} />)}
      </g>
      <g stroke={INK} strokeWidth={line * 1.2} strokeLinejoin="round"><path d={arch(b)} fill="none" />
        {[-1, 1].map((d) => { const x = b.x + (d * b.w) / 2, t = b.y + Math.min(b.w * 0.26, b.h * 0.3), e = x + d * leaf * 0.82, q = (f: number) => round(x + (e - x) * f); return <g key={d}><path d={`M${round(x)} ${round(t)}L${round(e)} ${round(t - leaf * 0.4)}V${round(y1 + 3)}L${round(x)} ${round(y1)}Z`} fill={GREEN} />{[0.12, 0.56].map((v) => <path key={v} d={`M${q(0.25)} ${round(t + (y1 - t) * v)}L${q(0.75)} ${round(t + (y1 - t) * v - leaf * 0.12)}V${round(t + (y1 - t) * (v + 0.32))}H${q(0.25)}Z`} fill={LEAF} strokeWidth={line * 0.8} />)}</g>; })}
      </g>
      {[0.2, 0.5, 0.8].map((f, i) => <Air key={f} x={x0 + b.w * f} y={b.y + b.h * (i === 1 ? 0.2 : 0.36)} s={b.w * 0.36} way={i ? 1 : -1} line={line} late={i * 0.6} />)}
    </g>
  );
}

/** One small bay on the front: three faces, a window in each, and a domed top. x y is the middle of its foot. */
function Bay({ x, y, w, h, glass }: { x: number; y: number; w: number; h: number; glass: string }) {
  const c = w * 0.21, s = w * 0.43, t = -h * 0.68;
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth="2" strokeLinejoin="round">
      <path d={`M${-s} ${-h * 0.14}L${-c} 0H${c}L${s} ${-h * 0.14}Z`} fill={WINE} /><path d={`M${-s} ${-h * 0.14}V${t}H${s}V${-h * 0.14}L${c} ${-h * 0.08}H${-c}Z`} fill={ROSE} /><path d={`M${-c} ${-h * 0.08}V${t}H${c}V${-h * 0.08}Z`} fill={PINK} />
      <path d={`${arch({ x: 0, y: -h * 0.59, w: w * 0.27, h: h * 0.34 })}${arch({ x: -w * 0.32, y: -h * 0.56, w: w * 0.12, h: h * 0.29 })}${arch({ x: w * 0.32, y: -h * 0.56, w: w * 0.12, h: h * 0.29 })}`} fill={glass} strokeWidth="1.6" />
      <path d={`M${-s + 1} ${-h * 0.17}L${-c} ${-h * 0.11}H${c}L${s - 1} ${-h * 0.17}`} fill="none" stroke={SALT} strokeWidth="1.8" />
      <path d={`M0 ${-h * 0.98}V${-h * 1.13}`} stroke={SALT} strokeWidth="2.4" /><path d={`M${-w * 0.36} ${t}Q${-w * 0.4} ${-h * 0.9} 0 ${-h}Q${w * 0.4} ${-h * 0.9} ${w * 0.36} ${t}Z`} fill={PINK} /><path d={`M${-w * 0.17} ${t}Q${-w * 0.2} ${-h * 0.86} 0 ${-h}Q${w * 0.2} ${-h * 0.86} ${w * 0.17} ${t}`} fill="none" stroke={SALT} strokeWidth="1.5" />
      <path d={`M${-w * 0.5} ${t + h * 0.05}L${-w * 0.4} ${t - h * 0.03}H${w * 0.4}L${w * 0.5} ${t + h * 0.05}Z`} fill={SALT} />
    </g>
  );
}
/** The front from the street, after photographs. Ground at 0, 440 wide, 352 tall. */
const Front = memo(function Front({ lit }: { lit: boolean }) {
  const glass = lit ? LAMP : INK, floors = [{ y: -72, n: 9, w: 47, h: 60 }, { y: -138, n: 9, w: 44, h: 58 }, { y: -202, n: 5, w: 46, h: 58 }, { y: -265, n: 3, w: 44, h: 62 }];
  return (
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
      <path d="M-220 0V-138H-203V-184Q-172-204-150-196-122-206-118-216V-248Q-98-266-82-262-70-270-68-280V-310Q-34-316-22-326-8-332 0-338 8-332 22-326 34-316 68-310V-280Q70-270 82-262 98-266 118-248V-216Q122-206 150-196 172-204 203-184V-138H220V0Z" fill={ROSE} />
      <path d="M-220 0V-68H220V0Z" fill={PINK} />
      {range(7).map((i) => { const x = (i - 3) * 60, door = i === 3; return <g key={i}><path d={arch({ x, y: door ? -58 : -54, w: door ? 40 : 34, h: door ? 58 : 44 })} fill={door ? WINE : ROSE} strokeWidth="2" /><path d={arch({ x, y: door ? -58 : -54, w: door ? 40 : 34, h: door ? 58 : 44 }, 4)} fill="none" stroke={SALT} strokeWidth="1.6" />{door ? <path d={arch({ x, y: -42, w: 24, h: 42 })} fill={glass} strokeWidth="2" /> : <path d={arch({ x, y: -38, w: 13, h: 19 })} fill={glass} strokeWidth="1.6" />}</g>; })}
      {floors.map((f) => <g key={f.y}>{range(f.n).map((i) => <Bay key={i} x={(i - (f.n - 1) / 2) * f.w} y={f.y} w={f.w} h={f.h} glass={glass} />)}</g>)}
      {floors.map((f) => { const r = (f.n * f.w) / 2 + 5; return <g key={f.y}><path d={`M${-r} ${f.y + 5}H${r}V${f.y - 1}H${-r}Z`} fill={SALT} strokeWidth="2" /></g>; })}
    </g>
  );
});
/** Outside, in the market street. The sky stays dark behind the title. */
function Outside({ l, lit }: { l: Layout; lit: boolean }) {
  const { w, h, phone, line } = l, g = h - Math.max(phone ? 26 : 60, h * 0.11), k = Math.min((g - (phone ? (lit ? (h < 330 ? 78 : 108) : 116) : h * 0.07)) / 340, (w * (phone ? 0.95 : 0.58)) / 440), x = w * (phone ? 0.5 : 0.65), s = phone ? (h < 330 ? 0.62 : 1) : 1.5, tall = phone ? Math.max(1, Math.min(1.18, (g - 112) / (344 * k))) : 1;
  return (
    <g aria-hidden="true">
      <path d={`M-9-9H${w + 9}V${h}H-9Z`} fill={lit ? "#4a1535" : "#1f6c78"} />
      <path d={`M-9 ${round(g)}V${round(g - 62 * k)}H${round(w * 0.12)}V${round(g - 84 * k)}H${round(w * 0.3)}V${round(g - 52 * k)}H${round(w * 0.8)}V${round(g - 78 * k)}H${w + 9}V${round(g)}Z`} fill={lit ? PLUM : LEAF} />
      <g transform={`translate(${round(x)} ${round(g)}) scale(${round(k * 1000) / 1000} ${round(k * tall * 1000) / 1000})`}><Front lit={lit} /></g>
      <path d={`M-9 ${round(g)}H${w + 9}V${h + 9}H-9Z`} fill={lit ? WINE : PEACH} stroke={INK} strokeWidth={line} />
      <Street x={0} y={h - (phone ? 5 : 14)} w={w} k={s} gap={phone ? 72 : 170} slow={phone ? 40 : 60} />
      {[[-0.62, 0.62], [0.36, 0.86], [0.42, 0.56]].map(([a, b], i) => <Air key={a} x={x + a * 330 * k} y={g - b * 340 * k} s={(phone ? 90 : 105) * Math.max(k, 0.5)} line={line} late={i * 0.8} />)}
    </g>
  );
}

export default function Scene({ phase, talking, label, open, onSmall, onBig }: SceneProps) {
  const svg = useRef<SVGSVGElement>(null), [size, setSize] = useState(FIRST), drag = useRef<{ id: number; x: number; y: number; done: Set<number> } | null>(null);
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
    // Without this a phone starts to scroll and the finger is lost: browsers do not all follow touch-action inside an SVG.
    const hold = (e: TouchEvent) => { if ((e.target as Element).closest(".hm-small") && e.cancelable) e.preventDefault(); };
    el.addEventListener("touchstart", hold, { passive: false });
    return () => { watch.disconnect(); el.removeEventListener("touchstart", hold); };
  }, []);

  const outside = phase === "waiting" || phase === "done", works = phase === "greet" || phase === "room", seen = phase === "seen", cool = phase === "cool" || phase === "why", near = phase === "why";
  const n = cool ? 12 : open.filter(Boolean).length, who = near ? l.near : l.gulab;
  /** Opens every shut small window between the last point of the finger and this one, so a quick swipe misses none. */
  const sweep = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || !works) return;
    const box = svg.current!.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top, steps = Math.max(1, Math.ceil(Math.hypot(x - d.x, y - d.y) / 8));
    for (let s = 1; s <= steps; s++) {
      const px = d.x + ((x - d.x) * s) / steps, py = d.y + ((y - d.y) * s) / steps;
      const i = l.cells.findIndex((c) => Math.abs(px - c.x) <= c.w / 2 && py >= c.y && py < c.y + c.h);
      if (i >= 0 && !open[i] && !d.done.has(i)) { d.done.add(i); onSmall(i); }
    }
    d.x = x; d.y = y;
  };
  const start = (e: PointerEvent) => {
    if (!works || !e.isPrimary || e.button !== 0 || (e.target as Element).closest(".hm-big")) return;
    const box = svg.current!.getBoundingClientRect();
    drag.current = { id: e.pointerId, x: e.clientX - box.left, y: e.clientY - box.top, done: new Set() };
    svg.current!.setPointerCapture(e.pointerId);
    sweep(e);
  };
  const stop = () => { drag.current = null; };
  return (
    <svg ref={svg} className="hm-scene" viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label} onPointerDown={start} onPointerMove={sweep} onPointerUp={(e) => { sweep(e); stop(); }} onPointerCancel={stop}>
      {outside ? <Outside l={l} lit={phase === "done"} /> : (
        <g aria-hidden="true">
          <Room l={l} step={cool ? 4 : seen ? 2 : Math.min(3, Math.ceil(n / 3))} />
          {seen ? <Stares l={l} /> : <Windows l={l} phase={phase} open={open} onBig={onBig} />}
          <g pointerEvents="none">
            <Cloth l={l} lift={seen ? 0.75 : n / 12} />
            {!near && <ellipse cx={round(who.x)} cy={round(who.y)} rx={round(30 * who.k)} ry={round(4 * who.k)} fill={INK} />}
            <g key={near ? "near" : "far"} className={near ? "hm-near" : undefined} style={near ? { transformOrigin: `${round(who.x)}px ${l.h}px` } : undefined}><g transform={`translate(${round(who.x)} ${round(who.y)}) scale(${round(who.k * 100) / 100})`}><Gulab talking={talk} mood={seen ? "shock" : near ? "talk" : cool ? "cool" : "hot"} /></g></g>
          </g>
        </g>
      )}
    </svg>
  );
}
