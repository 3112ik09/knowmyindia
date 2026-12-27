"use client";
// The jal tarang, as the player sees it: seven china bowls in a half circle on a low table, with less water in each one, and two thin sticks.
// One unit is one screen pixel. The middle of the half circle is at 0 0, and further away is up.
import { memo, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import { BOWLS } from "@/lib/music/jal-tarang";
import Figure, { type Pose } from "../../guide/Figure";
import type { Phase, PictureProps } from "../game/types";
import "./jal-tarang.css";

const INK = "#34102f", SALT = "#fff3dc", SEA = "#7fe8d6", RED = "#e5432d", LAMP = "#ffc83d", PEACH = "#ffd9a0";
const CLOTH = "#b5303a", CLOTH2 = "#97243a", BRASS = "#f0b03f", BLUE = "#2b5cab", INSIDE = "#dbe7ee", WATER = "#3fb0c4", DEEP = "#2587a6", BAMBOO = "#e9bd78";

type Note = keyof typeof BOWLS;
const NOTES: Note[] = ["sa", "ga", "pa"];
const COLOUR: Record<Note, string> = { sa: SEA, ga: SALT, pa: LAMP };
/** The bowls from the lowest note to the highest. `x`, `y`: the middle of the rim. `r`: half of its width. `water`: how full. The three big ones play. */
const SET: { x: number; y: number; r: number; water: number; note?: Note }[] = [
  { x: -139, y: 32, r: 29, water: 1 }, { x: -113, y: -44, r: 53, water: BOWLS.sa.water, note: "sa" }, { x: -80, y: -106, r: 26, water: 0.72 }, { x: 0, y: -114, r: 47, water: BOWLS.ga.water, note: "ga" },
  { x: 77, y: -106, r: 23.5, water: 0.4 }, { x: 113, y: -44, r: 42, water: BOWLS.pa.water, note: "pa" }, { x: 138, y: 32, r: 22, water: 0.1 },
];
/** From far to near, so that a near bowl covers a far one. */
const ORDER = [3, 2, 4, 1, 5, 0, 6];
const bowl = (n: Note) => SET.find((b) => b.note === n)!;
/** Where the name of each note lies on the cloth. */
const TAG: Record<Note, { x: number; y: number }> = { sa: { x: -66, y: 16 }, ga: { x: 0, y: -47 }, pa: { x: 74, y: 8 } };
/** How round the rim looks from here, and the water: how far under the rim, and how wide it still is there. */
const FLAT = 0.44, down = (water: number) => 0.03 + (1 - water) * 0.3, broad = (water: number) => 0.91 - (1 - water) * 0.42;
const TABLE = 208, TOP = 172, EDGE = 62, DRAPE = 28;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const r1 = (n: number) => Math.round(n * 10) / 10;
/** The sticks wait here: the tip, and how far the stick leans. */
const HOME = [{ x: -13, y: 0, a: 11 }, { x: 13, y: 0, a: -11 }], STICK = 84;
const REACH = 0.045, STAY = 0.2, BACK_HOME = 0.62;
/** Water rings live this long, and the drop is in the air this long. */
const RINGS_MS = 1150, DROP_MS = 620;
const FIRST = { w: 1440, h: 620 };

type Layout = ReturnType<typeof layoutFor>;
function layoutFor(w: number, h: number, phase: Phase) {
  const phone = w <= 700, wide = w > 1000, copying = ["speak", "show", "turn", "answer", "spoke", "yours"].includes(phase);
  const top = phone ? (phase === "waiting" ? 196 : 112) : wide ? 120 : 160, foot = (phone ? 6 : 24) + (copying ? (phone ? 54 : wide ? 82 : 78) : 0), high = 156, low = copying && phone ? EDGE + 6 : EDGE + DRAPE;
  const k = Math.min((w * (phone ? 0.985 : wide ? 0.56 : 0.86)) / 338, (h - top - foot) / (high + low), 2.2), u = phone ? 1 : wide ? 1.7 : 1.4;
  const x = wide ? w * 0.6 : w / 2, spare = h - top - foot - (high + low) * k, y = h - foot - spare * (phone ? 0.25 : 0.35) - low * k;
  const ground = y - 104 * k;
  // On a phone the guide stands behind the table, beside the far bowls. The head stays under the title.
  const feet = wide ? h - 30 : y - 82 * k, guide = { x: wide ? Math.max(120, x - TABLE * k - 110) : x - (phone ? 147 : 176) * k, y: feet, k: wide ? Math.min(2.6, (h * 0.5) / 120) : Math.min(phone ? 1.15 : 1.8, (feet - (phone ? 106 : 120)) / 121) };
  return { w, h, phone, wide, line: phone ? 2.4 : 3.6, x, y, k, u, ground, guide };
}

/** Everything on a bowl follows the curve of its rim. This is a point on the outside, `a` degrees round from the front and `d` under the rim. */
const on = (r: number, a: number, d: number) => { const t = (a * Math.PI) / 180, s = 1 - d * d * 0.75; return { x: r * s * Math.sin(t), y: r * (d + FLAT * s * Math.cos(t)), c: Math.cos(t) }; };
/** A line round the outside. */
const band = (r: number, d: number) => range(13).map((i) => { const p = on(r, -87 + i * 14.5, d); return `${i ? "L" : "M"}${r1(p.x)} ${r1(p.y)}`; }).join("");

/** One china bowl, white with blue flowers. We look into it, so the height of the water shows. */
const Bowl = memo(function Bowl({ i }: { i: number }) {
  const { x, y, r, water, note } = SET[i], big = !!note, wy = r1(r * down(water)), wx = r1(r * broad(water)), wide = r1(r * 0.92), ink = big ? 3.4 : 2.6;
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={ink} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx="3" cy={r1(r * 0.98)} rx={r1(r * 0.86)} ry={r1(r * 0.22)} fill={CLOTH2} stroke="none" />
      {/* a ring of cloth in the colour of the note keeps the bowl still */}
      {note && <ellipse cy={r1(r * 0.93)} rx={r1(r * 0.66)} ry={r1(r * 0.23)} fill={COLOUR[note]} />}
      <g data-bowl={i}>
        <path d={`M${r1(-r * 0.4)} ${r1(r * 0.84)}V${r1(r * 0.95)}Q0 ${r1(r * 1.12)} ${r1(r * 0.4)} ${r1(r * 0.95)}V${r1(r * 0.84)}Z`} fill={SALT} />
        <path d={`M${-r} 0C${r1(-r * 0.98)} ${r1(r * 0.52)} ${r1(-r * 0.7)} ${r1(r * 0.8)} ${r1(-r * 0.42)} ${r1(r * 0.88)}Q0 ${r1(r * 1.04)} ${r1(r * 0.42)} ${r1(r * 0.88)}C${r1(r * 0.7)} ${r1(r * 0.8)} ${r1(r * 0.98)} ${r1(r * 0.52)} ${r} 0Z`} fill={SALT} />
        <g fill="none" stroke={BLUE}>
          <path d={band(r, 0.09)} strokeWidth={big ? 3 : 2} /><path d={band(r, 0.47)} strokeWidth={big ? 1.8 : 1.3} />
          {big && [-66, -44, -22, 0, 22, 44, 66].map((a, j) => { const p = on(r, a, 0.28); return j % 2
            ? <g key={a} transform={`translate(${r1(p.x)} ${r1(p.y)}) rotate(${-a * 0.35}) scale(${r1(p.c * 100 * (r / 50)) / 100} ${r1((r / 50) * 100) / 100})`} fill={BLUE} stroke="none">{range(6).map((q) => <ellipse key={q} transform={`rotate(${q * 60})`} cy="-4.600" rx="2.300" ry="3.700" />)}<circle r="1.800" fill={SALT} /></g>
            : <g key={a} transform={`translate(${r1(p.x)} ${r1(p.y)}) rotate(${-a * 0.35}) scale(${r1(p.c * 100 * (r / 50)) / 100} ${r1((r / 50) * 100) / 100})`} strokeWidth="1.700"><path d="M0 7Q-2 0 0-6" /><path d="M0 4Q-7 3-8-4Q-1-3 0 4ZM0 1Q6 0 7-7Q1-6 0 1Z" fill={BLUE} stroke="none" /></g>; })}
          {!big && <path d={band(r, 0.28)} strokeWidth="4" strokeDasharray="0 7" />}
          {range(big ? 9 : 5).map((j) => { const a = big ? -60 + j * 15 : -52 + j * 26, p = on(r, a, 0.5), q = on(r, a * 0.86, 0.68); return <path key={j} d={`M${r1(p.x)} ${r1(p.y + 1)}L${r1(q.x)} ${r1(q.y)}`} strokeWidth={big ? 2.4 : 1.8} />; })}
        </g>
        <ellipse rx={r} ry={r1(r * FLAT)} fill={SALT} />
        <clipPath id={`jt-in${i}`}><ellipse rx={wide} ry={r1(wide * FLAT)} /></clipPath>
        <g clipPath={`url(#jt-in${i})`} stroke="none">
          <rect x={-r} y={-r} width={2 * r} height={2 * r} fill={INSIDE} />
          <path d={`M${-wide} 0A${wide} ${r1(wide * FLAT)} 0 0 1 ${wide} 0A${wide} ${r1(wide * FLAT * 0.82)} 0 0 0 ${-wide} 0Z`} fill="#a9c6dc" />
          {/* thin blue lines inside: the more of them we see, the less water there is */}
          <g fill="none" stroke={BLUE} strokeWidth={big ? 1.5 : 1.1}>{[0.78, 0.55, 0.32].filter((v) => v > water + 0.04).map((v) => <ellipse key={v} cy={r1(r * down(v))} rx={r1(r * broad(v))} ry={r1(r * broad(v) * FLAT)} />)}</g>
          <g transform={`translate(0 ${wy})`}><g data-water={i} className="jt-water">
            <ellipse className="jt-top" rx={wx} ry={r1(wx * FLAT)} fill={WATER} stroke={DEEP} strokeWidth={big ? 2.4 : 1.8} />
            <path d={`M${r1(-wx * 0.62)} ${r1(-wx * 0.12)}Q${r1(-wx * 0.4)} ${r1(-wx * 0.27)} ${r1(-wx * 0.08)} ${r1(-wx * 0.29)}`} fill="none" stroke="#fff" strokeWidth={big ? 3 : 1.8} />
            {big && <g fill="none" stroke="#fff">{range(6).map((q) => <ellipse key={q} data-wave rx={wx} ry={r1(wx * FLAT)} strokeWidth="2.600" vectorEffect="non-scaling-stroke" opacity="0" />)}</g>}
          </g></g>
        </g>
        <ellipse rx={wide} ry={r1(wide * FLAT)} fill="none" strokeWidth={ink * 0.7} />
        {note && <ellipse data-shine rx={r1(r * 0.96)} ry={r1(r * 0.96 * FLAT)} fill="none" stroke={note === "ga" ? "#fff" : COLOUR[note]} strokeWidth="5" opacity="0" />}
      </g>
      {big && <g data-splash={i} opacity="0">{[[-1, 0.7], [0, 1], [1, 0.62]].map(([side, s]) => <g key={side} data-drop={side} transform={`translate(0 ${wy})`}><g><path transform={`scale(${s * 1.15})`} d="M0-11Q8 0 6 4A6.400 6.400 0 0 1-6 4Q-8 0 0-11Z" fill={SEA} strokeWidth="2.600" /></g></g>)}</g>}
    </g>
  );
});

