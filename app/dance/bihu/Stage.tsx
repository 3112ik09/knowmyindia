"use client";
// The Bihu picture: a green field in Assam in spring, with blue hills, a river, bamboo, and a tree with foxtail orchids. Every clap opens flowers.
// One unit is one screen pixel. Everything that moves is moved by hand 60 times a second, in the clock of app/dance/bhangra/crowd.ts.
import { memo, useLayoutEffect, useMemo, useRef, useState } from "react";
import { BIHU, fieldFor, type Flower } from "@/lib/dance/bihu";
import Figure, { type Pose } from "../../guide/Figure";
import type { StageProps } from "../game/types";
import { FIRST, flying, useCrowd, type Now, type Scene } from "../bhangra/crowd";
import { clamp, glide, INK, LAMP, partsOf, r, range, REST, SALT, type Joints } from "../bhangra/puppet";
import { Dancer, LOOKS, pose, type Look } from "./dancer";
import "./stage.css";

const SKY = "#c9ecdf", LIGHT = "#e4f6e0", HILL = "#8fb4d9", HILL_NEAR = "#6f97c6", RIVER = "#a7e0ee", FIELD = "#8cc152", FIELD_NEAR = "#79b045", GRASS = "#5c9138", LEAF = "#3f8f4f", BARK = "#8a5a3c", BAMBOO = "#b9cf5a", PINK = "#f07aa8", ROSE = "#d9487a";
type Field = ReturnType<typeof fieldFor>;

/** One spike of a foxtail orchid: many small pink flowers on a stalk that bends. About 34 long, from 0 0 upwards. */
const Spike = () => <><path d="M0 2Q-1-8-7-10-8-22 0-34 8-22 7-10 1-8 0 2Z" fill={PINK} stroke={INK} strokeWidth="2.200" strokeLinejoin="round" /><path d="M-3.500-12h.1M3.500-13h.1M0-17h.1M-3.500-21h.1M3-23h.1M0-28h.1" stroke={SALT} strokeWidth="3" strokeLinecap="round" /><path d="M0-12.500h.1M-2-25h.1M3-18h.1" stroke={ROSE} strokeWidth="2.400" strokeLinecap="round" /></>;
/** A plant in the field. Its leaves and a green bud are there from the start. */
const Plant = memo(function Plant({ f, i }: { f: Flower; i: number }) {
  return <g transform={`translate(${r(f.x)} ${r(f.y)}) scale(${Math.round(f.k * 100) / 100})`}><path d="M0 0Q-9-3-13-11-3-11 0 0 3-11 13-11 9-3 0 0Z" fill={LEAF} stroke={INK} strokeWidth="2" strokeLinejoin="round" /><path d="M0-2V-9" stroke={INK} strokeWidth="5" strokeLinecap="round" /><path d="M0-2V-9" stroke={BAMBOO} strokeWidth="2.200" strokeLinecap="round" /><g data-flower={i} visibility="hidden"><Spike /></g></g>;
});

/** Orchids that hang from the tree. */
const hanging = (l: Field) => { const many = l.phone ? 6 : 9, from = l.phone ? 0.93 : 0.95, wide = l.phone ? 0.42 : 0.24; return range(many).map((i) => { const t = i / (many - 1); return { x: l.w * (from - wide * t), y: l.free + (l.phone ? 6 : 58) - Math.sin(t * Math.PI * 0.8) * 8 + t * 8, k: (l.phone ? (l.h < 400 ? 0.6 : 0.85) : 1.55) * (1 - Math.abs(t - 0.4) * 0.35) }; }); };

