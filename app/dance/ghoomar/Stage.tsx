"use client";
// The ghoomar picture: the courtyard of a sandstone house in Rajasthan at dusk, with arches, stone screens and lamps. The skirts are the flowers.
// One unit is one screen pixel. Everything that moves is moved by hand 60 times a second, in the clock of app/dance/bhangra/crowd.ts.
import { memo, useLayoutEffect, useMemo, useRef, useState } from "react";
import { fieldFor, GHOOMAR, spinOnce, standing, whirl } from "@/lib/dance/ghoomar";
import Figure, { type Pose } from "../../guide/Figure";
import type { StageProps } from "../game/types";
import { FIRST, flying, useCrowd, type Now, type Scene } from "../bhangra/crowd";
import { clamp, INK, LAMP, partsOf, r, range, RED, SALT } from "../bhangra/puppet";
import { Dancer, LOOKS, pose, type Hand } from "./dancer";
import "./stage.css";

const SKY = "#4b2f6e", GLOW = "#b8547a", LOW = "#f0905a", STONE = "#d48a54", LIGHT = "#e8a96b", SHADE = "#a95d3f", DARK = "#4a1f42", FLOOR = "#7c3440", FLOOR_NEAR = "#6b2a3b", LINE = "#a85a55";
type Field = ReturnType<typeof fieldFor>;

/** An arch with five round bites, from its left foot to its right foot. 0 0 is the middle of the sill. */
const archPath = (half: number, high: number) => {
  const spring = high * 0.52, at = range(6).map((i) => { const a = Math.PI * (1 - i / 5); return [Math.cos(a) * half, -spring - Math.sin(a) * (high - spring) * (i === 2 || i === 3 ? 0.98 : 0.9)]; }), bite = half * 0.36;
  return `M${r(-half)} 0V${r(-spring)}${at.slice(1).map(([x, y]) => `A${r(bite)} ${r(bite)} 0 0 1 ${r(x)} ${r(y)}`).join("")}V0Z`;
};
/** The house behind the dancers. `u`: 1 is a wall 100 high. */
const houseFor = (l: Field) => { const high = l.phone ? Math.min(l.horizon - 104, 112) : Math.min(l.horizon * 0.66, 190), u = high / 100, bay = 62 * u, many = Math.ceil(l.w / bay / 2) + 1; return { high, u, bays: range(many * 2 + 1).map((i) => ({ x: l.cx + (i - many) * bay, open: (i - many) % 2 === 0 })).filter((b) => b.x > -bay && b.x < l.w + bay) }; };

