"use client";
// The garba picture: a lamp in a clay pot, and a circle that grows around it. The game says what happened (cues), this file draws it.
// One unit is one screen pixel. The dancers are moved by hand 60 times a second, so a beat shows in the next picture.
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { angleOf, floorFor, inCircle, looks, onFloor, onward, SLOTS, type Floor } from "@/lib/dance/circle";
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
  const free = phone ? 108 : w < 1000 ? 92 : 26, tall = Math.min(h * 0.27, w * 0.345, 190), front = h - (phone ? Math.min(62, h * 0.13) : 44);
  const cx = phone ? w / 2 + 4 : w * 0.58, half = phone ? w / 2 - 38 : Math.min(w * 0.31, h * 0.8);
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
      {/* rays of light, for when the circle is lively */}
      <path data-rays="" opacity="0" d={range(13).map((i) => { const a = Math.PI * ((i + 0.25) / 13), b = Math.PI * ((i + 0.75) / 13), y = horizon + 20, far = w + h; return `M${round(floor.cx)} ${y}L${round(floor.cx + Math.cos(a) * far)} ${round(y - Math.sin(a) * far)} ${round(floor.cx + Math.cos(b) * far)} ${round(y - Math.sin(b) * far)}Z`; }).join("")} fill="#5a3f8f" />
      {/* a town that wakes up: more windows light up as people come */}
      <g fill={FAR} stroke={INK} strokeWidth={line * 0.7} strokeLinejoin="round">
        {houses.map((i) => { const x = i * wide - wide * 0.3, tall = (34 + ((i * 29) % 30)) * u; return <g key={i}><path d={i % 3 ? `M${x} ${horizon + 9}V${round(horizon - tall)}h${wide * 0.9}V${horizon + 9}Z` : `M${x} ${horizon + 9}V${round(horizon - tall * 0.8)}L${x + wide * 0.45} ${round(horizon - tall * 1.25)}L${x + wide * 0.9} ${round(horizon - tall * 0.8)}V${horizon + 9}Z`} /><path d={`M${x + wide * 0.2} ${round(horizon - tall * 0.62)}h${8 * u}v${10 * u}h-${8 * u}zM${x + wide * 0.56} ${round(horizon - tall * 0.62)}h${8 * u}v${10 * u}h-${8 * u}z`} fill={(i * 5) % 8 < 2 + (joined / all) * 6 ? LAMP : NIGHT} strokeWidth={line * 0.5} /></g>; })}
      </g>
      <path d={`M-9 ${horizon}Q${w / 2} ${horizon - 5 * u} ${w + 9} ${horizon}V${h + 9}H-9Z`} fill={GROUND} stroke={INK} strokeWidth={line} />
      <path data-shine="" d={range(bulbs).map((i) => { const t = (i + 0.5) / bulbs, y = l.free + 2 + 2 * t * (1 - t) * (phone ? 24 : 38) + 4 * u, r = 8 * u; return i < joined ? `M${round(t * (w + 18) - 9 - r)} ${round(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0-${2 * r} 0` : ""; }).join("")} fill={LAMP} opacity="0" />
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

/** Paper lamps. More of them light up as the circle grows. */
const Lamps = memo(function Lamps({ l, lit }: { l: Layout; lit: number }) {
  const many = 5, k = l.big * 0.92, step = l.phone ? Math.min(62 * k, l.w * 0.185) : Math.min(104, l.w * 0.1), order = [2, 0, 4, 1, 3];
  return (
    <g stroke={INK} strokeWidth={2.4} strokeLinejoin="round">
      {range(many).map((i) => { const on = order[i] < lit, y = l.lamps + (i % 2 ? 7 * k : 0); return (
        <g key={i} transform={`translate(${round(l.floor.cx + (i - (many - 1) / 2) * step)} ${round(y)}) scale(${round(k * 100) / 100})`}>
          <path d={`M0 ${round((l.free + (l.phone ? 13 : 20) - y) / k)}V-13`} fill="none" />
          <g key={String(on)} className={on ? "gb-on" : undefined}>
            {on && <circle data-halo="" r="21" fill={LAMP} opacity=".3" stroke="none" />}
            <path d="M-6-13H6L11-4V5L6 13H-6L-11 5V-4Z" fill={on ? [LAMP, ROSE, SEA, ORANGE, LAMP][i] : "#38407f"} /><path d="M-11-4H11M-11 5H11" fill="none" stroke={on ? RED : INK} strokeWidth="2" /><path d="M-4 14V19M0 14V21M4 14V19" fill="none" stroke={on ? RED : INK} strokeWidth="2" />
          </g>
        </g>); })}
    </g>
  );
});

