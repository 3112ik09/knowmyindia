"use client";
// The tabla, drawn after photographs: a round metal drum on the left, a small wooden one on the right, both laced with straps.
// One unit is one screen pixel. Each drum is drawn in its own units, with the middle of its skin at 0 0.
import { memo, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import Figure, { type Pose } from "../../guide/Figure";
import type { Phase, PictureProps } from "../game/types";

const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", LAMP = "#ffc83d", PEACH = "#ffd9a0";
const TEAL = "#1c7f79", RAY = "#187069", DEEP = "#0f5553", MAT = "#7a2146", PLUM = "#5c1a3c", ROSE = "#b8506a";
const COPPER = "#d98a5b", BRIGHT = "#f3b98d", BROWN = "#a85a3a", WOOD = "#9c3b2a", GRAIN = "#7d2a22", BLOCK = "#e2a078";

type Shape = { rx: number; ry: number; /** the woven ring's outer edge */ hx: number; hy: number; /** the foot */ bx: number; by: number; base: number; belly: number; spot: [number, number, number, number]; tilt: number };
const BIG: Shape = { rx: 98, ry: 55, hx: 111, hy: 66, bx: 62, by: 20, base: 148, belly: 134, spot: [20, -13, 27, 14], tilt: 3 };
const SMALL: Shape = { rx: 61, ry: 36, hx: 72, hy: 45, bx: 74, by: 24, base: 146, belly: 90, spot: [0, 0, 24, 13.5], tilt: 4 };
/** Where a part is struck when the drums play by themselves. */
const STRUCK: Record<string, [number, number]> = { big: [-26, 14], bigEdge: [-78, 14], small: [0, 6], smallEdge: [38, 17] };
/** Inside this part of the skin a touch is in the middle. */
const MIDDLE = 0.66;
const FIRST = { w: 1440, h: 620 };
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const r1 = (n: number) => Math.round(n * 10) / 10;

type Place = { x: number; y: number; k: number; shape: Shape };
type Layout = ReturnType<typeof layoutFor>;
function layoutFor(w: number, h: number, phase: Phase) {
  const phone = w <= 700, wide = w > 1000, copying = ["speak", "show", "turn", "answer", "spoke", "yours"].includes(phase);
  // The title and the buttons are above. The discs, and then the visitor's own beads, lie on the mat in front of the drums.
  const top = phone ? (phase === "waiting" ? 196 : 132) : wide ? 134 : 150;
  const foot = (phone ? 8 : 26) + (copying ? (phone ? 56 : wide ? 84 : 78) : 0), k = Math.min((w * (phone ? 0.99 : wide ? 0.66 : 0.94)) / 424, (h - top - foot) / 254, 2.3);
  const middle = wide ? w * 0.56 : w * 0.5, spare = h - top - foot - 254 * k, y = top + spare * (phone ? 0.62 : 0.7) + 67 * k;
  const big: Place = { x: middle - 94 * k, y, k, shape: BIG }, small: Place = { x: middle + 119 * k, y: y + 4 * k, k, shape: SMALL };
  const mat = y + 118 * k;
  // Where there is no room beside the drums, the guide sits behind the small one, which stands lower. Its foot is hidden by the drum.
  const under = phone ? (phase === "waiting" ? 146 : copying ? 80 : 110) : 74, back = small.y - 44 * k, gk = wide ? Math.min(2.6, (h * 0.5) / 120) : Math.min(phone ? 1.3 : 2, (back - under) / 72);
  const guide = wide ? { x: Math.max(130, big.x - 118 * k - 62 * gk), y: h - 34, k: gk } : { x: small.x + (phone && copying ? -28 : 8) * k, y: back + 42 * gk, k: gk };
  return { w, h, phone, wide, copying, line: phone ? 2.4 : 3.6, middle, y, k, big, small, mat, guide };
}

/** The leather straps that pull the skin tight, front side only. */
function Straps({ s, n }: { s: Shape; n: number }) {
  const line = range(n).map((i) => {
    const a = ((9 + (i * 162) / (n - 1)) * Math.PI) / 180, b = a + (i % 2 ? 0.05 : -0.05);
    return `M${r1((s.hx - 4) * Math.cos(a))} ${r1((s.hy - 5) * Math.sin(a))}Q${r1(s.belly * Math.cos(a))} ${r1(s.base * 0.56 + s.hy * 0.6 * Math.sin(a))} ${r1(s.bx * Math.cos(b))} ${r1(s.base + s.by * Math.sin(b))}`;
  }).join("");
  return <g fill="none" strokeLinecap="round"><path d={line} stroke={INK} strokeWidth="9.6" /><path d={line} stroke={PEACH} strokeWidth="5.2" /></g>;
}
/** The twisted ring that holds the skin. */
function Woven({ s, n }: { s: Shape; n: number }) {
  const twist = range(n).map((i) => { const a = (i / n) * Math.PI * 2, b = a + 4.4 / n; return `M${r1(s.rx * Math.cos(a))} ${r1(s.ry * Math.sin(a))}L${r1(s.hx * Math.cos(b))} ${r1(s.hy * Math.sin(b))}`; }).join("");
  return <g stroke={INK}><ellipse rx={s.hx} ry={s.hy} fill={BLOCK} strokeWidth="3.4" /><path d={twist} strokeWidth="2.6" /></g>;
}
const Cushion = ({ s, wide }: { s: Shape; wide: number }) => {
  const rx = s.bx + wide, y = s.base + 7, stripes = range(13).map((i) => { const a = ((8 + i * 13.7) * Math.PI) / 180; return `M${r1((rx - 3) * Math.cos(a))} ${r1(y + 4 + 17 * Math.sin(a))}L${r1((rx - 1) * Math.cos(a + 0.05))} ${r1(y + 8 + 25 * Math.sin(a))}`; }).join("");
  return <g stroke={INK} strokeWidth="3.4"><ellipse cy={y + 5} rx={rx} ry="30" fill={RED} /><path d={stripes} stroke={PEACH} strokeWidth="5" /><ellipse cy={y - 3} rx={rx - 11} ry="20" fill={PLUM} /></g>;
};
const outline = (s: Shape) => `M${-s.hx + 2} 4Q${-s.belly} ${s.base * 0.6} ${-s.bx} ${s.base}A${s.bx} ${s.by} 0 0 0 ${s.bx} ${s.base}Q${s.belly} ${s.base * 0.6} ${s.hx - 2} 4Z`;

const BigBody = memo(function BigBody() {
  return (
    <g strokeLinejoin="round">
      <Cushion s={BIG} wide={31} />
      <path d={outline(BIG)} fill={COPPER} stroke={INK} strokeWidth="3.8" />
      <path d="M44 163Q104 128 107 60Q121 82 92 122 74 150 44 163Z" fill={BROWN} /><path d="M-101 66Q-98 104-70 134L-59 128Q-83 100-88 70Z" fill={BRIGHT} />
      <Straps s={BIG} n={12} /><Woven s={BIG} n={40} />
    </g>
  );
});
const SmallBody = memo(function SmallBody() {
  // The wooden blocks sit under the straps. Moving them tunes the drum.
  const block = (x: number, y: number, a: number) => <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}><rect x="-17" y="-8.5" width="34" height="17" rx="5" fill={BLOCK} strokeWidth="3" /><path d="M9-8.5V8.5" strokeWidth="2.2" /></g>;
  return (
    <g strokeLinejoin="round" stroke={INK}>
      <Cushion s={SMALL} wide={17} />
      <path d={outline(SMALL)} fill={WOOD} strokeWidth="3.8" />
      <path d="M44 168Q74 158 74 146Q82 100 74 40L58 48Q66 110 44 168Z" fill={GRAIN} stroke="none" />
      {[[-59, 82, 14], [-21, 99, 5], [21, 99, -5], [59, 82, -14]].map(([x, y, a]) => block(x, y, a))}
      <Straps s={SMALL} n={9} /><Woven s={SMALL} n={30} />
    </g>
  );
});

