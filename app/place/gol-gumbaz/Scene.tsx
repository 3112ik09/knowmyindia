"use client";
// The Gol Gumbaz picture. Play.tsx says which moment it is, this file draws it and moves the camera.
// Inside, everything stands on one circle seen in perspective, so the wall, the people and the sound agree.
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Phase, SceneProps } from "./scene-types";
import "./scene.css";

const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", LAMP = "#ffc83d";
const STONE = "#f2b28a", SHADE = "#d98560", TEAL = "#1f7f7a";
/** Before the first measure. */
const FIRST = { w: 1100, h: 640 };

type Point = [number, number];
type Cam = { x: number; y: number; w: number; h: number };
/** What the sound is doing. `u` runs 0 to 1 inside each step. */
type Fx = { phase: Phase; step: "near" | "run" | "there" | "jumble"; u: number };

const r1 = (n: number) => Math.round(n * 10) / 10;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), w: mix(a.w, b.w, t), h: mix(a.h, b.h, t) });
const line = (p: Point[]) => `M${p.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}`;

/* The round gallery. The wall has radius 1, the viewer stands 2.2 from the middle. */
const D = 2.2, RAIL = 0.72, RAIL_H = 0.11, WALK = 0.87, EAR = 0.27;
/** Angles in degrees: 0 is beside us on Fatima's side, 90 the far wall. The wall is seen from -27 to 207. */
const EDGE = -27, SPOT = -10, FATIMA = -62, FRIEND = 142;

type Layout = ReturnType<typeof layoutFor>;

/** Sizes for a stage of w by h pixels. The drawing uses the same pixels. */
function layoutFor(w: number, h: number) {
  const phone = w <= 700, side = phone ? 1 : -1; // Fatima is on the right on a phone, clear of the title and the buttons.
  const reach = Math.min(w * 0.47, h * 0.9), f = reach * Math.sqrt(D * D - 1);
  const eye = phone ? Math.min(1.15, Math.max(0.85, h / w)) : 0.6;
  const tall = phone ? 0.42 : 0.37, cx = w / 2;
  const fy = Math.sin((FATIMA * Math.PI) / 180) * WALK;
  const horizon = h - 12 - Math.max(0, h - 255) * (phone ? 0.14 : 0.02) - (f * eye) / (D + fy);
  /** A place in the gallery: angle, distance from the middle, height. Gives x, y and pixels per unit there. */
  const at = (deg: number, r = 1, z = 0) => {
    const a = (deg * Math.PI) / 180, k = f / (D + Math.sin(a) * r);
    return { x: cx + side * Math.cos(a) * r * k, y: horizon + (eye - z) * k, k };
  };
  const person = (deg: number) => { const p = at(deg, WALK); return { x: p.x, y: p.y, k: (p.k * tall) / 125 }; };
  const fatima = person(FATIMA), friend = person(FRIEND), spot = at(SPOT, WALK);
  // When she asks "why", Fatima stands close to us, seen from the knees up.
  const bigK = Math.min((h * (phone ? 0.6 : 0.68)) / 90, w / 150, phone ? (h - 112) / 86 : 9);
  const big = { x: phone ? w * 0.76 : w * 0.24, y: h + 35 * bigK, k: bigK };

  const base: Cam = { x: 0, y: 0, w, h };
  const inside = (c: Cam): Cam => ({ ...c, x: Math.min(w - c.w, Math.max(0, c.x)), y: Math.min(h - c.h, Math.max(0, c.y)) });
  // Close to the friend: her head sits just under the buttons, the railing at the bottom.
  const top = phone ? Math.max(114, h * 0.3) : h * 0.26, zoom = Math.max(1.6, Math.min((h - top) / (friend.k * 108), w / (friend.k * 135)));
  const close = inside({ x: friend.x - (w / zoom) * (phone ? 0.4 : 0.52), y: friend.y - 122 * friend.k - top / zoom, w: w / zoom, h: h / zoom });
  const follow = (deg: number, z = 0.56): Cam => {
    const p = at(deg, 1, EAR);
    return inside({ x: p.x - (w * z) / 2, y: p.y - h * z * (phone ? 0.6 : 0.52), w: w * z, h: h * z });
  };

  // Outside. The building is 440 wide and 410 tall in its own units.
  const pad = phone ? Math.min(104, h * 0.34) : 74, ground = h * 0.1;
  const k = Math.min((h - pad - ground) / 402, (w * 0.96) / 440);
  const out = { x: phone ? w * (h < 300 ? 0.4 : 0.5) : w * 0.62, y: h - ground - (phone ? Math.max(0, h - pad - ground - 402 * k) * 0.35 : 0), k };
  return { w, h, phone, side, reach, cx, at, fatima, friend, spot, big, base, close, follow, out };
}
const restCam = (p: Phase, l: Layout) => (p === "heard" ? l.close : l.base);
const soundDeg = (u: number) => mix(SPOT - 2, FRIEND - 9, u);
function runCam(l: Layout, u: number): Cam {
  return mixCam(l.follow(soundDeg(u), mix(0.56, 0.5, u)), l.close, ease((u - 0.62) / 0.38));
}

