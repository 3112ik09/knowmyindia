"use client";
// The garba picture: a lamp in a clay pot, and a circle that grows around it. The game says what happened (cues), this file draws it.
// One unit is one screen pixel. The dancers are moved by hand 60 times a second, so a beat shows in the next picture.
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { angleOf, floorFor, inCircle, looks, onFloor, onward, SLOTS, type Floor } from "@/lib/dance/circle";
import { gapOf } from "@/lib/dance/rhythm";
import Figure, { type Pose } from "../../guide/Figure";
import type { StageProps } from "../game/types";
import { Dancer, LOOKS, partsOf, pose, STILL, type Stance } from "./dancer";
import "./stage.css";

const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", LAMP = "#ffc83d", ROSE = "#d9487a", ORANGE = "#f28a2e";
const NIGHT = "#141b4d", FAR = "#1d2866", GROUND = "#26327a", CLAY = "#c4633a", CLAY_SHADE = "#9c4530";
const FIRST = { w: 1440, h: 640 };
const round = (n: number) => Math.round(n * 10) / 10;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

type Layout = ReturnType<typeof layoutFor>;
function layoutFor(w: number, h: number) {
  const phone = w <= 700, line = phone ? 2.4 : 3.5;
  // The title is at the top left and the buttons at the top right. On a phone they take the whole width, down to about 106px.
  const free = phone ? 108 : w < 1000 ? 92 : 26, tall = Math.min(h * 0.27, w * 0.345, 190), front = h - (phone ? 20 : 30);
  const cx = phone ? w / 2 + 10 : w * 0.58, half = phone ? w / 2 - 36 : Math.min(w * 0.31, h * 0.8);
  // On a tall phone the paper lamps grow and hang lower, so the sky is not empty.
  const room = front - free, big = phone ? Math.min(1.7, Math.max(1, room / 330)) : 1.55, back = Math.max(free + 40 * big + tall * 0.56 + 4, front - half * 1.42), lamps = free + 24 + 17 * big + (phone ? Math.max(0, back - tall * 0.56 - free - 48 * big - 10) * 0.35 : 8);
  const floor = floorFor({ cx, front, back, half, tall });
  return { w, h, phone, line, free, floor, front, back, tall, lamps, big, horizon: round(back - tall * 0.16) };
}
/** A closed ring on the ground, so many circles wide. */
const ring = (f: Floor, out: number) => `M${range(72).map((i) => { const p = inCircle(f, (i / 72) * Math.PI * 2, out); return `${round(p.x)} ${round(p.y)}`; }).join("L")}Z`;