/** Everything that stands still. */
const Place = memo(function Place({ l }: { l: Field }) {
  const { w, h, phone, horizon: y, free } = l, u = phone ? 1 : 1.7, ink = phone ? 2.4 : 3.2, bend = l.tall * 0.24, orchids = hanging(l), tip = orchids.at(-1)!, trunk = w * (phone ? 0.965 : 0.955);
  const canes = range(phone ? 5 : 8).map((i) => ({ x: (phone ? 4 : 30) + i * 12 * u, top: Math.max(free * 0.55, y - (112 + ((i * 37) % 50)) * u), lean: (i - 1) * 5 * u }));
  return (
    <g>
      <path d={`M-9-9H${w + 9}V${h + 9}H-9Z`} fill={SKY} />
      <circle data-sun="" cx={r(w * 0.47)} cy={r(y - 58 * u)} r={r(54 * u)} fill={LIGHT} /><circle cx={r(w * 0.47)} cy={r(y - 58 * u)} r={r(20 * u)} fill={LAMP} stroke={INK} strokeWidth={ink} />
      <g stroke={INK} strokeWidth={ink} strokeLinejoin="round">
        <path d={`M-9 ${y + 9}V${r(y - 34 * u)}Q${r(w * 0.12)} ${r(y - 62 * u)} ${r(w * 0.27)} ${r(y - 34 * u)}T${r(w * 0.55)} ${r(y - 36 * u)}T${r(w * 0.82)} ${r(y - 40 * u)}T${w + 9} ${r(y - 30 * u)}V${y + 9}Z`} fill={HILL} />
        <path d={`M-9 ${y + 9}V${r(y - 14 * u)}Q${r(w * 0.2)} ${r(y - 34 * u)} ${r(w * 0.42)} ${r(y - 12 * u)}T${r(w * 0.8)} ${r(y - 15 * u)}T${w + 9} ${r(y - 12 * u)}V${y + 9}Z`} fill={HILL_NEAR} />
        <path d={`M-9 ${y}H${w + 9}V${h + 9}H-9Z`} fill={FIELD} />
        {/* the river comes from the hills and goes past behind the field */}
        <path d={`M-9 ${r(y + bend * 0.2)}Q${r(w * 0.25)} ${r(y - bend * 0.12)} ${r(w * 0.5)} ${r(y + bend * 0.16)}T${w + 9} ${r(y + bend * 0.1)}V${r(y + bend * 0.72)}Q${r(w * 0.75)} ${r(y + bend * 0.95)} ${r(w * 0.5)} ${r(y + bend * 0.72)}T-9 ${r(y + bend * 0.82)}Z`} fill={RIVER} />
      </g>
      <path className="bi-river" d={`M-9 ${r(y + bend * 0.42)}Q${r(w * 0.25)} ${r(y + bend * 0.15)} ${r(w * 0.5)} ${r(y + bend * 0.36)}T${w + 9} ${r(y + bend * 0.32)}M20 ${r(y + bend * 0.62)}Q${r(w * 0.25)} ${r(y + bend * 0.4)} ${r(w * 0.5)} ${r(y + bend * 0.56)}T${w + 9} ${r(y + bend * 0.55)}`} fill="none" stroke={SALT} strokeWidth={ink * 0.9} strokeLinecap="round" strokeDasharray="16 28" />
      <path d={`M-9 ${r(l.back + l.tall * 0.22)}Q${r(w * 0.3)} ${r(l.back + l.tall * 0.1)} ${r(w * 0.6)} ${r(l.back + l.tall * 0.24)}T${w + 9} ${r(l.back + l.tall * 0.2)}V${h + 9}H-9Z`} fill={FIELD_NEAR} />
      <path d={range(phone ? 40 : 90).map((i) => { const d = (i * 0.377) % 1, x = ((i * 0.618) % 1) * w, gy = y + bend * 1.3 + d * (h - y - bend * 1.3), s = (0.5 + d * 0.6) * l.k; return `M${r(x - 3 * s)} ${r(gy - 6 * s)}L${r(x)} ${r(gy)} ${r(x)} ${r(gy - 8 * s)}M${r(x)} ${r(gy)}L${r(x + 3 * s)} ${r(gy - 6 * s)}`; }).join("")} fill="none" stroke={GRASS} strokeWidth={ink * 0.8} strokeLinecap="round" strokeLinejoin="round" />
      {/* bamboo */}
      {canes.map((c, i) => { const foot = y + bend * 1.15 + (i % 3) * 4, at = (t: number) => [c.x + c.lean * t * t, foot + (c.top - foot) * t]; return (
        <g key={i} strokeLinecap="round" strokeLinejoin="round">
          <path d={`M${r(c.x)} ${r(foot)}Q${r(c.x)} ${r((foot + c.top) / 2)} ${r(c.x + c.lean)} ${r(c.top)}`} fill="none" stroke={INK} strokeWidth={8.4 * u} /><path d={`M${r(c.x)} ${r(foot)}Q${r(c.x)} ${r((foot + c.top) / 2)} ${r(c.x + c.lean)} ${r(c.top)}`} fill="none" stroke={BAMBOO} strokeWidth={4.6 * u} />
          <path d={range(6).map((n) => { const [x, yy] = at((n + 0.7) / 6.5); return `M${r(x - 2.6 * u)} ${r(yy)}h${r(5.2 * u)}`; }).join("")} stroke={INK} strokeWidth={1.7 * u} />
          <path d={range(4).map((n) => { const [x, yy] = at(0.62 + n * 0.125), s = ((n + i) % 2 ? 1 : -1) * u; return `M${r(x)} ${r(yy)}q${r(9 * s)} ${r(-5 * u)} ${r(19 * s)} ${r(5 * u)}q${r(-11 * s)} ${r(3 * u)} ${r(-19 * s)} ${r(-5 * u)}z`; }).join("")} fill={LEAF} stroke={INK} strokeWidth={1.8 * u} />
        </g>); })}
      {/* the tree of the orchids: a trunk at the side and one long branch */}
      <path d={`M${r(trunk - 9 * u)} ${r(y + bend * 1.5)}Q${r(trunk - 3 * u)} ${r((y + free) / 2)} ${r(trunk - 10 * u)} ${r(orchids[0].y + 6 * u)}Q${r(w * 0.8)} ${r(orchids[2].y - 4 * u)} ${r(tip.x - 10 * u)} ${r(tip.y + 1)}Q${r(w * 0.8)} ${r(orchids[2].y - 13 * u)} ${r(trunk - 4 * u)} ${r(orchids[0].y - 12 * u)}V-9H${w + 30}V${r(y + bend * 1.4)}Q${r(trunk + 10 * u)} ${r(y + bend * 1.9)} ${r(trunk - 9 * u)} ${r(y + bend * 1.5)}Z`} fill={BARK} stroke={INK} strokeWidth={ink} strokeLinejoin="round" />
      <path d={range(phone ? 7 : 11).map((i) => { const t = i / (phone ? 6 : 10), x = tip.x - 8 * u + t * (w + 14 - tip.x), yy = tip.y - 8 * u - Math.sin(t * 2) * 12 * u, s = (13 + (i * 5) % 6) * u; return `M${r(x - s)} ${r(yy)}Q${r(x - s)} ${r(yy - s)} ${r(x)} ${r(yy - s * 0.9)}Q${r(x + s)} ${r(yy - s)} ${r(x + s)} ${r(yy)}Q${r(x)} ${r(yy + s * 0.55)} ${r(x - s)} ${r(yy)}Z`; }).join("")} fill={LEAF} stroke={INK} strokeWidth={ink * 0.8} strokeLinejoin="round" />
      {orchids.map((o, i) => <g key={i} transform={`translate(${r(o.x)} ${r(o.y)}) scale(${r(o.k * 10) / 10})`}><path d="M0-4V7" stroke={INK} strokeWidth="5" strokeLinecap="round" /><path d="M0-4V7" stroke={BAMBOO} strokeWidth="2.200" strokeLinecap="round" /><g data-hanging={i} transform="scale(1 -1)" visibility="hidden"><Spike /></g></g>)}
    </g>
  );
});

