"use client";
// The bansuri: one piece of bamboo, held to the side as a player does, so the mouth is on the right. Seen from the front, its holes go from low to high.
// One unit is one screen pixel. The flute is drawn in its own units, 390 wide, with its middle at 0 0.
import { memo, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { COVERED, HOLES, type Note } from "@/lib/music/bansuri";
import Figure, { type Pose } from "../../guide/Figure";
import type { Phase, PictureProps } from "../game/types";
import "./bansuri.css";

const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", LAMP = "#ffc83d", PEACH = "#ffd9a0", SKIN = "#a5643c", SKIN_LIGHT = "#c58a5a";
const BAMBOO = "#dfa64a", BRIGHT = "#f4cd7a", BROWN = "#b87a34", BORE = "#5a2a1f";
const FIRST = { w: 1440, h: 620 };
const range = (n: number) => Array.from({ length: n }, (_, i) => i), r1 = (n: number) => Math.round(n * 10) / 10;

/** Half the flute's thickness, its open end, its closed end, and the hole for the mouth. */
const THICK = 34, OPEN = -168, CLOSED = 205, MOUTH = 151, GAP = 42;
/** Finger holes, counted from the mouth. */
const hole = (i: number) => 88 - i * GAP;
const NOTES: { id: Note; colour: string }[] = [{ id: "sa", colour: SEA }, { id: "ga", colour: SALT }, { id: "pa", colour: LAMP }];
/** Where the air comes out: the first open hole, or the end when all are covered. */
const exit = (n: Note) => (COVERED[n] >= HOLES ? OPEN : hole(COVERED[n]));
/** The two holes that belong to a note: the last one it covers, and the one before. */
const middle = (n: Note) => (hole(COVERED[n] - 1) + hole(COVERED[n] - 2)) / 2;

type Layout = ReturnType<typeof layoutFor>;
function layoutFor(w: number, h: number, phase: Phase) {
  const phone = w <= 700, wide = w > 1000, copying = ["speak", "show", "turn", "answer", "spoke", "yours"].includes(phase), tilt = phone ? -5 : -6;
  // The title and the buttons are above. The discs, and then the visitor's own beads, lie on the river in front.
  const top = phone ? (phase === "waiting" ? 196 : 112) : wide ? 130 : 150, foot = (phone ? 6 : 24) + (copying ? (phone ? 58 : 88) : phone ? 20 : 30);
  const k = Math.min(w / 390, (w * (wide ? 0.64 : 0.96)) / 390, (h - top - foot) / 205, 2.4), x = wide ? w * 0.57 : w / 2, spare = h - top - foot - 205 * k;
  const y = top + spare * (phone ? 0.6 : 0.5) + (phone ? 108 : 100) * k, river = Math.min(h - 40, y + 62 * k);
  const a = (tilt * Math.PI) / 180, on = (u: number, v = 0) => ({ x: x + (u * Math.cos(a) - v * Math.sin(a)) * k, y: y + (u * Math.sin(a) + v * Math.cos(a)) * k });
  // On a phone the guide stands behind the flute, near the mouth hole.
  const back = on(MOUTH - 26, -THICK).y, gk = wide ? Math.min(2.5, (h * 0.46) / 120) : Math.max(0.5, Math.min(phone ? 1.5 : 2.2, (back - top - 4) / 74)), guide = wide ? { x: Math.max(120, on(OPEN).x - 150), y: h - 30, k: gk } : { x: on(MOUTH - 26).x, y: back + 44 * gk, k: gk };
  return { w, h, phone, wide, copying, tilt, x, y, k, on, river, guide, line: phone ? 2.4 : 3.6, sun: Math.min(phone ? w * 0.46 : 999, 150 * k) };
}

const LEAF = "M0 0Q10-9 40 0Q10 8 0 0Z";
/** A stem of living bamboo with its leaves. */
function Stem({ x, h, s, side, lit, line, id }: { x: number; h: number; s: number; side: 1 | -1; lit: boolean; line: number; id: number }) {
  const step = 78 * s, n = Math.ceil(h / step) + 1, green = lit ? "#6f8a3a" : "#2f9484", light = lit ? "#9db04a" : "#55b8a0";
  return (
    <g stroke={INK} strokeWidth={line} strokeLinejoin="round">
      {range(n).map((i) => <path key={i} d={`M${r1(x - 8 * s)} ${r1(h - i * step)}V${r1(h - (i + 1) * step + 3)}H${r1(x + 8 * s)}V${r1(h - i * step)}Z`} fill={green} />)}
      {range(n).map((i) => <path key={i} d={`M${r1(x - 10 * s)} ${r1(h - i * step)}H${r1(x + 10 * s)}`} strokeWidth={line * 2.4} strokeLinecap="round" />)}
      {range(n).filter((i) => (i + id) % 2 === 0).map((i) => <g key={i} transform={`translate(${r1(x + side * 8 * s)} ${r1(h - i * step - step * 0.1)}) scale(${side * s} ${s})`}><g data-leaves="" className="bs-leaves">{[-34, 4, 38].map((a, j) => <path key={a} transform={`rotate(${a}) scale(${j === 1 ? 1.25 : 1})`} d={LEAF} fill={j % 2 ? light : green} strokeWidth={line / s} />)}</g></g>)}
    </g>
  );
}
/** Evening at the river. It turns to lamp light when the visitor has done it. */
const Back = memo(function Back({ l, lit }: { l: Layout; lit: boolean }) {
  const { w, h, x, y, river, line, sun, phone, k } = l, far = Math.hypot(w, h), n = 28, s = phone ? 1 : 1.7, cy = y - 26 * k, rows = Math.max(2, Math.ceil((h - river) / (22 * s)));
  const ray = (i: number) => { const a = (i / n) * Math.PI * 2, b = ((i + 0.5) / n) * Math.PI * 2; return `M0 0L${r1(far * Math.cos(a))} ${r1(far * Math.sin(a))} ${r1(far * Math.cos(b))} ${r1(far * Math.sin(b))}Z`; };
  return (
    <>
      <path d={`M-9-9H${w + 9}V${h + 9}H-9Z`} fill={lit ? "#a8472f" : "#1c7f79"} />
      <g transform={`translate(${r1(x)} ${r1(cy)})`}><g className={lit ? "bs-turn" : undefined}><path d={range(n).map(ray).join("")} fill={lit ? "#8f3527" : "#187069"} /></g>
        <circle r={r1(sun)} fill={lit ? LAMP : "#0f5553"} stroke={INK} strokeWidth={line} /><circle r={r1(sun * 0.9)} fill="none" stroke={lit ? RED : "#1c7f79"} strokeWidth={line * 1.6} /></g>
      {/* hills on the other bank */}
      <path d={`M-9 ${r1(river)}V${r1(river - 44 * s)}Q${r1(w * 0.16)} ${r1(river - 92 * s)} ${r1(w * 0.36)} ${r1(river - 34 * s)}Q${r1(w * 0.6)} ${r1(river - 74 * s)} ${r1(w * 0.78)} ${r1(river - 36 * s)}Q${r1(w * 0.92)} ${r1(river - 78 * s)} ${w + 9} ${r1(river - 52 * s)}V${r1(river)}Z`} fill={lit ? "#7a2f2c" : "#0c4a4d"} stroke={INK} strokeWidth={line} />
      <path d={`M-9 ${r1(river)}H${w + 9}V${h + 9}H-9Z`} fill={lit ? "#7a2146" : "#155f6b"} stroke={INK} strokeWidth={line} />
      {range(rows).map((i) => <path key={i} d={`M${-20 - (i % 2) * 26 * s} ${r1(river + (12 + i * 21) * s)}${range(Math.ceil(w / (52 * s)) + 2).map(() => `q${13 * s}-${6 * s} ${26 * s} 0t${26 * s} 0`).join("")}`} fill="none" stroke={lit ? (i % 2 ? "#a8472f" : LAMP) : i % 2 ? "#1c7f79" : "#3fa8a4"} strokeWidth={line} strokeDasharray={`${46 * s} ${30 * s}`} strokeLinecap="round" />)}
      {phone ? <><Stem x={13} h={river} s={0.8} side={1} lit={lit} line={line} id={0} /><Stem x={w - 10} h={river} s={0.7} side={-1} lit={lit} line={line} id={1} /></>
        : <>{[[0.03, 1, 1], [0.075, 1.3, 0], [0.93, 1.3, 1], [0.975, 1, 0]].map(([f, z, id], i) => <Stem key={f} x={w * f} h={river} s={z} side={i < 2 ? 1 : -1} lit={lit} line={line} id={id} />)}</>}
    </>
  );
});

const Binding = ({ x, wide, colour }: { x: number; wide: number; colour: string }) => <><path d={`M${x} ${-THICK - 2.5}h${wide}Q${x + wide + 7} 0 ${x + wide} ${THICK + 2.5}h${-wide}Q${x + 7} 0 ${x} ${-THICK - 2.5}Z`} fill={colour} stroke={INK} strokeWidth="3" /><path d={range(Math.floor(wide / 5.5)).slice(1).map((i) => `M${x + i * 5.5} ${-THICK - 1}q7 ${THICK + 1} 0 ${THICK * 2 + 2}`).join("")} fill="none" stroke={INK} strokeWidth="1.400" /></>;
const Body = memo(function Body() {
  const shape = `M${OPEN} ${-THICK}H${CLOSED}Q${CLOSED + 9} 0 ${CLOSED} ${THICK}H${OPEN}Q${OPEN - 13} ${THICK} ${OPEN - 13} 0T${OPEN} ${-THICK}Z`;
  return (
    <g strokeLinejoin="round">
      {/* a thread with a tassel, tied to the open end */}
      <path d="M-147 30Q-151 56-143 70" fill="none" stroke={INK} strokeWidth="5" /><path d="M-147 30Q-151 56-143 70" fill="none" stroke={RED} strokeWidth="2" /><path d="M-149 70H-137L-133 94H-153Z" fill={RED} stroke={INK} strokeWidth="2.600" /><path d="M-146 78L-148 92M-143 78V92M-140 78L-138 92" stroke={INK} strokeWidth="1.300" /><circle cx="-143" cy="69" r="5" fill={LAMP} stroke={INK} strokeWidth="2.400" />
      <path d={shape} fill={BAMBOO} /><path d={`M${OPEN} ${-THICK}H${CLOSED}L${CLOSED + 5} -18H${OPEN - 10}Q${OPEN - 8} ${-THICK} ${OPEN} ${-THICK}Z`} fill={BRIGHT} /><path d={`M${OPEN - 9} 19H${CLOSED + 5}L${CLOSED} ${THICK}H${OPEN}Z`} fill={BROWN} />
      <path d="M-104-26H-40M-22-28H34M60-25H98M-92 26H-30M4 28H70M88 25H102" stroke={BROWN} strokeWidth="2.200" strokeLinecap="round" opacity=".7" />
      <path d={shape} fill="none" stroke={INK} strokeWidth="4" />
      <ellipse cx={OPEN - 1} rx="10" ry={THICK - 4} fill={PEACH} stroke={INK} strokeWidth="3" /><ellipse cx={OPEN - 1} rx="6.500" ry={THICK - 11} fill={BORE} stroke={INK} strokeWidth="2.400" />
      <Binding x={-151} wide={17} colour={RED} /><Binding x={108} wide={14} colour={RED} /><Binding x={176} wide={17} colour="#2f9484" />
      <ellipse cx={MOUTH} rx="16" ry="13" fill={BROWN} stroke={INK} strokeWidth="2" /><ellipse cx={MOUTH} cy="1" rx="13" ry="10" fill={INK} />
    </g>
  );
});

const POSE: Partial<Record<Phase, Pose>> = { origin: "lamp", player: "show", show: "show", spoke: "clap", done: "wave" };
/** How long the fingers stay down and the air flows, in ms. As long as the note. */
const FLOWS = 820;
export default function Bansuri({ ref, who, phase, lit, talking, label, names, named, onTouch }: PictureProps) {
  const root = useRef<HTMLDivElement>(null), running = useRef<Animation[]>([]), turns = useRef(0);
  const [size, setSize] = useState(FIRST), l = useMemo(() => layoutFor(size.w, size.h, phase), [size, phase]);
  useLayoutEffect(() => {
    const el = root.current!;
    const measure = () => { const w = el.clientWidth, h = el.clientHeight; if (w > 0 && h > 0) setSize((s) => (s.w === w && s.h === h ? s : { w, h })); };
    measure(); el.dataset.ready = "yes";
    const watch = new ResizeObserver(measure); watch.observe(el);
    return () => { watch.disconnect(); running.current.forEach((a) => a.cancel()); };
  }, []);

  useImperativeHandle(ref, () => ({
    strike(part) {
      const el = root.current, note = part as Note; if (!el || !(note in COVERED)) return;
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, all = (what: string) => el.querySelectorAll<SVGElement>(`[data-${what}]`);
      // One breath: the last note ends here.
      running.current.forEach((a) => a.cancel()); running.current = [];
      const run = (e: Element | null, frames: Keyframe[], o: KeyframeAnimationOptions) => { if (e) running.current.push(e.animate(frames, { fill: "backwards", ...o })); };
      const shown: Keyframe[] = [{ opacity: 1 }, { opacity: 1, offset: 0.82 }, { opacity: 0 }];
      // A finger lands on every hole up to this one, all together, and they lift when the note is over.
      all("finger").forEach((f, i) => { if (i < COVERED[note]) run(f, calm ? shown : [{ opacity: 1, transform: "translateY(-22px) scale(1.15)" }, { opacity: 1, transform: "translateY(0) scale(1.06, .94)", offset: 0.07 }, { opacity: 1, transform: "none", offset: 0.14 }, { opacity: 1, transform: "none", offset: 0.84 }, { opacity: 0, transform: "translateY(-16px) scale(1.1)" }], { duration: FLOWS, easing: "ease-out" }); });
      run(el.querySelector(`[data-air="${note}"]`), shown, { duration: FLOWS });
      if (!calm) el.querySelectorAll(`[data-air="${note}"] [data-stream]`).forEach((s) => run(s, [{ strokeDashoffset: "0" }, { strokeDashoffset: "-160" }], { duration: FLOWS }));
      run(el.querySelector(`[data-puff="${note}"]`), calm ? shown : [{ opacity: 0, transform: "translateY(12px) scale(.4)" }, { opacity: 1, transform: "none", offset: 0.28 }, { opacity: 1, transform: "translateY(-6px) scale(1.05)", offset: 0.75 }, { opacity: 0, transform: "translateY(-16px) scale(1.12)" }], { duration: FLOWS, easing: "ease-out" });
      all("breath").forEach((b) => run(b, calm ? shown : [{ opacity: 1, transform: "translate(14px, -10px)" }, { opacity: 1, transform: "none", offset: 0.4 }, { opacity: 0, transform: "translate(-6px, 4px)" }], { duration: FLOWS * 0.8, easing: "ease-out" }));
      el.querySelectorAll(`[data-ring="${note}"]`).forEach((c, i) => run(c, calm ? [{ opacity: 0.9, transform: `scale(${1.5 + i * 0.5})` }, { opacity: 0, transform: `scale(${1.5 + i * 0.5})` }] : [{ opacity: 1, transform: "scale(.4)" }, { opacity: 0, transform: `scale(${3.4 - i * 0.6})` }], { duration: 700, delay: i * 130, easing: "cubic-bezier(.15,.65,.4,1)", fill: "none" }));
      if (calm) return;
      const way = turns.current++ % 2 ? 1 : -1;
      all("leaves").forEach((e, i) => run(e, [{ transform: "none" }, { transform: `rotate(${way * (7 + (i % 3) * 3)}deg)`, offset: 0.25 }, { transform: `rotate(${-way * 4}deg)`, offset: 0.6 }, { transform: "none" }], { duration: 900, easing: "ease-in-out" }));
      run(el.querySelector("[data-flute]"), [{ transform: "none" }, { transform: "translateY(3px)", offset: 0.2 }, { transform: "none" }], { duration: 260, easing: "ease-out" });
    },
  }));

  const press = (id: Note, e: PointerEvent) => { if (e.button !== 0) return; const box = root.current!.getBoundingClientRect(); onTouch(id, { x: e.clientX - box.left, y: e.clientY - box.top }); };
  const { k, on, guide } = l, bore = 15, wide = GAP * 2 * k;
  return (
    <div ref={root} className="bs-scene">
      <svg viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label}>
        <Back l={l} lit={lit} />
        {/* the bank where the guide stands */}
        {l.wide && <g stroke={INK} strokeWidth={l.line} strokeLinejoin="round"><path d={`M-9 ${r1(guide.y - 34)}Q${r1(guide.x * 0.7)} ${r1(guide.y - 40)} ${r1(guide.x + 74)} ${r1(guide.y - 16)}Q${r1(guide.x + 150)} ${r1(guide.y + 4)} ${r1(guide.x + 170)} ${l.h + 9}H-9Z`} fill={lit ? "#6f8a3a" : "#2f9484"} /><path d={`M-9 ${r1(guide.y + 14)}Q${r1(guide.x)} ${r1(guide.y + 6)} ${r1(guide.x + 160)} ${l.h + 9}H-9Z`} fill={BROWN} />
          {[-0.62, -0.45, 0.42, 0.62].map((f, i) => <path key={f} d={`M${r1(guide.x + f * 170)} ${r1(guide.y - 14 + (f > 0 ? 6 : 0))}q-8-16-14-24M${r1(guide.x + f * 170)} ${r1(guide.y - 14 + (f > 0 ? 6 : 0))}q0-20 ${i % 2 ? 3 : -2}-34M${r1(guide.x + f * 170)} ${r1(guide.y - 14 + (f > 0 ? 6 : 0))}q7-14 14-20`} fill="none" strokeLinecap="round" />)}</g>}
        <g transform={`translate(${r1(guide.x)} ${r1(guide.y)}) scale(${r1(guide.k * 100) / 100})`}>{l.wide && <ellipse rx="27" ry="4" fill={INK} />}<Figure who={who} pose={lit && phase === "yours" ? "clap" : POSE[phase]} talking={talking} /></g>
        <g transform={`translate(${r1(l.x)} ${r1(l.y)}) scale(${r1(k * 1000) / 1000}) rotate(${l.tilt})`}><g data-flute=""><g className={phase === "spoke" ? "bs-joy" : undefined}>
          {NOTES.map(({ id, colour }) => <g key={id} transform={`translate(${exit(id)} 0)`} fill="none" strokeWidth="5">{[0, 1].map((i) => <circle key={i} data-ring={id} r="26" stroke={lit ? RED : colour} opacity="0" />)}</g>)}
          <Body />
          {range(HOLES).map((i) => <g key={i} transform={`translate(${hole(i)} 0)`}><ellipse className="bs-ask" style={{ animationDelay: `${(HOLES - 1 - i) * 0.13}s` }} rx="17.500" ry="16.500" fill={LAMP} stroke={INK} strokeWidth="2" opacity="0" /><ellipse rx="14.500" ry="13.500" fill={BROWN} stroke={INK} strokeWidth="2" /><ellipse cy="1" rx="11.500" ry="10.500" fill={INK} /></g>)}
          {/* the air inside, from the mouth to where it comes out */}
          {NOTES.map(({ id, colour }) => { const from = MOUTH, to = exit(id); return (
            <g key={id} data-air={id} opacity="0">
              <path d={`M${from + 4} 0H${to}`} fill="none" stroke={INK} strokeWidth={bore * 2 + 6} strokeLinecap="round" /><path d={`M${from + 4} 0H${to}`} fill="none" stroke={BORE} strokeWidth={bore * 2} strokeLinecap="round" />
              {[-7, 0, 7].map((y, i) => <path key={y} data-stream="" d={`M${from} ${y}H${to}`} fill="none" stroke={i === 1 ? SALT : colour} strokeWidth="4" strokeLinecap="round" strokeDasharray={i === 1 ? "22 18" : "13 27"} />)}
              {id !== "sa" && <ellipse cx={to} rx="15" ry="14" fill={colour} stroke={INK} strokeWidth="3" />}
            </g>); })}
          {/* the fingers */}
          {range(HOLES).map((i) => <g key={i} transform={`translate(${hole(i)} 0)`}><g data-finger="" opacity="0" className="bs-finger"><path d="M-15.500 2V-58Q-15.500-68 0-68T15.500-58V2Q15.500 18 0 18T-15.500 2Z" fill={SKIN} stroke={INK} strokeWidth="3" /><path d="M-9.500 3Q-9.500-7 0-7T9.500 3Q9.500 13 0 13T-9.500 3Z" fill={SKIN_LIGHT} stroke={INK} strokeWidth="1.600" /><path d="M-8-29Q0-26 8-29M-7-35Q0-32.500 7-35" fill="none" stroke={INK} strokeWidth="1.600" strokeLinecap="round" /></g></g>)}
          {/* the breath goes in on the right, and comes out as a curl */}
          <path data-breath="" opacity="0" d="M190-62Q176-54 164-26M174-70Q160-52 153-26M207-50Q188-42 173-20" fill="none" stroke={SALT} strokeWidth="5" strokeLinecap="round" />
          {NOTES.map(({ id, colour }) => <g key={id} transform={id === "sa" ? `translate(${exit(id) - 4} -34)` : `translate(${exit(id)} -14)`}><g data-puff={id} opacity="0" className="bs-puff" fill="none" strokeLinecap="round">{[INK, colour].map((c, i) => <path key={c} d="M0 0Q-9-22 1-38T-2-70Q-15-77-17-66M10-6Q3-22 12-36T14-58Q24-68 29-58M-11-8Q-17-20-11-30" stroke={c} strokeWidth={i ? 5 : 10} />)}</g></g>)}
        </g></g></g>
        {named && NOTES.map(({ id, colour }) => { const p = on(middle(id), THICK + 23), s = Math.min(k, 1.5); return <g key={id} className="bs-name" transform={`translate(${r1(p.x)} ${r1(p.y)}) scale(${r1(s * 100) / 100})`}><path d="M0-30V-12" stroke={INK} strokeWidth="4" /><rect x="-29" y="-16" width="58" height="34" rx="8" fill={colour} stroke={INK} strokeWidth="3" /><text y="1" dy=".35em" textAnchor="middle" fontSize="22" fontWeight="800" fill={INK}>{names[id]}</text></g>; })}
      </svg>
      {NOTES.map(({ id }) => { const p = on(middle(id)); return <button key={id} type="button" className="bs-touch" data-part={id} aria-label={names[id]} style={{ left: r1(p.x - wide / 2), top: r1(p.y - 68 * k), width: r1(wide), height: r1(150 * k) }}
        onPointerDown={(e) => press(id, e)} onClick={(e) => { if (e.detail === 0) onTouch(id); }} onContextMenu={(e) => e.preventDefault()} />; })}
    </div>
  );
}
