"use client";
// The Golconda picture. Play.tsx says which moment it is, this file draws it and moves the camera.
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Phase, SceneProps } from "./scene-types";
import "./scene.css";

const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", LAMP = "#ffc83d", SKIN = "#8a4a2b", PEACH = "#ffd9a0";
const GROUND = 612, HILLTOP = 292;
/** Before the first measure. After that only look() moves the sun and the camera. */
const FIRST = { w: 1100, h: 640 }, SUN_AT_FIRST = "translate(890.3 205)";

type Layout = ReturnType<typeof layoutFor>;
type Cam = { x: number; y: number; w: number; h: number };
/** What the sound is doing. `u` runs 0 to 1 inside each step. */
type Fx = { phase: Phase; step: "scatter" | "gather" | "travel" | "lit"; u: number; still?: boolean };

/** World sizes for a stage of cw by ch pixels. On a phone the title covers the top 92px, so the world starts below it. */
function layoutFor(cw: number, ch: number) {
  const pad = cw <= 700 ? 92 : 0;
  const px = Math.min((ch - pad) / 700, cw / 560);
  const W = cw / px, viewH = ch / px, wide = Math.min(1, W / 900);
  const people = 1.3 - 0.15 * wide;
  // From the left edge: messenger, Bashir, gate. Extra width is shared out between them.
  const spare = Math.max(0, W - 686), loose = Math.min(1, spare / 700);
  const runner = 40 * people + spare * 0.115, road = runner + 68 * people + 22 * loose;
  const gateK = wide, gate = road + 40 * people + 155 * gateK + 25 * loose;
  const hill = Math.max(W * 0.36, 330), top = W * 0.74;
  const terrace = Math.max(96, hill * 0.22);
  const aspect = cw / ch;
  const base: Cam = { x: 0, y: 700 - viewH, w: W, h: viewH };
  const closeH = Math.max(262, 216 / aspect);
  // On a wide screen the title is at the left, so the pavilion sits right of the middle.
  const side = (w: number) => (cw <= 700 ? 0.5 : Math.max(0.5, Math.min(0.62, 1 - 120 / w)));
  const close: Cam = { x: top - closeH * aspect * side(closeH * aspect), y: 324 - closeH, w: closeH * aspect, h: closeH };
  const arriveH = Math.min(viewH, closeH * 1.3);
  const arrive: Cam = { x: top - arriveH * aspect * side(arriveH * aspect), y: 345 - arriveH, w: arriveH * aspect, h: arriveH };
  return { W, viewH, lift: 0.5 + pad / ch / 2, people, gate, gateK, hill, top, road, runner, terrace, base, close, arrive };
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), w: mix(a.w, b.w, t), h: mix(a.h, b.h, t) });
const restCam = (p: Phase, l: Layout) => (p === "top" ? l.close : l.base);

/** The path of the sound, from under the dome to the pavilion. */
function soundAt(l: Layout, t: number): [number, number] {
  const x0 = l.gate, y0 = 505, x1 = l.top - 24, y1 = 232, cx = mix(x0, x1, 0.55), cy = 395;
  return [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1];
}
function gateCam(l: Layout): Cam {
  const w = l.W * 0.62, h = l.viewH * 0.62;
  return { x: Math.min(l.W - w, Math.max(0, l.gate - w / 2)), y: Math.min(700 - h, 470 - h * l.lift), w, h };
}
function followCam(l: Layout, u: number): Cam {
  const from = gateCam(l), [sx, sy] = soundAt(l, u), k = ease(u);
  const w = mix(from.w, l.arrive.w, k), h = mix(from.h, l.arrive.h, k);
  const onSound = { x: sx - w / 2, y: sy - h * l.lift, w, h };
  const start = mixCam(from, onSound, ease(u / 0.35));
  return mixCam(start, l.arrive, ease((u - 0.55) / 0.45));
}

/* Drawing helpers, from the prototype */

