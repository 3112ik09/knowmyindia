"use client";
// The bhangra picture: a field of ripe wheat by day, a dhol player, and rows of dancers who jump higher the more of them there are.
// One unit is one screen pixel. Everything that moves is moved by hand 60 times a second, in the clock of crowd.ts.
import { memo, useLayoutEffect, useMemo, useRef, useState } from "react";
import { BHANGRA, fieldFor } from "@/lib/dance/bhangra";
import Figure, { type Pose } from "../../guide/Figure";
import type { StageProps } from "../game/types";
import { FIRST, flying, useCrowd, type Now, type Scene } from "./crowd";
import { Dancer, LOOKS, PLAYER, pose } from "./dancer";
import { clamp, glide, INK, LAMP, partsOf, r, range, RED, REST, SALT, type Joints } from "./puppet";
import "./stage.css";

const SKY = "#ffd9a0", RAY = "#ffe9bf", SUN = "#ff9d3b", FAR = "#8c9a45", FAR_SHADE = "#6f8039", GROUND = "#d9914a", STUBBLE = "#b06a35";
const GOLD = ["#eeb23f", "#f6bd3c", "#ffc83d", "#ffd255"];
type Field = ReturnType<typeof fieldFor>;

/** The rows of wheat behind the dancers, and one low row in front. `y`: where they grow, `u`: their size. */
function wheatRows(l: Field) {
  const u = l.k * 0.62, deep = l.back - l.horizon;
  return [...range(3).map((i) => ({ y: l.horizon + deep * (0.42 + i * 0.36), u: u * (0.62 + i * 0.2), c: GOLD[i], front: false })), { y: l.h + 20 * u, u: u * 1.15, c: GOLD[3], front: true }];
}
/** Three ears of wheat on their stalks, about 40 tall. */
const EARS = [[-13, -33, -9], [0, -41, 2], [13, -35, 10]].map(([x, y, turn]) => ({ x, y, turn }));
const Tuft = ({ c }: { c: string }) => <>{EARS.map(({ x, y, turn }) => (
  <g key={x}><path d={`M${x * 0.7} 4Q${x * 0.8} ${y / 2} ${x} ${y}`} fill="none" stroke={INK} strokeWidth="2.200" />
    <g transform={`translate(${x} ${y}) rotate(${turn})`}><path d="M0-15V-23M-3-13L-7-21M3-13L7-21" stroke={INK} strokeWidth="1.300" strokeLinecap="round" /><path d="M0-17Q6-13 5-2 4 4 0 6-4 4-5-2-6-13 0-17Z" fill={c} stroke={INK} strokeWidth="2" strokeLinejoin="round" /><path d="M-4-7L0-3 4-7M-4.500-1L0 3 4.500-1M0-13V3" fill="none" stroke={INK} strokeWidth="1.200" /></g></g>
))}</>;
const Wheat = memo(function Wheat({ l, front }: { l: Field; front: boolean }) {
  return <>{wheatRows(l).filter((w) => w.front === front).map((row, i) => {
    const step = 33 * row.u, many = Math.ceil(l.w / step) + 2;
    return <g key={i}><path d={`M-9 ${r(row.y - 24 * row.u)}H${l.w + 9}V${r(row.y + (front ? 40 : 30) * row.u)}H-9Z`} fill={row.c} />{range(many).map((n) => { const x = r((n - 0.5 + (i % 2) * 0.5) * step), y = r(row.y + ((n * 7) % 5 - 2) * row.u); return <g key={n} data-tuft={`${x} ${y} ${r(row.u * 10) / 10}`} transform={`translate(${x} ${y}) scale(${r(row.u * 10) / 10})`}><Tuft c={row.c} /></g>; })}</g>;
  })}</>;
});