const Table = memo(function Table() {
  const arc = (d: number) => `M${-TABLE + d} ${EDGE - d * 0.55}V20A${TABLE - d} ${TOP - d * 0.75} 0 0 1 ${TABLE - d} 20V${EDGE - d * 0.55}Z`, n = 13, s = (2 * TABLE) / n;
  return (
    <g stroke={INK} strokeWidth="3.600" strokeLinejoin="round">
      <ellipse cy={EDGE + DRAPE + 5} rx={TABLE + 6} ry="11" fill={INK} stroke="none" />
      <path d={arc(0)} fill={CLOTH} /><path d={arc(9)} fill="none" stroke={BRASS} strokeWidth="4" /><path d={arc(17)} fill="none" stroke={PEACH} strokeWidth="2.400" strokeDasharray="1 7" strokeLinecap="round" />
      {/* small printed flowers */}
      <g fill={BRASS} stroke="none">{[[-42, -34], [42, -34], [-92, 44], [92, 44], [0, 40], [-48, 46], [48, 46], [-178, 0], [178, 0], [0, -14]].map(([x, y]) => <g key={`${x} ${y}`} transform={`translate(${x} ${y}) scale(1 .6)`}>{[0, 90, 180, 270].map((a) => <ellipse key={a} transform={`rotate(${a})`} cy="-5" rx="2.800" ry="4" />)}</g>)}</g>
      {/* the cloth hangs down in front */}
      <path d={`M${-TABLE} ${EDGE}H${TABLE}V${EDGE + DRAPE - 9}${range(n).map(() => `q${r1(-s / 2)} 18 ${r1(-s)} 0`).join("")}Z`} fill={CLOTH2} /><path d={`M${-TABLE + 2} ${EDGE + 6}H${TABLE - 2}`} stroke={BRASS} strokeWidth="4" />
      {range(n).map((i) => <circle key={i} cx={r1(-TABLE + s * (i + 0.5))} cy={EDGE + DRAPE - 9} r="3.400" fill={LAMP} strokeWidth="1.800" />)}
    </g>
  );
});