/** Everything that stands still. */
const Place = memo(function Place({ l, joined, all }: { l: Layout; joined: number; all: number }) {
  const { w, h, phone, line, floor, horizon } = l, u = phone ? 1 : 1.7;
  const wide = 74 * u, houses = range(Math.ceil(w / wide) + 1), bulbs = all;
  return (
    <g>
      <path d={`M-9-9H${w + 9}V${h + 9}H-9Z`} fill={NIGHT} />
      {[[0.06, 0.5], [0.2, 0.36], [0.33, 0.62], [0.47, 0.3], [0.6, 0.55], [0.72, 0.34], [0.86, 0.6], [0.95, 0.3], [0.14, 0.75], [0.53, 0.75]].map(([a, b]) => <path key={a} d={`M${round(a * w)} ${round(b * horizon)}l${u} ${u * 2.6} ${u * 2.6} ${u}-${u * 2.6} ${u}-${u} ${u * 2.6}-${u}-${u * 2.6}-${u * 2.6}-${u} ${u * 2.6}-${u}z`} fill={SALT} opacity=".75" />)}
      {/* rays of light, for when the visitor leads */}
      <path data-rays="" opacity="0" d={range(13).map((i) => { const a = Math.PI * ((i + 0.25) / 13), b = Math.PI * ((i + 0.75) / 13), y = horizon + 20, far = w + h; return `M${round(floor.cx)} ${y}L${round(floor.cx + Math.cos(a) * far)} ${round(y - Math.sin(a) * far)} ${round(floor.cx + Math.cos(b) * far)} ${round(y - Math.sin(b) * far)}Z`; }).join("")} fill="#5a3f8f" />
      {/* a sleeping town */}
      <g fill={FAR} stroke={INK} strokeWidth={line * 0.7} strokeLinejoin="round">
        {houses.map((i) => { const x = i * wide - wide * 0.3, tall = (34 + ((i * 29) % 30)) * u; return <g key={i}><path d={i % 3 ? `M${x} ${horizon + 9}V${round(horizon - tall)}h${wide * 0.9}V${horizon + 9}Z` : `M${x} ${horizon + 9}V${round(horizon - tall * 0.8)}L${x + wide * 0.45} ${round(horizon - tall * 1.25)}L${x + wide * 0.9} ${round(horizon - tall * 0.8)}V${horizon + 9}Z`} /><path d={`M${x + wide * 0.2} ${round(horizon - tall * 0.62)}h${8 * u}v${10 * u}h-${8 * u}zM${x + wide * 0.56} ${round(horizon - tall * 0.62)}h${8 * u}v${10 * u}h-${8 * u}z`} fill={i % 2 ? LAMP : NIGHT} strokeWidth={line * 0.5} /></g>; })}
      </g>
      <path d={`M-9 ${horizon}Q${w / 2} ${horizon - 5 * u} ${w + 9} ${horizon}V${h + 9}H-9Z`} fill={GROUND} stroke={INK} strokeWidth={line} />
      {/* one small light on the string for everyone who has come */}
      <path d={`M-9 ${round(l.free + 2)}Q${w / 2} ${round(l.free + (phone ? 26 : 40))} ${w + 9} ${round(l.free + 2)}`} fill="none" stroke={INK} strokeWidth={line} />
      {range(bulbs).map((i) => { const t = (i + 0.5) / bulbs, x = t * (w + 18) - 9, y = l.free + 2 + 2 * t * (1 - t) * (phone ? 24 : 38), on = i < joined; return <circle key={i} className={on ? "gb-bulb" : undefined} cx={round(x)} cy={round(y + 4 * u)} r={round(2.9 * u)} fill={on ? [LAMP, SEA, ROSE, ORANGE][i % 4] : FAR} stroke={INK} strokeWidth={line * 0.6} />; })}
      {/* patterns in powder on the ground */}
      <path d={ring(floor, 1.2)} fill={FAR} stroke={INK} strokeWidth={line} />
      <path d={ring(floor, 1.16)} fill="none" stroke={SALT} strokeWidth={line * 0.7} strokeDasharray={`${0.1} ${phone ? 9 : 15}`} strokeLinecap="round" />
      {range(28).map((i) => { const a = (i / 28) * Math.PI * 2, p = inCircle(floor, a, 1.08), s = p.k * 5; return <ellipse key={i} cx={round(p.x)} cy={round(p.y)} rx={round(s)} ry={round(s * 0.5)} fill={[ROSE, LAMP, SEA][i % 3]} opacity=".9" />; })}
    </g>
  );
});

/** Four paper lamps: the beats of this round. They light one by one, for the drum and then for the visitor. */
function Lamps({ l, beats, lit }: { l: Layout; beats: number; lit: number }) {
  const k = l.big, step = l.phone ? Math.min(62 * k, l.w * 0.205) : Math.min(104, l.w * 0.1);
  return (
    <g stroke={INK} strokeWidth={2.4} strokeLinejoin="round">
      {range(beats).map((i) => { const on = i < lit; return (
        <g key={i} transform={`translate(${round(l.floor.cx + (i - (beats - 1) / 2) * step)} ${round(l.lamps)}) scale(${k})`}>
          <path d={`M0 ${round((l.free + (l.phone ? 13 : 20) - l.lamps) / k)}V-13`} fill="none" />
          <g key={String(on)} className={on ? "gb-on" : undefined}>
            {on && <circle r="21" fill={LAMP} opacity=".3" stroke="none" />}
            <path d="M-6-13H6L11-4V5L6 13H-6L-11 5V-4Z" fill={on ? LAMP : "#38407f"} /><path d="M-11-4H11M-11 5H11" fill="none" stroke={on ? RED : INK} strokeWidth="2" /><path d="M-4 14V19M0 14V21M4 14V19" fill="none" stroke={on ? RED : INK} strokeWidth="2" />
          </g>
        </g>); })}
    </g>
  );
}