/** Small clay lamps along the front, one lit for every few people who come. */
const Diyas = memo(function Diyas({ l, joined, all }: { l: Layout; joined: number; all: number }) {
  const from = l.phone ? 92 : l.floor.cx - l.floor.wide * 0.95, to = l.phone ? l.w - 24 : l.floor.cx + l.floor.wide * 1.25, many = l.phone ? 6 : 9, k = l.phone ? 1 : 1.35;
  return <>{range(many).map((i) => { const on = i / many < joined / all; return (
    <g key={i} transform={`translate(${round(from + ((to - from) * i) / (many - 1))} ${l.h - (l.phone ? 13 : 16)}) scale(${k})`} stroke={INK} strokeWidth="2" strokeLinejoin="round">
      {on && <ellipse data-halo="" rx="19" ry="9" fill={ORANGE} opacity=".35" stroke="none" />}
      <path d="M-11-3Q0-7 11-3 8 6 0 6T-11-3Z" fill={CLAY} />{on && <path className="gb-flame" d="M0-17Q5-9 2.500-4 0-2.500-2.500-4-5-9 0-17Z" fill={LAMP} />}
    </g>); })}</>;
});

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

type Body = { spin: number; to: number; flare: number; came: number; from: 1 | -1; yaw: number };
type Petal = { x: number; y: number; vx: number; vy: number; born: number; turn: number };
const PI2 = Math.PI * 2, ease = (x: number) => 1 - (1 - x) ** 3, clamp = (x: number) => Math.min(1, Math.max(0, x));
/** How long a new dancer runs in, in ms, and how long the petals of one clap fly. */
const RUN = 750, FLY = 1100;
/** Petals of one clap, and how many can fly at once. */
const TOSS = 6, PETALS = 30;