/** Rings that are waiting to be used, so that a touch never has to make new ones. */
const POOL = 6;
function Drum({ id, at, name, body }: { id: "big" | "small"; at: Place; name?: string; body: React.ReactNode }) {
  const { shape: s } = at, [sx, sy, rx, ry] = s.spot, plate = id === "big" ? 96 : 122;
  return (
    <g transform={`translate(${r1(at.x)} ${r1(at.y)}) scale(${r1(at.k * 100) / 100}) rotate(${s.tilt})`}>
      <g data-drum={id}>
        {body}
        <g data-skin={id} className="tb-skin">
          <ellipse rx={s.rx} ry={s.ry} fill={SALT} stroke={INK} strokeWidth="3.4" />
          <g data-give={id}>
            <ellipse className="tb-hide" rx={s.rx * 0.8} ry={s.ry * 0.8} fill={PEACH} stroke={INK} strokeWidth="2" />
            <ellipse cx={sx} cy={sy} rx={rx} ry={ry} fill={INK} /><ellipse cx={sx} cy={sy} rx={rx * 0.62} ry={ry * 0.62} fill="none" stroke={ROSE} strokeWidth="1.8" />
          </g>
          <g clipPath={`url(#tb-${id})`} fill="none" strokeWidth="4">{range(POOL).map((i) => <ellipse key={i} data-ripple={id} rx={s.rx} ry={s.ry} stroke={i % 2 ? INK : RED} vectorEffect="non-scaling-stroke" opacity="0" />)}</g>
        </g>
        {name && <g className="tb-name" transform={`translate(0 ${plate})`}><rect x={-(id === "big" ? 34 : 30)} y="-21" width={id === "big" ? 68 : 60} height="42" rx="9" fill={SALT} stroke={INK} strokeWidth="3.4" /><text dy=".35em" textAnchor="middle" fontSize="27" fontWeight="800" fill={INK}>{name}</text></g>}
      </g>
    </g>
  );
}