function Wall({ a, b, y, h, fill, step = 24 }: { a: number; b: number; y: number; h: number; fill: string; step?: number }) {
  const n = Math.max(2, Math.round((b - a) / step)), w = (b - a) / n;
  let d = `M${a} ${y + h}V${y}`;
  for (let i = 0; i < n; i++) d += `h${w * 0.18}v-9q${w * 0.32}-13 ${w * 0.64} 0v9h${w * 0.18}`;
  return <path d={`${d}V${y + h}Z`} fill={fill} />;
}
const archPath = (x: number, y: number, w: number, h: number) =>
  `M${x - w / 2} ${y}v${-h * 0.6}q0 ${-h * 0.25} ${w / 2} ${-h * 0.4}q${w / 2} ${h * 0.15} ${w / 2} ${h * 0.4}v${h * 0.6}z`;

const Hill = memo(function Hill({ l }: { l: Layout }) {
  const { W, top: p, hill: n, terrace: r } = l;
  const towers = [[-0.18, 352], [0.2, 352], [-0.4, 436], [0.1, 436], [0.45, 436], [-0.6, 528], [-0.1, 528], [0.4, 528]];
  return (
    <>
      <path d={`M0 520Q${W * 0.2} 420 ${W * 0.42} 480T${W} 430V700H0Z`} fill="#c22f2a" />
      <path d={`M${p - n * 1.35} 640Q${p - n * 0.75} 470 ${p - n * 0.42} 380Q${p - n * 0.2} 262 ${p - 70} 262H${p + 72}Q${p + n * 0.3} 290 ${p + n * 0.55} 430T${W + 40} 560V700H${p - n * 1.35}Z`} fill="#6b1d3f" />
      <path d={`M${p + 20} 262H${p + 72}Q${p + n * 0.3} 290 ${p + n * 0.55} 430T${W + 40} 560V700H${p + 60}Q${p + 110} 470 ${p + 20} 262Z`} fill="#521638" />
      <Wall a={p - n * 0.33} b={p + n * 0.36} y={352} h={34} fill="#8f2a48" />
      <Wall a={p - n * 0.55} b={p + n * 0.62} y={436} h={40} fill="#a33550" />
      <Wall a={p - n * 0.85} b={W + 20} y={528} h={48} fill="#8f2a48" />
      {towers.map(([a, y]) => {
        const w = y > 500 ? 46 : 36, q = p + n * a;
        return (
          <g key={`${a} ${y}`}>
            <path d={`M${q - w / 2} ${y + w * 1.25}V${y - 8}q${w / 2} ${-w * 0.55} ${w} 0v${w * 1.25 + 8}z`} fill="#b8415a" />
            <path d={`M${q} ${y + w * 1.25}V${y - 8 - w * 0.27}q${w * 0.3} 0 ${w / 2} ${w * 0.27}v${w * 1.25 + 8}z`} fill="#8a2745" />
          </g>
        );
      })}
      {/* the boulders the real pavilion stands on */}
      {[[-0.8, 316, 20, 15, "#8a2745"], [-0.42, 320, 30, 20, "#a33550"], [0.02, 316, 26, 14, "#8a2745"], [0.42, 320, 30, 20, "#8a2745"], [0.8, 315, 19, 14, "#a33550"]].map(([a, y, rx, ry, c]) => (
        <ellipse key={a} cx={p + r * Number(a)} cy={y} rx={rx} ry={ry} fill={String(c)} stroke="#521638" strokeWidth="3" />
      ))}
      <path d={`M${p - n * 0.72} 600L${p - n * 0.3} 515 ${p - n * 0.46} 470 ${p - n * 0.12} 420 ${p - n * 0.2} 380 ${p - 6} 312`} fill="none" stroke={PEACH} strokeWidth="5" strokeDasharray="3 9" />
    </>
  );
});

