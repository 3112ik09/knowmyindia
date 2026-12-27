"use client";
// The dollu kunitha picture: the open ground of a village in Karnataka in the late sun, with coconut palms, banners and a stone temple tower far behind. Every clap is a drum hit that goes through the ground.
// One unit is one screen pixel. Everything that moves is moved by hand 60 times a second, in the clock of app/dance/bhangra/crowd.ts.
import { memo, useLayoutEffect, useMemo, useRef, useState } from "react";
import { DOLLU_KUNITHA, fieldFor } from "@/lib/dance/dollu-kunitha";
import Figure, { type Pose } from "../../guide/Figure";
import type { StageProps } from "../game/types";
import { FIRST, flying, useCrowd, type Now, type Scene } from "../bhangra/crowd";
import { clamp, glide, INK, LAMP, partsOf, r, range, RED, REST, SALT, SEA, type Joints } from "../bhangra/puppet";
import { Dancer, LOOKS, pose, type Drum } from "./dancer";
import "./stage.css";

const SKY = "#ffd08a", LIGHT = "#ffe3ae", SUN = "#ff9440", HILL = "#d98a5c", STONE = "#b98a72", STONE_LIGHT = "#d3a78a", STONE_DARK = "#7f5552", TREE = "#7a8f3a", LEAF = "#3f8a4a", LEAF_DARK = "#2f6b42", TRUNK = "#a06a48", GROUND = "#cf6b3c", NEAR = "#bd5a33", MARK = "#a5482b", DUST = "#ffcf9a";
type Field = ReturnType<typeof fieldFor>;

/** The temple tower: seven floors, each smaller than the one below, with a round roof and a row of pots on top. 0 0 is the middle of its foot. About 100 high. */
const Tower = () => {
  const floors = range(6).map((i) => ({ y: -22 - i * 10, half: 29 - i * 3.4 }));
  return (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      <path d="M-34 0V-22H34V0Z" fill={STONE} /><path d="M-8 0V-15Q0-19 8-15V0Z" fill={INK} /><path d="M-28 0V-20M-20 0V-20M-14 0V-20M14 0V-20M20 0V-20M28 0V-20" strokeWidth="1.3" />
      {floors.map(({ y, half }, i) => <g key={y}><path d={`M${r(-half)} ${y}L${r(-half + 2.4)} ${y - 9}H${r(half - 2.4)}L${r(half)} ${y}Z`} fill={i % 2 ? STONE_LIGHT : STONE} /><path d={`M${r(-half - 1.5)} ${y}H${r(half + 1.5)}`} strokeWidth="3.4" /><path d={`M${r(-half - 0.6)} ${y}H${r(half + 0.6)}`} stroke={STONE_LIGHT} strokeWidth="1.2" /><path d={range(Math.max(3, 9 - i)).map((n, _, all) => `M${r((n - (all.length - 1) / 2) * ((half * 1.7) / all.length))} ${y - 2.4}v-3.6`).join("")} stroke={STONE_DARK} strokeWidth="2.4" strokeLinecap="round" /><path d={`M-2 ${y - 1.6}v-5h4v5z`} fill={INK} strokeWidth=".8" /></g>)}
      <path d="M-12-82Q-15-93 0-94 15-93 12-82Z" fill={STONE_LIGHT} /><path d="M-9-84Q0-92 9-84" fill="none" strokeWidth="1.3" />
      {[-8, 0, 8].map((x) => <path key={x} d={`M${x - 1.7}-93.5q-1.5-3.5 1.7-5l0-3.5 0 3.5q3.2 1.5 1.7 5z`} fill={LAMP} strokeWidth="1.3" />)}
    </g>
  );
};

