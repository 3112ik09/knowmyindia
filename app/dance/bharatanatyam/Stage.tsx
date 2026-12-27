"use client";
// The Bharatanatyam picture: one dancer between carved pillars, and lamps that the claps light. The game says what happened (cues), this file draws it.
// One unit is one screen pixel. The dancer is moved by hand 60 times a second, so a clap shows in the next picture.
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Figure, { type Pose } from "../../guide/Figure";
import type { StageProps } from "../game/types";
import { Dancer, LAST, mix, partsOf, pose, SIGNS, stance, type Stance } from "./dancer";
import "./stage.css";

const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", LAMP = "#ffc83d", PEACH = "#ffd9a0", ROSE = "#d9487a", ORANGE = "#f28a2e", GOLD = "#f0b03f", BRASS = "#c98a2e", DIM = "#8a6a4a";
const FIRST = { w: 1440, h: 640 };
const round = (n: number) => Math.round(n * 10) / 10, clamp = (x: number) => Math.min(1, Math.max(0, x)), ease = (x: number) => 1 - (1 - x) ** 3;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** A flat colour between two others. The stage gets warmer with every lamp. */
const blend = (a: string, b: string, t: number) => `#${[1, 3, 5].map((i) => { const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16); return Math.round(x + (y - x) * t).toString(16).padStart(2, "0"); }).join("")}`;

type Layout = ReturnType<typeof layoutFor>;
type Spot = { is: "stand" | "hang" | "bowl"; x: number; y: number; k: number };
function layoutFor(w: number, h: number) {
  const phone = w <= 700, line = phone ? 2.4 : 3.5, short = phone && h < 430;
  // The title is at the top left and the buttons at the top right. On a phone they take the whole width, down to about 106px.
  const free = phone ? 108 : w < 1000 ? 92 : 18, edge = h - (phone ? (short ? 38 : 44) : 62), foot = edge - (phone ? (short ? 20 : 27) : 40), cx = phone ? w / 2 + 6 : w * 0.56;
  const k = Math.min((foot - free) / 222, (w * 0.5 - 4) / 128, 2.7), beam = free + (phone ? 12 : 22), back = foot - 26 * k, far = phone ? w / 2 - 22 : 172 * k;
  // On a low screen her feet are close to the edge, so the bowls there are smaller and further apart, and no lamp hangs behind her head.
  const small = short ? 0.68 : 0.95, bowl = (x: number) => (short ? x * k + 14 : x * k);
  // In the order they are lit, always one on each side.
  const pairs: [Spot["is"], number, number, number][] = [["stand", far, back + 10 * k, Math.max(0.72, k * 0.72)], ["bowl", bowl(40), edge, small], ["hang", phone ? far - 8 : 146 * k, beam + (phone ? 40 : 112), 0.9], ["bowl", bowl(72), edge, small], ["bowl", bowl(104), edge, small], ["hang", short ? 116 * k + 8 : 23 * k, beam + (phone ? 27 : 46), 0.8]];
  const size = phone ? 1 : 1.75, lamps = pairs.flatMap(([is, dx, y, s]) => [-1, 1].map((side): Spot => ({ is, x: round(cx + side * dx), y: round(y), k: round(s * (is === "stand" ? 1 : size) * 100) / 100 })));
  return { w, h, phone, line, free, edge, foot, cx, k, beam, back, lamps, disc: Math.min(116 * k, phone ? w / 2 - 6 : 999), light: foot - 118 * k };
}

