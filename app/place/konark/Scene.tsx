"use client";
// The Konark picture. Play.tsx says which moment it is, this file draws it and turns drags into hours.
// One unit is one screen pixel. The temple and the wheel are drawn in their own units and scaled.
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Hour, SceneProps } from "./scene-types";
import "./scene.css";

const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", LAMP = "#ffc83d", PEACH = "#ffd9a0", SKIN = "#9c5734";
const PLUM = "#6b1d3f", WINE = "#8f2a48", ROSE = "#b8415a", CLAY = "#d98560", BRICK = "#c9533f";
/** Before the first measure. */
const FIRST = { w: 1440, h: 640 };

const round = (n: number) => Math.round(n * 100) / 100;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Where the sun is for an hour, as a direction from the hub. 6 is right, 12 is up, 18 is left. */
const sunDir = (h: Hour) => { const a = ((h - 6) * Math.PI) / 12; return { x: Math.cos(a), y: -Math.sin(a) }; };
/** Turns something that points down so that it points where the shadow falls. */
const shadowTurn = (h: Hour) => round((12 - h) * 15);

/** Flat colour steps through the day. */
const DAY = [
  { until: 8, sky: "#ffcfae", far: "#f3a98a", back: "#e99c74", lit: "#ee6a48" },
  { until: 10.5, sky: "#ffe2bd", far: "#f5bd98", back: "#f2b28a", lit: "#ee7a52" },
  { until: 13.5, sky: "#fff0d2", far: "#f7cda6", back: "#f8c49c", lit: "#f08a60" },
  { until: 16, sky: "#ffdcaa", far: "#f3b184", back: "#f2ae80", lit: "#ee7a52" },
  { until: 99, sky: "#f9b48c", far: "#e48a6c", back: "#e48f68", lit: "#e85f40" },
];
const dayAt = (h: Hour) => DAY.find((d) => h < d.until)!;

type Layout = ReturnType<typeof layoutFor>;
function layoutFor(w: number, h: number) {
  const phone = w <= 700;
  // Phones: the title covers the top left, the buttons cover the top right down to 105px.
  const tall = clamp((h - 340) / 130, 0, 1);
  const top = phone ? mix(80, 108, tall) : 22;
  const sr = phone ? clamp(h * 0.05, 13, 20) : clamp(h * 0.042, 18, 28);
  const gap = phone ? 6 : 10, foot = phone ? 13 : 44;
  // Room kept for Madhav beside the wheel. On a tall phone he stands in the free corner below the arc.
  const side = phone ? mix(100, 34, tall) : clamp(w * 0.17, 130, 250);
  const R = Math.max(40, Math.min((h - top - 2 * sr - gap - foot) / 2, (w - side - 4) / 2 - gap - 2 * sr));
  const A = R + gap + sr, reach = A + sr;
  const spare = Math.max(0, h - top - 2 * sr - gap - foot - 2 * R);
  const cx = phone ? reach + 4 : clamp(w * 0.555, reach + 4, Math.max(reach + 4, w - side - reach));
  const cy = top + sr + A + spare * (phone ? 0.3 : 0.5);
  const base = cy + R, wall = cy + R * 0.27;
  const plinth = clamp((h - base) * 0.45, 9, 34);
  const right = cx + reach, feet = h - (phone ? mix(7, 16, tall) : 20);
  // His head stays below the buttons, and on a tall phone below the sun too.
  const roof = phone ? mix(110, cy + sr + 8, tall) : h * 0.3;
  const k = Math.min((feet - roof) / 134, (w - (tall && phone ? cx + R * 0.72 : right)) / 78, 2.7);
  const mx = phone ? Math.max(w - 45 * k, mix(Math.min((right + w) / 2 - 4 * k, w - 45 * k), 0, tall)) : Math.min(w - 48 * k, right + (w - right) * 0.5);

  const roomTop = phone ? mix(72, 112, tall) : 26, ground = h - (phone ? mix(h * 0.1, h * 0.2, tall) : clamp(h * 0.1, 22, 62));
  const tk = Math.min((ground - roomTop) / 545, (w - 20) / 620);
  const tx = phone ? w * mix(0.37, 0.5, tall) : w * 0.6;
  // Beside the temple, or in front of it when the picture is tall.
  const fx = !phone ? tx - 345 * tk : tall < 0.5 ? Math.min(w - 40, tx + 360 * tk) : Math.max(34, tx - 250 * tk);
  const n = Object.fromEntries(Object.entries({ w, h, sr, R, A, cx, cy, base, wall, plinth, feet, k, mx, ground, tk, tx, fx }).map(([a, b]) => [a, round(b)]));
  return { ...(n as Record<"w" | "h" | "sr" | "R" | "A" | "cx" | "cy" | "base" | "wall" | "plinth" | "feet" | "k" | "mx" | "ground" | "tk" | "tx" | "fx", number>), phone };
}

