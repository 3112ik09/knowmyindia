"use client";
// The shehnai at a wedding, at night: a gateway with banana plants, marigold strings and hanging lamps. The pipe lies with its bell at the left and its reed at the right, so its notes go from low to high.
// One unit is one screen pixel. The shehnai is drawn level in its own units, about 400 long, and then tilted.
import { memo, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import { COVERED, HOLES, type Note } from "@/lib/music/shehnai";
import Figure, { type Pose } from "../../guide/Figure";
import type { Phase, PictureProps } from "../game/types";
import "./shehnai.css";

const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", LAMP = "#ffc83d", PEACH = "#ffd9a0", SKIN = "#a5643c", SKIN_LIGHT = "#c58a5a";
const WOOD = "#7a3626", WOOD_LIGHT = "#a4552f", WOOD_DARK = "#592420", BRASS = "#f0b03f", BRASS_LIGHT = "#ffd766", BRASS_DARK = "#c07f2c", MARIGOLD = "#f28a2e", LEAF = "#2f8f55", LEAF_LIGHT = "#6bb35a";
const FIRST = { w: 1440, h: 620 };
const range = (n: number) => Array.from({ length: n }, (_, i) => i), r1 = (n: number) => Math.round(n * 10) / 10;

/** The bell's edge and half its height, and the way from one hole to the next. */
const BELL = -176, WIDE = 55, GAP = 31;
/** Finger holes, counted from the reed. */
const hole = (i: number) => 106 - i * GAP;
/** Half the thickness of the wood: slim at the reed, thicker at the bell. */
const thick = (x: number) => 14 + ((142 - x) / 250) * 10;
const NOTES: { id: Note; colour: string }[] = [{ id: "sa", colour: SEA }, { id: "ga", colour: SALT }, { id: "pa", colour: LAMP }];
/** The two holes that belong to a note: the last one it covers, and the one before. */
const middle = (n: Note) => (hole(COVERED[n] - 1) + hole(COVERED[n] - 2)) / 2;

type Layout = ReturnType<typeof layoutFor>;
function layoutFor(w: number, h: number, phase: Phase) {
  const phone = w <= 700, wide = w > 1000, copying = ["speak", "show", "turn", "answer", "spoke", "yours"].includes(phase), tilt = phone ? -14 : -12;
  // The title and the buttons are above. The discs, and then the visitor's own beads, lie on the carpet in front.
  const top = phone ? (phase === "waiting" ? 190 : 112) : wide ? 118 : 150, foot = (phone ? 6 : 24) + (copying ? (phone ? 56 : 84) : phone ? 14 : 20);
  const k = Math.min((w * (wide ? 0.6 : phone ? 0.95 : 0.9)) / 392, (h - top - foot) / 214, 2.2), x = wide ? w * 0.55 : w / 2 - (phone ? 4 : 0), spare = h - top - foot - 214 * k, y = top + spare * 0.55 + 116 * k;
  const a = (tilt * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a), on = (u: number, v = 0) => ({ x: x + (u * cos - v * sin) * k, y: y + (u * sin + v * cos) * k });
  // The guide stands on the carpet, under the end with the reed.
  const gx = phone ? w - 34 : Math.min(w - 90, on(205).x + (wide ? 50 : -20)), feet = h - (phone ? (copying ? 58 : 8) : 28), guide = { x: gx, y: feet, k: Math.min(wide ? 2.5 : phone ? 1.35 : 1.9, (feet - on(phone ? 160 : 175, 16).y - 6) / 122) };
  const u = phone ? 1 : 1.7, floor = Math.min(h - (phone ? 52 : 110), y + 34 * k), beam = phone ? 106 : wide ? 74 : 150;
  return { w, h, phone, wide, copying, tilt, x, y, k, on, guide, u, floor, beam, line: phone ? 2.4 : 3.6 };
}

/** A string of marigolds, from 0 0 downwards. */
const Garland = ({ many }: { many: number }) => <><path d={`M0-6V${many * 8}`} stroke={INK} strokeWidth="2" />{range(many).map((i) => <g key={i} transform={`translate(0 ${4 + i * 8})`}><circle r="5.200" fill={i % 4 === 3 ? RED : i % 2 ? MARIGOLD : LAMP} stroke={INK} strokeWidth="1.900" /><path d="M-2-.5q2-2.400 4 0" fill="none" stroke={INK} strokeWidth="1" /></g>)}<path d={`M0 ${many * 8 + 1}Q-6 ${many * 8 + 7} 0 ${many * 8 + 16}Q6 ${many * 8 + 7} 0 ${many * 8 + 1}Z`} fill={LEAF} stroke={INK} strokeWidth="1.900" /></>;
/** A small brass oil lamp on a chain. */
const HangingLamp = ({ long }: { long: number }) => (
  <><path d={`M0-6V${long}M0 ${long}L-9 ${long + 14}M0 ${long}L9 ${long + 14}`} fill="none" stroke={BRASS} strokeWidth="2" />
    <g transform={`translate(0 ${long + 14})`}><g className="sh-fire"><circle cy="-6" r="15" fill={LAMP} opacity=".35" /><circle cy="-6" r="10" fill={LAMP} opacity=".45" /><g className="sh-flame"><path d="M0 2Q-7-4 0-16Q7-4 0 2Z" fill={SALT} stroke={RED} strokeWidth="2.400" strokeLinejoin="round" /></g></g><path d="M-12 0H12Q9 9 3 9L0 14-3 9Q-9 9-12 0Z" fill={BRASS} stroke={INK} strokeWidth="2.200" strokeLinejoin="round" /></g></>
);
/** A banana plant, tied to the post of the gateway. */
const Banana = ({ x, y, h, s, side }: { x: number; y: number; h: number; s: number; side: 1 | -1 }) => (
  <g transform={`translate(${r1(x)} ${r1(y)}) scale(${side * s} ${s})`} stroke={INK} strokeWidth="2.600" strokeLinejoin="round" strokeLinecap="round">
    <path d={`M-12 0Q-8 ${r1(-h / s / 2)} -7 ${r1(-h / s + 34)}H8Q9 ${r1(-h / s / 2)} 14 0Z`} fill={LEAF_LIGHT} /><path d={`M1-4V${r1(-h / s + 40)}`} fill="none" strokeWidth="1.600" />
    <g transform={`translate(0 ${r1(-h / s + 36)})`}>{[[-72, 1.2], [-32, 1.5], [8, 1.35], [46, 1.6], [88, 1.45], [126, 1.1]].map(([a, z], i) => <g key={a} transform={`rotate(${a}) scale(${z})`}><path d="M0 0Q-5-8-13-20-17-44 0-70 17-48 14-22 5-8 0 0Z" fill={i % 2 ? LEAF : LEAF_LIGHT} /><path d="M0 0V-62M0-16l-10-7M0-29l-11-7M0-42l-9-7M0-20l10-7M0-33l11-7M0-46l8-6" fill="none" strokeWidth="1.500" /></g>)}</g>
  </g>
);

/** The gateway at night. It turns to lamp light when the visitor has done it. */
const Back = memo(function Back({ l, lit }: { l: Layout; lit: boolean }) {
  const { w, h, u, floor, beam, line, x, y, k, phone, wide } = l, far = Math.hypot(w, h), n = 30, c = lit ? { sky: "#a8472f", ray: "#c05a34", cloth: "#7a2146", carpet: "#7a2146", dot: LAMP } : { sky: "#27224f", ray: "#2e2a5e", cloth: "#7a2146", carpet: "#5c1a3c", dot: "#9c3352" };
  const slots = phone ? 13 : wide ? 21 : 15, at = (i: number) => ((i + 0.5) / slots) * w, post = phone ? 9 : wide ? w * 0.03 : 18, wave = w / (phone ? 7 : 13);
  const ray = (i: number) => { const a = (i / n) * Math.PI * 2, b = ((i + 0.5) / n) * Math.PI * 2; return `M0 0L${r1(far * Math.cos(a))} ${r1(far * Math.sin(a))} ${r1(far * Math.cos(b))} ${r1(far * Math.sin(b))}Z`; };
  return (
    <>
      <path d={`M-9-9H${w + 9}V${h + 9}H-9Z`} fill={c.sky} />
      <g transform={`translate(${r1(x)} ${r1(y - 20 * k)})`}><g className={lit ? "sh-turn" : undefined}><path d={range(n).map(ray).join("")} fill={c.ray} /></g></g>
      {!lit && <path d={range(phone ? 16 : 34).map((i) => { const sx = ((i * 0.618 + 0.09) % 1) * w, sy = beam + ((i * 0.377 + 0.2) % 1) * (floor - beam), s = (i % 3 ? 2.2 : 3.6) * u; return `M${r1(sx)} ${r1(sy - s)}L${r1(sx + s * 0.28)} ${r1(sy - s * 0.28)} ${r1(sx + s)} ${r1(sy)} ${r1(sx + s * 0.28)} ${r1(sy + s * 0.28)} ${r1(sx)} ${r1(sy + s)} ${r1(sx - s * 0.28)} ${r1(sy + s * 0.28)} ${r1(sx - s)} ${r1(sy)} ${r1(sx - s * 0.28)} ${r1(sy - s * 0.28)}Z`; }).join("")} fill={PEACH} />}
      {/* the carpet */}
      <path d={`M-9 ${r1(floor)}H${w + 9}V${h + 9}H-9Z`} fill={c.carpet} stroke={INK} strokeWidth={line} /><path d={`M-9 ${r1(floor + 8 * u)}H${w + 9}`} stroke={PEACH} strokeWidth={6 * u} /><path d={range(Math.ceil(w / (13 * u)) + 1).map((i) => `M${r1(i * 13 * u)} ${r1(floor + 5 * u)}v${6 * u}`).join("")} stroke={RED} strokeWidth={4 * u} />
      {range(Math.max(1, Math.ceil((h - floor) / (24 * u)))).flatMap((j) => range(Math.ceil(w / (40 * u)) + 1).map((i) => <path key={`${i} ${j}`} transform={`translate(${r1((i + (j % 2) / 2) * 40 * u)} ${r1(floor + (28 + j * 22) * u)}) scale(${u})`} d="M0-6Q3-3 9 0Q3 3 0 6Q-3 3-9 0Q-3-3 0-6Z" fill={c.dot} />))}
      {/* posts wound with cloth, and a banana plant at each */}
      {[post, w - post].map((px, s) => <g key={s} stroke={INK} strokeWidth={line} strokeLinejoin="round"><path d={`M${r1(px - 6 * u)} ${r1(floor + 5 * u)}V${beam}H${r1(px + 6 * u)}V${r1(floor + 5 * u)}Z`} fill={RED} /><path d={range(Math.ceil((floor - beam) / (22 * u))).map((i) => `M${r1(px - 6 * u)} ${r1(beam + (i * 22 + 14) * u)}L${r1(px + 6 * u)} ${r1(beam + (i * 22 + 5) * u)}`).join("")} stroke={LAMP} strokeWidth={4 * u} /></g>)}
      <Banana x={post + 10 * u} y={floor + 6 * u} h={Math.min(floor - beam - 16 * u, 170 * u)} s={(phone ? 0.62 : 1.5)} side={1} /><Banana x={w - post - 10 * u} y={floor + 6 * u} h={Math.min(floor - beam - 16 * u, 170 * u)} s={(phone ? 0.62 : 1.5)} side={-1} />
      {/* what hangs from the beam: marigolds and lamps, one after the other */}
      {range(slots).map((i) => { const t = Math.abs((i + 0.5) / slots - 0.5) * 2, long = i % 2 ? 9 + t * 14 + (i % 4 === 1 ? 9 : 0) : 0; return (
        <g key={i} transform={`translate(${r1(at(i))} ${r1(beam + 9 * u)}) scale(${u})`}><g data-sway={i} style={{ transformOrigin: "0 0" }}><g className="sh-idle" style={{ transformOrigin: "0 0", animationDelay: `${-(i * 0.7) % 3.4}s` }}>{i % 2 ? <g data-lamp="" className="sh-lamp"><HangingLamp long={long} /></g> : <Garland many={Math.round(3 + t * 4 + (i % 4 ? 0 : 1))} />}</g></g></g>); })}
      {/* the beam, with a scalloped cloth and mango leaves */}
      <path d={`M-9 ${r1(beam - 9 * u)}H${w + 9}V${r1(beam + 5 * u)}${range(Math.ceil(w / wave) + 1).map((i) => `Q${r1(w + 9 - (i + 0.5) * wave)} ${r1(beam + 21 * u)} ${r1(w + 9 - (i + 1) * wave)} ${r1(beam + 5 * u)}`).join("")}Z`} fill={c.cloth} stroke={INK} strokeWidth={line} strokeLinejoin="round" />
      <path d={`M-9 ${r1(beam - 9 * u)}H${w + 9}V${beam}H-9Z`} fill={BRASS} stroke={INK} strokeWidth={line} /><path d={`M0 ${r1(beam - 4.5 * u)}H${w}`} stroke={RED} strokeWidth={3 * u} strokeDasharray={`${3 * u} ${6 * u}`} />
    </>
  );
});

const Pipe = memo(function Pipe() {
  const a = -112, b = 142, ta = thick(a), tb = thick(b), wood = `M${a} ${-ta}L${b} ${-tb}V${tb}L${a} ${ta}Z`, bell = `M${BELL} ${-WIDE}Q-158-27-108-${ta}V${ta}Q-158 27 ${BELL} ${WIDE}Z`;
  return (
    <g stroke={INK} strokeWidth="3.600" strokeLinejoin="round" strokeLinecap="round">
      {/* a thread from the neck, with a spare reed and a needle to clean the reed */}
      <path d="M146 4Q134 14 129 27M146 4Q143 14 142 24" fill="none" strokeWidth="4.600" /><path d="M146 4Q134 14 129 27M146 4Q143 14 142 24" fill="none" stroke={RED} strokeWidth="1.800" /><path d="M126 26L132 28 131 43 119 39Z" fill={PEACH} strokeWidth="2.200" /><path d="M142 24L139 43" strokeWidth="5" /><path d="M142 25L139 42" stroke={SALT} strokeWidth="2" />
      {/* the thin neck, the round disc for the lips, and the reed */}
      <path d="M140-5L180-3.500V3.500L140 5Z" fill={BRASS} strokeWidth="2.800" /><path d="M178-3.500L200-9.500Q205 0 200 9.500L178 3.500Z" fill={PEACH} strokeWidth="2.800" /><path d="M184-2.500L200-5M184 0H202M184 2.500L200 5" strokeWidth="1.200" /><path d="M179-4v8" stroke={RED} strokeWidth="3" /><ellipse cx="164" rx="6" ry="21" fill={SALT} strokeWidth="3" /><ellipse cx="162.500" rx="2.500" ry="14" fill={PEACH} strokeWidth="1.400" />
      <path d={wood} fill={WOOD} /><path d={`M${a} ${-ta + 1}L${b} ${-tb + 1}V${-tb + 6}L${a} ${-ta + 8}Z`} fill={WOOD_LIGHT} stroke="none" /><path d={`M${a} ${ta - 7}L${b} ${tb - 5}V${tb - 1}L${a} ${ta - 1}Z`} fill={WOOD_DARK} stroke="none" /><path d={wood} fill="none" />
      <path d={`M130 ${-thick(130) - 2}H143V${thick(130) + 2}H130Z`} fill={BRASS} /><path d="M136.500-13V13" strokeWidth="1.600" />
      {/* the flared bell */}
      <path d={bell} fill={BRASS} /><path d={`M-172-44Q-154-20-110-17V-10Q-150-12-172-30Z`} fill={BRASS_LIGHT} stroke="none" /><path d={`M-172 32Q-150 15-110 13V${ta - 1}Q-154 27-172 46Z`} fill={BRASS_DARK} stroke="none" /><path d={bell} fill="none" />
      <path d={`M-118 ${-ta - 4}H-106V${ta + 4}H-118Z`} fill={BRASS} /><path d="M-112-24V24" strokeWidth="1.600" /><path d="M-146-29Q-140 0-146 29" fill="none" strokeWidth="1.800" />
      <ellipse cx={BELL} rx="16" ry={WIDE} fill={BRASS_LIGHT} /><ellipse cx={BELL - 1} rx="11" ry={WIDE - 9} fill={WOOD_DARK} strokeWidth="2.600" />
    </g>
  );
});
/** A hand over some holes, seen from outside. The fingers spread out from the knuckles, and each has its own hole. `from`: its first hole. */
const Hand = ({ from, many }: { from: number; many: number }) => {
  const mid = hole(from + (many - 1) / 2), knuckle = (i: number) => mid + (hole(from + i) - mid) * 0.66, half = ((many - 1) / 2) * GAP * 0.66 + 10.5, wrist = Math.min(half - 5, 25);
  return (
    <g data-hand="" opacity="0" stroke={INK} strokeWidth="2.800" strokeLinejoin="round" strokeLinecap="round">
      {range(many).map((i) => <g key={i} transform={`translate(${r1(hole(from + i))} 0) rotate(${r1((Math.asin((knuckle(i) - hole(from + i)) / 50) * 180) / Math.PI)})`}><g data-finger={from + i}><path d="M-9.500-1V-54H9.500V-1Q9.500 11 0 11T-9.500-1Z" fill={SKIN} /><path d="M-5.500 1Q-5.500-6 0-6T5.500 1Q5.500 7 0 7T-5.500 1Z" fill={SKIN_LIGHT} strokeWidth="1.500" /><path d="M-4.500-23Q0-21 4.500-23" fill="none" strokeWidth="1.500" /></g></g>)}
      <path d={`M${r1(mid - wrist)}-82H${r1(mid + wrist)}Q${r1(mid + half + 1)}-70 ${r1(mid + half)}-47${range(many).map((i) => `Q${r1(knuckle(i))}-39 ${r1(i === many - 1 ? mid - half : (knuckle(i) + knuckle(i + 1)) / 2)}-47`).join("")}Q${r1(mid - half - 1)}-70 ${r1(mid - wrist)}-82Z`} fill={SKIN} />
      <path d={range(many - 1).map((i) => `M${r1((knuckle(i) + knuckle(i + 1)) / 2)}-47v-7`).join("")} fill="none" strokeWidth="1.600" />
      <path d={`M${r1(mid - wrist - 4)}-96H${r1(mid + wrist + 4)}V-80H${r1(mid - wrist - 4)}Z`} fill={SALT} /><path d={`M${r1(mid - wrist)}-84.500H${r1(mid + wrist)}`} stroke={RED} strokeWidth="3" />
    </g>
  );
};

const PETALS = 11;
const POSE: Partial<Record<Phase, Pose>> = { origin: "lamp", player: "show", show: "show", spoke: "clap", done: "wave" };
/** How long the fingers stay down and the bell sings, in ms. As long as the note. */
const SINGS = 960;
export default function Shehnai({ ref, who, phase, lit, talking, label, names, named, onTouch }: PictureProps) {
  const root = useRef<HTMLDivElement>(null), running = useRef<Animation[]>([]), petals = useRef(0);
  const [size, setSize] = useState(FIRST), l = useMemo(() => layoutFor(size.w, size.h, phase), [size, phase]);
  useLayoutEffect(() => {
    const el = root.current!;
    const measure = () => { const w = el.clientWidth, h = el.clientHeight; if (w > 0 && h > 0) setSize((s) => (s.w === w && s.h === h ? s : { w, h })); };
    measure(); el.dataset.ready = "yes";
    const watch = new ResizeObserver(measure); watch.observe(el);
    return () => { watch.disconnect(); running.current.forEach((a) => a.cancel()); };
  }, []);
  // A new visit begins in the dark.
  useLayoutEffect(() => { if (phase === "waiting") root.current?.querySelectorAll("[data-lamp][data-on]").forEach((e) => e.removeAttribute("data-on")); }, [phase]);

  useImperativeHandle(ref, () => ({
    strike(part) {
      const el = root.current, note = part as Note; if (!el || !(note in COVERED)) return;
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, all = (what: string) => el.querySelectorAll<SVGElement>(`[data-${what}]`);
      // One breath: the last note ends here.
      running.current.forEach((a) => a.cancel()); running.current = [];
      const run = (e: Element | null, frames: Keyframe[], o: KeyframeAnimationOptions) => { if (e) running.current.push(e.animate(frames, { fill: "backwards", ...o })); };
      const shown: Keyframe[] = [{ opacity: 1 }, { opacity: 1, offset: 0.84 }, { opacity: 0 }];
      all("hand").forEach((e) => run(e, calm ? shown : [{ opacity: 1, transform: "translateY(-7px)" }, { opacity: 1, transform: "none", offset: 0.07 }, { opacity: 1, transform: "none", offset: 0.86 }, { opacity: 0, transform: "translateY(-10px)" }], { duration: SINGS, easing: "ease-out" }));
      // The fingers that this note does not need stay up, over open holes.
      const up = "translateY(-24px)";
      all("finger").forEach((e) => { const down = Number(e.dataset.finger) < COVERED[note]; run(e, down ? (calm ? [{ transform: "none" }, { transform: "none" }] : [{ transform: up }, { transform: "none", offset: 0.07 }, { transform: "none" }]) : [{ transform: up }, { transform: up }], { duration: SINGS }); });
      // One more lamp catches fire.
      el.querySelector("[data-lamp]:not([data-on])")?.setAttribute("data-on", "yes");
      const { k, on, w, h } = l, bell = on(BELL);
      el.querySelectorAll(`[data-ring="${note}"]`).forEach((c, i) => run(c, calm ? [{ opacity: 0.9, transform: `scale(${1.2 + i * 0.5})` }, { opacity: 0, transform: `scale(${1.2 + i * 0.5})` }] : [{ opacity: 1, transform: "scale(.5)" }, { opacity: 0, transform: `scale(${3 - i * 0.45})` }], { duration: 900, delay: i * 150, easing: "cubic-bezier(.15,.65,.4,1)", fill: "none" }));
      if (calm) return;
      // Petals fly out of the bell and up, over the whole gateway. Those of the last notes fly on.
      const nodes = all("petal"), high = bell.y - l.beam;
      for (let i = 0; i < PETALS; i++) {
        const e = nodes[petals.current++ % nodes.length], far = (i + 0.6) / PETALS, x = bell.x - 30 * k + far * w * 0.86, y = Math.max(l.beam + 20, bell.y - high * (0.5 + 0.42 * Math.sin(far * Math.PI)) - ((i * 37) % 30)), turn = (i % 2 ? 1 : -1) * (160 + i * 25);
        e.getAnimations().forEach((a) => a.cancel());
        e.animate([{ opacity: 1, transform: `translate(${r1(bell.x)}px, ${r1(bell.y + ((i % 3) - 1) * 16 * k)}px) scale(.4)` }, { opacity: 1, transform: `translate(${r1(bell.x - (34 - i * 2) * k)}px, ${r1(bell.y - (6 + i * 5) * k)}px) rotate(${turn * 0.3}deg)`, offset: 0.2, easing: "ease-out" }, { opacity: 1, transform: `translate(${r1(x)}px, ${r1(y)}px) rotate(${turn}deg)`, offset: 0.68, easing: "ease-in" }, { opacity: 0, transform: `translate(${r1(x + 12)}px, ${r1(Math.min(h, y + 60 * k))}px) rotate(${turn * 1.6}deg)` }], { duration: 1250 + (i % 4) * 110, fill: "none" });
      }
      // The sound goes along the gateway, and the strings swing one after the other.
      const strings = all("sway"), way = note === "ga" ? -1 : 1; strings.forEach((e, i) => run(e, [{ transform: "none" }, { transform: `rotate(${way * 13}deg)`, offset: 0.2 }, { transform: `rotate(${way * -9}deg)`, offset: 0.48 }, { transform: `rotate(${way * 4}deg)`, offset: 0.75 }, { transform: "none" }], { duration: 1100, delay: (i / strings.length) * 330, easing: "ease-in-out" }));
      run(el.querySelector("[data-pipe]"), [{ transform: "none" }, { transform: "translate(-3px, 1px)", offset: 0.15 }, { transform: "none" }], { duration: 300, easing: "ease-out" });
    },
  }));

  const { k, on, guide } = l, place = `translate(${r1(l.x)} ${r1(l.y)}) scale(${r1(k * 1000) / 1000}) rotate(${l.tilt})`, bell = on(BELL);
  return (
    <div ref={root} className="sh-scene" data-lit={lit}>
      <svg viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label}>
        <Back l={l} lit={lit} />
        <g transform={`translate(${r1(bell.x)} ${r1(bell.y)})`} fill="none" strokeWidth={l.phone ? 5 : 8}>{NOTES.map(({ id, colour }) => <g key={id}>{[0, 1, 2].map((i) => <circle key={i} data-ring={id} r={r1(44 * k)} vectorEffect="non-scaling-stroke" stroke={colour} opacity="0" />)}</g>)}</g>
        <g transform={`translate(${r1(guide.x)} ${r1(guide.y)}) scale(${r1(guide.k * 100) / 100})`}><ellipse rx="27" ry="4" fill={INK} /><Figure who={who} pose={lit && phase === "yours" ? "clap" : POSE[phase]} talking={talking} /></g>
        <g transform={place}><g data-pipe=""><g className={phase === "spoke" ? "sh-joy" : undefined}>
          <Pipe />
          {range(HOLES).map((i) => <g key={i} transform={`translate(${hole(i)} 0)`}><ellipse className="sh-ask" style={{ animationDelay: `${(HOLES - 1 - i) * 0.12}s` }} rx="13" ry="12.500" fill={LAMP} stroke={INK} strokeWidth="2" opacity="0" /><ellipse rx="10" ry="9.500" fill={WOOD_LIGHT} stroke={INK} strokeWidth="1.800" /><ellipse cy=".6" rx="7.500" ry="7" fill={INK} /></g>)}
          <Hand from={3} many={4} /><Hand from={0} many={3} />
        </g></g></g>
        {range(PETALS * 3).map((i) => <g key={i} data-petal="" opacity="0"><path transform={`scale(${l.phone ? 1 : 1.6})`} d="M0-7Q7-4 5 3 0 8-5 3-7-4 0-7Z" fill={[LAMP, MARIGOLD, SALT][i % 3]} stroke={INK} strokeWidth="1.700" /></g>)}
        {named && NOTES.map(({ id, colour }) => { const p = on(middle(id), thick(middle(id)) + 24), s = Math.min(k, 1.5); return <g key={id} className="sh-name" transform={`translate(${r1(p.x)} ${r1(p.y)}) scale(${r1(s * 100) / 100})`}><path d="M0-26V-12" stroke={INK} strokeWidth="4" /><rect x="-27" y="-16" width="54" height="32" rx="8" fill={colour} stroke={INK} strokeWidth="3" /><text dy=".35em" textAnchor="middle" fontSize="21" fontWeight="800" fill={INK}>{names[id]}</text></g>; })}
      </svg>
      <div className="sh-places" style={{ left: r1(l.x), top: r1(l.y), transform: `rotate(${l.tilt}deg)` }}>
        {NOTES.map(({ id }) => { const from = middle(id) - GAP - (id === "sa" ? 14 : 0), to = middle(id) + GAP + (id === "pa" ? 30 : 0), p = on(middle(id)); return (
          <button key={id} type="button" className="sh-touch" data-part={id} aria-label={names[id]} style={{ left: r1(from * k), top: r1(-62 * k), width: r1((to - from) * k), height: r1(132 * k) }}
            onPointerDown={(e) => { if (e.button !== 0) return; const box = root.current!.getBoundingClientRect(); onTouch(id, { x: e.clientX - box.left, y: e.clientY - box.top }); }} onClick={(e) => { if (e.detail === 0) onTouch(id, p); }} onContextMenu={(e) => e.preventDefault()} />); })}
      </div>
    </div>
  );
}