/** Rays and a round flower of cloth behind the drums, as on a matchbox. It turns to lamp light when the visitor has done it. */
const Back = memo(function Back({ l, lit }: { l: Layout; lit: boolean }) {
  const { w, h, middle: x, y, mat, k, line } = l, far = Math.hypot(w, h), n = 32, R = 196 * k, petals = 22;
  const ray = (i: number) => { const a = (i / n) * Math.PI * 2, b = ((i + 0.5) / n) * Math.PI * 2; return `M0 0L${r1(far * Math.cos(a))} ${r1(far * Math.sin(a))} ${r1(far * Math.cos(b))} ${r1(far * Math.sin(b))}Z`; };
  const flower = (r: number) => { const p = (i: number) => { const a = (i / petals) * Math.PI * 2; return `${r1(r * Math.cos(a))} ${r1(r * Math.sin(a))}`; }, q = r1((r * Math.PI) / petals); return `M${p(0)}${range(petals).map((i) => `A${q} ${q} 0 0 1 ${p(i + 1)}`).join("")}Z`; };
  return (
    <>
      <path d={`M-9-9H${w + 9}V${h + 9}H-9Z`} fill={lit ? "#a8472f" : TEAL} />
      <g transform={`translate(${r1(x)} ${r1(y)})`}><g className={lit ? "tb-turn" : undefined}><path d={range(n).map(ray).join("")} fill={lit ? "#8f3527" : RAY} />
        <path d={flower(R)} fill={lit ? LAMP : DEEP} stroke={INK} strokeWidth={line} />
        <circle r={r1(R * 0.9)} fill="none" stroke={lit ? RED : TEAL} strokeWidth={line * 1.6} />
        {range(petals).map((i) => { const a = ((i + 0.5) / petals) * Math.PI * 2; return <circle key={i} cx={r1(R * 0.99 * Math.cos(a))} cy={r1(R * 0.99 * Math.sin(a))} r={r1(line * 1.5)} fill={lit ? RED : PEACH} />; })}
      </g></g>
      {/* the mat, with a woven edge */}
      <path d={`M-9 ${r1(mat)}H${w + 9}V${h + 9}H-9Z`} fill={MAT} stroke={INK} strokeWidth={line} />
      <path d={`M-9 ${r1(mat + 9 * k)}H${w + 9}`} stroke={PEACH} strokeWidth={r1(9 * k)} /><path d={`M-9 ${r1(mat + 4.5 * k)}H${w + 9}M-9 ${r1(mat + 13.5 * k)}H${w + 9}`} stroke={INK} strokeWidth={line * 0.7} />
      <path d={`M0 ${r1(mat + 13 * k)}${range(Math.ceil(w / (18 * k)) + 1).map(() => `l${r1(9 * k)} ${r1(-8 * k)} ${r1(9 * k)} ${r1(8 * k)}`).join("")}`} fill="none" stroke={RED} strokeWidth={line} />
    </>
  );
});