const Pavilion = memo(function Pavilion({ l, lit }: { l: Layout; lit: boolean }) {
  const p = l.top, r = l.terrace;
  return (
    <>
      <path d={`M${p - 66} ${HILLTOP}V198h132v${HILLTOP - 198}z`} fill={INK} />
      <Wall a={p - 72} b={p + 72} y={194} h={8} fill={INK} step={18} />
      <path d={`M${p - 38} 184v-46h76v46z`} fill="#4b1a43" />
      <Wall a={p - 43} b={p + 43} y={134} h={7} fill="#4b1a43" step={16} />
      {[-69, 69].map((d) => <path key={d} d={`M${p + d - 7} 214v-46q7-15 14 0v46z`} fill={INK} />)}
      {[-42, 0, 42].map((d) => <path key={d} d={archPath(p + d, 262, 28, 50)} fill={lit && d ? LAMP : "#7a2a55"} />)}
      {[-18, 18].map((d) => <path key={d} d={archPath(p + d, 182, 22, 36)} fill={lit ? LAMP : "#7a2a55"} />)}
      <path d={`M${p} 124V78`} stroke={INK} strokeWidth="4" /><path d={`M${p} 80q16 5 14 22-7-6-14-3z`} fill={RED} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      {/* terrace: people stand on its edge */}
      <path d={`M${p - r} ${HILLTOP}h${2 * r}l-6 20H${p - r + 6}z`} fill="#b8415a" />
      <path d={`M${p + 20} ${HILLTOP}h${r - 20}l-6 20H${p + 24}z`} fill="#8a2745" />
      <path d={`M${p - r - 3} ${HILLTOP - 3}h${2 * r + 6}v6H${p - r - 3}z`} fill={SALT} />
    </>
  );
});

const Gate = memo(function Gate({ l }: { l: Layout }) {
  const { W } = l;
  return (
    <>
      <path d={`M0 606Q${W * 0.3} 588 ${W} 604V700H0Z`} fill={INK} />
      <path d={`M0 640Q${W * 0.3} 616 ${W * 0.62} 632T${W} 628`} stroke="#6b1d3f" strokeWidth="5" fill="none" />
      <g transform={`translate(${l.gate} ${GROUND}) scale(${l.gateK} 1)`}>
        <Wall a={-128} b={128} y={-190} h={190} fill="#2a7f86" />
        <path d="M60-190h68V0H84z" fill="#1d5f69" />
        <path d="M-74-204q-8-86 74-108 82 22 74 108z" fill="#f2b28a" /><path d="M8-310q74 26 66 106H30q12-60-22-106z" fill="#d98560" />
        <path d="M0-312v-26" stroke={INK} strokeWidth="5" /><circle cy="-342" r="7" fill={SALT} />
        <path d="M-84-206h168v14h-168z" fill={SALT} />
        <path d={archPath(0, 0, 150, 176)} fill={SALT} /><path d={archPath(0, 0, 126, 158)} fill={INK} />
        {[-128, 128].map((d) => (
          <g key={d}><path d={`M${d - 27} 0v-214q27-34 54 0V0z`} fill={d > 0 ? "#1d5f69" : "#3a99a0"} /><path d={`M${d - 27}-196h54v9h-54z`} fill={SALT} /></g>
        ))}
      </g>
    </>
  );
});