function useDance(svg: React.RefObject<SVGSVGElement | null>, l: Layout, cues: StageProps["cues"], start: number) {
  const layout = useRef(l); useLayoutEffect(() => { layout.current = l; }, [l]);
  useEffect(() => {
    const root = svg.current!, one = <T extends SVGElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
    const crowd = one("crowd"), pot = one("pot"), rays = one("rays"), wave = one("wave"), nodes = [...crowd.querySelectorAll<SVGGElement>("[data-dancer]")], parts = nodes.map(partsOf);
    const glow = [...root.querySelectorAll<SVGPathElement>("[data-glow]")], petals = [...root.querySelectorAll<SVGPathElement>("[data-petal]")], calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fresh = (): Body => ({ spin: 0, to: 0, flare: 0, came: -1e9, from: 1, yaw: 0 });
    let bodies = nodes.map(fresh), count = start, seen = 0, heard = 0, turned = 0, speed = 0, push = 0, last = performance.now(), id = 0, order = "";
    let beatAt = -1e9, gap = 640, clapAt = -1e9, popAt = -1e9, claps = 0, holdAt = 0, foot: 0 | 1 = 0, side: 1 | -1 = 1, light = 0, shine = 0, amp = 0, cheer = 0;
    const flying: (Petal | null)[] = petals.map(() => null); let nextPetal = 0;

    function frame(now: number) {
      id = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)), { floor: f, w, h } = layout.current, still = calm.matches; last = now;
      const toward = (rate: number) => 1 - Math.exp(-dt * rate);
      const spin = (which: (i: number) => boolean) => bodies.forEach((b, i) => { if (which(i)) b.to = Math.min(b.to + PI2, b.spin + PI2 * 1.6); });
      for (; heard < cues.beats.length && cues.beats[heard].at <= now; heard++) {
        const b = cues.beats[heard];
        beatAt = b.at; gap = b.gap; foot = foot ? 0 : 1; side = side === 1 ? -1 : 1; light = Math.min(1, light + 0.25);
        if (!b.last) holdAt = 0;
        if (b.clap && !still && now - popAt > 200) clapAt = b.at;
        if (cues.lively > 0.6 && b.n % 4 === 0) spin((i) => i % 2 === (b.n / 4) % 2);
      }
      for (; seen < cues.all.length; seen++) {
        const c = cues.all[seen];
        if (c.is === "clear") { bodies = nodes.map(fresh); count = start; turned = holdAt = 0; popAt = clapAt = -1e9; }
        if (c.is === "join" && count < nodes.length) { const b = bodies[count]; b.came = c.at; b.from = Math.cos(angleOf(count, turned)) >= 0 ? 1 : -1; count++; }
        if (c.is === "whirl") bodies.forEach((b) => { b.to += PI2 * 2; });
        if (c.is === "hold") { holdAt = c.at; light = 1; }
        if (c.is === "clap") {
          clapAt = popAt = c.at; claps++; light = 1; push = Math.min(2, push + 0.7);
          if (cues.lively > 0.35) spin((i) => (i + claps) % 3 === 0);
          // Petals fly up from where they tapped, or from the visitor's side of the circle.
          if (!still) for (let i = 0; i < TOSS; i++) {
            const x = c.x ?? w * (0.15 + 0.7 * ((claps * 0.382) % 1));
            flying[nextPetal++ % PETALS] = { x: x + (i - TOSS / 2) * 5, y: c.y ?? h - 6, vx: (i - (TOSS - 1) / 2) * w * 0.045 + (Math.random() - 0.5) * 40, vy: -Math.min(h * 0.95, (c.y ?? h) * 1.1) * (0.75 + Math.random() * 0.5), born: c.at, turn: Math.random() * 360 };
          }
        }
      }
      const held = holdAt > 0 && now >= holdAt, waiting = !beatAt || now - beatAt > 3000;
      amp += ((waiting ? 0 : 0.5 + 0.5 * cues.lively) - amp) * toward(3); cheer += ((cues.cheer ? 1 : 0) - cheer) * toward(5);
      light += (0.15 + cues.lively * 0.45 - light) * toward(4); push *= 1 - toward(1.4);
      shine += (clamp(cues.lively * 1.3 - 0.35) - shine) * toward(2.5); rays.setAttribute("opacity", String(Math.round(shine * 100) / 100));

      const age = now - beatAt, len = gap, step = still ? 0 : Math.sin(Math.PI * clamp(age / (len * 0.85))) * amp;
      // The circle turns with the music, one step on each beat, and every clap gives it a push.
      const pace = still || waiting || held ? 0 : (0.35 + cues.lively * 1.5 + push * 0.8) * (cues.lively > 0.95 ? 1.7 : 1);
      speed += (pace - speed) * toward(5); turned = still ? 0 : onward(turned, speed * (0.6 + 0.8 * step) * dt);
      // The hands meet at once, and then the arms swing open until the next time.
      const since = now - clapAt, swing = Math.min(1300, len * 2), hit = since < 0 ? 0 : clamp(since / 45) * (1 - clamp((since - 120) / (swing * 0.22))), wide = since < 0 ? 0 : clamp((since - 120) / (swing * 0.25)) * (1 - clamp((since - swing * 1.3) / 600));
      const mine = now - popAt, pop = still ? 0 : Math.sin(Math.PI * clamp(mine / 280)), strong = mine < 900 ? 1 : 0.55 + amp * 0.4;

      const places = nodes.map((node, i) => {
        const b = bodies[i], here = i < count, angle = angleOf(i, turned);
        node.setAttribute("visibility", here ? "visible" : "hidden");
        if (!here) return { i, y: -1e9 };
        const p = still ? 1 : clamp((now - b.came) / RUN), run = 1 - ease(p), right = Math.cos(angle), far = Math.sin(angle), running = p < 1;
        // They run in from the side, along the ground.
        const at = onFloor(f, right + (b.from * 3.2 - right) * run, far + (Math.max(far, -0.3) - far) * run);
        if (still) b.spin = b.to = 0;
        const before = b.spin; b.spin += Math.min((b.to - b.spin) * toward(6), dt * 12);
        const fast = dt ? (b.spin - before) / dt : 0; b.flare += (clamp(fast / 8 + cues.lively * 0.25 * amp) - b.flare) * toward(9);
        const looking = running ? (b.from > 0 ? -1 : 1) * 1.3 : held ? 0 : looks(angle);
        // The shortest way round between two directions.
        b.yaw += Math.atan2(Math.sin(looking - b.yaw), Math.cos(looking - b.yaw)) * (still ? 1 : toward(8));
        const spinning = held ? 1 : Math.max(cheer * 0.85, still ? 0 : clamp(fast / 7)), open = held ? 1 : Math.max(wide, cheer), clap = held ? 0 : hit * strong * (1 - cheer * 0.6), my = (i % 2 ? side : -side) as 1 | -1;
        const s: Stance = {
          ...STILL, yaw: b.yaw + b.spin, side: my, foot: running ? (Math.sin(now / 55) > 0 ? 1 : 0) : foot,
          clap, up: open * spinning, open: running ? 0.6 : open * (1 - spinning) * strong,
          flare: b.flare, swing: still ? 0 : step * side * 0.8 - speed * 0.12 * Math.cos(looks(angle) - Math.PI / 2),
          lift: running ? Math.abs(Math.sin(now / 55)) : Math.max(step, pop * 0.8), hop: running ? Math.abs(Math.sin(now / 55)) * 4 : step * (1.5 + cues.lively * 5) + pop * 9,
          lean: still ? 0 : hit * strong * 5 * my + step * 3.5 * side,
        };
        node.setAttribute("transform", `translate(${round(at.x)} ${round(at.y)}) scale(${Math.round(at.k * LOOKS[i].size * 1000) / 1000})`);
        pose(parts[i], LOOKS[i], s);
        return { i, y: at.y };
      });

      // Whoever is nearer is drawn later.
      const mid = onFloor(f, 0, 0), sorted = [...places.map((p) => ({ y: p.y, el: nodes[p.i] as SVGElement, name: String(p.i) })), { y: mid.y, el: pot, name: "pot" }].sort((a, b) => a.y - b.y), now2 = sorted.map((s) => s.name).join();
      if (now2 !== order) { order = now2; sorted.forEach((s) => crowd.appendChild(s.el)); }

      const from = (k: number) => `translate(${round(mid.x)} ${round(mid.y)}) scale(${Math.round(k * 1000) / 1000}) translate(${round(-mid.x)} ${round(-mid.y)})`;
      glow.forEach((g, i) => { g.setAttribute("transform", from(still ? 1 : 0.86 + light * (0.2 + i * 0.05))); g.setAttribute("opacity", String(Math.round((0.5 + light * 0.5) * 100) / 100)); });
      root.style.setProperty("--shine", String(Math.round(light * 100) / 100));
      const ring = clamp(mine / 520);
      wave.setAttribute("opacity", String(still ? (ring < 1 ? 0.8 : 0) : Math.round((1 - ring) * 95) / 100)); if (!still) wave.setAttribute("transform", from(0.25 + ease(ring)));
      flying.forEach((p, i) => {
        const t = p ? (now - p.born) / 1000 : 9, el = petals[i];
        if (!p || t * 1000 > FLY) { if (p) { flying[i] = null; el.setAttribute("opacity", "0"); } return; }
        el.setAttribute("opacity", String(Math.round(clamp((FLY / 1000 - t) * 3) * 100) / 100));
        el.setAttribute("transform", `translate(${round(p.x + p.vx * t)} ${round(p.y + p.vy * t + h * 0.8 * t * t)}) rotate(${round(p.turn + t * 420)}) scale(${w > 700 ? 2.4 : 1.5})`);
      });
    }
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [svg, cues, start]);
}