/** A courtyard with a garden at evening. The lanterns are lit when the visitor has done it. */
const Back = memo(function Back({ l, lit }: { l: Layout; lit: boolean }) {
  const { w, h, x, ground, u, line, phone, wide } = l, far = Math.hypot(w, h), n = 32;
  const c = lit ? { sky: "#5c1a3c", ray: "#6d2447", wall: "#c9603a", trim: BRASS, hedge: "#1d5a50", tree: "#174a47", grass: "#256b58", floor: "#a8472f", tile: "#943a2b" } : { sky: "#f3a561", ray: "#f6b373", wall: "#d98652", trim: PEACH, hedge: "#2f8063", tree: "#1f6a5c", grass: "#4a9a6c", floor: "#c56f4a", tile: "#b5603f" };
  const ray = (i: number) => { const a = (i / n) * Math.PI * 2, b = ((i + 0.5) / n) * Math.PI * 2; return `M0 0L${r1(far * Math.cos(a))} ${r1(far * Math.sin(a))} ${r1(far * Math.cos(b))} ${r1(far * Math.sin(b))}Z`; };
  const lawn = ground - (phone ? 34 : 30) * u, span = wide ? w * 0.36 : phone ? w * 0.8 : w * 0.7, post = (phone ? 17 : 22) * u, head = phone ? 78 : 26, spring = Math.min(head + span * (phone ? 0.3 : 0.26), lawn - 16 * u);
  const middles = [-2, -1, 0, 1, 2].map((i) => x + i * (span + post)).filter((m) => m + span / 2 > -20 && m - span / 2 < w + 20);
  // Arches of nine small curves stand between the courtyard and the garden.
  const arch = (m: number) => { const H = span / 2, p = (i: number) => { const a = Math.PI * (1 - i / 9); return [m + H * Math.cos(a), spring - (spring - head) * Math.sin(a) ** 0.9]; }; return `M${r1(m - H)} ${r1(ground)}V${r1(spring)}${range(9).map((i) => { const [x1, y1] = p(i), [x2, y2] = p(i + 1), r = Math.hypot(x2 - x1, y2 - y1) * 0.58; return `A${r1(r)} ${r1(r)} 0 0 1 ${r1(x2)} ${r1(y2)}`; }).join("")}V${r1(ground)}Z`; };
  const tree = (tx: number, s: number) => <path key={tx} d={`M${r1(tx)} ${r1(lawn - 118 * s * u)}Q${r1(tx + 24 * s * u)} ${r1(lawn - 40 * s * u)} ${r1(tx + 11 * s * u)} ${r1(lawn + 4)}H${r1(tx - 11 * s * u)}Q${r1(tx - 24 * s * u)} ${r1(lawn - 40 * s * u)} ${r1(tx)} ${r1(lawn - 118 * s * u)}Z`} fill={c.tree} />;
  const lamp = (lx: number, ly: number) => <g key={lx} transform={`translate(${r1(lx)} ${r1(ly)}) scale(${u})`} stroke={INK} strokeWidth="2.600" strokeLinejoin="round"><path d="M0-60V-16" /><g className="jt-lamp">{lit && <circle r="27" fill={LAMP} opacity=".28" stroke="none" />}<path d="M-8-13H8L12 0 7 13H-7L-12 0Z" fill={lit ? LAMP : PEACH} /><path d="M-9-13Q0-24 9-13ZM-7 13H7L0 20Z" fill={BRASS} /><path d="M0-13V13" strokeWidth="1.800" /></g></g>;
  const cell = 46 * u, rows = Math.ceil((h - ground) / (24 * u)) + 1;
  return (
    <>
      <path d={`M-9-9H${w + 9}V${h + 9}H-9Z`} fill={c.sky} />
      <g transform={`translate(${r1(x)} ${r1(lawn - 20 * u)})`}><g className={lit ? "jt-turn" : undefined}><path d={range(n).map(ray).join("")} fill={c.ray} /></g></g>
      <g stroke={INK} strokeWidth={line} strokeLinejoin="round">
        {lit ? range(9).map((i) => <path key={i} transform={`translate(${r1(w * (((i * 0.23 + 0.09) % 1)))} ${r1(head + 14 + ((i * 37) % 60) * u)}) scale(${u})`} d="M0-5L1.3-1.3 5 0 1.3 1.3 0 5-1.3 1.3-5 0-1.3-1.3Z" fill={PEACH} stroke="none" />) : <circle cx={r1(x + span * 0.26)} cy={r1(lawn - 52 * u)} r={24 * u} fill={LAMP} />}
        {middles.flatMap((m) => [tree(m - span * 0.37, 0.95), tree(m + span * 0.38, 0.8), tree(m - span * 0.26, 0.62)])}
        <path d={`M-9 ${r1(lawn + 6)}V${r1(lawn - 14 * u)}${range(Math.ceil(w / (30 * u)) + 1).map(() => `q${r1(15 * u)} ${r1(-15 * u)} ${r1(30 * u)} 0`).join("")}V${r1(lawn + 6)}Z`} fill={c.hedge} />
        <path d={`M-9 ${r1(lawn)}H${w + 9}V${h}H-9Z`} fill={c.grass} />
        {/* a small fountain behind the bowls */}
        <g transform={`translate(${r1(x)} ${r1(lawn + 8 * u)}) scale(${u})`} strokeWidth="2.600"><g className="jt-jet" fill="none" stroke="#e6fbff" strokeWidth="3.200" strokeLinecap="round"><path d="M0-34Q0-62-15-50T-25-22M0-34Q0-62 15-50T25-22M0-34V-60" /></g><path d="M-4-34H4L6 0H-6Z" fill={PEACH} /><path d="M-30-24H30Q24-10 0-10T-30-24Z" fill={PEACH} /><path d="M-46-2H46L40 12H-40Z" fill={PEACH} /></g>
        <path fillRule="evenodd" d={`M-9-9H${w + 9}V${r1(ground)}H-9Z${middles.map(arch).join("")}`} fill={c.wall} />
        {middles.map((m) => <path key={m} d={`M${r1(m - span / 2 - post + 5 * u)} ${r1(spring)}h${r1(post - 10 * u)}M${r1(m - span / 2 - post + 5 * u)} ${r1(ground - 12 * u)}h${r1(post - 10 * u)}`} stroke={c.trim} strokeWidth={4 * u} strokeLinecap="round" />)}
        <path d={`M-9 ${r1(ground)}H${w + 9}V${h + 9}H-9Z`} fill={c.floor} />
      </g>
      {range(rows).flatMap((j) => range(Math.ceil(w / cell) + 1).map((i) => <path key={`${i} ${j}`} transform={`translate(${r1(i * cell + (j % 2) * (cell / 2))} ${r1(ground + (16 + j * 24) * u)}) scale(${u})`} d="M0-9L17 0 0 9-17 0Z" fill={c.tile} />))}
      {middles.map((m) => lamp(m + span * (phone ? 0.36 : 0.32), spring - (phone ? 2 : -8) * u))}
      {/* pots of marigolds beside the pillars */}
      {(wide ? [w * 0.045, w * 0.955] : [w * 0.93]).map((px) => <g key={px} transform={`translate(${r1(px)} ${r1(ground + (phone ? 4 : 26) * u)}) scale(${u})`} stroke={INK} strokeWidth="2.600" strokeLinejoin="round"><path d="M-22-20Q-24-44 0-46Q24-44 22-20Z" fill={c.hedge} />{[[-13, -30], [0, -40], [13, -31], [1, -26]].map(([a, b], i) => <g key={a} transform={`translate(${a} ${b})`}><circle r="6.500" fill={i % 2 ? LAMP : "#f08a2b"} strokeWidth="2" /><circle r="2.200" fill={RED} stroke="none" /></g>)}<path d="M-17-20H17L12 4H-12Z" fill={RED} /><path d="M-20-22H20V-15H-20Z" fill={PEACH} /></g>)}
    </>
  );
});