/** Hands above the hips with the palms outwards, or both hands behind the head like a flower. The men open their arms, and the players play. */
function move(s: Now, l: Look, i: number): { j: Joints; palms: number } {
  // They sway slowly to one side on one beat and to the other on the next, and the feet go twice as quick.
  const j = { ...REST }, a = s.amp, way = s.still ? 0 : Math.sin(Math.PI * (s.t - 0.5)) * (s.n % 2 ? 1 : -1), quick = s.still ? 0 : s.t * 2, foot = quick < 1 ? "fay" as const : "fby" as const;
  j.hip = way * 5 * a; j.chest = -way * 3 * a; j.nod = -way * 9 * a; j.fly = way * a; j[foot] = Math.sin(Math.PI * (quick % 1)) * 6 * a * (s.still ? 0 : 1); j.fax = -5.5; j.fbx = 5.5;
  // Bent a little forward from the waist, and up again for a clap.
  const up = Math.max(s.cheer, s.mine < 650 ? 1 : 0), flower = up > 0.5 || (a > 0.05 && Math.floor(s.n / 8) % 2 === 1);
  if (l.plays === "pepa") { Object.assign(j, { ax: 8 + j.chest, ay: 65, bx: 19 + j.chest, by: 60 }); j.nod *= 0.6; return { j, palms: 0 }; }
  if (l.plays === "dhol") { j.nod *= 0.8; return { j, palms: 0 }; }
  if (l.silk) {
    j.shrug = -4 * (1 - up); j.dip = 1.5 * a;
    if (s.cheer > 0.5) { const side = s.n % 2 ? 1 : -1; Object.assign(j, { ax: -19 + side * 3, ay: 90 - side * 8, bx: 19 + side * 3, by: 90 + side * 8 }); return { j, palms: 0 }; }
    if (flower) { Object.assign(j, { ax: -9 + j.chest, ay: 86, bx: 9 + j.chest, by: 86 }); return { j, palms: 0 }; }
    Object.assign(j, { ax: -11 + j.hip * 0.6, ay: 46, bx: 11 + j.hip * 0.6, by: 46 }); return { j, palms: 1 };
  }
  const side = way + (i % 2 ? 0.2 : -0.2); j.dip = 2 * a;
  if (a < 0.05 && up < 0.5) return { j, palms: 0 };
  Object.assign(j, flower ? { ax: -21, ay: 88 + side * 7, bx: 21, by: 88 - side * 7 } : { ax: -26, ay: 60 + side * 13, bx: 26, by: 60 - side * 13 });
  return { j, palms: 0 };
}

