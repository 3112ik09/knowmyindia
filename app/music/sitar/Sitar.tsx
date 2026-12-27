"use client";
// The sitar, as the player sees it: the gourd on the right, the long neck with its curved frets rising to the left.
// One unit is one screen pixel. The sitar is drawn level in its own units, with the middle of the gourd at 0 0, and then tilted.
import { memo, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import { HUM_AFTER, type SITAR_HZ } from "@/lib/music/sitar";
import Figure, { type Pose } from "../../guide/Figure";
import type { Phase, PictureProps } from "../game/types";
import "./sitar.css";

const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", LAMP = "#ffc83d", PEACH = "#ffd9a0";
const TEAL = "#1c7f79", RAY = "#187069", DEEP = "#0f5553", MAT = "#7a2146", PLUM = "#5c1a3c", ROSE = "#b8506a";
const FACE = "#c9713f", RIM = "#8f3a24", NECK = "#7d2a22", BRASS = "#f0b03f";

type Note = keyof typeof SITAR_HZ;
const NOTES: Note[] = ["sa", "ga", "pa"];
/** Each note has its own string and its own place on the neck. The longer the part that swings, the lower the note.
 *  `y`: the string. `fret`: where it is held. `from`, `to`: the part of the sitar that plays it. */
const PLACE: Record<Note, { y: number; fret: number; from: number; to: number; colour: string }> = {
  sa: { y: -1, fret: -262, from: -386, to: -219, colour: SEA },
  ga: { y: -10, fret: -177, from: -219, to: -121, colour: SALT },
  pa: { y: -19, fret: -94, from: -121, to: 82, colour: LAMP },
};
const NUT = -334, BRIDGE = 16, TAIL = 58, LOW = -18;
/** The thin strings, under the frets. Each goes to its own small peg on the side of the neck, and hums most with its own note. */
const THIN: { y: number; peg: number; with: Note }[] = [{ y: 22, peg: -128, with: "pa" }, { y: 17.5, peg: -172, with: "ga" }, { y: 13, peg: -216, with: "sa" }, { y: 8.5, peg: -260, with: "pa" }];
const FRETS = [-314, -288, -262, -240, -219, -198, -177, -157, -138, -120, -94];
const FIRST = { w: 1440, h: 620 };
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const r1 = (n: number) => Math.round(n * 10) / 10;

type Layout = ReturnType<typeof layoutFor>;
function layoutFor(w: number, h: number, phase: Phase) {
  const phone = w <= 700, wide = w > 1000, copying = ["speak", "show", "turn", "answer", "spoke", "yours"].includes(phase);
  const top = phone ? (phase === "waiting" ? 176 : 98) : wide ? 182 : 150, foot = (phone ? 8 : 26) + (copying ? (phone ? 56 : wide ? 84 : 78) : 0);
  // A narrow stage has more room upwards, so the neck rises more.
  const tilt = phone ? 27 : wide ? 15 : 24, a = (tilt * Math.PI) / 180, sin = Math.sin(a), cos = Math.cos(a), across = 398 * cos + 76, high = 340 * sin + 60 + 92;
  const k = Math.min((w * (phone ? 0.99 : wide ? 0.66 : 0.94)) / across, (h - top - foot) / high, 2.2), middle = wide ? w * 0.58 : w * 0.5, u = phone ? 1 : wide ? 1.7 : 1.4;
  const x = middle + (across / 2 - 76) * k, spare = h - top - foot - high * k, y = h - foot - spare * 0.3 - 92 * k, mat = y + 34 * k;
  // The guide stands under the neck. Its head stays below the strings.
  const gx = wide ? Math.max(130, x - 380 * cos * k - 40) : w * (phone ? 0.16 : 0.15), feet = wide ? h - 34 : h - foot - (phone ? 4 : 8), neck = y - ((x - gx) / cos) * sin + 46 * k;
  const guide = { x: gx, y: feet, k: wide ? Math.min(2.6, (h * 0.5) / 120) : Math.min(phone ? 1.4 : 2.2, (feet - neck) / 122) };
  return { w, h, phone, wide, copying, line: phone ? 2.4 : 3.6, x, y, k, u, tilt, sin, cos, mat, middle, guide };
}

/** A main string: still from the peg to the fret, and swinging from there to the bridge. */
const swinging = (n: Note, a: number, at: number, waves = 0) => {
  const { y, fret } = PLACE[n], peak = (at - fret) / (BRIDGE - fret), count = 16;
  return range(count + 1).map((i) => { const u = i / count, f = Math.sin((Math.PI / 2) * (u < peak ? u / peak : (1 - u) / (1 - peak))); return `${i ? "L" : "M"}${r1(fret + (BRIDGE - fret) * u)} ${r1(y + a * f + waves * f * Math.sin(u * 14))}`; }).join("");
};
const main = (n: Note, a = 0, at = -30, waves = 0) => `M${NUT} ${PLACE[n].y}${swinging(n, a, at, waves).replace("M", "L")}L${TAIL} ${r1(PLACE[n].y * 0.5)}`;
const thin = (i: number, a = 0, t = 0) => {
  const { y, peg } = THIN[i], from = peg + 12, count = 24, loops = 3 + i;
  return `M${peg} 27L${range(count + 1).map((j) => { const u = j / count; return `${r1(from + (LOW - from) * u)} ${r1(y + a * Math.sin(Math.PI * loops * u) * Math.cos(t * (52 + i * 7)))}`; }).join("L")}L${TAIL} ${r1(6 + (y - 6) * 0.5)}`;
};

/** A wooden peg, sticking out of the neck. */
const Peg = ({ x, y, a, s = 1 }: { x: number; y: number; a: number; s?: number }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}><path d="M-4 0V-13H4V0Z" fill={BRASS} /><path d="M-9-13Q-12-25-6-30Q0-34 6-30Q12-25 9-13Q0-9-9-13Z" fill={RIM} /><path d="M-3-16V-27M3-16V-27" fill="none" stroke={PEACH} strokeWidth="1.8" /></g>;
const Body = memo(function Body() {
  return (
    <g stroke={INK} strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round">
      {/* the second, smaller gourd is behind the neck */}
      <circle cx="-306" cy="6" r="42" fill={FACE} /><path d="M-338 22Q-318 44-290 41Q-268 34-266 14Q-282 34-304 34T-338 22Z" fill={RIM} stroke="none" /><path d="M-306-36V48M-324-32Q-338 6-324 44M-288-32Q-274 6-288 44" fill="none" strokeWidth="2" />
      <Peg x={-344} y={-26} a={-8} /><Peg x={-366} y={-20} a={-16} /><Peg x={-352} y={26} a={186} />
      {THIN.map((t) => <Peg key={t.peg} x={t.peg} y={27} a={180} s={0.56} />)}
      {/* the big gourd and its wooden face */}
      <path d="M-92-29Q-62-32-46-50A70 70 0 1 1-46 54Q-62 34-92 31Z" fill={RIM} />
      <path d="M-88-27Q-56-28-40-46A61 61 0 1 1-40 48Q-56 29-88 28Z" fill={FACE} strokeWidth="2.8" />
      <path d="M-34-42A54 54 0 1 1-34 44" fill="none" stroke={SALT} strokeWidth="3.4" strokeDasharray="1 7" />
      {/* carved leaves where the neck joins */}
      {[-1, 1].map((s) => <g key={s} transform={`scale(1 ${s})`}><path d="M-74 25Q-44 26-28 42Q-22 48-24 38Q-34 24-74 20Z" fill={RIM} strokeWidth="2.4" /><g transform="translate(10 42)" fill={SALT} stroke="none">{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} transform={`rotate(${r})`} cy="-6" rx="2.7" ry="4.6" />)}<circle r="2.6" fill={RED} /></g></g>)}
      <path d="M-62-27H-338Q-352-27-358-22L-384-17Q-394-10-388-1Q-394 8-384 17L-358 24Q-352 29-338 29H-62Z" fill={NECK} />
      <path d="M-336-22.5H-66M-336 25H-66" fill="none" stroke={SALT} strokeWidth="2.4" strokeDasharray="7 5" strokeLinecap="butt" />
      <path d="M-380-9Q-368-1-380 8" fill="none" stroke={BRASS} strokeWidth="3" />
      <rect x={NUT - 5} y="-25" width="8" height="52" rx="2" fill={SALT} strokeWidth="2.4" />
      <path d={`M${TAIL - 4}-14H${TAIL + 5}L${TAIL + 9} 2L${TAIL + 5} 18H${TAIL - 4}Z`} fill={BRASS} strokeWidth="2.8" />
      <rect x={LOW - 4} y="4" width="8" height="23" rx="2" fill={SALT} strokeWidth="2.4" />
    </g>
  );
});
const Frets = memo(function Frets() {
  const d = FRETS.map((x) => `M${x}-26Q${x + 8} 1 ${x} 28`).join("");
  return <g fill="none" strokeLinecap="round"><path d={d} stroke={INK} strokeWidth="7.4" /><path d={d} stroke={BRASS} strokeWidth="3.8" /></g>;
});
const Cushion = memo(function Cushion() {
  const stripes = range(13).map((i) => { const a = ((8 + i * 13.7) * Math.PI) / 180; return `M${r1(58 * Math.cos(a))} ${r1(68 + 11 * Math.sin(a))}L${r1(61 * Math.cos(a + 0.05))} ${r1(71 + 16 * Math.sin(a))}`; }).join("");
  return <g stroke={INK} strokeWidth="3.4"><ellipse cy="69" rx="63" ry="19" fill={RED} /><path d={stripes} stroke={PEACH} strokeWidth="5" /><ellipse cy="65" rx="52" ry="12" fill={PLUM} /></g>;
});