/** A carved stone pillar, from the beam down to the floor. */
function Pillar({ x, y0, y1, k, warm, line }: { x: number; y0: number; y1: number; k: number; warm: number; line: number }) {
  const stone = blend("#6d4c78", "#b06a5c", warm), dark = blend("#543662", "#8c4a50", warm), light = blend("#8a6590", "#d99a6c", warm), tall = (y1 - y0) / k, mid = tall / 2;
  return (
    <g transform={`translate(${round(x)} ${round(y0)}) scale(${round(k * 100) / 100})`} stroke={INK} strokeWidth={line / k} strokeLinejoin="round">
      <path d={`M-17 24H17V${tall - 18}H-17Z`} fill={stone} /><path d={`M7 24H17V${tall - 18}H7Z`} fill={dark} stroke="none" /><path d={`M-17 24H17V${tall - 18}H-17Z`} fill="none" />
      <path d="M-34 0H34L30 9Q20 9 18 24H-18Q-20 9-30 9Z" fill={light} /><path d="M-22 24H22V32H-22Z" fill={stone} />
      <path d={`M-22 ${tall - 26}H22V${tall - 14}H-22ZM-28 ${tall - 14}H28V${tall}H-28Z`} fill={light} />
      {[mid - 38, mid + 32].map((y) => <g key={y}><path d={`M-20 ${round(y - 16)}H20V${round(y + 16)}H-20Z`} fill={light} />{range(8).map((i) => <ellipse key={i} transform={`translate(0 ${round(y)}) rotate(${i * 45})`} cy="-7" rx="3.4" ry="5.600" fill={stone} strokeWidth="1.300" />)}<circle cy={round(y)} r="3" fill={GOLD} strokeWidth="1.300" /></g>)}
      <path d={`M-17 ${round(mid - 8)}H17M-17 ${round(mid + 2)}H17M-10 ${round(mid - 8)}V${round(mid + 2)}M0 ${round(mid - 8)}V${round(mid + 2)}M10 ${round(mid - 8)}V${round(mid + 2)}`} strokeWidth="1.600" />
    </g>
  );
}