function build(root: SVGSVGElement, layout: () => Field): Scene {
  const nodes = LOOKS.map((_, i) => root.querySelector<SVGGElement>(`[data-dancer="${i}"]`)!), parts = nodes.map(partsOf), joints = nodes.map(() => ({ ...REST })), palm = nodes.map(() => 0), sun = root.querySelector("[data-sun]")!;
  const petals = flying([...root.querySelectorAll<SVGElement>("[data-petal]")], 7, 1300), { steps, pulses } = BIHU.song;
  let known: Field | null = null, plants: SVGGElement[] = [], trees: SVGGElement[] = []; const opened: (number | undefined)[] = [];
  const count = () => opened.reduce((a: number, o) => a + (o === undefined ? 0 : 1), 0);
  /** Opens the closed flowers nearest to a point. Some wait for the big finish. */
  const open = (now: number, many: number, x: number, y: number) => {
    const { flowers } = layout(), some = Math.min(many, Math.floor(flowers.length * 0.8) - count());
    flowers.map((f, i) => ({ i, far: Math.hypot(f.x - x, (f.y - y) * 1.5) })).filter((f) => opened[f.i] === undefined).sort((a, b) => a.far - b.far).slice(0, Math.max(0, some)).forEach((f, n) => { opened[f.i] = now + n * 70; });
  };
  const grown = (now: number, at: number | undefined, still: boolean) => { if (at === undefined || now < at) return 0; const t = still ? 1 : clamp((now - at) / 420) - 1; return still ? 1 : 1 + 2.7 * t ** 3 + 1.7 * t ** 2; };
  return {
    cue(c, s) {
      const l = layout(), { w, h } = l;
      if (c.is === "clear") opened.length = 0;
      if (c.is === "whirl") l.flowers.forEach((_, i) => { opened[i] ??= c.at + 200 + ((i * 7) % 30) * 60; });
      if (c.is !== "clap") return;
      const x = c.x ?? w * ((s.claps * 0.618 + 0.2) % 1), y = c.y ?? l.back + (h - l.back) * ((s.claps * 0.382 + 0.55) % 1);
      open(c.at, l.phone ? 2 : 3, x, y); if (!s.still) petals.toss(c.at, x, c.y ?? h * 0.9, w, h);
    },
    frame(s) {
      const l = layout(), { w, h } = l;
      if (l !== known) { known = l; plants = l.flowers.map((_, i) => root.querySelector<SVGGElement>(`[data-flower="${i}"]`)!); trees = [...root.querySelectorAll<SVGGElement>("[data-hanging]")]; }
      const jolt = s.still ? 0 : Math.sin(Math.PI * clamp(s.mine / 260)) * 0.16;
      const grow = (el: SVGGElement | null, size: number, lean: number, flip: string) => { if (!el) return; el.setAttribute("visibility", size > 0.02 ? "visible" : "hidden"); if (size > 0.02) el.setAttribute("transform", `${flip}rotate(${r(lean)}) scale(${Math.round(size * (1 + jolt) * 100) / 100})`); };
      plants.forEach((el, i) => grow(el, i < 3 ? 1 : grown(s.now, opened[i], s.still), l.flowers[i].lean + (s.still ? 0 : Math.sin(s.now / 700 + l.flowers[i].x / 60) * 5), "translate(0 -7) "));
      // The tree opens its orchids as people come.
      const lit = Math.ceil((s.count / BIHU.full) * trees.length);
      trees.forEach((el, i) => { const size = Number(el.dataset.size ?? 0), to = i < lit ? 1 : 0, next = s.still ? to : size + (to - size) * s.toward(6); el.dataset.size = String(next); grow(el, next, s.still ? 0 : Math.sin(s.now / 800 + i) * 6, "translate(0 4) scale(1 -1) "); });
      sun.setAttribute("opacity", String(Math.round((0.35 + s.light * 0.6) * 100) / 100));

      const pop = s.still ? 0 : Math.sin(Math.PI * clamp(s.mine / 320)) * 5, soft = s.still ? 0 : Math.abs(Math.sin(s.t * Math.PI * 2)) * (1 + s.lively * 2) * s.amp;
      const g = steps[s.step], away = (pattern: string) => { // how far a hand is from the skin: it falls on the real hits
        if (s.amp < 0.05 || s.held > 0) return s.mine < 150 ? s.mine / 150 : 1;
        let near = 1; for (let k = 0; k <= pulses; k++) if (pattern[(s.n * pulses + k) % pattern.length] !== ".") { const ms = (s.t - k / pulses) * s.gap; near = Math.min(near, ms < 0 ? -ms / 80 : ms / 100); }
        return clamp(near);
      }, deep = away(g.dha), sharp = away(g.tin);
      nodes.forEach((node, i) => {
        const here = i < s.count; node.setAttribute("visibility", here ? "visible" : "hidden");
        if (!here) return;
        const at = l.spots[i], look = LOOKS[i], p = s.came(i), left = at.x < l.cx, from = left ? -40 : w + 40, near = 1 - (1 - p) ** 2, { j, palms } = move(s, look, i);
        if (p < 1) { const step = Math.sin(s.now / 60); j.fay = Math.max(0, step) * 8; j.fby = Math.max(0, -step) * 8; j.fly = left ? -1 : 1; }
        if (s.held >= 0 && !look.plays) Object.assign(j, look.silk ? { ax: -20, ay: 92, bx: 20, by: 92, shrug: 1 } : { ax: -24, ay: 90, bx: 24, by: 90 });
        glide(joints[i], j, s.still ? 1 : s.toward(17)); palm[i] += (palms - palm[i]) * (s.still ? 1 : s.toward(12));
        // The palm and the stick must be on time, so they do not glide.
        if (look.plays === "dhol") Object.assign(joints[i], { ax: joints[i].hip - 21 - deep * 7, ay: 43 + deep * 9, bx: joints[i].hip + 30, by: 53 + sharp * 7 });
        node.setAttribute("transform", `translate(${r(from + (at.x - from) * near)} ${r(at.y)}) scale(${Math.round(at.k * look.size * 1000) / 1000})`);
        pose(parts[i], look, joints[i], soft + pop + (s.held >= 0 && !s.still ? Math.sin(Math.PI * clamp(s.held / 500)) * 8 : 0), sharp, palm[i]);
      });
      petals.frame(s.now, h, w > 700 ? 2 : 1.4);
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
  // A flower that grows nearer to us than the line of dancers is drawn over it.
  const line = l.spots[0].y + 2, grow = (near: boolean) => l.flowers.map((f, i) => ({ f, i })).filter(({ f }) => f.y > line === near).sort((a, b) => a.f.y - b.f.y).map(({ f, i }) => <Plant key={i} f={f} i={i} />);
  return (
    <svg ref={svg} className="bi-stage" viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label} data-game={open} onPointerDown={tap}>
      <g aria-hidden="true">
        <Place l={l} />
        <g>{grow(false)}</g>
        {back.map((i) => <g key={i} data-dancer={i} visibility="hidden"><Dancer look={LOOKS[i]} /></g>)}
        <g>{grow(true)}</g>
        {range(35).map((i) => <path key={i} data-petal="" opacity="0" d="M0-6Q5-1 0 6-5-1 0-6Z" fill={[PINK, SALT, ROSE][i % 3]} stroke={INK} strokeWidth="1.200" />)}
        {party && range(28).map((i) => <path key={i} className="bi-fall" d="M0-6Q5-1 0 6-5-1 0-6Z" fill={[PINK, SALT, ROSE, LAMP][i % 4]} stroke={INK} strokeWidth="1.200" style={{ ["--x" as string]: `${r(((i * 61) % 100) / 100 * l.w)}px`, ["--y" as string]: `${r(l.h * (0.75 + (i % 5) * 0.06))}px`, animationDelay: `${(i % 9) * 0.15}s` }} />)}
        <g transform={`translate(${r(l.phone ? 27 : l.cx - l.w * 0.33)} ${l.h - (l.phone ? 5 : 16)})`}><ellipse rx={r(25 * k)} ry={r(4.5 * k)} fill={INK} opacity=".4" /><g transform={`scale(${k})`}><Figure who={who} pose={guide} talking={talking} /></g></g>
      </g>
    </svg>
  );
}