/** Everything that stands still. */
const Place = memo(function Place({ l }: { l: Field }) {
  const { w, h, phone, horizon, cx } = l, u = phone ? 1 : 1.6, sun = { x: phone ? w * 0.68 : cx + w * 0.2, y: Math.max(horizon - (phone ? 46 : 62), l.free + (phone ? 26 : 0)), r: phone ? 34 : 60 }, ink = phone ? 2.4 : 3.2;
  return (
    <g>
      <path d={`M-9-9H${w + 9}V${h + 9}H-9Z`} fill={SKY} />
      <path data-rays="" opacity="0" d={range(16).map((i) => { const a = (i / 16) * Math.PI * 2, b = a + Math.PI / 16, far = w + h; return `M${r(sun.x)} ${r(sun.y)}L${r(sun.x + Math.cos(a) * far)} ${r(sun.y + Math.sin(a) * far)} ${r(sun.x + Math.cos(b) * far)} ${r(sun.y + Math.sin(b) * far)}Z`; }).join("")} fill={RAY} />
      <circle data-sun="" cx={r(sun.x)} cy={r(sun.y)} r={sun.r * 1.3} fill={LAMP} opacity=".6" /><circle cx={r(sun.x)} cy={r(sun.y)} r={sun.r} fill={SUN} stroke={INK} strokeWidth={ink} />
      {/* far trees, and a farm with a water tank */}
      <g stroke={INK} strokeWidth={ink * 0.75} strokeLinejoin="round">
        {range(Math.ceil(w / (46 * u)) + 1).map((i) => { const x = i * 46 * u - 10, t = (15 + ((i * 17) % 13)) * u; return <g key={i}><path d={`M${x} ${horizon + 9}V${r(horizon - t * 0.5)}`} /><path d={`M${r(x - 15 * u)} ${horizon + 5}Q${r(x - 24 * u)} ${r(horizon - t * 0.7)} ${r(x - 7 * u)} ${r(horizon - t * 0.9)}Q${r(x)} ${r(horizon - t * 1.5)} ${r(x + 9 * u)} ${r(horizon - t * 0.9)}Q${r(x + 24 * u)} ${r(horizon - t * 0.6)} ${r(x + 16 * u)} ${horizon + 5}Z`} fill={i % 3 ? FAR : FAR_SHADE} /></g>; })}
        <g transform={`translate(${r(phone ? w * 0.2 : cx - w * 0.25)} ${horizon + 4}) scale(${u})`}><path d="M-24 0V-25H14V0Z" fill="#c9694a" /><path d="M-27-25H17V-30H-27Z" fill={SALT} /><path d="M-7-30V-42H9V-30Z" fill={SALT} /><path d="M-18 0V-14H-9V0M0-17H8V-9H0Z" fill={INK} /><path d="M14 0V-17H31V0Z" fill="#e08a5c" /></g>
      </g>
      {/* two birds cross the sky */}
      <g className="bh-bird" style={{ ["--far" as string]: `${w + 60}px` }} fill="none" stroke={INK} strokeWidth={ink} strokeLinecap="round"><path d={`M0 ${r(horizon * 0.62 + (phone ? 12 : 0))}q7-7 11 0 5-7 12 0M-24 ${r(horizon * 0.62 + 14)}q6-6 9 0 4-6 10 0`} /></g>
      <path d={`M-9 ${r(horizon + 2)}H${w + 9}V${h + 9}H-9Z`} fill={GOLD[0]} stroke={INK} strokeWidth={ink} />
      <Wheat l={l} front={false} />
      {/* the cut field they dance on */}
      <path d={`M-9 ${r(l.back - 15 * l.k)}Q${w / 2} ${r(l.back - 20 * l.k)} ${w + 9} ${r(l.back - 15 * l.k)}V${h + 9}H-9Z`} fill={GROUND} stroke={INK} strokeWidth={ink} />
      <path d={range(phone ? 46 : 90).map((i) => { const x = ((i * 0.618) % 1) * w, d = ((i * 0.377) % 1), y = l.back - 6 * l.k + d * (h - l.back), s = (0.6 + d * 0.5) * l.k; return `M${r(x)} ${r(y)}l${r(-3 * s)} ${r(-6 * s)}M${r(x)} ${r(y)}v${r(-8 * s)}M${r(x)} ${r(y)}l${r(3 * s)} ${r(-6 * s)}`; }).join("")} fill="none" stroke={STUBBLE} strokeWidth={ink * 0.7} strokeLinecap="round" />
    </g>
  );
});