/** Everything that stands still. */
const Place = memo(function Place({ l }: { l: Field }) {
  const { w, h, phone, horizon: y, cx, cy, rx, ry } = l, { high, u, bays } = houseFor(l), ink = phone ? 2.2 : 3, top = y - high, wall = phone ? 1 : 1.3;
  const petals = (many: number, out: number, size: number) => range(many).map((i) => { const a = (i / many) * Math.PI * 2, at = (o: number, b: number) => `${r(cx + Math.cos(b) * rx * o)} ${r(cy + Math.sin(b) * ry * o)}`, s = Math.PI / many; return `M${at(out, a - s * 0.9)}Q${at(out + size, a - s * 0.8)} ${at(out + size * 1.25, a)}Q${at(out + size, a + s * 0.8)} ${at(out, a + s * 0.9)}`; }).join("");
  const ring = (o: number) => `M${r(cx - rx * o)} ${r(cy)}a${r(rx * o)} ${r(ry * o)} 0 1 1 ${r(rx * o * 2)} 0a${r(rx * o)} ${r(ry * o)} 0 1 1 ${r(-rx * o * 2)} 0`;
  return (
    <g>
      <path d={`M-9-9H${w + 9}V${h + 9}H-9Z`} fill={SKY} /><path d={`M-9 ${r(top - 62 * u)}H${w + 9}V${y}H-9Z`} fill={GLOW} /><path d={`M-9 ${r(top - 26 * u)}H${w + 9}V${y}H-9Z`} fill={LOW} />
      <path d={range(phone ? 12 : 26).map((i) => `M${r(((i * 0.618) % 1) * w)} ${r(((i * 0.377) % 1) * Math.max(20, top - 66 * u))}h.1`).join("")} stroke={SALT} strokeWidth={wall * 2.4} strokeLinecap="round" />
      <g stroke={INK} strokeWidth={ink} strokeLinejoin="round">
        {/* small domed pavilions on the roof */}
        {bays.filter((_, i) => i % 4 === 1).map((b) => <g key={b.x} transform={`translate(${r(b.x)} ${r(top - 8 * u)}) scale(${r(u * 10) / 10})`} strokeWidth={ink / u}><path d="M-20 0V-22M-7 0V-22M7 0V-22M20 0V-22" strokeWidth="7" /><path d="M-20 0V-22M-7 0V-22M7 0V-22M20 0V-22" stroke={LIGHT} strokeWidth="2.6" /><path d="M-27-20H27L22-26H-22Z" fill={STONE} /><path d="M-19-26Q-21-45 0-50 21-45 19-26Z" fill={LIGHT} /><path d="M0-50V-59" strokeWidth="3" /><circle cy="-60" r="2.4" fill={LAMP} strokeWidth="1.6" /></g>)}
        <path d={`M-9 ${r(top)}H${w + 9}V${y + 2}H-9Z`} fill={STONE} />
        {/* the top edge, cut like petals, and a stone shade under it */}
        <path d={`M-9 ${r(top + 3 * u)}${range(Math.ceil(w / (9 * u)) + 2).map((i) => { const x = -9 + i * 9 * u; return `V${r(top - 3 * u)}Q${r(x)} ${r(top - 9 * u)} ${r(x + 4.5 * u)} ${r(top - 10 * u)}Q${r(x + 9 * u)} ${r(top - 9 * u)} ${r(x + 9 * u)} ${r(top - 3 * u)}`; }).join("")}V${r(top + 3 * u)}Z`} fill={LIGHT} />
        <path d={`M-9 ${r(top + 3 * u)}H${w + 9}V${r(top + 9 * u)}H-9Z`} fill={SHADE} />
        <path d={`M-9 ${r(y - 9 * u)}H${w + 9}V${y + 2}H-9Z`} fill={SHADE} />
        {bays.map((b) => (
          <g key={b.x} transform={`translate(${r(b.x)} ${r(y - 9 * u)}) scale(${r(u * 10) / 10})`} strokeWidth={ink / u}>
            <path d="M-34 9V-6H-28V-68L-35-78H-27L-31-78V9Z" fill={LIGHT} strokeWidth={(ink / u) * 0.8} />
            {b.open ? <><path d={archPath(24, 72)} fill={LIGHT} /><path d={archPath(20, 65)} fill={DARK} /></> : <>
              {/* a window with a stone screen (jali), and light behind it */}
              <path d="M-19-72H19V-10H-19Z" fill={LIGHT} /><path d="M-14-14V-50Q-14-64 0-68 14-64 14-50V-14Z" fill={SHADE} />
              <path data-window="" d={range(7).flatMap((row) => range(4).map((c) => [(c - 1.5) * 6.4 + (row % 2 ? 3.2 : 0), -19 - row * 6.4])).filter(([x, yy]) => Math.abs(x) < 10.5 && !(yy < -52 && Math.abs(x) > 7)).map(([x, yy]) => `M${r(x)} ${r(yy - 3)}l2.6 3-2.6 3-2.6-3z`).join("")} fill={DARK} strokeWidth=".8" />
            </>}
          </g>))}
      </g>
      {/* the stone floor, and a white pattern (mandana) that draws itself as people come */}
      <path d={`M-9 ${y}H${w + 9}V${h + 9}H-9Z`} fill={FLOOR} stroke={INK} strokeWidth={ink} />
      <path d={`M-9 ${r(cy + ry * 0.35)}H${w + 9}V${h + 9}H-9Z`} fill={FLOOR_NEAR} />
      <path d={[0.1, 0.24, 0.42, 0.64, 0.9].map((t) => `M-9 ${r(y + (h - y) * t)}H${w + 9}`).join("") + range(15).map((i) => { const x = cx + (i - 7) * w * 0.1, f = cx + (i - 7) * w * 0.21; return `M${r(x)} ${y}L${r(f)} ${h}`; }).join("")} stroke={LINE} strokeWidth={ink * 0.6} opacity=".6" />
      <g fill="none" stroke={SALT} strokeLinecap="round" strokeLinejoin="round" strokeWidth={ink * 0.9} strokeDasharray="1">{[ring(0.78), ring(0.3), petals(12, 0.3, 0.2), petals(8, 0.05, 0.18), petals(24, 0.78, 0.13), ring(1.13)].map((d, i) => <path key={i} data-chalk={i} d={d} pathLength={1} opacity=".75" />)}</g>
    </g>
  );
});