/** A part of a circle in the gallery. */
function arc(l: Layout, r: number, z: number, a: number, b: number, step = 3): Point[] {
  const n = Math.max(2, Math.ceil(Math.abs(b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => { const p = l.at(mix(a, b, i / n), r, z); return [p.x, p.y]; });
}
const band = (l: Layout, r: number, z0: number, z1: number, a: number, b: number) => `${line([...arc(l, r, z0, a, b), ...arc(l, r, z1, b, a)])}Z`;
/** A small pointed opening that lies on the round wall or railing. */
function opening(l: Layout, deg: number, r: number, wide: number, z0: number, z1: number) {
  const p = (d: number, t: number): Point => { const q = l.at(deg + d * wide, r, mix(z0, z1, t)); return [q.x, q.y]; };
  const curve = [[0.5, 0.6], [0.47, 0.7], [0.4, 0.79], [0.29, 0.87], [0.15, 0.94]];
  return `${line([p(-0.5, 0), ...curve.map(([d, t]) => p(-d, t)), p(0, 1), ...curve.reverse().map(([d, t]) => p(d, t)), p(0.5, 0)])}Z`;
}
/** The inside of the dome above height t (0 the floor of the gallery, 1 the top). */
function domeAbove(l: Layout, t: number) {
  const e = l.at(EDGE), peak = -l.h * 0.1, half = (s: number) => l.reach * Math.sqrt(Math.max(0, 1 - s ** 3.2));
  const pts: Point[] = [];
  for (let i = 0; i <= 24; i++) { const s = 1 - (1 - t) * (1 - i / 24) ** 1.6; pts.push([half(s), mix(e.y, peak, s)]); }
  const y = mix(e.y, peak, t), sag = mix(-0.1, 0.34, t) * half(t);
  return `${line([...pts.map(([x, py]): Point => [l.cx - x, py]), ...pts.reverse().map(([x, py]): Point => [l.cx + x, py])])}Q${r1(l.cx)} ${r1(y + 2 * sag)} ${r1(l.cx - half(t))} ${r1(y)}Z`;
}

/* Inside */

const Dome = memo(function Dome({ l }: { l: Layout }) {
  const thick = Math.max(3, l.h / 130);
  return (
    <>
      <path d={domeAbove(l, 0)} fill="#6b2459" stroke="#b8415a" strokeWidth={r1(thick * 5)} strokeLinejoin="round" />
      <path d={domeAbove(l, 0)} fill="#6b2459" stroke={INK} strokeWidth={r1(thick)} strokeLinejoin="round" />
      {[[0.36, "#7d2f68"], [0.58, "#8f3b77"], [0.77, "#a34a86"]].map(([t, c]) => <path key={t} d={domeAbove(l, Number(t))} fill={String(c)} />)}
      {/* the walkway, right up to the wall */}
      <path d={`${line(arc(l, 1, 0, 0, 360))}Z`} fill="#c2607e" stroke={INK} strokeWidth={r1(thick)} />
      <path d={band(l, 1, 0, 0.035, EDGE, 180 - EDGE)} fill="#4a1a45" />
      {/* daylight in the narrow doorways */}
      {[18, 48, 78, 108, 174].map((d) => <path key={d} d={opening(l, d, 1, 6.5, 0, 0.28)} fill={SALT} stroke={INK} strokeWidth={r1(thick * 0.8)} strokeLinejoin="round" />)}
    </>
  );
});

/** The railing: a low stone wall with small arches, as in the real gallery. */
function Rail({ l, a, b }: { l: Layout; a: number; b: number }) {
  const thick = Math.max(2.5, l.h / 160), holes: string[] = [];
  for (let d = Math.ceil(a / 8) * 8 + 4; d < b - 2; d += 8) holes.push(opening(l, d, RAIL, 4.2, 0.01, RAIL_H * 0.74));
  return (
    <>
      <path d={band(l, RAIL, 0, RAIL_H, a, b)} fill={STONE} stroke={INK} strokeWidth={r1(thick)} strokeLinejoin="round" />
      <path d={holes.join("")} fill={INK} />
      <path d={band(l, RAIL, RAIL_H, RAIL_H + 0.022, a, b)} fill={SALT} stroke={INK} strokeWidth={r1(thick * 0.7)} strokeLinejoin="round" />
    </>
  );
}

const Hall = memo(function Hall({ l }: { l: Layout }) {
  const hole = `${line(arc(l, RAIL, 0, 0, 360))}Z`, thick = Math.max(2, l.h / 200);
  // Under the gallery, a ring of great pointed arches. Below them it is only dark.
  const arches = Array.from({ length: 8 }, (_, i) => {
    const d = i * 30 - 15, p = (t: number, z: number) => { const q = l.at(d + t * 30, RAIL, z); return `${r1(q.x)} ${r1(q.y)}`; };
    return `M${p(0, -0.9)}L${p(0, -0.42)}Q${p(0.06, -0.2)} ${p(0.5, -0.09)}Q${p(0.94, -0.2)} ${p(1, -0.42)}L${p(1, -0.9)}`;
  }).join("");
  return (
    <>
      <defs><clipPath id="gg-hole"><path d={hole} /></clipPath></defs>
      <path d={hole} fill={INK} />
      <g clipPath="url(#gg-hole)">
        <path d={band(l, RAIL, -0.6, 0, -20, 200)} fill="#5a1c4c" />
        <path d={arches} fill={INK} stroke="#b8415a" strokeWidth={r1(thick * 1.8)} strokeLinejoin="round" />
      </g>
    </>
  );
});

/** Fatima, who looks after the gallery: long teal dress, salt headscarf with a red edge, round glasses, keys. Feet at 0 0, 125 tall. */
function Fatima({ talking, hush }: { talking: boolean; hush: boolean }) {
  const near = hush ? "M-17-58Q-34-60-12-74" : "M-17-60Q-34-46-12-42", far = "M17-60Q34-46 11-41";
  return (
    <g className={talking ? "gg-talking" : undefined}>
      <path d="M-13-3h11M3-3h11" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <path d="M-15-66h30l12 60q-27 9-54 0z" fill={TEAL} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M-25-16q25 8 50 0l1.5 9q-26 8-53 0z" fill={RED} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <g className="gg-head">
        <path d="M-25-68Q-29-126 0-126T25-68Q0-52-25-68z" fill={SALT} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M-19-88Q-20-116 0-116T19-88Q17-70 0-70T-19-88z" fill="#8a4a2b" stroke={RED} strokeWidth="3.5" />
        <path d="M-16-99Q-12-113 0-113T16-99Q6-108 0-108T-16-99z" fill="#c9b3b0" />
        <circle cx="-8" cy="-92" r="6.2" fill="#c98d68" stroke={INK} strokeWidth="2" /><circle cx="8" cy="-92" r="6.2" fill="#c98d68" stroke={INK} strokeWidth="2" />
        <circle cx="-12" cy="-82" r="3.2" fill="#a85a3c" /><circle cx="12" cy="-82" r="3.2" fill="#a85a3c" />
        <path d="M-13-101q5-4 9-1M13-101q-5-4-9-1" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M-2-92h4" stroke={INK} strokeWidth="2" />
        <circle cx="-8.5" cy="-92" r="2.8" fill={INK} /><circle cx="7.5" cy="-92" r="2.8" fill={INK} />
        <path d="M-1-89q-3 4 1 5" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        {talking ? <g className="gg-mouth"><path d="M-6.5-80h13q-1 8-6.5 8t-6.5-8z" fill={INK} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" /></g> : <path d="M-6-79q6 5.5 12 0" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />}
      </g>
      {/* the end of the scarf, over one shoulder */}
      <path d="M-24-70Q0-50 23-70L26-62Q8-48-4-49L-9-24-21-26-17-52Q-24-58-24-70z" fill={SALT} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M-8.5-28l-12-2-.7 5 12 2z" fill={RED} />
      <circle cx="14" cy="-31" r="5" fill="none" stroke={INK} strokeWidth="5" /><circle cx="14" cy="-31" r="5" fill="none" stroke={SHADE} strokeWidth="2" />
      <path d="M12-26l-2 10M16-26l2 10" stroke={INK} strokeWidth="5" strokeLinecap="round" /><path d="M12-26l-2 10M16-26l2 10" stroke={SHADE} strokeWidth="2.2" strokeLinecap="round" />
      {[near, far].map((d, i) => (
        <g key={i} fill="none" strokeLinecap="round">
          <path d={d} stroke={INK} strokeWidth="13" /><path d={d} stroke={TEAL} strokeWidth="8.5" />
          <circle cx={i ? 10 : -11} cy={i ? -41 : hush ? -75 : -42} r="5.5" fill="#8a4a2b" stroke={INK} strokeWidth="2" />
        </g>
      ))}
    </g>
  );
}

type Mood = "waiting" | "ears" | "joy" | "talk";
/** The friend: a girl in a red frock with two plaits. Feet at 0 0, 125 tall. */
function Friend({ mood, talking }: { mood: Mood; talking: boolean }) {
  const skin = "#b06a40", arms = {
    waiting: ["M-13-60Q-24-48-20-34", "M13-60Q24-48 20-34"], ears: ["M-13-58Q-40-66-21-90", "M13-58Q40-66 21-90"],
    joy: ["M-13-60Q-30-72-33-100", "M13-60Q30-72 33-100"], talk: ["M-13-60Q-28-50-10-46", "M13-60Q32-62 34-82"],
  }[mood];
  const hands = { waiting: [[-20, -33], [20, -33]], ears: [[-20, -91], [20, -91]], joy: [[-33, -102], [33, -102]], talk: [[-9, -46], [34, -84]] }[mood];
  return (
    <g className={talking ? "gg-talking" : undefined}>
      <path d="M-7-26V-4M7-26V-4" stroke={INK} strokeWidth="11" strokeLinecap="round" /><path d="M-7-26V-4M7-26V-4" stroke={skin} strokeWidth="6.5" strokeLinecap="round" />
      <path d="M-13-66h26l12 44q-25 9-50 0z" fill={RED} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M-22.5-31q22.5 8 45 0l1.5 6q-24 8-48 0z" fill={SALT} />
      <path d="M-9-66q9 11 18 0z" fill={SALT} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <g className="gg-head">
        {[-1, 1].map((s) => (
          <g key={s} transform={`scale(${s} 1)`}>
            <path d="M16-100q14 6 11 20t0 18" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" />
            <path d="M27-62l-8 9 8-2 8 2z" fill={SALT} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          </g>
        ))}
        <circle cy="-90" r="20" fill={skin} stroke={INK} strokeWidth="2.5" />
        <path d="M-21-90Q-24-114 0-115T21-90Q14-103 0-107-14-103-21-90z" fill={INK} />
        {mood === "ears" ? (
          <><path d="M-12-94l7 4-7 4M12-94l-7 4 7 4" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /><path d="M-6-77q3-4 6 0t6 0" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" /></>
        ) : mood === "waiting" ? (
          <><circle cx="-7" cy="-90" r="2.8" fill={INK} /><circle cx="7" cy="-90" r="2.8" fill={INK} /><path d="M-5-79q5 4 10 0" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" /></>
        ) : (
          <>
            <path d="M-12-89q4-6 8 0M4-89q4-6 8 0" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
            <g className={talking ? "gg-mouth" : undefined}><path d="M-7-82h14q-1 9-7 9t-7-9z" fill={INK} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" /></g>
          </>
        )}
      </g>
      {arms.map((d, i) => (
        <g key={i} fill="none" strokeLinecap="round">
          <path d={d} stroke={INK} strokeWidth="11.5" /><path d={d} stroke={RED} strokeWidth="7" />
          <circle cx={hands[i][0]} cy={hands[i][1]} r="5.5" fill={skin} stroke={INK} strokeWidth="2" />
        </g>
      ))}
    </g>
  );
}

/** A small clay lamp on the railing beside the friend. She lights it when she hears you. */
function Diya({ l, lit }: { l: Layout; lit: boolean }) {
  const p = l.at(FRIEND - 10, RAIL, RAIL_H + 0.02);
  return (
    <g transform={`translate(${r1(p.x)} ${r1(p.y)}) scale(${r1(l.friend.k * 100) / 100})`}>
      <path d="M-15-11h30q-3 12-15 12T-15-11z" fill={SHADE} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      {lit && <path className="gg-flame" d="M0-11q-13-8 0-27 13 19 0 27z" fill={LAMP} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />}
    </g>
  );
}

/** The whisper: it stays on the wall and leaves a line behind it. */
function Whisper({ l, u }: { l: Layout; u: number }) {
  const small = mix(0.35, 1, ease(u / 0.25)), here = l.at(soundDeg(u), 1, EAR).k;
  return (
    <>
      {u > 0 && <path d={line(arc(l, 1, EAR, soundDeg(0), soundDeg(u), 2))} strokeWidth={r1(here * 0.016)} opacity="0.7" />}
      {[0, 1, 2, 3, 4].map((i) => {
        const t = u - i * 0.028;
        if (t < 0) return null;
        const a = l.at(soundDeg(t), 1, EAR), b = l.at(soundDeg(t) + 1, 1, EAR), r = a.k * (0.085 - i * 0.009) * small;
        return <path key={i} transform={`translate(${r1(a.x)} ${r1(a.y)}) rotate(${r1((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI)})`}
          d={`M${r1(-r * 0.3)} ${r1(-r)}Q${r1(r * 0.6)} 0 ${r1(-r * 0.3)} ${r1(r)}`} strokeWidth={r1(a.k * (0.026 - i * 0.003) * small)} />;
      })}
    </>
  );
}

/** Where the loud voice hits: angle, and height from the floor (0) to near the top (1). It jumps from side to side. */
const HITS = [[20, 0.4], [150, 0.55], [60, 0.85], [190, 0.3], [100, 0.5], [2, 0.65], [165, 0.8], [45, 0.25], [115, 1], [85, 0.2]];
function Jumble({ l, u }: { l: Layout; u: number }) {
  const from = l.at(SPOT, WALK, EAR), stops: Point[] = [[from.x, from.y], ...HITS.map(([a, z]): Point => { const p = l.at(a, 1, 0.1); return [mix(p.x, l.cx, z * z * 0.45), mix(p.y, l.h * 0.04, z * 0.85)]; })];
  const run = Math.min(1, u / 0.85) * HITS.length, done = Math.floor(run), size = Math.min(l.reach * 0.42, l.h * 0.3);
  const [a, b] = [stops[done], stops[Math.min(done + 1, HITS.length)]];
  const path = [...stops.slice(0, done + 1), [mix(a[0], b[0], run - done), mix(a[1], b[1], run - done)] as Point];
  return (
    <>
      <path d={line(path)} strokeWidth={r1(l.reach * 0.014)} opacity="0.75" />
      {stops.map(([x, y], i) => [0, 1, 2].map((j) => {
        const t = Math.min(1, (run - i + 0.15) / 2.6 - j * 0.2);
        // Broken rings, each turned another way, so together they are a tangle.
        const r = size * t * (1 - j * 0.12) * (i ? 1 : 1.3);
        return t > 0.04 ? <circle key={`${i} ${j}`} cx={r1(x)} cy={r1(y)} r={r1(r)} stroke={i % 3 === 2 ? SALT : SEA} strokeWidth={r1(l.reach * mix(0.036, 0.018, t))}
          strokeDasharray={i ? `${r1(r * 1.7)} ${r1(r * 0.5)}` : undefined} transform={`rotate(${(i * 67 + j * 40) % 360} ${r1(x)} ${r1(y)})`} /> : null;
      }))}
    </>
  );
}

function Inside({ l, phase, fx, talking }: { l: Layout; phase: Phase; fx: Fx | null; talking: SceneProps["talking"] }) {
  const there = phase === "whisper" && fx?.step === "there", heard = there || phase === "heard" || phase === "why";
  const mood: Mood = phase === "shout" ? "ears" : there ? "joy" : phase === "heard" ? "talk" : "waiting";
  const f = phase === "why" ? l.big : l.fatima, spotSize = l.spot.k * 0.12, dash = l.reach / 45;
  const put = (p: { x: number; y: number; k: number }, flip: number) => ({ transform: `translate(${r1(p.x)}px, ${r1(p.y)}px) scale(${Math.round(p.k * flip * 1000) / 1000}, ${Math.round(p.k * 1000) / 1000})` });
  const edge = (Math.asin(RAIL / D) * 180) / Math.PI;
  return (
    <g className="gg-enter">
      <defs><clipPath id="gg-dome"><path d={domeAbove(l, 0)} /></clipPath></defs>
      <Dome l={l} />
      {phase === "why" && <path className="gg-sound" d={line(arc(l, 1, EAR, soundDeg(0), soundDeg(1), 2))} strokeWidth={r1(l.reach / 60)} strokeDasharray={`${r1(dash)} ${r1(dash * 1.3)}`} opacity="0.6" />}
      {phase === "shout" && fx && <g className="gg-sound" clipPath="url(#gg-dome)"><Jumble l={l} u={fx.u} /></g>}
      {(phase === "whisper" || phase === "heard") && <g className="gg-sound">
        {phase === "heard" || there ? <path d={line(arc(l, 1, EAR, soundDeg(0), soundDeg(1), 2))} strokeWidth={r1(l.friend.k * 4)} opacity="0.7" /> : <Whisper l={l} u={fx?.step === "run" ? fx.u : 0} />}
      </g>}
      <g style={put(l.friend, l.side)}>
        <g className={there ? "gg-jump" : phase === "shout" ? "gg-wince" : undefined}><Friend mood={mood} talking={talking === "friend"} /></g>
      </g>
      <Hall l={l} />
      <Rail l={l} a={-edge} b={180 + edge} />
      <Diya l={l} lit={heard} />
      <Rail l={l} a={180 + edge} b={360 - edge} />
      <g transform={`translate(${r1(l.spot.x)} ${r1(l.spot.y)})`}>
        <ellipse rx={r1(spotSize)} ry={r1(spotSize * 0.36)} fill={INK} />
        <ellipse className={phase === "ready" ? "gg-spot gg-invite" : "gg-spot"} rx={r1(spotSize * 0.8)} ry={r1(spotSize * 0.27)} fill={phase === "why" || phase === "heard" ? SALT : SEA} />
      </g>
      <g className={phase === "why" ? "gg-step" : undefined} style={put(f, l.side)}><Fatima talking={talking === "guide"} hush={phase === "whisper"} /></g>
    </g>
  );
}

/* Outside */

const pointed = (x: number, y: number, w: number, h: number) => `M${x - w / 2} ${y}v${-h * 0.55}q0 ${-h * 0.3} ${w / 2} ${-h * 0.45}q${w / 2} ${h * 0.15} ${w / 2} ${h * 0.45}v${h * 0.55}z`;
/** Petals that hold a dome, from -w to w at height y. */
const petals = (w: number, y: number, n: number, h: number) => {
  const p = (2 * w) / n;
  return `M${-w} ${y}${`q${r1(-p * 0.2)} ${r1(-h * 0.6)} ${r1(p / 2)} ${-h}q${r1(p * 0.7)} ${r1(h * 0.4)} ${r1(p / 2)} ${h}`.repeat(n)}z`;
};

/** A corner tower: seven storeys, each with its own eave, then a small dome. */
function Tower({ x, lit, back }: { x: number; lit: boolean; back?: boolean }) {
  const main = back ? SHADE : STONE, floors = [0, 1, 2, 3, 4, 5, 6];
  return (
    <g transform={back ? `translate(${x} -14) scale(.86)` : `translate(${x} 0)`} stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <path d="M-24 0L-19-272H19L24 0z" fill={main} />
      {!back && <path d="M9 0L8-272H19L24 0z" fill={SHADE} stroke="none" />}
      {floors.map((i) => {
        const y = -i * 38, w = 23 - i * 0.8;
        return (
          <g key={i}>
            <path d={pointed(-3, y - 7, 12, 21)} fill={lit ? LAMP : INK} strokeWidth="2" />
            <path d={pointed(14, y - 7, 6, 19)} fill={lit ? LAMP : INK} strokeWidth="1.5" />
            <path d={`M${-w - 8} ${y - 33}L${-w} ${y - 40}H${w}L${w + 8} ${y - 33}z`} fill={back ? "#8a2745" : "#b8415a"} strokeWidth="2.5" />
          </g>
        );
      })}
      <path d="M-20-279Q-27-316 0-320 27-316 20-279z" fill={back ? "#e6c3a8" : SALT} />
      <path d={petals(20, -274, 4, 13)} fill={main} strokeWidth="2.5" />
      <path d="M0-320v-11" strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

const Outside = memo(function Outside({ l, lit }: { l: Layout; lit: boolean }) {
  const { w, h, out } = l, glow = lit ? LAMP : INK;
  const merlons = Array.from({ length: 15 }, (_, i) => -154 + i * 22);
  return (
    <g className="gg-enter">
      <defs><clipPath id="gg-ball"><path d="M-108-262C-134-342-74-392 0-394 74-392 134-342 108-262z" /></clipPath></defs>
      <rect width={w} height={h} fill="#7a2553" />
      <g transform={`translate(${r1(out.x)} ${r1(out.y)}) scale(${Math.round(out.k * 1000) / 1000})`}>
        <circle cy="-196" r="262" fill="#94305f" /><circle cy="-196" r="226" fill={RED} />
      </g>
      <path d={`M0 ${r1(out.y - h * 0.05)}Q${r1(w * 0.25)} ${r1(out.y - h * 0.12)} ${r1(w * 0.5)} ${r1(out.y - h * 0.04)}T${w} ${r1(out.y - h * 0.07)}V${h}H0z`} fill="#541a47" />
      <path d={`M0 ${r1(out.y - 3)}H${w}V${h}H0z`} fill={INK} />
      <g transform={`translate(${r1(out.x)} ${r1(out.y)}) scale(${Math.round(out.k * 1000) / 1000})`} stroke={INK} strokeWidth="3.5" strokeLinejoin="round">
        <Tower x={-139} lit={lit} back /><Tower x={139} lit={lit} back />
        {/* the great dome, plain and a little more than half a ball */}
        <path d="M-108-262C-134-342-74-392 0-394 74-392 134-342 108-262z" fill={SALT} />
        <g clipPath="url(#gg-ball)"><path d="M34-262Q76-338 22-396H140V-262z" fill="#efc9a6" stroke="none" /></g>
        <path d="M-108-262C-134-342-74-392 0-394 74-392 134-342 108-262z" fill="none" />
        <path d="M0-394v-12" strokeWidth="5" strokeLinecap="round" />
        <path d={petals(110, -254, 11, 25)} fill={STONE} strokeWidth="3" />
        {/* the block */}
        <path d="M-168 0V-250H168V0z" fill={STONE} />
        <path d="M118 0V-208H168V0z" fill={SHADE} stroke="none" />
        {merlons.map((x) => <path key={x} d={`M${x - 9}-250v-9q9-13 18 0v9z`} fill={STONE} strokeWidth="2.5" />)}
        {merlons.map((x) => <path key={x} d={pointed(x, -226, 11, 19)} fill={glow} strokeWidth="1.5" />)}
        <path d="M-180-204L-168-222H168L180-204z" fill="#b8415a" />
        {merlons.map((x) => <path key={x} d={`M${x}-203v9`} strokeWidth="6" />)}
        {[-104, 104].map((x) => <path key={x} d={pointed(x, -14, 62, 136)} fill="none" strokeWidth="3" />)}
        {/* the great arch, with its door and windows */}
        <path d={pointed(0, 0, 122, 172)} fill={SALT} /><path d={pointed(0, 0, 100, 152)} fill="#8a2745" />
        <path d={pointed(0, 0, 26, 50)} fill={glow} strokeWidth="3" />
        {[-32, 32].map((x) => <path key={x} d={pointed(x, -8, 17, 32)} fill={glow} strokeWidth="2.5" />)}
        {[-27, 0, 27].map((x) => <path key={x} d={pointed(x, -64, 17, 32)} fill={glow} strokeWidth="2.5" />)}
        <path d={pointed(0, -108, 15, 25)} fill={glow} strokeWidth="2.5" />
        <Tower x={-183} lit={lit} /><Tower x={183} lit={lit} />
        <path d="M-222 0H222V13H-222z" fill="#b8415a" />
      </g>
    </g>
  );
});

export default function Scene({ phase, talking, label, onJumbled, onHeard }: SceneProps) {
  const svg = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState(FIRST);
  const [fxState, setFx] = useState<Fx | null>(null);
  const l = useMemo(() => layoutFor(size.w, size.h), [size]);
  const layout = useRef(l), cam = useRef<Cam | null>(null), moving = useRef(false), wasOut = useRef(true), calls = useRef({ onJumbled, onHeard });
  // Only trust the sound's state if it belongs to this moment.
  const fx = fxState?.phase === phase ? fxState : null;
  const out = phase === "waiting" || phase === "done";

  const look = (c: Cam) => { cam.current = c; svg.current?.setAttribute("viewBox", `${c.x} ${c.y} ${c.w} ${c.h}`); };

  useLayoutEffect(() => { calls.current = { onJumbled, onHeard }; });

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
    if (!moving.current) look(phase === "whisper" ? l.close : restCam(phase, l));
  }, [l]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Going in or out of the building is a cut, not a camera move.
    const from = wasOut.current ? null : cam.current;
    let frame = 0, timer = 0;
    const later = (ms: number, tell: "onJumbled" | "onHeard") => { timer = window.setTimeout(() => calls.current[tell](), ms); };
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

    if (phase === "whisper") {
      if (still) { look(layout.current.close); setFx({ phase, step: "there", u: 1 }); later(900, "onHeard"); }
      else {
        moving.current = true;
        const start = from ?? layout.current.base;
        look(start);
        play(600, (u) => { look(mixCam(start, runCam(layout.current, 0), ease(u))); setFx({ phase, step: "near", u }); }, () =>
          play(2900, (u) => { look(runCam(layout.current, u)); setFx({ phase, step: "run", u }); }, () => {
            rest(); setFx({ phase, step: "there", u: 1 }); later(1300, "onHeard");
          }));
      }
    } else if (phase === "shout") {
      look(layout.current.base);
      if (still) { setFx({ phase, step: "jumble", u: 1 }); later(900, "onJumbled"); }
      else play(2000, (u) => setFx({ phase, step: "jumble", u }), () => later(250, "onJumbled"));
    } else {
      const target = () => restCam(phase, layout.current);
      if (still || !from || phase === "waiting" || phase === "done" || Math.abs(from.w - target().w) < 1) look(target());
      else { moving.current = true; play(900, (u) => look(mixCam(from, target(), ease(u))), rest); }
    }
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); moving.current = false; setFx(null); };
  }, [phase]);

  useEffect(() => { wasOut.current = out; }, [out]);

  return (
    <svg ref={svg} className="gg-scene" viewBox={`0 0 ${FIRST.w} ${FIRST.h}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
      <g aria-hidden="true">{out ? <Outside l={l} lit={phase === "done"} /> : <Inside l={l} phase={phase} fx={fx} talking={talking} />}</g>
    </svg>
  );
}