/** The clay pot with holes, and the lamp inside it. It stands on a low stool and never moves. Only its light does. */
const Pot = memo(function Pot() {
  return (
    <g stroke={INK} strokeWidth="2.4" strokeLinejoin="round">
      <path d="M-24-4H24V1H-24ZM-20 1v6M20 1v6" fill={RED} strokeWidth="2.6" />
      <path d="M-13-46Q-27-38-25-21-22-4-10-4H10Q22-4 25-21 27-38 13-46Z" fill={CLAY} />
      <path d="M12-45Q27-38 25-21 22-4 10-4H3Q17-10 18-25 18-38 12-45Z" fill={CLAY_SHADE} stroke="none" />
      <path d="M-13-46Q-27-38-25-21-22-4-10-4H10Q22-4 25-21 27-38 13-46Z" fill="none" />
      <path d="M-22-33Q0-27 22-33M-24-17Q0-10 24-17" fill="none" stroke={SALT} strokeWidth="1.8" strokeDasharray="3 3" />
      <g className="gb-holes" fill={LAMP} strokeWidth="1.6">{[[-15, -25], [-5, -23], [5, -23], [15, -25], [-10, -36], [0, -35], [10, -36], [-7, -11], [7, -11]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x} ${y - 4}l3 4-3 4-3-4z`} />)}</g>
      <ellipse cy="-46" rx="14" ry="4.500" fill={LAMP} /><path className="gb-flame" d="M0-68Q9-56 5-48.500 0-45-5-48.500-9-56 0-68Z" fill={LAMP} /><path className="gb-flame" d="M0-59Q4-53 2.500-49.500 0-47.500-2.500-49.500-4-53 0-59Z" fill={SALT} stroke="none" />
    </g>
  );
});

type Body = { spin: number; to: number; flare: number; came: number; from: 1 | -1; yaw: number; oops: number };
const PI2 = Math.PI * 2, ease = (x: number) => 1 - (1 - x) ** 3, clamp = (x: number) => Math.min(1, Math.max(0, x));
/** How long a new dancer runs in, in ms. */
const RUN = 750;

function useDance(svg: React.RefObject<SVGSVGElement | null>, l: Layout, cues: StageProps["cues"], start: number) {
  const layout = useRef(l); useLayoutEffect(() => { layout.current = l; }, [l]);
  useEffect(() => {
    const root = svg.current!, crowd = root.querySelector<SVGGElement>("[data-crowd]")!, nodes = [...crowd.querySelectorAll<SVGGElement>("[data-dancer]")], pot = crowd.querySelector<SVGGElement>("[data-pot]")!;
    const parts = nodes.map(partsOf), glow = [...root.querySelectorAll<SVGPathElement>("[data-glow]")], rays = root.querySelector<SVGPathElement>("[data-rays]")!, wave = root.querySelector<SVGPathElement>("[data-wave]")!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fresh = (): Body => ({ spin: 0, to: 0, flare: 0, came: -1e9, from: 1, yaw: 0, oops: 0 });
    let bodies = nodes.map(fresh), count = start, seen = 0, turned = 0, to = 0, last = performance.now(), beatAt = -1e9, own = false, gap = 650, foot: 0 | 1 = 0, side: 1 | -1 = 1, light = 0, times: number[] = [], shook = -1, shookAt = -1e9, waveAt = -1e9, wait = 0, shine = 0, order = "", id = 0;

    function frame(now: number) {
      id = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)), f = layout.current.floor, still = calm.matches; last = now;
      for (; seen < cues.all.length; seen++) {
        const c = cues.all[seen];
        if (c.is === "clear") { bodies = nodes.map(fresh); count = start; turned = to = 0; times = []; beatAt = -1e9; }
        if (c.is === "join" && count < nodes.length) { const b = bodies[count]; b.came = c.at; b.from = Math.cos(angleOf(count, to)) >= 0 ? 1 : -1; count++; }
        if (c.is === "whirl") bodies.forEach((b) => { b.to += PI2; });
        if (c.is === "stumble") { // the one nearest to us, so it can be seen
          shookAt = c.at; let best = 1e9;
          for (let i = 0; i < count; i++) { const y = Math.sin(angleOf(i, turned)); if (y < best && now - bodies[i].came > RUN) { best = y; shook = i; } }
        }
        if (c.is === "beat") {
          beatAt = c.at; waveAt = c.at; own = c.from !== "drum"; foot = foot ? 0 : 1; side = side === 1 ? -1 : 1; light = Math.min(1, light + 0.7);
          times = [...times.slice(-5), c.at]; gap = gapOf(times);
          if (own) { // the drum only shows the beat. The circle moves for the visitor.
            to = onward(to); shook = -1;
            if (cues.lively > 0.3) bodies.forEach((b, i) => { if ((i + times.length) % 2 === 0 || cues.lively > 0.7) b.to = Math.min(b.to + PI2, b.spin + PI2 * 1.6); });
          }
        }
      }
      const age = now - beatAt, near = 1 - Math.exp(-dt * (cues.lively > 0.5 ? 7 : 5));
      turned = still ? 0 : turned + Math.min((to - turned) * near, dt * 2.4); // it never goes back
      light += (0.12 + cues.lively * 0.5 - light) * (1 - Math.exp(-dt * 4));
      shine += (clamp(cues.lively * 1.3 - 0.2) - shine) * (1 - Math.exp(-dt * 2.5)); rays.setAttribute("opacity", String(Math.round(shine * 100) / 100));
      wait += ((cues.waiting ? 1 : 0) - wait) * (1 - Math.exp(-dt * 6));

      // One beat: the hands meet at once, then the arms swing open until the next one.
      const beating = age >= 0 && age < 6000, len = Math.min(700, Math.max(260, gap)), hit = beating ? clamp(age / 45) * (1 - clamp((age - 120) / (len * 0.3))) : 0;
      const settle = 1 - clamp((age - len * 1.7) / 500), open = beating ? clamp((age - 120) / (len * 0.35)) * settle : 0, step = beating && !still ? Math.sin(Math.PI * clamp(age / (len * 0.85))) : 0, big = own ? 1 : 0;

      const places = nodes.map((node, i) => {
        const b = bodies[i], here = i < count, angle = angleOf(i, turned);
        node.setAttribute("visibility", here ? "visible" : "hidden");
        if (!here) return { i, y: -1e9 };
        const p = still ? 1 : clamp((now - b.came) / RUN), run = 1 - ease(p), right = Math.cos(angle), far = Math.sin(angle);
        // They run in from the side, along the ground.
        const at = onFloor(f, right + (b.from * 3.2 - right) * run, far + (Math.max(far, -0.3) - far) * run);
        if (still) b.spin = b.to = 0;
        const before = b.spin; b.spin += Math.min((b.to - b.spin) * (1 - Math.exp(-dt * 6)), dt * 11);
        const speed = dt ? (b.spin - before) / dt : 0;
        b.flare += (clamp(speed / 8 + (cues.lively > 0.3 && beating ? 0.25 : 0)) - b.flare) * (1 - Math.exp(-dt * 9));
        const mine = i === shook, since = now - shookAt, slip = mine ? clamp(since / 90) * (cues.waiting ? 1 : 1 - clamp(since / 900)) : 0;
        b.oops += (slip - b.oops) * (1 - Math.exp(-dt * 14));
        const wobble = clamp(1 - since / 1300), looking = p < 1 ? (b.from > 0 ? -1 : 1) * 1.3 : looks(angle);
        // The shortest way round between two directions.
        const base = b.yaw + Math.atan2(Math.sin(looking * (1 - wait) - b.yaw), Math.cos(looking * (1 - wait) - b.yaw)) * (still ? 1 : 1 - Math.exp(-dt * 8)); b.yaw = base;
        const spinning = still ? (cues.lively > 0.5 && own ? 1 : 0) : clamp(speed / 7), free = 1 - b.oops, running = p < 1;
        const s: Stance = {
          ...STILL, yaw: base + b.spin, side: (i % 2 ? side : -side) as 1 | -1, foot,
          clap: hit * big * free, up: open * spinning * big * free, open: running ? 0.6 : open * (1 - spinning) * big * free, oops: b.oops,
          flare: still ? (own ? open * cues.lively * 0.8 : 0) : b.flare, swing: still ? 0 : (step * side * 0.8 + (turned === to ? 0 : clamp((to - turned) * 2) * -Math.cos(looks(angle) - Math.PI / 2) * 0.6)) * big,
          lift: running ? Math.abs(Math.sin(now / 55)) : b.oops > 0.3 ? 0.9 : step * (big ? 1 : 0.15), hop: running ? Math.abs(Math.sin(now / 55)) * 4 : step * (big ? 4 + cues.lively * 4 : 0.6) * free,
          lean: still ? 0 : (hit * 5 + open * 3) * side * big * free + (mine ? b.oops * (13 + Math.sin(since / 60) * 9 * wobble) : 0), wobble: still ? 0 : since / 45 * (wobble > 0 ? 1 : 0),
        };
        if (running) s.foot = Math.sin(now / 55) > 0 ? 1 : 0;
        node.setAttribute("transform", `translate(${round(at.x)} ${round(at.y)}) scale(${Math.round(at.k * LOOKS[i].size * 1000) / 1000})`);
        pose(parts[i], LOOKS[i], s);
        return { i, y: at.y };
      });

      // Whoever is nearer is drawn later.
      const mid = onFloor(f, 0, 0), sorted = [...places.map((p) => ({ y: p.y, el: nodes[p.i], name: String(p.i) })), { y: mid.y, el: pot, name: "pot" }].sort((a, b) => a.y - b.y), now2 = sorted.map((s) => s.name).join();
      if (now2 !== order) { order = now2; sorted.forEach((s) => crowd.appendChild(s.el)); }

      glow.forEach((g, i) => { const s = still ? 1 : 0.86 + light * (0.2 + i * 0.05); g.setAttribute("transform", `translate(${round(mid.x)} ${round(mid.y)}) scale(${Math.round(s * 1000) / 1000}) translate(${round(-mid.x)} ${round(-mid.y)})`); g.setAttribute("opacity", String(Math.round((0.5 + light * 0.5) * 100) / 100)); });
      const w = clamp((now - waveAt) / 480), ws = 0.25 + ease(w) * 1.0;
      wave.setAttribute("opacity", String(still ? (w < 1 ? 0.8 : 0) : Math.round((1 - w) * 90) / 100)); if (!still) wave.setAttribute("transform", `translate(${round(mid.x)} ${round(mid.y)}) scale(${Math.round(ws * 1000) / 1000}) translate(${round(-mid.x)} ${round(-mid.y)})`);
    }
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [svg, cues, start]);
}

export default function Stage({ who, phase, talking, label, cues, start, beats, lit, joined, all, onTap }: StageProps) {
  const svg = useRef<SVGSVGElement>(null), [size, setSize] = useState(FIRST), l = useMemo(() => layoutFor(size.w, size.h), [size]);
  useLayoutEffect(() => {
    const el = svg.current!;
    const measure = () => { const w = el.clientWidth, h = el.clientHeight; if (w > 0 && h > 0) setSize((s) => (s.w === w && s.h === h ? s : { w, h })); };
    measure(); el.dataset.ready = "yes";
    const watch = new ResizeObserver(measure); watch.observe(el);
    return () => watch.disconnect();
  }, []);
  useDance(svg, l, cues, start);
  const { floor, line } = l, mid = onFloor(floor, 0, 0), petals = phase === "finale" || phase === "win", game = !["waiting", "arrive", "job", "ask", "done"].includes(phase);
  const guide: Pose = phase === "watch" || phase === "finale" || phase === "win" ? "clap" : phase === "turn" || phase === "leading" ? "lamp" : "rest";
  const k = round((l.tall / 120) * (l.phone ? 0.92 : 1.02) * 100) / 100;
  return (
    <svg ref={svg} className="gb-stage" viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label} data-game={game} onPointerDown={(e) => { if (!e.button && game) onTap(); }}>
      <g aria-hidden="true">
        <Place l={l} joined={joined} all={all} />
        {/* the light of the lamp on the ground, in flat steps */}
        {([[1.0, "#3f4391"], [0.74, "#6a4c8c"], [0.5, "#a8606f"], [0.3, "#eba04a"]] as const).map(([out, c]) => <path key={out} data-glow="" d={ring(floor, out)} fill={c} />)}
        <path data-wave="" d={ring(floor, 1)} fill="none" stroke={LAMP} strokeWidth={line * 1.8} opacity="0" vectorEffect="non-scaling-stroke" />
        <Lamps l={l} beats={beats} lit={phase === "leading" || petals ? beats : game ? lit : 0} />
        <g data-crowd="">
          <g data-pot="" transform={`translate(${round(mid.x)} ${round(mid.y)}) scale(${round(mid.k * 105) / 100})`}><Pot /></g>
          {LOOKS.slice(0, SLOTS).map((look, i) => <g key={i} data-dancer="" visibility="hidden"><Dancer look={look} /></g>)}
        </g>
        {petals && range(26).map((i) => <path key={i} className="gb-petal" d="M0-5Q5 0 0 5-5 0 0-5Z" fill={[LAMP, ORANGE, ROSE, SALT][i % 4]} stroke={INK} strokeWidth="1.2" style={{ ["--x" as string]: `${round(((i * 61) % 100) / 100 * l.w)}px`, ["--y" as string]: `${round(l.h * (0.75 + (i % 5) * 0.06))}px`, animationDelay: `${(i % 9) * 0.13}s` }} />)}
        <g transform={`translate(${round(l.phone ? 29 : floor.cx - floor.wide * 1.5)} ${l.h - (l.phone ? 5 : 16)})`}><ellipse rx={round(25 * k)} ry={round(4.5 * k)} fill={INK} opacity=".6" /><g transform={`scale(${k})`}><Figure who={who} pose={guide} talking={talking} /></g></g>
      </g>
    </svg>
  );
}