/** Everything that stands still. `warm`: how much light there is, 0 to 1. */
const Place = memo(function Place({ l, warm }: { l: Layout; warm: number }) {
  const { w, h, phone, line, edge, cx, k, beam, back, disc, light } = l, u = phone ? 1 : 1.7, gap = phone ? Math.max(w * 0.27, 88) : 78 * k, stone = blend("#6d4c78", "#b06a5c", warm), dark = blend("#3b2456", "#7a3a4c", warm), floor = blend("#4a2f68", "#a8553f", warm);
  const petal = 15 * u, garland = Math.ceil(w / (petal * 4)), tower = (x: number, s: number) => <g key={x} transform={`translate(${round(x)} ${round(back)}) scale(${s})`}><path d="M-46 9V-24H-38V-46H-31V-66H-24V-84H-17V-98Q0-116 17-98V-84H24V-66H31V-46H38V-24H46V9Z" fill={blend("#2a1c5a", "#4a2664", warm)} /><path d="M-40-24H40M-33-46H33M-26-66H26M-19-84H19" fill="none" strokeWidth="1.600" /><path d="M-5-32h10v-8h-10zM-4-52h8v-7h-8zM-3.500-71h7v-6h-7z" fill={LAMP} strokeWidth="1.400" /><path d="M-9-107V-114M0-109V-118M9-107V-114" strokeWidth="2.400" stroke={GOLD} /></g>;
  return (
    <g stroke={INK} strokeWidth={line} strokeLinejoin="round">
      <path d={`M-9-9H${w + 9}V${h + 9}H-9Z`} fill={blend("#1f1a56", "#33205f", warm)} stroke="none" /><path d={`M-9 ${round(back - (back - beam) * 0.42)}H${w + 9}V${h}H-9Z`} fill={blend("#3f276c", "#6b2f6c", warm)} stroke="none" /><path d={`M-9 ${round(back - (back - beam) * 0.2)}H${w + 9}V${h}H-9Z`} fill={blend("#713a72", "#b34a5e", warm)} stroke="none" />
      {phone ? [cx - w * 0.33, cx + w * 0.33].map((x) => tower(x, 0.8 * k)) : [cx - 128 * k, cx + 128 * k, cx - 290 * k, cx + 290 * k].map((x, i) => tower(x, (i < 2 ? 1.1 : 0.8) * k))}
      {/* the light behind her */}
      <g data-disc=""><circle cx={cx} cy={round(light)} r={round(disc)} fill={blend("#57367f", "#d8683f", warm)} strokeWidth={line} /><circle cx={cx} cy={round(light)} r={round(disc * 0.88)} fill={blend("#75458a", "#f0973f", warm)} stroke={blend("#a8709a", "#ffc83d", warm)} strokeWidth={line} strokeDasharray={`${line * 0.1} ${line * 3.4}`} strokeLinecap="round" /></g>
      {/* the floor, with a pattern in white powder */}
      <path d={`M-9 ${round(back)}H${w + 9}V${h + 9}H-9Z`} fill={floor} /><path d={range(9).map((i) => { const t = (i - 4) * w * 0.2; return `M${round(cx + t * 0.72)} ${round(back)}L${round(cx + t)} ${round(edge)}`; }).join("")} stroke={blend("#3b2456", "#8c4335", warm)} strokeWidth={line * 0.7} />
      <path d={`M-9 ${round(edge)}H${w + 9}V${h + 9}H-9Z`} fill={dark} /><path d={`M-9 ${round(edge)}H${w + 9}V${round(edge + 6 * u)}H-9Z`} fill={stone} />
      <path d={range(Math.ceil(w / (26 * u))).map((i) => { const x = (i + 0.5) * 26 * u, y = edge + (phone ? 25 : 35); return `M${round(x - 9 * u)} ${round(y + 7 * u)}Q${round(x - 9 * u)} ${round(y - 7 * u)} ${round(x)} ${round(y - 9 * u)}Q${round(x + 9 * u)} ${round(y - 7 * u)} ${round(x + 9 * u)} ${round(y + 7 * u)}`; }).join("")} fill="none" stroke={stone} strokeWidth={line * 0.8} />
      {(phone ? [6, w - 6] : [cx - gap * 2.75, cx + gap * 2.75, cx - gap * 4.4, cx + gap * 4.4, cx - gap * 6, cx + gap * 6]).map((x) => <Pillar key={x} x={x} y0={beam} y1={back + 7 * k} k={phone ? 0.95 * Math.min(1, k) : 0.62 * k} warm={warm} line={line * 0.85} />)}
      {/* the stone beam, and flowers on a string */}
      <path d={`M-9-9H${w + 9}V${beam}H-9Z`} fill={dark} /><path d={`M-9 ${round(beam - 8 * u)}H${w + 9}V${beam}H-9Z`} fill={stone} />
      {range(garland).map((i) => { const step = w / garland, x = i * step; return <g key={i}>{range(7).map((j) => { const t = (j + 0.5) / 7; return <circle key={j} cx={round(x + t * step)} cy={round(beam + 2 + 4 * t * (1 - t) * 10 * u)} r={round(3.1 * u)} fill={j % 2 ? ORANGE : LAMP} strokeWidth={line * 0.5} />; })}<path d={`M${round(x)} ${beam}q${-4 * u} ${9 * u} 0 ${15 * u}q${4 * u}-${6 * u} 0-${15 * u}`} fill="#2f9484" strokeWidth={line * 0.5} /></g>; })}
    </g>
  );
});

