"use client";
// The santoor, as the player sees it: a flat walnut box with the wide side near us, and two light hammers over the strings. Behind it is Dal Lake.
// One unit is one screen pixel. The middle of the near edge is at 0 0, and further away is up.
import { memo, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import { HITS, type SANTOOR_HZ } from "@/lib/music/santoor";
import Figure, { type Pose } from "../../guide/Figure";
import type { Phase, PictureProps } from "../game/types";
import "./santoor.css";

const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", LAMP = "#ffc83d", PEACH = "#ffd9a0";
const WALNUT = "#a9623a", DARK = "#7a3b26", DEEP = "#5a2a20", GROOVE = "#8a4a2c", RUG = "#1c5f63", RUG2 = "#154a50", LEAF = "#d9622b", BRASS = "#f0b03f";

type Note = keyof typeof SANTOOR_HZ;
const NOTES: Note[] = ["sa", "ga", "pa"];
const COLOUR: Record<Note, string> = { sa: SEA, ga: SALT, pa: LAMP };
/** Half of the wide side, half of the narrow side, how deep the box is, and its height in front. */
const NEAR = 168, FAR = 106, BACK = 190, FRONT = 25;
const half = (y: number) => NEAR + ((NEAR - FAR) * y) / BACK;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const r1 = (n: number) => Math.round(n * 10) / 10;
/** Groups of four strings. The long ones near the player are the low ones. Each group goes over its own small bridge, one on the left, the next on the right. */
const ROWS = range(12).map((i) => {
  const y = -(18 + i * 14.4 - i * i * 0.13 + Math.floor(i / 4) * 3), side = i % 2 ? -1 : 1;
  return { y: r1(y), band: NOTES[Math.floor(i / 4)], from: -(half(y) - 9), to: half(y) - 24, bridge: r1(side * half(y) * 0.52) };
});
/** Where each note is: from here up to there, and its middle. */
const BAND: Record<Note, { low: number; high: number; mid: number }> = { sa: { low: FRONT + 6, high: -71, mid: -38 }, ga: { low: -71, high: -129, mid: -101 }, pa: { low: -129, high: -222, mid: -158 } };
const LEFT = NEAR + 27, RIGHT = NEAR + 9, LOW = 44;
/** The hammers wait here, above the strings: the head, and how far the stick leans. */
const HOME = [{ x: -34, y: -84, a: 20 }, { x: 34, y: -84, a: -20 }], SIZE = ["scale(-.78 .78)", "scale(.78)"];
const REACH = 0.04, STAY = 0.36, BACK_HOME = 0.85, RING = 1.3;
const FIRST = { w: 1440, h: 620 };

type Layout = ReturnType<typeof layoutFor>;
function layoutFor(w: number, h: number, phase: Phase) {
  const phone = w <= 700, wide = w > 1000, copying = ["speak", "show", "turn", "answer", "spoke", "yours"].includes(phase);
  const top = phone ? (phase === "waiting" ? 200 : 116) : wide ? 110 : 160, foot = (phone ? 6 : 20) + (copying ? (phone ? 56 : wide ? 84 : 78) : 0);
  const k = Math.min((w * (phone ? 0.985 : wide ? 0.6 : 0.86)) / (LEFT + RIGHT), (h - top - foot) / (BACK + LOW + (phone ? 0 : 22)), 2.3), u = phone ? 1 : wide ? 1.7 : 1.4;
  const x = (wide ? w * 0.6 : w / 2) + ((LEFT - RIGHT) / 2) * k, spare = h - top - foot - (BACK + LOW) * k, y = h - foot - spare * (phone ? 0.22 : 0.3) - LOW * k;
  const deck = y - 112 * k, shore = Math.max(phone ? 132 : 150, Math.min(y - (BACK + 26) * k, deck - 62 * u));
  // On a phone the guide stands behind the narrow side. The head stays under the buttons.
  const feet = wide ? h - 30 : phone ? y - 92 * k : y - 90 * k, guide = { x: wide ? Math.max(120, x - NEAR * k - 150) : x + (phone ? 146 : 176) * k, y: feet, k: wide ? Math.min(2.6, (h * 0.5) / 120) : Math.min(phone ? 1.2 : 1.8, (feet - (phone ? 108 : 120)) / 121), flip: !wide };
  return { w, h, phone, wide, copying, line: phone ? 2.4 : 3.6, x, y, k, u, deck, shore, guide };
}

/** Four strings side by side. `a`: how far they swing at `at`. */
const strings = (i: number, a = 0, at = 0, t = 0) => { const { y, from, to } = ROWS[i]; return range(4).map((j) => { const s = r1(y - 3.6 + j * 2.4); return a ? `M${r1(from)} ${s}Q${r1(at)} ${r1(s + 2 * a * Math.cos(t * 105 + j * 0.9))} ${r1(to)} ${s}` : `M${r1(from)} ${s}H${r1(to)}`; }).join(""); };

/** A leaf of the chinar tree, with five long fingers. */
const CHINAR = (() => {
  const lobes = [[162, 8], [204, 11], [270, 14], [336, 11], [18, 8]], p = (a: number, r: number) => `${r1(r * Math.cos((a * Math.PI) / 180))} ${r1(r * Math.sin((a * Math.PI) / 180))}`;
  return `M${lobes.map(([a, r], i) => `${p(a - 17, r * 0.6)}L${p(a - 9, r * 0.72)}L${p(a, r)}L${p(a + 9, r * 0.72)}L${p(a + 17, r * 0.6)}L${i < 4 ? p((a + lobes[i + 1][0] + (i === 3 ? 360 : 0)) / 2, 4.6) : "1 5"}`).join("L")}L-1 5Z`;
})();
const Chinar = ({ x, y, a, s, fill = LEAF }: { x: number; y: number; a: number; s: number; fill?: string }) => <g transform={`translate(${r1(x)} ${r1(y)}) rotate(${a}) scale(${r1(s * 100) / 100})`}><path d="M0 3V13" stroke={INK} strokeWidth="2" strokeLinecap="round" /><path d={CHINAR} fill={fill} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" /><path d="M0 4V-8M0 3L-7-2M0 3L7-2" stroke={INK} strokeWidth=".9" /></g>;

const Body = memo(function Body() {
  const edge = (d: number) => `M${-NEAR + d} ${-d * 0.7}L${-FAR + d * 0.9} ${-BACK + d * 0.7}H${FAR - d * 0.9}L${NEAR - d} ${-d * 0.7}Z`;
  return (
    <g stroke={INK} strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round">
      <ellipse cy={FRONT + 9} rx={NEAR + 4} ry="9" fill={INK} stroke="none" />
      {[-1, 1].map((s) => <path key={s} d={`M${s * 142} ${FRONT - 2}v9q${-s * 11} 7 ${-s * 22} 0v-9Z`} fill={DEEP} strokeWidth="3" />)}
      {/* the front of the box, with an inlaid vine */}
      <path d={`M${-NEAR} 0H${NEAR}V${FRONT - 5}Q${NEAR} ${FRONT} ${NEAR - 5} ${FRONT}H${5 - NEAR}Q${-NEAR} ${FRONT} ${-NEAR} ${FRONT - 5}Z`} fill={DARK} />
      <path d={`M-146 13${range(14).map((i) => `q10.400 ${i % 2 ? 11 : -11} 20.850 0`).join("")}`} fill="none" stroke={BRASS} strokeWidth="2.2" />
      <g fill={PEACH} stroke="none">{range(14).map((i) => <ellipse key={i} transform={`translate(${r1(-135.6 + i * 20.85)} ${i % 2 ? 11 : 15}) rotate(${i % 2 ? 40 : -40})`} rx="4.4" ry="2.300" />)}</g>
      <path d={edge(0)} fill={DARK} /><path d={edge(6)} fill={WALNUT} strokeWidth="2.4" />
      {/* the flowers cut into the wood let the sound out */}
      {[-101, -44].map((y) => <g key={y} transform={`translate(0 ${y})`} fill={DEEP} stroke="none">{range(8).map((i) => <ellipse key={i} transform={`rotate(${i * 45})`} cy="-9" rx="2.600" ry="4.600" />)}<circle r="3" /></g>)}
      <g stroke={GROOVE} strokeWidth="10.500" strokeLinecap="butt">{ROWS.map((r) => <path key={r.y} d={`M${r1(r.from)} ${r.y + 1.5}H${r1(r.to)}`} strokeOpacity=".7" />)}</g>
      {/* a thin inlay between the notes */}
      <g stroke={BRASS} strokeWidth="1.800" strokeDasharray="1 5">{[BAND.sa.high, BAND.ga.high].map((y) => <path key={y} d={`M${r1(-half(y) + 12)} ${y}H${r1(half(y) - 12)}`} />)}</g>
      {/* the nails on the left, and the tuning pins on the right */}
      {ROWS.map((r) => <g key={r.y} strokeWidth="1.400">{[-3, 3].map((d) => <circle key={d} cx={r1(r.from)} cy={r.y + d} r="1.900" fill={BRASS} />)}{[[0, -3.4], [8, -3.4], [3, 3.4], [11, 3.4]].map(([dx, dy]) => <circle key={`${dx}`} cx={r1(r.to + dx)} cy={r.y + dy} r="2.500" fill={SALT} />)}</g>)}
    </g>
  );
});
/** The small bridges carry the strings. Their tops have the colour of the note. */
const Bridges = memo(function Bridges() {
  return <g stroke={INK} strokeWidth="1.800" strokeLinejoin="round">{ROWS.map((r) => <g key={r.y} transform={`translate(${r.bridge} ${r.y})`}><path d="M-3.500-5.500H3.500L6 7H-6Z" fill={DEEP} /><path d="M-4-6.500H4V4.500H-4Z" fill={COLOUR[r.band]} /></g>)}</g>;
});
/** A mezrab: a slim stick of walnut that curls up at its head. The head is at 0 0. */
const STICK = "M-3 5Q-9-2-6-9Q-2-14 5-12Q8-10 6-7Q0-8 3 4L4.500 82Q9 88 6 95Q10 100 7 108L5 124Q1 128-3 124L-5 108Q-8 100-5 95Q-8 88-4 82Z";

/** The lake at dusk: snow mountains, a shikara and chinar leaves. The sun comes out when the visitor has done it. */
const Back = memo(function Back({ l, lit }: { l: Layout; lit: boolean }) {
  const { w, h, x, y, k, u, line, phone, wide, deck, shore } = l, far = Math.hypot(w, h), n = 32, wood = 13 * u;
  const c = lit ? { sky: "#f2a24b", ray: "#f7b75a", low: PEACH, hill: "#8a4a6d", near: "#64375f", lake: "#2f7f95", shine: PEACH } : { sky: "#6f4574", ray: "#7b4d7c", low: "#e58a6c", hill: "#4c4480", near: "#39336a", lake: "#33618f", shine: "#e9a184" };
  const ray = (i: number) => { const a = (i / n) * Math.PI * 2, b = ((i + 0.5) / n) * Math.PI * 2; return `M0 0L${r1(far * Math.cos(a))} ${r1(far * Math.sin(a))} ${r1(far * Math.cos(b))} ${r1(far * Math.sin(b))}Z`; };
  const tall = Math.min(shore - 8, 150 * u), peak = ([at, high, broad]: number[]) => { const X = at * w, H = high * tall, B = broad * tall, q = 0.36; return { hill: `M${r1(X - B)} ${r1(shore)}L${r1(X)} ${r1(shore - H)}L${r1(X + B * 1.1)} ${r1(shore)}Z`, snow: `M${r1(X - B * q)} ${r1(shore - H * (1 - q))}L${r1(X)} ${r1(shore - H)}L${r1(X + B * 1.1 * q)} ${r1(shore - H * (1 - q))}l${r1(-B * 0.16)} ${r1(-H * 0.07)}l${r1(-B * 0.13)} ${r1(H * 0.15)}l${r1(-B * 0.16)} ${r1(-H * 0.12)}l${r1(-B * 0.12)} ${r1(H * 0.09)}Z` }; };
  const peaks = (wide ? [[0.03, 0.62, 1], [0.93, 0.7, 1.05], [0.2, 0.86, 1.1], [0.78, 0.95, 1.15], [0.48, 1.1, 1.3], [0.62, 0.72, 0.9], [0.34, 0.66, 0.9]] : [[0.02, 0.62, 0.8], [0.98, 0.66, 0.85], [0.72, 0.84, 0.9], [0.36, 0.98, 1], [0.55, 0.62, 0.7]]).map(peak);
  const step = 46 * u, first = deck + wood + 34 * u, sx = wide ? w * 0.36 : w * 0.56;
  const streaks: number[][] = [[0.05, 0.2, 40], [0.2, 0.62, 30], [0.31, 0.3, 46], [0.47, 0.75, 34], [0.6, 0.28, 52], [0.72, 0.66, 30], [0.86, 0.36, 44], [0.95, 0.8, 30]];
  return (
    <>
      <path d={`M-9-9H${w + 9}V${h + 9}H-9Z`} fill={c.sky} />
      <g transform={`translate(${r1(sx)} ${r1(shore - 12 * u)})`}><g className={lit ? "sn-turn" : undefined}><path d={range(n).map(ray).join("")} fill={c.ray} /></g>{lit && <circle r={46 * u} fill={LAMP} stroke={INK} strokeWidth={line} />}</g>
      <path d={`M-9 ${r1(shore)}V${r1(shore - 20 * u)}Q${w * 0.25} ${r1(shore - 40 * u)} ${w * 0.5} ${r1(shore - 24 * u)}T${w + 9} ${r1(shore - 30 * u)}V${r1(shore)}Z`} fill={c.low} />
      {!lit && [[0.44, 0.24], [0.83, 0.2], [0.62, 0.36], [0.93, 0.44], [0.08, 0.4]].map(([a, b]) => <path key={a} transform={`translate(${r1(a * w)} ${r1(b * shore + (phone ? 50 : 0))}) scale(${u})`} d="M0-5L1.3-1.3 5 0 1.3 1.3 0 5-1.3 1.3-5 0-1.3-1.3Z" fill={PEACH} />)}
      {peaks.map((p, i) => <g key={i} stroke={INK} strokeWidth={line} strokeLinejoin="round"><path d={p.hill} fill={c.hill} /><path d={p.snow} fill={SALT} /></g>)}
      {/* trees on the far shore */}
      <path d={`M-9 ${r1(shore + 2)}V${r1(shore - 9 * u)}${range(Math.ceil(w / (17 * u)) + 1).map((i) => `q${r1(8.5 * u)} ${r1((i % 3 ? -13 : -20) * u)} ${r1(17 * u)} 0`).join("")}V${r1(shore + 2)}Z`} fill={c.near} stroke={INK} strokeWidth={line} strokeLinejoin="round" />
      <path d={`M-9 ${r1(shore)}H${w + 9}V${h}H-9Z`} fill={c.lake} stroke={INK} strokeWidth={line} />
      <g strokeLinecap="round" strokeWidth={3 * u}>{streaks.map(([a, b, long], i) => <path key={a} className="sn-shine" d={`M${r1(a * w - (long * u) / 2)} ${r1(shore + 8 * u + b * (deck - shore - 14 * u))}h${long * u}`} stroke={i % 2 ? "#5a8fb8" : c.shine} />)}</g>
      {/* rings on the water, one for each stroke */}
      <clipPath id="sn-lake"><path d={`M0 ${r1(shore + 2)}H${w}V${r1(deck)}H0Z`} /></clipPath>
      <g clipPath="url(#sn-lake)"><g fill="none" stroke={SALT} strokeWidth={line} transform={`translate(${r1(x)} ${r1(Math.min(deck - 10 * u, y - (BACK - 6) * k))})`}>{range(4).map((i) => <ellipse key={i} data-ripple rx={w * 0.5} ry={(deck - shore) * 0.62} vectorEffect="non-scaling-stroke" opacity="0" />)}</g></g>
      <Shikara x={wide ? w * 0.17 : phone ? x - 134 * k : x - 175 * k} y={shore + (wide ? (deck - shore) * 0.72 : (phone ? 25 : 34) * u)} s={(phone ? 0.8 : 1.15) * u} />
      {/* a wooden landing and a carpet, all the way to the front */}
      <path d={`M-9 ${r1(deck)}H${w + 9}V${h + 9}H-9Z`} fill={DARK} stroke={INK} strokeWidth={line} />
      <path d={range(Math.ceil(w / (52 * u)) + 1).map((i) => `M${r1(i * 52 * u)} ${r1(deck)}v${r1(wood)}`).join("")} stroke={INK} strokeWidth={line * 0.7} />
      <path d={`M-9 ${r1(deck + wood)}H${w + 9}V${h + 9}H-9Z`} fill={RUG} stroke={INK} strokeWidth={line} />
      <path d={`M-9 ${r1(deck + wood + 9 * u)}H${w + 9}`} stroke={RED} strokeWidth={8 * u} /><path d={range(Math.ceil(w / (16 * u)) + 1).map((i) => `M${r1(i * 16 * u)} ${r1(deck + wood + 6 * u)}l${4 * u} ${3 * u}l${-4 * u} ${3 * u}l${-4 * u} ${-3 * u}Z`).join("")} fill={PEACH} />
      {/* paisleys */}
      {range(Math.max(0, Math.ceil((h - first) / (30 * u))) + 1).flatMap((j) => range(Math.ceil(w / step) + 1).map((i) => <g key={`${i} ${j}`} transform={`translate(${r1(i * step + (j % 2) * (step / 2))} ${r1(first + j * 30 * u)}) scale(${(i + j) % 2 ? u : -u} ${u})`}><path d="M-8 6A8 8 0 1 0 6 1Q9-6 2-13Q3-6-3-5Q-9-2-8 6Z" fill={RUG2} /><circle cx="-.500" cy="4" r="3" fill={(i + j) % 3 ? "#3f8f86" : "#c4574a"} /></g>))}
    </>
  );
});
/** A shikara: long and low, with pointed ends that rise from the water, a roof with curtains, and the boatman at the back. */
const Shikara = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${r1(x)} ${r1(y)}) scale(${r1(s * 100) / 100})`}><g className="sn-boat" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
    <path d="M-52 3Q0 12 54 3" fill="none" stroke={PEACH} strokeWidth="3" />
    <path d="M39-6L43-20Q46-27 50-20L49-5Z" fill={SALT} /><circle cx="46.500" cy="-28" r="4.600" fill="#9a5b38" /><path d="M41.500-30Q46-37 51.500-30Z" fill={DARK} strokeWidth="2" />
    <path d="M44-18L59 5" /><path d="M59 1Q66 3 62 12Q54 9 59 1Z" fill={BRASS} strokeWidth="2" />
    <path d="M-20-26V-3M22-26V-3M1-26V-3" strokeWidth="3" /><path d="M-20-25Q-19-12-14-5H-20ZM22-25Q21-12 16-5H22Z" fill={LAMP} strokeWidth="2" />
    <path d="M-27-25L-21-36H23L29-25Z" fill={RED} /><path d={`M-27-25${"q4 7 8 0".repeat(7)}Z`} fill={SALT} strokeWidth="2" />
    <path d="M-20-6H22V-1H-20Z" fill="#b83a63" strokeWidth="2" />
    <path d="M-68-13Q-46-3-20-2H28Q50-3 66-14Q56 6 34 7H-34Q-56 6-68-13Z" fill={BRASS} /><path d="M-52-2Q-30 3 0 3T50-3" fill="none" stroke={RED} strokeWidth="2.200" />
  </g></g>
);

type Hand = { x: number; y: number; a: number; fromX: number; fromY: number; fromA: number; toX: number; toY: number; toA: number; since: number };
const POSE: Partial<Record<Phase, Pose>> = { origin: "lamp", player: "show", show: "show", spoke: "clap", done: "wave" };
const ease = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
/** How high the head of the hammer is, 1 to 0. It touches the strings when the sound does: once, and two small bounces. */
function height(t: number) {
  if (t < 0) return 1; if (t < REACH) return 1 - t / REACH;
  for (let i = 1; i < HITS.length; i++) { const a = i === 1 ? REACH : HITS[i - 1], b = HITS[i]; if (t < b) return Math.sin((Math.PI * (t - a)) / (b - a)) * (i === 1 ? 0.5 : 0.28); }
  return ease((t - HITS[HITS.length - 1]) / 0.3);
}
export default function Santoor({ ref, who, phase, lit, talking, label, names, named, onTouch }: PictureProps) {
  const root = useRef<HTMLDivElement>(null), next = useRef(0), frame = useRef(0), struck = useRef<Partial<Record<Note, { row: number; at: number; since: number }>>>({});
  const hands = useRef<Hand[]>(HOME.map((p) => ({ ...p, fromX: p.x, fromY: p.y, fromA: p.a, toX: p.x, toY: p.y, toA: p.a, since: -1e6 }))), last = useRef({ hand: 1, since: -1e6 });
  const [size, setSize] = useState(FIRST), l = useMemo(() => layoutFor(size.w, size.h, phase), [size, phase]);
  useLayoutEffect(() => {
    const el = root.current!;
    const measure = () => { const w = el.clientWidth, h = el.clientHeight; if (w > 0 && h > 0) setSize((s) => (s.w === w && s.h === h ? s : { w, h })); };
    measure(); el.dataset.ready = "yes";
    const watch = new ResizeObserver(measure); watch.observe(el);
    return () => watch.disconnect();
  }, []);
  useEffect(() => () => { cancelAnimationFrame(frame.current); frame.current = 0; }, []);

  /** Moves the hammers and the strings, straight on the page. */
  function draw(now: number) {
    const el = root.current; if (!el) { frame.current = 0; return; }
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches; let busy = false;
    hands.current.forEach((p, i) => {
      const t = Math.max(0, now - p.since) / 1000, g = el.querySelector(`[data-hammer="${i}"]`)!; if (t > BACK_HOME + 1) return;
      const home = HOME[i], go = ease(t / REACH), back = ease((t - STAY) / (BACK_HOME - STAY)), up = height(t), mix = (from: number, to: number, end: number) => { const there = from + (to - from) * go; return there + (end - there) * back; };
      p.x = mix(p.fromX, p.toX, home.x); p.y = mix(p.fromY, p.toY, home.y); p.a = mix(p.fromA, p.toA, home.a);
      place(g, p, up); if (t <= BACK_HOME) busy = true; else p.since = -1e6;
    });
    for (const n of NOTES) {
      const s = struck.current[n]; if (!s) continue;
      const t = Math.max(0, now - s.since) / 1000, over = t > RING, g = el.querySelector(`[data-band=${n}]`)!, glint = g.querySelector("[data-glint]")!;
      ROWS.forEach((r, i) => { if (r.band !== n) return; const a = calm || over ? 0 : (i === s.row ? 5 : 1.6) * Math.exp(-t / 0.36); g.querySelector(`[data-row="${i}"]`)!.setAttribute("d", strings(i, a < 0.15 ? 0 : a, s.at, t)); });
      // Two glints of light run out from the hammer to the ends, and come back once.
      const r = ROWS[s.row], long = r.to - r.from, run = (way: number) => { const d = (((s.at - r.from + way * t * 620) % (2 * long)) + 2 * long) % (2 * long); return r.from + (d > long ? 2 * long - d : d); };
      glint.setAttribute("d", calm || over || t > 0.75 ? "" : [1, -1].map((way) => { const x = Math.min(r.to - 11, Math.max(r.from + 11, run(way))); return `M${r1(x - 11)} ${r.y}h22`; }).join(""));
      glint.setAttribute("opacity", `${r1(Math.max(0, 1 - t / 0.75))}`);
      if (t > 0.95) g.removeAttribute("data-on"); if (over) delete struck.current[n]; else busy = true;
    }
    frame.current = busy ? requestAnimationFrame(draw) : 0;
  }
  useImperativeHandle(ref, () => ({
    strike(part, at) {
      const el = root.current, n = part as Note; if (!el) return;
      const now = performance.now(), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, quick = now - last.current.since < 420, wanted = at && (at.x - l.x) / l.k;
      // The nearer hammer strikes. When the touches are quick, or nobody points, they take turns.
      const hand = quick || wanted === undefined ? 1 - last.current.hand : wanted < 0 ? 0 : 1, band = BAND[n], rows = ROWS.map((r, i) => ({ ...r, i })).filter((r) => r.band === n);
      const yy = at ? (at.y - l.y) / l.k : band.mid, row = rows.reduce((a, b) => (Math.abs(b.y - yy) < Math.abs(a.y - yy) ? b : a)), most = half(row.y) - 34;
      const x = Math.min(most, Math.max(-most, wanted ?? (hand ? 1 : -1) * (n === "pa" ? 30 : 48)));
      last.current = { hand, since: now }; struck.current[n] = { row: row.i, at: x, since: now }; el.querySelector(`[data-band=${n}]`)!.setAttribute("data-on", "yes");
      if (!calm) { const p = hands.current[hand]; Object.assign(p, { fromX: p.x, fromY: p.y, fromA: p.a, toX: x, toY: row.y + 3, toA: HOME[hand].a - x * 0.09, since: now }); }
      if (!frame.current) frame.current = requestAnimationFrame(draw);
      const i = (next.current = (next.current + 1) % 4), ring = el.querySelectorAll<SVGElement>("[data-ring]")[i], ripple = el.querySelectorAll<SVGElement>("[data-ripple]")[i], spot = `translate(${r1(x)}px, ${row.y}px)`;
      ring.setAttribute("stroke", COLOUR[n]);
      ring.animate(calm ? [{ opacity: 1, transform: `${spot} scale(.7)` }, { opacity: 0, transform: `${spot} scale(.7)` }] : [{ opacity: 1, transform: `${spot} scale(.2)` }, { opacity: 0, transform: `${spot} scale(1.3)` }], { duration: 480, easing: calm ? "linear" : "cubic-bezier(.15,.65,.4,1)" });
      ripple.animate(calm ? [{ opacity: 0.6, transform: "scale(.7)" }, { opacity: 0, transform: "scale(.7)" }] : [{ opacity: 0.9, transform: "scale(.12)" }, { opacity: 0, transform: "scale(1.1)" }], { duration: 1700, easing: calm ? "linear" : "cubic-bezier(.2,.6,.5,1)" });
      if (!calm) el.querySelector(`[data-plate=${n}]`)?.animate([{ transform: "none" }, { transform: "scale(1.25)", offset: 0.2 }, { transform: "none" }], { duration: 320, easing: "ease-out" });
    },
  }));

  const { guide } = l, at = `translate(${r1(l.x)} ${r1(l.y)}) scale(${r1(l.k * 100) / 100})`;
  return (
    <div ref={root} className="sn-scene">
      <svg viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label}>
        <Back l={l} lit={lit} />
        <Branch l={l} lit={lit} />
        <g transform={`translate(${r1(guide.x)} ${r1(guide.y)}) scale(${r1((guide.flip ? -1 : 1) * guide.k * 100) / 100} ${r1(guide.k * 100) / 100})`}><ellipse rx="27" ry="4" fill={INK} /><Figure who={who} pose={lit && phase === "yours" ? "clap" : POSE[phase]} talking={talking} /></g>
        <g transform={at}><g className={phase === "spoke" ? "sn-joy" : undefined}>
          <Body />
          <Bridges />
          {NOTES.map((n) => <g key={n} data-band={n} className="sn-band" fill="none">
            {ROWS.map((r, i) => r.band === n && <path key={i} data-row={i} className="sn-wire" d={strings(i)} strokeWidth="1.250" />)}
            <path data-glint stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0" />
          </g>)}
          <g fill="none" strokeWidth="4">{range(4).map((i) => <ellipse key={i} data-ring rx="46" ry="34" vectorEffect="non-scaling-stroke" opacity="0" />)}</g>
          {NOTES.map((n) => <g key={n} transform={`translate(${r1(-half(BAND[n].mid) + 2)} ${BAND[n].mid})`}><g data-plate={n} className="sn-plate">{named
            ? <><rect x="-26" y="-18" width="52" height="36" rx="9" fill={COLOUR[n]} stroke={INK} strokeWidth="3.400" /><text dy=".35em" textAnchor="middle" fontSize="23" fontWeight="800" fill={INK}>{names[n]}</text></>
            : <circle r="12" fill={COLOUR[n]} stroke={INK} strokeWidth="3.400" />}</g></g>)}
          {HOME.map((p, i) => <g key={i} data-hammer={i} className="sn-hammer">
            <g data-shade transform={shade(p, 1)}><path d={STICK} transform={SIZE[i]} fill={INK} opacity=".3" /></g>
            <g data-stick transform={stick(p, 1)}><g className="sn-float" stroke={INK} strokeWidth="2.800" strokeLinejoin="round"><g transform={SIZE[i]}><path d={STICK} fill={PEACH} /><path d="M-3.500 86H5M-4 97H5.500" strokeWidth="2" stroke={RED} /></g></g></g>
          </g>)}
        </g></g>
      </svg>
      {NOTES.map((n) => { const { low, high } = BAND[n], wide = Math.min(half(low), NEAR) + 6, left = Math.max(0, l.x - (wide + 20) * l.k); return (
        <button key={n} type="button" className="sn-touch" data-part={n} aria-label={names[n]} style={{ left: r1(left), top: r1(l.y + high * l.k), width: r1(Math.min(l.w, l.x + wide * l.k) - left), height: r1((low - high) * l.k) }}
          onPointerDown={(e) => { if (e.button !== 0) return; const box = root.current!.getBoundingClientRect(); onTouch(n, { x: e.clientX - box.left, y: e.clientY - box.top }); }}
          onClick={(e) => { if (e.detail === 0) onTouch(n); }} onContextMenu={(e) => e.preventDefault()} />); })}
    </div>
  );
}
const stick = (p: { x: number; y: number; a: number }, up: number) => `translate(${r1(p.x)} ${r1(p.y - up * 13)}) rotate(${r1(p.a + Math.sign(p.a) * up * 7)})`;
const shade = (p: { x: number; y: number; a: number }, up: number) => `translate(${r1(p.x + 3 + up * 5)} ${r1(p.y + 3 + up * 9)}) rotate(${r1(p.a)})`;
function place(g: Element, p: Hand, up: number) { g.querySelector("[data-stick]")!.setAttribute("transform", stick(p, up)); g.querySelector("[data-shade]")!.setAttribute("transform", shade(p, up)); }

/** A branch of the chinar tree. Its leaves fall when the visitor has done it. */
const Branch = memo(function Branch({ l, lit }: { l: Layout; lit: boolean }) {
  const { w, h, u, line, phone, wide } = l, x = wide ? w + 4 : -4, y = phone ? 96 : 92, big = phone && h < 480 ? 0.75 : u, s = (wide ? -1 : 1) * big;
  return (
    <>
      <g transform={`translate(${x} ${y}) scale(${s} ${big})`} strokeLinecap="round">
        <path d="M-4 0Q30 4 58 20Q74 28 92 26M36 8Q48 24 44 36" fill="none" stroke={INK} strokeWidth="7" /><path d="M-4 0Q30 4 58 20Q74 28 92 26M36 8Q48 24 44 36" fill="none" stroke={DARK} strokeWidth={line * 1.2} />
        {([[14, 14, 170, 1.05, LEAF], [43, 46, 185, 1.15, RED], [62, 33, 150, 1, BRASS], [94, 34, 125, 1.15, LEAF], [70, 12, 30, 0.9, RED]] as const).map(([a, b, c, d, f]) => <Chinar key={a} x={a} y={b} a={c} s={d} fill={f} />)}
      </g>
      {lit && range(9).map((i) => <g key={i} transform={`translate(${r1(w * ((i * 0.37 + 0.06) % 1))} ${r1(h * (0.2 + ((i * 0.29) % 0.6)))})`}><g className="sn-fall" style={{ animationDelay: `${-i * 0.55}s` }}><Chinar x={0} y={0} a={i * 47} s={0.85 * u} fill={[LEAF, RED, BRASS][i % 3]} /></g></g>)}
    </>
  );
});