/** A room at evening: an arched window with the moon, two lamps, and a carpet. It turns to lamp light when the visitor has done it. */
const Back = memo(function Back({ l, lit }: { l: Layout; lit: boolean }) {
  const { w, h, mat, u, line, phone, wide, middle, y, k } = l, far = Math.hypot(w, h), n = 32;
  const c = lit ? { wall: "#a8472f", dado: "#8f3527", trim: PEACH, frame: "#c9603a", sky: LAMP, ray: "#f7b32c", town: "#d9763f" } : { wall: TEAL, dado: RAY, trim: "#3b9a8e", frame: "#2f9c92", sky: DEEP, ray: "#0d4c4d", town: "#1a6a66" };
  const ax = middle, half = phone ? w * 0.37 : wide ? w * 0.23 : w * 0.33, sill = mat - 26 * u, head = phone ? (h > 600 ? 200 : 66) : wide ? 34 : 120, spring = Math.min(head + half * 0.86, sill - 20 * u);
  // An arch of nine small curves, as in old palaces.
  const arch = (d: number) => {
    const H = half + d, rise = spring - head + d, p = (i: number) => { const a = Math.PI * (1 - i / 9); return [ax + H * Math.cos(a), spring - rise * Math.sin(a) ** 0.9]; };
    return `M${r1(ax - H)} ${r1(sill)}V${r1(spring)}${range(9).map((i) => { const [x1, y1] = p(i), [x2, y2] = p(i + 1), r = Math.hypot(x2 - x1, y2 - y1) * 0.58; return `A${r1(r)} ${r1(r)} 0 0 1 ${r1(x2)} ${r1(y2)}`; }).join("")}V${r1(sill)}Z`;
  };
  const ray = (i: number) => { const a = (i / n) * Math.PI * 2, b = ((i + 0.5) / n) * Math.PI * 2; return `M0 0L${r1(far * Math.cos(a))} ${r1(far * Math.sin(a))} ${r1(far * Math.cos(b))} ${r1(far * Math.sin(b))}Z`; };
  const mx = ax + half * (phone ? 0.36 : 0.56), my = spring - (spring - head) * (phone ? 0.22 : 0.42), mr = (phone ? 17 : 21) * u;
  const dome = (x: number, s: number) => `M${r1(x - 26 * s)} ${r1(sill)}v${-34 * s}h${6 * s}q${-9 * s} ${-26 * s} ${20 * s} ${-40 * s}q${29 * s} ${14 * s} ${20 * s} ${40 * s}h${6 * s}v${34 * s}Z`;
  const diya = (x: number, s: number) => <g key={x} transform={`translate(${r1(x)} ${r1(sill - 1)}) scale(${s})`} stroke={INK} strokeWidth={line / s} strokeLinejoin="round"><path d="M0-10Q-9-18 0-32Q9-18 0-10Z" fill={LAMP} className="st-flame" /><path d="M-17-11Q0-4 17-11Q14 0 0 0T-17-11Z" fill={RED} /></g>;
  const step = 44 * u, first = mat + 34 * u;
  return (
    <>
      <path d={`M-9-9H${w + 9}V${h + 9}H-9Z`} fill={c.wall} />
      {/* small flowers on the wall */}
      <g fill={c.dado}>{range(Math.ceil(w / (46 * u)) + 1).flatMap((i) => range(Math.max(0, Math.ceil(sill / (46 * u)))).map((j) => <path key={`${i} ${j}`} transform={`translate(${r1(i * 46 * u + (j % 2) * 23 * u)} ${r1(j * 46 * u + 12)}) scale(${u})`} d="M0-9Q4-4 9 0Q4 4 0 9Q-4 4-9 0Q-4-4 0-9Z" />))}</g>
      <clipPath id="st-window"><path d={arch(0)} /></clipPath>
      <path d={arch(13 * u)} fill={c.frame} stroke={INK} strokeWidth={line} /><path d={arch(0)} fill={c.sky} />
      <g clipPath="url(#st-window)">
        <g transform={`translate(${r1(ax)} ${r1(y - 70 * k)})`}><g className={lit ? "st-turn" : undefined}><path d={range(n).map(ray).join("")} fill={c.ray} /></g></g>
        {!lit && <>{[[-0.7, 0.75], [-0.42, 0.42], [-0.1, 0.7], [0.12, 0.28], [0.72, 0.9], [-0.62, 1.15]].map(([a, b]) => <path key={a} transform={`translate(${r1(ax + a * half)} ${r1(head + b * (spring - head))}) scale(${u})`} d="M0-5L1.3-1.3 5 0 1.3 1.3 0 5-1.3 1.3-5 0-1.3-1.3Z" fill={PEACH} />)}
          <path d={`M${r1(mx)} ${r1(my - mr)}a${mr} ${mr} 0 1 0 ${mr} ${mr}a${r1(mr * 0.78)} ${r1(mr * 0.78)} 0 0 1 ${-mr} ${-mr}Z`} fill={PEACH} stroke={INK} strokeWidth={line} strokeLinejoin="round" /></>}
        <path d={dome(ax - half * 0.55, u) + dome(ax + half * 0.72, 1.3 * u) + dome(ax + half * 0.1, 0.8 * u)} fill={c.town} stroke={INK} strokeWidth={line} strokeLinejoin="round" />
      </g>
      <path d={arch(0)} fill="none" stroke={INK} strokeWidth={line} />
      <path d={`M-9 ${r1(sill)}H${w + 9}V${h}H-9Z`} fill={c.dado} stroke={INK} strokeWidth={line} /><path d={`M-9 ${r1(sill + 7 * u)}H${w + 9}`} stroke={c.trim} strokeWidth={3 * u} />
      {(wide ? [w * 0.06, w * 0.945] : [w * 0.42]).map((x) => diya(x, u))}
      {/* the carpet */}
      <path d={`M-9 ${r1(mat)}H${w + 9}V${h + 9}H-9Z`} fill={MAT} stroke={INK} strokeWidth={line} />
      <path d={`M-9 ${r1(mat + 8 * u)}H${w + 9}`} stroke={PEACH} strokeWidth={7 * u} /><path d={`M-9 ${r1(mat + 4.5 * u)}H${w + 9}M-9 ${r1(mat + 11.5 * u)}H${w + 9}`} stroke={INK} strokeWidth={line * 0.7} />
      <path d={range(Math.ceil(w / (14 * u)) + 1).map((i) => `M${r1(i * 14 * u)} ${r1(mat + 5 * u)}v${6 * u}`).join("")} stroke={RED} strokeWidth={4 * u} />
      {range(Math.max(0, Math.ceil((h - first) / (26 * u))) + 1).flatMap((j) => range(Math.ceil(w / step) + 1).map((i) => <g key={`${i} ${j}`} transform={`translate(${r1(i * step + (j % 2) * (step / 2))} ${r1(first + j * 26 * u)}) scale(${u})`}><path d="M0-9L15 0 0 9-15 0Z" fill={PLUM} /><path d="M0-3.5L6 0 0 3.5-6 0Z" fill={j % 2 ? ROSE : "#9c3352"} /></g>))}
    </>
  );
});