const Flame = ({ x = 0, y = 0, s = 1 }: { x?: number; y?: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><g className="bn-flame"><path d="M0-15Q6-6 3.500-1.500Q0 1.500-3.500-1.500Q-6-6 0-15Z" fill={LAMP} stroke={INK} strokeWidth="1.800" strokeLinejoin="round" /><path d="M0-8Q2.400-4 1.200-2Q0-.8-1.200-2Q-2.400-4 0-8Z" fill={SALT} /></g></g>;
/** One brass lamp. When it is lit, light jumps out of it once. */
const Lamp = memo(function Lamp({ s, on, top, fresh }: { s: Spot; on: boolean; top: number; fresh: boolean }) {
  const brass = on ? GOLD : DIM, shade = on ? BRASS : "#6b4a45", line = { stroke: INK, strokeWidth: 2.2, strokeLinejoin: "round" as const }, fy = s.is === "stand" ? -124 : s.is === "bowl" ? -14 : -4;
  return (
    <g transform={`translate(${s.x} ${s.y}) scale(${s.k})`}>
      {on && <circle data-halo="" cy={fy - 6} r={s.is === "stand" ? 36 : 23} fill={LAMP} />}
      {s.is === "hang" && <><path d={`M0 ${round((top - s.y) / s.k)}V-24M0-24L-13 0M0-24L13 0`} fill="none" stroke={INK} strokeWidth="2" /><circle cy="-24" r="2.600" fill={brass} {...line} strokeWidth="1.600" /><path d="M-15-1Q0-5 15-1Q11 10 0 10T-15-1Z" fill={brass} {...line} /><path d="M0 10V15" {...line} /><circle cy="16" r="2.800" fill={shade} {...line} strokeWidth="1.600" /></>}
      {s.is === "bowl" && <><path d="M-8 0Q-7-5-3-6H3Q7-5 8 0Z" fill={shade} {...line} /><path d="M-15-14Q0-19 15-14Q11-4 0-4T-15-14Z" fill={brass} {...line} /></>}
      {s.is === "stand" && <><path d="M-24 0Q-22-9-9-12H9Q22-9 24 0Z" fill={brass} {...line} /><path d="M-4-12V-116H4V-12Z" fill={shade} {...line} />{[-28, -52, -78, -102].map((y, i) => <ellipse key={y} cy={y} rx={i % 2 ? 7 : 9.5} ry="4.500" fill={brass} {...line} />)}<path d="M-22-122Q0-127 22-122Q16-110 0-110T-22-122Z" fill={brass} {...line} /><path d="M-3-123L-5-134Q0-148 5-134L3-123Z" fill={brass} {...line} /></>}
      {on && <g className={fresh ? "bn-lit" : undefined}>{s.is === "stand" ? <><Flame x={-19} y={-122} /><Flame x={19} y={-122} /><Flame x={-10} y={-119} s={0.9} /><Flame x={10} y={-119} s={0.9} /></> : <Flame y={fy + 1} s={1.15} />}</g>}
      {on && fresh && <path className="bn-burst" style={{ transformOrigin: `0 ${fy - 6}px` }} d={range(9).map((i) => { const a = (i / 9) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a); return `M${round(c * 22)} ${round(fy - 6 + d * 22)}L${round(c * 34)} ${round(fy - 6 + d * 34)}`; }).join("")} stroke={SALT} strokeWidth="3.600" strokeLinecap="round" />}
    </g>
  );
});

/** What the hands mean, painted in the light: about 60 wide, with its middle at 0 0. */
const THINGS: Record<(typeof SIGNS)[number], ReactNode> = {
  flower: <>{[-74, 74, -40, 40, 0].map((a, i) => <path key={a} transform={`rotate(${a} 0 20)`} d="M0 20Q-15-2 0-26Q15-2 0 20Z" fill={i < 2 ? ROSE : i < 4 ? "#f08aa0" : SALT} />)}<path d="M-26 21Q0 30 26 21Q12 34 0 34T-26 21Z" fill="#2f9484" /></>,
  deer: <><path d="M-11 6L-9 30M9 6L6 30" strokeWidth="6.500" /><path d="M-11 6L-9 30M9 6L6 30" stroke="#a5643c" strokeWidth="3" /><path d="M15-26Q9-34 12-43M11-35L4-39M20-27Q21-36 28-42M23-36L30-34" fill="none" strokeWidth="3.400" /><path d="M13-24L4-30Q4-23 11-20Z" fill="#c98a52" /><path d="M-25-3Q-21-9-5-8Q6-9 11-21Q14-28 20-27L32-19Q33-14 26-14L21-14Q21-2 16 5L18 30H13L9 9Q-4 12-15 8L-18 30H-23L-23 8Q-28 3-25-3Z" fill="#c98a52" /><path d="M-25-3Q-32-7-31 0L-25 3Z" fill={SALT} /><circle cx="20" cy="-21" r="1.800" fill={INK} stroke="none" />{[[-17, -1], [-9, -3], [-12, 4], [-2, 0], [6, -3], [4, 4]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.900" fill={SALT} stroke="none" />)}</>,
  peacock: <>{range(9).map((i) => <g key={i} transform={`rotate(${(i - 4) * 23} 0 16)`}><path d="M0 16Q-10-8 0-32Q10-8 0 16Z" fill="#2f9484" /><ellipse cy="-20" rx="4" ry="5" fill={LAMP} strokeWidth="1.400" /><circle cy="-19" r="2" fill="#2b4fa8" stroke="none" /></g>)}<path d="M-10 32Q-15 14-5 6Q-4-4-6-8Q-5-17 2-16Q9-15 7-7Q5 0 8 8Q15 18 9 32Z" fill="#2b6fc0" /><path d="M7-12L14-9L7-7Z" fill={LAMP} strokeWidth="1.600" /><path d="M0-16L-4-24M2-16V-25M4-16L8-24" strokeWidth="1.800" /><circle cx="3" cy="-11" r="1.600" fill={INK} stroke="none" /></>,
};

/** How quickly she goes into the next pose, in ms. Then she stands still: clean stops, no swinging. */
const MOVE = 170;
function useDance(svg: React.RefObject<SVGSVGElement | null>, l: Layout, cues: StageProps["cues"]) {
  const layout = useRef(l); useLayoutEffect(() => { layout.current = l; }, [l]);
  useEffect(() => {
    const root = svg.current!, one = (name: string) => root.querySelector<SVGElement>(`[data-${name}]`)!, all = (name: string) => [...root.querySelectorAll<SVGElement>(`[data-${name}]`)];
    const parts = partsOf(one("dancer")), wave = one("wave"), kolam = one("kolam"), runs = all("run"), things = all("thing"), titles = all("title"), disc = one("disc"), calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let id = 0, last = performance.now(), heard = 0, seen = 0, count = 0, beatAt = -1e9, gap = 640, foot: 1 | -1 = 1, clapAt = -1e9, clapFoot: 1 | -1 = 1, held = false, inFinale = 0, sign = 0, shown = -1, light = 0, sway = 0, swayTo = 0;
    let from: Stance = stance(0, 1, true), to = from, movedAt = -1e9;
    const go = (next: Stance, at: number) => { from = current(at); to = next; movedAt = at; swayTo = Math.sign(next.look) * -1; };
    const current = (now: number) => (calm.matches ? to : mix(from, to, ease(clamp((now - movedAt) / Math.min(MOVE, gap * 0.4)))));

    function frame(now: number) {
      id = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)), l = layout.current, still = calm.matches; last = now;
      for (; seen < cues.all.length; seen++) {
        const c = cues.all[seen];
        if (c.is === "clear") { held = false; inFinale = count = sign = 0; go(stance(0, 1, true), now); }
        if (c.is === "whirl") { inFinale = 1; held = false; }
        if (c.is === "clap") { clapAt = c.at; clapFoot = clapFoot === 1 ? -1 : 1; light = 1; }
      }
      for (; heard < cues.beats.length && cues.beats[heard].at <= now; heard++) {
        const b = cues.beats[heard]; beatAt = b.at; gap = b.gap; foot = foot === 1 ? -1 : 1; light = Math.max(light, 0.45);
        if (b.last) { held = true; inFinale = 0; sign = 0; light = 1; clapAt = b.at; go(LAST, now); continue; }
        // She holds the last pose for as long as everyone is delighted.
        if (held && cues.cheer) continue;
        held = false;
        if (inFinale) { const j = inFinale++ - 1; sign = Math.floor(j / 2) % 3; go(stance(sign, j % 2 ? -1 : 1, false), now); continue; }
        const old = sign; sign = cues.cheer ? sign : Math.min(2, b.step);
        // A new pose on every second beat. Each sign begins with its clearest one.
        if (old !== sign) count = 0;
        if (still ? old !== sign : count % 2 === 0) { const i = Math.floor(count / 2); go(stance(sign, i % 2 ? -1 : 1, i % 4 > 1), now); }
        count++;
      }
      // A foot goes up just before the beat and comes down on it. A clap stamps at once.
      const next = cues.beats[heard], soon = next && !next.last && !held ? clamp(1 - (next.at - now) / 130) : 0, mine = now - clapAt, since = now - beatAt;
      const stamp = mine < 150 ? Math.sin(Math.PI * clamp(mine / 150)) : 0, mineLeft = clapFoot < 0, nextLeft = foot > 0;
      const up = (left: boolean) => (still ? 0 : Math.max(mineLeft === left ? stamp : 0, mine > 150 && nextLeft === left ? Math.sin((soon * Math.PI) / 2) * (0.35 + cues.lively * 0.4) : 0));
      const drop = (ms: number, long: number) => (ms < 0 || ms > long ? 0 : Math.sin(Math.PI * clamp(ms / long)));
      sway += (swayTo - sway) * (1 - Math.exp(-dt * 7)); light += (0.12 + cues.lively * 0.3 - light) * (1 - Math.exp(-dt * 3.2));
      pose(parts, current(now), { liftL: up(true), liftR: up(false), dip: still ? 0 : drop(mine - 110, 170) * 6 + (held ? 0 : drop(since, 160) * 2.5), flash: Math.max(clamp(1 - mine / 420), held || beatAt < 0 ? 0 : clamp(1 - since / 200) * 0.35), sway: still ? 0 : sway, sign });

      // Light runs along the floor, from her foot to both ends of the stage.
      const t = clamp(mine / 620), out = ease(t), sx = still ? 1 : 0.12 + out * 0.95;
      wave.setAttribute("opacity", String(t >= 1 ? 0 : Math.round((1 - t) * 100) / 100)); wave.setAttribute("transform", `translate(${round(l.cx)} ${round(l.foot)}) scale(${Math.round(sx * 1000) / 1000})`);
      runs.forEach((el, i) => { const s = i ? 1 : -1, x = l.cx + s * (still ? 0.3 : out) * l.w * 0.7; el.setAttribute("opacity", t >= 1 ? "0" : String(Math.round((1 - t * t) * 100) / 100)); el.setAttribute("transform", `translate(${round(x)} ${round(l.edge + (l.phone ? 3 : 5))}) scale(${s} 1)`); });
      kolam.setAttribute("opacity", String(Math.round((0.5 + light * 0.5) * 100) / 100)); root.style.setProperty("--shine", String(Math.round(light * 100) / 100));
      disc.setAttribute("transform", still ? "" : `translate(${round(l.cx)} ${round(l.light)}) scale(${Math.round((1 + light * 0.035) * 1000) / 1000}) translate(${round(-l.cx)} ${round(-l.light)})`);
      if (shown !== sign) { shown = sign; [things, titles].forEach((all) => all.forEach((el) => { if (Number(el.dataset.i) === sign) el.dataset.on = "yes"; else delete el.dataset.on; })); }
    }
    pose(parts, to, { liftL: 0, liftR: 0, dip: 0, flash: 0, sway: 0, sign: 0 });
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [svg, cues]);
}

export default function Stage({ who, phase, talking, label, cues, start, joined, all, names, onTap }: StageProps) {
  const svg = useRef<SVGSVGElement>(null), [size, setSize] = useState(FIRST), l = useMemo(() => layoutFor(size.w, size.h), [size]);
  useLayoutEffect(() => {
    const el = svg.current!;
    const measure = () => { const w = el.clientWidth, h = el.clientHeight; if (w > 0 && h > 0) setSize((s) => (s.w === w && s.h === h ? s : { w, h })); };
    measure(); el.dataset.ready = "yes";
    const watch = new ResizeObserver(measure); watch.observe(el);
    return () => watch.disconnect();
  }, []);
  useDance(svg, l, cues);
  const { w, h, phone, line, k, cx, foot, edge } = l, party = phase === "finale" || phase === "full", open = phase !== "waiting" && phase !== "done", warm = clamp((joined - start) / (all - start));
  const guide: Pose = phase === "dance" || party ? "clap" : phase === "invite" ? "lamp" : "rest", gk = phone ? Math.min(0.82, k * 0.68) : 0.78 * k;
  const tap = (e: React.PointerEvent) => { if (e.button || !open) return; const r = svg.current!.getBoundingClientRect(); onTap({ x: e.clientX - r.left, y: e.clientY - r.top }); };
  const plate = phone ? 30 : 42, font = phone ? 18 : 25, tag = (text: string) => Math.min(w * 0.5, Math.max(plate * 3, [...text].length * font * 0.62 + plate));
  return (
    <svg ref={svg} className="bn-stage" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label} data-game={open} onPointerDown={tap}>
      <g aria-hidden="true">
        <Place l={l} warm={warm} />
        {/* what the hands mean, on both sides of her, below the arms */}
        {SIGNS.flatMap((name, i) => [-1, 1].map((side) => <g key={name + side} transform={`translate(${round(cx + side * 78 * k)} ${round(foot - 79 * k)}) scale(${round(side * k * 78) / 100} ${round(k * 78) / 100})`}><g data-thing="" data-i={i} data-on={i ? undefined : "yes"} className="bn-thing" stroke={INK} strokeWidth="2.600" strokeLinejoin="round" strokeLinecap="round">{THINGS[name]}</g></g>))}
        {l.lamps.map((s, i) => s.is === "bowl" ? null : <Lamp key={i} s={s} on={i < joined} fresh={i >= start} top={l.beam} />)}
        <g data-kolam="" transform={`translate(${round(cx)} ${round(foot)}) scale(${round(k * 100) / 100})`} fill="none" stroke={SALT} strokeLinecap="round">
          <ellipse rx="92" ry="17" strokeWidth="2" /><path d={range(16).map((i) => { const at = (j: number, r: number) => { const a = (j / 16) * Math.PI * 2; return `${round(Math.cos(a) * 92 * r)} ${round(Math.sin(a) * 17 * r)}`; }; return `M${at(i, 1)}Q${at(i + 0.5, 1.32)} ${at(i + 1, 1)}`; }).join("")} strokeWidth="2" /><ellipse rx="80" ry="13.500" strokeWidth="3.400" strokeDasharray=".1 9" />
        </g>
        <ellipse data-wave="" rx={round(w * (phone ? 0.56 : 0.42))} ry={round(24 * k)} fill="none" stroke={LAMP} strokeWidth={line * 2.4} opacity="0" vectorEffect="non-scaling-stroke" />
        <g transform={`translate(${round(cx)} ${round(foot)}) scale(${round(k * 1000) / 1000})`}><g data-dancer=""><Dancer /></g></g>
        {[0, 1].map((i) => <path key={i} data-run="" d={`M0 0H-${round(w * 0.16)}`} stroke={SALT} strokeWidth={line * 1.8} strokeLinecap="round" opacity="0" />)}
        {l.lamps.map((s, i) => s.is === "bowl" ? <Lamp key={i} s={s} on={i < joined} fresh={i >= start} top={l.beam} /> : null)}
        {SIGNS.map((name, i) => { const text = names[name] ?? "", wide = tag(text), fit = Math.min(font, ((wide - plate * 0.6) / Math.max(1, [...text].length)) * 1.75); return <g key={name} data-title="" data-i={i} className="bn-title" data-open={open} transform={`translate(${round(cx)} ${round(edge + (h - edge) / 2 + (phone ? 1 : 2))})`}><rect x={round(-wide / 2)} y={-plate / 2} width={round(wide)} height={plate} rx="8" fill={SALT} stroke={INK} strokeWidth={line} /><text dy=".35em" textAnchor="middle" fontSize={round(fit)} fontWeight="800" fill={INK}>{text}</text></g>; })}
        {party && range(24).map((i) => <path key={i} className="bn-petal" d="M0-5Q5 0 0 5-5 0 0-5Z" fill={[LAMP, ORANGE, ROSE, SALT, SEA, RED, PEACH][i % 7]} stroke={INK} strokeWidth="1.200" style={{ ["--x" as string]: `${round(((i * 61) % 100) / 100 * w)}px`, ["--y" as string]: `${round(h * (0.75 + (i % 5) * 0.05))}px`, animationDelay: `${(i % 9) * 0.13}s` }} />)}
        <g transform={`translate(${round(phone ? 27 : cx - 215 * k)} ${h - (phone ? 5 : 14)})`}><ellipse rx={round(25 * gk)} ry={round(4.5 * gk)} fill={INK} opacity=".6" /><g transform={`scale(${round(gk * 100) / 100})`}><Figure who={who} pose={guide} talking={talking} /></g></g>
      </g>
    </svg>
  );
}