/** Lamps on chains: in the open arches, and on a string over the courtyard. */
function lampsFor(l: Field) { const { u, bays, high } = houseFor(l), top = l.horizon - high; return bays.filter((b) => b.open && b.x > 6 && b.x < l.w - 6).map((b, i) => ({ x: b.x, from: top + 24 * u, y: top + (i % 2 ? 48 : 54) * u, k: u * 0.9 })); }
const Lamps = memo(function Lamps({ l }: { l: Field }) {
  return <>{lampsFor(l).map((o, i) => <g key={i} data-lamp={i} transform={`translate(${r(o.x)} ${r(o.from)})`}><path d={`M0 0V${r(o.y - o.from)}`} stroke={LAMP} strokeWidth="1.8" /><g transform={`translate(0 ${r(o.y - o.from)}) scale(${r(o.k * 10) / 10})`}><circle data-halo="" cy="9" r="17" fill={LAMP} opacity="0" /><path d="M-5 0H5L9 7 6 17H-6L-9 7Z" fill={RED} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" /><path data-flame="" d="M0 3Q5 8 3 13 0 16-3 13-5 8 0 3Z" fill={SHADE} stroke={INK} strokeWidth="1.2" /><path d="M-6 0Q0-7 6 0Z" fill={LAMP} stroke={INK} strokeWidth="2" /></g></g>)}</>;
});

/** The arms: one high like a branch, one out to the side, and they change. For a clap and at the end, both open upwards. */
function armsOf(s: Now, i: number): [Hand, Hand] {
  const sway = s.still ? 0 : Math.sin(Math.PI * (s.t - 0.5)) * (s.n % 2 ? 1 : -1) * s.amp;
  if (s.cheer > 0.5 || s.mine < 700 || s.held >= 0) return [{ u: -22, v: 3, up: 88 + sway * 3 }, { u: 22, v: 3, up: 88 - sway * 3 }];
  if (s.amp < 0.05) return [{ u: -20, v: 5, up: 42 }, { u: 20, v: 5, up: 42 }];
  const high = { u: 11, v: 4, up: 97 + sway * 2 }, out = { u: 29, v: 6, up: 57 + sway * 5 }, left = (Math.floor(s.n / 4) + i) % 2, m = (h: Hand) => ({ ...h, u: -h.u });
  return left ? [m(high), out] : [m(out), high];
}

function build(root: SVGSVGElement, layout: () => Field): Scene {
  const nodes = LOOKS.map((_, i) => root.querySelector<SVGGElement>(`[data-dancer="${i}"]`)!), parts = nodes.map(partsOf), turns = nodes.map(standing), arms = nodes.map((): [Hand, Hand] => [{ u: -20, v: 5, up: 42 }, { u: 20, v: 5, up: 42 }]), due = nodes.map(() => 0);
  const petals = flying([...root.querySelectorAll<SVGElement>("[data-petal]")], 7, 1300), group = nodes[0].parentNode!, chalk = nodes.map(() => 0);
  let turned = 0, weave = 1, above = 0, beat = -1, whirling = false, order = "", lit = 0;
  const place = (i: number) => layout().place(i, turned, weave);
  return {
    cue(c, s) {
      const { w, h } = layout();
      if (c.is === "clear") { whirling = false; turned = 0; }
      if (c.is === "whirl") { whirling = true; turns.forEach((d, i) => { d.goal += i * 1.9; }); } // not all of them look the same way
      if (c.is === "hold") { whirling = false; turns.forEach((d) => { d.goal = Math.ceil(d.goal / (Math.PI * 2)) * Math.PI * 2; if (!s.still) spinOnce(d); }); }
      if (c.is !== "clap" || s.still) return;
      // The skirts open one after another, from the place of the tap. The first one opens at once.
      const x = c.x ?? w * ((s.claps * 0.618 + 0.2) % 1), y = c.y ?? h * 0.8, far = nodes.map((_, i) => { const at = place(i); return Math.hypot(at.x - x, (at.y - 40 * at.k - y) * 1.4); }), first = Math.min(...far.slice(0, s.count));
      far.forEach((f, i) => { due[i] = c.at + Math.min(420, (f - first) * (w > 700 ? 0.7 : 1.3)); });
      petals.toss(c.at, x, c.y ?? h * 0.9, w, h);
    },
    frame(s) {
      const l = layout(), { w } = l, filled = clamp((s.count - GHOOMAR.start) / (GHOOMAR.full - GHOOMAR.start)), most = 0.62 + filled * 0.3 + s.cheer * 0.12, pulse = s.still ? 0 : Math.sin(s.t * Math.PI);
      if (!s.still) turned += s.dt * s.amp * (0.1 + s.lively * 0.35);
      // In and out of the circle: they change places every eight beats.
      const to = Math.floor(s.n / 8) % 2 ? -1 : 1; if (!s.still) weave += (to - weave) * s.toward(2);
      above += (s.cheer - above) * s.toward(2);
      if (s.n !== beat) { beat = s.n; if (!s.still && !whirling && s.amp > 0.1 && s.held < 0) turns.forEach((d, i) => { if ((s.n + i * 3) % (s.cheer > 0.5 ? 2 : 8) === 1) spinOnce(d); }); }
      const spots = nodes.map((_, i) => place(i));
      nodes.forEach((node, i) => {
        const here = i < s.count, d = turns[i]; node.setAttribute("visibility", here ? "visible" : "hidden");
        if (!here) return;
        if (due[i] && s.now >= due[i]) { due[i] = 0; spinOnce(d); }
        if (s.still) { const wide = s.cheer > 0.5 || s.mine < 1100 || s.held >= 0 ? most : 0.08; d.phi = d.goal = d.speed = d.clothSpeed = d.opening = 0; d.cloth = 0; d.open += (wide - d.open) * s.toward(7); }
        else { if (whirling) d.goal = Math.max(d.goal, d.phi) + 7.4 * s.dt + (d.goal - d.phi < 2.4 ? 5 * s.dt : 0); whirl(d, s.dt, most); }
        const at = spots[i], p = s.came(i), from = at.x < l.cx ? -50 : w + 50, near = 1 - (1 - p) ** 2, k = at.k * LOOKS[i].size, walk = s.now / 90 + i, busy = s.still ? 0 : p < 1 ? 1 : s.amp * 0.6, side = s.still ? 0 : Math.sin(Math.PI * (s.t - 0.5)) * (s.n % 2 ? 1 : -1) * s.amp;
        armsOf(s, i).forEach((h, n) => { const a = arms[i][n], part = s.toward(s.still ? 5 : 9); a.u += (h.u - a.u) * part; a.v += (h.v - a.v) * part; a.up += (h.up - a.up) * part; });
        node.setAttribute("transform", `translate(${r(from + (at.x - from) * near)} ${r(at.y)}) scale(${Math.round(k * 1000) / 1000})`);
        pose(parts[i], { phi: d.phi + side * 0.22, cloth: d.cloth + side * 0.1, open: d.open + pulse * 0.05 * s.amp, tilt: 0.3 + above * 0.2, bob: pulse * 1.8 * s.amp, sway: -side * 2.5, steps: [Math.max(0, Math.sin(walk)) * 4 * busy, Math.max(0, -Math.sin(walk)) * 4 * busy], hands: arms[i], shine: s.still ? 0.8 : 0.35 + s.light * 0.65 });
      });
      // Whoever is nearer to us is drawn later.
      const next = [...nodes.keys()].sort((a, b) => spots[a].y - spots[b].y), key = next.join();
      if (key !== order) { order = key; next.forEach((i) => group.appendChild(nodes[i])); }
      // Light and chalk grow with the circle.
      lit += ((s.count <= GHOOMAR.start ? 0.3 : 0.3 + filled * 0.7) - lit) * s.toward(3);
      const lamps = root.querySelectorAll<SVGGElement>("[data-lamp]"), mid = (lamps.length - 1) / 2;
      lamps.forEach((el, i) => { const on = clamp(lit * (mid + 1.5) - Math.abs(i - mid)), [halo, flame] = [el.querySelector("[data-halo]")!, el.querySelector("[data-flame]")!]; halo.setAttribute("opacity", String(Math.round(on * (0.25 + s.light * 0.3) * 100) / 100)); flame.setAttribute("fill", on > 0.4 ? LAMP : SHADE); });
      root.querySelectorAll("[data-window]").forEach((el, i) => el.setAttribute("fill", lit > 0.4 + ((i * 3) % 5) * 0.12 ? LAMP : DARK));
      root.querySelectorAll("[data-chalk]").forEach((el, i) => { const to = clamp(filled * 6 + 1 - i), next = s.still ? to : chalk[i] + (to - chalk[i]) * s.toward(3); chalk[i] = next; el.setAttribute("stroke-dashoffset", String(Math.round((1 - next) * 1000) / 1000)); el.setAttribute("visibility", next > 0.01 ? "visible" : "hidden"); });
      petals.frame(s.now, l.h, w > 700 ? 1.9 : 1.3);
    },
  };
}

const PETALS = [LAMP, "#f28a2e", "#d9487a", SALT];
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
  const party = phase === "finale" || phase === "full", open = phase !== "waiting" && phase !== "done";
  const guide: Pose = phase === "dance" || party ? "clap" : phase === "invite" ? "wave" : "rest", k = r((l.tall / 120) * (l.phone ? 0.84 : 1.02) * 10) / 10;
  const tap = (e: React.PointerEvent) => { if (e.button || !open) return; const b = svg.current!.getBoundingClientRect(); onTap({ x: e.clientX - b.left, y: e.clientY - b.top }); };
  return (
    <svg ref={svg} className="gh-stage" viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label} data-game={open} onPointerDown={tap}>
      <g aria-hidden="true">
        <Place l={l} /><Lamps l={l} />
        <g>{LOOKS.map((look, i) => <g key={i} data-dancer={i} visibility="hidden"><Dancer look={look} /></g>)}</g>
        {range(35).map((i) => <path key={i} data-petal="" opacity="0" d="M0-6Q5-1 0 6-5-1 0-6Z" fill={PETALS[i % 4]} stroke={INK} strokeWidth="1.2" />)}
        {party && range(28).map((i) => <path key={i} className="gh-fall" d="M0-6Q5-1 0 6-5-1 0-6Z" fill={PETALS[i % 4]} stroke={INK} strokeWidth="1.2" style={{ ["--x" as string]: `${r(((i * 61) % 100) / 100 * l.w)}px`, ["--y" as string]: `${r(l.h * (0.75 + (i % 5) * 0.06))}px`, animationDelay: `${(i % 9) * 0.15}s` }} />)}
        <g transform={`translate(${r(l.phone ? 27 : l.cx - l.w * 0.36)} ${l.h - (l.phone ? 5 : 16)})`}><ellipse rx={r(25 * k)} ry={r(4.5 * k)} fill={INK} opacity=".4" /><g transform={`scale(${k})`}><Figure who={who} pose={guide} talking={talking} /></g></g>
      </g>
    </svg>
  );
}