type Palm = { x: number; y: number; high: number; lean: number; k: number };
const palmsFor = (l: Field): Palm[] => {
  const { w, h, phone, horizon: y, tall, free } = l;
  /** On a low screen the crowns must still be in the sky. */
  const palm = (x: number, foot: number, crown: number, lean: number, k: number): Palm => { const small = Math.min(1, h / 560); return { x, y: foot, high: foot - Math.min(crown, y * 0.72), lean: lean * small, k: k * small }; };
  return phone ? [{ x: 14, y: y + tall * 0.34, high: y + tall * 0.34 - free - 26, lean: 24, k: 0.62 }, { x: w - 8, y: y + tall * 0.3, high: y + tall * 0.3 - free - 34, lean: -26, k: 0.66 }]
    : [palm(w * 0.055, h * 0.62, 214, 60, 1.05), palm(w * 0.93, h * 0.6, 130, -50, 1.35), palm(w * 0.985, h * 0.74, 250, -36, 1.2)];
};
/** A coconut palm. Its crown sways, so it is a group of its own. */
const PalmTree = ({ p }: { p: Palm }) => {
  const path = `M0 0Q${r(p.lean * 0.1)} ${r(-p.high * 0.55)} ${r(p.lean)} ${r(-p.high)}`, wide = 9 * p.k;
  return (
    <g transform={`translate(${r(p.x)} ${r(p.y)})`} strokeLinecap="round">
      <path d={path} fill="none" stroke={INK} strokeWidth={r(wide + 5)} /><path d={path} fill="none" stroke={TRUNK} strokeWidth={r(wide)} /><path d={path} fill="none" stroke={INK} strokeWidth={r(wide)} strokeDasharray={`1.4 ${r(10 * p.k)}`} strokeLinecap="butt" opacity=".7" />
      <g data-crown="" data-at={`${r(p.lean)} ${r(-p.high)} ${p.k}`} transform={`translate(${r(p.lean)} ${r(-p.high)}) scale(${p.k})`}>
        {[[-168, 58], [-12, 58], [-205, 50], [25, 50], [-140, 52], [-40, 52], [-95, 42]].map(([a, long], i) => { const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180), ex = c * long, ey = s * long * 0.62 + 17, mx = c * long * 0.55, my = s * long * 0.8 - 9; return (
          <g key={a}><path d={`M0 0Q${r(mx)} ${r(my - 9)} ${r(ex)} ${r(ey)}Q${r(mx * 0.95)} ${r(my + 13)} 0 0Z`} fill={i % 2 ? LEAF : LEAF_DARK} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" /><path d={`M0 0Q${r(mx)} ${r(my - 1)} ${r(ex)} ${r(ey)}`} fill="none" stroke={INK} strokeWidth="1.2" /></g>); })}
        {[[-6, 6], [6, 7], [0, 10]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5.4" fill={x ? "#c98a3a" : TREE} stroke={INK} strokeWidth="2" />)}
      </g>
    </g>
  );
};
/** Tall banners on poles, on both sides of the way to the temple. They open as the drummers come. */
const bannersFor = (l: Field) => { const { cx, w, phone, horizon: y, tall } = l, many = phone ? 3 : 5; return range(many * 2).map((i) => { const n = Math.floor(i / 2), side = i % 2 ? 1 : -1, near = n / (many - 1); return { x: cx + side * (phone ? 52 + n * 37 : w * (0.085 + n * 0.062)), y: y + 3 + near * tall * 0.1, k: (phone ? 0.62 : 1.12) * (0.8 + near * 0.35), c: [RED, LAMP, SEA, "#d9487a", "#f28a2e"][n], n }; }); };

/** Everything that stands still. */
const Place = memo(function Place({ l }: { l: Field }) {
  const { w, h, phone, horizon: y, cx, free, k } = l, ink = phone ? 2.2 : 3, high = phone ? y - free + 2 : Math.min(y - 24, 230), u = phone ? 1 : 1.7, sun = { x: cx + (phone ? 88 : w * 0.16), y: y - high * 0.5, r: phone ? 21 : 44 };
  return (
    <g>
      <path d={`M-9-9H${w + 9}V${h + 9}H-9Z`} fill={SKY} />
      <circle data-sun="" cx={r(sun.x)} cy={r(sun.y)} r={sun.r * 1.7} fill={LIGHT} /><circle cx={r(sun.x)} cy={r(sun.y)} r={sun.r} fill={SUN} stroke={INK} strokeWidth={ink} />
      <path d={`M-9 ${y + 9}V${r(y - 26 * u)}Q${r(w * 0.14)} ${r(y - 46 * u)} ${r(w * 0.3)} ${r(y - 22 * u)}T${r(w * 0.7)} ${r(y - 24 * u)}T${w + 9} ${r(y - 30 * u)}V${y + 9}Z`} fill={HILL} stroke={INK} strokeWidth={ink} />
      <g transform={`translate(${r(cx)} ${y + 3}) scale(${Math.round(high) / 103})`}><Tower /></g>
      <path d={range(Math.ceil(w / (26 * u)) + 2).map((i) => { const x = (i - 0.5) * 26 * u, s = (9 + ((i * 17) % 7)) * u; return Math.abs(x - cx) < high * 0.42 ? "" : `M${r(x - s * 1.6)} ${y + 4}Q${r(x - s * 1.9)} ${r(y - s)} ${r(x - s * 0.6)} ${r(y - s)}Q${r(x)} ${r(y - s * 1.9)} ${r(x + s * 0.7)} ${r(y - s)}Q${r(x + s * 1.9)} ${r(y - s * 0.9)} ${r(x + s * 1.6)} ${y + 4}Z`; }).join("")} fill={TREE} stroke={INK} strokeWidth={ink * 0.8} strokeLinejoin="round" />
      <path d={`M-9 ${y}H${w + 9}V${h + 9}H-9Z`} fill={GROUND} stroke={INK} strokeWidth={ink} />
      {/* the worn way to the temple, and the beaten earth where they dance */}
      <path d={`M${r(cx - high * 0.1)} ${y + ink / 2}H${r(cx + high * 0.1)}L${r(cx + l.tall * 0.62)} ${r(l.back + l.tall * 0.31)}H${r(cx - l.tall * 0.62)}Z`} fill={DUST} opacity=".55" />
      <path d={`M-9 ${r(l.back + l.tall * 0.42)}Q${r(cx)} ${r(l.back + l.tall * 0.16)} ${w + 9} ${r(l.back + l.tall * 0.42)}V${h + 9}H-9Z`} fill={NEAR} />
      <path d={range(phone ? 34 : 70).map((i) => { const d = (i * 0.377) % 1, x = ((i * 0.618) % 1) * w, gy = l.back + l.tall * 0.1 + d * (h - l.back - l.tall * 0.1), s = (0.6 + d * 0.8) * k; return i % 3 ? `M${r(x)} ${r(gy)}h${r(6 * s)}` : `M${r(x - 5 * s)} ${r(gy)}q${r(5 * s)} ${r(-4 * s)} ${r(10 * s)} 0`; }).join("")} fill="none" stroke={MARK} strokeWidth={ink * 0.9} strokeLinecap="round" />
      {bannersFor(l).map((b, i) => <g key={i} transform={`translate(${r(b.x)} ${r(b.y)}) scale(${r(b.k * 10) / 10})`} stroke={INK} strokeLinecap="round" strokeLinejoin="round"><path d="M0 0V-76" strokeWidth="5" /><path d="M0 0V-76" stroke={DUST} strokeWidth="2" /><circle cy="-78" r="3" fill={LAMP} strokeWidth="1.8" /><path d="M-1-73H18" strokeWidth="3" /><g data-banner={b.n}><path d="M1 0H17V44L9 37 1 44Z" fill={b.c} strokeWidth="2.2" /><path d="M1 7H17M5 14v14M13 14v14" stroke={SALT} strokeWidth="2.4" /></g></g>)}
      {palmsFor(l).map((p, i) => <PalmTree key={i} p={p} />)}
    </g>
  );
});

/** Stamping steps, a deep sway to one side and to the other, and a swing of the drum. Four beats each, all together. `lift`: how high the drum goes, from 0 to 1. */
function move(s: Now, filled: number, wave: number): { j: Joints; x: number; y: number; turn: number; lift: number; hop: number } {
  const j = { ...REST }, a = s.amp, side = (s.still ? Math.floor(s.n / 4) : s.n) % 2 ? 1 : -1, arc = s.still ? 0.5 : Math.sin(Math.PI * s.t), kind = Math.floor(s.n / 4) % 3, big = 0.55 + filled * 0.45, out = { j, x: 0, y: 0, turn: 0, lift: 0, hop: 0 };
  j.fax = -10; j.fbx = 10;
  if (a < 0.05) return out;
  // The big finish: the drums swing down low, and then up high, like a wave along the half circle.
  if (s.cheer > 0.5) { const up = s.still ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * (s.n + s.t) - wave); out.lift = up; j.dip = (1 - up) * 8; j.shrug = up * 2; out.turn = (1 - up) * side * 8; j.fax = -12; j.fbx = 12; out.hop = s.still ? 0 : up * 3; j.nod = 0; return out; }
  const foot = side > 0 ? "fay" as const : "fby" as const; j.fly = s.still ? 0 : arc * side * a;
  if (kind === 0) { j[foot] = arc * 15 * a * big; j.hip = side * 3 * a; j.chest = -side * 2 * a; j.nod = side * 5 * a; j.dip = (1 - arc) * 4 * a; out.turn = -side * 7 * arc * a; out.hop = s.still ? 0 : arc * 2.5 * filled; }
  else if (kind === 1) { const deep = arc * a * big; j.fax = -14; j.fbx = 14; j.hip = side * 6 * deep; j.chest = side * 11 * deep; j.dip = 7 * deep; j.nod = side * 13 * deep; out.x = side * 3 * deep; out.turn = side * 15 * deep; }
  else { const deep = arc * a * big; j[foot] = arc * 9 * a; j.chest = -side * 4 * deep; j.hip = side * 4 * deep; j.nod = side * 8 * deep; out.x = side * 8 * deep; out.y = -13 * deep; out.turn = -side * 24 * deep; out.hop = s.still ? 0 : arc * 4 * filled; }
  return out;
}

function build(root: SVGSVGElement, layout: () => Field): Scene {
  const nodes = LOOKS.map((_, i) => root.querySelector<SVGGElement>(`[data-dancer="${i}"]`)!), parts = nodes.map(partsOf), joints = nodes.map(() => ({ ...REST })), drums = nodes.map((): Drum => ({ x: 0, y: 0, turn: 0, up: 0, palm: 1, stick: 1, hit: 0, shake: 0 })), hops = nodes.map(() => 0), hitAt = nodes.map(() => -1e9);
  const dust = flying([...root.querySelectorAll<SVGElement>("[data-dust]")], 9, 900), rings = [...root.querySelectorAll<SVGElement>("[data-wave]")], waves: { at: number; x: number; y: number }[] = [], sun = root.querySelector("[data-sun]")!, { steps, pulses } = DOLLU_KUNITHA.song;
  let known: Field | null = null, crowns: { el: SVGElement; at: string[] }[] = [], cloths: { el: SVGElement; n: number }[] = [], next = 0, open = 0;
  const boom = (at: number, x: number, y: number) => { waves[next++ % rings.length] = { at, x, y }; };
  return {
    cue(c, s) {
      const l = layout(), { w, h } = l;
      if (c.is === "hold" && !s.still) { boom(c.at, l.cx, l.front - l.tall * 0.5); boom(c.at + 160, l.cx, l.front - l.tall * 0.5); hitAt.fill(c.at); }
      if (c.is !== "clap") return;
      // The nearest drum sounds at once, and the hit runs through the ground to all others.
      const near = l.spots.slice(1, s.count).map((o) => ({ o, far: c.x === undefined ? 0 : Math.hypot(o.x - c.x, (o.y - 40 * o.k - c.y!) * 1.3) })).sort((a, b) => a.far - b.far)[c.x === undefined ? s.claps % Math.max(1, s.count - 1) : 0]?.o ?? l.spots[0];
      l.spots.forEach((o, i) => { hitAt[i] = c.at + (s.still ? 0 : Math.min(330, Math.hypot(o.x - near.x, (o.y - near.y) * 1.8) * (w > 700 ? 0.36 : 0.9))); });
      if (s.still) return;
      boom(c.at, near.x, near.y); dust.toss(c.at, near.x, near.y, w * 0.9, h * 0.42);
    },
    frame(s) {
      const l = layout(), { w } = l, filled = clamp((s.count - DOLLU_KUNITHA.start) / (DOLLU_KUNITHA.full - DOLLU_KUNITHA.start)), g = steps[s.step];
      /** How far the hand or the stick is from the skin: it falls on the real hits of the pattern. */
      const away = (pattern: string, odd: number) => {
        if (s.amp < 0.05 || s.held > 0) return 1;
        let near = 1; for (let n = 0; n <= pulses; n++) if (pattern[(s.n * pulses + n) % pattern.length] !== "." && (n % 2 === odd || n === 0 || n === pulses)) { const ms = (s.t - n / pulses) * s.gap; near = Math.min(near, ms < 0 ? -ms / 110 : ms / 130); }
        return clamp(near);
      }, palm = away(g.dha, 0), stick = away(g.dha, 1), cup = away(g.tin, 0);
      nodes.forEach((node, i) => {
        const here = i < s.count; node.setAttribute("visibility", here ? "visible" : "hidden");
        if (!here) return;
        const at = l.spots[i], look = LOOKS[i], p = s.came(i), left = at.x < l.cx, from = left ? -60 : w + 60, near = 1 - (1 - p) ** 2, m = move(s, filled, ((at.x - l.cx) / l.rx) * 0.6), since = s.now - hitAt[i], struck = since >= 0 ? Math.exp(-since / 170) : 0, d = drums[i];
        let { lift, hop } = m;
        if (s.held >= 0) { lift = 1; Object.assign(m.j, { fax: -12, fbx: 12, dip: s.still ? 0 : -2 * Math.exp(-s.held / 200) }); m.turn = 0; hop = s.still ? 0 : Math.sin(Math.PI * clamp(s.held / 420)) * 7; }
        if (p < 1) { const step = Math.sin(s.now / 55); Object.assign(m.j, { fay: Math.max(0, step) * 12, fby: Math.max(0, -step) * 12, chest: left ? 4 : -4, fly: left ? -1 : 1 }); lift = 0; m.turn = step * 5; }
        // A hit of the visitor: a deep bend, and the drum jumps.
        if (!s.still && s.held < 0) { m.j.dip += struck * 6; m.y -= Math.sin(Math.PI * clamp(since / 300)) * (since > 0 ? 7 : 0); }
        const soon = s.still ? s.toward(5) : s.toward(s.cheer > 0.5 ? 13 : 18); if (look.leads) lift = 0;
        // The leader lifts the cymbals in the big finish.
        if (look.leads) { const wide = 5 + cup * 11, high = s.cheer > 0.5 || s.held >= 0 ? 88 : 56 + Math.sin(s.t * Math.PI) * 5 * s.amp; Object.assign(m.j, { ax: -wide + m.j.chest, ay: high, bx: wide + m.j.chest, by: high }); }
        glide(joints[i], m.j, soon); hops[i] += (hop - hops[i]) * soon;
        if (look.leads) Object.assign(joints[i], { ax: m.j.ax, bx: m.j.bx }); // the cymbals must meet on time
        d.x += (m.x - d.x) * soon; d.y += (m.y - d.y) * soon; d.turn += (m.turn - d.turn) * soon; d.up += (lift - d.up) * (s.still ? s.toward(6) : s.toward(11));
        d.palm = struck > 0.25 ? 1 - struck : palm; d.stick = struck > 0.25 ? 1 - struck : i % 2 ? stick : Math.min(stick, away(g.dha, 0)); d.hit = Math.max(struck, s.amp > 0.2 && s.held < 0 && !s.still ? (1 - clamp(palm * 2.5)) * 0.45 : 0); d.shake = s.still ? 0 : Math.sin(s.now / 9);
        node.setAttribute("transform", `translate(${r(from + (at.x - from) * near)} ${r(at.y)}) scale(${Math.round(at.k * look.size * 1000) / 1000})`);
        pose(parts[i], look, joints[i], hops[i], d);
        const ring = parts[i].ring[0], grow = clamp(since / 520); ring.setAttribute("opacity", since >= 0 && grow < 1 && !look.leads && !s.still ? String(Math.round((1 - grow) * 80) / 100) : "0"); if (grow < 1) ring.setAttribute("transform", `scale(${Math.round((1 + grow * 1.3) * 100) / 100})`);
      });
      rings.forEach((el, i) => { const v = waves[i], t = v ? (s.now - v.at) / 900 : 1; if (t < 0 || t >= 1) { el.setAttribute("opacity", "0"); return; } const size = (0.1 + (1 - (1 - t) ** 2)) * Math.max(l.rx * 1.35, 180); el.setAttribute("opacity", String(Math.round((1 - t) * 75) / 100)); el.setAttribute("cx", String(r(v.x))); el.setAttribute("cy", String(r(v.y))); el.setAttribute("rx", String(r(size))); el.setAttribute("ry", String(r(size * 0.34))); });
      // Palms and banners feel it too. The banners unroll as people come.
      if (l !== known) { known = l; crowns = [...root.querySelectorAll<SVGElement>("[data-crown]")].map((el) => ({ el, at: el.dataset.at!.split(" ") })); cloths = [...root.querySelectorAll<SVGElement>("[data-banner]")].map((el) => ({ el, n: Number(el.dataset.banner) })); }
      const jolt = s.still ? 0 : Math.exp(-s.mine / 260) * Math.sin(s.mine / 34), to = 0.3 + filled * 0.7; open = s.still ? to : open + (to - open) * s.toward(4);
      crowns.forEach(({ el, at }, i) => el.setAttribute("transform", `translate(${at[0]} ${at[1]}) rotate(${r(s.still ? 0 : Math.sin(s.now / 1100 + i * 2) * 3 + jolt * 5)}) scale(${at[2]})`));
      cloths.forEach(({ el, n }, i) => { const size = clamp(open * 1.6 - (n / 4) * 0.6); el.setAttribute("transform", `translate(0 -72) skewY(${r(s.still ? 0 : Math.sin(s.now / 420 - i) * 5 + jolt * 9)}) scale(1 ${Math.round(Math.max(0.2, size) * 100) / 100})`); });
      sun.setAttribute("opacity", String(Math.round((0.4 + s.light * 0.6) * 100) / 100));
      dust.frame(s.now, l.h * 0.5, w > 700 ? 1.7 : 1.1);
    },
  };
}

export default function Stage({ who, phase, talking, label, cues, start, onTap }: StageProps) {
  const svg = useRef<SVGSVGElement>(null), [size, setSize] = useState(FIRST), l = useMemo(() => fieldFor(size.w, size.h), [size]);
  useLayoutEffect(() => {
    const el = svg.current!;
    const measure = () => { const w = el.clientWidth, h = el.clientHeight; if (w > 0 && h > 0) setSize((s) => (s.w === w && s.h === h ? s : { w, h })); };
    measure(); el.dataset.ready = "yes";
    const watch = new ResizeObserver(measure); watch.observe(el);
    return () => watch.disconnect();
  }, []);
  useCrowd(svg, cues, start, l, build);
  const party = phase === "finale" || phase === "full", open = phase !== "waiting" && phase !== "done", back = [...LOOKS.keys()].sort((a, b) => l.spots[a].y - l.spots[b].y);
  const guide: Pose = phase === "dance" || party ? "clap" : phase === "invite" ? "wave" : "rest", k = r((l.tall / 120) * (l.phone ? 0.84 : 1.02) * 10) / 10;
  const tap = (e: React.PointerEvent) => { if (e.button || !open) return; const b = svg.current!.getBoundingClientRect(); onTap({ x: e.clientX - b.left, y: e.clientY - b.top }); };
  return (
    <svg ref={svg} className="dk-stage" viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label} data-game={open} onPointerDown={tap}>
      <g aria-hidden="true">
        <Place l={l} />
        {range(4).map((i) => <ellipse key={i} data-wave="" fill="none" stroke={DUST} strokeWidth={l.phone ? 3 : 5} opacity="0" />)}
        {back.map((i) => <g key={i} data-dancer={i} visibility="hidden"><Dancer look={LOOKS[i]} /></g>)}
        {range(36).map((i) => <circle key={i} data-dust="" opacity="0" r={3 + (i % 3) * 1.5} fill={i % 3 ? DUST : "#e59a62"} stroke={INK} strokeWidth="1.2" />)}
        {party && range(28).map((i) => <path key={i} className="dk-fall" d="M0-6Q5-1 0 6-5-1 0-6Z" fill={[LAMP, SALT, RED, "#f28a2e"][i % 4]} stroke={INK} strokeWidth="1.2" style={{ ["--x" as string]: `${r(((i * 61) % 100) / 100 * l.w)}px`, ["--y" as string]: `${r(l.h * (0.75 + (i % 5) * 0.06))}px`, animationDelay: `${(i % 9) * 0.15}s` }} />)}
        <g transform={`translate(${r(l.phone ? 27 : l.cx - l.w * 0.39)} ${l.h - (l.phone ? 5 : 16)})`}><ellipse rx={r(25 * k)} ry={r(4.5 * k)} fill={INK} opacity=".4" /><g transform={`scale(${k})`}><Figure who={who} pose={guide} talking={talking} /></g></g>
      </g>
    </svg>
  );
}