/** Where hands and feet go on this beat. Three moves, four beats each, and every second dancer does the other side. */
function move(s: Now, i: number): Joints {
  const j = { ...REST }, side = (s.n + i) % 2 ? 1 : -1, a = s.amp, down = Math.exp(-s.t * 5) * a, half = s.still ? 0 : Math.abs(Math.sin(s.t * Math.PI * 2)) * a, big = Math.max(s.cheer, s.mine < 700 ? 1 : 0);
  const kind = big > 0.5 ? 0 : Math.floor(s.n / 4) % 3;
  if (a < 0.05) return s.mine < 700 ? { ...j, ax: -21, ay: 97, bx: 21, by: 97 } : { ...j, ax: -20, ay: 42, bx: i % 2 ? 24 : 20, by: i % 2 ? 88 : 42, fax: -7, fbx: 7 };
  j.shrug = half * 4.5; j.dip = s.still ? 0 : down * 6; j.fly = s.still ? 0 : Math.sin(s.t * Math.PI) * side * a;
  j.fax = -10; j.fbx = 10;
  // One knee comes up while they are in the air.
  const knee = s.still ? 5 : Math.sin(s.t * Math.PI) * (9 + 9 * a);
  if (kind === 0) { // both arms high, and they push the sky
    const push = half * 5; Object.assign(j, { ax: -20, ay: 95 + push, bx: 20, by: 95 + push, chest: side * 1.5, nod: side * 5 });
  } else if (kind === 1) { // one arm high, one out to the side
    Object.assign(j, side > 0 ? { ax: -30, ay: 66 + half * 5, bx: 16, by: 98 } : { ax: -16, ay: 98, bx: 30, by: 66 + half * 5 }); j.hip = side * 3; j.chest = -side * 3; j.nod = side * 8;
  } else { // arms wide and up, and the whole body goes from side to side
    Object.assign(j, { ax: -28 + side * 5, ay: 84 + side * 9, bx: 28 + side * 5, by: 84 - side * 9, chest: side * 5, hip: side * 2, nod: side * 9 });
  }
  if (side > 0) { j.fby += knee; j.fbx = 8; } else { j.fay += knee; j.fax = -8; }
  return j;
}