/* The wheel, drawn with a radius of 100 */

const WIDE = "M-6 16L-6.5 33-13 41V53L-6.5 61-5 74Q-5.5 80-12 86H12Q5.5 80 5 74L6.5 61 13 53V41L6.5 33 6 16Z";
/** Points down. Blunt where it leaves the hub, a clear tip just inside the rim. */
const SHADOW = "M-10.5 8L-8 62 0 85 8 62 10.5 8Z";
const ring = (a: number, b: number) => `M0-${a}A${a} ${a} 0 0 1 0 ${a}A${a} ${a} 0 0 1 0-${a}ZM0-${b}A${b} ${b} 0 0 0 0 ${b}A${b} ${b} 0 0 0 0-${b}Z`;

const Spokes = memo(function Spokes() {
  return (
    <>
      {range(8).map((i) => (
        <g key={`t${i}`} transform={`rotate(${22.5 + i * 45})`}>
          <path d="M0 18V85" stroke={WINE} strokeWidth="3" />
          {range(11).map((j) => <circle key={j} cy={22 + j * 6} r={2.7} fill={PEACH} stroke={WINE} strokeWidth="1.1" />)}
        </g>
      ))}
      {range(8).map((i) => (
        <g key={`w${i}`} transform={`rotate(${i * 45})`} stroke={PLUM} strokeWidth="1.8" strokeLinejoin="round">
          <path d={WIDE} fill={PEACH} />
          <circle cy="47" r="8.6" fill={CLAY} /><circle cy="47" r="5" fill={SALT} strokeWidth="1.3" /><circle cy="47" r="1.8" fill={RED} stroke="none" />
          <path d="M0 63V79M0 20V32" strokeWidth="1.3" />
        </g>
      ))}
    </>
  );
});

const Beads = memo(function Beads() {
  return (
    <>
      <circle r="100" fill="none" stroke={INK} strokeWidth="3.6" /><circle r="85" fill="none" stroke={INK} strokeWidth="2.6" />
      {range(48).map((i) => {
        const a = (i * Math.PI) / 24;
        return <circle key={i} cx={round(Math.cos(a) * 92.6)} cy={round(Math.sin(a) * 92.6)} r="3.7" fill={PEACH} stroke={PLUM} strokeWidth="1.3" />;
      })}
    </>
  );
});