/** Bashir. Feet at 0 0, about 125 tall. */
function Bashir({ talking, clapping }: { talking: boolean; clapping?: boolean }) {
  return (
    <g className={`gc-person${talking ? " gc-talking" : ""}${clapping ? " gc-clapping" : ""}`}>
      <path d="M-15 0l3-36h24l3 36h-10l-5-24-5 24z" fill="#1f7f7a" />
      <g className="gc-body">
        <path d="M-20-32q-2-44 20-46 22 2 20 46z" fill={SALT} stroke={INK} strokeWidth="2.5" />
        <path d="M-20-44h40v8h-40z" fill={RED} />
        <g className="gc-head">
          <circle cy="-92" r="19" fill={SKIN} stroke={INK} strokeWidth="2.5" />
          <path d="M-22-98q-2-24 22-24t22 24q-22-9-44 0z" fill={SEA} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="13" cy="-121" r="5" fill={RED} stroke={INK} strokeWidth="2" />
          <circle cx="-6" cy="-93" r="2.7" fill={INK} /><circle cx="8" cy="-93" r="2.7" fill={INK} />
          <ellipse className="gc-mouth" cx="1" cy="-79" rx="4.5" ry="3.6" fill={INK} />
          <path d="M-10-82q6-6 11-1 6-5 11 1-6 3-11 1-6 3-11-1z" fill={INK} />
        </g>
        {([["gc-l", "M-17-66q-13 16 10 17", -4], ["gc-r", "M17-66q13 16-8 17", 7]] as const).map(([c, d, x]) => (
          <g key={c} className={c}>
            <path d={d} fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" /><path d={d} fill="none" stroke={SALT} strokeWidth="9" strokeLinecap="round" />
            <circle cx={x} cy="-50" r="6" fill={SKIN} stroke={INK} strokeWidth="1.5" />
          </g>
        ))}
      </g>
    </g>
  );
}