type Hand = { x: number; y: number; a: number; fromX: number; fromY: number; fromA: number; toX: number; toY: number; toA: number; since: number };
const POSE: Partial<Record<Phase, Pose>> = { origin: "lamp", player: "show", show: "show", spoke: "clap", done: "wave" };
const ease = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
/** How high the tip is, 1 to 0. It touches the rim once and springs off, so the bowl can ring. */
const height = (t: number) => (t < REACH ? 1 - Math.max(0, t) / REACH : ease((t - REACH) / 0.13));
export default function JalTarang({ ref, who, phase, lit, talking, label, names, named, onTouch }: PictureProps) {
  const root = useRef<HTMLDivElement>(null), next = useRef(0), frame = useRef(0), timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const hands = useRef<Hand[]>(HOME.map((p) => ({ ...p, fromX: p.x, fromY: p.y, fromA: p.a, toX: p.x, toY: p.y, toA: p.a, since: -1e6 }))), last = useRef({ hand: 1, since: -1e6 });
  const [size, setSize] = useState(FIRST), l = useMemo(() => layoutFor(size.w, size.h, phase), [size, phase]);
  useLayoutEffect(() => {
    const el = root.current!;
    const measure = () => { const w = el.clientWidth, h = el.clientHeight; if (w > 0 && h > 0) setSize((s) => (s.w === w && s.h === h ? s : { w, h })); };
    measure(); el.dataset.ready = "yes";
    const watch = new ResizeObserver(measure); watch.observe(el);
    return () => watch.disconnect();
  }, []);
  useEffect(() => { const all = timers.current; return () => { cancelAnimationFrame(frame.current); frame.current = 0; all.forEach(clearTimeout); all.clear(); }; }, []);

  /** Moves the sticks, straight on the page. */
  function draw(now: number) {
    const el = root.current; if (!el) { frame.current = 0; return; }
    let busy = false;
    hands.current.forEach((p, i) => {
      const t = Math.max(0, now - p.since) / 1000; if (t > BACK_HOME + 1) return;
      const home = HOME[i], go = ease(t / REACH), back = ease((t - STAY) / (BACK_HOME - STAY)), up = height(t), mix = (from: number, to: number, end: number) => { const there = from + (to - from) * go; return there + (end - there) * back; };
      p.x = mix(p.fromX, p.toX, home.x); p.y = mix(p.fromY, p.toY, home.y); p.a = mix(p.fromA, p.toA, home.a);
      const g = el.querySelector(`[data-stick="${i}"]`)!; g.querySelector("[data-wood]")!.setAttribute("transform", wood(p, up)); g.querySelector("[data-shade]")!.setAttribute("transform", shade(p, up));
      if (t <= BACK_HOME) busy = true; else p.since = -1e6;
    });
    frame.current = busy ? requestAnimationFrame(draw) : 0;
  }
  const after = (ms: number, f: () => void) => { const t = setTimeout(() => { timers.current.delete(t); f(); }, ms); timers.current.add(t); };
  useImperativeHandle(ref, () => ({
    strike(part, at) {
      const el = root.current, n = part as Note; if (!el) return;
      const now = performance.now(), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, b = bowl(n), i = SET.indexOf(b), quick = now - last.current.since < 420, g = el.querySelector(`[data-bowl="${i}"]`)!;
      // The nearer stick strikes. On the middle bowl, or when the touches are quick, they take turns.
      const hand = n === "ga" || quick ? 1 - last.current.hand : n === "sa" ? 0 : 1, side = Math.sign(b.x), lean = at ? Math.max(-0.25, Math.min(0.25, ((at.x - l.x) / l.k - b.x) / b.r / 4)) : 0;
      last.current = { hand, since: now };
      // Where the tip meets the rim: the side of the bowl that looks to the player.
      const round = side ? -side * (0.95 + lean * -side) : (hand ? 0.3 : -0.3) + lean, x = b.x + b.r * 0.97 * Math.sin(round), y = b.y + b.r * 0.97 * FLAT * Math.cos(round);
      if (!calm) { const p = hands.current[hand]; Object.assign(p, { fromX: p.x, fromY: p.y, fromA: p.a, toX: x, toY: y, toA: side ? side * 40 + (hand ? -6 : 6) : hand ? -9 : 9, since: now }); if (!frame.current) frame.current = requestAnimationFrame(draw); }
      g.querySelector("[data-shine]")!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: "ease-out" });
      const water = g.querySelector("[data-water]")!, waves = water.querySelectorAll<SVGElement>("[data-wave]");
      const wave = (delay: number, bright: number) => waves[(next.current = (next.current + 1) % waves.length)].animate(calm ? [{ opacity: bright, transform: "scale(.6)" }, { opacity: 0, transform: "scale(.6)" }] : [{ opacity: bright, transform: "scale(.06)" }, { opacity: 0, transform: "scale(1)" }], { duration: RINGS_MS, delay, easing: calm ? "linear" : "cubic-bezier(.2,.55,.5,1)" });
      wave(0, 1); if (calm) return;
      wave(150, 0.8); wave(300, 0.6);
      g.animate([{ transform: "none" }, { transform: `translate(${side * 1.6}px, 2px)`, offset: 0.12 }, { transform: `translate(${-side * 1.1}px, 0)`, offset: 0.35 }, { transform: "none" }], { duration: 260 });
      // One drop leaps up and two small ones go to the sides. When they fall back, the water rings again.
      const splash = el.querySelector<SVGElement>(`[data-splash="${i}"]`)!; splash.animate([{ opacity: 1 }, { opacity: 1 }], { duration: DROP_MS });
      splash.querySelectorAll<SVGElement>("[data-drop] > g").forEach((d, j) => { const s = j - 1, high = s ? 30 + b.r * 0.2 : 40 + b.r * 0.45, out = s * b.r * 0.42; d.animate(range(13).map((q) => { const f = q / 12; return { transform: `translate(${r1(out * f)}px, ${r1(-high * 4 * f * (1 - f))}px) scale(${r1((f < 0.1 ? 0.4 + f * 6 : 1) * 100) / 100}, ${f > 0.42 && f < 0.6 ? 0.86 : 1})` }; }), { duration: DROP_MS, easing: "linear" }); });
      after(DROP_MS, () => { if (root.current) wave(0, 0.9); });
      // The other bowls feel it a little.
      el.querySelectorAll<SVGElement>("[data-water]").forEach((o) => { if (o === water) return; o.animate([{ transform: "none" }, ...[1, -1, 0.7, -0.7, 0.4, -0.3].map((s) => ({ transform: `translateY(${s * 1.1}px) scale(${1 + s * 0.035}, ${1 - s * 0.09})` })), { transform: "none" }], { duration: 640, delay: 70 }); });
      el.querySelector(`[data-plate=${n}]`)?.animate([{ transform: "none" }, { transform: "scale(1.25)", offset: 0.2 }, { transform: "none" }], { duration: 320, easing: "ease-out" });
    },
  }));

  const { guide } = l, spot = `translate(${r1(l.x)} ${r1(l.y)}) scale(${r1(l.k * 100) / 100})`;
  return (
    <div ref={root} className="jt-scene">
      <svg viewBox={`0 0 ${l.w} ${l.h}`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label}>
        <Back l={l} lit={lit} />
        <g transform={`translate(${r1(guide.x)} ${r1(guide.y)}) scale(${r1(guide.k * 100) / 100})`}><ellipse rx="27" ry="4" fill={INK} /><Figure who={who} pose={lit && phase === "yours" ? "clap" : POSE[phase]} talking={talking} /></g>
        <g transform={spot}><g className={phase === "spoke" ? "jt-joy" : undefined}>
          <Table />
          {ORDER.map((i) => <Bowl key={i} i={i} />)}
          {NOTES.map((n) => <g key={n} transform={`translate(${TAG[n].x} ${TAG[n].y})`}><g data-plate={n} className="jt-plate">{named
            ? <><rect x="-25" y="-17" width="50" height="34" rx="9" fill={COLOUR[n]} stroke={INK} strokeWidth="3.400" /><text dy=".35em" textAnchor="middle" fontSize="22" fontWeight="800" fill={INK}>{names[n]}</text></>
            : <circle r="10" fill={COLOUR[n]} stroke={INK} strokeWidth="3.400" />}</g></g>)}
          {HOME.map((p, i) => <g key={i} data-stick={i} className="jt-stick" strokeLinecap="round">
            <g data-shade transform={shade(p, 1)}><path d={`M0 0V${STICK}`} stroke={INK} strokeWidth="6" opacity=".3" /></g>
            <g data-wood transform={wood(p, 1)}><g className="jt-float"><path d={`M0 0V${STICK}`} stroke={INK} strokeWidth="9" /><path d={`M0 0V${STICK}`} stroke={BAMBOO} strokeWidth="4.400" /><path d={`M0 26v1M0 52v1M0 ${STICK - 20}v14`} stroke={DARKER} strokeWidth="4.400" strokeLinecap="butt" /></g></g>
          </g>)}
        </g></g>
      </svg>
      {NOTES.map((n) => { const { x, y, r } = bowl(n), pad = 8, up = r * FLAT + pad + 6, low = r + 14; return (
        <button key={n} type="button" className="jt-touch" data-part={n} aria-label={names[n]} style={{ left: r1(Math.max(0, l.x + (x - r - pad) * l.k)), top: r1(l.y + (y - up) * l.k), width: r1(2 * (r + pad) * l.k), height: r1((up + low) * l.k) }}
          onPointerDown={(e) => { if (e.button !== 0) return; const box = root.current!.getBoundingClientRect(); onTouch(n, { x: e.clientX - box.left, y: e.clientY - box.top }); }}
          onClick={(e) => { if (e.detail === 0) onTouch(n); }} onContextMenu={(e) => e.preventDefault()} />); })}
    </div>
  );
}
const DARKER = "#9a5b38";
const wood = (p: { x: number; y: number; a: number }, up: number) => `translate(${r1(p.x)} ${r1(p.y - up * 15)}) rotate(${r1(p.a + Math.sign(p.a) * up * 5)})`;
const shade = (p: { x: number; y: number; a: number }, up: number) => `translate(${r1(p.x + 3 + up * 5)} ${r1(p.y + 3 + up * 8)}) rotate(${r1(p.a)})`;