function build(root: SVGSVGElement, layout: () => Field): Scene {
  const nodes = LOOKS.map((_, i) => root.querySelector<SVGGElement>(`[data-dancer="${i}"]`)!), parts = nodes.map(partsOf), joints = nodes.map(() => ({ ...REST })), player = root.querySelector<SVGGElement>("[data-player]")!, drum = partsOf(player), his: Joints = { ...REST };
  const rays = root.querySelector("[data-rays]")!, sun = root.querySelector("[data-sun]")!, chaff = flying([...root.querySelectorAll<SVGElement>("[data-chaff]")], 9), waves: { at: number; x: number }[] = [];
  let shine = 0, known: Field | null = null, tufts: { el: SVGGElement; x: number; y: number; k: number }[] = [];
  const { steps, pulses } = BHANGRA.song;
  /** How far a stick is from the skin: it falls on the real hits of the pattern. */
  const stick = (pattern: string, s: Now) => {
    if (s.amp < 0.05 || s.held > 0) return s.mine < 160 ? s.mine / 160 : 1;
    let near = 1;
    for (let k = 0; k <= pulses * 2; k++) if (pattern[(s.n * pulses + k) % pattern.length] !== "." && k <= pulses) { const ms = (s.t - k / pulses) * s.gap; near = Math.min(near, ms < 0 ? -ms / 90 : ms / 110); }
    return clamp(near);
  };
  return {
    cue(c, s) {
      if (c.is !== "clap") return;
      const { w, h } = layout(), x = c.x ?? w * (0.2 + 0.6 * ((s.claps * 0.382) % 1));
      if (!s.still) { chaff.toss(c.at, x, c.y ?? h * 0.86, w, h); waves.push({ at: c.at, x }); if (waves.length > 3) waves.shift(); }
    },
    frame(s) {
      const l = layout(), { w, h } = l, filled = (s.count - BHANGRA.start) / (BHANGRA.full - BHANGRA.start);
      shine += (clamp(0.15 + filled * 0.55 + s.cheer * 0.3 + (s.mine < 200 ? 0.25 : 0)) - shine) * s.toward(4); rays.setAttribute("opacity", String(Math.round(shine * 100) / 100)); sun.setAttribute("opacity", String(Math.round((0.35 + s.light * 0.6) * 100) / 100));
      // The more people, the higher the jump. A clap is one more jump, at once.
      const high = s.still ? 0 : s.amp * (4 + filled * 13 + s.cheer * 9), pop = s.still ? 0 : Math.sin(Math.PI * clamp(s.mine / 340)) * (11 + filled * 7), last = s.held < 0 ? 0 : Math.sin(Math.PI * clamp(s.held / 620)) * (s.still ? 0 : 34);
      nodes.forEach((node, i) => {
        const here = i < s.count; node.setAttribute("visibility", here ? "visible" : "hidden");
        if (!here) return;
        const at = l.spots[i], p = s.came(i), left = at.x < l.cx - 1 || (Math.abs(at.x - l.cx) < 2 && i % 2 === 0), from = left ? -40 : w + 40, near = 1 - (1 - p) ** 2, running = p < 1;
        const to = s.held >= 0 ? { ...REST, ax: -22, ay: 99, bx: 22, by: 99, fax: -12, fbx: 12 } : move(s, i);
        if (running) { const step = Math.sin(s.now / 55); Object.assign(to, { ax: -20, ay: 80 + step * 10, bx: 20, by: 80 - step * 10, fay: Math.max(0, step) * 13, fby: Math.max(0, -step) * 13, chest: left ? 5 : -5, fly: left ? -1 : 1 }); }
        glide(joints[i], to, s.still ? 1 : s.toward(running ? 24 : 19));
        // Dancers next to each other jump a little apart. At the end all of them jump together.
        const late = (1 - s.cheer) * ((i * 5) % 4) * 0.035, t = clamp((s.t - late) / (1 - late)), hop = s.held >= 0 ? last : running ? Math.abs(Math.sin(s.now / 55)) * 5 : Math.max(Math.sin(Math.PI * t) * high, pop);
        node.setAttribute("transform", `translate(${r(from + (at.x - from) * near)} ${r(at.y)}) scale(${Math.round(at.k * LOOKS[i].size * 1000) / 1000})`);
        pose(parts[i], LOOKS[i], joints[i], hop);
      });
      const g = steps[s.step], sa = stick(g.dha, s), sb = stick(g.tin, s), bob = s.still ? 0 : Math.sin(s.t * Math.PI) * s.amp;
      Object.assign(his, { ax: -31 - sa * 2, ay: 52 + sa * 10, bx: 31 + sb * 2, by: 53 + sb * 7, dip: s.still ? 0 : (1 - bob) * 2.5 * s.amp, chest: bob * (s.n % 2 ? 1.5 : -1.5), nod: bob * (s.n % 2 ? 6 : -6), fax: -8, fbx: 8, fay: s.n % 2 ? bob * 5 : 0, fby: s.n % 2 ? 0 : bob * 5, shrug: bob * 2 });
      player.setAttribute("transform", `translate(${r(l.drummer.x)} ${r(l.drummer.y)}) scale(${Math.round(l.drummer.k * 1000) / 1000})`);
      pose(drum, PLAYER, his, s.held >= 0 ? last * 0.5 : pop * 0.3, [sa, sb]);
      // Wind goes through the wheat, and every clap sends a wave out from where it fell.
      if (l !== known) { known = l; tufts = [...root.querySelectorAll<SVGGElement>("[data-tuft]")].map((el) => { const [x, y, k] = el.dataset.tuft!.split(" ").map(Number); return { el, x, y, k }; }); }
      for (const { el, x, y, k } of tufts) {
        let lean = s.still ? 2 : Math.sin(s.now / 900 - x / 90 + y / 40) * 5 + 2;
        if (!s.still) for (const v of waves) { const far = Math.abs(x - v.x), age = (s.now - v.at - far / 0.9) / 480; if (age > 0 && age < 1) lean += Math.sin(age * Math.PI * 2) * 17 * Math.sign(x - v.x || 1) * (1 - Math.min(0.7, far / w)); }
        el.setAttribute("transform", `translate(${x} ${y}) rotate(${r(lean)}) scale(${k})`);
      }
      chaff.frame(s.now, h, w > 700 ? 2 : 1.35);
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
    <svg ref={svg} className="bh-stage" viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label} data-game={open} onPointerDown={tap}>
      <g aria-hidden="true">
        <Place l={l} />
        {back.map((i) => <g key={i} data-dancer={i} visibility="hidden"><Dancer look={LOOKS[i]} /></g>)}
        <Wheat l={l} front />
        <g data-player=""><Dancer look={PLAYER} /></g>
        {range(45).map((i) => <path key={i} data-chaff="" opacity="0" d={i % 3 ? "M0-6Q3 0 0 6-3 0 0-6Z" : "M0-8Q5-2 0 6-5-2 0-8ZM0-8V6"} fill={[LAMP, SALT, "#e59a2e"][i % 3]} stroke={INK} strokeWidth="1.200" />)}
        {party && range(28).map((i) => <path key={i} className="bh-fall" d="M0-7Q4 0 0 7-4 0 0-7Z" fill={[LAMP, SALT, RED][i % 3]} stroke={INK} strokeWidth="1.200" style={{ ["--x" as string]: `${r(((i * 61) % 100) / 100 * l.w)}px`, ["--y" as string]: `${r(l.h * (0.75 + (i % 5) * 0.06))}px`, animationDelay: `${(i % 9) * 0.13}s` }} />)}
        <g transform={`translate(${r(l.phone ? 27 : l.cx - l.w * 0.29)} ${l.h - (l.phone ? 5 : 16)})`}><ellipse rx={r(25 * k)} ry={r(4.5 * k)} fill={INK} opacity=".4" /><g transform={`scale(${k})`}><Figure who={who} pose={guide} talking={talking} /></g></g>
      </g>
    </svg>
  );
}