/** The messenger: bare legs, plum tunic, big salt turban with a tail, satchel, and a runner's staff with bells. */
function Messenger({ talking, running }: { talking: boolean; running: boolean }) {
  return (
    <g className={`gc-person${talking ? " gc-talking" : ""}${running ? " gc-running" : " gc-resting"}`}>
      {(["gc-leg-a", "gc-leg-b"] as const).map((c, i) => (
        <g key={c} className={c}>
          <path d={i ? "M5-36L8-3" : "M-5-36L-8-3"} stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <path d={i ? "M3-2h15" : "M-13-2h15"} stroke={PEACH} strokeWidth="5" strokeLinecap="round" />
        </g>
      ))}
      <g className="gc-pant">
        <path d="M-17-24l3-20h28l3 20q-17 7-34 0z" fill={PEACH} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M-18-38q-3-38 18-40 21 2 18 40z" fill="#8f2a48" stroke={INK} strokeWidth="2.5" />
        <path d="M-13-72L17-40" stroke={PEACH} strokeWidth="5" />
        <path d="M8-46h20v18H8z" fill="#d98560" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" /><path d="M8-46h20v8q-10 6-20 0z" fill="#b8415a" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <g className="gc-head">
          <path className="gc-tail" d="M-16-104q-20 0-24 22 12-2 15 5 4-14 14-17z" fill={SALT} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cy="-91" r="17" fill="#a55f38" stroke={INK} strokeWidth="2.5" />
          <path d="M-22-97q-7-28 22-30 29 2 22 30-22-10-44 0z" fill={SALT} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M-20-104q20-18 38-14M-10-123q18 4 30 18" fill="none" stroke={RED} strokeWidth="4" />
          <circle cx="0" cy="-92" r="2.6" fill={INK} /><circle cx="11" cy="-92" r="2.6" fill={INK} />
          <ellipse className="gc-mouth" cx="6" cy="-81" rx="4.5" ry="3.6" fill={INK} />
        </g>
        <path d="M-27-2V-104" stroke={INK} strokeWidth="8" strokeLinecap="round" /><path d="M-27-3V-103" stroke={PEACH} strokeWidth="4" strokeLinecap="round" />
        {[[-32, -96], [-22, -96], [-27, -90]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4.5" fill="#d98560" stroke={INK} strokeWidth="2" />)}
        <path d="M-14-66Q-28-62-27-50" fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" /><path d="M-14-66Q-28-62-27-50" fill="none" stroke="#8f2a48" strokeWidth="9" strokeLinecap="round" />
        <circle cx="-27" cy="-50" r="6" fill="#a55f38" stroke={INK} strokeWidth="1.5" />
      </g>
    </g>
  );
}

/** The king's man at the top. His arms go up when the lamp is lit. */
function Watchman({ lit }: { lit: boolean }) {
  const arm = (d: string) => <><path d={d} stroke={INK} strokeWidth="14" strokeLinecap="round" /><path d={d} stroke="#3a99a0" strokeWidth="9" strokeLinecap="round" /></>;
  return (
    <g className={lit ? "gc-cheer" : undefined}>
      <path d="M-17 0v-50q17-24 34 0V0z" fill="#3a99a0" stroke={INK} strokeWidth="3" />
      <path d="M-17-30h34v8h-34z" fill={SALT} />
      <circle cy="-76" r="19" fill={SKIN} stroke={INK} strokeWidth="3" />
      <path d="M-22-82q0-24 22-24t22 24q-22-9-44 0z" fill={RED} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="-7" cy="-76" r="2.7" fill={INK} /><circle cx="6" cy="-76" r="2.7" fill={INK} />
      <g fill="none">{lit ? <g className="gc-arms-up">{arm("M-15-48l-24-44")}{arm("M15-48l24-44")}</g> : <>{arm("M-15-48l-7 26")}{arm("M15-48l7 26")}</>}</g>
    </g>
  );
}

function LampStand({ x, lit }: { x: number; lit: boolean }) {
  return (
    <g transform={`translate(${x} ${HILLTOP - 3})`}>
      <path d="M-9 0h18l-6-6v-32h-6v32z" fill="#d98560" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M-18-47h36q-4 13-18 13t-18-13z" fill="#d98560" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      {lit && <path className="gc-flame" d="M0-47q-21-12 0-40 21 28 0 40z" fill={LAMP} stroke={INK} strokeWidth="2" strokeLinejoin="round" />}
    </g>
  );
}

function Sound({ l, fx, px }: { l: Layout; fx: Fx; px: number }) {
  if (fx.step === "lit") return null;
  if (fx.step === "scatter") {
    const y = GROUND - 50 * l.people;
    return <>{[0, 1, 2, 3].map((i) => {
      const t = fx.still ? 0.25 + i * 0.2 : fx.u * 1.39 - i * 0.13;
      return t > 0 && t < 1 ? <circle key={i} cx={l.road} cy={y} r={t * 200} strokeWidth={8 * (1 - t) + 1} opacity={1 - t} /> : null;
    })}</>;
  }
  if (fx.step === "gather") {
    // The rings hit the curved stone, turn back, and close in to one strong point.
    const y = GROUND - 50 * l.people, end = mix(y, 505, ease(fx.u)), room = 60 * l.gateK;
    return <>{[0, 1, 2].map((i) => {
      const t = Math.min(1, Math.max(0, fx.u * 1.3 - i * 0.15)), r = t < 0.5 ? mix(6, room, t * 2) : mix(room, 13 + i * 6, t * 2 - 1);
      return t > 0 ? <circle key={i} cx={l.gate} cy={end} r={r} strokeWidth={3 + t * 4} /> : null;
    })}</>;
  }
  const [x, y] = soundAt(l, fx.u), size = 20 * px, flip = x > l.top - 90 * px;
  return (
    <>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const t = fx.u - i * 0.03;
        if (t <= 0) return null;
        const [a, b] = soundAt(l, t), [c, d] = soundAt(l, t + 0.01), r = (26 - i * 2) * mix(1, 0.72, fx.u);
        return <path key={i} transform={`translate(${a} ${b}) rotate(${(Math.atan2(d - b, c - a) * 180) / Math.PI})`} d={`M-6 ${-r}Q10 0-6 ${r}`} strokeWidth={(8 - i) * mix(1, 0.75, fx.u)} opacity={1 - i * 0.12} />;
      })}
      <text x={x + (flip ? -26 : 26) * px} y={y - 24 * px} textAnchor={flip ? "end" : "start"} fontSize={size} strokeWidth={size * 0.25}>{(fx.u * 3).toFixed(1)} s</text>
    </>
  );
}