const POOL = 6;
const POSE: Partial<Record<Phase, Pose>> = { origin: "lamp", player: "show", show: "show", spoke: "clap", done: "wave" };
export default function Sitar({ ref, who, phase, lit, talking, label, names, named, onTouch }: PictureProps) {
  const root = useRef<HTMLDivElement>(null), next = useRef(0), frame = useRef(0), plucked = useRef<Partial<Record<Note, { at: number; since: number }>>>({});
  const [size, setSize] = useState(FIRST), l = useMemo(() => layoutFor(size.w, size.h, phase), [size, phase]);
  useLayoutEffect(() => {
    const el = root.current!;
    const measure = () => { const w = el.clientWidth, h = el.clientHeight; if (w > 0 && h > 0) setSize((s) => (s.w === w && s.h === h ? s : { w, h })); };
    measure(); el.dataset.ready = "yes";
    const watch = new ResizeObserver(measure); watch.observe(el);
    return () => watch.disconnect();
  }, []);
  useEffect(() => () => { cancelAnimationFrame(frame.current); frame.current = 0; }, []);

  /** Swings the strings, straight on the page. The thin ones begin a moment later, by themselves. */
  function draw(now: number) {
    const el = root.current; if (!el) { frame.current = 0; return; }
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, hum = THIN.map(() => 0); let busy = false;
    for (const n of NOTES) {
      const p = plucked.current[n]; if (!p) continue;
      const t = Math.max(0, now - p.since) / 1000, over = t > 2.2, a = calm || over ? 0 : 7 * Math.exp(-t / 0.34), g = el.querySelector(`[data-string=${n}]`)!, blur = g.querySelector("[data-blur]")!;
      const d = main(n, a * Math.cos(t * 110), p.at, a * 0.25 * Math.sin(t * 70)); g.querySelectorAll("[data-wire]").forEach((w) => w.setAttribute("d", d));
      blur.setAttribute("d", a < 0.5 ? "" : `${swinging(n, a, p.at)}${swinging(n, -a, p.at).slice(1).split("L").reverse().map((q) => `L${q}`).join("")}Z`);
      if (t > 0.9) g.removeAttribute("data-on");
      const late = t - HUM_AFTER; if (late > 0 && !over) { const swell = (1 - Math.exp(-late / 0.13)) * Math.exp(-late / 0.75) * Math.min(1, (2.2 - t) * 3); THIN.forEach((s, i) => { hum[i] = Math.max(hum[i], swell * (s.with === n ? 1.25 : 0.6)); }); }
      if (over) delete plucked.current[n]; else busy = true;
    }
    THIN.forEach((_, i) => { const g = el.querySelector(`[data-thin="${i}"]`)!, d = thin(i, calm ? 0 : 3 * hum[i], now / 1000); g.querySelectorAll("path").forEach((p) => p.setAttribute("d", d)); g.querySelectorAll("[data-glow]").forEach((p) => p.setAttribute("opacity", `${Math.min(1, hum[i] * 1.3).toFixed(2)}`)); });
    frame.current = busy ? requestAnimationFrame(draw) : 0;
  }
  /** From a point of the picture to the sitar's own units, along the neck. */
  const inside = (x: number, y: number) => ((x - l.x) * l.cos + (y - l.y) * l.sin) / l.k;
  useImperativeHandle(ref, () => ({
    strike(part, at) {
      const el = root.current, n = part as Note; if (!el) return;
      const { fret, y, colour } = PLACE[n], x = r1(at ? Math.min(Math.max(inside(at.x, at.y), fret + 14), -4) : n === "pa" ? -36 : fret + 58), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      plucked.current[n] = { at: x, since: performance.now() }; el.querySelector(`[data-string=${n}]`)!.setAttribute("data-on", "yes");
      if (!frame.current) frame.current = requestAnimationFrame(draw);
      const rings = el.querySelectorAll<SVGElement>("[data-ring]"), i = (next.current = (next.current + 2) % POOL);
      // One ring from the finger, and a wide one from the thin strings.
      [0, 1].forEach((j) => { const r = rings[i + j], spot = j ? "translate(-90px, 16px)" : `translate(${x}px, ${y}px)`, end = j ? 2.9 : 1.6; r.setAttribute("stroke", j ? SEA : colour);
        r.animate(calm ? [{ opacity: 0.8, transform: `${spot} scale(${end * 0.6})` }, { opacity: 0, transform: `${spot} scale(${end * 0.6})` }] : [{ opacity: j ? 0.7 : 1, transform: `${spot} scale(${j ? 0.9 : 0.2})` }, { opacity: 0, transform: `${spot} scale(${end})` }], { duration: j ? 1000 : 520, delay: j * HUM_AFTER * 1000, easing: calm ? "linear" : "cubic-bezier(.15,.65,.4,1)", fill: "none" }); });
      if (!calm) el.querySelector(`[data-plate=${n}]`)?.animate([{ transform: "none" }, { transform: "scale(1.25)", offset: 0.2 }, { transform: "none" }], { duration: 320, easing: "ease-out" });
    },
  }));

  const { guide } = l, place = `translate(${r1(l.x)} ${r1(l.y)}) scale(${r1(l.k * 100) / 100})`;
  return (
    <div ref={root} className="st-scene" data-strip={l.copying}>
      <svg viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label}>
        <Back l={l} lit={lit} />
        <g transform={`${place} rotate(${l.tilt})`} fill="none" strokeWidth={l.phone ? 5 : 8}>{range(POOL).map((i) => <circle key={i} data-ring r="50" vectorEffect="non-scaling-stroke" opacity="0" />)}</g>
        <g transform={`translate(${r1(guide.x)} ${r1(guide.y)}) scale(${r1(guide.k * 100) / 100})`}><ellipse rx="27" ry="4" fill={INK} /><g className="st-guide"><Figure who={who} pose={lit && phase === "yours" ? "clap" : POSE[phase]} talking={talking} /></g></g>
        <g transform={place}><g className={phase === "spoke" ? "st-joy" : undefined}>
          <Cushion />
          <g transform={`rotate(${l.tilt})`}>
            <Body />
            <g fill="none" strokeLinejoin="round">{THIN.map((_, i) => <g key={i} data-thin={i}><path data-glow d={thin(i)} stroke={SEA} strokeWidth="7" strokeOpacity=".45" opacity="0" /><path d={thin(i)} stroke={INK} strokeWidth="3" /><path d={thin(i)} stroke={BRASS} strokeWidth="1.3" /><path data-glow d={thin(i)} stroke="#d9fff7" strokeWidth="2.2" opacity="0" /></g>)}</g>
            <Frets />
            <rect x={BRIDGE - 9} y="-28" width="18" height="40" rx="4" fill={SALT} stroke={INK} strokeWidth="3" />
            {NOTES.map((n) => <g key={n} data-string={n} className="st-string" fill="none" strokeLinejoin="round"><path data-blur fill={SALT} opacity=".55" /><path data-wire d={main(n)} stroke={INK} strokeWidth="5" /><path data-wire className="st-wire" d={main(n)} strokeWidth="2.4" /></g>)}
            {NOTES.map((n) => { const { fret, y, colour } = PLACE[n]; return (
              <g key={n}><path d={`M${fret} ${y}V-40`} stroke={INK} strokeWidth="3" strokeDasharray="1 5.5" strokeLinecap="round" /><circle cx={fret} cy={y} r="6" fill={colour} stroke={INK} strokeWidth="2.8" />
                <g transform={`translate(${fret} -52) rotate(${-l.tilt})`}><g data-plate={n} className="st-plate">{named
                  ? <><rect x="-29" y="-20" width="58" height="38" rx="9" fill={colour} stroke={INK} strokeWidth="3.4" /><text y="-1" dy=".35em" textAnchor="middle" fontSize="25" fontWeight="800" fill={INK}>{names[n]}</text></>
                  : <circle r="12" fill={colour} stroke={INK} strokeWidth="3.4" />}</g></g></g>
            ); })}
          </g>
        </g></g>
      </svg>
      <div className="st-places" style={{ left: r1(l.x), top: r1(l.y), transform: `rotate(${l.tilt}deg)` }}>
        {NOTES.map((n) => { const { from, to, fret } = PLACE[n]; return (
          <button key={n} type="button" className="st-touch" data-part={n} aria-label={names[n]} style={{ left: r1(from * l.k), top: r1(-78 * l.k), width: r1((to - from) * l.k), height: r1((n === "pa" ? 152 : 134) * l.k) }}
            onPointerDown={(e) => { if (e.button !== 0) return; const box = root.current!.getBoundingClientRect(); onTouch(n, { x: e.clientX - box.left, y: e.clientY - box.top }); }}
            onClick={(e) => { if (e.detail === 0) { const x = (fret + 58) * l.k; onTouch(n, { x: l.x + x * l.cos, y: l.y + x * l.sin }); } }} onContextMenu={(e) => e.preventDefault()} />); })}
      </div>
    </div>
  );
}