export default function Stage({ who, phase, talking, label, cues, start, joined, all, step, onTap }: StageProps) {
  const svg = useRef<SVGSVGElement>(null), [size, setSize] = useState(FIRST), l = useMemo(() => layoutFor(size.w, size.h), [size]);
  useLayoutEffect(() => {
    const el = svg.current!;
    const measure = () => { const w = el.clientWidth, h = el.clientHeight; if (w > 0 && h > 0) setSize((s) => (s.w === w && s.h === h ? s : { w, h })); };
    measure(); el.dataset.ready = "yes";
    const watch = new ResizeObserver(measure); watch.observe(el);
    return () => watch.disconnect();
  }, []);
  useDance(svg, l, cues, start);
  const { floor, line } = l, mid = onFloor(floor, 0, 0), party = phase === "finale" || phase === "full", open = phase !== "waiting" && phase !== "done";
  const guide: Pose = phase === "dance" || party ? "clap" : phase === "invite" ? "lamp" : "rest";
  const k = round((l.tall / 120) * (l.phone ? 0.84 : 1.02) * 100) / 100;
  const tap = (e: React.PointerEvent) => { if (e.button || !open) return; const r = svg.current!.getBoundingClientRect(); onTap({ x: e.clientX - r.left, y: e.clientY - r.top }); };
  return (
    <svg ref={svg} className="gb-stage" viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label} data-game={open} onPointerDown={tap}>
      <g aria-hidden="true">
        <Place l={l} joined={joined} all={all} />
        {/* the light of the lamp on the ground, in flat steps */}
        {([[1.0, "#3f4391"], [0.74, "#6a4c8c"], [0.5, "#a8606f"], [0.3, "#eba04a"]] as const).map(([out, c]) => <path key={out} data-glow="" d={ring(floor, out)} fill={c} />)}
        <path data-wave="" d={ring(floor, 1)} fill="none" stroke={LAMP} strokeWidth={line * 1.8} opacity="0" vectorEffect="non-scaling-stroke" />
        <Lamps l={l} lit={joined >= all ? 5 : 2 + step} />
        <g data-crowd="">
          <g data-pot="" transform={`translate(${round(mid.x)} ${round(mid.y)}) scale(${round(mid.k * 105) / 100})`}><Pot /></g>
          {LOOKS.slice(0, SLOTS).map((look, i) => <g key={i} data-dancer="" visibility="hidden"><Dancer look={look} /></g>)}
        </g>
        <Diyas l={l} joined={joined} all={all} />
        {range(PETALS).map((i) => <path key={i} data-petal="" opacity="0" d="M0-5Q5 0 0 5-5 0 0-5Z" fill={[LAMP, ORANGE, ROSE, SALT][i % 4]} stroke={INK} strokeWidth="1.2" />)}
        {party && range(26).map((i) => <path key={i} className="gb-petal" d="M0-5Q5 0 0 5-5 0 0-5Z" fill={[LAMP, ORANGE, ROSE, SALT][i % 4]} stroke={INK} strokeWidth="1.2" style={{ ["--x" as string]: `${round(((i * 61) % 100) / 100 * l.w)}px`, ["--y" as string]: `${round(l.h * (0.75 + (i % 5) * 0.06))}px`, animationDelay: `${(i % 9) * 0.13}s` }} />)}
        <g transform={`translate(${round(l.phone ? 27 : floor.cx - floor.wide * 1.5)} ${l.h - (l.phone ? 5 : 16)})`}><ellipse rx={round(25 * k)} ry={round(4.5 * k)} fill={INK} opacity=".6" /><g transform={`scale(${k})`}><Figure who={who} pose={guide} talking={talking} /></g></g>
      </g>
    </svg>
  );
}