/** The one thing the visitor can tap in the picture. */
function DomeButton({ l, name, onPick }: { l: Layout; name: string; onPick: () => void }) {
  const shape = "M-84-192v-14h10q-8-86 74-108 82 22 74 108h10v14z";
  return (
    <g className="gc-dome" role="button" tabIndex={0} aria-label={name} onClick={onPick}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!e.repeat) onPick(); } }}
      transform={`translate(${l.gate} ${GROUND}) scale(${l.gateK} 1)`}>
      <rect x="-155" y="-350" width="310" height="370" fill="#fff" fillOpacity="0" />
      <g className="gc-focus" fill="none">
        <rect x="-163" y="-358" width="326" height="384" rx="10" stroke={INK} strokeWidth="13" /><rect x="-163" y="-358" width="326" height="384" rx="10" stroke={SEA} strokeWidth="6" />
      </g>
      <g className="gc-invite" fill="none" stroke={SEA} strokeWidth="9" strokeLinejoin="round">
        <path d={shape} /><path d={archPath(0, 0, 138, 167)} /><ellipse cy="4" rx="40" ry="9" fill={SEA} stroke="none" />
      </g>
    </g>
  );
}

const at = (x: number, y: number, k: number) => ({ transform: `translate(${x}px, ${y}px) scale(${k})` });
const Spot = ({ x, on }: { x: number; on: boolean }) => <ellipse cx={x} cy={GROUND + 4} rx="40" ry="9" fill={on ? SEA : SALT} fillOpacity={on ? 1 : 0.38} />;