const POSE: Partial<Record<Phase, Pose>> = { origin: "lamp", player: "show", show: "show", spoke: "clap", done: "wave" };
export default function Tabla({ ref, who, phase, lit, talking, label, names, named, onTouch }: PictureProps) {
  const root = useRef<HTMLDivElement>(null), next = useRef<Record<string, number>>({}), dark = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const [size, setSize] = useState(FIRST), l = useMemo(() => layoutFor(size.w, size.h, phase), [size, phase]);
  useLayoutEffect(() => {
    const el = root.current!, timers = dark.current;
    const measure = () => { const w = el.clientWidth, h = el.clientHeight; if (w > 0 && h > 0) setSize((s) => (s.w === w && s.h === h ? s : { w, h })); };
    measure(); el.dataset.ready = "yes";
    const watch = new ResizeObserver(measure); watch.observe(el);
    return () => { watch.disconnect(); Object.values(timers).forEach(clearTimeout); };
  }, []);

  /** From a point of the picture to a drum's own units. */
  const inside = (d: Place, x: number, y: number) => { const a = (-d.shape.tilt * Math.PI) / 180, u = (x - d.x) / d.k, v = (y - d.y) / d.k; return [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)]; };
  useImperativeHandle(ref, () => ({
    strike(part, at) {
      const el = root.current, id = part.startsWith("big") ? "big" : "small", s = l[id].shape, deep = part === "big" || part === "small";
      if (!el) return;
      const one = (what: string) => el.querySelector<SVGGElement>(`[data-${what}="${id}"]`)!;
      let [x, y] = at ? inside(l[id], at.x, at.y) : STRUCK[part];
      // A touch on the side of the drum shakes the skin from its edge.
      const far = Math.hypot(x / s.rx, y / s.ry); if (far > 0.94) { x *= 0.94 / far; y *= 0.94 / far; }
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, big = id === "big";
      const skin = one("skin"); skin.dataset.on = "yes"; clearTimeout(dark.current[id]); dark.current[id] = setTimeout(() => { delete skin.dataset.on; }, big ? 300 : 220);
      const i = (next.current[id] = ((next.current[id] ?? -2) + 2) % POOL);
      const ripples = el.querySelectorAll<SVGElement>(`[data-ripple="${id}"]`), rings = el.querySelectorAll<SVGElement>(`[data-ring="${id}"]`);
      [0, 1].forEach((j) => {
        const late = j * (big ? 95 : 60), wide = big ? (deep ? 2.5 : 1.7) : deep ? 2.1 : 2.9;
        ripples[i + j].animate(calm ? [{ opacity: 1, transform: `scale(${0.5 + j * 0.3})` }, { opacity: 0, transform: `scale(${0.5 + j * 0.3})` }]
          : [{ opacity: 1, transform: `translate(${x}px, ${y}px) scale(.08)` }, { opacity: 0, transform: `translate(${x * 0.4}px, ${y * 0.4}px) scale(1.25)` }], { duration: calm ? 450 : big ? 520 : 380, delay: late, easing: calm ? "linear" : "cubic-bezier(.2,.7,.4,1)", fill: "none" });
        rings[i + j].animate(calm ? [{ opacity: 0.9, transform: `scale(${1.3 + j * 0.3})` }, { opacity: 0, transform: `scale(${1.3 + j * 0.3})` }]
          : [{ opacity: 1, transform: "scale(.75)" }, { opacity: 0.9, offset: 0.5 }, { opacity: 0, transform: `scale(${wide})` }], { duration: calm ? 450 : big ? 780 : 560, delay: late, easing: calm ? "linear" : "cubic-bezier(.15,.65,.4,1)", fill: "none" });
      });
      if (calm) return;
      const give = one("give"), body = one("drum"), long = big ? 340 : 230, lean = (x / s.rx) * (big ? 2.2 : 3);
      give.animate([{ transform: "none" }, { transform: `translate(${x * 0.06}px, ${deep ? 9 : 4}px) scale(${deep ? 0.93 : 0.97})`, offset: 0.14 }, { transform: `translate(0, ${deep ? -4 : -2}px) scale(1.03)`, offset: 0.45 }, { transform: "none" }], { duration: long, easing: "ease-out" });
      body.animate([{ transform: "none" }, { transform: `translateY(${deep ? 5 : 2.5}px) rotate(${lean}deg) scale(1.02, .965)`, offset: 0.16 }, { transform: `translateY(-3px) rotate(${-lean * 0.4}deg) scale(.99, 1.02)`, offset: 0.5 }, { transform: "none" }], { duration: long + 60, easing: "ease-out" });
    },
  }));

  function press(id: "big" | "small", e: PointerEvent) {
    if (e.button !== 0) return;
    const box = root.current!.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top, s = l[id].shape, [u, v] = inside(l[id], x, y);
    onTouch(Math.hypot(u / s.rx, v / s.ry) < MIDDLE ? id : `${id}Edge`, { x, y });
  }
  const { guide } = l, note = { big: names.ge, small: names.na };
  const drum = (id: "big" | "small") => {
    const d = l[id], s = d.shape, half = Math.max(s.hx, s.bx + 12) + 3;
    return <button key={id} type="button" className="tb-touch" data-part={id} aria-label={named ? `${names[id]}: ${note[id]}` : names[id]} style={{ left: r1(d.x - half * d.k), top: r1(d.y - (s.hy + 5) * d.k), width: r1(half * 2 * d.k), height: r1((s.hy + 5 + s.base + 24) * d.k) }}
      onPointerDown={(e) => press(id, e)} onClick={(e) => { if (e.detail === 0) onTouch(id); }} onContextMenu={(e) => e.preventDefault()} />;
  };
  return (
    <div ref={root} className="tb-scene" data-strip={l.copying}>
      <svg viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label}>
        <defs>{(["big", "small"] as const).map((id) => <clipPath key={id} id={`tb-${id}`}><ellipse rx={l[id].shape.rx - 1.5} ry={l[id].shape.ry - 1.5} /></clipPath>)}</defs>
        <Back l={l} lit={lit} />
        <g fill="none" strokeWidth={l.phone ? 5 : 8}>{(["big", "small"] as const).map((id) => <g key={id} transform={`translate(${r1(l[id].x)} ${r1(l[id].y)}) scale(${r1(l.k * 100) / 100})`}>{range(POOL).map((i) => <circle key={i} data-ring={id} r={id === "big" ? 100 : 66} stroke={lit ? RED : id === "big" ? SEA : SALT} vectorEffect="non-scaling-stroke" opacity="0" />)}</g>)}</g>
        <g transform={`translate(${r1(guide.x)} ${r1(guide.y)}) scale(${r1(guide.k * 100) / 100})`}>{l.wide && <ellipse rx="27" ry="4" fill={INK} />}<g className="tb-guide"><Figure who={who} pose={lit && phase === "yours" ? "clap" : POSE[phase]} talking={talking} /></g></g>
        <g className={phase === "spoke" ? "tb-joy" : undefined}>
          <Drum id="big" at={l.big} name={named ? note.big : undefined} body={<BigBody />} />
          <Drum id="small" at={l.small} name={named ? note.small : undefined} body={<SmallBody />} />
        </g>
      </svg>
      {drum("big")}{drum("small")}
    </div>
  );
}