/** A small wheel for the temple's base. Radius 52. */
function SmallWheel({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(.52)`} stroke={INK}>
      <circle r="100" fill={lit ? "#ee7a52" : ROSE} strokeWidth="8" /><circle r="78" fill={PLUM} strokeWidth="6" />
      {range(8).map((i) => (
        <g key={i} transform={`rotate(${i * 45})`} stroke="none">
          <path d="M-5 10L-6 34-12 42V54L-6 62-7 79H7L6 62 12 54V42L6 34 5 10Z" fill={lit ? LAMP : PEACH} />
          <path d="M0 18V78" transform="rotate(22.5)" stroke={lit ? LAMP : CLAY} strokeWidth="4" />
        </g>
      ))}
      <circle r="21" fill={SALT} strokeWidth="7" />
    </g>
  );
}

/** One layer of roof slabs: long flat stones that stick out at both ends, like the real eaves. */
function Slabs({ y, a, b, n, step, lit }: { y: number; a: number; b: number; n: number; step: number; lit: boolean }) {
  return <>{range(n).map((i) => {
    const w = round(mix(a, b, i / (n - 1))), t = y - (i + 1) * step;
    return (
      <g key={i}>
        <path d={`M${-w + 9} ${t}H${w - 9}L${w} ${t + step - 3}V${t + step}H${-w}V${t + step - 3}Z`} fill={lit ? BRICK : WINE} />
        <path d={`M${round(w * 0.3)} ${t}H${w - 9}L${w} ${t + step - 3}V${t + step}H${round(w * 0.36)}Z`} fill={lit ? LAMP : ROSE} stroke="none" />
        <path d={`M${-w + 9} ${t}H${w - 9}L${w} ${t + step - 3}V${t + step}H${-w}V${t + step - 3}Z`} fill="none" />
      </g>
    );
  })}</>;
}

/** The hall of the Sun Temple. Ground at 0, 545 tall, 600 wide. */
const Temple = memo(function Temple({ lit }: { lit: boolean }) {
  const wall = lit ? CLAY : ROSE, dark = lit ? BRICK : WINE, bright = lit ? LAMP : CLAY;
  const block = (w: number, y: number, h: number) => <><path d={`M${-w} ${y}v${-h}h${2 * w}v${h}z`} fill={dark} /><path d={`M${round(w * 0.36)} ${y}v${-h}h${round(w * 0.64)}v${h}z`} fill={wall} stroke="none" /><path d={`M${-w} ${y}v${-h}h${2 * w}v${h}z`} fill="none" /></>;
  return (
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
      {/* walls: the middle stands forward, with the green stone door */}
      <path d="M-196-112V-258H196V-112Z" fill={dark} />
      <path d="M96-112V-258H196V-112Z" fill={wall} />
      {[-178, -146, -114, 112, 144, 176].map((x) => <path key={x} d={`M${x - 9}-112V-250h18V-112z`} fill={x > 0 ? bright : wall} strokeWidth="3" />)}
      <path d="M-84-112V-262H84V-112Z" fill={wall} />
      <path d="M44-112V-262H84V-112Z" fill={bright} />
      <path d="M-36-112V-232H36V-112Z" fill="#3a99a0" /><path d="M-20-112V-214H20V-112Z" fill={INK} />
      <path d="M-46-232H46L38-246H-38Z" fill={SEA} />
      {/* three layers of roof, each smaller than the one below */}
      <Slabs y={-256} a={232} b={184} n={5} step={13} lit={lit} />
      {block(142, -321, 20)}
      <Slabs y={-341} a={176} b={134} n={4} step={13} lit={lit} />
      {block(98, -393, 18)}
      <Slabs y={-411} a={130} b={96} n={3} step={13} lit={lit} />
      {block(58, -450, 14)}
      <path d="M-84-464Q-92-484-74-494H74Q92-484 84-464Z" fill={dark} /><path d="M26-464Q32-484 26-494H74Q92-484 84-464Z" fill={bright} stroke="none" /><path d="M-84-464Q-92-484-74-494H74Q92-484 84-464Z" fill="none" />
      <path d="M-56-465Q-60-482-50-493M-28-465V-493M0-465V-493M28-465V-493M56-465Q60-482 50-493" fill="none" strokeWidth="3" />
      <path d="M-56-494Q-50-520-26-522H26Q50-520 56-494Z" fill={wall} />
      <path d="M-34-522Q-40-534-28-540H28Q40-534 34-522Z" fill={dark} />
      {/* the tall platform and its wheels */}
      <path d="M-292 0V-112H292V0Z" fill={PLUM} />
      <path d="M-300-104V-120H300V-104Z" fill={wall} /><path d="M-298-10H298V4H-298Z" fill={wall} />
      {[-290, -174, 174, 290].map((x) => <path key={x} d={`M${x - 8}-10V-104h16v94z`} fill={x > 0 ? bright : wall} strokeWidth="3" />)}
      {[-232, -116, 116, 232].map((x) => <SmallWheel key={x} x={x} y={-52} lit={lit} />)}
      {range(7).map((i) => <path key={i} d={`M${-32 - i * 3.5} ${-104 + i * 15.5}h${64 + i * 7}v15.5H${-32 - i * 3.5}z`} fill={i % 2 ? CLAY : PEACH} strokeWidth="3" />)}
    </g>
  );
});

function Tree({ x, y, k }: { x: number; y: number; k: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-5 4Q4-60-4-128H6Q12-60 7 4Z" fill={WINE} />
      <path d="M0-128Q-34-156-62-120-30-130 0-128ZM0-128Q-52-124-54-84-32-112 0-128ZM0-128Q34-156 62-120 30-130 0-128ZM0-128Q52-124 54-84 32-112 0-128ZM0-128Q-22-172-8-184 12-166 0-128Z" fill="#2a7f86" />
    </g>
  );
}

const TempleView = memo(function TempleView({ l, done }: { l: Layout; done: boolean }) {
  const { w, h, ground: g, tk, tx } = l, r = round(200 * tk);
  const x = (n: number) => round(tx + n * tk);
  return (
    <>
      <circle cx={x(done ? 120 : 150)} cy={round(g - (done ? 345 : 330) * tk)} r={round(r * 1.18)} fill={done ? RED : "#ffb98f"} />
      <circle cx={x(done ? 120 : 150)} cy={round(g - (done ? 345 : 330) * tk)} r={r} fill={done ? LAMP : SALT} />
      <path d={`M0 ${g - 34}Q${round(w * 0.2)} ${g - 62} ${round(w * 0.42)} ${g - 30}T${w} ${g - 44}V${h}H0Z`} fill={done ? "#ee7a52" : "#f3a98a"} />
      {!l.phone && <><Tree x={x(-470)} y={g} k={1.15} /><Tree x={x(-590)} y={g + 4} k={0.85} /><Tree x={x(430)} y={g} k={1.05} />
        {/* pillars left from the fallen hall */}
        {[-400, -362].map((n, i) => <path key={n} d={`M${x(n)} ${g}v${-60 + i * 22}h-3v-9h26v9h-3v${60 - i * 22}z`} fill={ROSE} stroke={INK} strokeWidth="4" strokeLinejoin="round" />)}
      </>}
      <path d={`M0 ${g - 4}H${w}V${h}H0Z`} fill={INK} />
      <g transform={`translate(${tx} ${g}) scale(${tk})`}><Temple lit={done} /></g>
      <path d={`M0 ${round(mix(g, h, 0.5))}Q${round(w * 0.4)} ${round(mix(g, h, 0.3))} ${w} ${round(mix(g, h, 0.55))}`} fill="none" stroke={PLUM} strokeWidth="4" />
    </>
  );
});

/** The carved wall the wheel stands against, the row of elephants, and the ground. */
const Wall = memo(function Wall({ l }: { l: Layout }) {
  const { w, h, wall: t, base: b, plinth: p, cx, R } = l, tall = b - t, cap = round(Math.max(7, R * 0.075));
  const gapX = R * 0.62, n = Math.ceil(w / gapX) + 1, el = p * 0.66 / 18;
  return (
    <g stroke={INK} strokeWidth={l.phone ? 2.5 : 4} strokeLinejoin="round">
      <path d={`M-9 ${t}H${w + 9}V${b + 4}H-9Z`} fill={WINE} />
      {range(2 * n).map((i) => {
        const x = round(cx + (i - n + 0.5) * gapX), c = round(gapX * 0.13), m = round(x + gapX / 2), y = round(t + cap + (tall - cap) * 0.5), s = round(gapX * 0.17);
        if (x < -gapX || x > w + gapX) return null;
        return (
          <g key={i}>
            <path d={`M${x - c} ${t}H${x + c}V${b}H${x - c}Z`} fill={ROSE} />
            <path d={`M${round(x - c * 1.5)} ${round(t + tall * 0.34)}h${3 * c}v${cap}h${-3 * c}zM${round(x - c * 1.5)} ${round(b - cap * 1.3)}h${3 * c}v${round(cap * 1.3)}h${-3 * c}z`} fill={CLAY} />
            <path d={`M${m - s} ${round(y + s * 1.7)}V${round(y - s * 0.7)}q${s}-${round(s * 1.3)} ${2 * s} 0V${round(y + s * 1.7)}Z`} fill={PLUM} />
            <path d={`M${m} ${round(y - s * 0.7)}l${round(s * 0.55)} ${round(s * 0.9)}-${round(s * 0.55)} ${round(s * 0.9)}-${round(s * 0.55)}-${round(s * 0.9)}z`} fill={PEACH} stroke="none" />
          </g>
        );
      })}
      <path d={`M-9 ${t - cap / 2}H${w + 9}v${cap}H-9Z`} fill={CLAY} />
      <path d={`M-9 ${b + p}H${w + 9}V${h + 9}H-9Z`} fill={INK} />
      <path d={`M-9 ${b}H${w + 9}v${p}H-9Z`} fill={CLAY} />
      {p > 12 && range(Math.ceil(w / (el * 40))).map((i) => (
        <path key={i} transform={`translate(${round(i * el * 40 + 4)} ${round(b + p * 0.18)}) scale(${round(el)})`} stroke="none" fill={PLUM}
          d="M1 18V9q0-7 8-7h8q4-4 8-1 5 3 5 9 0 5 3 5l-1 3q-6 0-6-7l-3 1v7h-4v-5h-9v5z" />
      ))}
    </g>
  );
});

/** Madhav: bare chest, white beard, vermilion headcloth with a knot, a cloth on his shoulder, mallet and chisel. Feet at 0 0, about 124 tall. */
const Madhav = memo(function Madhav({ talking }: { talking: boolean }) {
  return (
    <g className={talking ? "kk-talking" : undefined} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-9-28V-4M9-28V-4" stroke={INK} strokeWidth="12" /><path d="M-9-28V-4M9-28V-4" stroke={SKIN} strokeWidth="7.5" />
      <path d="M-17-2h14M3-2h14" stroke={INK} strokeWidth="7" /><path d="M-17-2h14M3-2h14" stroke={SKIN} strokeWidth="3" />
      <path d="M-17-42h34l3 27q-10 5-18-1l-2-6-2 6q-8 6-18 1z" fill={SALT} /><path d="M-19-19q9 4 17-1M2-20q9 5 17 1" fill="none" stroke={RED} strokeWidth="3" />
      <g className="kk-body">
        <path d="M-19-38q-3-38 19-40 22 2 19 40z" fill={SKIN} />
        <path d="M-19-45h38v8h-38z" fill={RED} />
        <path d="M-16-72q8-8 15-5L10-45H-3z" fill={SEA} /><path d="M-2-50h11" stroke={RED} strokeWidth="3" />
        {/* chisel */}
        <g className="kk-chisel">
          <path d="M-31-32L-23-62" stroke={INK} strokeWidth="7.5" /><path d="M-31-32L-23-62" stroke="#3a99a0" strokeWidth="3" />
          <path d="M-16-66Q-30-60-27-48" fill="none" strokeWidth="13" /><path d="M-16-66Q-30-60-27-48" fill="none" stroke={SKIN} strokeWidth="8.5" /><circle cx="-27" cy="-47" r="5.5" fill={SKIN} strokeWidth="2" />
        </g>
        <g className="kk-head">
          <path d="M-20-104q-13-1-12 13 5-5 12-4z" fill={RED} />
          <circle cy="-91" r="18.5" fill={SKIN} />
          <path d="M-18-85q1 22 18 26 17-4 18-26-4 4-9 3-9-5-18 0-5 1-9-3z" fill={SALT} />
          <path d="M-21-99q-3-25 21-26 24 1 21 26-21-8-42 0z" fill={RED} /><path d="M-20-101q18-14 34-17M-13-118q18 2 32 16" fill="none" stroke={PEACH} strokeWidth="3" />
          <circle cx="-7" cy="-91" r="2.6" fill={INK} stroke="none" /><circle cx="7" cy="-91" r="2.6" fill={INK} stroke="none" />
          <path d="M-12-97q4-3 8-1M4-98q4-2 8 1" fill="none" stroke={SALT} strokeWidth="2.6" /><path d="M-1-91q-3 6 2 6" fill="none" strokeWidth="1.8" />
          <ellipse className="kk-mouth" cx="0" cy="-75" rx="4.5" ry="3.6" fill={INK} stroke="none" />
        </g>
        {/* mallet */}
        <g className="kk-mallet">
          <path d="M27-44L29-76" stroke={INK} strokeWidth="8" /><path d="M27-44L29-76" stroke={PEACH} strokeWidth="3.5" />
          <path d="M18-90l23 2-1 15-23-2z" fill={CLAY} />
          <path d="M16-66Q34-60 28-52" fill="none" strokeWidth="13" /><path d="M16-66Q34-60 28-52" fill="none" stroke={SKIN} strokeWidth="8.5" /><circle cx="27.5" cy="-51" r="5.5" fill={SKIN} strokeWidth="2" />
        </g>
      </g>
    </g>
  );
});

const Sun = ({ r, fill }: { r: number; fill: string }) => (
  <g stroke={INK} strokeWidth={r > 22 ? 4 : 2.8} strokeLinejoin="round">
    <path fill={fill} d={`${range(24).map((i) => { const a = (i * Math.PI) / 12, q = i % 2 ? r * 0.8 : r * 1.08; return `${i ? "L" : "M"}${round(Math.cos(a) * q)} ${round(Math.sin(a) * q)}`; }).join("")}Z`} />
    <circle r={round(r * 0.52)} fill={SALT} strokeWidth={r > 22 ? 3 : 2} />
  </g>
);

/** The reading, on a plate by the shadow's tip. It is moved inwards if it would leave the picture. */
function Reading({ l, hour, text }: { l: Layout; hour: Hour; text: string }) {
  const el = useRef<SVGTextElement>(null), size = !l.phone ? 32 : l.h < 300 ? 16 : 19;
  const [measured, setMeasured] = useState({ text: "", size: 0, w: 0 });
  useLayoutEffect(() => {
    const read = () => { const w = el.current?.getComputedTextLength() ?? 0; if (w) setMeasured((m) => (m.w === w && m.text === text && m.size === size ? m : { text, size, w })); };
    read();
    let on = true;
    document.fonts?.ready.then(() => { if (on) read(); });
    return () => { on = false; };
  }, [text, size]);
  const wide = measured.text === text && measured.size === size ? measured.w : [...text].length * size * 0.55;
  const W = round(wide + size * 1.1), H = round(size * 1.7), d = sunDir(hour);
  // Beside the tip when the shadow lies flat, so the tip stays in view.
  const y = round(clamp(l.cy - d.y * l.R * 1.02 + Math.abs(d.x) * H * (hour > 16.5 ? -0.95 : 0.95), H / 2 + 6, l.h - H / 2 - 5));
  // Never over Madhav's face.
  const right = y + H / 2 > l.feet - 126 * l.k ? l.mx - 35 * l.k : l.w - 6;
  const x = round(Math.max(W / 2 + 6, Math.min(l.cx - d.x * l.R * 1.04, right - W / 2)));
  return (
    <g className="kk-reading" transform={`translate(${x} ${y})`}>
      <rect x={round(-W / 2)} y={round(-H / 2)} width={W} height={H} rx="7" fill={LAMP} stroke={INK} strokeWidth={l.phone ? 3 : 4.5} />
      <text ref={el} y={round(size * 0.34)} textAnchor="middle" fontSize={size} fontWeight="700" fill={INK}>{text}</text>
    </g>
  );
}

/** Moves smoothly to the wanted hour. While dragging it keeps up closely, with reduced motion it jumps. */
function useGlide(goal: Hour) {
  const [shown, setShown] = useState(goal), now = useRef(goal);
  useEffect(() => {
    let frame = 0, last = 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = (t: number) => {
      const dt = last ? Math.min(60, t - last) : 16, gap = goal - now.current;
      last = t;
      now.current = still || Math.abs(gap) < 0.01 ? goal : now.current + gap * (1 - Math.exp(-dt / 55));
      setShown(now.current);
      if (now.current !== goal) frame = requestAnimationFrame(tick);
    };
    if (now.current !== goal) frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [goal]);
  return shown;
}

export default function Scene({ phase, talking, label, sunLabel, hour, hourText, onHour, onDrop }: SceneProps) {
  const svg = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState(FIRST);
  const l = useMemo(() => layoutFor(size.w, size.h), [size]);
  const goal = clamp(hour, 6, 18), shown = useGlide(goal);
  const drag = useRef<{ id: number; from: Hour; off: number; moved: boolean; last: Hour } | null>(null);
  // The sun stops asking to be moved once it has been moved. A new moment starts afresh.
  const [touched, setTouched] = useState(false), [seen, setSeen] = useState(phase);
  if (seen !== phase) { setSeen(phase); setTouched(false); }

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
  // A drag that belongs to an earlier moment must not drop the sun in this one.
  useEffect(() => () => { drag.current = null; }, [phase]);

  const ready = phase === "ready", why = phase === "why", far = phase === "waiting" || phase === "done";

  const hourAt = (e: PointerEvent) => {
    const box = svg.current!.getBoundingClientRect(), x = e.clientX - box.left - l.cx, y = l.cy - (e.clientY - box.top);
    // Below the ends of the arc, the nearer end counts.
    return y <= 0 ? (x >= 0 ? 6 : 18) : 6 + (Math.atan2(y, x) * 12) / Math.PI;
  };
  const move = (h: Hour) => {
    const d = drag.current!, to = Math.round(clamp(h, 6, 18) * 1000) / 1000;
    if (Math.abs(to - d.from) > 0.12) d.moved = true;
    if (!d.moved || to === d.last) return;
    d.last = to; setTouched(true); onHour(to);
  };
  const down = (e: PointerEvent<SVGGElement>) => {
    if (drag.current || (e.pointerType === "mouse" && e.button)) return;
    const box = svg.current!.getBoundingClientRect(), s = sunDir(shown), at = hourAt(e);
    const onSun = Math.hypot(e.clientX - box.left - l.cx - s.x * l.A, e.clientY - box.top - l.cy - s.y * l.A) < Math.max(30, l.sr + 10);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* the pointer has already gone */ }
    // Held by the sun, it stays under the finger. Pressed elsewhere, the sun comes to that place.
    drag.current = { id: e.pointerId, from: goal, off: onSun ? goal - at : 0, moved: false, last: goal };
    if (!onSun) move(at);
  };
  const up = (e: PointerEvent, drop: boolean) => {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    drag.current = null;
    if (drop && d.moved) onDrop();
  };
  const key = (e: KeyboardEvent) => {
    // Left moves the sun to the left, which is later in the day.
    const by = { ArrowLeft: 0.5, ArrowUp: 0.5, ArrowRight: -0.5, ArrowDown: -0.5 }[e.key];
    const to = e.key === "Home" ? 6 : e.key === "End" ? 18 : by ? clamp(Math.round((goal + by) * 2) / 2, 6, 18) : null;
    if (to !== null) { e.preventDefault(); setTouched(true); if (to !== goal) onHour(to); }
    else if (e.key === "Enter") { e.preventDefault(); if (!e.repeat) onDrop(); }
  };

  const day = dayAt(shown), s = sunDir(shown), turn = shadowTurn(shown), { cx, cy, R, A, sr } = l;
  const sx = round(cx + s.x * A), sy = round(cy + s.y * A), invite = ready && !touched, k = round(R / 100);
  const spokeAt = Math.round(goal / 1.5) * 1.5, onSpoke = Math.abs(goal - spokeAt) < 0.01, wide = onSpoke && spokeAt % 3 === 0;
  const badge = l.phone ? (R < 80 ? 10 : 12.5) : 21, line = l.phone ? 2.5 : 4;
  const arc = `M${round(cx + A)} ${cy}A${A} ${A} 0 0 0 ${round(cx - A)} ${cy}`;
  const talk = talking === "guide";
  const sky = phase === "waiting" ? "#ffdcbd" : phase === "done" ? "#ffe2bd" : day.sky;

  return (
    <svg ref={svg} className="kk-scene" viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio="xMidYMax slice" role="group" aria-label={label}>
      <rect className="kk-tone" x="-9" y="-9" width={l.w + 18} height={l.h + 18} fill={sky} aria-hidden="true" />
      {far ? (
        <g key="far" className="kk-far" style={{ transformOrigin: `${l.tx}px ${l.ground}px` }} aria-hidden="true">
          <TempleView l={l} done={phase === "done"} />
          <g transform={`translate(${l.fx} ${round(l.h - (l.phone ? 6 : 16))}) scale(${round(clamp(l.tk * 1.35, 0.6, 1.4))})`}><Madhav talking={talk} /></g>
        </g>
      ) : (
        <g key="near" className="kk-near" style={{ transformOrigin: `${cx}px ${l.base}px` }}>
          <g aria-hidden="true">
            <path className="kk-tone" fill={day.far} d={`M0 ${round(l.wall - R * 0.1)}Q${round(l.w * 0.14)} ${round(l.wall - R * 0.34)} ${round(l.w * 0.34)} ${round(l.wall - R * 0.1)}T${round(l.w * 0.72)} ${round(l.wall - R * 0.12)}T${l.w} ${round(l.wall - R * 0.2)}V${l.h}H0Z`} />
            <path d={arc} fill="none" stroke={ROSE} strokeWidth={l.phone ? 3 : 5} strokeDasharray={l.phone ? "2 9" : "3 15"} strokeLinecap="round" />
            <Wall l={l} />
            <g transform={`translate(${cx} ${cy}) scale(${k})`}>
              <circle className="kk-tone" r="90" fill={day.back} />
              <path d={ring(100, 85)} fill={WINE} fillRule="evenodd" />
              {/* the half of the rim that faces the sun */}
              <path className="kk-tone" transform={`rotate(${turn})`} d="M-100 0A100 100 0 0 1 100 0H85A85 85 0 0 0-85 0Z" fill={day.lit} />
              <Spokes />
              <Beads />
              {why && <g transform={`rotate(${turn})`} stroke={INK} strokeWidth="2.6" strokeLinejoin="round">
                <path d={wide ? "M-14 14L-13 33-20 40V54L-14 61-11 74-15 85H15L11 74 14 61 20 54V40L13 33 14 14Z" : "M-15 14V85H15V14Z"} fill={LAMP} />
              </g>}
              <g transform={`rotate(${turn})`}><path d={SHADOW} fill={INK} stroke={why ? INK : SALT} strokeWidth="1.8" strokeLinejoin="round" /></g>
              <g stroke={INK} strokeWidth="3">
                <circle r="20" fill={WINE} />
                <path className="kk-tone" transform={`rotate(${turn})`} d="M-18.5 0A18.5 18.5 0 0 1 18.5 0Z" fill={day.lit} stroke="none" />
                <circle r="11" fill={PEACH} strokeWidth="2.6" /><circle r="4" fill={RED} strokeWidth="2" />
              </g>
            </g>
            {([[-1, 0, "6", PEACH, INK], [0, 1, "12", SALT, INK], [1, 0, "6", PLUM, SALT]] as const).map(([x, y, t, fill, ink]) => !(why && y && goal === 12) && (
              <g key={x} transform={`translate(${round(cx + x * R * 0.925)} ${round(cy + y * R * 0.925)})`}>
                <circle r={badge} fill={fill} stroke={INK} strokeWidth={line} />
                <text y={round(badge * 0.43)} textAnchor="middle" fontSize={round(badge * 1.25)} fontWeight="700" fill={ink}>{t}</text>
              </g>
            ))}
            <ellipse cx={l.mx} cy={l.feet} rx={round(27 * l.k)} ry={round(4.5 * l.k)} fill={PLUM} />
            <g transform={`translate(${l.mx} ${l.feet}) scale(${l.k})`}><Madhav talking={talk} /></g>
          </g>
          {ready ? (
            <g className="kk-sun" role="slider" tabIndex={0} aria-label={sunLabel} aria-valuemin={6} aria-valuemax={18} aria-valuenow={round(goal)} aria-valuetext={hourText}
              onKeyDown={key} onPointerDown={down} onPointerMove={(e) => { if (drag.current?.id === e.pointerId) move(hourAt(e) + drag.current.off); }}
              onPointerUp={(e) => up(e, true)} onPointerCancel={(e) => up(e, false)} onLostPointerCapture={(e) => up(e, false)}>
              {/* all of the sky, down to the top of the wall */}
              <rect width={l.w} height={l.wall} fill="#fff" fillOpacity="0" />
              <g className={invite ? (goal > 12 ? "kk-nudge kk-back" : "kk-nudge") : undefined} style={{ transformOrigin: `${cx}px ${cy}px` }}>
                <g transform={`translate(${sx} ${sy})`}>
                  <circle r={Math.max(30, sr + 10)} fill="#fff" fillOpacity="0" />
                  {invite && <><circle r={round(sr * 1.08 + 4)} fill="none" stroke={INK} strokeWidth="8" /><circle r={round(sr * 1.08 + 4)} fill={SEA} stroke={SEA} strokeWidth="4" /></>}
                  <g className="kk-focus" fill="none"><circle r={round(sr * 1.08 + 7)} stroke={INK} strokeWidth="10" /><circle r={round(sr * 1.08 + 7)} stroke={SEA} strokeWidth="5" /></g>
                  <Sun r={sr} fill={RED} />
                </g>
              </g>
            </g>
          ) : <g transform={`translate(${sx} ${sy})`} aria-hidden="true"><Sun r={sr} fill={why ? LAMP : RED} /></g>}
          {why && <Reading l={l} hour={goal} text={hourText} />}
        </g>
      )}
    </svg>
  );
}