export default function Scene({ phase, talking, label, domeLabel, onDome, onScattered, onLit }: SceneProps) {
  const svg = useRef<SVGSVGElement>(null), sun = useRef<SVGGElement>(null);
  const [size, setSize] = useState(FIRST);
  const [fxState, setFx] = useState<Fx | null>(null);
  const l = useMemo(() => layoutFor(size.w, size.h), [size]);
  const layout = useRef(l), cam = useRef<Cam | null>(null), moving = useRef(false), calls = useRef({ onScattered, onLit });
  // Only trust the sound's state if it belongs to this moment.
  const fx = fxState?.phase === phase ? fxState : null;

  const look = (c: Cam) => {
    const { base, close, top } = layout.current;
    cam.current = c;
    svg.current?.setAttribute("viewBox", `${c.x} ${c.y} ${c.w} ${c.h}`);
    // The sun is far away, so it grows less than the hill does. This also keeps it clear of the title.
    const near = ease((base.w - c.w) / (base.w - close.w));
    sun.current?.setAttribute("transform", `translate(${top} ${mix(205, 236, near)}) scale(${mix(1, 0.72, near)})`);
  };

  useLayoutEffect(() => { calls.current = { onScattered, onLit }; });

  useLayoutEffect(() => {
    const el = svg.current!;
    const measure = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (w > 0 && h > 0) setSize((s) => (s.w === w && s.h === h ? s : { w, h }));
    };
    measure();
    el.dataset.ready = "yes";
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  // A new size: keep the picture right without a camera move.
  useLayoutEffect(() => {
    layout.current = l;
    if (!moving.current && cam.current) look(phase === "clapDome" ? l.arrive : restCam(phase, l));
  }, [l]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = cam.current;
    let frame = 0, timer = 0;
    const later = (ms: number, tell: "onScattered" | "onLit") => { timer = window.setTimeout(() => calls.current[tell](), ms); };
    /** Calls draw with 0 to 1 over ms, then next. */
    const play = (ms: number, draw: (u: number) => void, next: () => void) => {
      let t0 = -1;
      const tick = (now: number) => {
        if (t0 < 0) t0 = now;
        const u = Math.min(1, (now - t0) / ms);
        draw(u);
        if (u < 1) frame = requestAnimationFrame(tick); else next();
      };
      frame = requestAnimationFrame(tick);
    };
    const rest = () => { moving.current = false; };

    if (phase === "clapDome") {
      if (still) {
        look(layout.current.arrive); setFx({ phase, step: "lit", u: 1 }); later(700, "onLit");
      } else {
        moving.current = true;
        const start = from ?? layout.current.base;
        look(start);
        play(1000, (u) => { look(mixCam(start, gateCam(layout.current), ease(u))); setFx({ phase, step: "gather", u }); }, () =>
          play(3000, (u) => { look(followCam(layout.current, u)); setFx({ phase, step: "travel", u }); }, () => {
            rest(); setFx({ phase, step: "lit", u: 1 }); later(1300, "onLit");
          }));
      }
    } else {
      const target = () => restCam(phase, layout.current);
      const far = from && Math.abs(from.w - target().w) + Math.abs(from.x - target().x) > 1;
      if (phase === "clapRoad") {
        look(target());
        if (still) { setFx({ phase, step: "scatter", u: 1, still: true }); later(700, "onScattered"); }
        else play(1300, (u) => setFx({ phase, step: "scatter", u }), () => calls.current.onScattered());
      } else if (still || !far) look(target());
      else {
        moving.current = true;
        play(phase === "done" ? 1900 : 900, (u) => look(mixCam(from, target(), ease(u))), rest);
      }
    }
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); moving.current = false; setFx(null); };
  }, [phase]);

  const lit = phase === "top" || phase === "done" || (phase === "clapDome" && fx?.step === "lit");
  const upTop = phase === "top" || phase === "done", underDome = phase === "dome" || phase === "clapDome";
  const clapping = phase === "clapRoad" || (phase === "clapDome" && (!fx || fx.step === "gather"));
  const guideTalks = talking === "guide";
  const px = fx?.step === "travel" ? followCam(l, fx.u).w / size.w : 1;
  const small = 0.62;
  let sound: ReactNode = null;
  if (fx) sound = <g className="gc-sound"><Sound l={l} fx={fx} px={px} /></g>;

  return (
    <svg ref={svg} className="gc-scene" viewBox="0 0 1203 700" preserveAspectRatio="xMidYMax slice" role="group" aria-label={label}>
      <defs><clipPath id="gc-above-terrace"><rect x={l.top - 400} y={-400} width="800" height={400 + HILLTOP - 3} /></clipPath></defs>
      <g aria-hidden="true">
        <g ref={sun} transform={SUN_AT_FIRST}><circle r="172" fill={PEACH} /><circle r="142" fill={SALT} /></g>
        <Hill l={l} />
        <Pavilion l={l} lit={lit} />
        <LampStand x={l.top} lit={lit} />
        <g transform={`translate(${l.top + 58} ${HILLTOP - 3}) scale(.55)`}><Watchman lit={lit} /></g>
        {upTop && <g clipPath="url(#gc-above-terrace)"><g transform={`translate(${l.top - 48} ${HILLTOP - 3}) scale(${small})`}><g className={phase === "top" ? "gc-climb" : undefined}><Bashir talking={guideTalks} /></g></g></g>}
        <Gate l={l} />
        <Spot x={l.road} on={!underDome && !upTop} /><Spot x={l.gate} on={underDome} />
      </g>
      {phase === "fail" && <DomeButton l={l} name={domeLabel} onPick={onDome} />}
      <g aria-hidden="true" className="gc-people">
        {phase !== "waiting" && (
          <g style={at(l.runner, GROUND, l.people)}>
            <g key={phase === "messenger" ? "run" : "stay"} className={phase === "messenger" ? "gc-run-in" : undefined}><Messenger talking={talking === "messenger"} running={phase === "messenger"} /></g>
          </g>
        )}
        {!upTop && <g className={phase === "dome" ? "gc-walk" : undefined} style={at(underDome ? l.gate : l.road, GROUND, l.people)}><Bashir talking={guideTalks} clapping={clapping} /></g>}
        {sound}
      </g>
    </svg>
  );
}
